/* 재난에서 살아남기 피드/카테고리 아카이브 런타임 번들 */
window.__THEME_CONFIG__ = {"dark":{"label":"기본 다크 모드 [다크]","icon":"◐","bodyBg":"bg-black","bodyText":"text-white"},"light":{"label":"재생지 모드 [라이트]","icon":"☼","bodyBg":"bg-[#f4f3ee]","bodyText":"text-black"}};

    function applyTheme(isDark) {
      const html = document.documentElement;
      const cfg = window.__THEME_CONFIG__[isDark ? 'dark' : 'light'];
      const other = window.__THEME_CONFIG__[isDark ? 'light' : 'dark'];
      
      if (isDark) {
        html.classList.add('dark');
      } else {
        html.classList.remove('dark');
      }

      document.body.classList.remove(other.bodyBg, other.bodyText);
      document.body.classList.add(cfg.bodyBg, cfg.bodyText);

      const isKo = (document.documentElement.getAttribute('lang') || 'ko') === 'ko';
      const label = document.getElementById('mode-label');
      const icon = document.getElementById('mode-icon');
      if (label) label.innerText = isKo ? cfg.label : (isDark ? 'DARK MODE' : 'LIGHT MODE');
      if (icon) icon.innerText = cfg.icon;
    }

    function toggleTheme() {
      const isDark = !document.documentElement.classList.contains('dark');
      applyTheme(isDark);
      const lang = document.documentElement.getAttribute('lang') || 'ko';
      const uiMap = window.__UI_STRINGS__ || {};
      const ui = uiMap[lang] || {};
      const fallbackMsg = lang === 'ko'
        ? (isDark ? '기본 다크 모드로 전환되었습니다.' : '고대비 라이트 모드로 전환되었습니다.')
        : (isDark ? 'Switched to Dark Mode.' : 'Switched to Light Mode.');
      if (typeof showToast === 'function') showToast(ui.toastThemeSwitched || fallbackMsg);
    }
(function () {
      var root = document.documentElement;
      function syncNetwork() {
        root.setAttribute('data-network', navigator.onLine ? 'online' : 'offline');
      }
      syncNetwork();
      window.addEventListener('online', syncNetwork);
      window.addEventListener('offline', syncNetwork);

      if (!('serviceWorker' in navigator)) {
        root.setAttribute('data-offline-ready', 'unsupported');
        return;
      }
      var hadController = Boolean(navigator.serviceWorker.controller);
      var refreshing = false;
      navigator.serviceWorker.addEventListener('controllerchange', function () {
        if (hadController && !refreshing) {
          refreshing = true;
          window.location.reload();
        }
      });
      window.addEventListener('load', function () {
        navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' })
          .then(function (reg) {
            try { reg.update(); } catch (e) {}
            return navigator.serviceWorker.ready;
          })
          .then(function () { root.setAttribute('data-offline-ready', 'true'); })
          .catch(function () { root.setAttribute('data-offline-ready', 'false'); });
      });
    })();
(function () {
    

    var CONJOINING_TO_COMPAT = {
      0x1100: 'ㄱ', 0x1101: 'ㄲ', 0x1102: 'ㄴ', 0x1103: 'ㄷ', 0x1104: 'ㄸ',
      0x1105: 'ㄹ', 0x1106: 'ㅁ', 0x1107: 'ㅂ', 0x1108: 'ㅃ', 0x1109: 'ㅅ',
      0x110a: 'ㅆ', 0x110b: 'ㅇ', 0x110c: 'ㅈ', 0x110d: 'ㅉ', 0x110e: 'ㅊ',
      0x110f: 'ㅋ', 0x1110: 'ㅌ', 0x1111: 'ㅍ', 0x1112: 'ㅎ'
    };

    function normalizeHangulQueryClient(query) {
      if (!query) return '';
      var nfc = query.normalize ? query.normalize('NFC') : query;
      var res = '';
      for (var i = 0; i < nfc.length; i++) {
        var code = nfc.charCodeAt(i);
        if (code >= 0x1100 && code <= 0x1112 && CONJOINING_TO_COMPAT[code]) {
          res += CONJOINING_TO_COMPAT[code];
        } else {
          res += nfc[i];
        }
      }
      return res;
    }

    function isPureChosungClient(query) {
      var norm = normalizeHangulQueryClient(query).trim();
      return norm.length > 0 && /^[ㄱ-ㅎ\s]+$/.test(norm);
    }

    function escapeHtmlClient(str) {
      if (!str) return '';
      return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }

    function highlightTextClient(text, rawIndices) {
      if (!text) return '';
      if (!rawIndices || rawIndices.length === 0) return escapeHtmlClient(text);

      var sorted = rawIndices.slice().sort(function (a, b) { return a[0] - b[0]; });
      var merged = [sorted[0].slice()];

      for (var i = 1; i < sorted.length; i++) {
        var prev = merged[merged.length - 1];
        var cur = sorted[i];
        if (cur[0] <= prev[1] + 1) {
          prev[1] = Math.max(prev[1], cur[1]);
        } else {
          merged.push(cur.slice());
        }
      }

      var res = '';
      var lastIdx = 0;
      for (var j = 0; j < merged.length; j++) {
        var start = merged[j][0];
        var end = merged[j][1];
        if (start > lastIdx) {
          res += escapeHtmlClient(text.slice(lastIdx, start));
        }
        res += '<mark class="bg-[#fde68a]/20 text-[#fde68a] font-bold px-0.5 border-b border-[#fde68a]/60">' +
          escapeHtmlClient(text.slice(start, end + 1)) +
          '</mark>';
        lastIdx = end + 1;
      }
      if (lastIdx < text.length) {
        res += escapeHtmlClient(text.slice(lastIdx));
      }
      return res;
    }

    function extractSnippetClient(text, indices, radius) {
      if (!text) return '';
      radius = radius || 35;
      if (!indices || indices.length === 0) {
        return text.length > radius * 2 ? (escapeHtmlClient(text.slice(0, radius * 2)) + '...') : escapeHtmlClient(text);
      }

      var matchStart = indices[0][0];
      var matchEnd = indices[0][1];
      var sliceStart = Math.max(0, matchStart - radius);
      var sliceEnd = Math.min(text.length, matchEnd + radius);

      var adjustedIndices = [];
      for (var i = 0; i < indices.length; i++) {
        var s = indices[i][0];
        var e = indices[i][1];
        if (s >= sliceStart && e <= sliceEnd) {
          adjustedIndices.push([s - sliceStart, e - sliceStart]);
        }
      }

      var snippetRaw = text.slice(sliceStart, sliceEnd);
      var highlighted = highlightTextClient(snippetRaw, adjustedIndices);
      var prefix = sliceStart > 0 ? '...' : '';
      var suffix = sliceEnd < text.length ? '...' : '';

      return prefix + highlighted + suffix;
    }

    var searchModal = document.getElementById('search-modal');
    var searchInput = document.getElementById('search-modal-input');
    var searchClearBtn = document.getElementById('search-clear-btn');
    var resultsList = document.getElementById('search-results-list');
    var promptBox = document.getElementById('search-modal-prompt');
    var emptyBox = document.getElementById('search-modal-empty');
    var counterBadge = document.getElementById('search-counter-badge');
    var countNum = document.getElementById('search-count-num');
    var categoryFilterBox = document.getElementById('search-category-filter');
    var activeCatBadge = document.getElementById('search-active-cat-badge');

    var CATEGORY_KEYS = ["ALL","FOOD","SHELTER","TOOLS","MATERIALS","MEDICINE"];
    var activeSearchCategory = 'ALL';
    var selectedIndex = -1;
    var currentResults = [];
    var searchDebounceTimer = null;
    var previousActiveElement = null;

    // 다차원 싱글톤 Fuse 인스턴스 캐시 맵 (lang + '_' + mode)
    var fuseCache = {};

    function getOrCreateFuse(docs, isChosung, lang) {
      if (!Array.isArray(docs) || docs.length === 0) return null;
      var cacheKey = (lang || 'ko') + '_' + (isChosung ? 'cho' : 'norm');
      if (fuseCache[cacheKey]) {
        return fuseCache[cacheKey];
      }
      var FuseConstructor = window.Fuse;
      if (typeof FuseConstructor !== 'function') return null;

      var options;
      if (isChosung) {
        options = {
          includeMatches: true,
          includeScore: true,
          threshold: 0.25,
          ignoreLocation: true,
          minMatchCharLength: 1,
          keys: [
            { name: 'titleChosung', weight: 0.50 },
            { name: 'summaryChosung', weight: 0.30 },
            { name: 'materialsChosung', weight: 0.20 }
          ]
        };
      } else {
        options = {
          includeMatches: true,
          includeScore: true,
          threshold: 0.35,
          ignoreLocation: true,
          minMatchCharLength: 1,
          keys: [
            { name: 'title', weight: 0.35 },
            { name: 'titleChosung', weight: 0.15 },
            { name: 'summary', weight: 0.17 },
            { name: 'materials', weight: 0.15 },
            { name: 'steps', weight: 0.08 },
            { name: 'deepDives', weight: 0.05 },
            { name: 'categoryName', weight: 0.05 }
          ]
        };
      }
      try {
        var instance = new FuseConstructor(docs, options);
        fuseCache[cacheKey] = instance;
        return instance;
      } catch (err) {
        return null;
      }
    }

    function getActiveDocs() {
      var lang = document.documentElement.lang || 'ko';
      var all = window.__SEARCH_DOCS__ || {};
      return all[lang] || all['ko'] || [];
    }

    function countDocsByCategory(docList) {
      var counts = {};
      for (var i = 0; i < CATEGORY_KEYS.length; i++) {
        counts[CATEGORY_KEYS[i]] = 0;
      }
      counts.ALL = docList.length;
      for (var j = 0; j < docList.length; j++) {
        var cat = docList[j].category;
        if (counts[cat] !== undefined) {
          counts[cat]++;
        }
      }
      return counts;
    }

    function updateCategoryFilterUI(counts) {
      if (categoryFilterBox) {
        var buttons = categoryFilterBox.querySelectorAll('[data-search-category]');
        buttons.forEach(function (btn) {
          var cat = btn.getAttribute('data-search-category');
          var isActive = cat === activeSearchCategory;
          btn.setAttribute('aria-selected', isActive ? 'true' : 'false');

          if (isActive) {
            btn.classList.add('bg-white', 'text-black', 'font-bold', 'border-white');
            btn.classList.remove('bg-[#171717]', 'text-neutral-400', 'hover:text-white', 'border-neutral-800', 'hover:border-neutral-600');
          } else {
            btn.classList.remove('bg-white', 'text-black', 'font-bold', 'border-white');
            btn.classList.add('bg-[#171717]', 'text-neutral-400', 'hover:text-white', 'border-neutral-800', 'hover:border-neutral-600');
          }

          var countEl = btn.querySelector('[data-search-cat-count]');
          if (countEl) {
            countEl.className = 'text-[10px] ' + (isActive ? 'text-neutral-700 font-bold' : 'text-neutral-500');
            if (counts && counts[cat] !== undefined) {
              countEl.textContent = String(counts[cat]);
            }
          }
        });
      }

      if (activeCatBadge) {
        if (activeSearchCategory === 'ALL') {
          activeCatBadge.classList.add('hidden');
          activeCatBadge.textContent = '';
        } else {
          var lang = document.documentElement.lang || 'ko';
          var ui = (window.__UI_STRINGS__ && (window.__UI_STRINGS__[lang] || window.__UI_STRINGS__['ko'])) || {};
          var label = ui['cat_' + activeSearchCategory] || ('[' + activeSearchCategory + ']');
          activeCatBadge.textContent = label;
          activeCatBadge.classList.remove('hidden');
        }
      }
    }

    function setSearchCategory(catKey, keepFocusOnTab) {
      if (CATEGORY_KEYS.indexOf(catKey) === -1) {
        catKey = 'ALL';
      }
      activeSearchCategory = catKey;

      var activeBtn = null;
      if (categoryFilterBox) {
        activeBtn = categoryFilterBox.querySelector('[data-search-category="' + catKey + '"]');
        if (activeBtn && typeof activeBtn.scrollIntoView === 'function') {
          try { activeBtn.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (e) {}
        }
      }

      executeSearch(searchInput ? searchInput.value : '');
      if (keepFocusOnTab && activeBtn && typeof activeBtn.focus === 'function') {
        activeBtn.focus();
      } else if (searchInput) {
        searchInput.focus();
      }
    }

    function cycleSearchCategory(dir, keepFocusOnTab) {
      var idx = CATEGORY_KEYS.indexOf(activeSearchCategory);
      if (idx === -1) idx = 0;
      var nextIdx = (idx + dir + CATEGORY_KEYS.length) % CATEGORY_KEYS.length;
      setSearchCategory(CATEGORY_KEYS[nextIdx], keepFocusOnTab);
    }

    function openSearchModal() {
      if (!searchModal) return;
      previousActiveElement = document.activeElement;
      searchModal.classList.remove('hidden');
      document.body.style.overflow = 'hidden';

      // 언어별 placeholder 및 카테고리 카운트 동기화
      var lang = document.documentElement.lang || 'ko';
      var ui = (window.__UI_STRINGS__ && window.__UI_STRINGS__[lang]) || (window.__UI_STRINGS__ && window.__UI_STRINGS__['ko']) || {};
      if (searchInput) {
        searchInput.setAttribute('aria-expanded', 'true');
        if (ui.searchPlaceholder) {
          searchInput.placeholder = ui.searchPlaceholder;
        }
      }

      executeSearch(searchInput ? searchInput.value : '');

      setTimeout(function () {
        if (searchInput) {
          searchInput.focus();
          searchInput.select();
        }
      }, 50);
    }

    function closeSearchModal() {
      if (!searchModal) return;
      searchModal.classList.add('hidden');
      document.body.style.overflow = '';
      selectedIndex = -1;
      if (searchInput) {
        searchInput.setAttribute('aria-expanded', 'false');
        if (typeof searchInput.removeAttribute === 'function') {
          searchInput.removeAttribute('aria-activedescendant');
        }
      }
      if (searchDebounceTimer) {
        clearTimeout(searchDebounceTimer);
        searchDebounceTimer = null;
      }
      if (previousActiveElement && typeof previousActiveElement.focus === 'function') {
        try { previousActiveElement.focus(); } catch (e) {}
      }
    }

    function renderResults(results) {
      currentResults = results;
      selectedIndex = -1;
      if (searchInput && typeof searchInput.removeAttribute === 'function') {
        searchInput.removeAttribute('aria-activedescendant');
      }
      if (!resultsList) return;

      resultsList.innerHTML = '';

      if (results.length === 0) {
        if (emptyBox) emptyBox.classList.remove('hidden');
        if (promptBox) promptBox.classList.add('hidden');
        if (counterBadge) counterBadge.classList.add('hidden');
        return;
      }

      if (emptyBox) emptyBox.classList.add('hidden');
      if (promptBox) promptBox.classList.add('hidden');
      if (counterBadge) counterBadge.classList.remove('hidden');
      if (countNum) countNum.textContent = results.length;

      var fragment = document.createDocumentFragment();

      results.forEach(function (item, idx) {
        var card = document.createElement('a');
        card.id = 'search-result-item-' + idx;
        card.href = item.url;
        card.setAttribute('role', 'option');
        card.setAttribute('aria-selected', 'false');
        card.setAttribute('data-search-idx', idx);
        card.className = 'group block p-3 bg-[#121212] hover:bg-[#1a1a1a] border border-neutral-800 hover:border-neutral-600 transition-colors focus:outline-none focus:bg-[#1a1a1a]';

        card.innerHTML =
          '<div class="flex items-center justify-between text-[10px] text-neutral-400 font-mono mb-1">' +
            '<span class="font-bold uppercase tracking-wider text-neutral-400 group-hover:text-amber-400 transition-colors">' +
              escapeHtmlClient(item.categoryName) +
            '</span>' +
            '<span class="text-[9px] text-neutral-400 group-hover:text-neutral-200 font-mono">↵</span>' +
          '</div>' +
          '<div class="text-xs sm:text-sm font-bold text-white leading-snug group-hover:text-neutral-100">' +
            item.titleHighlighted +
          '</div>' +
          (item.snippet ? '<div class="text-[11px] text-neutral-400 mt-1 line-clamp-2 leading-relaxed">' + item.snippet + '</div>' : '');

        fragment.appendChild(card);
      });

      resultsList.appendChild(fragment);
    }

    function mapFuseHitToResult(hit, isChosung, trimmed) {
      var doc = hit.item;
      var matches = hit.matches || [];

      var titleHighlighted = '';
      var titleMatch = matches.find(function (m) {
        return m.key === 'title' || (isChosung && m.key === 'titleChosung');
      });

      if (titleMatch && titleMatch.indices && titleMatch.indices.length > 0) {
        titleHighlighted = highlightTextClient(doc.title, titleMatch.indices);
      } else {
        // 원본 텍스트 매칭 인덱스 기반 개별 이스케이프로 HTML 엔티티 파괴 방지
        var lowerTitle = doc.title.toLowerCase();
        var lowerTrimmed = trimmed.toLowerCase();
        var fallbackIndices = [];
        var pos = 0;
        while ((pos = lowerTitle.indexOf(lowerTrimmed, pos)) !== -1) {
          fallbackIndices.push([pos, pos + trimmed.length - 1]);
          pos += trimmed.length;
        }
        if (fallbackIndices.length > 0) {
          titleHighlighted = highlightTextClient(doc.title, fallbackIndices);
        } else {
          titleHighlighted = escapeHtmlClient(doc.title);
        }
      }

      var snippet = '';
      var summaryMatch = matches.find(function (m) {
        return m.key === 'summary' || (isChosung && m.key === 'summaryChosung');
      });
      var materialsMatch = matches.find(function (m) {
        return m.key === 'materials' || (isChosung && m.key === 'materialsChosung');
      });
      var stepsMatch = matches.find(function (m) { return m.key === 'steps'; });
      var deepDivesMatch = matches.find(function (m) { return m.key === 'deepDives'; });

      if (summaryMatch && summaryMatch.indices && summaryMatch.indices.length > 0) {
        snippet = extractSnippetClient(doc.summary, summaryMatch.indices);
      } else if (materialsMatch && materialsMatch.indices && materialsMatch.indices.length > 0) {
        snippet = '[#] ' + extractSnippetClient(doc.materials, materialsMatch.indices);
      } else if (stepsMatch && stepsMatch.indices && stepsMatch.indices.length > 0) {
        snippet = '[STEP] ' + extractSnippetClient(doc.steps, stepsMatch.indices);
      } else if (deepDivesMatch && deepDivesMatch.indices && deepDivesMatch.indices.length > 0) {
        snippet = '[NOTE] ' + extractSnippetClient(doc.deepDives, deepDivesMatch.indices);
      } else {
        snippet = doc.summary.length > 80 ? (escapeHtmlClient(doc.summary.slice(0, 80)) + '...') : escapeHtmlClient(doc.summary);
      }

      return {
        id: doc.id,
        url: doc.url,
        category: doc.category,
        categoryName: doc.categoryName,
        title: doc.title,
        titleHighlighted: titleHighlighted,
        snippet: snippet,
        score: hit.score || 1.0
      };
    }

    function executeSearch(query) {
      var trimmed = (query || '').trim();
      var docs = getActiveDocs();

      if (!trimmed) {
        if (searchClearBtn) searchClearBtn.classList.add('hidden');
        updateCategoryFilterUI(countDocsByCategory(docs));

        if (activeSearchCategory === 'ALL') {
          if (resultsList) resultsList.innerHTML = '';
          if (promptBox) promptBox.classList.remove('hidden');
          if (emptyBox) emptyBox.classList.add('hidden');
          if (counterBadge) counterBadge.classList.add('hidden');
          currentResults = [];
          selectedIndex = -1;
          return;
        }

        var browseItems = [];
        for (var i = 0; i < docs.length; i++) {
          var doc = docs[i];
          if (doc.category === activeSearchCategory) {
            browseItems.push({
              id: doc.id,
              url: doc.url,
              category: doc.category,
              categoryName: doc.categoryName,
              title: doc.title,
              titleHighlighted: escapeHtmlClient(doc.title),
              snippet: doc.summary.length > 80 ? (escapeHtmlClient(doc.summary.slice(0, 80)) + '...') : escapeHtmlClient(doc.summary),
              score: 0
            });
          }
        }
        renderResults(browseItems);
        return;
      }

      if (searchClearBtn) searchClearBtn.classList.remove('hidden');

      var isChosung = isPureChosungClient(trimmed);
      var lang = document.documentElement.lang || 'ko';

      var fuse = getOrCreateFuse(docs, isChosung, lang);
      if (fuse) {
        var allHits = [];
        try {
          allHits = fuse.search(trimmed, { limit: docs.length || 100 });
        } catch (e) {
          allHits = [];
        }

        var matchedDocs = allHits.map(function (h) { return h.item; });
        updateCategoryFilterUI(countDocsByCategory(matchedDocs));

        var filteredHits = activeSearchCategory === 'ALL'
          ? allHits.slice(0, 12)
          : allHits.filter(function (h) { return h.item.category === activeSearchCategory; }).slice(0, 30);

        var mapped = filteredHits.map(function (hit) {
          return mapFuseHitToResult(hit, isChosung, trimmed);
        });

        renderResults(mapped);
      } else {
        // Fallback: Fuse 로드 전 단순 부분 문자열 매칭
        var lowerQuery = trimmed.toLowerCase();
        var allSimpleHits = [];
        docs.forEach(function (doc) {
          var titleMatch = doc.title.toLowerCase().indexOf(lowerQuery) !== -1;
          var chosungMatch = doc.titleChosung && doc.titleChosung.indexOf(trimmed) !== -1;
          var summaryMatch = doc.summary.toLowerCase().indexOf(lowerQuery) !== -1;
          var catMatch = doc.categoryName && doc.categoryName.toLowerCase().indexOf(lowerQuery) !== -1;

          if (titleMatch || chosungMatch || summaryMatch || catMatch) {
            allSimpleHits.push({
              id: doc.id,
              url: doc.url,
              category: doc.category,
              categoryName: doc.categoryName,
              title: doc.title,
              titleHighlighted: escapeHtmlClient(doc.title),
              snippet: doc.summary.length > 80 ? (escapeHtmlClient(doc.summary.slice(0, 80)) + '...') : escapeHtmlClient(doc.summary),
              score: 0.1
            });
          }
        });

        updateCategoryFilterUI(countDocsByCategory(allSimpleHits));

        var scopedSimpleHits = activeSearchCategory === 'ALL'
          ? allSimpleHits.slice(0, 12)
          : allSimpleHits.filter(function (item) { return item.category === activeSearchCategory; }).slice(0, 30);

        renderResults(scopedSimpleHits);
      }
    }

    function updateKeyboardSelection() {
      if (!resultsList) return;
      var cards = resultsList.querySelectorAll('[data-search-idx]');
      cards.forEach(function (card, idx) {
        if (idx === selectedIndex) {
          card.setAttribute('aria-selected', 'true');
          card.classList.add('bg-[#222222]', 'border-neutral-500');
          card.classList.remove('bg-[#121212]', 'border-neutral-800');
          if (searchInput && card.id) {
            searchInput.setAttribute('aria-activedescendant', card.id);
          }
          card.scrollIntoView({ block: 'nearest' });
        } else {
          card.setAttribute('aria-selected', 'false');
          card.classList.remove('bg-[#222222]', 'border-neutral-500');
          card.classList.add('bg-[#121212]', 'border-neutral-800');
        }
      });
    }

    // 1. 입력 이벤트 처리 (Debounced 120ms)
    if (searchInput) {
      searchInput.addEventListener('input', function (e) {
        var val = e.target.value;
        clearTimeout(searchDebounceTimer);
        searchDebounceTimer = setTimeout(function () {
          executeSearch(val);
        }, 120);
      });
    }

    if (searchClearBtn) {
      searchClearBtn.addEventListener('click', function () {
        if (searchInput) {
          searchInput.value = '';
          searchInput.focus();
          executeSearch('');
        }
      });
    }

    // 2. 키보드 단축키 (Cmd+K / Ctrl+K / / / ESC / Tab / 방향키 / Enter)
    document.addEventListener('keydown', function (e) {
      var isK = e.key === 'k' || e.key === 'K';
      var isSlash = e.key === '/';
      var isMod = e.metaKey || e.ctrlKey || e.altKey;

      var activeEl = document.activeElement;
      var isInputActive = activeEl && (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA' || activeEl.isContentEditable);

      if (((e.metaKey || e.ctrlKey) && isK) || (isSlash && !isMod && !isInputActive)) {
        e.preventDefault();
        if (searchModal && !searchModal.classList.contains('hidden')) {
          closeSearchModal();
        } else {
          openSearchModal();
        }
        return;
      }

      if (!searchModal || searchModal.classList.contains('hidden')) return;

      if (e.key === 'Escape') {
        e.preventDefault();
        closeSearchModal();
        return;
      }

      if (e.key === 'Tab') {
        var focusables = Array.from(searchModal.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])')).filter(function (node) {
          return !node.classList.contains('hidden') && node.offsetParent !== null;
        });
        if (focusables.length > 0) {
          e.preventDefault();
          var curPos = focusables.indexOf(document.activeElement);
          var nextPos = e.shiftKey
            ? (curPos <= 0 ? focusables.length - 1 : curPos - 1)
            : (curPos === -1 || curPos === focusables.length - 1 ? 0 : curPos + 1);
          focusables[nextPos].focus();
        }
        return;
      }

      if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && categoryFilterBox && categoryFilterBox.contains(document.activeElement)) {
        e.preventDefault();
        cycleSearchCategory(e.key === 'ArrowRight' ? 1 : -1, true);
        return;
      }

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (currentResults.length > 0) {
          selectedIndex = (selectedIndex + 1) % currentResults.length;
          updateKeyboardSelection();
        }
        return;
      }

      if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (currentResults.length > 0) {
          if (selectedIndex <= 0) {
            selectedIndex = currentResults.length - 1;
          } else {
            selectedIndex--;
          }
          updateKeyboardSelection();
        }
        return;
      }

      if (e.key === 'Enter') {
        // macOS 한글 IME 조합 중에는 엔터키로 인한 페이지 이동 차단
        if (e.isComposing || e.keyCode === 229) {
          return;
        }
        // 탭·버튼·개별 결과 링크에 포커스가 있을 때는 브라우저 기본 Enter 활성화를 유지
        var targetActive = document.activeElement;
        var inModal = targetActive && (typeof searchModal.contains !== 'function' || searchModal.contains(targetActive));
        if (targetActive && inModal && targetActive !== searchInput) {
          return;
        }
        if (searchDebounceTimer) {
          clearTimeout(searchDebounceTimer);
          searchDebounceTimer = null;
          executeSearch(searchInput ? searchInput.value : '');
        }
        if (currentResults.length > 0) {
          e.preventDefault();
          var targetItem = selectedIndex >= 0 ? currentResults[selectedIndex] : currentResults[0];
          if (targetItem && targetItem.url) {
            closeSearchModal();
            window.location.href = targetItem.url;
          }
        }
      }
    });

    // 3. 모달 외부 클릭 시 닫기, 카테고리 칩 클릭 전환 & 트리거 버튼 클릭 시 열기
    document.addEventListener('click', function (e) {
      var openTrigger = e.target.closest('[data-action="open-search"]');
      if (openTrigger) {
        e.preventDefault();
        openSearchModal();
        return;
      }

      var closeTrigger = e.target.closest('[data-action="close-search"]');
      if (closeTrigger) {
        e.preventDefault();
        closeSearchModal();
        return;
      }

      var catTrigger = e.target.closest('[data-action="search-category"]');
      if (catTrigger) {
        e.preventDefault();
        var catKey = catTrigger.getAttribute('data-search-category') || 'ALL';
        setSearchCategory(catKey);
        return;
      }

      if (e.target === searchModal) {
        closeSearchModal();
      }
    });

    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      window.addEventListener('pageshow', function () {
        document.body.style.overflow = '';
        if (searchModal && !searchModal.classList.contains('hidden')) {
          searchModal.classList.add('hidden');
        }
      });
      window.addEventListener('pagehide', function () {
        document.body.style.overflow = '';
      });
    }
    // defer 스크립트(fuse.basic.min.js / search-index.js) 로드 완료 시 모달이 이미 열려 있으면 즉시 재검색
    if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
      document.addEventListener('DOMContentLoaded', function () {
        if (searchModal && !searchModal.classList.contains('hidden')) {
          executeSearch(searchInput ? searchInput.value : '');
        }
      });
    }
  })();
(function() {
      var hideTimer = null;
      var activeAnchor = null;
      var domCache = null;
      var failedThumbs = Object.create(null);
      var thumbErrorBound = false;
      var hoverNoneMq = (typeof window.matchMedia === 'function') ? window.matchMedia('(hover: none)') : null;
      var SAFE_THUMB_RE = /^\/(?:images\/[a-zA-Z0-9._-]+\.webp|svgs\/[a-zA-Z0-9._-]+\.svg)$/i;

      function getDom() {
        if (domCache && domCache.popover) return domCache;
        var popover = document.getElementById('tactical-crosslink-popover');
        if (!popover) return null;
        domCache = {
          popover: popover,
          cardLink: document.getElementById('popover-card-link'),
          catEl: document.getElementById('popover-category'),
          timeEl: document.getElementById('popover-time'),
          rateEl: document.getElementById('popover-rate'),
          hudEl: document.getElementById('popover-hud-code'),
          thumbEl: document.getElementById('popover-thumb'),
          titleEl: document.getElementById('popover-title'),
          sumEl: document.getElementById('popover-summary'),
          matEl: document.getElementById('popover-materials'),
          ctaEl: document.getElementById('popover-cta')
        };
        return domCache;
      }

      function getCurrentLocale() {
        var htmlLang = document.documentElement.getAttribute('lang');
        if (htmlLang && window.__SEARCH_DOCS__ && window.__SEARCH_DOCS__[htmlLang]) {
          return htmlLang;
        }
        return 'ko';
      }

      function getCrosslinkLabels(lang) {
        var uiMap = window.__UI_STRINGS__;
        var ui = (uiMap && (uiMap[lang] || uiMap['ko'])) || {};
        return {
          matPrefix: ui.crosslinkMaterialsPrefix || (lang === 'ko' ? '준비물: ' : 'Materials: '),
          cta: ui.crosslinkCta || (lang === 'ko' ? '교범 보기 ↗' : 'OPEN ↗')
        };
      }

      function extractProtocolNum(href) {
        if (!href) return null;
        var m = String(href).match(/protocol-(\d+)/i);
        if (!m || !m[1]) return null;
        return m[1].padStart(2, '0');
      }

      function findProtocolDoc(num, lang) {
        var docsByLocale = window.__SEARCH_DOCS__;
        if (!docsByLocale) return null;
        var list = docsByLocale[lang] || docsByLocale['ko'] || [];
        if (!Array.isArray(list)) return null;
        var targetId = 'PR-' + num;
        for (var i = 0; i < list.length; i++) {
          if (list[i] && list[i].id === targetId) {
            return list[i];
          }
        }
        return null;
      }

      function positionPopover(popover, anchor) {
        var rect = anchor.getBoundingClientRect();
        var vw = window.innerWidth || document.documentElement.clientWidth;
        var vh = window.innerHeight || document.documentElement.clientHeight;
        var popW = popover.offsetWidth || 340;
        var popH = popover.offsetHeight || 285;
        var margin = 12;

        var left = rect.left + (rect.width / 2) - (popW / 2);
        if (left < margin) left = margin;
        if (left + popW > vw - margin) left = Math.max(margin, vw - popW - margin);

        // 상단 공간이 충분하면 앵커 위에 배치, 부족하면 앵커 바로 아래에 배치하여 앵커 자체를 덮지 않도록 보장
        var spaceAbove = rect.top - margin;
        var spaceBelow = vh - rect.bottom - margin;
        var top;
        if (spaceAbove >= popH + 10 || spaceAbove >= spaceBelow) {
          top = Math.max(margin, rect.top - popH - 10);
        } else {
          top = Math.max(margin, rect.bottom + 10);
        }

        popover.style.left = Math.round(left) + 'px';
        popover.style.top = Math.round(top) + 'px';
      }

      function showPopoverForAnchor(anchor) {
        var dom = getDom();
        if (!dom) return;

        var href = anchor.getAttribute('href') || '';
        var num = extractProtocolNum(href);
        if (!num) return;

        var lang = getCurrentLocale();
        var doc = findProtocolDoc(num, lang);
        if (!doc) return;

        if (hideTimer) {
          clearTimeout(hideTimer);
          hideTimer = null;
        }
        activeAnchor = anchor;

        var labels = getCrosslinkLabels(lang);

        if (dom.cardLink) {
          var targetHref = (doc.url && /^(?:https?:\/\/|\/(?![\/\\]))/.test(doc.url)) ? doc.url : ('/protocol-' + num);
          dom.cardLink.setAttribute('href', targetHref);
        }
        if (dom.catEl) dom.catEl.textContent = doc.categoryName || ('[' + doc.category + ']');
        if (dom.timeEl) dom.timeEl.textContent = doc.timeRequired ? ('⏱ ' + doc.timeRequired) : '';
        if (dom.rateEl) {
          dom.rateEl.textContent = doc.successRate || '';
          dom.rateEl.style.display = doc.successRate ? 'inline-block' : 'none';
        }
        if (dom.hudEl) dom.hudEl.textContent = doc.id || ('PR-' + num);
        if (dom.thumbEl) {
          var fallbackSvg = '/svgs/pr' + num + '-outcome.svg';
          var rawThumb = doc.thumbnailUrl || fallbackSvg;
          var thumbSrc = (SAFE_THUMB_RE.test(rawThumb) && rawThumb.indexOf('..') === -1) ? rawThumb : fallbackSvg;
          if (failedThumbs[thumbSrc]) {
            thumbSrc = fallbackSvg;
          }
          if (!thumbErrorBound) {
            thumbErrorBound = true;
            dom.thumbEl.onerror = function() {
              var cur = this.getAttribute('src');
              if (cur) failedThumbs[cur] = true;
              var fb = this.getAttribute('data-fallback-src');
              if (fb && fb !== cur && !failedThumbs[fb]) {
                this.removeAttribute('data-fallback-src');
                this.setAttribute('src', fb);
              } else {
                this.classList.add('hidden');
              }
            };
          }
          if (failedThumbs[thumbSrc]) {
            dom.thumbEl.removeAttribute('data-fallback-src');
            dom.thumbEl.classList.add('hidden');
          } else {
            if (thumbSrc !== fallbackSvg && !failedThumbs[fallbackSvg]) {
              dom.thumbEl.setAttribute('data-fallback-src', fallbackSvg);
            } else {
              dom.thumbEl.removeAttribute('data-fallback-src');
            }
            if (dom.thumbEl.getAttribute('src') !== thumbSrc) {
              dom.thumbEl.removeAttribute('src');
              dom.thumbEl.setAttribute('src', thumbSrc);
            }
            dom.thumbEl.classList.remove('hidden');
          }
          dom.thumbEl.setAttribute('alt', doc.title || '');
        }
        if (dom.titleEl) dom.titleEl.textContent = doc.title || '';
        if (dom.sumEl) dom.sumEl.textContent = doc.summary || '';
        var matText = doc.materialsSummary || doc.materials || '';
        if (dom.matEl) dom.matEl.textContent = matText ? (labels.matPrefix + matText) : '';
        if (dom.ctaEl) dom.ctaEl.textContent = labels.cta;

        dom.popover.classList.remove('hidden', 'opacity-0', 'pointer-events-none');
        dom.popover.classList.add('opacity-100', 'pointer-events-auto');
        dom.popover.setAttribute('aria-hidden', 'false');

        positionPopover(dom.popover, anchor);
      }

      function scheduleHidePopover() {
        if (hideTimer) clearTimeout(hideTimer);
        hideTimer = setTimeout(function() {
          hidePopoverImmediate();
        }, 130);
      }

      function hidePopoverImmediate() {
        if (hideTimer) {
          clearTimeout(hideTimer);
          hideTimer = null;
        }
        activeAnchor = null;
        var dom = getDom();
        if (!dom) return;
        dom.popover.classList.remove('opacity-100', 'pointer-events-auto');
        dom.popover.classList.add('hidden', 'opacity-0', 'pointer-events-none');
        dom.popover.setAttribute('aria-hidden', 'true');
      }

      document.addEventListener('mouseover', function(e) {
        if (hoverNoneMq && hoverNoneMq.matches) return;
        var target = e.target;
        if (!target || typeof target.closest !== 'function') return;

        var crosslink = target.closest('a[data-proto="crosslink"]');
        if (crosslink) {
          if (crosslink === activeAnchor) {
            if (hideTimer) {
              clearTimeout(hideTimer);
              hideTimer = null;
            }
            return;
          }
          showPopoverForAnchor(crosslink);
          return;
        }

        if (activeAnchor && target.closest('#tactical-crosslink-popover')) {
          if (hideTimer) {
            clearTimeout(hideTimer);
            hideTimer = null;
          }
        }
      });

      document.addEventListener('mouseout', function(e) {
        if (!activeAnchor) return;
        var target = e.target;
        if (!target || typeof target.closest !== 'function') return;

        var crosslink = target.closest('a[data-proto="crosslink"]');
        var insidePopover = target.closest('#tactical-crosslink-popover');
        if (crosslink || insidePopover) {
          var related = e.relatedTarget;
          if (related && typeof related.closest === 'function') {
            if (related.closest('#tactical-crosslink-popover') || related.closest('a[data-proto="crosslink"]') === activeAnchor) {
              return;
            }
          }
          scheduleHidePopover();
        }
      });

      document.addEventListener('focusin', function(e) {
        var target = e.target;
        if (!target || typeof target.closest !== 'function') return;
        var crosslink = target.closest('a[data-proto="crosslink"]');
        if (crosslink) {
          showPopoverForAnchor(crosslink);
        }
      });

      document.addEventListener('focusout', function(e) {
        if (!activeAnchor) return;
        var target = e.target;
        if (!target || typeof target.closest !== 'function') return;
        if (target.closest('a[data-proto="crosslink"]') || target.closest('#tactical-crosslink-popover')) {
          var related = e.relatedTarget;
          if (related && typeof related.closest === 'function') {
            if (related.closest('#tactical-crosslink-popover') || related.closest('a[data-proto="crosslink"]') === activeAnchor) {
              return;
            }
          }
          scheduleHidePopover();
        }
      });

      window.addEventListener('scroll', function() {
        if (activeAnchor) hidePopoverImmediate();
      }, { passive: true });

      window.addEventListener('pagehide', function() {
        if (activeAnchor) hidePopoverImmediate();
      });

      document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && activeAnchor) {
          hidePopoverImmediate();
        }
      });
    })();
(function () {
      if (typeof window === 'undefined') return;

      var config = {"apiKey":"AIzaSyBcRHzAgxRGSoZ_8yxgNRnKrJwUzgHjmxs","authDomain":"zozero94-462fc.firebaseapp.com","databaseURL":"https://zozero94-462fc-default-rtdb.firebaseio.com","projectId":"zozero94-462fc","storageBucket":"zozero94-462fc.firebasestorage.app","messagingSenderId":"813038880669","appId":"1:813038880669:web:c62941cc79cae32be7d174","measurementId":"G-FJLCKRXCT1","disabled":false};
      var VALID_PID_RE = /^PR-[0-9]{2,4}$/;
      var rawPid = window.__PROTOCOL_ID__;
      var pid = (typeof rawPid === 'string' && VALID_PID_RE.test(rawPid)) ? rawPid : null;

      // ─── 0. Safe Storage & Metric Sanitization Helpers ───
      var safeStorage = {
        getItem: function (k) {
          try { return localStorage.getItem(k); } catch (e) { return null; }
        },
        setItem: function (k, v) {
          try { localStorage.setItem(k, v); return true; } catch (e) { return false; }
        },
        removeItem: function (k) {
          try { localStorage.removeItem(k); return true; } catch (e) { return false; }
        }
      };

      function sanitizeMetric(numVal) {
        var n = Number(numVal);
        return (isFinite(n) && n > 0) ? Math.floor(n) : 0;
      }

      function formatNumber(num) {
        return sanitizeMetric(num).toLocaleString('en-US');
      }

      function isDevOrPreviewHost() {
        try {
          var host = (window.location && window.location.hostname) ? String(window.location.hostname).toLowerCase() : '';
          if (!host || host === 'localhost' || host === '127.0.0.1' || host === '::1' || host === '[::1]') return true;
          if (host.slice(-12) === '.workers.dev' || host.slice(-10) === '.pages.dev' || host.slice(-11) === '.vercel.app' || host.slice(-6) === '.local') return true;
          return false;
        } catch (e) {
          return false;
        }
      }

      function isAutomatedBot() {
        try {
          if (typeof navigator === 'undefined') return false;
          if (navigator.webdriver) return true;
          return /bot|crawl|spider|headless|lighthouse|pagespeed/i.test(navigator.userAgent || '');
        } catch (e) {
          return false;
        }
      }

      var FEED_METRICS_CACHE_KEY = 'ps_feed_metrics_v1';
      var FEED_METRICS_TTL_MS = 5 * 60 * 1000;

      function readFeedMetricsCache() {
        var clean = Object.create(null);
        var raw = safeStorage.getItem(FEED_METRICS_CACHE_KEY);
        if (!raw) return clean;
        try {
          var parsed = JSON.parse(raw);
          if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return clean;
          if (parsed._ts !== undefined) {
            var tsNum = sanitizeMetric(parsed._ts);
            if (tsNum > 0) clean._ts = tsNum;
          }
          var keys = Object.keys(parsed);
          for (var i = 0; i < keys.length; i++) {
            var k = keys[i];
            if (!VALID_PID_RE.test(k)) continue;
            var entry = parsed[k];
            if (!entry || typeof entry !== 'object' || Array.isArray(entry)) continue;
            var safeEntry = {};
            if (entry.v !== undefined && entry.v !== null) safeEntry.v = sanitizeMetric(entry.v);
            if (entry.l !== undefined && entry.l !== null) safeEntry.l = sanitizeMetric(entry.l);
            if (entry.c !== undefined && entry.c !== null) safeEntry.c = sanitizeMetric(entry.c);
            clean[k] = safeEntry;
          }
        } catch (e) {}
        return clean;
      }

      function writeFeedMetricsCache(cacheObj) {
        try {
          safeStorage.setItem(FEED_METRICS_CACHE_KEY, JSON.stringify(cacheObj));
        } catch (e) {}
      }

      function patchFeedMetricsCache(protocolId, patch) {
        if (!VALID_PID_RE.test(protocolId) || !patch || typeof patch !== 'object') return;
        var cacheObj = readFeedMetricsCache();
        if (!cacheObj[protocolId] || typeof cacheObj[protocolId] !== 'object' || Array.isArray(cacheObj[protocolId])) {
          cacheObj[protocolId] = {};
        }
        if (patch.v !== undefined) cacheObj[protocolId].v = sanitizeMetric(patch.v);
        if (patch.l !== undefined) cacheObj[protocolId].l = sanitizeMetric(patch.l);
        if (patch.c !== undefined) cacheObj[protocolId].c = sanitizeMetric(patch.c);
        writeFeedMetricsCache(cacheObj);
      }

      // ─── PHASE 1: Zero-Dependency Local Phase (안전 모드·오프라인에서도 100% 동작) ───
      
      var feedDomMap = null;
      function getFeedDomMap() {
        if (feedDomMap) return feedDomMap;
        feedDomMap = Object.create(null);
        var cards = document.querySelectorAll('[data-protocol-card]');
        for (var i = 0; i < cards.length; i++) {
          var card = cards[i];
          var protocolId = card.getAttribute('data-protocol-card');
          if (!protocolId || !VALID_PID_RE.test(protocolId)) continue;
          feedDomMap[protocolId] = {
            card: card,
            views: card.querySelector('[data-feed-views]'),
            likes: card.querySelector('[data-feed-likes]'),
            comments: card.querySelector('[data-feed-comments]')
          };
        }
        return feedDomMap;
      }

      function countValidComments(commentsById) {
        if (!commentsById || typeof commentsById !== 'object' || Array.isArray(commentsById)) return 0;
        var keys = Object.keys(commentsById);
        var validCount = 0;
        for (var i = 0; i < keys.length; i++) {
          var key = keys[i];
          if (safeStorage.getItem('ps_cdel_' + key) === '1') continue;
          var comment = commentsById[key];
          if (!comment || typeof comment !== 'object' || !comment.id || typeof comment.content !== 'string') continue;
          var isReply = Boolean(comment.parentId);
          if (isReply) {
            var parentId = String(comment.parentId);
            var hasOwnParent = parentId !== key && Object.prototype.hasOwnProperty.call(commentsById, parentId);
            if (!hasOwnParent || safeStorage.getItem('ps_cdel_' + parentId) === '1') continue;
            var parentComment = commentsById[parentId];
            if (!parentComment || typeof parentComment !== 'object' || !parentComment.id || typeof parentComment.content !== 'string' || parentComment.parentId) continue;
          }
          validCount++;
        }
        return validCount;
      }

      function applyFeedMetric(protocolId, fieldName, numVal) {
        if (!VALID_PID_RE.test(protocolId)) return;
        var safeNum = sanitizeMetric(numVal);
        var entry = getFeedDomMap()[protocolId];
        if (entry) {
          if (entry[fieldName]) {
            entry[fieldName].textContent = formatNumber(safeNum);
          }
          entry.card.setAttribute('data-' + fieldName, String(safeNum));
          return;
        }
        var el = document.querySelector('[data-feed-' + fieldName + '="' + protocolId + '"]');
        if (el) {
          el.textContent = formatNumber(safeNum);
        }
        var cardEl = document.querySelector('[data-protocol-card="' + protocolId + '"]');
        if (cardEl) {
          cardEl.setAttribute('data-' + fieldName, String(safeNum));
        }
      }

      function refreshFeedSortIfAvailable(changedFields) {
        if (typeof window.__refreshFeedSort__ === 'function') {
          window.__refreshFeedSort__(changedFields);
        }
      }

      function hydrateFeedMetricsFromCache() {
        var cacheObj = readFeedMetricsCache();
        var domMap = getFeedDomMap();
        var pidList = Object.keys(domMap);
        if (pidList.length === 0) {
          var viewEls = document.querySelectorAll('[data-feed-views]');
          for (var j = 0; j < viewEls.length; j++) {
            var fallbackPid = viewEls[j].getAttribute('data-feed-views');
            if (fallbackPid && VALID_PID_RE.test(fallbackPid)) pidList.push(fallbackPid);
          }
        }
        for (var i = 0; i < pidList.length; i++) {
          var protocolId = pidList[i];
          var entry = cacheObj[protocolId];
          if (entry && typeof entry === 'object' && !Array.isArray(entry)) {
            if (entry.v !== undefined) applyFeedMetric(protocolId, 'views', entry.v);
            if (entry.l !== undefined) applyFeedMetric(protocolId, 'likes', entry.l);
            if (entry.c !== undefined) applyFeedMetric(protocolId, 'comments', entry.c);
          }
        }
        refreshFeedSortIfAvailable();
      }
    
      
      
          hydrateFeedMetricsFromCache();
          if (typeof window.addEventListener === 'function') {
            window.addEventListener('pageshow', function (e) {
              if (e && e.persisted) hydrateFeedMetricsFromCache();
            });
          }
        

      // ─── PHASE 2: Background Remote Telemetry Phase (지연 로딩 & 장애 격리) ───
      var isConfigValid = Boolean(
        config &&
        !config.disabled &&
        typeof config.apiKey === 'string' &&
        config.apiKey.trim().length > 0 &&
        !/^(your_|placeholder|changeme|dummy)/i.test(config.apiKey.trim()) &&
        typeof config.databaseURL === 'string' &&
        /^https:\/\//.test(config.databaseURL.trim())
      );
      if (!isConfigValid) return;

      var remoteStarted = false;
      var onlineReconnectBound = false;
      function startRemoteTelemetry() {
        if (!onlineReconnectBound && typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
          onlineReconnectBound = true;
          window.addEventListener('online', function () {
            startRemoteTelemetry();
          });
        }
        if (remoteStarted) return;
        if (typeof navigator !== 'undefined' && navigator.onLine === false) {
          return;
        }
        remoteStarted = true;

        Promise.all([
          import('https://www.gstatic.com/firebasejs/11.4.0/firebase-app.js'),
          import('https://www.gstatic.com/firebasejs/11.4.0/firebase-database.js')
        ]).then(function (modules) {
          var appMod = modules[0];
          var dbMod = modules[1];
          var app = appMod.getApps && appMod.getApps().length > 0 ? appMod.getApps()[0] : appMod.initializeApp(config);
          var db = dbMod.getDatabase(app);
          var ref = dbMod.ref;
          var runTransaction = dbMod.runTransaction;
          var onValue = dbMod.onValue;

          initFeedRemote(db, ref, onValue);

          if (config.measurementId && !isDevOrPreviewHost() && !isAutomatedBot()) {
            var analyticsConsent = safeStorage.getItem('ps_analytics_consent');
            var tzName = (typeof Intl !== 'undefined' && Intl.DateTimeFormat) ? (Intl.DateTimeFormat().resolvedOptions().timeZone || '') : '';
            var isEeaRegion = /^(?:Europe\/|Atlantic\/(?:Reykjavik|Canary|Madeira|Azores|Faroe))/i.test(tzName);
            var canLoadAnalytics = analyticsConsent !== 'denied' && (!isEeaRegion || analyticsConsent === 'granted');
            if (canLoadAnalytics) {
              import('https://www.gstatic.com/firebasejs/11.4.0/firebase-analytics.js')
                .then(function (analyticsMod) {
                  analyticsMod.getAnalytics(app);
                })
                .catch(function () {});
            }
          }
        }).catch(function () {
          // CDN 다운타임, 오프라인 또는 네트워크 실패 시 재연결 허용
          remoteStarted = false;
        });
      }

      var scheduleTelemetry = window.requestIdleCallback || function (cb) { setTimeout(cb, 400); };
      scheduleTelemetry(startRemoteTelemetry);

      
      
      function initFeedRemote(db, ref, onValue) {
        var domMap = getFeedDomMap();
        var activePids = Object.keys(domMap);
        if (activePids.length === 0) {
          var viewEls = document.querySelectorAll('[data-feed-views]');
          var seenMap = Object.create(null);
          for (var i = 0; i < viewEls.length; i++) {
            var pidAttr = viewEls[i].getAttribute('data-feed-views');
            if (!pidAttr || !VALID_PID_RE.test(pidAttr) || seenMap[pidAttr]) continue;
            seenMap[pidAttr] = true;
            activePids.push(pidAttr);
          }
        }
        if (activePids.length === 0) return;

        // TTL(5분) 이내이고 전체 카드 지표가 캐시에 모두 있으면 원격 RTDB 재조회 생략
        var existingCache = readFeedMetricsCache();
        var isCacheFresh = Boolean(existingCache._ts && (Date.now() - existingCache._ts) < FEED_METRICS_TTL_MS);
        if (isCacheFresh) {
          var allCovered = true;
          for (var cIdx = 0; cIdx < activePids.length; cIdx++) {
            var entry = existingCache[activePids[cIdx]];
            if (!entry || entry.v === undefined || entry.l === undefined || entry.c === undefined) {
              allCovered = false;
              break;
            }
          }
          if (allCovered) return;
        }

        onValue(ref(db, 'protocol_stats'), function (snap) {
          try {
            var rawVal = (snap && snap.exists()) ? snap.val() : null;
            var allStats = (rawVal && typeof rawVal === 'object' && !Array.isArray(rawVal)) ? rawVal : {};
            var cacheObj = readFeedMetricsCache();
            for (var idx = 0; idx < activePids.length; idx++) {
              var protocolId = activePids[idx];
              var stats = (Object.prototype.hasOwnProperty.call(allStats, protocolId) && allStats[protocolId] && typeof allStats[protocolId] === 'object' && !Array.isArray(allStats[protocolId]))
                ? allStats[protocolId]
                : null;
              var viewsVal = (stats && stats.views !== undefined) ? sanitizeMetric(stats.views) : 0;
              var likesVal = (stats && stats.likes !== undefined) ? sanitizeMetric(stats.likes) : 0;
              applyFeedMetric(protocolId, 'views', viewsVal);
              applyFeedMetric(protocolId, 'likes', likesVal);
              if (!cacheObj[protocolId] || typeof cacheObj[protocolId] !== 'object' || Array.isArray(cacheObj[protocolId])) {
                cacheObj[protocolId] = {};
              }
              cacheObj[protocolId].v = viewsVal;
              cacheObj[protocolId].l = likesVal;
            }
            cacheObj._ts = Date.now();
            writeFeedMetricsCache(cacheObj);
            refreshFeedSortIfAvailable(['views', 'likes']);
          } catch (e) {}
        }, function () {}, { onlyOnce: true });

        onValue(ref(db, 'protocol_comments'), function (snap) {
          try {
            var rawVal = (snap && snap.exists()) ? snap.val() : null;
            var allComments = (rawVal && typeof rawVal === 'object' && !Array.isArray(rawVal)) ? rawVal : {};
            var cacheObj = readFeedMetricsCache();
            for (var idx = 0; idx < activePids.length; idx++) {
              var protocolId = activePids[idx];
              var commentsMap = Object.prototype.hasOwnProperty.call(allComments, protocolId) ? allComments[protocolId] : null;
              var commentCount = sanitizeMetric(countValidComments(commentsMap));
              applyFeedMetric(protocolId, 'comments', commentCount);
              if (!cacheObj[protocolId] || typeof cacheObj[protocolId] !== 'object' || Array.isArray(cacheObj[protocolId])) {
                cacheObj[protocolId] = {};
              }
              cacheObj[protocolId].c = commentCount;
            }
            cacheObj._ts = Date.now();
            writeFeedMetricsCache(cacheObj);
            refreshFeedSortIfAvailable(['comments']);
          } catch (e) {}
        }, function () {}, { onlyOnce: true });
      }
    
    })();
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

(function() {
  // 카드 영역 어디를 눌러도 상세 페이지로 이동 (내부 <a>, <button> 클릭 및 드래그 선택 존중)
  document.addEventListener('click', function(e) {
    var target = e.target && e.target.nodeType === 3 ? e.target.parentElement : e.target;
    if (!target || typeof target.closest !== 'function') return;
    var card = target.closest('[data-protocol-href]');
    if (!card || target.closest('a') || target.closest('button')) return;
    var sel = (window.getSelection && window.getSelection().toString()) || '';
    if (sel) return;
    var href = card.getAttribute('data-protocol-href');
    if (!href) return;
    if (e.metaKey || e.ctrlKey) {
      window.open(href, '_blank', 'noopener');
    } else {
      window.location.href = href;
    }
  });
})();
