import type { Protocol, ProtocolFaqItem } from '../types/index.ts';
import type { SupportedLocale } from '../i18n/locales.ts';
import {
  SUPPORTED_LOCALES,
  LOCALE_HREFLANG,
  POLICY_CLEAN_PATHS,
  getLocalizedPath,
  stripLocalePrefix,
} from '../i18n/locales.ts';
import { UI_STRINGS } from '../i18n/ui-strings.ts';
import { SITE_META, ADSENSE_CONFIG, SEO_CONFIG } from '../site.config.ts';
import { escapeHtml, escapeJsonForScript } from '../utils/sanitize.util.ts';

/**
 * EEA/UK 기본 거부(Consent Mode v2 opt-in) 대상 시간대 정규식 리터럴 (SSOT)
 */
export const EEA_TIMEZONE_REGEX_LITERAL =
  '/^(?:Europe\\/|Atlantic\\/(?:Reykjavik|Canary|Madeira|Azores|Faroe))/i';

/**
 * [Service Layer]
 * 구글 검색엔진 최적화(SEO), 사이트맵/로봇/ads.txt 자동 생성 및 애드센스 인프라 서비스
 */
export class SeoService {
  /**
   * 특정 경로에 대한 7개국어 양방향 <link rel="alternate" hreflang="..."> 및 x-default 태그 생성
   * - 정책 페이지(/about 등)는 한국어 전용 SSOT이므로 ko + x-default만 방출
   */
  public static renderHreflangTags(pagePath: string = '/', siteUrl: string = SITE_META.siteUrl): string {
    const cleanBase = stripLocalePrefix(pagePath).basePath;
    if (POLICY_CLEAN_PATHS.has(cleanBase)) {
      const policyUrl = escapeHtml(`${siteUrl}${cleanBase}`);
      return [
        `<link rel="alternate" hreflang="ko" href="${policyUrl}">`,
        `<link rel="alternate" hreflang="x-default" href="${policyUrl}">`,
      ].join('\n  ');
    }

    const tags = (Object.keys(SUPPORTED_LOCALES) as SupportedLocale[]).map((loc) => {
      const hreflang = LOCALE_HREFLANG[loc];
      const fullUrl = escapeHtml(`${siteUrl}${getLocalizedPath(cleanBase, loc)}`);
      return `<link rel="alternate" hreflang="${hreflang}" href="${fullUrl}">`;
    });
    const defaultUrl = escapeHtml(`${siteUrl}${getLocalizedPath(cleanBase, 'ko')}`);
    tags.push(`<link rel="alternate" hreflang="x-default" href="${defaultUrl}">`);
    return tags.join('\n  ');
  }

  /**
   * URL에 ?lang= 쿼리 파라미터가 포함된 경우 검색엔진 중복 색인 차단을 위해
   * <meta name="robots" content="noindex, follow">를 <head>에 동기 삽입하는 스크립트
   */
  public static renderQueryNoindexScript(): string {
    return `<script>
    (function(){
      try {
        var params = new URLSearchParams(window.location.search || '');
        if (!params.has('lang')) return;
        var head = document.head || document.getElementsByTagName('head')[0];
        if (!head) return;
        var meta = document.querySelector('meta[name="robots"]');
        if (!meta) {
          meta = document.createElement('meta');
          meta.setAttribute('name', 'robots');
          head.appendChild(meta);
        }
        meta.setAttribute('content', 'noindex, follow');
      } catch (e) {}
    })();
  </script>`;
  }

  private static renderXhtmlAlternates(basePath: string, siteUrl: string): string {
    const links = (Object.keys(SUPPORTED_LOCALES) as SupportedLocale[]).map((loc) => {
      const hreflang = LOCALE_HREFLANG[loc];
      const href = escapeHtml(`${siteUrl}${getLocalizedPath(basePath, loc)}`);
      return `    <xhtml:link rel="alternate" hreflang="${hreflang}" href="${href}" />`;
    });
    const defaultHref = escapeHtml(`${siteUrl}${getLocalizedPath(basePath, 'ko')}`);
    links.push(`    <xhtml:link rel="alternate" hreflang="x-default" href="${defaultHref}" />`);
    return links.join('\n');
  }

  /**
   * Google / Naver / Bing 표준 다국어 XML 사이트맵 생성
   * - 7개국어 인덱스(7) + 7개국어 프로토콜(38×7=266) + 한국어 정책 페이지(4) = 총 277개 클린 URL 및 xhtml:link 상호 참조
   */
  public static generateSitemap(protocols: Protocol[], siteUrl: string = SITE_META.siteUrl): string {
    const today = new Date().toISOString().split('T')[0];
    const locales = Object.keys(SUPPORTED_LOCALES) as SupportedLocale[];
    const entries: string[] = [];

    const indexAlternates = this.renderXhtmlAlternates('/', siteUrl);
    for (const loc of locales) {
      const indexUrl = escapeHtml(`${siteUrl}${getLocalizedPath('/', loc)}`);
      entries.push(`  <url>
    <loc>${indexUrl}</loc>
${indexAlternates}
    <lastmod>${today}</lastmod>
    <changefreq>daily</changefreq>
    <priority>${loc === 'ko' ? '1.0' : '0.9'}</priority>
  </url>`);
    }

    for (const p of protocols) {
      const num = p.protocolId.replace(/[^0-9]/g, '').padStart(2, '0');
      const basePath = `/protocol-${num}`;
      const lastmodDate = (p.updatedAt || p.createdAt || today).slice(0, 10);
      const protoAlternates = this.renderXhtmlAlternates(basePath, siteUrl);

      for (const loc of locales) {
        const pageUrl = escapeHtml(`${siteUrl}${getLocalizedPath(basePath, loc)}`);
        entries.push(`  <url>
    <loc>${pageUrl}</loc>
${protoAlternates}
    <lastmod>${lastmodDate}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>`);
      }
    }

    const policyPages = [
      { path: '/about', priority: '0.7', changefreq: 'monthly' },
      { path: '/privacy', priority: '0.6', changefreq: 'monthly' },
      { path: '/terms', priority: '0.6', changefreq: 'monthly' },
      { path: '/contact', priority: '0.6', changefreq: 'monthly' },
    ];

    for (const pol of policyPages) {
      const pagePath = escapeHtml(`${siteUrl}${pol.path}`);
      entries.push(`  <url>
    <loc>${pagePath}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${pol.changefreq}</changefreq>
    <priority>${pol.priority}</priority>
  </url>`);
    }

    return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries.join('\n')}
</urlset>`.trim();
  }

  /**
   * 검색 로봇 제어 표준 robots.txt 생성
   * - AdSense Mediapartners-Google 전 경로 허용
   * - ?sort= / ?cat= 필터링 파라미터 크롤링 차단 (?lang=은 Worker 301 리디렉션 및 폴백 noindex 전달을 위해 허용 유지)
   */
  public static generateRobotsTxt(siteUrl: string = SITE_META.siteUrl): string {
    return `# [SURVIVAL PROTOCOL // ROBOTS.TXT]
User-agent: Mediapartners-Google
Allow: /

User-agent: *
Allow: /
Allow: /ads.txt
Allow: /sw.js
Allow: /manifest.webmanifest
Allow: /icons/
Disallow: /*?sort=
Disallow: /*&sort=
Disallow: /*?cat=
Disallow: /*&cat=

# Sitemaps
Sitemap: ${siteUrl}/sitemap.xml
`.trim();
  }

  /**
   * 구글 애드센스 승인 및 수익화를 위한 ads.txt 생성
   */
  public static generateAdsTxt(customContent?: string): string {
    return (customContent || ADSENSE_CONFIG.adsTxt).trim() + '\n';
  }

  /**
   * 마크다운 문법([텍스트](url), **볼드**, `코드`) 순수 평문 정제
   * HTML 속성 삽입 시에는 호출부에서 escapeHtml()을 별도 적용한다.
   */
  public static stripMarkdown(text: string): string {
    if (!text) return '';
    return text
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/\*\*([^*]+)\*\*/g, '$1')
      .replace(/`([^`]+)`/g, '$1');
  }

  /**
   * 검색엔진 메타 설명(meta description)을 권장 길이(155자) 내로 자연스럽게 요약
   */
  public static truncateMetaDescription(text: string, maxLen: number = 155): string {
    const clean = (text || '').replace(/\s+/g, ' ').trim();
    if (clean.length <= maxLen) return clean;
    const sliced = clean.slice(0, maxLen - 1);
    const lastSpace = sliced.lastIndexOf(' ');
    return (lastSpace > Math.floor(maxLen * 0.6) ? sliced.slice(0, lastSpace) : sliced).trim() + '…';
  }

  /**
   * 소요 시간 문자열("30분", "1시간 20분", "45 mins", "2시간 (소분 40분...)" 등)을 ISO 8601 Duration으로 변환
   * - 슬래시(`/`) 이후 보조 주기 설명과 괄호(`(...)`) 세부 내역을 우선 제외해 중복 합산 방지
   * - 괄호 제외 시 시간 단위가 사라지면 괄호 내부 텍스트(예: PR-19, PR-23, PR-39)에서 합산
   */
  public static parseIsoDuration(timeRequired?: string): string | undefined {
    if (!timeRequired) return undefined;
    const primarySegment = String(timeRequired).split('/')[0].trim();
    const outerSegment = primarySegment.replace(/\([^)]*\)/g, ' ').trim();
    const hasUnit = (txt: string) =>
      /(\d+)\s*(?:일|日|天|days?|Tage?n?|d[ií]as?|시간|時間|小時|hours?|hrs?|Stunden?|horas?|분|分|分鐘|mins?|minutes?|Minuten?|minutos?|[dhm])(?![a-zA-Z])/i.test(txt);
    let targetSegment = hasUnit(outerSegment) ? outerSegment : primarySegment;
    // "즉각 ... (냉각 3분 + 20~40분)" 같은 경우 총 소요가 괄호 안에만 있으므로 괄호 안 단위를 합산
    const sumMatches = (str: string, re: RegExp): number => {
      let total = 0;
      let m: RegExpExecArray | null;
      while ((m = re.exec(str)) !== null) {
        total += parseInt(m[1], 10);
      }
      return total;
    };
    const days = sumMatches(targetSegment, /(\d+)(?:\s*[~-]\s*\d+)?\s*(?:일|日|天|days?\b|Tage?n?\b|d[ií]as?\b|d\b)(?![a-zA-Z])/gi);
    const hours = sumMatches(targetSegment, /(\d+)(?:\s*[~-]\s*\d+)?\s*(?:시간|時間|小時|hours?\b|hrs?\b|Stunden?\b|horas?\b|h\b)(?![a-zA-Z])/gi);
    const mins = sumMatches(targetSegment, /(\d+)(?:\s*[~-]\s*\d+)?\s*(?:분|分|分鐘|mins?\b|minutes?\b|Minuten?\b|minutos?\b|m\b)(?![a-zA-Z])/gi);
    if (days === 0 && hours === 0 && mins === 0) return undefined;
    const extraHours = Math.floor(mins / 60);
    const remMins = mins % 60;
    const finalHours = hours + extraHours;
    const dPart = days > 0 ? `${days}D` : '';
    const tPart = finalHours > 0 || remMins > 0 ? `T${finalHours > 0 ? `${finalHours}H` : ''}${remMins > 0 ? `${remMins}M` : ''}` : '';
    return `P${dPart}${tPart}`;
  }

  /**
   * Google 검색결과 리치 스니펫용 Schema.org HowTo JSON-LD 구조화 데이터 생성
   */
  public static generateJsonLd(
    protocol: Protocol,
    siteUrl: string = SITE_META.siteUrl,
    ogImageUrl?: string,
    locale: SupportedLocale = 'ko'
  ): string {
    const num = protocol.protocolId.replace(/[^0-9]/g, '').padStart(2, '0');
    const pageUrl = `${siteUrl}${getLocalizedPath(`/protocol-${num}`, locale)}`;
    const totalTime = this.parseIsoDuration(protocol.timeRequired);
    const resolvedImage = ogImageUrl || `${siteUrl}${SEO_CONFIG.defaultOgImage}`;

    const schema: Record<string, unknown> = {
      '@context': 'https://schema.org',
      '@type': 'HowTo',
      name: protocol.title,
      description: this.stripMarkdown(protocol.summary),
      image: resolvedImage,
      url: pageUrl,
      inLanguage: LOCALE_HREFLANG[locale],
      estimatedCost: {
        '@type': 'MonetaryAmount',
        currency: 'USD',
        value: '0',
      },
      ...(totalTime ? { totalTime } : {}),
      supply: protocol.materials.map((m) => ({
        '@type': 'HowToSupply',
        name: m.name,
      })),
      step: protocol.steps.map((s, idx) => {
        const hasStepPrefix =
          /^(?:step\s*\d+\s*[:.]|\d+\s*단계\s*[:.]|schritt\s*\d+\s*[:.]|paso\s*\d+\s*[:.]|passo\s*\d+\s*[:.]|ステップ\s*\d*\s*[:.：]|步驟\s*\d*\s*[:.：]|第\s*\d+\s*步\s*[:.：])/i.test(s.title);
        return {
          '@type': 'HowToStep',
          position: idx + 1,
          name: hasStepPrefix ? s.title : `Step ${s.stepNumber}: ${s.title}`,
          text: this.stripMarkdown(s.description),
          url: `${pageUrl}#step-${s.stepNumber}`,
        };
      }),
    };

    return escapeJsonForScript(schema);
  }

  /**
   * 발행일·수정일·대표 이미지·게시자를 전달하는 Schema.org TechArticle JSON-LD 생성
   */
  public static generateArticleJsonLd(
    protocol: Protocol,
    siteUrl: string = SITE_META.siteUrl,
    ogImageUrl?: string,
    locale: SupportedLocale = 'ko'
  ): string {
    const num = protocol.protocolId.replace(/[^0-9]/g, '').padStart(2, '0');
    const pageUrl = `${siteUrl}${getLocalizedPath(`/protocol-${num}`, locale)}`;
    const today = new Date().toISOString().split('T')[0];
    const orgName =
      locale === 'ko'
        ? SITE_META.name
        : (UI_STRINGS[locale]?.brandLong || SITE_META.name).replace(/^\[|\]$/g, '').trim();

    const schema = {
      '@context': 'https://schema.org',
      '@type': 'TechArticle',
      headline: protocol.title,
      description: this.stripMarkdown(protocol.summary),
      image: ogImageUrl || `${siteUrl}${SEO_CONFIG.defaultOgImage}`,
      datePublished: (protocol.createdAt || today).slice(0, 10),
      dateModified: (protocol.updatedAt || protocol.createdAt || today).slice(0, 10),
      inLanguage: LOCALE_HREFLANG[locale],
      isAccessibleForFree: true,
      publishingPrinciples: `${siteUrl}/about`,
      mainEntityOfPage: {
        '@type': 'WebPage',
        '@id': pageUrl,
      },
      author: {
        '@type': 'Organization',
        name: orgName,
        url: locale === 'ko' ? siteUrl : `${siteUrl}${getLocalizedPath('/', locale)}`,
      },
      publisher: {
        '@type': 'Organization',
        name: orgName,
        url: siteUrl,
        logo: {
          '@type': 'ImageObject',
          url: `${siteUrl}/assets/icon-512.png`,
        },
      },
    };

    return escapeJsonForScript(schema);
  }

  /**
   * Google 검색결과 리치 스니펫용 Schema.org FAQPage JSON-LD 구조화 데이터 생성
   */
  public static generateFaqJsonLd(
    faqs: ProtocolFaqItem[],
    locale: SupportedLocale = 'ko'
  ): string | null {
    if (!faqs || faqs.length === 0) return null;
    const ui = UI_STRINGS[locale] || UI_STRINGS.ko;
    const rawCauseTag = (ui.faqCauseLabel || '[원인 진단]').replace(/:\s*$/, '').trim();
    const rawResTag = (ui.faqResolutionLabel || '[조치 방법]').replace(/:\s*$/, '').trim();
    const causeTag = /[\]:：]$/.test(rawCauseTag) ? rawCauseTag : `${rawCauseTag}:`;
    const resTag = /[\]:：]$/.test(rawResTag) ? rawResTag : `${rawResTag}:`;
    const schema = {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      inLanguage: LOCALE_HREFLANG[locale],
      mainEntity: faqs.map((f) => ({
        '@type': 'Question',
        name: this.stripMarkdown(f.question),
        acceptedAnswer: {
          '@type': 'Answer',
          text: f.causeDiagnostic
            ? `${causeTag} ${this.stripMarkdown(f.causeDiagnostic)}\n${resTag} ${this.stripMarkdown(f.resolution)}`
            : this.stripMarkdown(f.resolution),
        },
      })),
    };
    return escapeJsonForScript(schema);
  }

  /**
   * Google Consent Mode v2 기본 설정 (EEA/UK 및 옵트아웃 시 광고·통계 기본 거부)
   */
  public static renderConsentModeHeadScript(): string {
    return `<script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    (function(){
      var consentVal = 'granted';
      try {
        var saved = localStorage.getItem('ps_analytics_consent');
        var tz = (Intl && Intl.DateTimeFormat) ? (Intl.DateTimeFormat().resolvedOptions().timeZone || '') : '';
        var isEea = ${EEA_TIMEZONE_REGEX_LITERAL}.test(tz);
        if (saved === 'denied' || (isEea && saved !== 'granted')) consentVal = 'denied';
      } catch (e) {}
      gtag('consent', 'default', {
        ad_storage: consentVal,
        analytics_storage: consentVal,
        ad_user_data: consentVal,
        ad_personalization: consentVal
      });
    })();
  </script>`;
  }

  /**
   * Google AdSense 공식 비동기 스크립트 태그 및 계정 소유권 메타태그 렌더링
   */
  public static renderAdsenseHeadScript(clientId: string = ADSENSE_CONFIG.clientId): string {
    if (!clientId) return '<!-- AdSense: Client ID not configured -->';
    const safeClient = escapeHtml(clientId);
    return `${this.renderConsentModeHeadScript()}\n  <meta name="google-adsense-account" content="${safeClient}">\n  <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(clientId)}" crossorigin="anonymous"></script>`;
  }

  /**
   * Google / Naver 서치콘솔 소유권 확인 메타태그 렌더링
   */
  public static renderVerificationMetaTags(): string {
    const tags: string[] = [];
    if (SEO_CONFIG.googleSiteVerification) {
      tags.push(`<meta name="google-site-verification" content="${escapeHtml(SEO_CONFIG.googleSiteVerification)}">`);
    }
    if (SEO_CONFIG.naverSiteVerification) {
      tags.push(`<meta name="naver-site-verification" content="${escapeHtml(SEO_CONFIG.naverSiteVerification)}">`);
    }
    return tags.join('\n  ');
  }

  /**
   * 브루탈리즘 테마와 조화되는 세련된 반응형 광고 슬롯 컨테이너
   */
  public static renderAdContainer(slotId?: string): string {
    if (!ADSENSE_CONFIG.clientId || !slotId) {
      // 미설정 시 UI 영역을 해치지 않는 빈 컨테이너 반환
      return '';
    }
    return `
    <div class="my-6 border border-neutral-800 bg-[#080808] p-2 text-center text-xs text-neutral-500 font-mono">
      <div class="mb-1 text-[10px] uppercase text-neutral-400">[ADVERTISEMENT]</div>
      <ins class="adsbygoogle"
           style="display:block"
           data-ad-client="${escapeHtml(ADSENSE_CONFIG.clientId)}"
           data-ad-slot="${escapeHtml(slotId)}"
           data-ad-format="auto"
           data-full-width-responsive="true"></ins>
      <script>(adsbygoogle = window.adsbygoogle || []).push({});</script>
    </div>
    `.trim();
  }
}
