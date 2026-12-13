import { GeminiModelResolverService } from './gemini-model-resolver.service.ts';

export interface ReferenceImageInput {
  base64Data: string;
  mimeType: string;
}

export interface GenerateImageOptions {
  aspectRatio?: '1:1' | '16:9' | '4:3' | '9:16' | '3:4';
  imageSize?: '1K' | '2K' | '4K';
  referenceImages?: ReferenceImageInput[];
  model?: string;
  outputFormat?: 'image/jpeg' | 'image/png';
  timeoutMs?: number;
  maxRetries?: number;
  retryBaseDelayMs?: number;
}

export interface GeneratedImageResult {
  mimeType: string;
  base64Data: string;
  buffer: Buffer;
  modelUsed: string;
  isAiGenerated: true;
}

const VALID_ASPECT_RATIOS = new Set(['1:1', '16:9', '4:3', '9:16', '3:4']);
const VALID_IMAGE_SIZES = new Set(['1K', '2K', '4K']);

function isTransientStatus(status: number): boolean {
  return status === 429 || status === 503;
}

function isTransientError(err: unknown): boolean {
  if (!(err instanceof Error)) return false;
  return err.name === 'TimeoutError' || err.name === 'AbortError';
}

async function fetchJsonWithRetry(
  url: string,
  init: RequestInit,
  options: { timeoutMs: number; maxRetries: number; retryBaseDelayMs: number; model: string }
): Promise<any> {
  const maxAttempts = Math.max(1, Math.min(options.maxRetries, 4));
  let lastError: Error | null = null;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const res = await fetch(url, {
        ...init,
        signal: AbortSignal.timeout(options.timeoutMs),
      });

      if (!res.ok) {
        const errorText = await res.text();
        lastError = new Error(`[Image Generator Error ${res.status} (${options.model})]: ${errorText}`);
        if (isTransientStatus(res.status) && attempt < maxAttempts) {
          const jitter = Math.floor(Math.random() * Math.min(500, options.retryBaseDelayMs));
          const delayMs = options.retryBaseDelayMs * Math.pow(2, attempt - 1) + jitter;
          await new Promise((resolve) => setTimeout(resolve, delayMs));
          continue;
        }
        throw lastError;
      }

      return await res.json();
    } catch (err: unknown) {
      lastError = err instanceof Error ? err : new Error(String(err));
      if (isTransientError(err) && attempt < maxAttempts) {
        const jitter = Math.floor(Math.random() * Math.min(500, options.retryBaseDelayMs));
        const delayMs = options.retryBaseDelayMs * Math.pow(2, attempt - 1) + jitter;
        await new Promise((resolve) => setTimeout(resolve, delayMs));
        continue;
      }
      throw lastError;
    }
  }

  throw lastError || new Error(`[Image Generator Error (${options.model})]: 요청에 실패했습니다.`);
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
    if (!apiKey || apiKey.trim() === '') {
      throw new Error('ImageGeneratorService: GEMINI_API_KEY가 제공되지 않았습니다.');
    }

    if (options.aspectRatio && !VALID_ASPECT_RATIOS.has(options.aspectRatio)) {
      throw new Error(`ImageGeneratorService: 유효하지 않은 aspectRatio입니다: ${options.aspectRatio}`);
    }

    if (options.imageSize && !VALID_IMAGE_SIZES.has(options.imageSize)) {
      throw new Error(`ImageGeneratorService: 유효하지 않은 imageSize입니다: ${options.imageSize}`);
    }

    const model =
      options.model && options.model !== 'auto'
        ? options.model
        : await GeminiModelResolverService.resolveModel(apiKey, 'image');

    if (!/^[a-zA-Z0-9._-]+$/.test(model)) {
      throw new Error(`ImageGeneratorService: 허용되지 않는 모델 식별자입니다: ${model}`);
    }

    const effectiveTimeout = options.timeoutMs ?? 180000;
    const maxRetries = options.maxRetries ?? 3;
    const retryBaseDelayMs = options.retryBaseDelayMs ?? 1500;
    const isImagenModel = model.toLowerCase().startsWith('imagen-');

    // 상표권 침해 방지 및 생존 교육 맥락 시스템 지침
    const safePrompt = `[Context: Emergency survival technical guide. Utilitarian, unbranded, generic tools and items only. Absolutely NO commercial brand logos, trademarks, or copyrighted text labels.]\n${
      options.aspectRatio ? `[Aspect Ratio: ${options.aspectRatio}]\n` : ''
    }${prompt}`;

    if (isImagenModel) {
      // 1. Imagen 3 계열 모델: :predict 엔드포인트 호출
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

      const data = await fetchJsonWithRetry(
        url,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': apiKey,
          },
          body: JSON.stringify(body),
        },
        { timeoutMs: effectiveTimeout, maxRetries, retryBaseDelayMs, model }
      );

      const prediction = data.predictions?.[0];
      const base64Data = prediction?.bytesBase64Encoded;
      const mimeType = prediction?.mimeType || options.outputFormat || 'image/jpeg';

      if (!base64Data) {
        throw new Error(`[Image Generator (${model})]: Imagen 응답에서 이미지 데이터를 추출하지 못했습니다.`);
      }

      return {
        mimeType,
        base64Data,
        buffer: Buffer.from(base64Data, 'base64'),
        modelUsed: model,
        isAiGenerated: true,
      };
    }

    // 2. Gemini 멀티모달 이미지 생성 모델(Nano Banana 계열): :generateContent 호출
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
    const parts: Array<Record<string, unknown>> = [];

    if (Array.isArray(options.referenceImages)) {
      for (const ref of options.referenceImages) {
        const cleaned = String(ref?.base64Data || '').replace(/\s+/g, '');
        if (!cleaned) continue;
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
      // Gemini 이미지 모델은 responseMimeType(텍스트/JSON 전용) 대신 responseModalities + imageConfig 규격 사용
      generationConfig: {
        responseModalities: ['IMAGE'],
        ...(Object.keys(imageConfig).length > 0 ? { imageConfig } : {}),
      },
    };

    const data = await fetchJsonWithRetry(
      url,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify(body),
      },
      { timeoutMs: effectiveTimeout, maxRetries, retryBaseDelayMs, model }
    );

    if (data.promptFeedback?.blockReason === 'SAFETY') {
      throw new Error(`[Image Generator Safety Block]: 프롬프트가 구글 안전 정책에 의해 차단되었습니다.`);
    }

    const candidate = data.candidates?.[0];
    if (candidate?.finishReason === 'SAFETY') {
      throw new Error(`[Image Generator Safety Block]: 이미지 생성이 구글 안전 정책에 의해 중단되었습니다.`);
    }

    const responseParts: any[] = candidate?.content?.parts || [];

    // inlineData 검출
    for (const part of responseParts) {
      if (part.inlineData?.data) {
        const mimeType = part.inlineData.mimeType || options.outputFormat || 'image/jpeg';
        const rawBase64 = String(part.inlineData.data).replace(/\s+/g, '');
        return {
          mimeType,
          base64Data: rawBase64,
          buffer: Buffer.from(rawBase64, 'base64'),
          modelUsed: model,
          isAiGenerated: true,
        };
      }
    }

    // parts 내 data:image base64 텍스트 폴백
    for (const part of responseParts) {
      if (typeof part.text === 'string' && part.text.includes('data:image/')) {
        const match = part.text.match(/data:(image\/[a-zA-Z]+);base64,([A-Za-z0-9+/=]+)/);
        if (match) {
          const mimeType = match[1];
          const rawBase64 = match[2].replace(/\s+/g, '');
          return {
            mimeType,
            base64Data: rawBase64,
            buffer: Buffer.from(rawBase64, 'base64'),
            modelUsed: model,
            isAiGenerated: true,
          };
        }
      }
    }

    throw new Error(`[Image Generator (${model})]: 이미지 데이터를 응답에서 추출하지 못했습니다.`);
  }
}
