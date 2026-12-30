import { UI_STRINGS } from '../i18n/ui-strings.ts';
import { FEED_SORT_OPTIONS } from '../types/protocol.types.ts';
import { escapeJsonForScript } from '../utils/sanitize.util.ts';

/**
 * [State / ViewModel Layer]
 * 정적 아카이브(SSG) 홈 및 분과별 목록 페이지용 5종 정렬 컨트롤 & 지연 카탈로그 페이징 런타임.
 * - 기본 정렬(latest)은 초기 SSR HTML 10개 카드와 정적 페이지네이션을 그대로 유지한다.
 * - 다른 정렬 기준 선택 또는 ?sort= 진입 시에만 /assets/feed-catalog-{slug}.json 을 지연 로드한다.
 * - Popover / Invoker Commands / focusgroup / CSS Anchor Positioning을 지원하고
 *   구형 브라우저 및 오프라인 환경에서는 안전하게 폴백한다.
 */
export function getFeedRuntimeScript(): string {
  const validSortsJson = escapeJsonForScript(FEED_SORT_OPTIONS.map((opt) => opt.id));
  const metricSortsJson = escapeJsonForScript(
    Object.fromEntries(FEED_SORT_OPTIONS.filter((opt) => opt.isMetric).map((opt) => [opt.id, true]))
  );
  const sortFallbackLabelsJson = escapeJsonForScript(
    Object.fromEntries(FEED_SORT_OPTIONS.map((opt) => [opt.id, UI_STRINGS.ko[opt.i18nKey]]))
  );

  return `
    (function () {
      if (typeof window === 'undefined' || typeof document === 'undefined') return;

      var feedContainer = document.getElementById('protocol-feed-container');
      var sortToggleBtn = document.getElementById('sort-toggle-btn');
      if (!feedContainer || !sortToggleBtn) return;

      var sortMenuEl = document.getElementById('sort-dropdown-menu');
      var sortToggleLabel = document.getElementById('sort-toggle-label');
      var sortLiveStatus = document.getElementById('sort-live-status');
      var sortOptionBtns = Array.from(document.querySelectorAll('[data-action="select-sort"]'));
      var menuGroupEl = sortMenuEl ? sortMenuEl.querySelector('[focusgroup~="menu"]') : null;
      var paginationNav = document.getElementById('pagination-nav');
      var feedHeadingEl = document.getElementById('feed-list-heading');

      var VALID_SORTS = ${validSortsJson};
      var METRIC_SORT_SET = ${metricSortsJson};
      var SORT_FALLBACK_LABELS = ${sortFallbackLabelsJson};
      var SAFE_ICON_FILE_RE = /^[a-zA-Z0-9._-]+\\.(?:webp|png|svg)$/i;
      var SAFE_RELATIVE_HREF_RE = /^\\/(?![\\/\\\\])/;
      var SVG_NS = 'http://www.w3.org/2000/svg';

      var locale = feedContainer.getAttribute('data-feed-locale') || 'ko';
      var localeSlug = feedContainer.getAttribute('data-feed-locale-slug') || 'ko';
      var activeCategory = feedContainer.getAttribute('data-feed-category') || 'ALL';
      var baseArchivePath = feedContainer.getAttribute('data-feed-base-path') || '/';
      var currentPage = parseInt(feedContainer.getAttribute('data-feed-page') || '1', 10) || 1;
      var pageSize = parseInt(feedContainer.getAttribute('data-feed-page-size') || '10', 10) || 10;
      var currentSort = 'latest';
      var hasClientRendered = false;
      var lastRenderUsedDomFallback = false;
      var lastRenderKey = '';

      var catalogCache = null;
      var catalogPromise = null;
      var CATALOG_URL = '/assets/feed-catalog-' + encodeURIComponent(localeSlug) + '.json';

      var initialDomCards = Array.from(feedContainer.querySelectorAll('[data-protocol-card]'));
      var domCardByPid = Object.create(null);
      for (var ic = 0; ic < initialDomCards.length; ic++) {
        var initCard = initialDomCards[ic];
        var initPid = initCard.getAttribute('data-protocol-card');
        if (initPid) domCardByPid[initPid] = initCard;
      }

      var supportsPopover = Boolean(
        typeof HTMLElement !== 'undefined' &&
        Object.prototype.hasOwnProperty.call(HTMLElement.prototype, 'popover') &&
        sortMenuEl &&
        typeof sortMenuEl.showPopover === 'function' &&
        typeof sortMenuEl.hidePopover === 'function'
      );
      var supportsInvoker = Boolean(
        typeof HTMLButtonElement !== 'undefined' &&
        'commandForElement' in HTMLButtonElement.prototype
      );
      var supportsFocusGroup = Boolean(
        typeof HTMLElement !== 'undefined' &&
        'focusGroup' in HTMLElement.prototype
      );
      var supportsAnchorPos = Boolean(
        window.CSS &&
        typeof window.CSS.supports === 'function' &&
        window.CSS.supports('position-area', 'block-end')
      );

      var lastOpenWasPointer = false;
      var enterOnOpen = false;
      var isSortMenuOpen = false;

      function getUiStrings() {
        var all = window.__UI_STRINGS__;
        if (all && all[locale]) return all[locale];
        if (all && all.ko) return all.ko;
        return {};
      }

      function getSortLabel(sortMode) {
        var ui = getUiStrings();
        return ui['sort_' + sortMode] || SORT_FALLBACK_LABELS[sortMode] || '최신순';
      }

      function immutableSort(list, compareFn) {
        return typeof list.toSorted === 'function'
          ? list.toSorted(compareFn)
          : list.slice().sort(compareFn);
      }

      function replaceChildrenSafe(container, nodes) {
        if (!container) return;
        if (typeof container.replaceChildren === 'function') {
          container.replaceChildren.apply(container, nodes);
          return;
        }
        while (container.firstChild) {
          container.removeChild(container.firstChild);
        }
        for (var i = 0; i < nodes.length; i++) {
          container.appendChild(nodes[i]);
        }
      }

      function sanitizeCardIconFile(fileName) {
        if (typeof fileName !== 'string') return '';
        if (!SAFE_ICON_FILE_RE.test(fileName) || fileName.indexOf('..') !== -1) return '';
        return fileName;
      }

      function sanitizeCardHref(href) {
        if (typeof href !== 'string') return '/';
        return SAFE_RELATIVE_HREF_RE.test(href) ? href : '/';
      }

      function getNumericAttr(el, attrName) {
        if (!el || typeof el.getAttribute !== 'function') return 0;
        var raw = el.getAttribute(attrName);
        if (!raw) return 0;
        var n = Number(raw);
        return (isFinite(n) && n > 0) ? Math.floor(n) : 0;
      }

      function getMetricValue(pid, fieldName) {
        if (typeof window.__getFeedMetric__ === 'function') {
          var liveVal = Number(window.__getFeedMetric__(pid, fieldName));
          if (isFinite(liveVal) && liveVal > 0) return Math.floor(liveVal);
          if (typeof window.__hasFeedMetric__ === 'function' && window.__hasFeedMetric__(pid, fieldName)) {
            return 0;
          }
        }
        var existingCard = domCardByPid[pid];
        if (existingCard) {
          return getNumericAttr(existingCard, 'data-' + fieldName);
        }
        return 0;
      }

      function compareByLatest(a, b) {
        if (b.createdMs !== a.createdMs) return b.createdMs - a.createdMs;
        return b.num - a.num;
      }

      function sortCatalogItems(items, sortMode) {
        return immutableSort(items, function (a, b) {
          if (METRIC_SORT_SET[sortMode]) {
            var diff = getMetricValue(b.id, sortMode) - getMetricValue(a.id, sortMode);
            if (diff !== 0) return diff;
            return compareByLatest(a, b);
          }
          if (sortMode === 'oldest') {
            if (a.createdMs !== b.createdMs) return a.createdMs - b.createdMs;
            return a.num - b.num;
          }
          return compareByLatest(a, b);
        });
      }

      function parseCardNumber(pid) {
        var digits = String(pid || '').replace(/[^0-9]/g, '');
        var n = parseInt(digits || '0', 10);
        return isNaN(n) ? 0 : n;
      }

      function parseCardTimestamp(rawDate) {
        if (!rawDate) return 0;
        var ms = Date.parse(rawDate);
        return isFinite(ms) ? ms : 0;
      }

      function sortDomCardsFallback(sortMode) {
        var wrapped = initialDomCards.map(function (el) {
          var pid = el.getAttribute('data-protocol-card') || '';
          return {
            el: el,
            id: pid,
            num: parseCardNumber(pid),
            createdMs: parseCardTimestamp(el.getAttribute('data-created-at') || '')
          };
        });
        var sorted = sortCatalogItems(wrapped, sortMode);
        var els = sorted.map(function (w) { return w.el; });
        var key = 'dom|' + sortMode + '|' + sorted.map(function (w) { return w.id; }).join(',');
        if (key === lastRenderKey) return;
        lastRenderKey = key;
        lastRenderUsedDomFallback = true;
        hasClientRendered = true;
        replaceChildrenSafe(feedContainer, els);
        if (typeof window.__syncFeedMetricsDom__ === 'function') {
          window.__syncFeedMetricsDom__();
        }
      }

      function createSvgElement(tag, attrs) {
        var el = document.createElementNS
          ? document.createElementNS(SVG_NS, tag)
          : document.createElement(tag);
        if (attrs) {
          var keys = Object.keys(attrs);
          for (var i = 0; i < keys.length; i++) {
            el.setAttribute(keys[i], attrs[keys[i]]);
          }
        }
        return el;
      }

      function createElementWithClass(tag, className, text) {
        var el = document.createElement(tag);
        if (className) el.className = className;
        if (text !== undefined && text !== null) el.textContent = String(text);
        return el;
      }

      function createFallbackCategorySvg() {
        var svg = createSvgElement('svg', {
          'class': 'w-6 h-6 text-[#9ca3af]',
          viewBox: '0 0 24 24',
          fill: 'none',
          stroke: 'currentColor',
          'stroke-width': '1.75',
          'aria-hidden': 'true'
        });
        var rect = createSvgElement('rect', { x: '4', y: '4', width: '16', height: '16', rx: '3' });
        var line1 = createSvgElement('path', { d: 'M8 9h8M8 13h8M8 17h5' });
        svg.appendChild(rect);
        svg.appendChild(line1);
        return svg;
      }

      function createMetricIcon(type) {
        var svg = createSvgElement('svg', {
          'class': 'w-3 h-3 shrink-0',
          fill: 'none',
          stroke: 'currentColor',
          'stroke-width': '2',
          viewBox: '0 0 24 24',
          'aria-hidden': 'true'
        });
        if (type === 'views') {
          svg.appendChild(createSvgElement('path', { d: 'M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z' }));
          svg.appendChild(createSvgElement('circle', { cx: '12', cy: '12', r: '3' }));
        } else if (type === 'likes') {
          svg.appendChild(createSvgElement('path', { d: 'M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3' }));
        } else {
          svg.appendChild(createSvgElement('path', { d: 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z' }));
        }
        return svg;
      }

      function createMetricItem(pid, type, i18nKey, labelText, initialText) {
        var wrap = createElementWithClass('span', 'inline-flex items-center gap-1');
        wrap.setAttribute('title', labelText);
        wrap.appendChild(createMetricIcon(type));
        var sr = createElementWithClass('span', 'sr-only', labelText);
        sr.setAttribute('data-i18n', i18nKey);
        wrap.appendChild(sr);
        var val = createElementWithClass('span', 'tabular-nums', initialText);
        val.setAttribute('data-feed-' + type, pid);
        wrap.appendChild(val);
        return wrap;
      }

      function createProtocolCardElement(item) {
        var ui = getUiStrings();
        var pid = String(item.id || '');
        var safeHref = sanitizeCardHref(item.href);
        var safeIcon = sanitizeCardIconFile(item.iconFileName);
        var category = String(item.category || 'FOOD');
        var categoryLabel = ui['cat_' + category] || category;

        var article = createElementWithClass(
          'article',
          'rounded-xl bg-[#181b20] border border-[#262b33] hover:border-[#3f4754] p-5 flex flex-col gap-3.5 transition-colors group cursor-pointer'
        );
        article.setAttribute('data-protocol-card', pid);
        article.setAttribute('data-protocol-href', safeHref);
        article.setAttribute('data-category', category);
        article.setAttribute('data-created-at', String(item.createdAt || ''));
        var viewsVal = getMetricValue(pid, 'views');
        var likesVal = getMetricValue(pid, 'likes');
        var commentsVal = getMetricValue(pid, 'comments');
        var hasViews = typeof window.__hasFeedMetric__ === 'function' ? window.__hasFeedMetric__(pid, 'views') : false;
        article.setAttribute('data-views', String(viewsVal));
        article.setAttribute('data-likes', String(likesVal));
        article.setAttribute('data-comments', String(commentsVal));

        var outerRow = createElementWithClass('div', 'flex items-start gap-4');

        var iconBox;
        if (safeIcon) {
          iconBox = createElementWithClass('div', 'shrink-0 w-12 h-12 sm:w-14 sm:h-14 rounded-lg bg-[#0b0d10] border border-[#262b33] overflow-hidden');
          iconBox.setAttribute('aria-hidden', 'true');
          var img = createElementWithClass('img', 'w-full h-full object-cover block');
          img.setAttribute('src', '/images/' + safeIcon);
          img.setAttribute('alt', '');
          img.setAttribute('width', '56');
          img.setAttribute('height', '56');
          img.setAttribute('loading', 'lazy');
          img.setAttribute('decoding', 'async');
          iconBox.appendChild(img);
        } else {
          iconBox = createElementWithClass('div', 'shrink-0 w-12 h-12 sm:w-14 sm:h-14 rounded-lg flex items-center justify-center bg-[#13161a] border border-[#262b33]');
          iconBox.setAttribute('aria-hidden', 'true');
          iconBox.appendChild(createFallbackCategorySvg());
        }
        outerRow.appendChild(iconBox);

        var body = createElementWithClass('div', 'flex-1 min-w-0 space-y-2');

        var topRow = createElementWithClass('div', 'flex items-center justify-between gap-2 flex-wrap');
        var metaLeft = createElementWithClass('div', 'flex items-center gap-2 text-xs text-[#9ca3af] flex-wrap');
        var catSpan = createElementWithClass('span', 'font-medium text-neutral-300', categoryLabel);
        catSpan.setAttribute('data-i18n', 'cat_' + category);
        metaLeft.appendChild(catSpan);

        if (item.dateStr) {
          var sep1 = createElementWithClass('span', 'text-[#4b5563]', '·');
          sep1.setAttribute('aria-hidden', 'true');
          metaLeft.appendChild(sep1);
          var dateSpan = createElementWithClass('span', '', String(item.dateStr));
          dateSpan.setAttribute('data-card-date', pid);
          metaLeft.appendChild(dateSpan);
        }

        var sep2 = createElementWithClass('span', 'text-[#4b5563] hidden sm:inline', '·');
        sep2.setAttribute('aria-hidden', 'true');
        metaLeft.appendChild(sep2);

        var metricsWrap = createElementWithClass('div', 'hidden sm:flex items-center gap-2.5 text-[11px] text-[#8b929e]');
        metricsWrap.appendChild(createMetricItem(pid, 'views', 'metricViews', ui.metricViews || '조회수', hasViews ? viewsVal.toLocaleString('en-US') : '-'));
        metricsWrap.appendChild(createMetricItem(pid, 'likes', 'metricLikes', ui.metricLikes || '추천', likesVal.toLocaleString('en-US')));
        metricsWrap.appendChild(createMetricItem(pid, 'comments', 'metricComments', ui.metricComments || '댓글', commentsVal.toLocaleString('en-US')));
        metaLeft.appendChild(metricsWrap);
        topRow.appendChild(metaLeft);

        var threatBadge;
        if (item.threatLevel === 'CRITICAL') {
          threatBadge = createElementWithClass('span', 'px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-red-500/15 border border-red-500/30 text-red-300', ui.threat_CRITICAL || '긴급');
          threatBadge.setAttribute('data-i18n', 'threat_CRITICAL');
        } else if (item.threatLevel === 'HIGH') {
          threatBadge = createElementWithClass('span', 'px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-500/15 border border-amber-500/30 text-amber-300', ui.threat_HIGH || '주의');
          threatBadge.setAttribute('data-i18n', 'threat_HIGH');
        } else {
          threatBadge = createElementWithClass('span', 'px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#13161a] border border-[#262b33] text-[#9ca3af]', ui.threat_MODERATE || '보통');
          threatBadge.setAttribute('data-i18n', 'threat_MODERATE');
        }
        topRow.appendChild(threatBadge);
        body.appendChild(topRow);

        var h2 = createElementWithClass('h2', 'text-base sm:text-lg font-bold text-[#f3f4f6] group-hover:text-amber-300 transition-colors leading-snug');
        var titleLink = createElementWithClass('a', 'block focus:outline-none', String(item.title || ''));
        titleLink.setAttribute('href', safeHref);
        titleLink.setAttribute('data-card-title', pid);
        h2.appendChild(titleLink);
        body.appendChild(h2);

        var summaryEl = createElementWithClass('p', 'text-sm text-[#d1d5db] leading-relaxed line-clamp-2', String(item.summary || ''));
        body.appendChild(summaryEl);

        var bottomRow = createElementWithClass('div', 'flex items-center justify-between gap-3 pt-1 flex-wrap');
        var matWrap = createElementWithClass('div', 'flex items-center gap-1.5 flex-wrap');
        var mats = Array.isArray(item.materials) ? item.materials : [];
        for (var mIdx = 0; mIdx < mats.length; mIdx++) {
          matWrap.appendChild(createElementWithClass('span', 'text-xs text-[#9ca3af] bg-[#13161a] border border-[#262b33] rounded-md px-2 py-0.5', String(mats[mIdx])));
        }
        bottomRow.appendChild(matWrap);

        var ctaLink = createElementWithClass('a', 'text-xs font-semibold text-amber-300 group-hover:translate-x-0.5 transition-transform whitespace-nowrap shrink-0', ui.readProtocolBtn || '자세히 보기 →');
        ctaLink.setAttribute('href', safeHref);
        ctaLink.setAttribute('tabindex', '-1');
        ctaLink.setAttribute('aria-hidden', 'true');
        ctaLink.setAttribute('data-i18n', 'readProtocolBtn');
        bottomRow.appendChild(ctaLink);
        body.appendChild(bottomRow);

        outerRow.appendChild(body);
        article.appendChild(outerRow);
        return article;
      }

      function buildLocalizedArchiveHref(pageNum) {
        var cleanBase = baseArchivePath === '/' ? '' : String(baseArchivePath || '').replace(/\\/+$/, '');
        var archivePath = pageNum <= 1 ? (cleanBase || '/') : (cleanBase + '/page/' + pageNum);
        var slugPrefix = (localeSlug && localeSlug !== 'ko') ? ('/' + localeSlug) : '';
        if (!slugPrefix) return archivePath;
        return archivePath === '/' ? slugPrefix : (slugPrefix + archivePath);
      }

      function updatePaginationUi(pageNum, totalItems, totalPages) {
        if (!paginationNav) return;
        var linksBox = paginationNav.querySelector('[data-pagination-links]');
        var rangeBox = paginationNav.querySelector('[data-pagination-range]');
        var ui = getUiStrings();
        var prevLabel = locale === 'ko' ? '이전' : 'Prev';
        var nextLabel = locale === 'ko' ? '다음' : 'Next';

        if (linksBox) {
          var linkNodes = [];
          if (pageNum <= 1) {
            var prevDisabled = createElementWithClass('span', 'inline-flex items-center px-3 py-1.5 rounded-lg text-xs text-[#6b7280] bg-[#13161a] border border-[#1f242c] cursor-not-allowed', prevLabel);
            prevDisabled.setAttribute('aria-disabled', 'true');
            linkNodes.push(prevDisabled);
          } else {
            var prevA = createElementWithClass('a', 'inline-flex items-center px-3 py-1.5 rounded-lg text-xs text-[#d1d5db] bg-[#181b20] border border-[#262b33] hover:border-[#3f4754] hover:text-white transition-colors', prevLabel);
            prevA.setAttribute('rel', 'prev');
            prevA.setAttribute('data-page-target', String(pageNum - 1));
            prevA.setAttribute('href', buildLocalizedArchiveHref(pageNum - 1));
            linkNodes.push(prevA);
          }

          for (var i = 1; i <= totalPages; i++) {
            var isCurrent = i === pageNum;
            var pageA = createElementWithClass(
              'a',
              'inline-flex items-center justify-center min-w-[34px] px-2.5 py-1.5 rounded-lg text-xs transition-colors ' + (
                isCurrent
                  ? 'bg-amber-400 text-[#111315] font-bold border border-amber-400'
                  : 'bg-[#181b20] text-[#d1d5db] hover:text-white border border-[#262b33] hover:border-[#3f4754]'
              ),
              String(i)
            );
            pageA.setAttribute('data-page-target', String(i));
            pageA.setAttribute('href', buildLocalizedArchiveHref(i));
            if (isCurrent) pageA.setAttribute('aria-current', 'page');
            linkNodes.push(pageA);
          }

          if (pageNum >= totalPages) {
            var nextDisabled = createElementWithClass('span', 'inline-flex items-center px-3 py-1.5 rounded-lg text-xs text-[#6b7280] bg-[#13161a] border border-[#1f242c] cursor-not-allowed', nextLabel);
            nextDisabled.setAttribute('aria-disabled', 'true');
            linkNodes.push(nextDisabled);
          } else {
            var nextA = createElementWithClass('a', 'inline-flex items-center px-3 py-1.5 rounded-lg text-xs text-[#d1d5db] bg-[#181b20] border border-[#262b33] hover:border-[#3f4754] hover:text-white transition-colors', nextLabel);
            nextA.setAttribute('rel', 'next');
            nextA.setAttribute('data-page-target', String(pageNum + 1));
            nextA.setAttribute('href', buildLocalizedArchiveHref(pageNum + 1));
            linkNodes.push(nextA);
          }

          replaceChildrenSafe(linksBox, linkNodes);
        }

        if (rangeBox) {
          var startIdx = totalItems > 0 ? (pageNum - 1) * pageSize + 1 : 0;
          var endIdx = Math.min(pageNum * pageSize, totalItems);
          var rangeSpan = rangeBox.querySelector('[data-pagination-range-span]');
          var totalSpan = rangeBox.querySelector('[data-pagination-total-span]');
          if (rangeSpan && totalSpan) {
            rangeSpan.textContent = startIdx + ' - ' + endIdx;
            totalSpan.textContent = String(totalItems);
          } else {
            rangeBox.textContent = startIdx + ' - ' + endIdx + ' ' + (ui.paginationTotalPrefix || '/') + ' ' + totalItems + (ui.paginationTotalSuffix || '');
          }
        }

        feedContainer.setAttribute('data-feed-page', String(pageNum));
        feedContainer.setAttribute('data-feed-total', String(totalItems));
      }

      function syncSortUrl(pageNum, sortMode) {
        if (!window.history || typeof window.history.replaceState !== 'function' || !window.location) return;
        try {
          var targetPath = buildLocalizedArchiveHref(pageNum);
          var params = new URLSearchParams(window.location.search || '');
          if (sortMode && sortMode !== 'latest') {
            params.set('sort', sortMode);
          } else {
            params.delete('sort');
          }
          var qs = params.toString();
          var hash = window.location.hash || '';
          window.history.replaceState(null, '', targetPath + (qs ? '?' + qs : '') + hash);
        } catch (e) {}
      }

      function loadFeedCatalog() {
        if (catalogCache) return Promise.resolve(catalogCache);
        if (catalogPromise) return catalogPromise;
        if (typeof fetch !== 'function') {
          return Promise.reject(new Error('fetch unavailable'));
        }
        catalogPromise = fetch(CATALOG_URL, { credentials: 'same-origin' })
          .then(function (res) {
            if (!res || !res.ok) throw new Error('catalog fetch failed');
            return res.json();
          })
          .then(function (data) {
            if (!Array.isArray(data)) throw new Error('invalid catalog payload');
            catalogCache = data;
            return catalogCache;
          })
          .catch(function (err) {
            catalogPromise = null;
            throw err;
          });
        return catalogPromise;
      }

      function renderFromCatalog(items, force) {
        var filtered = activeCategory === 'ALL'
          ? items
          : items.filter(function (item) { return item && item.category === activeCategory; });
        var sorted = sortCatalogItems(filtered, currentSort);
        var totalItems = sorted.length;
        var totalPages = Math.ceil(totalItems / pageSize) || 1;
        if (currentPage > totalPages) currentPage = totalPages;
        if (currentPage < 1) currentPage = 1;

        var startIdx = (currentPage - 1) * pageSize;
        var slice = sorted.slice(startIdx, startIdx + pageSize);
        var pageIds = slice.map(function (it) { return it.id; }).join(',');
        var renderKey = currentSort + '|' + activeCategory + '|' + currentPage + '|' + totalItems + '|' + pageIds;
        if (!force && renderKey === lastRenderKey) return;
        lastRenderKey = renderKey;
        lastRenderUsedDomFallback = false;
        hasClientRendered = true;

        var cardNodes = slice.map(createProtocolCardElement);
        replaceChildrenSafe(feedContainer, cardNodes);
        updatePaginationUi(currentPage, totalItems, totalPages);
        if (typeof window.__syncFeedMetricsDom__ === 'function') {
          window.__syncFeedMetricsDom__();
        }
      }

      function renderSortedFeed(force) {
        if (catalogCache) {
          renderFromCatalog(catalogCache, force);
          return Promise.resolve();
        }
        return loadFeedCatalog()
          .then(function (items) {
            renderFromCatalog(items, force);
          })
          .catch(function () {
            sortDomCardsFallback(currentSort);
          });
      }

      function applySortUi(sortMode) {
        var label = getSortLabel(sortMode);
        var i18nKey = 'sort_' + sortMode;
        sortToggleBtn.setAttribute('data-sort', sortMode);
        if (sortToggleLabel) {
          sortToggleLabel.setAttribute('data-i18n', i18nKey);
          sortToggleLabel.textContent = label;
        }
        for (var i = 0; i < sortOptionBtns.length; i++) {
          var btn = sortOptionBtns[i];
          var val = btn.getAttribute('data-sort-value');
          var isSelected = val === sortMode;
          btn.setAttribute('aria-checked', isSelected ? 'true' : 'false');
          btn.className = 'flex items-center gap-2 w-full text-left px-2.5 py-2 min-h-[40px] sm:min-h-[34px] rounded-md text-xs transition-colors cursor-pointer whitespace-nowrap ' + (
            isSelected
              ? 'bg-amber-500/15 text-amber-300 font-semibold'
              : 'text-[#d1d5db] hover:bg-white/5 hover:text-white'
          );
        }
        if (sortLiveStatus) {
          var prefix = (getUiStrings().sortPrefix || '정렬:').replace(/[:：\\s]+$/, '');
          sortLiveStatus.textContent = prefix + ' ' + label;
        }
      }

      function isMenuOpen() {
        if (!sortMenuEl) return false;
        if (supportsPopover && typeof sortMenuEl.matches === 'function') {
          try {
            return sortMenuEl.matches(':popover-open');
          } catch (e) {}
        }
        return sortMenuEl.getAttribute('data-fallback-open') === 'true';
      }

      function setExpandedState(open) {
        isSortMenuOpen = Boolean(open);
        sortToggleBtn.setAttribute('aria-expanded', isSortMenuOpen ? 'true' : 'false');
      }

      function focusOption(btn) {
        if (!btn || typeof btn.focus !== 'function') return;
        try {
          btn.focus({ preventScroll: true });
        } catch (e) {
          btn.focus();
        }
      }

      function focusSelectedOrFirstOption() {
        if (sortOptionBtns.length === 0) return;
        var target = null;
        for (var i = 0; i < sortOptionBtns.length; i++) {
          if (sortOptionBtns[i].getAttribute('data-sort-value') === currentSort) {
            target = sortOptionBtns[i];
            break;
          }
        }
        focusOption(target || sortOptionBtns[0]);
      }

      function positionMenuFallback() {
        if (supportsAnchorPos || !sortMenuEl || typeof sortToggleBtn.getBoundingClientRect !== 'function') return;
        try {
          var triggerRect = sortToggleBtn.getBoundingClientRect();
          var menuRect = typeof sortMenuEl.getBoundingClientRect === 'function'
            ? sortMenuEl.getBoundingClientRect()
            : { width: 184, height: 196 };
          var menuW = menuRect.width || 184;
          var menuH = menuRect.height || 196;
          var vw = window.innerWidth || 1024;
          var vh = window.innerHeight || 768;
          var left = triggerRect.right - menuW;
          if (left > vw - menuW - 16) left = vw - menuW - 16;
          if (left < 16) left = 16;
          var top = triggerRect.bottom + 6;
          if (top + menuH > vh - 16 && triggerRect.top - 6 - menuH >= 16) {
            top = triggerRect.top - 6 - menuH;
          }
          sortMenuEl.style.left = Math.round(left) + 'px';
          sortMenuEl.style.top = Math.round(top) + 'px';
        } catch (e) {}
      }

      function openMenu(enterMenu) {
        if (!sortMenuEl) return;
        enterOnOpen = Boolean(enterMenu);
        if (supportsPopover) {
          if (!isMenuOpen()) {
            try {
              sortMenuEl.showPopover();
            } catch (e) {}
          } else if (enterOnOpen) {
            enterOnOpen = false;
            focusSelectedOrFirstOption();
          }
        } else {
          sortMenuEl.setAttribute('data-fallback-open', 'true');
          setExpandedState(true);
          positionMenuFallback();
          if (enterOnOpen) {
            enterOnOpen = false;
            focusSelectedOrFirstOption();
          }
        }
      }

      function closeMenu(restoreFocus) {
        if (!sortMenuEl) return;
        enterOnOpen = false;
        if (supportsPopover) {
          if (isMenuOpen()) {
            try {
              sortMenuEl.hidePopover();
            } catch (e) {}
          }
          setExpandedState(false);
        } else {
          sortMenuEl.removeAttribute('data-fallback-open');
          setExpandedState(false);
        }
        if (restoreFocus) {
          focusOption(sortToggleBtn);
        }
      }

      function selectSort(nextSort, restoreFocus) {
        if (!nextSort || VALID_SORTS.indexOf(nextSort) === -1) return;
        var changed = nextSort !== currentSort;
        currentSort = nextSort;
        applySortUi(currentSort);
        closeMenu(restoreFocus);

        if (METRIC_SORT_SET[currentSort] && typeof window.__ensureFeedMetricsLoaded__ === 'function') {
          window.__ensureFeedMetricsLoaded__();
        }
        if (!changed) return;

        if (currentSort === 'latest' && !hasClientRendered) {
          syncSortUrl(currentPage, 'latest');
          return;
        }
        currentPage = 1;
        syncSortUrl(currentPage, currentSort);
        renderSortedFeed(false);
      }

      if (menuGroupEl && !supportsFocusGroup) {
        menuGroupEl.setAttribute('role', 'menu');
      }

      sortToggleBtn.addEventListener('pointerdown', function () {
        lastOpenWasPointer = true;
      });

      if (supportsPopover && sortMenuEl) {
        sortMenuEl.addEventListener('toggle', function (e) {
          var isOpen = e && e.newState ? e.newState === 'open' : isMenuOpen();
          setExpandedState(isOpen);
          if (isOpen) {
            positionMenuFallback();
            if (enterOnOpen) {
              enterOnOpen = false;
              focusSelectedOrFirstOption();
            }
          } else {
            enterOnOpen = false;
          }
        });
      }

      if (!supportsInvoker || !supportsPopover) {
        sortToggleBtn.addEventListener('click', function (e) {
          e.preventDefault();
          var fromPointer = lastOpenWasPointer;
          lastOpenWasPointer = false;
          if (isMenuOpen()) {
            closeMenu(false);
          } else {
            openMenu(!fromPointer);
          }
        });
      }

      sortToggleBtn.addEventListener('keydown', function (e) {
        var key = e.key;
        if (key === 'Enter' || key === ' ' || key === 'Spacebar') {
          lastOpenWasPointer = false;
          enterOnOpen = !isMenuOpen();
        } else if (key === 'ArrowDown') {
          e.preventDefault();
          lastOpenWasPointer = false;
          if (isMenuOpen()) {
            focusSelectedOrFirstOption();
          } else if (supportsPopover && supportsInvoker) {
            enterOnOpen = true;
            sortToggleBtn.click();
          } else {
            openMenu(true);
          }
        }
      });

      document.addEventListener('click', function (e) {
        var rawTarget = e.target && e.target.nodeType === 3 ? e.target.parentElement : e.target;
        if (!rawTarget || typeof rawTarget.closest !== 'function') return;

        var optBtn = rawTarget.closest('[data-action="select-sort"]');
        if (optBtn) {
          var nextSort = optBtn.getAttribute('data-sort-value');
          var restoreFocus = !(e.detail && e.detail > 0);
          selectSort(nextSort, restoreFocus);
          return;
        }

        if (currentSort !== 'latest' && paginationNav) {
          var pageLink = rawTarget.closest('#pagination-nav a[data-page-target]');
          if (pageLink && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
            var targetPage = parseInt(pageLink.getAttribute('data-page-target') || '1', 10);
            if (!isNaN(targetPage) && targetPage >= 1) {
              e.preventDefault();
              currentPage = targetPage;
              syncSortUrl(currentPage, currentSort);
              renderSortedFeed(false);
              if (feedHeadingEl && typeof feedHeadingEl.scrollIntoView === 'function') {
                var reduceMotion = Boolean(
                  window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
                );
                feedHeadingEl.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
              }
            }
            return;
          }
        }

        if (!supportsPopover && isMenuOpen() && !rawTarget.closest('#sort-control-wrapper')) {
          closeMenu(false);
        }
      });

      document.addEventListener('focusin', function (e) {
        if (!isMenuOpen()) return;
        var target = e.target;
        if (target && typeof target.closest === 'function' && target.closest('#sort-control-wrapper')) {
          return;
        }
        closeMenu(false);
      });

      document.addEventListener('keydown', function (e) {
        var key = e.key;
        var target = e.target;
        var tag = target && target.tagName ? String(target.tagName).toLowerCase() : '';
        var isTyping = tag === 'input' || tag === 'textarea' || tag === 'select' || Boolean(target && target.isContentEditable);

        if (!isTyping && (key === '/' || ((e.metaKey || e.ctrlKey) && String(key).toLowerCase() === 'k'))) {
          if (isMenuOpen()) closeMenu(false);
          return;
        }

        if (!isMenuOpen()) return;

        if (key === 'Escape') {
          e.preventDefault();
          closeMenu(true);
          return;
        }
        if (key === 'Tab') {
          closeMenu(false);
          return;
        }

        var inMenu = Boolean(target && typeof target.closest === 'function' && target.closest('#sort-dropdown-menu'));
        if (!inMenu && key !== 'ArrowDown') return;

        if (sortOptionBtns.length > 0 && (key === 'Home' || key === 'End' || (!supportsFocusGroup && (key === 'ArrowDown' || key === 'ArrowUp')))) {
          e.preventDefault();
          var curIdx = sortOptionBtns.indexOf(document.activeElement);
          var nextIdx = 0;
          if (key === 'Home') {
            nextIdx = 0;
          } else if (key === 'End') {
            nextIdx = sortOptionBtns.length - 1;
          } else if (key === 'ArrowDown') {
            nextIdx = curIdx < 0 ? 0 : (curIdx + 1) % sortOptionBtns.length;
          } else {
            nextIdx = curIdx < 0 ? sortOptionBtns.length - 1 : (curIdx - 1 + sortOptionBtns.length) % sortOptionBtns.length;
          }
          focusOption(sortOptionBtns[nextIdx]);
        }
      });

      if (typeof window.addEventListener === 'function') {
        window.addEventListener('resize', function () {
          if (isMenuOpen()) positionMenuFallback();
        }, { passive: true });
      }

      window.__refreshFeedSort__ = function (changedFields) {
        if (currentSort === 'latest') return;
        if (Array.isArray(changedFields) && changedFields.indexOf(currentSort) === -1) return;
        if (catalogCache) {
          renderFromCatalog(catalogCache, false);
        } else if (lastRenderUsedDomFallback) {
          sortDomCardsFallback(currentSort);
        }
      };

      // 초기 URL ?sort= 진입 처리 (기본값 latest일 때는 정적 SSR 카드·페이징을 전혀 건드리지 않음)
      try {
        var initParams = new URLSearchParams((window.location && window.location.search) || '');
        var initSort = initParams.get('sort');
        if (initSort && VALID_SORTS.indexOf(initSort) !== -1 && initSort !== 'latest') {
          currentSort = initSort;
          applySortUi(currentSort);
          if (METRIC_SORT_SET[currentSort] && typeof window.__ensureFeedMetricsLoaded__ === 'function') {
            window.__ensureFeedMetricsLoaded__();
          }
          renderSortedFeed(true);
        }
      } catch (e) {}
    })();
  `.trim();
}
