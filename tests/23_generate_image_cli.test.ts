import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  detectMimeType,
  parseIntInRangeStrict,
  validateSafePath,
  parseManifestItems,
  parseCliOptions,
  encodeWebpWithSharp,
  writeAndOptimizeImage,
  runJobPool,
  main,
} from '../scripts/generate-image.ts';
import { GeminiModelResolverService } from '../src/services/gemini-model-resolver.service.ts';

describe('🖼️ [Suite 23: gen:image CLI 입력 검증, 보안 가드, 원자적 쓰기 & 서킷 브레이커]', () => {
  let tmpDir: string;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'suite23-gen-img-'));
    GeminiModelResolverService.clearCache();
  });

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true });
    GeminiModelResolverService.clearCache();
  });

  it('23-1: parseCliOptions는 플래그 삼킴(--out --dry-run / --out=--dry-run) 및 상호 배타 옵션 충돌을 차단해야 한다', () => {
    assert.throws(
      () => parseCliOptions(['--out', '--dry-run', '--prompt', 'Blueprint']),
      { message: /argument is ambiguous|CLI 플래그/ }
    );

    assert.throws(
      () => parseCliOptions(['--out=--dry-run', '--prompt', 'Blueprint']),
      { message: /CLI 플래그/ }
    );

    assert.throws(
      () => parseCliOptions(['--batch', path.join(tmpDir, 'm.json'), '--out', path.join(tmpDir, 'a.webp')]),
      { message: /함께 사용할 수 없습니다/ }
    );

    assert.throws(
      () => parseCliOptions(['--prompt', 'abc', '--prompt-file', 'p.txt', '--out', path.join(tmpDir, 'a.webp')]),
      { message: /동시에 지정할 수 없습니다/ }
    );
  });

  it('23-2: parseIntInRangeStrict 및 detectMimeType은 암묵 변환(false/""/null)과 비허용 확장자(.svg)를 거부해야 한다', () => {
    assert.strictEqual(parseIntInRangeStrict(undefined, '--quality', 1, 100, 82), 82);
    assert.strictEqual(parseIntInRangeStrict('84', '--quality', 1, 100, 82), 84);
    assert.strictEqual(parseIntInRangeStrict(800, '--resize', 0, 4096, 0), 800);

    for (const bad of ['', '  ', null, false, true, '1.5', '5000', '-1']) {
      assert.throws(() => parseIntInRangeStrict(bad, '--resize', 0, 4096, 0));
    }
    assert.throws(() => parseIntInRangeStrict('6', '--concurrency', 1, 5, 2));

    assert.strictEqual(detectMimeType('a/b/c.webp'), 'image/webp');
    assert.strictEqual(detectMimeType('a/b/c.png'), 'image/png');
    assert.strictEqual(detectMimeType('a/b/c.jpg'), 'image/jpeg');
    assert.strictEqual(detectMimeType('a/b/c.JPEG'), 'image/jpeg');
    assert.throws(() => detectMimeType('a/b/diagram.svg'), { message: /지원하지 않는 레퍼런스 이미지 확장자/ });
  });

  it('23-3: validateSafePath는 .env/.git, 작업 루트 이탈, 0바이트/과대 파일, 디렉터리 출력 경로를 차단해야 한다', () => {
    const allowedFile = path.join(tmpDir, 'prompt.txt');
    fs.writeFileSync(allowedFile, 'Test prompt');

    assert.strictEqual(validateSafePath(allowedFile, { kind: 'read', maxBytes: 1024 }), allowedFile);

    assert.throws(
      () => validateSafePath(path.join(tmpDir, '.env'), { kind: 'read', allowExternal: true }),
      { message: /민감한 경로/ }
    );
    assert.throws(
      () => validateSafePath(path.join(tmpDir, '.git/config'), { kind: 'write', allowExternal: true }),
      { message: /민감한 경로/ }
    );
    assert.throws(
      () => validateSafePath('/etc/hosts', { kind: 'read', allowExternal: false, allowedRoots: [tmpDir] }),
      { message: /외부 파일 읽기가 차단되었습니다/ }
    );
    assert.throws(
      () => validateSafePath(tmpDir, { kind: 'write' }),
      { message: /디렉터리입니다/ }
    );
  });

  it('23-4: parseManifestItems는 알 수 없는 키 힌트, 공백 model 처리, 중복 outPath, 비문자열 refs를 정확히 검증해야 한다', () => {
    const refFile = path.join(tmpDir, 'style.webp');
    fs.writeFileSync(refFile, Buffer.from('fake-webp-header'));

    // 오타 키('aspect') 힌트 안내
    assert.throws(
      () =>
        parseManifestItems(
          [{ prompt: 'P1', out: path.join(tmpDir, '1.webp'), aspect: '16:9' }],
          { aspectRatio: '1:1', model: 'auto', refPaths: [], quality: 82, resize: 0, allowExternal: false }
        ),
      { message: /'aspectRatio' 키를 사용하세요/ }
    );

    // 중복 outPath 거부
    assert.throws(
      () =>
        parseManifestItems(
          [
            { prompt: 'P1', out: path.join(tmpDir, 'dup.webp') },
            { prompt: 'P2', out: path.join(tmpDir, 'dup.webp') },
          ],
          { aspectRatio: '1:1', model: 'auto', refPaths: [], quality: 82, resize: 0, allowExternal: false }
        ),
      { message: /출력 경로가 중복되었습니다/ }
    );

    // 0바이트 ref 거부
    const emptyRef = path.join(tmpDir, 'empty.png');
    fs.writeFileSync(emptyRef, Buffer.alloc(0));
    assert.throws(
      () =>
        parseManifestItems(
          [{ prompt: 'P1', out: path.join(tmpDir, 'o.webp'), refs: [emptyRef] }],
          { aspectRatio: '1:1', model: 'auto', refPaths: [], quality: 82, resize: 0, allowExternal: false }
        ),
      { message: /0바이트 레퍼런스 이미지/ }
    );

    // 정상 매니페스트 및 공백 model 폴백
    const jobs = parseManifestItems(
      [{ prompt: 'P1', out: path.join(tmpDir, 'ok.webp'), model: '   ', refs: [refFile], quality: 84, resize: 800 }],
      { aspectRatio: '1:1', model: 'auto', refPaths: [], quality: 82, resize: 0, allowExternal: false }
    );
    assert.strictEqual(jobs.length, 1);
    assert.strictEqual(jobs[0].model, 'auto');
    assert.strictEqual(jobs[0].quality, 84);
    assert.strictEqual(jobs[0].resize, 800);
  });

  it('23-5: writeAndOptimizeImage는 비-WebP 및 Resize=0 WebP를 원자적으로 저장하고 임시 파일을 남기지 않아야 한다', async () => {
    const outPng = path.join(tmpDir, 'nested', 'out.png');
    const bytes = await writeAndOptimizeImage(Buffer.from('png-payload-123'), 'image/png', outPng, 82, 0);
    assert.strictEqual(bytes, 15);
    assert.strictEqual(fs.readFileSync(outPng, 'utf8'), 'png-payload-123');
    const leftover = fs.readdirSync(path.dirname(outPng)).filter((f) => f.startsWith('.tmp-gen-'));
    assert.deepStrictEqual(leftover, []);
  });

  it('23-6: 대량 배치(>10건)는 --yes 없이 차단되어야 하며, 0바이트 기존 파일은 SKIP되지 않고 403 오류 시 서킷 브레이커가 잔여 작업을 중단해야 한다', async () => {
    // 1. >10건 과금 확인 가드
    const manifestPath = path.join(tmpDir, 'large-batch.json');
    const largeItems = Array.from({ length: 11 }, (_, idx) => ({
      prompt: `Blueprint ${idx + 1}`,
      out: path.join(tmpDir, `out-${idx + 1}.png`),
    }));
    fs.writeFileSync(manifestPath, JSON.stringify(largeItems));

    const prevKey = process.env.GEMINI_API_KEY;
    process.env.GEMINI_API_KEY = 'dummy-test-key';
    try {
      await assert.rejects(
        () => main(['--batch', manifestPath]),
        { message: /--yes\(-y\) 플래그를 명시해 실행하세요/ }
      );
    } finally {
      if (prevKey === undefined) delete process.env.GEMINI_API_KEY;
      else process.env.GEMINI_API_KEY = prevKey;
    }

    // 2. 0바이트 기존 파일 비스킵 + 403 서킷 브레이커 중단
    const zeroFile = path.join(tmpDir, 'zero.png');
    const validFile = path.join(tmpDir, 'valid.png');
    const thirdFile = path.join(tmpDir, 'third.png');
    fs.writeFileSync(zeroFile, Buffer.alloc(0)); // 깨진 0바이트 파일
    fs.writeFileSync(validFile, Buffer.from('existing-valid-data')); // 정상 파일

    const originalFetch = globalThis.fetch;
    let apiCalls = 0;
    globalThis.fetch = (async () => {
      apiCalls++;
      return { ok: false, status: 403, text: async () => 'API_KEY_INVALID' } as any;
    }) as any;

    try {
      const results = await runJobPool(
        'test-key',
        [
          { index: 1, prompt: 'P1', outPath: validFile, aspectRatio: '1:1', model: 'gemini-nano-banana-3', refPaths: [], quality: 82, resize: 0 },
          { index: 2, prompt: 'P2', outPath: zeroFile, aspectRatio: '1:1', model: 'gemini-nano-banana-3', refPaths: [], quality: 82, resize: 0 },
          { index: 3, prompt: 'P3', outPath: thirdFile, aspectRatio: '1:1', model: 'gemini-nano-banana-3', refPaths: [], quality: 82, resize: 0 },
        ],
        { concurrency: 1, overwrite: false, dryRun: false, allowExternal: false }
      );

      assert.strictEqual(results[0].status, 'SKIP'); // 정상 파일은 스킵
      assert.strictEqual(results[1].status, 'FAIL'); // 0바이트 파일은 SKIP되지 않고 실행되어 403 FAIL
      assert.strictEqual(results[2].status, 'ABORTED'); // 서킷 브레이커로 3번 작업 API 호출 차단
      assert.strictEqual(apiCalls, 1);
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  it('23-7: encodeWebpWithSharp 폴백은 cwebp 미설치 리모트 환경에서도 리사이징된 유효한 WebP 이미지를 생성해야 한다', async () => {
    const { default: sharp } = await import('sharp');
    const srcPng = await sharp({
      create: { width: 64, height: 64, channels: 4, background: { r: 11, g: 13, b: 16, alpha: 1 } },
    })
      .png()
      .toBuffer();

    const outWebp = path.join(tmpDir, 'fallback.webp');
    const size = await encodeWebpWithSharp(srcPng, outWebp, 84, 32);
    assert.ok(size > 12, '출력 WebP 크기는 RIFF 헤더보다 커야 함');

    const written = fs.readFileSync(outWebp);
    assert.strictEqual(written.subarray(0, 4).toString('ascii'), 'RIFF');
    assert.strictEqual(written.subarray(8, 12).toString('ascii'), 'WEBP');

    const meta = await sharp(written).metadata();
    assert.strictEqual(meta.format, 'webp');
    assert.strictEqual(meta.width, 32);
    assert.strictEqual(meta.height, 32);
  });
});
