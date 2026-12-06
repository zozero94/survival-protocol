                                                                   
import { SITE_META, ADSENSE_CONFIG, SEO_CONFIG } from '../site.config.js';
import { escapeHtml } from '../utils/sanitize.util.js';

/**
 * [Service Layer]
 * 구글 검색엔진 최적화(SEO), 사이트맵/로봇/ads.txt 자동 생성 및 애드센스 인프라 서비스
 */
export class SeoService {
  /**
   * 특정 경로에 대한 정규(자기참조) HTML <link rel="alternate" hreflang="..."> 태그 생성
   * - 정적 HTML이 한국어 단일 SSG이므로 비자기참조 ?lang= 링크를 방출하지 않고 ko + x-default만 명시한다.
   */
         static renderHreflangTags(pagePath         = '/')         {
    const cleanPath = pagePath.startsWith('/') ? pagePath : `/${pagePath}`;
    const fullUrl = escapeHtml(`${SITE_META.siteUrl}${cleanPath}`);
    return [
      `<link rel="alternate" hreflang="ko" href="${fullUrl}">`,
      `<link rel="alternate" hreflang="x-default" href="${fullUrl}">`,
    ].join('\n  ');
  }

  /**
   * Google / Naver / Bing 표준 XML 사이트맵 생성 (정규 클린 URL 43종, 중복/비자기참조 ?lang= 제외)
   */
         static generateSitemap(protocols            , siteUrl         = SITE_META.siteUrl)         {
    const today = new Date().toISOString().split('T')[0];

    const entries           = [
      `  <url>
    <loc>${siteUrl}/</loc>
    <lastmod>${today}</lastmod>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>`,
    ];

    for (const p of protocols) {
      const num = p.protocolId.replace(/[^0-9]/g, '').padStart(2, '0');
      const pagePath = `${siteUrl}/protocol-${num}`;
      const lastmodDate = (p.updatedAt || p.createdAt || today).slice(0, 10);
      entries.push(`  <url>
    <loc>${pagePath}</loc>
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
      const pagePath = `${siteUrl}${pol.path}`;
      entries.push(`  <url>
    <loc>${pagePath}</loc>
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

  /**
   * 검색 로봇 제어 표준 robots.txt 생성
   */
         static generateRobotsTxt(siteUrl         = SITE_META.siteUrl)         {
    return `# [SURVIVAL PROTOCOL // ROBOTS.TXT]
User-agent: Mediapartners-Google
Allow: /

User-agent: *
Allow: /
Allow: /ads.txt
Allow: /sw.js
Allow: /manifest.webmanifest
Allow: /icons/

# Sitemaps
Sitemap: ${siteUrl}/sitemap.xml
`.trim();
  }

  /**
   * 구글 애드센스 승인 및 수익화를 위한 ads.txt 생성
   */
         static generateAdsTxt(customContent         )         {
    return (customContent || ADSENSE_CONFIG.adsTxt).trim() + '\n';
  }

  /**
   * 마크다운 문법([텍스트](url), **볼드**, `코드`) 순수 평문 정제
   * HTML 속성 삽입 시에는 호출부에서 escapeHtml()을 별도 적용한다.
   */
         static stripMarkdown(text        )         {
    if (!text) return '';
    return text
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/\*\*([^*]+)\*\*/g, '$1')
      .replace(/`([^`]+)`/g, '$1');
  }

  /**
   * 검색엔진 메타 설명(meta description)을 권장 길이(155자) 내로 자연스럽게 요약
   */
         static truncateMetaDescription(text        , maxLen         = 155)         {
    const clean = (text || '').replace(/\s+/g, ' ').trim();
    if (clean.length <= maxLen) return clean;
    const sliced = clean.slice(0, maxLen - 1);
    const lastSpace = sliced.lastIndexOf(' ');
    return (lastSpace > Math.floor(maxLen * 0.6) ? sliced.slice(0, lastSpace) : sliced).trim() + '…';
  }

  /**
   * 소요 시간 문자열("30분", "1시간 20분", "45 mins" 등)을 ISO 8601 Duration으로 변환
   * (한글 비ASCII 문자 뒤에서는 \\b가 동작하지 않으므로 영어 단위에만 \\b 적용)
   */
         static parseIsoDuration(timeRequired         )                     {
    if (!timeRequired) return undefined;
    const dayMatch = timeRequired.match(/(\d+)(?:\s*[~-]\s*\d+)?\s*(?:일|days?\b|d\b)/i);
    const hrMatch = timeRequired.match(/(\d+)(?:\s*[~-]\s*\d+)?\s*(?:시간|hours?\b|hrs?\b|h\b)/i);
    const minMatch = timeRequired.match(/(\d+)(?:\s*[~-]\s*\d+)?\s*(?:분|mins?\b|minutes?\b|m\b)/i);
    const days = dayMatch ? parseInt(dayMatch[1], 10) : 0;
    const hours = hrMatch ? parseInt(hrMatch[1], 10) : 0;
    const mins = minMatch ? parseInt(minMatch[1], 10) : 0;
    if (days === 0 && hours === 0 && mins === 0) return undefined;
    const dPart = days > 0 ? `${days}D` : '';
    const tPart = hours > 0 || mins > 0 ? `T${hours > 0 ? `${hours}H` : ''}${mins > 0 ? `${mins}M` : ''}` : '';
    return `P${dPart}${tPart}`;
  }

  /**
   * Google 검색결과 리치 스니펫용 Schema.org HowTo JSON-LD 구조화 데이터 생성
   */
         static generateJsonLd(
    protocol          ,
    siteUrl         = SITE_META.siteUrl,
    ogImageUrl         
  )         {
    const num = protocol.protocolId.replace(/[^0-9]/g, '').padStart(2, '0');
    const pageUrl = `${siteUrl}/protocol-${num}`;
    const totalTime = this.parseIsoDuration(protocol.timeRequired);
    const resolvedImage = ogImageUrl || `${siteUrl}${SEO_CONFIG.defaultOgImage}`;

    const schema                          = {
      '@context': 'https://schema.org',
      '@type': 'HowTo',
      name: protocol.title,
      description: this.stripMarkdown(protocol.summary),
      image: resolvedImage,
      url: pageUrl,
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
      step: protocol.steps.map((s, idx) => ({
        '@type': 'HowToStep',
        position: idx + 1,
        name: `Step ${s.stepNumber}: ${s.title}`,
        text: this.stripMarkdown(s.description),
        url: `${pageUrl}#step-${s.stepNumber}`,
      })),
    };

    return JSON.stringify(schema, null, 2)
      .replace(/</g, '\\u003c')
      .replace(/>/g, '\\u003e');
  }

  /**
   * 발행일·수정일·대표 이미지·게시자를 전달하는 Schema.org TechArticle JSON-LD 생성
   */
         static generateArticleJsonLd(
    protocol          ,
    siteUrl         = SITE_META.siteUrl,
    ogImageUrl         
  )         {
    const num = protocol.protocolId.replace(/[^0-9]/g, '').padStart(2, '0');
    const pageUrl = `${siteUrl}/protocol-${num}`;
    const today = new Date().toISOString().split('T')[0];

    const schema = {
      '@context': 'https://schema.org',
      '@type': 'TechArticle',
      headline: protocol.title,
      description: this.stripMarkdown(protocol.summary),
      image: ogImageUrl || `${siteUrl}${SEO_CONFIG.defaultOgImage}`,
      datePublished: (protocol.createdAt || today).slice(0, 10),
      dateModified: (protocol.updatedAt || protocol.createdAt || today).slice(0, 10),
      inLanguage: 'ko',
      isAccessibleForFree: true,
      publishingPrinciples: `${siteUrl}/about`,
      mainEntityOfPage: {
        '@type': 'WebPage',
        '@id': pageUrl,
      },
      author: {
        '@type': 'Organization',
        name: SITE_META.name,
        url: siteUrl,
      },
      publisher: {
        '@type': 'Organization',
        name: SITE_META.name,
        url: siteUrl,
      },
    };

    return JSON.stringify(schema, null, 2)
      .replace(/</g, '\\u003c')
      .replace(/>/g, '\\u003e');
  }

  /**
   * Google 검색결과 리치 스니펫용 Schema.org FAQPage JSON-LD 구조화 데이터 생성
   */
         static generateFaqJsonLd(faqs                   )                {
    if (!faqs || faqs.length === 0) return null;
    const schema = {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqs.map((f) => ({
        '@type': 'Question',
        name: this.stripMarkdown(f.question),
        acceptedAnswer: {
          '@type': 'Answer',
          text: f.causeDiagnostic
            ? `[원인 진단] ${this.stripMarkdown(f.causeDiagnostic)}\n[조치 방법] ${this.stripMarkdown(f.resolution)}`
            : this.stripMarkdown(f.resolution),
        },
      })),
    };
    return JSON.stringify(schema, null, 2)
      .replace(/</g, '\\u003c')
      .replace(/>/g, '\\u003e');
  }

  /**
   * Google Consent Mode v2 기본 설정 (EEA/UK 및 옵트아웃 시 광고·통계 기본 거부)
   */
         static renderConsentModeHeadScript()         {
    return `<script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    (function(){
      var consentVal = 'granted';
      try {
        var saved = localStorage.getItem('ps_analytics_consent');
        var tz = (Intl && Intl.DateTimeFormat) ? (Intl.DateTimeFormat().resolvedOptions().timeZone || '') : '';
        var isEea = /^Europe\\//i.test(tz);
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
         static renderAdsenseHeadScript(clientId         = ADSENSE_CONFIG.clientId)         {
    if (!clientId) return '<!-- AdSense: Client ID not configured -->';
    const safeClient = escapeHtml(clientId);
    return `${this.renderConsentModeHeadScript()}\n  <meta name="google-adsense-account" content="${safeClient}">\n  <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(clientId)}" crossorigin="anonymous"></script>`;
  }

  /**
   * Google / Naver 서치콘솔 소유권 확인 메타태그 렌더링
   */
         static renderVerificationMetaTags()         {
    const tags           = [];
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
         static renderAdContainer(slotId         )         {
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
