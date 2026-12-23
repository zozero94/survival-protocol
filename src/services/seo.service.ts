import type { Protocol, ProtocolFaqItem } from '../types/index.ts';
import { PROTOCOL_CATEGORIES, CATEGORY_SLUG_MAP } from '../types/index.ts';
import type { SupportedLocale } from '../i18n/locales.ts';
import {
  SUPPORTED_LOCALES,
  LOCALE_HREFLANG, LOCALE_URL_SLUG,
  getLocalizedPath,
  stripLocalePrefix,
} from '../i18n/locales.ts';
import { UI_STRINGS } from '../i18n/ui-strings.ts';
import { SITE_META, ADSENSE_CONFIG, SEO_CONFIG } from '../site.config.ts';
import { escapeHtml, escapeJsonForScript } from '../utils/sanitize.util.ts';

/**
 * [AdSense Review Phase Switch]
 * Google AdSense 승인 완료 시까지 6개 외국어 페이지(en, ja, es, de, pt, zh-TW)는 noindex 처리하고
 * sitemap.xml에서는 한국어 본진 URL(홈 + 5개 정적 카테고리 + 전체 문서 + 4대 정책)만 제출한다.
 */
export const FOREIGN_LOCALES_INDEXABLE = false;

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
   * 비한국어(noindex) 또는 404 페이지에 <meta name="robots" content="noindex, follow"> 태그를 반환한다.
   */
  public static renderRobotsMetaTag(locale: SupportedLocale = 'ko', forceNoindex: boolean = false): string {
    if (forceNoindex || (locale !== 'ko' && !FOREIGN_LOCALES_INDEXABLE)) {
      return '<meta name="robots" content="noindex, follow">';
    }
    return '';
  }

  /**
   * hreflang 태그 생성
   * - FOREIGN_LOCALES_INDEXABLE = false 기간에는 noindex 대상 외국어 URL을 hreflang으로 가리키지 않는다.
   */
  public static renderHreflangTags(pagePath: string = '/', siteUrl: string = SITE_META.siteUrl): string {
    const cleanBase = stripLocalePrefix(pagePath).basePath;

    if (!FOREIGN_LOCALES_INDEXABLE) {
      const koUrl = escapeHtml(`${siteUrl}${getLocalizedPath(cleanBase, 'ko')}`);
      return `<link rel="alternate" hreflang="ko" href="${koUrl}">\n  <link rel="alternate" hreflang="x-default" href="${koUrl}">`;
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
   * Google / Naver / Bing 표준 XML 사이트맵 생성
   * - FOREIGN_LOCALES_INDEXABLE = false 기간에는 한국어(ko) 정본 URL만 포함:
   *   홈(1) + 5대 정적 카테고리 아카이브(5) + 전체 프로토콜(N) + 4대 정책 페이지(4)
   */
  public static generateSitemap(protocols: Protocol[], siteUrl: string = SITE_META.siteUrl): string {
    const today = new Date().toISOString().split('T')[0];
    const entries: string[] = [];

    if (!FOREIGN_LOCALES_INDEXABLE) {
      entries.push(`  <url>
    <loc>${escapeHtml(`${siteUrl}/`)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>`);

      for (const cat of PROTOCOL_CATEGORIES) {
        const slug = CATEGORY_SLUG_MAP[cat];
        const catProtocols = protocols.filter((p) => p.category === cat);
        const latestCatDate = catProtocols
          .map((p) => (p.updatedAt || p.createdAt || today).slice(0, 10))
          .sort()
          .pop() || today;
        entries.push(`  <url>
    <loc>${escapeHtml(`${siteUrl}/category/${slug}`)}</loc>
    <lastmod>${latestCatDate}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.9</priority>
  </url>`);
      }

      for (const p of protocols) {
        const num = p.protocolId.replace(/[^0-9]/g, '').padStart(2, '0');
        const lastmodDate = (p.updatedAt || p.createdAt || today).slice(0, 10);
        entries.push(`  <url>
    <loc>${escapeHtml(`${siteUrl}/protocol-${num}`)}</loc>
    <lastmod>${lastmodDate}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>`);
      }

      const policyPages = [
        { path: '/about', priority: '0.7', changefreq: 'monthly' },
        { path: '/privacy', priority: '0.6', changefreq: 'monthly' },
        { path: '/terms', priority: '0.6', changefreq: 'monthly' },
        { path: '/contact', priority: '0.6', changefreq: 'monthly' },
      ];
      for (const pol of policyPages) {
        entries.push(`  <url>
    <loc>${escapeHtml(`${siteUrl}${pol.path}`)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${pol.changefreq}</changefreq>
    <priority>${pol.priority}</priority>
  </url>`);
      }

      return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.join('\n')}
</urlset>`.trim();
    }

    const locales = Object.keys(SUPPORTED_LOCALES) as SupportedLocale[];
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
      const polAlternates = this.renderXhtmlAlternates(pol.path, siteUrl);
      for (const loc of locales) {
        const pagePath = escapeHtml(`${siteUrl}${getLocalizedPath(pol.path, loc)}`);
        entries.push(`  <url>
    <loc>${pagePath}</loc>
${polAlternates}
    <lastmod>${today}</lastmod>
    <changefreq>${pol.changefreq}</changefreq>
    <priority>${pol.priority}</priority>
  </url>`);
      }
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
      publishingPrinciples: `${siteUrl}${getLocalizedPath('/about', locale)}`,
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

  private static escapeXml(str: string): string {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  }

  /**
   * 7개국어 표준 RSS 2.0 피드 생성 (네이버·다음·RSS 구독 및 검색엔진 피드 크롤링 최적화)
   */
  public static generateRssFeed(
    protocols: Protocol[],
    locale: SupportedLocale = 'ko',
    siteUrl: string = SITE_META.siteUrl
  ): string {
    const cleanSiteUrl = siteUrl.replace(/\/$/, '');
    const ui = UI_STRINGS[locale] || UI_STRINGS.ko;
    const feedPath = this.getRssFeedPath(locale);
    const feedUrl = `${cleanSiteUrl}${feedPath}`;
    const homeUrl = `${cleanSiteUrl}${getLocalizedPath('/', locale)}`;
    const channelTitle = ui.indexPageTitle || SITE_META.name;
    const channelDesc = this.truncateMetaDescription(
      locale === 'ko' ? SITE_META.description : (ui.feedHeroSubtext || ui.footerDesc),
      155
    );

    const sorted = [...protocols].sort((a, b) => {
      const tA = a.createdAt ? Date.parse(a.createdAt) || 0 : 0;
      const tB = b.createdAt ? Date.parse(b.createdAt) || 0 : 0;
      if (tB !== tA) return tB - tA;
      const nA = parseInt(a.protocolId.replace(/\D/g, '') || '0', 10);
      const nB = parseInt(b.protocolId.replace(/\D/g, '') || '0', 10);
      return nB - nA;
    });

    const newestIso = sorted[0]?.updatedAt || sorted[0]?.createdAt;
    const newestDate = newestIso && !isNaN(Date.parse(newestIso)) ? new Date(newestIso) : new Date();
    const lastBuildDate = newestDate.toUTCString();

    const itemsXml = sorted
      .map((p) => {
        const num = p.protocolId.replace(/[^0-9]/g, '').padStart(2, '0');
        const link = `${cleanSiteUrl}${getLocalizedPath(`/protocol-${num}`, locale)}`;
        const pubIso = p.createdAt || p.updatedAt;
        const pubDate = pubIso && !isNaN(Date.parse(pubIso)) ? new Date(pubIso).toUTCString() : lastBuildDate;
        const summaryPlain = this.stripMarkdown(p.summary);
        const catKey = `cat_${p.category}` as keyof typeof ui;
        const catText = (ui[catKey] as string) || p.category;

        return `    <item>
      <title>${this.escapeXml(p.title)}</title>
      <link>${this.escapeXml(link)}</link>
      <guid isPermaLink="true">${this.escapeXml(link)}</guid>
      <pubDate>${this.escapeXml(pubDate)}</pubDate>
      <category>${this.escapeXml(catText)}</category>
      <description>${this.escapeXml(summaryPlain)}</description>
    </item>`;
      })
      .join('\n');

    return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${this.escapeXml(channelTitle)}</title>
    <link>${this.escapeXml(homeUrl)}</link>
    <description>${this.escapeXml(channelDesc)}</description>
    <language>${this.escapeXml(LOCALE_HREFLANG[locale])}</language>
    <lastBuildDate>${this.escapeXml(lastBuildDate)}</lastBuildDate>
    <atom:link href="${this.escapeXml(feedUrl)}" rel="self" type="application/rss+xml" />
${itemsXml}
  </channel>
</rss>`.trim();
  }

  public static getRssFeedPath(locale: SupportedLocale = 'ko'): string {
    const rssSlug = LOCALE_URL_SLUG[locale];
    return rssSlug ? `/${rssSlug}/rss.xml` : '/rss.xml';
  }

  /**
   * 해당 언어 RSS 2.0 자동 탐색(Autodiscovery) <link> 태그 반환
   */
  public static renderRssAlternateLink(
    locale: SupportedLocale = 'ko',
    siteUrl: string = SITE_META.siteUrl
  ): string {
    const cleanSiteUrl = siteUrl.replace(/\/$/, '');
    const ui = UI_STRINGS[locale] || UI_STRINGS.ko;
    const rssTitle = ui.indexPageTitle || SITE_META.name;
    const rssPath = this.getRssFeedPath(locale);
    const rssUrl = `${cleanSiteUrl}${rssPath}`;
    return `<link rel="alternate" type="application/rss+xml" title="${escapeHtml(rssTitle)}" href="${escapeHtml(rssUrl)}">`;
  }

  /**
   * Google / Naver 서치콘솔 소유권 확인 메타태그 렌더링
   */
  public static renderVerificationMetaTags(overrideConfig?: {
    googleSiteVerification?: string;
    naverSiteVerification?: string;
  }): string {
    const googleToken = overrideConfig?.googleSiteVerification ?? SEO_CONFIG.googleSiteVerification;
    const naverToken = overrideConfig?.naverSiteVerification ?? SEO_CONFIG.naverSiteVerification;
    const tags: string[] = [];
    if (googleToken) {
      tags.push(`<meta name="google-site-verification" content="${escapeHtml(googleToken)}">`);
    }
    if (naverToken) {
      tags.push(`<meta name="naver-site-verification" content="${escapeHtml(naverToken)}">`);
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
