/**
 * [i18n Layer]
 * 지원 언어 정의 및 메타데이터
 */
export type SupportedLocale = 'ko' | 'en' | 'ja' | 'es' | 'de' | 'pt' | 'zh-TW';

export interface LocaleMeta {
  code: SupportedLocale;
  name: string;
  nativeName: string;
  flag: string;
}

export const SUPPORTED_LOCALES: Record<SupportedLocale, LocaleMeta> = {
  ko: { code: 'ko', name: 'Korean', nativeName: '한국어', flag: '🇰🇷' },
  en: { code: 'en', name: 'English', nativeName: 'English', flag: '🇺🇸' },
  ja: { code: 'ja', name: 'Japanese', nativeName: '日本語', flag: '🇯🇵' },
  es: { code: 'es', name: 'Spanish', nativeName: 'Español', flag: '🇪🇸' },
  de: { code: 'de', name: 'German', nativeName: 'Deutsch', flag: '🇩🇪' },
  pt: { code: 'pt', name: 'Portuguese', nativeName: 'Português', flag: '🇧🇷' },
  'zh-TW': { code: 'zh-TW', name: 'Traditional Chinese', nativeName: '繁體中文', flag: '🇹🇼' },
};

export const DEFAULT_LOCALE: SupportedLocale = 'ko';

/**
 * URL 하위 경로 슬러그 (BCP-47 소문자 표준 + wrangler drop-trailing-slash 정합성)
 */
export const LOCALE_URL_SLUG: Record<SupportedLocale, string> = {
  ko: '',
  en: 'en',
  ja: 'ja',
  es: 'es',
  de: 'de',
  pt: 'pt',
  'zh-TW': 'zh-tw',
};

/**
 * HTML hreflang 및 JSON-LD inLanguage 표준 태그
 */
export const LOCALE_HREFLANG: Record<SupportedLocale, string> = {
  ko: 'ko',
  en: 'en',
  ja: 'ja',
  es: 'es',
  de: 'de',
  pt: 'pt',
  'zh-TW': 'zh-Hant',
};

export const URL_SLUG_TO_LOCALE: Record<string, SupportedLocale> = {
  en: 'en',
  ja: 'ja',
  es: 'es',
  de: 'de',
  pt: 'pt',
  'zh-tw': 'zh-TW',
};

export const LOCALE_OG_CODE: Record<SupportedLocale, string> = {
  ko: 'ko_KR',
  en: 'en_US',
  ja: 'ja_JP',
  es: 'es_ES',
  de: 'de_DE',
  pt: 'pt_BR',
  'zh-TW': 'zh_TW',
};

export const NON_KO_LOCALE_SLUGS = ['en', 'ja', 'es', 'de', 'pt', 'zh-tw'] as const;

const STATIC_ASSET_EXT_RE = /\.(?:xml|webmanifest|json|svg|png|jpe?g|webp|gif|ico|js|css|txt)$/i;
const STATIC_ASSET_PREFIX_RE = /^\/(?:images|svgs|assets|icons)\//i;

function normalizeCleanPathname(rawPath: string): string {
  const withSlash = rawPath.startsWith('/') ? rawPath : `/${rawPath}`;
  const collapsed = withSlash.replace(/\/+/g, '/');
  if (collapsed === '/index.html') return '/';
  const withoutIndexHtml = collapsed.replace(/\/index\.html$/i, '') || '/';
  const withoutHtml = withoutIndexHtml.length > 1 ? withoutIndexHtml.replace(/\.html$/i, '') : withoutIndexHtml;
  return withoutHtml.length > 1 ? withoutHtml.replace(/\/+$/, '') : withoutHtml;
}

/**
 * 경로에서 언어 하위 접두사(/en, /zh-tw 등)를 분리한다.
 */
export function stripLocalePrefix(pathname: string): { locale: SupportedLocale; basePath: string } {
  const normalized = normalizeCleanPathname(pathname || '/');
  const match = normalized.match(/^\/(en|ja|es|de|pt|zh-tw)(?:(\/.*))?$/i);
  if (!match) {
    return { locale: 'ko', basePath: normalized };
  }
  const slug = match[1].toLowerCase();
  const locale = URL_SLUG_TO_LOCALE[slug] || 'ko';
  const rest = match[2] ? normalizeCleanPathname(match[2]) : '/';
  return { locale, basePath: rest };
}

/**
 * 기준 경로(basePath)와 언어를 받아 정규 하위 경로를 반환한다.
 * 정적 자산(/assets, .xml 등)은 언어 접두사를 붙이지 않는다.
 */
export function getLocalizedPath(rawPath: string = '/', locale: SupportedLocale = 'ko'): string {
  const { basePath } = stripLocalePrefix(rawPath);
  if (
    STATIC_ASSET_PREFIX_RE.test(basePath) ||
    STATIC_ASSET_EXT_RE.test(basePath)
  ) {
    return basePath;
  }
  const slug = LOCALE_URL_SLUG[locale];
  if (!slug) {
    return basePath;
  }
  return basePath === '/' ? `/${slug}` : `/${slug}${basePath}`;
}

/**
 * 내부 루트 상대 링크(/protocol-04#step-01, /?cat=FOOD 등)에 현재 언어 하위 경로를 적용한다.
 */
export function localizeInternalHref(rawHref: string, locale: SupportedLocale = 'ko'): string {
  if (!rawHref || !rawHref.startsWith('/') || rawHref.startsWith('//')) {
    return rawHref;
  }
  const hashIdx = rawHref.indexOf('#');
  const beforeHash = hashIdx === -1 ? rawHref : rawHref.slice(0, hashIdx);
  const hashPart = hashIdx === -1 ? '' : rawHref.slice(hashIdx);
  const qIdx = beforeHash.indexOf('?');
  const pathPart = qIdx === -1 ? beforeHash : beforeHash.slice(0, qIdx);
  const queryPart = qIdx === -1 ? '' : beforeHash.slice(qIdx);

  const localizedPath = getLocalizedPath(pathPart || '/', locale);
  return `${localizedPath}${queryPart}${hashPart}`;
}

/**
 * 클라이언트 URL 경로 기반 언어 판별 스니펫 (Subdirectory SSG + Head/Runtime 공통 SSOT)
 */
export const CLIENT_LOCALE_DETECTOR_BODY = `
  try { localStorage.removeItem('archive0_locale'); } catch(e) {}
  var pathMatch = String((window.location && window.location.pathname) || '/').match(/^\\/(en|ja|es|de|pt|zh-tw)(?:\\/|$)/i);
  var slugMap = { en: 'en', ja: 'ja', es: 'es', de: 'de', pt: 'pt', 'zh-tw': 'zh-TW' };
  var docEl = (typeof document !== 'undefined') ? document.documentElement : null;
  var htmlLang = docEl ? (docEl.lang || (docEl.getAttribute ? docEl.getAttribute('lang') : '')) : '';
  var allowed = { ko: 1, en: 1, ja: 1, es: 1, de: 1, pt: 1, 'zh-TW': 1 };
  var lang = (pathMatch && slugMap[pathMatch[1].toLowerCase()]) || (htmlLang && allowed[htmlLang] ? htmlLang : 'ko');
`.trim();
