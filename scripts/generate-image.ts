import 'dotenv/config';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { parseArgs } from 'node:util';
import {
  ImageGeneratorService,
  type GenerateImageOptions,
  type ReferenceImageInput,
} from '../src/services/image-generator.service.ts';
import { GeminiModelResolverService } from '../src/services/gemini-model-resolver.service.ts';

type AspectRatio = NonNullable<GenerateImageOptions['aspectRatio']>;
type ImageSize = NonNullable<GenerateImageOptions['imageSize']>;

interface BatchManifestItem {
  prompt?: string;
  promptFile?: string;
  out: string;
  aspectRatio?: AspectRatio;
  imageSize?: ImageSize;
  model?: string;
  refs?: string[];
  quality?: number;
  resize?: number;
}

interface NormalizedJob {
  index: number;
  prompt: string;
  outPath: string;
  aspectRatio: AspectRatio;
  imageSize?: ImageSize;
  model: string;
  refPaths: string[];
  quality: number;
  resize: number;
}

interface JobResult {
  index: number;
  status: 'OK' | 'SKIP' | 'FAIL' | 'DRY_RUN';
  modelUsed: string;
  elapsedMs: number;
  bytes: number;
  outPath: string;
  error?: string;
}

const VALID_ASPECT_RATIOS = new Set<AspectRatio>(['1:1', '16:9', '4:3', '9:16', '3:4']);
const VALID_IMAGE_SIZES = new Set<ImageSize>(['1K', '2K', '4K']);

function printUsage(): void {
  console.log(`Usage:
  npm run gen:image -- --prompt "<text>" --out <path> [options]
  npm run gen:image -- --batch <manifest.json> [options]

Options:
  --prompt <text>       단일 이미지 생성 프롬프트
  --prompt-file <path>  UTF-8 텍스트 파일에서 프롬프트 읽기
  --out <path>          저장 경로 (.webp 확장자 시 cwebp 자동 압축)
  --aspect <ratio>      비율: 1:1 | 16:9 | 4:3 | 9:16 | 3:4 (기본: 1:1)
  --size <size>         해상도: 1K | 2K | 4K (선택)
  --model <id>          모델 ID 또는 auto (기본: auto -> gemini-nano-banana-3 우선)
  --ref <path>          스타일 레퍼런스 이미지 경로 (복수 지정 가능)
  --quality <1-100>     cwebp 품질 (기본: 82)
  --resize <px>         WebP 가로 리사이즈 픽셀 (0 또는 미지정 시 원본 유지)
  --batch <file.json>   배치 매니페스트 JSON 경로 (배열)
  --concurrency <1-5>   배치 동시 실행 수 (기본: 2)
  --overwrite           기존 파일이 있어도 덮어쓰기 (기본: 건너뜀)
  --dry-run             실제 API 이미지 생성 없이 입력·모델 해석만 검증
  -h, --help            도움말 표시`);
}

function detectMimeType(filePath: string): string {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === '.webp') return 'image/webp';
  if (ext === '.png') return 'image/png';
  return 'image/jpeg';
}

function parseQuality(raw: unknown, fallback = 82): number {
  if (raw === undefined) return fallback;
  const num = Number(raw);
  if (!Number.isInteger(num) || num < 1 || num > 100) {
    throw new Error(`유효하지 않은 --quality 값입니다(1~100): ${raw}`);
  }
  return num;
}

function parseResize(raw: unknown, fallback = 0): number {
  if (raw === undefined) return fallback;
  const num = Number(raw);
  if (!Number.isInteger(num) || num < 0) {
    throw new Error(`유효하지 않은 --resize 값입니다(0 이상 정수): ${raw}`);
  }
  return num;
}

function validateAspectRatio(raw: unknown, fallback: AspectRatio = '1:1'): AspectRatio {
  const value = (raw ?? fallback) as AspectRatio;
  if (!VALID_ASPECT_RATIOS.has(value)) {
    throw new Error(`유효하지 않은 --aspect 값입니다: ${value}`);
  }
  return value;
}

function validateImageSize(raw: unknown): ImageSize | undefined {
  if (raw === undefined) return undefined;
  const value = raw as ImageSize;
  if (!VALID_IMAGE_SIZES.has(value)) {
    throw new Error(`유효하지 않은 --size 값입니다: ${value}`);
  }
  return value;
}

function loadPrompt(promptText?: string, promptFile?: string): string {
  if (promptFile) {
    const resolved = path.resolve(promptFile);
    if (!fs.existsSync(resolved)) {
      throw new Error(`프롬프트 파일을 찾을 수 없습니다: ${resolved}`);
    }
    const content = fs.readFileSync(resolved, 'utf8').trim();
    if (!content) {
      throw new Error(`프롬프트 파일이 비어 있습니다: ${resolved}`);
    }
    return content;
  }
  const trimmed = (promptText || '').trim();
  if (!trimmed) {
    throw new Error('--prompt 또는 --prompt-file 중 하나는 필수입니다.');
  }
  return trimmed;
}

function loadReferenceImages(refPaths: string[]): ReferenceImageInput[] {
  return refPaths.map((refPath) => {
    const resolved = path.resolve(refPath);
    if (!fs.existsSync(resolved)) {
      throw new Error(`레퍼런스 이미지를 찾을 수 없습니다: ${resolved}`);
    }
    return {
      base64Data: fs.readFileSync(resolved).toString('base64'),
      mimeType: detectMimeType(resolved),
    };
  });
}

function saveImageOutput(
  buffer: Buffer,
  mimeType: string,
  outPath: string,
  quality: number,
  resize: number
): number {
  fs.mkdirSync(path.dirname(outPath), { recursive: true });

  if (path.extname(outPath).toLowerCase() !== '.webp') {
    fs.writeFileSync(outPath, buffer);
    return fs.statSync(outPath).size;
  }

  const ext = mimeType.includes('png') ? '.png' : mimeType.includes('webp') ? '.webp' : '.jpg';
  const tmpFile = path.join(
    os.tmpdir(),
    `gen-img-${process.pid}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext}`
  );

  try {
    fs.writeFileSync(tmpFile, buffer);
    const args = ['-q', String(quality)];
    if (resize > 0) {
      args.push('-resize', String(resize), '0');
    }
    args.push(tmpFile, '-o', outPath);
    execFileSync('cwebp', args, { stdio: 'pipe' });
    return fs.statSync(outPath).size;
  } finally {
    if (fs.existsSync(tmpFile)) {
      fs.unlinkSync(tmpFile);
    }
  }
}

async function runSingleJob(
  apiKey: string,
  job: NormalizedJob,
  overwrite: boolean,
  dryRun: boolean
): Promise<JobResult> {
  const startedAt = Date.now();

  if (!overwrite && fs.existsSync(job.outPath)) {
    return {
      index: job.index,
      status: 'SKIP',
      modelUsed: job.model,
      elapsedMs: 0,
      bytes: fs.statSync(job.outPath).size,
      outPath: job.outPath,
    };
  }

  const referenceImages = loadReferenceImages(job.refPaths);

  if (dryRun) {
    const resolvedModel =
      job.model !== 'auto'
        ? job.model
        : await GeminiModelResolverService.resolveModel(apiKey, 'image');
    return {
      index: job.index,
      status: 'DRY_RUN',
      modelUsed: resolvedModel,
      elapsedMs: Date.now() - startedAt,
      bytes: 0,
      outPath: job.outPath,
    };
  }

  const generated = await ImageGeneratorService.generateImage(apiKey, job.prompt, {
    aspectRatio: job.aspectRatio,
    imageSize: job.imageSize,
    model: job.model,
    referenceImages: referenceImages.length > 0 ? referenceImages : undefined,
  });

  const savedBytes = saveImageOutput(
    generated.buffer,
    generated.mimeType,
    job.outPath,
    job.quality,
    job.resize
  );

  return {
    index: job.index,
    status: 'OK',
    modelUsed: generated.modelUsed,
    elapsedMs: Date.now() - startedAt,
    bytes: savedBytes,
    outPath: job.outPath,
  };
}

async function runBatchPool(
  apiKey: string,
  jobs: NormalizedJob[],
  concurrency: number,
  overwrite: boolean,
  dryRun: boolean
): Promise<JobResult[]> {
  const results: JobResult[] = new Array(jobs.length);
  let cursor = 0;

  async function worker(): Promise<void> {
    while (true) {
      const current = cursor++;
      if (current >= jobs.length) return;
      const job = jobs[current];
      try {
        results[current] = await runSingleJob(apiKey, job, overwrite, dryRun);
      } catch (err: unknown) {
        results[current] = {
          index: job.index,
          status: 'FAIL',
          modelUsed: job.model,
          elapsedMs: 0,
          bytes: 0,
          outPath: job.outPath,
          error: err instanceof Error ? err.message : String(err),
        };
      }
    }
  }

  const workers = Array.from({ length: Math.min(concurrency, jobs.length) }, () => worker());
  await Promise.all(workers);
  return results;
}

async function main(): Promise<void> {
  const { values } = parseArgs({
    allowPositionals: false,
    options: {
      help: { type: 'boolean', short: 'h' },
      prompt: { type: 'string' },
      'prompt-file': { type: 'string' },
      out: { type: 'string' },
      aspect: { type: 'string' },
      size: { type: 'string' },
      model: { type: 'string' },
      ref: { type: 'string', multiple: true },
      quality: { type: 'string' },
      resize: { type: 'string' },
      batch: { type: 'string' },
      concurrency: { type: 'string' },
      overwrite: { type: 'boolean' },
      'dry-run': { type: 'boolean' },
    },
  });

  if (values.help) {
    printUsage();
    return;
  }

  const dryRun = Boolean(values['dry-run']);
  const overwrite = Boolean(values.overwrite);
  const defaultAspect = validateAspectRatio(values.aspect, '1:1');
  const defaultSize = validateImageSize(values.size);
  const defaultModel = (values.model || 'auto').trim();
  const defaultRefs = values.ref || [];
  const defaultQuality = parseQuality(values.quality, 82);
  const defaultResize = parseResize(values.resize, 0);
  const parsedConcurrency = values.concurrency ? Number(values.concurrency) : 2;
  if (!Number.isInteger(parsedConcurrency) || parsedConcurrency < 1) {
    throw new Error(`유효하지 않은 --concurrency 값입니다: ${values.concurrency}`);
  }
  const concurrency = Math.max(1, Math.min(parsedConcurrency, 5));

  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey && !dryRun) {
    throw new Error('.env 또는 환경 변수에 GEMINI_API_KEY가 설정되어 있지 않습니다.');
  }

  const jobs: NormalizedJob[] = [];

  if (values.batch) {
    const manifestPath = path.resolve(values.batch);
    if (!fs.existsSync(manifestPath)) {
      throw new Error(`배치 매니페스트를 찾을 수 없습니다: ${manifestPath}`);
    }
    const rawItems = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    if (!Array.isArray(rawItems) || rawItems.length === 0) {
      throw new Error('배치 매니페스트는 비어 있지 않은 JSON 배열이어야 합니다.');
    }
    rawItems.forEach((item: BatchManifestItem, idx: number) => {
      if (!item || typeof item.out !== 'string' || item.out.trim() === '') {
        throw new Error(`매니페스트[${idx}]에 out 경로가 없습니다.`);
      }
      jobs.push({
        index: idx + 1,
        prompt: loadPrompt(item.prompt, item.promptFile),
        outPath: path.resolve(item.out),
        aspectRatio: validateAspectRatio(item.aspectRatio, defaultAspect),
        imageSize: validateImageSize(item.imageSize) ?? defaultSize,
        model: (item.model || defaultModel).trim(),
        refPaths: Array.isArray(item.refs) ? item.refs : defaultRefs,
        quality: parseQuality(item.quality, defaultQuality),
        resize: parseResize(item.resize, defaultResize),
      });
    });
  } else {
    if (!values.out) {
      throw new Error('단일 모드에서는 --out <path> 옵션이 필수입니다. (--help 참고)');
    }
    jobs.push({
      index: 1,
      prompt: loadPrompt(values.prompt, values['prompt-file']),
      outPath: path.resolve(values.out),
      aspectRatio: defaultAspect,
      imageSize: defaultSize,
      model: defaultModel,
      refPaths: defaultRefs,
      quality: defaultQuality,
      resize: defaultResize,
    });
  }

  const results = await runBatchPool(apiKey, jobs, concurrency, overwrite, dryRun);

  let failedCount = 0;
  for (const r of results) {
    const sizeLabel = r.bytes > 0 ? `${(r.bytes / 1024).toFixed(1)} KB` : '-';
    const timeLabel = r.elapsedMs > 0 ? `${(r.elapsedMs / 1000).toFixed(2)}s` : '-';
    const relOut = path.relative(process.cwd(), r.outPath) || r.outPath;
    console.log(
      `[${r.index}/${results.length}] ${r.status.padEnd(7)} | model=${r.modelUsed} | ${timeLabel.padStart(6)} | ${sizeLabel.padStart(8)} | ${relOut}`
    );
    if (r.status === 'FAIL') {
      failedCount++;
      console.error(`  ↳ Error: ${r.error}`);
    }
  }

  if (failedCount > 0) {
    process.exitCode = 1;
  }
}

main().catch((err: unknown) => {
  console.error('❌ [gen:image]', err instanceof Error ? err.message : String(err));
  process.exit(1);
});
