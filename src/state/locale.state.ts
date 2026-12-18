import { SUPPORTED_LOCALES, CLIENT_LOCALE_DETECTOR_BODY } from '../i18n/locales.ts';
import { SITE_META } from '../site.config.ts';

/**
 * [State / ViewModel Layer]
 * 100% 선언적(Declarative) data-i18n & data-proto 범용 데이터 바인딩 핫스왑 엔진 (SSOT)
 * window.__UI_STRINGS__는 외부 번들(/assets/ui-strings.js)에서 공급받는다.
 */
export function getLocaleRuntimeScript(): string {
  return `
    window.__SUPPORTED_LOCALES__ = ${JSON.stringify(Object.keys(SUPPORTED_LOCALES))};

    /**
     * URL 하위 경로 기반 언어 판별 및 경로 전환 유틸
     */
    var LOCALE_SLUGS_CLIENT = { ko: '', en: 'en', ja: 'ja', es: 'es', de: 'de', pt: 'pt', 'zh-TW': 'zh-tw' };

    function buildLocalizedPathClient(targetLocale) {
      if (!targetLocale || !Object.prototype.hasOwnProperty.call(LOCALE_SLUGS_CLIENT, targetLocale)) return '/';
      var slug = LOCALE_SLUGS_CLIENT[targetLocale];
      var rawPath = (window.__PROTOCOL_BASE_PATH__) || (window.location && window.location.pathname) || '/';
      var cleanPath = String(rawPath).replace(/\\/index\\.html$/i, '').replace(/\\.html$/i, '') || '/';
      if (cleanPath.length > 1) cleanPath = cleanPath.replace(/\\/+$/, '');
      cleanPath = cleanPath.replace(/^\\/(en|ja|es|de|pt|zh-tw)(?=\\/|$)/i, '') || '/';
      var targetPath = slug ? (cleanPath === '/' ? '/' + slug : '/' + slug + cleanPath) : cleanPath;
      return targetPath + ((window.location && window.location.hash) || '');
    }

    function detectInitialLocale() {
      ${CLIENT_LOCALE_DETECTOR_BODY}
      return (lang && window.__PROTOCOLS__ && Object.prototype.hasOwnProperty.call(window.__PROTOCOLS__, lang)) ? lang : ((document.documentElement && (document.documentElement.lang || (document.documentElement.getAttribute && document.documentElement.getAttribute('lang')))) || 'ko');
    }

    function escapeClientHtml(str) {
      if (!str) return '';
      return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }

    function renderHighlightTermsClient(text, loc) {
      if (!text) return '';
      var activeLoc = loc || 'ko';
      var slugPrefix = (activeLoc && LOCALE_SLUGS_CLIENT[activeLoc]) ? ('/' + LOCALE_SLUGS_CLIENT[activeLoc]) : '';
      var safe = escapeClientHtml(text);
      var withLinks = safe.replace(/\\[([^\\]]+)\\]\\(([^)]+)\\)/g, function(_m, label, url) {
        var isInternalRoot = /^\\/(?![\\/\\\\])/.test(url) && !/^\\/(en|ja|es|de|pt|zh-tw)(?:\\/|$)/i.test(url);
        var normalizedUrl = (isInternalRoot && slugPrefix) ? (url === '/' ? slugPrefix : slugPrefix + url) : url;
        var safeUrl = (/^(?:https?:\\/\\/|\\/(?![\\/\\\\])|#)/i.test(normalizedUrl)) ? normalizedUrl : '#';
        return '<a data-proto="crosslink" href="' + safeUrl + '" class="inline-flex items-center gap-0.5 text-[#fde68a] font-mono font-bold underline decoration-[#fde68a]/60 underline-offset-4 bg-[#221f14] hover:bg-[#fde68a] hover:text-black px-1.5 py-0.5 border border-[#4a3b1a] transition-colors">' + label + ' ↗</a>';
      });
      return withLinks.replace(/\\*\\*(.*?)\\*\\*/g, function(_m, p1) {
        var isMetric = /\\d+|cm|mm|kg|℃|도|분|초|방울|리터|ml|컵/i.test(p1) || /(?:^|[^a-zA-Z])L(?:$|[^a-zA-Z])/.test(p1);
        if (isMetric) {
          return '<strong data-proto="highlight" class="text-[#fde68a] font-mono font-bold bg-[#221f14] px-1 py-0.5 border border-[#4a3b1a] select-text">' + p1 + '</strong>';
        }
        return '<strong data-proto="highlight" class="text-white font-bold bg-[#262626] px-1 py-0.5 border border-[#383838] select-text">' + p1 + '</strong>';
      });
    }

    function renderStepDescriptionClient(desc, loc) {
      if (!desc) return '';
      var lines = desc.split(/\\r?\\n/).map(function(l) { return l.trim(); }).filter(Boolean);
      var isNumbered = lines.some(function(l) { return /^(?:\\d+[\\.\\)]|\\(\\d+\\))\\s+/.test(l); });
      if (!isNumbered) {
        return renderHighlightTermsClient(desc, loc);
      }
      var curNum = 1;
      return lines.map(function(line) {
        var match = line.match(/^(?:\\d+[\\.\\)]|\\(\\d+\\))\\s+(.*)$/);
        var content = match ? match[1] : line;
        var numStr = String(curNum++).padStart(2, '0');
        var actionTitle = '';
        var actionDetail = content;
        var tm = content.match(/^\\*\\*([^*]+)\\*\\*:\\s*(.*)$/);
        if (tm) {
          actionTitle = tm[1];
          actionDetail = tm[2];
        }
        return '<div class="bg-[#121212] border border-[#262626] hover:border-[#383838] p-3 sm:p-3.5 flex items-start space-x-3 transition-colors">' +
          '<span class="text-[#fde68a] font-mono font-bold text-xs bg-[#080808] px-2 py-0.5 border border-[#383838] select-none flex-shrink-0 mt-0.5">' + numStr + '</span>' +
          '<div class="flex-1 text-xs sm:text-sm leading-relaxed space-y-0.5">' +
          (actionTitle ? '<div data-proto-item="steps" data-proto-prop="actionTitle" class="text-white font-bold tracking-tight font-sans">' + escapeClientHtml(actionTitle) + '</div>' : '') +
          '<div data-proto-item="steps" data-proto-prop="actionDetail" class="text-[#cfcfcf] font-sans leading-relaxed">' + renderHighlightTermsClient(actionDetail, loc) + '</div>' +
          '</div></div>';
      }).join('\\n');
    }

    function renderFieldSpecsClient(fieldSpecs, ui, loc) {
      if (!Array.isArray(fieldSpecs) || fieldSpecs.length === 0) return '';
      var specHeaderLabel = (ui && ui.fieldSpecHeader) ? escapeClientHtml(ui.fieldSpecHeader) : '현장 육안 식별 가이드';
      var specGridLabel = (ui && ui.fieldSpecGridTitle) ? escapeClientHtml(ui.fieldSpecGridTitle) : '주요 식별 특징';
      var specUseLabel = (ui && ui.fieldSpecUseLabel) ? escapeClientHtml(ui.fieldSpecUseLabel) : '현장 활용';
      var gridCols = fieldSpecs.length > 1 ? 'md:grid-cols-2' : '';
      var cards = fieldSpecs.map(function(spec, sIdx) {
        var dotColor = sIdx % 2 === 0 ? 'bg-[#f59e0b]' : 'bg-[#22c55e]';
        var traitsHtml = (spec.traits || []).map(function(t) {
          return '<div class="border border-[#262626] bg-[#0f0f0f] p-2 flex items-start gap-2">' +
            '<div data-proto="fieldSpec" class="min-w-[68px] text-[10px] font-bold font-mono text-[#fde68a] bg-[#1a1a1a] px-1.5 py-0.5 border border-[#333] text-center shrink-0">' + escapeClientHtml(t.label || '') + '</div>' +
            '<div data-proto="fieldSpec" class="text-[11px] sm:text-xs text-[#dedede] leading-snug font-sans">' + renderHighlightTermsClient(t.value || '', loc) + '</div>' +
            '</div>';
        }).join('\\n');

        var useBlock = spec.fieldUse
          ? '<div class="mx-2.5 mb-2.5 p-2 bg-[#121212] border border-[#262626] text-[11px] text-[#aaa] font-mono flex items-center justify-between gap-2 flex-wrap">' +
            '<span data-i18n="fieldSpecUseLabel" class="text-[#fde68a] font-bold shrink-0">' + specUseLabel + '</span>' +
            '<span data-proto="fieldSpec" class="text-white font-semibold font-sans text-[11px]">' + escapeClientHtml(spec.fieldUse) + '</span>' +
            '</div>'
          : '';

        var imgName = (spec.imageFileName && /^[a-zA-Z0-9._-]+$/.test(spec.imageFileName) && spec.imageFileName.indexOf('..') === -1)
          ? spec.imageFileName
          : '';

        return '<article class="bg-[#0b0b0b] border border-[#333] flex flex-col justify-between">' +
          '<div>' +
          '<div class="bg-[#141414] px-3 py-2 border-b border-[#2e2e2e] flex items-center justify-between flex-wrap gap-1">' +
          '<div class="flex items-center gap-2">' +
          '<span aria-hidden="true" class="w-2 h-2 ' + dotColor + ' inline-block"></span>' +
          '<span data-proto="fieldSpec" class="text-white font-bold text-xs sm:text-sm tracking-wide font-sans">' + escapeClientHtml(spec.name || '') + '</span>' +
          (spec.scientificName ? '<span class="text-[11px] text-[#fde68a] font-mono font-normal">(' + escapeClientHtml(spec.scientificName) + ')</span>' : '') +
          '</div>' +
          (spec.categoryTag ? '<span data-proto="fieldSpec" class="text-[10px] bg-[#222] text-[#bbb] px-1.5 py-0.5 border border-[#444] font-mono">' + escapeClientHtml(spec.categoryTag) + '</span>' : '') +
          '</div>' +
          '<div class="p-2.5 bg-[#080808] border-b border-[#222]">' +
          '<div class="relative border border-[#383838] aspect-[16/9] w-full bg-black overflow-hidden">' +
          (imgName ? '<img src="/images/' + imgName + '" alt="' + escapeClientHtml(spec.name || '') + '" class="w-full h-full object-cover contrast-110 select-none" loading="lazy" onerror="this.parentElement.parentElement.style.display=\\'none\\';" />' : '') +
          '</div>' +
          '</div>' +
          '<div class="p-2.5 space-y-1.5">' +
          '<div data-i18n="fieldSpecGridTitle" class="text-[10px] text-neutral-400 font-bold tracking-wider mb-1 font-mono">' + specGridLabel + '</div>' +
          traitsHtml +
          '</div>' +
          '</div>' +
          useBlock +
          '</article>';
      }).join('\\n');

      return '<div class="flex items-center justify-between mb-2.5 font-mono text-[10px] text-neutral-400">' +
        '<span data-i18n="fieldSpecHeader" class="bg-[#1f1f1f] text-[#fde68a] border border-[#fde68a]/40 px-2 py-0.5 font-bold tracking-wider">' + specHeaderLabel + '</span>' +
        '</div>' +
        '<div class="grid grid-cols-1 ' + gridCols + ' gap-3.5">' + cards + '</div>';
    }

    /**
     * 100% 선언적 범용 데이터 바인딩 0.01초 핫스왑 엔진
     */
    function switchLocale(targetLocale) {
      try {
        var hasProto = Boolean(
          targetLocale &&
          window.__PROTOCOLS__ &&
          Object.prototype.hasOwnProperty.call(window.__PROTOCOLS__, targetLocale)
        );
        var proto = hasProto ? window.__PROTOCOLS__[targetLocale] : null;
        var hasUi = Boolean(
          targetLocale &&
          window.__UI_STRINGS__ &&
          Object.prototype.hasOwnProperty.call(window.__UI_STRINGS__, targetLocale)
        );
        var ui = hasUi ? window.__UI_STRINGS__[targetLocale] : null;
        if (!proto) {
          if (targetLocale && Object.prototype.hasOwnProperty.call(LOCALE_SLUGS_CLIENT, targetLocale) && window.location) {
            window.location.href = buildLocalizedPathClient(targetLocale);
            return;
          }
          showToast(document.documentElement.getAttribute('lang') === 'ko' ? '해당 언어는 현재 준비 중입니다.' : 'This language is currently unavailable.');
          return;
        }
        if (!ui) {
          showToast(document.documentElement.getAttribute('lang') === 'ko' ? '해당 언어는 현재 준비 중입니다.' : 'This language is currently unavailable.');
          return;
        }

        document.documentElement.lang = targetLocale;

        // 1. [선언적 엔진] UI 정적 문자열 자동 매핑 (data-i18n & data-i18n-placeholder)
        document.querySelectorAll('[data-i18n]').forEach(function(el) {
          var key = el.getAttribute('data-i18n');
          if (ui[key] !== undefined) el.textContent = ui[key];
        });
        document.querySelectorAll('[data-i18n-placeholder]').forEach(function(el) {
          var key = el.getAttribute('data-i18n-placeholder');
          if (ui[key] !== undefined) el.placeholder = ui[key];
        });

        // 2. [선언적 엔진] 프로토콜 단일 필드 자동 매핑 (data-proto) 및 브라우저 탭 <title> 갱신
        document.querySelectorAll('[data-proto]').forEach(function(el) {
          var field = el.getAttribute('data-proto');
          if (proto[field] !== undefined) {
            if (el.tagName === 'TITLE') {
              var cleanBrand = targetLocale === 'ko'
                ? ${JSON.stringify(SITE_META.name)}
                : String(ui.brandShort || 'SURVIVAL PROTOCOL').replace(/^\\[|\\]$/g, '').trim();
              el.textContent = proto[field] + ' | ' + cleanBrand;
            } else if (field === 'createdAt') {
              var cd = new Date(proto[field]);
              if (!isNaN(cd.getTime())) {
                var ckst = new Date(cd.getTime() + 9 * 3600000);
                var cy = ckst.getUTCFullYear();
                var cm = String(ckst.getUTCMonth() + 1).padStart(2, '0');
                var cday = String(ckst.getUTCDate()).padStart(2, '0');
                el.textContent = cy + '.' + cm + '.' + cday;
              } else {
                el.textContent = String(proto[field]).slice(0, 10).replace(/-/g, '.');
              }
            } else if (field === 'updatedAt') {
              var ud = new Date(proto[field]);
              var uContainer = document.getElementById('proto-updated-container');
              if (proto[field] && !isNaN(ud.getTime())) {
                var ukst = new Date(ud.getTime() + 9 * 3600000);
                var uy = ukst.getUTCFullYear();
                var um = String(ukst.getUTCMonth() + 1).padStart(2, '0');
                var uday = String(ukst.getUTCDate()).padStart(2, '0');
                var uhh = String(ukst.getUTCHours()).padStart(2, '0');
                var umm = String(ukst.getUTCMinutes()).padStart(2, '0');
                el.textContent = uy + '.' + um + '.' + uday + ' ' + uhh + ':' + umm;
                if (uContainer) {
                  uContainer.classList.remove('hidden');
                  uContainer.classList.add('flex');
                }
              } else {
                el.textContent = '';
                if (uContainer) {
                  uContainer.classList.remove('flex');
                  uContainer.classList.add('hidden');
                }
              }
            } else if (field === 'summary') {
              el.innerHTML = renderHighlightTermsClient(proto[field], targetLocale);
            } else if (field === 'category') {
              el.textContent = ui['cat_' + proto[field]] || proto[field];
            } else {
              el.textContent = proto[field];
            }
          }
        });
        if (proto.title) {
          var brandSuffix = targetLocale === 'ko'
            ? ${JSON.stringify(SITE_META.name)}
            : String(ui.brandShort || '[SURVIVAL PROTOCOL]').replace(/^\\[|\\]$/g, '').trim();
          document.title = proto.title + ' | ' + brandSuffix;
        }

        // 3. [선언적 엔진] 배열 반복 아이템 범용 자동 매핑 (data-proto-item, data-proto-prop, data-index)
        document.querySelectorAll('[data-proto-item]').forEach(function(el) {
          var itemKey = el.getAttribute('data-proto-item');
          var prop = el.getAttribute('data-proto-prop');
          var idx = parseInt(el.getAttribute('data-index'), 10);
          if (proto[itemKey] && proto[itemKey][idx]) {
            var stepItem = proto[itemKey][idx];
            if (prop === 'description' && el.id && el.id.startsWith('step-desc-')) {
              el.innerHTML = renderStepDescriptionClient(stepItem.description, targetLocale);
            } else if (prop === 'actionNote' && el.id && el.id.startsWith('step-note-')) {
              el.innerHTML = renderHighlightTermsClient(stepItem.actionNote, targetLocale);
            } else if (prop === 'deepDiveTitle' && stepItem.deepDive) {
              el.textContent = stepItem.deepDive.title || '';
            } else if (prop === 'deepDiveBadge' && stepItem.deepDive) {
              el.textContent = stepItem.deepDive.badge || ui.deepDiveFallbackBadge || 'FIELD PRINCIPLE';
            } else if (prop === 'deepDiveText' && stepItem.deepDive) {
              el.innerHTML = renderHighlightTermsClient(stepItem.deepDive.text || '', targetLocale);
            } else if (prop === 'fieldSpecs' && stepItem.deepDive && Array.isArray(stepItem.deepDive.fieldSpecs)) {
              el.innerHTML = renderFieldSpecsClient(stepItem.deepDive.fieldSpecs, ui, targetLocale);
            } else if (itemKey === 'materials' && prop === 'desc') {
              el.innerHTML = renderHighlightTermsClient(stepItem.desc || '', targetLocale);
            } else if (stepItem[prop] !== undefined) {
              el.textContent = stepItem[prop];
            }
          }
        });

        // 4. [선언적 엔진] 치명적 실수(Fatal Mistake) 중첩 객체 자동 매핑 (data-proto-fatal)
        document.querySelectorAll('[data-proto-fatal]').forEach(function(el) {
          var prop = el.getAttribute('data-proto-fatal');
          if (proto.fatalMistake && proto.fatalMistake[prop] !== undefined) {
            el.innerHTML = renderHighlightTermsClient(proto.fatalMistake[prop], targetLocale);
          }
        });

        // 4-2. [선언적 엔진] 최종 결과물(Outcome) 중첩 객체 자동 매핑 (data-proto-outcome)
        document.querySelectorAll('[data-proto-outcome]').forEach(function(el) {
          var prop = el.getAttribute('data-proto-outcome');
          if (proto.outcome) {
            var val = proto.outcome[prop] || (prop === 'description' ? proto.outcome.standard : undefined);
            if (val !== undefined) {
              el.textContent = val;
            }
          }
        });

        // 4-3. [선언적 엔진] 야전 트러블슈팅 FAQ 질문/원인/조치 자동 매핑 (data-proto-faq, data-index)
        var faqContainer = document.getElementById('faq-section');
        var faqScope = faqContainer || document;
        faqScope.querySelectorAll('[data-proto-faq]').forEach(function(el) {
          var prop = el.getAttribute('data-proto-faq');
          var idx = parseInt(el.getAttribute('data-index'), 10);
          if (Array.isArray(proto.faqs) && proto.faqs[idx]) {
            var item = proto.faqs[idx];
            var val = item[prop];
            if (val !== undefined) {
              if (prop === 'resolution' || prop === 'causeDiagnostic') {
                el.innerHTML = renderHighlightTermsClient(val, targetLocale);
              } else {
                el.textContent = val;
              }
            }
          }
        });

        // 4-4. [선언적 엔진] Schema.org FAQPage 구조화 데이터 클라이언트 핫스왑 동기화 (마크다운 제거)
        var faqLdEl = document.getElementById('faq-json-ld');
        if (faqLdEl && Array.isArray(proto.faqs) && proto.faqs.length > 0) {
          try {
            var stripClientMd = function(s) {
              return String(s || '')
                .replace(/\\[([^\\]]+)\\]\\(([^)]+)\\)/g, '$1')
                .replace(/\\*\\*(.*?)\\*\\*/g, '$1')
                .replace(/\\x60([^\\x60]+)\\x60/g, '$1');
            };
            var faqSchema = {
              '@context': 'https://schema.org',
              '@type': 'FAQPage',
              mainEntity: proto.faqs.map(function(f) {
                return {
                  '@type': 'Question',
                  name: stripClientMd(f.question),
                  acceptedAnswer: {
                    '@type': 'Answer',
                    text: f.causeDiagnostic
                      ? '[' + (ui.faqCauseLabel || 'CAUSE') + '] ' + stripClientMd(f.causeDiagnostic) + '\\n[' + (ui.faqResolutionLabel || 'RESOLUTION') + '] ' + stripClientMd(f.resolution)
                      : stripClientMd(f.resolution)
                  }
                };
              })
            };
            faqLdEl.textContent = JSON.stringify(faqSchema, null, 2);
          } catch (_e) {
            // no-op
          }
        }

        // 5. [선언적 엔진] 인라인 벡터 도면(SVG) 내부 <text> 다국어 핫스왑 (data-svg-step, data-svg-label, data-svg-outcome-label)
        document.querySelectorAll('text[data-svg-step]').forEach(function(el) {
          var sIdx = parseInt(el.getAttribute('data-svg-step'), 10);
          var lIdx = parseInt(el.getAttribute('data-svg-label'), 10);
          if (
            proto.steps &&
            proto.steps[sIdx] &&
            Array.isArray(proto.steps[sIdx].svgLabels) &&
            proto.steps[sIdx].svgLabels[lIdx] !== undefined
          ) {
            el.textContent = proto.steps[sIdx].svgLabels[lIdx];
          }
        });
        document.querySelectorAll('text[data-svg-outcome-label]').forEach(function(el) {
          var lIdx = parseInt(el.getAttribute('data-svg-outcome-label'), 10);
          if (
            proto.outcome &&
            Array.isArray(proto.outcome.svgLabels) &&
            proto.outcome.svgLabels[lIdx] !== undefined
          ) {
            el.textContent = proto.outcome.svgLabels[lIdx];
          }
        });
        // 5-1. [선언적 엔진] 비트맵 도면(WebP) 하단 HTML 다국어 범례 핫스왑 (data-svg-legend-step, data-svg-legend-idx, data-svg-legend-outcome-idx)
        document.querySelectorAll('[data-svg-legend-step]').forEach(function(el) {
          var sIdx = parseInt(el.getAttribute('data-svg-legend-step'), 10);
          var lIdx = parseInt(el.getAttribute('data-svg-legend-idx'), 10);
          var stepObj = proto.steps && proto.steps[sIdx];
          var sLegend = stepObj ? (stepObj.diagramLegend || stepObj.svgLabels) : null;
          if (Array.isArray(sLegend) && sLegend[lIdx] !== undefined) {
            el.textContent = sLegend[lIdx];
          }
        });
        document.querySelectorAll('[data-svg-legend-outcome-idx]').forEach(function(el) {
          var lIdx = parseInt(el.getAttribute('data-svg-legend-outcome-idx'), 10);
          var oLegend = proto.outcome ? (proto.outcome.diagramLegend || proto.outcome.svgLabels) : null;
          if (Array.isArray(oLegend) && oLegend[lIdx] !== undefined) {
            el.textContent = oLegend[lIdx];
          }
        });

        // 6. 언어 스위처 UI 버튼 액티브 스타일 동기화
        document.querySelectorAll('[data-locale-btn]').forEach(function(btn) {
          var code = btn.getAttribute('data-locale-btn');
          btn.className = (code === targetLocale)
            ? 'px-1.5 py-0.5 text-[11px] font-mono font-bold transition-all bg-white text-black'
            : 'px-1.5 py-0.5 text-[11px] font-mono font-bold transition-all text-neutral-400 hover:text-white';
        });

        // 7. 체크리스트 카운터, 한국어 전용 제휴 섹션 가시성 및 댓글 다국어 피드 실시간 재연산
        document.querySelectorAll('[data-ko-only-affiliate]').forEach(function(el) {
          if (targetLocale === 'ko') {
            el.classList.remove('hidden');
          } else {
            el.classList.add('hidden');
          }
        });
        if (typeof updateChecklist === 'function') updateChecklist();
        if (typeof window.__refreshCommentLocale__ === 'function') window.__refreshCommentLocale__(targetLocale);
      } catch (err) {
        console.error('[i18n] Switch error:', err);
      } finally {
        // 8. FOUC 쉴드 해제 (어떤 경우에도 화면 노출 보장)
        document.documentElement.removeAttribute('data-fouc');
      }
    }

    ${getLangSwitcherUxScript()}
  `.trim();
}

/**
 * 7개국어 드롭다운(<details data-lang-switcher>) 외부 클릭 / ESC / 스크롤 닫기 및 링크 쿼리 보존 UX
 */
export function getLangSwitcherUxScript(): string {
  return `
    (function bindLangSwitcherUx() {
      function closeLangDropdowns(restoreFocus) {
        if (typeof document.querySelectorAll !== 'function') return;
        document.querySelectorAll('details[data-lang-switcher][open]').forEach(function(d) {
          d.removeAttribute('open');
          if (restoreFocus && typeof d.querySelector === 'function') {
            var sum = d.querySelector('summary');
            if (sum && typeof sum.focus === 'function') sum.focus();
          }
        });
      }
      document.addEventListener('click', function(e) {
        var t = e.target;
        var link = t && typeof t.closest === 'function' ? t.closest('a[data-locale-link]') : null;
        if (link && typeof window.location !== 'undefined') {
          try {
            var targetHref = link.getAttribute('href') || '/';
            var p = new URLSearchParams(window.location.search || '');
            p.delete('lang');
            var qs = p.toString();
            var hash = window.location.hash || '';
            if (qs || hash) {
              link.setAttribute('href', targetHref.split('?')[0].split('#')[0] + (qs ? '?' + qs : '') + hash);
            }
          } catch (err) {}
          return;
        }
        if (!t || typeof t.closest !== 'function' || !t.closest('details[data-lang-switcher]')) {
          closeLangDropdowns(false);
        }
      });
      document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') closeLangDropdowns(true);
      });
      if (typeof window.addEventListener === 'function') {
        window.addEventListener('scroll', function() {
          closeLangDropdowns(false);
        }, { passive: true });
      }
    })();
  `.trim();
}
