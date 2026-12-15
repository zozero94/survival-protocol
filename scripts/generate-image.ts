import dns from 'node:dns';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { parseArgs, promisify } from 'node:util';
import dotenv from 'dotenv';
import {
  ImageGeneratorService,
  VALID_ASPECT_RATIOS,
  VALID_IMAGE_SIZES,
  type AspectRatio,
  type ImageSize,
  type ReferenceImageInput,
} from '../src/services/image-generator.service.ts';
import { GeminiModelResolverService } from '../src/services/gemini-model-resolver.service.ts';

try {
  dns.setDefaultResultOrder('ipv4first');
} catch {}

const __filename = fileURLToPath(import.meta.url);
const PACKAGE_ROOT = path.resolve(path.dirname(__filename), '..');
dotenv.config({ path: path.join(PACKAGE_ROOT, '.env'), quiet: true });

const execFileAsync = promisify(execFile);

const DEFAULT_WEBP_QUALITY = 82;
const DEFAULT_CONCURRENCY = 2;
const MAX_CONCURRENCY = 5;
const MAX_RESIZE_PX = 4096;
const MAX_MANIFEST_BYTES = 1 * 1024 * 1024;
const MAX_PROMPT_BYTES = 64 * 1024;
const MAX_REF_BYTES = 10 * 1024 * 1024;
const MAX_REFS_PER_JOB = 4;
const COST_CONFIRM_THRESHOLD = 10;
const MAX_BATCH_JOBS = 100;
const CWEBP_TIMEOUT_MS = 30_000;
const CWEBP_MAX_BUFFER_BYTES = 10 * 1024 * 1024;
const MODEL_ID_PATTERN = /^[a-zA-Z0-9._-]+$/;

const VALID_ASPECT_RATIO_SET = new Set<string>(VALID_ASPECT_RATIOS);
const VALID_IMAGE_SIZE_SET = new Set<string>(VALID_IMAGE_SIZES);
const ALLOWED_REF_MIME_BY_EXT = new Map<string, string>([
  ['.jpg', 'image/jpeg'],
  ['.jpeg', 'image/jpeg'],
  ['.png', 'image/png'],
  ['.webp', 'image/webp'],
]);

const ALLOWED_MANIFEST_KEYS = new Set([
  'prompt',
  'promptFile',
  'out',
  'aspectRatio',
  'imageSize',
  'model',
  'refs',
  'quality',
  'resize',
]);

const MANIFEST_KEY_HINTS: Record<string, string> = {
  aspect: 'aspectRatio',
  size: 'imageSize',
  ref: 'refs',
  'prompt-file': 'promptFile',
};

const KNOWN_CLI_FLAGS = new Set([
  '--help',
  '-h',
  '--prompt',
  '--prompt-file',
  '--out',
  '--aspect',
  '--size',
  '--model',
  '--ref',
  '--quality',
  '--resize',
  '--batch',
  '--concurrency',
  '--overwrite',
  '--dry-run',
  '--yes',
  '-y',
  '--allow-external',
]);

export interface BatchManifestItem {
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

export interface NormalizedJob {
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

export interface JobResult {
  index: number;
  status: 'OK' | 'SKIP' | 'FAIL' | 'DRY_RUN' | 'ABORTED';
  modelUsed: string;
  elapsedMs: number;
  bytes: number;
  outPath: string;
  error?: string;
}

export interface SafePathOptions {
  kind: 'read' | 'write';
  allowExternal?: boolean;
  maxBytes?: number;
  allowedRoots?: string[];
}

export function printUsage(): void {
  console.log(`Usage:
  npm run gen:image -- --prompt "<text>" --out content/images/pr07-step-01-diagram.webp [options]
  npm run gen:image -- --batch <manifest.json> [options]

Options:
  --prompt <text>       단일 이미지 생성 프롬프트
  --prompt-file <path>  UTF-8 텍스트 파일에서 프롬프트 읽기 (최대 64KB)
  --out <path>          저장 경로 (.webp 확장자 시 cwebp 자동 압축)
  --aspect <ratio>      비율: ${VALID_ASPECT_RATIOS.join(' | ')} (기본: 1:1)
  --size <size>         해상도: ${VALID_IMAGE_SIZES.join(' | ')} (선택)
  --model <id>          모델 ID 또는 auto (기본: auto -> gemini-nano-banana-3 우선)
  --ref <path>          스타일 레퍼런스 이미지 (.jpg/.png/.webp, 최대 ${MAX_REFS_PER_JOB}장)
  --quality <1-100>     cwebp 품질 (기본: ${DEFAULT_WEBP_QUALITY}, 도면 권장: 84)
  --resize <0-${MAX_RESIZE_PX}>    WebP 가로 리사이즈 픽셀 (도면 800, 결과도 1024, 0=원본 유지)
  --batch <file.json>   배치 매니페스트 JSON 경로 (최대 ${MAX_BATCH_JOBS}건)
  --concurrency <1-${MAX_CONCURRENCY}>   배치 동시 실행 수 (기본: ${DEFAULT_CONCURRENCY})
  --overwrite           기존 파일이 있어도 덮어쓰기 (기본: 크기>0 기존 파일 건너뜀)
  --dry-run             실제 API 호출 없이 입력·경로·모델 해석·cwebp 사전 점검
  -y, --yes             ${COST_CONFIRM_THRESHOLD}건 초과 대량 배치 과금 실행 확인
  --allow-external      작업 디렉터리/임시 디렉터리 외부 경로 접근 허용
  -h, --help            도움말 표시

Batch Manifest JSON Schema (Array of objects):
  [
    {
      "prompt": "...",          // 또는 "promptFile": "prompts/p1.txt"
      "out": "content/images/pr07-step-01-diagram.webp",
      "aspectRatio": "1:1",     // 선택 (1:1 | 16:9 | 4:3 | 9:16 | 3:4)
      "imageSize": "1K",        // 선택 (1K | 2K | 4K)
      "model": "auto",          // 선택
      "refs": ["content/images/pr01-step-02-diagram.webp"],
      "quality": 84,            // 선택 (1~100)
      "resize": 800             // 선택 (0~4096)
    }
  ]`);
}

export function detectMimeType(filePath: string): string {
  const ext = path.extname(filePath).toLowerCase();
  const mime = ALLOWED_REF_MIME_BY_EXT.get(ext);
  if (!mime) {
    throw new Error(
      `지원하지 않는 레퍼런스 이미지 확장자입니다(${ext || '없음'}): ${filePath} (허용: .jpg, .jpeg, .png, .webp)`
    );
  }
  return mime;
}

export function parseIntInRangeStrict(
  raw: unknown,
  flagName: string,
  min: number,
  max: number,
  fallback: number
): number {
  if (raw === undefined) return fallback;
  if (typeof raw === 'boolean' || raw === null || typeof raw === 'object') {
    throw new Error(`유효하지 않은 ${flagName} 값입니다(${min}~${max} 정수): ${String(raw)}`);
  }
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (!/^-?\d+$/.test(trimmed)) {
      throw new Error(`유효하지 않은 ${flagName} 값입니다(${min}~${max} 정수): ${raw}`);
    }
    const parsed = Number(trimmed);
    if (!Number.isSafeInteger(parsed) || parsed < min || parsed > max) {
      throw new Error(`유효하지 않은 ${flagName} 범위입니다(${min}~${max}): ${raw}`);
    }
    return parsed;
  }
  if (typeof raw === 'number') {
    if (!Number.isSafeInteger(raw) || raw < min || raw > max) {
      throw new Error(`유효하지 않은 ${flagName} 범위입니다(${min}~${max}): ${raw}`);
    }
    return raw;
  }
  throw new Error(`유효하지 않은 ${flagName} 값입니다: ${String(raw)}`);
}

function validateAspectRatio(raw: unknown, fallback: AspectRatio = '1:1'): AspectRatio {
  const value = raw === undefined ? fallback : raw;
  if (typeof value !== 'string' || !VALID_ASPECT_RATIO_SET.has(value)) {
    throw new Error(`유효하지 않은 --aspect 값입니다: ${String(value)}`);
  }
  return value as AspectRatio;
}

function validateImageSize(raw: unknown): ImageSize | undefined {
  if (raw === undefined) return undefined;
  if (typeof raw !== 'string' || !VALID_IMAGE_SIZE_SET.has(raw)) {
    throw new Error(`유효하지 않은 --size 값입니다: ${String(raw)}`);
  }
  return raw as ImageSize;
}

function isSensitiveSegment(segment: string): boolean {
  const lower = segment.toLowerCase();
  return lower === '.env' || lower.startsWith('.env.') || lower === '.git';
}

function resolveNearestRealAncestor(targetPath: string): { realBase: string; tail: string } {
  let probe = targetPath;
  const segments: string[] = [];
  while (!fs.existsSync(probe)) {
    const parent = path.dirname(probe);
    if (parent === probe) break;
    segments.unshift(path.basename(probe));
    probe = parent;
  }
  const realBase = fs.realpathSync(probe);
  return {
    realBase,
    tail: segments.length > 0 ? path.join(realBase, ...segments) : realBase,
  };
}

function isInsideRoots(realCandidate: string, realRoots: string[]): boolean {
  return realRoots.some((root) => {
    const rel = path.relative(root, realCandidate);
    return rel === '' || (!rel.startsWith('..') && !path.isAbsolute(rel));
  });
}

export function validateSafePath(inputPath: string, options: SafePathOptions): string {
  if (typeof inputPath !== 'string' || inputPath.trim() === '') {
    throw new Error('파일 경로가 비어 있습니다.');
  }

  const resolved = path.resolve(inputPath);
  const parts = resolved.split(path.sep).filter(Boolean);
  if (parts.some(isSensitiveSegment)) {
    throw new Error(`보안상 민감한 경로(.env/.git)는 접근할 수 없습니다: ${inputPath}`);
  }

  const baseRoots = options.allowedRoots ?? [
    process.cwd(),
    os.tmpdir(),
    ...(fs.existsSync('/tmp') ? ['/tmp'] : []),
  ];
  const realRoots = baseRoots.map((r) => {
    const abs = path.resolve(r);
    return fs.existsSync(abs) ? fs.realpathSync(abs) : abs;
  });

  if (options.kind === 'read') {
    if (!fs.existsSync(resolved)) {
      throw new Error(`파일을 찾을 수 없습니다: ${resolved}`);
    }
    const stat = fs.statSync(resolved);
    if (!stat.isFile()) {
      throw new Error(`일반 파일이 아닙니다: ${resolved}`);
    }
    if (options.maxBytes !== undefined && stat.size > options.maxBytes) {
      throw new Error(
        `파일 크기가 제한(${(options.maxBytes / 1024).toFixed(0)} KB)을 초과했습니다: ${resolved}`
      );
    }
    const realTarget = fs.realpathSync(resolved);
    const realParts = realTarget.split(path.sep).filter(Boolean);
    if (realParts.some(isSensitiveSegment)) {
      throw new Error(`보안상 민감한 심볼릭 링크 대상(.env/.git)은 접근할 수 없습니다: ${inputPath}`);
    }
    if (!options.allowExternal && !isInsideRoots(realTarget, realRoots)) {
      throw new Error(`허용된 작업 경로 외부 파일 읽기가 차단되었습니다(--allow-external 필요): ${inputPath}`);
    }
    return resolved;
  }

  if (fs.existsSync(resolved) && fs.statSync(resolved).isDirectory()) {
    throw new Error(`출력 경로가 디렉터리입니다(파일 경로 필요): ${resolved}`);
  }

  const { tail: realTargetEstimate } = resolveNearestRealAncestor(resolved);
  if (!options.allowExternal && !isInsideRoots(realTargetEstimate, realRoots)) {
    throw new Error(`허용된 작업 경로 외부 파일 쓰기가 차단되었습니다(--allow-external 필요): ${inputPath}`);
  }

  return resolved;
}

function resolvePromptInput(
  promptText: unknown,
  promptFile: unknown,
  allowExternal: boolean,
  contextLabel: string
): string {
  if (promptText !== undefined && typeof promptText !== 'string') {
    throw new Error(`${contextLabel}: prompt는 문자열이어야 합니다.`);
  }
  if (promptFile !== undefined && typeof promptFile !== 'string') {
    throw new Error(`${contextLabel}: promptFile은 문자열이어야 합니다.`);
  }
  if (promptText !== undefined && promptFile !== undefined) {
    throw new Error(`${contextLabel}: prompt와 promptFile은 동시에 지정할 수 없습니다.`);
  }

  if (typeof promptFile === 'string') {
    if (promptFile.trim() === '') {
      throw new Error(`${contextLabel}: promptFile 경로가 비어 있습니다.`);
    }
    const safeFile = validateSafePath(promptFile, {
      kind: 'read',
      allowExternal,
      maxBytes: MAX_PROMPT_BYTES,
    });
    const content = fs.readFileSync(safeFile, 'utf8').trim();
    if (!content) {
      throw new Error(`${contextLabel}: 프롬프트 파일이 비어 있습니다: ${safeFile}`);
    }
    return content;
  }

  const trimmed = (typeof promptText === 'string' ? promptText : '').trim();
  if (!trimmed) {
    throw new Error(`${contextLabel}: --prompt 또는 --prompt-file 중 하나는 필수입니다.`);
  }
  if (Buffer.byteLength(trimmed, 'utf8') > MAX_PROMPT_BYTES) {
    throw new Error(`${contextLabel}: 프롬프트 길이가 최대(${MAX_PROMPT_BYTES} bytes)를 초과했습니다.`);
  }
  return trimmed;
}

function validateJobReferencePaths(refPaths: string[], allowExternal: boolean, contextLabel: string): void {
  if (refPaths.length > MAX_REFS_PER_JOB) {
    throw new Error(`${contextLabel}: 레퍼런스 이미지는 작업당 최대 ${MAX_REFS_PER_JOB}장까지 지정할 수 있습니다.`);
  }
  for (const refPath of refPaths) {
    const safeRef = validateSafePath(refPath, {
      kind: 'read',
      allowExternal,
      maxBytes: MAX_REF_BYTES,
    });
    const stat = fs.statSync(safeRef);
    if (stat.size === 0) {
      throw new Error(`${contextLabel}: 0바이트 레퍼런스 이미지는 사용할 수 없습니다: ${safeRef}`);
    }
    detectMimeType(safeRef);
  }
}

async function readReferenceImageCached(
  refPath: string,
  allowExternal: boolean,
  cache: Map<string, Promise<ReferenceImageInput>>
): Promise<ReferenceImageInput> {
  const resolved = validateSafePath(refPath, {
    kind: 'read',
    allowExternal,
    maxBytes: MAX_REF_BYTES,
  });
  let cached = cache.get(resolved);
  if (!cached) {
    cached = (async () => {
      const mimeType = detectMimeType(resolved);
      const buf = await fs.promises.readFile(resolved);
      if (buf.length === 0) {
        throw new Error(`0바이트 레퍼런스 이미지는 사용할 수 없습니다: ${resolved}`);
      }
      return {
        base64Data: buf.toString('base64'),
        mimeType,
      };
    })();
    cache.set(resolved, cached);
  }
  return cached;
}

function ensureSafeCliArg(name: string, val: string | undefined): string | undefined {
  if (val === undefined) return undefined;
  if (KNOWN_CLI_FLAGS.has(val) || val.startsWith('--')) {
    throw new Error(
      `--${name} 값 자리에 CLI 플래그('${val}')가 전달되었습니다. 직전 옵션의 인자가 누락되었는지 확인하세요.`
    );
  }
  return val;
}

export async function preflightCwebp(): Promise<void> {
  try {
    await execFileAsync('cwebp', ['-version'], { timeout: 5_000 });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    throw new Error(
      `WebP 변환에 필요한 'cwebp' 바이너리를 실행할 수 없습니다(${msg}). macOS는 'brew install webp', Linux는 'apt install webp' 후 다시 실행하세요.`
    );
  }
}

export async function encodeWebpWithSharp(
  buffer: Buffer,
  outPath: string,
  quality: number,
  resize: number
): Promise<number> {
  const { default: sharp } = await import('sharp');
  let pipeline = sharp(buffer);
  if (resize > 0) {
    pipeline = pipeline.resize({ width: resize, withoutEnlargement: false });
  }
  await pipeline.webp({ quality }).toFile(outPath);
  const stat = await fs.promises.stat(outPath);
  if (stat.size === 0) {
    throw new Error(`sharp WebP 출력 파일이 0바이트입니다: ${outPath}`);
  }
  return stat.size;
}

export async function writeAndOptimizeImage(
  buffer: Buffer,
  mimeType: string,
  outPath: string,
  quality: number,
  resize: number
): Promise<number> {
  if (buffer.length === 0) {
    throw new Error(`저장할 이미지 버퍼가 비어 있습니다: ${outPath}`);
  }
  if (path.basename(outPath).startsWith('-')) {
    throw new Error(`파일명은 '-'로 시작할 수 없습니다: ${outPath}`);
  }

  const outDir = path.dirname(outPath);
  await fs.promises.mkdir(outDir, { recursive: true });

  const extLower = path.extname(outPath).toLowerCase();
  const skipCwebp = extLower !== '.webp' || (mimeType === 'image/webp' && resize === 0);

  const uniqueToken = `${process.pid}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const tmpOutPath = path.join(outDir, `.tmp-gen-${uniqueToken}${extLower || '.bin'}`);

  if (skipCwebp) {
    try {
      await fs.promises.writeFile(tmpOutPath, buffer, { flag: 'wx', mode: 0o644 });
      const stat = await fs.promises.stat(tmpOutPath);
      if (stat.size === 0) {
        throw new Error(`임시 출력 파일 크기가 0바이트입니다: ${tmpOutPath}`);
      }
      await fs.promises.rename(tmpOutPath, outPath);
      return stat.size;
    } finally {
      try {
        await fs.promises.rm(tmpOutPath, { force: true });
      } catch {}
    }
  }

  const srcExt = mimeType.includes('png') ? '.png' : mimeType.includes('webp') ? '.webp' : '.jpg';
  const tmpInputDir = await fs.promises.mkdtemp(path.join(os.tmpdir(), 'gen-img-'));
  const tmpInputPath = path.join(tmpInputDir, `source${srcExt}`);

  try {
    await fs.promises.writeFile(tmpInputPath, buffer, { flag: 'wx', mode: 0o600 });
    const args = ['-q', String(quality)];
    if (resize > 0) {
      args.push('-resize', String(resize), '0');
    }
    args.push('-o', tmpOutPath, '--', tmpInputPath);
    try {
      await execFileAsync('cwebp', args, {
        timeout: CWEBP_TIMEOUT_MS,
        maxBuffer: CWEBP_MAX_BUFFER_BYTES,
      });
    } catch (err: unknown) {
      const execErr = err as { code?: string; stderr?: Buffer | string; signal?: string; message?: string };
      // 리모트 Linux 컨테이너 등 cwebp 바이너리가 없는 환경에서는 내장 sharp WebP 인코더로 무중단 폴백
      if (execErr.code === 'ENOENT') {
        await encodeWebpWithSharp(buffer, tmpOutPath, quality, resize);
      } else {
        const stderrText = execErr.stderr ? String(execErr.stderr).trim() : '';
        const signalText = execErr.signal ? ` (signal=${execErr.signal})` : '';
        throw new Error(
          `cwebp 변환 실패${signalText}: ${stderrText || execErr.message || String(err)}`
        );
      }
    }

    const stat = await fs.promises.stat(tmpOutPath);
    if (stat.size === 0) {
      throw new Error(`cwebp 출력 파일이 0바이트입니다: ${tmpOutPath}`);
    }
    await fs.promises.rename(tmpOutPath, outPath);
    return stat.size;
  } finally {
    try {
      await fs.promises.rm(tmpOutPath, { force: true });
    } catch {}
    try {
      await fs.promises.rm(tmpInputDir, { recursive: true, force: true });
    } catch {}
  }
}

export interface ManifestDefaults {
  aspectRatio: AspectRatio;
  imageSize?: ImageSize;
  model: string;
  refPaths: string[];
  quality: number;
  resize: number;
  allowExternal: boolean;
}

export function parseManifestItems(rawItems: unknown, defaults: ManifestDefaults): NormalizedJob[] {
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    throw new Error('배치 매니페스트는 비어 있지 않은 JSON 배열이어야 합니다.');
  }
  if (rawItems.length > MAX_BATCH_JOBS) {
    throw new Error(
      `배치 매니페스트 항목 수(${rawItems.length}건)가 최대 허용 한도(${MAX_BATCH_JOBS}건)를 초과했습니다.`
    );
  }

  const jobs: NormalizedJob[] = [];
  const seenOutPaths = new Set<string>();

  rawItems.forEach((rawItem, idx) => {
    const label = `매니페스트[${idx + 1}]`;
    if (!rawItem || typeof rawItem !== 'object' || Array.isArray(rawItem)) {
      throw new Error(`${label}는 객체여야 합니다.`);
    }

    const record = rawItem as Record<string, unknown>;
    for (const key of Object.keys(record)) {
      if (!ALLOWED_MANIFEST_KEYS.has(key)) {
        const hint = MANIFEST_KEY_HINTS[key] ? ` ('${MANIFEST_KEY_HINTS[key]}' 키를 사용하세요)` : '';
        throw new Error(`${label}에 알 수 없는 키 '${key}'가 포함되어 있습니다${hint}.`);
      }
    }

    if (typeof record.out !== 'string' || record.out.trim() === '') {
      throw new Error(`${label}에 유효한 out 문자열 경로가 없습니다.`);
    }

    const outPath = validateSafePath(record.out, {
      kind: 'write',
      allowExternal: defaults.allowExternal,
    });
    if (seenOutPaths.has(outPath)) {
      throw new Error(`${label}의 출력 경로가 중복되었습니다: ${outPath}`);
    }
    seenOutPaths.add(outPath);

    let model = defaults.model;
    if (record.model !== undefined) {
      if (typeof record.model !== 'string') {
        throw new Error(`${label}: model은 문자열이어야 합니다.`);
      }
      model = record.model.trim() || defaults.model;
    }
    if (!MODEL_ID_PATTERN.test(model)) {
      throw new Error(`${label}: 허용되지 않는 모델 식별자입니다: ${model}`);
    }

    let refPaths = defaults.refPaths;
    if (record.refs !== undefined) {
      if (!Array.isArray(record.refs)) {
        throw new Error(`${label}: refs는 문자열 배열이어야 합니다.`);
      }
      refPaths = record.refs.map((entry, refIdx) => {
        if (typeof entry !== 'string' || entry.trim() === '') {
          throw new Error(`${label}: refs[${refIdx}]는 비어 있지 않은 문자열이어야 합니다.`);
        }
        return entry;
      });
    }

    validateJobReferencePaths(refPaths, defaults.allowExternal, label);

    jobs.push({
      index: idx + 1,
      prompt: resolvePromptInput(record.prompt, record.promptFile, defaults.allowExternal, label),
      outPath,
      aspectRatio: validateAspectRatio(record.aspectRatio, defaults.aspectRatio),
      imageSize: validateImageSize(record.imageSize) ?? defaults.imageSize,
      model,
      refPaths,
      quality: parseIntInRangeStrict(record.quality, `${label}.quality`, 1, 100, defaults.quality),
      resize: parseIntInRangeStrict(record.resize, `${label}.resize`, 0, MAX_RESIZE_PX, defaults.resize),
    });
  });

  return jobs;
}

export interface ParsedCliPlan {
  help: boolean;
  dryRun: boolean;
  overwrite: boolean;
  yes: boolean;
  allowExternal: boolean;
  concurrency: number;
  jobs: NormalizedJob[];
}

export function parseCliOptions(argv?: string[]): ParsedCliPlan {
  const { values } = parseArgs({
    args: argv,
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
      yes: { type: 'boolean', short: 'y' },
      'allow-external': { type: 'boolean' },
    },
  });

  if (values.help) {
    return {
      help: true,
      dryRun: false,
      overwrite: false,
      yes: false,
      allowExternal: false,
      concurrency: DEFAULT_CONCURRENCY,
      jobs: [],
    };
  }

  const promptVal = ensureSafeCliArg('prompt', values.prompt);
  const promptFileVal = ensureSafeCliArg('prompt-file', values['prompt-file']);
  const outVal = ensureSafeCliArg('out', values.out);
  const aspectVal = ensureSafeCliArg('aspect', values.aspect);
  const sizeVal = ensureSafeCliArg('size', values.size);
  const modelVal = ensureSafeCliArg('model', values.model);
  const qualityVal = ensureSafeCliArg('quality', values.quality);
  const resizeVal = ensureSafeCliArg('resize', values.resize);
  const batchVal = ensureSafeCliArg('batch', values.batch);
  const concurrencyVal = ensureSafeCliArg('concurrency', values.concurrency);
  const refVals = (values.ref || []).map((entry) => ensureSafeCliArg('ref', entry) as string);

  const dryRun = Boolean(values['dry-run']);
  const overwrite = Boolean(values.overwrite);
  const yes = Boolean(values.yes);
  const allowExternal = Boolean(values['allow-external']);

  const defaultAspect = validateAspectRatio(aspectVal, '1:1');
  const defaultSize = validateImageSize(sizeVal);
  const defaultModel = (modelVal || 'auto').trim() || 'auto';
  if (!MODEL_ID_PATTERN.test(defaultModel)) {
    throw new Error(`허용되지 않는 --model 식별자입니다: ${defaultModel}`);
  }
  const defaultQuality = parseIntInRangeStrict(qualityVal, '--quality', 1, 100, DEFAULT_WEBP_QUALITY);
  const defaultResize = parseIntInRangeStrict(resizeVal, '--resize', 0, MAX_RESIZE_PX, 0);
  const concurrency = parseIntInRangeStrict(
    concurrencyVal,
    '--concurrency',
    1,
    MAX_CONCURRENCY,
    DEFAULT_CONCURRENCY
  );

  let jobs: NormalizedJob[];

  if (batchVal !== undefined) {
    if (promptVal !== undefined || promptFileVal !== undefined || outVal !== undefined) {
      throw new Error('--batch 모드에서는 --prompt, --prompt-file, --out 플래그를 함께 사용할 수 없습니다.');
    }
    const safeManifest = validateSafePath(batchVal, {
      kind: 'read',
      allowExternal,
      maxBytes: MAX_MANIFEST_BYTES,
    });
    const rawItems = JSON.parse(fs.readFileSync(safeManifest, 'utf8'));
    jobs = parseManifestItems(rawItems, {
      aspectRatio: defaultAspect,
      imageSize: defaultSize,
      model: defaultModel,
      refPaths: refVals,
      quality: defaultQuality,
      resize: defaultResize,
      allowExternal,
    });
  } else {
    if (outVal === undefined) {
      throw new Error('단일 모드에서는 --out <path> 옵션이 필수입니다. (--help 참고)');
    }
    const outPath = validateSafePath(outVal, { kind: 'write', allowExternal });
    validateJobReferencePaths(refVals, allowExternal, '단일 작업');
    jobs = [
      {
        index: 1,
        prompt: resolvePromptInput(promptVal, promptFileVal, allowExternal, '단일 작업'),
        outPath,
        aspectRatio: defaultAspect,
        imageSize: defaultSize,
        model: defaultModel,
        refPaths: refVals,
        quality: defaultQuality,
        resize: defaultResize,
      },
    ];
  }

  return {
    help: false,
    dryRun,
    overwrite,
    yes,
    allowExternal,
    concurrency,
    jobs,
  };
}

function isNonEmptyExistingFile(filePath: string): number | null {
  if (!fs.existsSync(filePath)) return null;
  const stat = fs.statSync(filePath);
  if (stat.isFile() && stat.size > 0) {
    return stat.size;
  }
  return null;
}

function isFatalCircuitBreakerError(message: string): boolean {
  return (
    /Error (401|402|403)\b/.test(message) ||
    /quota[_\s-]?exceeded|GenerateRequestsPerDay|spending\s+limit|API_KEY_INVALID/i.test(message)
  );
}

async function runSingleJob(
  apiKey: string,
  job: NormalizedJob,
  options: {
    overwrite: boolean;
    dryRun: boolean;
    allowExternal: boolean;
    signal?: AbortSignal;
    refCache: Map<string, Promise<ReferenceImageInput>>;
  }
): Promise<JobResult> {
  const startedAt = Date.now();
  const existingSize = isNonEmptyExistingFile(job.outPath);

  if (!options.dryRun && !options.overwrite && existingSize !== null) {
    return {
      index: job.index,
      status: 'SKIP',
      modelUsed: job.model,
      elapsedMs: 0,
      bytes: existingSize,
      outPath: job.outPath,
    };
  }

  if (options.dryRun) {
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

  const referenceImages = await Promise.all(
    job.refPaths.map((p) => readReferenceImageCached(p, options.allowExternal, options.refCache))
  );

  const generated = await ImageGeneratorService.generateImage(apiKey, job.prompt, {
    aspectRatio: job.aspectRatio,
    imageSize: job.imageSize,
    model: job.model,
    referenceImages: referenceImages.length > 0 ? referenceImages : undefined,
    signal: options.signal,
  });

  const savedBytes = await writeAndOptimizeImage(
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

export interface JobPoolOptions {
  concurrency: number;
  overwrite: boolean;
  dryRun: boolean;
  allowExternal: boolean;
  abortController?: AbortController;
}

export async function runJobPool(
  apiKey: string,
  jobs: NormalizedJob[],
  options: JobPoolOptions
): Promise<JobResult[]> {
  const results: JobResult[] = new Array(jobs.length);
  const abortController = options.abortController ?? new AbortController();
  const refCache = new Map<string, Promise<ReferenceImageInput>>();
  let cursor = 0;
  let consecutiveFailures = 0;
  let breakerReason: string | null = null;

  async function worker(): Promise<void> {
    while (true) {
      const current = cursor++;
      if (current >= jobs.length) return;
      const job = jobs[current];

      if (abortController.signal.aborted) {
        results[current] = {
          index: job.index,
          status: 'ABORTED',
          modelUsed: job.model,
          elapsedMs: 0,
          bytes: 0,
          outPath: job.outPath,
          error: breakerReason || '사용자 중단 또는 서킷 브레이커 작동으로 취소됨',
        };
        continue;
      }

      const startedAt = Date.now();
      try {
        const res = await runSingleJob(apiKey, job, {
          overwrite: options.overwrite,
          dryRun: options.dryRun,
          allowExternal: options.allowExternal,
          signal: abortController.signal,
          refCache,
        });
        results[current] = res;
        if (res.status === 'OK') {
          consecutiveFailures = 0;
        }
      } catch (err: unknown) {
        const errorMsg = err instanceof Error ? err.message : String(err);
        const aborted = abortController.signal.aborted;
        results[current] = {
          index: job.index,
          status: aborted ? 'ABORTED' : 'FAIL',
          modelUsed: job.model,
          elapsedMs: Date.now() - startedAt,
          bytes: 0,
          outPath: job.outPath,
          error: errorMsg,
        };

        if (!aborted) {
          consecutiveFailures++;
          if (isFatalCircuitBreakerError(errorMsg) || consecutiveFailures >= 3) {
            breakerReason = `서킷 브레이커 발동: ${errorMsg}`;
            abortController.abort(new Error(breakerReason));
          }
        }
      }
    }
  }

  const workerCount = Math.min(options.concurrency, jobs.length);
  await Promise.all(Array.from({ length: workerCount }, () => worker()));
  return results;
}

function printJobReport(results: JobResult[]): number {
  let failedOrAborted = 0;
  for (const r of results) {
    const sizeLabel = r.bytes > 0 ? `${(r.bytes / 1024).toFixed(1)} KB` : '-';
    const showElapsed = r.status === 'DRY_RUN' || r.elapsedMs > 0;
    const timeLabel = showElapsed ? `${(r.elapsedMs / 1000).toFixed(2)}s` : '-';
    const relOut = path.relative(process.cwd(), r.outPath) || r.outPath;
    console.log(
      `[${r.index}/${results.length}] ${r.status.padEnd(7)} | model=${r.modelUsed} | ${timeLabel.padStart(6)} | ${sizeLabel.padStart(8)} | ${relOut}`
    );
    if (r.status === 'FAIL' || r.status === 'ABORTED') {
      failedOrAborted++;
      console.error(`  -> 오류: ${r.error}`);
    }
  }
  return failedOrAborted;
}

export async function main(argv?: string[]): Promise<void> {
  const plan = parseCliOptions(argv);
  if (plan.help) {
    printUsage();
    return;
  }

  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey && !plan.dryRun) {
    throw new Error('.env 또는 환경 변수에 GEMINI_API_KEY가 설정되어 있지 않습니다.');
  }
  if (!apiKey && plan.dryRun) {
    console.warn(
      '⚠️ [gen:image] GEMINI_API_KEY가 없어 --dry-run에서 베이스라인 모델(gemini-nano-banana-3)로 폴백 해석합니다.'
    );
  }

  const needsCwebp = plan.jobs.some((j) => path.extname(j.outPath).toLowerCase() === '.webp');
  if (needsCwebp) {
    if (plan.dryRun) {
      try {
        await preflightCwebp();
      } catch (err: unknown) {
        console.warn(`⚠️ [gen:image] ${err instanceof Error ? err.message : String(err)}`);
      }
    } else {
      await preflightCwebp();
    }
  }

  if (!plan.dryRun) {
    const liveCallCount = plan.jobs.filter(
      (j) => plan.overwrite || isNonEmptyExistingFile(j.outPath) === null
    ).length;
    if (liveCallCount > COST_CONFIRM_THRESHOLD && !plan.yes) {
      const approxUsd = (liveCallCount * 0.034).toFixed(2);
      throw new Error(
        `유료 이미지 생성 작업 ${liveCallCount}건(1K 기준 약 $${approxUsd})이 요청되었습니다. 대량 과금 실수를 막기 위해 --yes(-y) 플래그를 명시해 실행하세요.`
      );
    }
  }

  const abortController = new AbortController();
  const onSignal = (sig: NodeJS.Signals) => {
    console.warn(`\n⚠️ [gen:image] ${sig} 수신 — 진행 중인 작업을 중단하고 요약을 출력합니다.`);
    abortController.abort(new Error(`${sig} 수신으로 작업이 중단되었습니다.`));
  };
  process.once('SIGINT', onSignal);
  process.once('SIGTERM', onSignal);

  try {
    const results = await runJobPool(apiKey, plan.jobs, {
      concurrency: plan.concurrency,
      overwrite: plan.overwrite,
      dryRun: plan.dryRun,
      allowExternal: plan.allowExternal,
      abortController,
    });

    const failedOrAborted = printJobReport(results);
    if (failedOrAborted > 0) {
      process.exitCode = 1;
    }
  } finally {
    process.removeListener('SIGINT', onSignal);
    process.removeListener('SIGTERM', onSignal);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename)) {
  main().catch((err: unknown) => {
    console.error('❌ [gen:image]', err instanceof Error ? err.message : String(err));
    process.exit(1);
  });
}
