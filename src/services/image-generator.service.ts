import { GeminiModelResolverService } from './gemini-model-resolver.service.ts';

export const VALID_ASPECT_RATIOS = ['1:1', '16:9', '4:3', '9:16', '3:4'] as const;
export type AspectRatio = (typeof VALID_ASPECT_RATIOS)[number];

export const VALID_IMAGE_SIZES = ['1K', '2K', '4K'] as const;
export type ImageSize = (typeof VALID_IMAGE_SIZES)[number];

export interface ReferenceImageInput {
  base64Data: string;
  mimeType: string;
}

export interface GenerateImageOptions {
  aspectRatio?: AspectRatio;
  imageSize?: ImageSize;
  referenceImages?: ReferenceImageInput[];
  model?: string;
  outputFormat?: 'image/jpeg' | 'image/png';
  timeoutMs?: number;
  totalTimeoutMs?: number;
  maxRetries?: number;
  retryBaseDelayMs?: number;
  retryOnTimeout?: boolean;
  signal?: AbortSignal;
}

export interface GeneratedImageResult {
  mimeType: string;
  base64Data: string;
  buffer: Buffer;
  modelUsed: string;
  isAiGenerated: true;
}

interface ImagenPredictResponse {
  predictions?: Array<{
    bytesBase64Encoded?: string;
    mimeType?: string;
    raiFilteredReason?: string;
  }>;
}

interface GeminiPart {
  text?: string;
  inlineData?: {
    mimeType?: string;
    data?: string;
  };
}

interface GeminiGenerateContentResponse {
  promptFeedback?: {
    blockReason?: string;
    blockReasonMessage?: string;
  };
  candidates?: Array<{
    finishReason?: string;
    finishMessage?: string;
    content?: {
      parts?: GeminiPart[];
    };
  }>;
}

const VALID_ASPECT_RATIO_SET = new Set<string>(VALID_ASPECT_RATIOS);
const VALID_IMAGE_SIZE_SET = new Set<string>(VALID_IMAGE_SIZES);
const MODEL_ID_PATTERN = /^[a-zA-Z0-9._-]+$/;

const DEFAULT_ATTEMPT_TIMEOUT_MS = 180_000;
const DEFAULT_TOTAL_TIMEOUT_MS = 240_000;
const DEFAULT_MAX_ATTEMPTS = 3;
const MAX_ALLOWED_ATTEMPTS = 4;
const DEFAULT_RETRY_BASE_DELAY_MS = 1_500;
const MAX_RETRY_AFTER_MS = 60_000;
const MAX_ERROR_BODY_LENGTH = 500;

const BLOCKED_REASONS = new Set([
  'SAFETY',
  'IMAGE_SAFETY',
  'PROHIBITED_CONTENT',
  'IMAGE_PROHIBITED_CONTENT',
  'RECITATION',
  'IMAGE_RECITATION',
  'BLOCKLIST',
  'SPII',
  'NO_IMAGE',
]);

const TRANSIENT_NETWORK_CODES = new Set([
  'ECONNRESET',
  'ETIMEDOUT',
  'ECONNREFUSED',
  'EPIPE',
  'ENOTFOUND',
  'EAI_AGAIN',
  'UND_ERR_SOCKET',
  'UND_ERR_CONNECT_TIMEOUT',
  'UND_ERR_HEADERS_TIMEOUT',
  'UND_ERR_BODY_TIMEOUT',
]);

function cleanBase64(raw: string): string {
  return /\s/.test(raw) ? raw.replace(/\s+/g, '') : raw;
}

function sanitizeErrorBody(text: string): string {
  const masked = text.replace(/AIza[0-9A-Za-z_-]{10,}/g, '[REDACTED_API_KEY]');
  const singleLine = masked.replace(/\s+/g, ' ').trim();
  if (singleLine.length <= MAX_ERROR_BODY_LENGTH) {
    return singleLine;
  }
  return `${singleLine.slice(0, MAX_ERROR_BODY_LENGTH)}...(truncated)`;
}

function isTransientStatus(status: number): boolean {
  return status === 429 || status === 502 || status === 503 || status === 504;
}

function isQuotaExhaustedError(status: number, errorText: string): boolean {
  if (status !== 429) return false;
  return /quota[_\s-]?exceeded|GenerateRequestsPerDay|spending\s+limit/i.test(errorText);
}

function parseRetryAfterMs(headerValue: string | null | undefined): number {
  if (!headerValue) return 0;
  const trimmed = headerValue.trim();
  if (/^\d+$/.test(trimmed)) {
    return Math.min(Number(trimmed) * 1000, MAX_RETRY_AFTER_MS);
  }
  const targetMs = Date.parse(trimmed);
  if (Number.isFinite(targetMs)) {
    const delta = targetMs - Date.now();
    return delta > 0 ? Math.min(delta, MAX_RETRY_AFTER_MS) : 0;
  }
  return 0;
}

function isTimeoutOrAbortError(err: unknown): boolean {
  return err instanceof Error && (err.name === 'TimeoutError' || err.name === 'AbortError');
}

function isTransientNetworkError(err: unknown): boolean {
  if (!(err instanceof Error)) return false;
  const cause = (err as Error & { cause?: { code?: unknown } }).cause;
  const code = typeof cause?.code === 'string' ? cause.code : undefined;
  return Boolean(code && TRANSIENT_NETWORK_CODES.has(code));
}

async function sleepWithAbort(ms: number, signal?: AbortSignal): Promise<void> {
  if (ms <= 0) return;
  if (signal?.aborted) {
    throw signal.reason instanceof Error ? signal.reason : new Error('요청이 취소되었습니다.');
  }
  await new Promise<void>((resolve, reject) => {
    const onAbort = () => {
      clearTimeout(timer);
      reject(signal?.reason instanceof Error ? signal.reason : new Error('요청이 취소되었습니다.'));
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

interface RetryFetchConfig {
  attemptTimeoutMs: number;
  totalTimeoutMs: number;
  maxAttempts: number;
  retryBaseDelayMs: number;
  retryOnTimeout: boolean;
  model: string;
  signal?: AbortSignal;
}

async function fetchJsonWithRetry<T>(
  url: string,
  init: RequestInit,
  config: RetryFetchConfig
): Promise<T> {
  const deadlineAt = Date.now() + config.totalTimeoutMs;
  let lastError: Error | null = null;

  for (let attempt = 1; attempt <= config.maxAttempts; attempt++) {
    if (config.signal?.aborted) {
      throw config.signal.reason instanceof Error
        ? config.signal.reason
        : new Error(`[Image Generator (${config.model})]: 요청이 취소되었습니다.`);
    }

    const remainingMs = deadlineAt - Date.now();
    if (remainingMs <= 0) {
      throw (
        lastError ||
        new Error(`[Image Generator Error (${config.model})]: 전체 타임아웃 예산을 초과했습니다.`)
      );
    }

    const perAttemptTimeout = Math.min(config.attemptTimeoutMs, remainingMs);
    const timeoutSignal = AbortSignal.timeout(perAttemptTimeout);
    const attemptSignal = config.signal
      ? AbortSignal.any([timeoutSignal, config.signal])
      : timeoutSignal;

    try {
      const res = await fetch(url, {
        ...init,
        redirect: 'error',
        signal: attemptSignal,
      });

      if (!res.ok) {
        const rawText = await res.text();
        const safeText = sanitizeErrorBody(rawText);
        lastError = new Error(`[Image Generator Error ${res.status} (${config.model})]: ${safeText}`);

        const retryable =
          isTransientStatus(res.status) &&
          !isQuotaExhaustedError(res.status, rawText) &&
          attempt < config.maxAttempts;

        if (retryable) {
          const jitter = Math.floor(Math.random() * Math.min(500, config.retryBaseDelayMs));
          const backoffMs = config.retryBaseDelayMs * Math.pow(2, attempt - 1) + jitter;
          const retryAfterMs = parseRetryAfterMs(res.headers?.get?.('retry-after'));
          const delayMs = Math.max(backoffMs, retryAfterMs);
          if (delayMs < deadlineAt - Date.now()) {
            await sleepWithAbort(delayMs, config.signal);
            continue;
          }
        }
        throw lastError;
      }

      return (await res.json()) as T;
    } catch (err: unknown) {
      lastError = err instanceof Error ? err : new Error(String(err));
      if (config.signal?.aborted) {
        throw lastError;
      }

      const canRetryTimeout = config.retryOnTimeout && isTimeoutOrAbortError(err);
      const canRetryNetwork = isTransientNetworkError(err);

      if ((canRetryTimeout || canRetryNetwork) && attempt < config.maxAttempts) {
        const jitter = Math.floor(Math.random() * Math.min(500, config.retryBaseDelayMs));
        const delayMs = config.retryBaseDelayMs * Math.pow(2, attempt - 1) + jitter;
        if (delayMs < deadlineAt - Date.now()) {
          await sleepWithAbort(delayMs, config.signal);
          continue;
        }
      }
      throw lastError;
    }
  }

  throw lastError || new Error(`[Image Generator Error (${config.model})]: 요청에 실패했습니다.`);
}

/**
 * 🎨 [Image Generator Service]
 * 구글 AI Studio의 최신 이미지 모델(Nano Banana 3 등)을 자동 리졸브하여
 * 야전 생존 도구 식별 에셋 및 방안 A+ 도면을 프로그래밍 방식으로 생성하는 서비스
 */
export class ImageGeneratorService {
  /**
   * 텍스트 프롬프트(및 선택적 스타일 레퍼런스 이미지)를 받아 고화질 이미지를 생성
   */
  public static async generateImage(
    apiKey: string,
    prompt: string,
    options: GenerateImageOptions = {}
  ): Promise<GeneratedImageResult> {
    const normalizedKey = (apiKey || '').trim();
    if (!normalizedKey) {
      throw new Error('ImageGeneratorService: GEMINI_API_KEY가 제공되지 않았습니다.');
    }

    const trimmedPrompt = (typeof prompt === 'string' ? prompt : '').trim();
    if (!trimmedPrompt) {
      throw new Error('ImageGeneratorService: 이미지 생성 프롬프트가 비어 있습니다.');
    }

    if (options.aspectRatio !== undefined && !VALID_ASPECT_RATIO_SET.has(options.aspectRatio)) {
      throw new Error(`ImageGeneratorService: 유효하지 않은 aspectRatio입니다: ${options.aspectRatio}`);
    }

    if (options.imageSize !== undefined && !VALID_IMAGE_SIZE_SET.has(options.imageSize)) {
      throw new Error(`ImageGeneratorService: 유효하지 않은 imageSize입니다: ${options.imageSize}`);
    }

    const attemptTimeoutMs = options.timeoutMs ?? DEFAULT_ATTEMPT_TIMEOUT_MS;
    if (!Number.isFinite(attemptTimeoutMs) || attemptTimeoutMs <= 0) {
      throw new Error(`ImageGeneratorService: 유효하지 않은 timeoutMs입니다: ${options.timeoutMs}`);
    }

    const totalTimeoutMs = options.totalTimeoutMs ?? Math.max(attemptTimeoutMs, DEFAULT_TOTAL_TIMEOUT_MS);
    if (!Number.isFinite(totalTimeoutMs) || totalTimeoutMs <= 0) {
      throw new Error(`ImageGeneratorService: 유효하지 않은 totalTimeoutMs입니다: ${options.totalTimeoutMs}`);
    }

    const rawMaxRetries = options.maxRetries ?? DEFAULT_MAX_ATTEMPTS;
    if (!Number.isFinite(rawMaxRetries) || rawMaxRetries < 1) {
      throw new Error(`ImageGeneratorService: 유효하지 않은 maxRetries입니다: ${options.maxRetries}`);
    }
    const maxAttempts = Math.min(Math.floor(rawMaxRetries), MAX_ALLOWED_ATTEMPTS);

    const retryBaseDelayMs = options.retryBaseDelayMs ?? DEFAULT_RETRY_BASE_DELAY_MS;
    if (!Number.isFinite(retryBaseDelayMs) || retryBaseDelayMs < 0) {
      throw new Error(`ImageGeneratorService: 유효하지 않은 retryBaseDelayMs입니다: ${options.retryBaseDelayMs}`);
    }

    const model =
      options.model && options.model !== 'auto'
        ? options.model.trim()
        : await GeminiModelResolverService.resolveModel(normalizedKey, 'image');

    if (!MODEL_ID_PATTERN.test(model)) {
      throw new Error(`ImageGeneratorService: 허용되지 않는 모델 식별자입니다: ${model}`);
    }

    // 상표권 침해 방지 및 생존 교육 맥락 지침 (비율은 구조화된 API 필드로만 전달)
    const safePrompt =
      `[Context: Emergency survival technical guide. Utilitarian, unbranded, generic tools and items only. Absolutely NO commercial brand logos, trademarks, or copyrighted text labels.]\n${trimmedPrompt}`;

    const retryConfig: RetryFetchConfig = {
      attemptTimeoutMs,
      totalTimeoutMs,
      maxAttempts,
      retryBaseDelayMs,
      retryOnTimeout: options.retryOnTimeout ?? false,
      model,
      signal: options.signal,
    };

    if (model.toLowerCase().startsWith('imagen-')) {
      return this.generateWithImagen(normalizedKey, model, safePrompt, options, retryConfig);
    }

    return this.generateWithGemini(normalizedKey, model, safePrompt, options, retryConfig);
  }

  private static async generateWithImagen(
    apiKey: string,
    model: string,
    safePrompt: string,
    options: GenerateImageOptions,
    retryConfig: RetryFetchConfig
  ): Promise<GeneratedImageResult> {
    if (options.referenceImages && options.referenceImages.length > 0) {
      throw new Error(
        `ImageGeneratorService: Imagen 모델(${model})은 referenceImages 옵션을 지원하지 않습니다.`
      );
    }
    if (options.imageSize) {
      throw new Error(
        `ImageGeneratorService: Imagen 모델(${model})은 imageSize 옵션을 지원하지 않습니다.`
      );
    }

    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:predict`;
    const body = {
      instances: [{ prompt: safePrompt }],
      parameters: {
        sampleCount: 1,
        aspectRatio: options.aspectRatio || '1:1',
        outputOptions: {
          mimeType: options.outputFormat || 'image/jpeg',
        },
      },
    };

    const data = await fetchJsonWithRetry<ImagenPredictResponse>(
      url,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify(body),
      },
      retryConfig
    );

    const prediction = data.predictions?.[0];
    if (prediction?.raiFilteredReason) {
      throw new Error(
        `[Image Generator Safety Block (${prediction.raiFilteredReason})]: 이미지 생성이 구글 안전 정책에 의해 차단되었습니다.`
      );
    }

    const rawBase64 = prediction?.bytesBase64Encoded;
    const mimeType = prediction?.mimeType || options.outputFormat || 'image/jpeg';
    if (!rawBase64) {
      throw new Error(`[Image Generator (${model})]: Imagen 응답에서 이미지 데이터를 추출하지 못했습니다.`);
    }

    const base64Data = cleanBase64(rawBase64);
    const buffer = Buffer.from(base64Data, 'base64');
    if (buffer.length === 0) {
      throw new Error(`[Image Generator (${model})]: Imagen 응답에서 빈 이미지 버퍼가 반환되었습니다.`);
    }

    return {
      mimeType,
      base64Data,
      buffer,
      modelUsed: model,
      isAiGenerated: true,
    };
  }

  private static async generateWithGemini(
    apiKey: string,
    model: string,
    safePrompt: string,
    options: GenerateImageOptions,
    retryConfig: RetryFetchConfig
  ): Promise<GeneratedImageResult> {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
    const parts: Array<Record<string, unknown>> = [];

    if (Array.isArray(options.referenceImages)) {
      for (const ref of options.referenceImages) {
        const cleaned = cleanBase64(String(ref?.base64Data || ''));
        if (!cleaned) {
          throw new Error('ImageGeneratorService: 빈 referenceImages 데이터가 포함되어 있습니다.');
        }
        parts.push({
          inlineData: {
            mimeType: ref.mimeType || 'image/jpeg',
            data: cleaned,
          },
        });
      }
    }
    parts.push({ text: safePrompt });

    const imageConfig: Record<string, string> = {};
    if (options.aspectRatio) imageConfig.aspectRatio = options.aspectRatio;
    if (options.imageSize) imageConfig.imageSize = options.imageSize;

    const body = {
      contents: [
        {
          role: 'user',
          parts,
        },
      ],
      generationConfig: {
        responseModalities: ['IMAGE'],
        ...(Object.keys(imageConfig).length > 0 ? { imageConfig } : {}),
      },
    };

    const data = await fetchJsonWithRetry<GeminiGenerateContentResponse>(
      url,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify(body),
      },
      retryConfig
    );

    return this.extractGeminiImage(data, model, options.outputFormat);
  }

  private static extractGeminiImage(
    data: GeminiGenerateContentResponse,
    model: string,
    fallbackOutputFormat?: 'image/jpeg' | 'image/png'
  ): GeneratedImageResult {
    const promptBlockReason = data.promptFeedback?.blockReason;
    if (promptBlockReason) {
      throw new Error(
        `[Image Generator Safety Block (${promptBlockReason})]: 프롬프트가 구글 안전 정책에 의해 차단되었습니다.`
      );
    }

    const candidate = data.candidates?.[0];
    const finishReason = candidate?.finishReason?.toUpperCase();
    if (finishReason && BLOCKED_REASONS.has(finishReason)) {
      throw new Error(
        `[Image Generator Safety Block (${finishReason})]: 이미지 생성이 구글 안전 정책에 의해 중단되었습니다.`
      );
    }

    const responseParts = candidate?.content?.parts || [];

    for (const part of responseParts) {
      if (part.inlineData?.data) {
        const mimeType = part.inlineData.mimeType || fallbackOutputFormat || 'image/jpeg';
        const base64Data = cleanBase64(String(part.inlineData.data));
        const buffer = Buffer.from(base64Data, 'base64');
        if (buffer.length === 0) {
          throw new Error(`[Image Generator (${model})]: 응답에서 빈 inlineData 이미지 버퍼가 반환되었습니다.`);
        }
        return {
          mimeType,
          base64Data,
          buffer,
          modelUsed: model,
          isAiGenerated: true,
        };
      }
    }

    for (const part of responseParts) {
      if (typeof part.text === 'string' && part.text.includes('data:image/')) {
        const match = part.text.match(/data:(image\/[a-zA-Z0-9.+-]+);base64,([A-Za-z0-9+/=\s]+)/);
        if (match) {
          const mimeType = match[1];
          const base64Data = cleanBase64(match[2]);
          const buffer = Buffer.from(base64Data, 'base64');
          if (buffer.length === 0) {
            throw new Error(`[Image Generator (${model})]: 응답에서 빈 data URL 이미지 버퍼가 반환되었습니다.`);
          }
          return {
            mimeType,
            base64Data,
            buffer,
            modelUsed: model,
            isAiGenerated: true,
          };
        }
      }
    }

    throw new Error(`[Image Generator (${model})]: 이미지 데이터를 응답에서 추출하지 못했습니다.`);
  }
}
