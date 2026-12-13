import crypto from 'node:crypto';

export type GeminiModelCategory = 'flash' | 'pro' | 'image' | 'tts';

export interface ModelRankingInfo {
  id: string;
  major: number;
  minor: number;
  tierScore: number;
}

export interface CachedModelResolution {
  timestamp: number;
  models: Record<GeminiModelCategory, string>;
}

export interface GoogleModelItem {
  name?: string;
  supportedGenerationMethods?: string[];
}

export interface GoogleModelListResponse {
  models?: GoogleModelItem[];
  nextPageToken?: string;
}

interface TupleRankedCandidate {
  id: string;
  tuple: number[];
}

const MODEL_ID_PATTERN = /^[a-zA-Z0-9._-]+$/;
const IMAGE_TIER_WEIGHTS = {
  NANO_BANANA: 200,
  PRO_IMAGE: 100,
  FLASH_IMAGE: 50,
  IMAGEN: 10,
} as const;

function parseSuffixRank(suffix?: string): { stabilityRank: number; revisionRank: number } {
  if (!suffix) {
    return { stabilityRank: 2, revisionRank: 1000 };
  }
  const lower = suffix.toLowerCase();
  if (lower === 'preview') {
    return { stabilityRank: 0, revisionRank: 0 };
  }
  if (lower === 'latest') {
    return { stabilityRank: 2, revisionRank: 1001 };
  }
  const numMatch = lower.match(/(\d{3})$/);
  if (numMatch) {
    return { stabilityRank: 2, revisionRank: parseInt(numMatch[1], 10) };
  }
  return { stabilityRank: 1, revisionRank: 0 };
}

function compareRankTuplesDesc(a: TupleRankedCandidate, b: TupleRankedCandidate): number {
  const len = Math.max(a.tuple.length, b.tuple.length);
  for (let i = 0; i < len; i++) {
    const av = a.tuple[i] ?? 0;
    const bv = b.tuple[i] ?? 0;
    if (av !== bv) {
      return bv - av;
    }
  }
  return 0;
}

/**
 * 🤖 [Gemini Model Auto-Resolver Service]
 * 구글 AI Studio (Generative Language API)의 최신 모델을 런타임에 동적으로 질의·해석하여
 * 코드 수정 없이도 항상 출시된 가장 최신 제미나이 및 이미지/TTS 모델을 자동 사용하는 지능형 리졸버.
 */
export class GeminiModelResolverService {
  private static readonly TTL_MS = 12 * 60 * 60 * 1000; // 12시간 캐시
  private static readonly NEGATIVE_TTL_MS = 60 * 1000; // 실패 시 1분 네거티브 캐시 (지속 지연 방지)
  private static readonly MAX_MODEL_PAGES = 10;
  private static readonly FETCH_MODELS_TOTAL_TIMEOUT_MS = 10_000;
  private static readonly PER_PAGE_TIMEOUT_MS = 5_000;

  private static cacheMap = new Map<string, CachedModelResolution>();
  private static inFlightMap = new Map<string, Promise<Record<GeminiModelCategory, string>>>();
  private static cacheEpoch = 0;

  /**
   * 네트워크 단절 및 API 오류 시 무중단 작동을 보장하는 검증된 최신 베이스라인
   */
  public static readonly BASELINE_MODELS: Record<GeminiModelCategory, string> = {
    flash: 'gemini-2.5-flash',
    pro: 'gemini-2.5-pro',
    image: 'gemini-nano-banana-3',
    tts: 'gemini-2.0-flash',
  };

  private static getCacheKey(apiKey: string): string {
    return crypto.createHash('sha256').update(apiKey).digest('hex').slice(0, 16);
  }

  /**
   * 환경 변수 수동 오버라이드 확인 및 모델 식별자 정규식 검증
   */
  private static getEnvOverride(category: GeminiModelCategory): string | null {
    let raw: string | undefined;
    switch (category) {
      case 'flash':
        raw = process.env.GEMINI_FLASH_MODEL || process.env.GEMINI_MODEL;
        break;
      case 'pro':
        raw = process.env.GEMINI_PRO_MODEL;
        break;
      case 'image':
        raw = process.env.GEMINI_IMAGE_MODEL;
        break;
      case 'tts':
        raw = process.env.GEMINI_TTS_MODEL;
        break;
      default:
        raw = undefined;
    }
    if (!raw) return null;
    const trimmed = raw.trim();
    if (!trimmed) return null;
    if (!MODEL_ID_PATTERN.test(trimmed)) {
      throw new Error(`GeminiModelResolverService: 허용되지 않는 환경변수 모델 식별자입니다: ${trimmed}`);
    }
    return trimmed;
  }

  /**
   * 캐시 초기화 (테스트 및 강제 갱신용)
   */
  public static clearCache(): void {
    this.cacheEpoch++;
    this.cacheMap.clear();
    this.inFlightMap.clear();
  }

  /**
   * 대상 카테고리의 최신 모델명을 동적으로 해석하여 반환 (API 키별 캐시 및 Single-Flight 격리)
   */
  public static async resolveModel(
    apiKey: string,
    category: GeminiModelCategory = 'flash'
  ): Promise<string> {
    const envOverride = this.getEnvOverride(category);
    if (envOverride) {
      return envOverride;
    }

    const normalizedKey = (apiKey || '').trim();
    if (!normalizedKey) {
      return this.BASELINE_MODELS[category];
    }

    const cacheKey = this.getCacheKey(normalizedKey);
    const now = Date.now();
    const cached = this.cacheMap.get(cacheKey);
    if (cached && now - cached.timestamp < this.TTL_MS) {
      return cached.models[category] || this.BASELINE_MODELS[category];
    }

    // 동일 API 키에 대한 In-flight Promise 편승 (Thundering Herd / Cache Stampede 방지)
    let inFlight = this.inFlightMap.get(cacheKey);
    if (!inFlight) {
      const startEpoch = this.cacheEpoch;
      let createdPromise: Promise<Record<GeminiModelCategory, string>> | undefined;
      createdPromise = (async () => {
        try {
          const availableModels = await this.fetchAvailableModels(normalizedKey);
          const resolved = this.rankAndSelectBestModels(availableModels);

          if (this.cacheEpoch === startEpoch) {
            this.cacheMap.set(cacheKey, {
              timestamp: Date.now(),
              models: resolved,
            });
          }

          return resolved;
        } catch (err: unknown) {
          const msg = err instanceof Error ? err.message : String(err);
          const isAuthError = /\b401\b|\b403\b/.test(msg);
          if (isAuthError) {
            console.warn('[GeminiModelResolver] 인증/권한 오류로 모델 목록 조회 실패 — 베이스라인 폴백:', msg);
          } else if (this.cacheEpoch === startEpoch) {
            // 일시 장애 시 1분간 네거티브 캐시로 연속 타임아웃 방어
            this.cacheMap.set(cacheKey, {
              timestamp: Date.now() - this.TTL_MS + this.NEGATIVE_TTL_MS,
              models: { ...this.BASELINE_MODELS },
            });
          }
          return { ...this.BASELINE_MODELS };
        } finally {
          if (this.inFlightMap.get(cacheKey) === createdPromise) {
            this.inFlightMap.delete(cacheKey);
          }
        }
      })();
      this.inFlightMap.set(cacheKey, createdPromise);
      inFlight = createdPromise;
    }

    const resolved = await inFlight;
    return resolved[category] || this.BASELINE_MODELS[category];
  }

  /**
   * 구글 models.list API 호출 (x-goog-api-key 헤더 인증, pageSize=1000 & nextPageToken 페이지네이션)
   */
  public static async fetchAvailableModels(apiKey: string): Promise<string[]> {
    const normalizedKey = (apiKey || '').trim();
    const deadlineAt = Date.now() + this.FETCH_MODELS_TOTAL_TIMEOUT_MS;
    const seen = new Set<string>();
    const results: string[] = [];
    let pageToken: string | undefined;

    for (let page = 0; page < this.MAX_MODEL_PAGES; page++) {
      const remainingMs = deadlineAt - Date.now();
      if (remainingMs <= 0) break;

      const params = new URLSearchParams({ pageSize: '1000' });
      if (pageToken) {
        params.set('pageToken', pageToken);
      }

      const url = `https://generativelanguage.googleapis.com/v1beta/models?${params.toString()}`;
      const res = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': normalizedKey,
        },
        redirect: 'error',
        signal: AbortSignal.timeout(Math.min(this.PER_PAGE_TIMEOUT_MS, remainingMs)),
      });

      if (!res.ok) {
        throw new Error(`Models API responded with status ${res.status}`);
      }

      const data = (await res.json()) as GoogleModelListResponse;
      const rawList: GoogleModelItem[] = Array.isArray(data?.models) ? data.models : [];

      for (const m of rawList) {
        const methods: string[] = Array.isArray(m.supportedGenerationMethods)
          ? m.supportedGenerationMethods
          : [];
        if (!methods.includes('generateContent') && !methods.includes('predict')) continue;
        const cleanId = String(m.name || '').replace(/^models\//, '');
        if (cleanId.length > 0 && !seen.has(cleanId)) {
          seen.add(cleanId);
          results.push(cleanId);
        }
      }

      if (!data?.nextPageToken) break;
      pageToken = data.nextPageToken;
    }

    return results;
  }

  /**
   * 모델 목록에서 카테고리별 최신/최고 성능 모델을 시맨틱 랭킹하여 선정
   */
  public static rankAndSelectBestModels(
    modelIds: string[]
  ): Record<GeminiModelCategory, string> {
    return {
      flash: this.selectBestFlashModel(modelIds),
      pro: this.selectBestProModel(modelIds),
      image: this.selectBestImageModel(modelIds),
      tts: this.selectBestTtsModel(modelIds),
    };
  }

  /**
   * [Flash 모델 랭킹]
   * gemini-{major}.{minor}-flash(-lite)?(-001|-002|-latest|\d{3})?
   * CoT/추론(thinking), 실험(exp), TTS/Image/Audio 모델 배제
   */
  public static selectBestFlashModel(modelIds: string[]): string {
    const candidates: TupleRankedCandidate[] = [];

    for (const id of modelIds) {
      if (/(tts|image|cyber|audio|preview|thinking|exp|experimental)/i.test(id)) continue;

      const match = id.match(/^gemini-(\d+)(?:\.(\d+))?-flash(?:-(lite))?(?:-(001|002|latest|\d{3}))?$/i);
      if (match) {
        const major = parseInt(match[1], 10);
        const minor = match[2] ? parseInt(match[2], 10) : 0;
        const isLite = Boolean(match[3]);
        const { stabilityRank, revisionRank } = parseSuffixRank(match[4]);
        candidates.push({
          id,
          tuple: [major, minor, isLite ? 0 : 1, stabilityRank, revisionRank],
        });
      }
    }

    if (candidates.length === 0) {
      return this.BASELINE_MODELS.flash;
    }

    candidates.sort(compareRankTuplesDesc);
    return candidates[0].id;
  }

  /**
   * [Pro 모델 랭킹]
   * gemini-{major}.{minor}-pro(-001|-002|-latest|\d{3})?
   */
  public static selectBestProModel(modelIds: string[]): string {
    const candidates: TupleRankedCandidate[] = [];

    for (const id of modelIds) {
      if (/(image|vision|preview|thinking|exp|experimental)/i.test(id)) continue;

      const match = id.match(/^gemini-(\d+)(?:\.(\d+))?-pro(?:-(001|002|latest|\d{3}))?$/i);
      if (match) {
        const major = parseInt(match[1], 10);
        const minor = match[2] ? parseInt(match[2], 10) : 0;
        const { stabilityRank, revisionRank } = parseSuffixRank(match[3]);
        candidates.push({
          id,
          tuple: [major, minor, stabilityRank, revisionRank],
        });
      }
    }

    if (candidates.length === 0) {
      return this.BASELINE_MODELS.pro;
    }

    candidates.sort(compareRankTuplesDesc);
    return candidates[0].id;
  }

  /**
   * [Image 모델 랭킹 — 튜플 비교로 minor>=100 오버플로 방지]
   * 1순위: gemini-nano-banana-{major}.{minor}(-(preview|latest|\d{3}))? (tier: 200)
   * 2순위: gemini-{major}.{minor}-pro-image(-...) 및 nano-banana-pro(-...) (tier: 100)
   * 3순위: gemini-{major}.{minor}-flash(-lite)?-image(-...) (tier: 50, 일반 > lite)
   * 4순위: imagen-{major}.{minor}(-(ultra|generate|fast))?(-...) (tier: 10, capability 제외)
   * 동일 티어 내 비교 순서: [tierWeight, major, minor, variantRank, stabilityRank, revisionRank]
   */
  public static selectBestImageModel(modelIds: string[]): string {
    const candidates: TupleRankedCandidate[] = [];

    for (const id of modelIds) {
      // 1. gemini-nano-banana-* (최신 플래그십 네이티브 이미지 생성 라인업)
      const nanoBananaMatch = id.match(
        /^gemini-nano-banana-(\d+)(?:\.(\d+))?(?:-(preview|latest|\d{3}))?$/i
      );
      if (nanoBananaMatch) {
        const major = parseInt(nanoBananaMatch[1], 10);
        const minor = nanoBananaMatch[2] ? parseInt(nanoBananaMatch[2], 10) : 0;
        const { stabilityRank, revisionRank } = parseSuffixRank(nanoBananaMatch[3]);
        candidates.push({
          id,
          tuple: [IMAGE_TIER_WEIGHTS.NANO_BANANA, major, minor, 1, stabilityRank, revisionRank],
        });
        continue;
      }

      // 2a. gemini-{major}.{minor}-pro-image
      const proImageMatch = id.match(
        /^gemini-(\d+)(?:\.(\d+))?-pro-image(?:-(preview|latest|\d{3}))?$/i
      );
      if (proImageMatch) {
        const major = parseInt(proImageMatch[1], 10);
        const minor = proImageMatch[2] ? parseInt(proImageMatch[2], 10) : 0;
        const { stabilityRank, revisionRank } = parseSuffixRank(proImageMatch[3]);
        candidates.push({
          id,
          tuple: [IMAGE_TIER_WEIGHTS.PRO_IMAGE, major, minor, 1, stabilityRank, revisionRank],
        });
        continue;
      }

      // 2b. nano-banana-pro(-preview|-latest|\d{3})? 별칭 (3.0 Pro Image 계열 대응)
      const nanoProAliasMatch = id.match(/^nano-banana-pro(?:-(preview|latest|\d{3}))?$/i);
      if (nanoProAliasMatch) {
        const { stabilityRank, revisionRank } = parseSuffixRank(nanoProAliasMatch[1]);
        candidates.push({
          id,
          tuple: [IMAGE_TIER_WEIGHTS.PRO_IMAGE, 3, 0, 0, stabilityRank, revisionRank],
        });
        continue;
      }

      // 3. gemini-{major}.{minor}-flash(-lite)?-image
      const flashImageMatch = id.match(
        /^gemini-(\d+)(?:\.(\d+))?-flash(?:-(lite))?-image(?:-(preview|latest|\d{3}))?$/i
      );
      if (flashImageMatch) {
        const major = parseInt(flashImageMatch[1], 10);
        const minor = flashImageMatch[2] ? parseInt(flashImageMatch[2], 10) : 0;
        const isLite = Boolean(flashImageMatch[3]);
        const { stabilityRank, revisionRank } = parseSuffixRank(flashImageMatch[4]);
        candidates.push({
          id,
          tuple: [
            IMAGE_TIER_WEIGHTS.FLASH_IMAGE,
            major,
            minor,
            isLite ? 0 : 1,
            stabilityRank,
            revisionRank,
          ],
        });
        continue;
      }

      // 4. imagen-{major}.{minor} (capability 편집/업스케일 전용 모델 제외)
      if (/capability/i.test(id)) continue;
      const imagenMatch = id.match(
        /^imagen-(\d+)(?:\.(\d+))?(?:-(ultra|generate|fast))?(?:-(preview|latest|generate-\d{3}|\d{3}))?$/i
      );
      if (imagenMatch) {
        const major = parseInt(imagenMatch[1], 10);
        const minor = imagenMatch[2] ? parseInt(imagenMatch[2], 10) : 0;
        const variant = imagenMatch[3]?.toLowerCase();
        const variantRank = variant === 'ultra' ? 3 : variant === 'generate' ? 2 : variant === 'fast' ? 0 : 1;
        const { stabilityRank, revisionRank } = parseSuffixRank(imagenMatch[4]);
        candidates.push({
          id,
          tuple: [IMAGE_TIER_WEIGHTS.IMAGEN, major, minor, variantRank, stabilityRank, revisionRank],
        });
      }
    }

    if (candidates.length === 0) {
      return this.BASELINE_MODELS.image;
    }

    candidates.sort(compareRankTuplesDesc);
    return candidates[0].id;
  }

  /**
   * [TTS 모델 랭킹]
   * gemini-{major}.{minor}-flash(-lite)?(-preview)?-tts(-001|-002|-latest|\d{3})?
   */
  public static selectBestTtsModel(modelIds: string[]): string {
    const candidates: TupleRankedCandidate[] = [];

    for (const id of modelIds) {
      const match = id.match(
        /^gemini-(\d+)(?:\.(\d+))?-flash(?:-(lite))?(?:-(preview))?-tts(?:-(001|002|latest|\d{3}))?$/i
      );
      if (match) {
        const major = parseInt(match[1], 10);
        const minor = match[2] ? parseInt(match[2], 10) : 0;
        const isLite = Boolean(match[3]);
        const isPreview = Boolean(match[4]);
        const { revisionRank } = parseSuffixRank(match[5]);
        candidates.push({
          id,
          tuple: [major, minor, isLite ? 0 : 1, isPreview ? 0 : 1, revisionRank],
        });
      }
    }

    if (candidates.length === 0) {
      return this.BASELINE_MODELS.tts;
    }

    candidates.sort(compareRankTuplesDesc);
    return candidates[0].id;
  }
}
