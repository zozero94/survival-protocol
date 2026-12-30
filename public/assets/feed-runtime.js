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
          if (parsed._all === 1) {
            clean._all = 1;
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
      var liveMetricsMap = Object.create(null);

      function fieldToShortKey(fieldName) {
        if (fieldName === 'views') return 'v';
        if (fieldName === 'likes') return 'l';
        if (fieldName === 'comments') return 'c';
        return '';
      }

      function setLiveMetric(protocolId, shortKey, numVal) {
        if (!VALID_PID_RE.test(protocolId) || !shortKey) return;
        if (!liveMetricsMap[protocolId] || typeof liveMetricsMap[protocolId] !== 'object') {
          liveMetricsMap[protocolId] = {};
        }
        liveMetricsMap[protocolId][shortKey] = sanitizeMetric(numVal);
      }

      function getLiveMetric(protocolId, fieldName) {
        if (!VALID_PID_RE.test(protocolId)) return 0;
        var shortKey = fieldToShortKey(fieldName);
        if (!shortKey) return 0;
        var mem = liveMetricsMap[protocolId];
        if (mem && Object.prototype.hasOwnProperty.call(mem, shortKey)) {
          return sanitizeMetric(mem[shortKey]);
        }
        var cacheObj = readFeedMetricsCache();
        var cached = cacheObj[protocolId];
        if (cached && Object.prototype.hasOwnProperty.call(cached, shortKey)) {
          var val = sanitizeMetric(cached[shortKey]);
          setLiveMetric(protocolId, shortKey, val);
          return val;
        }
        return 0;
      }

      function hasLiveMetric(protocolId, fieldName) {
        if (!VALID_PID_RE.test(protocolId)) return false;
        var shortKey = fieldToShortKey(fieldName);
        if (!shortKey) return false;
        var mem = liveMetricsMap[protocolId];
        if (mem && Object.prototype.hasOwnProperty.call(mem, shortKey)) return true;
        var cacheObj = readFeedMetricsCache();
        var cached = cacheObj[protocolId];
        return Boolean(cached && Object.prototype.hasOwnProperty.call(cached, shortKey));
      }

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

      function applyFeedMetric(protocolId, fieldName, numVal, skipFallbackQuery) {
        if (!VALID_PID_RE.test(protocolId)) return;
        var safeNum = sanitizeMetric(numVal);
        var shortKey = fieldToShortKey(fieldName);
        if (shortKey) setLiveMetric(protocolId, shortKey, safeNum);
        var entry = getFeedDomMap()[protocolId];
        if (entry) {
          if (entry[fieldName]) {
            entry[fieldName].textContent = formatNumber(safeNum);
          }
          entry.card.setAttribute('data-' + fieldName, String(safeNum));
          return;
        }
        if (skipFallbackQuery) return;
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

      function hydrateFeedMetricsFromCache(skipSortRefresh) {
        if (skipSortRefresh) feedDomMap = null;
        var cacheObj = readFeedMetricsCache();
        var cacheKeys = Object.keys(cacheObj);
        for (var k = 0; k < cacheKeys.length; k++) {
          var cachePid = cacheKeys[k];
          if (!VALID_PID_RE.test(cachePid)) continue;
          var cachedEntry = cacheObj[cachePid];
          if (cachedEntry && typeof cachedEntry === 'object' && !Array.isArray(cachedEntry)) {
            if (cachedEntry.v !== undefined) setLiveMetric(cachePid, 'v', cachedEntry.v);
            if (cachedEntry.l !== undefined) setLiveMetric(cachePid, 'l', cachedEntry.l);
            if (cachedEntry.c !== undefined) setLiveMetric(cachePid, 'c', cachedEntry.c);
          }
        }
        var domMap = getFeedDomMap();
        var pidList = Object.keys(domMap);
        var hasDomCards = pidList.length > 0;
        if (!hasDomCards) {
          var viewEls = document.querySelectorAll('[data-feed-views]');
          for (var j = 0; j < viewEls.length; j++) {
            var fallbackPid = viewEls[j].getAttribute('data-feed-views');
            if (fallbackPid && VALID_PID_RE.test(fallbackPid)) pidList.push(fallbackPid);
          }
        }
        for (var i = 0; i < pidList.length; i++) {
          var protocolId = pidList[i];
          var entry = liveMetricsMap[protocolId] || cacheObj[protocolId];
          if (entry && typeof entry === 'object' && !Array.isArray(entry)) {
            if (entry.v !== undefined) applyFeedMetric(protocolId, 'views', entry.v, hasDomCards);
            if (entry.l !== undefined) applyFeedMetric(protocolId, 'likes', entry.l, hasDomCards);
            if (entry.c !== undefined) applyFeedMetric(protocolId, 'comments', entry.c, hasDomCards);
          }
        }
        if (!skipSortRefresh) {
          refreshFeedSortIfAvailable();
        }
      }

      window.__getFeedMetric__ = getLiveMetric;
      window.__hasFeedMetric__ = hasLiveMetric;
      window.__syncFeedMetricsDom__ = function () {
        hydrateFeedMetricsFromCache(true);
      };
      window.__ensureFeedMetricsLoaded__ = function () {
        if (isConfigValid && typeof startRemoteTelemetry === 'function') {
          startRemoteTelemetry();
        }
      };
    
      
      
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

        // TTL(5분) 이내이고 전체 카탈로그 지표(_all === 1)가 캐시에 모두 있으면 원격 RTDB 재조회 생략
        var existingCache = readFeedMetricsCache();
        var isCacheFresh = Boolean(existingCache._ts && (Date.now() - existingCache._ts) < FEED_METRICS_TTL_MS && existingCache._all === 1);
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
            var unionMap = Object.create(null);
            var pidUnion = [];
            for (var aIdx = 0; aIdx < activePids.length; aIdx++) {
              var apid = activePids[aIdx];
              if (!unionMap[apid]) {
                unionMap[apid] = true;
                pidUnion.push(apid);
              }
            }
            var statKeys = Object.keys(allStats);
            for (var sIdx = 0; sIdx < statKeys.length; sIdx++) {
              var spid = statKeys[sIdx];
              if (VALID_PID_RE.test(spid) && !unionMap[spid]) {
                unionMap[spid] = true;
                pidUnion.push(spid);
              }
            }
            feedDomMap = null;
            var hasDomCards = Object.keys(getFeedDomMap()).length > 0;
            for (var idx = 0; idx < pidUnion.length; idx++) {
              var protocolId = pidUnion[idx];
              var stats = (Object.prototype.hasOwnProperty.call(allStats, protocolId) && allStats[protocolId] && typeof allStats[protocolId] === 'object' && !Array.isArray(allStats[protocolId]))
                ? allStats[protocolId]
                : null;
              var viewsVal = (stats && stats.views !== undefined) ? sanitizeMetric(stats.views) : 0;
              var likesVal = (stats && stats.likes !== undefined) ? sanitizeMetric(stats.likes) : 0;
              setLiveMetric(protocolId, 'v', viewsVal);
              setLiveMetric(protocolId, 'l', likesVal);
              applyFeedMetric(protocolId, 'views', viewsVal, hasDomCards);
              applyFeedMetric(protocolId, 'likes', likesVal, hasDomCards);
              if (!cacheObj[protocolId] || typeof cacheObj[protocolId] !== 'object' || Array.isArray(cacheObj[protocolId])) {
                cacheObj[protocolId] = {};
              }
              cacheObj[protocolId].v = viewsVal;
              cacheObj[protocolId].l = likesVal;
            }
            cacheObj._all = 1;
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
            var unionMap = Object.create(null);
            var pidUnion = [];
            for (var aIdx = 0; aIdx < activePids.length; aIdx++) {
              var apid = activePids[aIdx];
              if (!unionMap[apid]) {
                unionMap[apid] = true;
                pidUnion.push(apid);
              }
            }
            var commentKeys = Object.keys(allComments);
            for (var cmIdx = 0; cmIdx < commentKeys.length; cmIdx++) {
              var cpid = commentKeys[cmIdx];
              if (VALID_PID_RE.test(cpid) && !unionMap[cpid]) {
                unionMap[cpid] = true;
                pidUnion.push(cpid);
              }
            }
            var cachedKeys = Object.keys(cacheObj);
            for (var ckIdx = 0; ckIdx < cachedKeys.length; ckIdx++) {
              var kpid = cachedKeys[ckIdx];
              if (VALID_PID_RE.test(kpid) && !unionMap[kpid]) {
                unionMap[kpid] = true;
                pidUnion.push(kpid);
              }
            }
            feedDomMap = null;
            var hasDomCards = Object.keys(getFeedDomMap()).length > 0;
            for (var idx = 0; idx < pidUnion.length; idx++) {
              var protocolId = pidUnion[idx];
              var commentsMap = Object.prototype.hasOwnProperty.call(allComments, protocolId) ? allComments[protocolId] : null;
              var commentCount = sanitizeMetric(countValidComments(commentsMap));
              setLiveMetric(protocolId, 'c', commentCount);
              applyFeedMetric(protocolId, 'comments', commentCount, hasDomCards);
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

      var VALID_SORTS = ["latest","oldest","views","likes","comments"];
      var METRIC_SORT_SET = {"views":true,"likes":true,"comments":true};
      var SORT_FALLBACK_LABELS = {"latest":"최신순","oldest":"오래된순","views":"조회수순","likes":"추천순","comments":"댓글순"};
      var SAFE_ICON_FILE_RE = /^[a-zA-Z0-9._-]+\.(?:webp|png|svg)$/i;
      var SAFE_RELATIVE_HREF_RE = /^\/(?![\/\\])/;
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
        var cleanBase = baseArchivePath === '/' ? '' : String(baseArchivePath || '').replace(/\/+$/, '');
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
          var prefix = (getUiStrings().sortPrefix || '정렬:').replace(/[:：\s]+$/, '');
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
