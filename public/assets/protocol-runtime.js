/* 재난에서 살아남기 상세 페이지 런타임 번들 */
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
function updateChecklist() {
      var checkboxes = document.querySelectorAll('input[type="checkbox"][data-material]');
      var checked = 0;
      checkboxes.forEach(function(b) { if (b.checked) checked++; });
      var counter = document.getElementById('checklist-counter');
      var countNumEl = document.getElementById('checklist-count-num');
      if (countNumEl) {
        countNumEl.textContent = checked + '/' + checkboxes.length;
      }
      if (counter) {
        if (!countNumEl) {
          var lang = document.documentElement.lang || 'ko';
          var ui = (window.__UI_STRINGS__ && window.__UI_STRINGS__[lang]) || {};
          var securedLabel = ui.itemsSecured || '준비 완료';
          counter.innerText = checked + '/' + checkboxes.length + ' ' + securedLabel;
        }
        if (checked === checkboxes.length && checkboxes.length > 0) {
          counter.classList.add('text-emerald-400', 'font-bold');
        } else {
          counter.classList.remove('text-emerald-400', 'font-bold');
        }
      }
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
      
      
      var CLICK_COOLDOWN_MS = 1200;
      var MAX_TOGGLES_PER_SESSION = 6;
      var lastLikeClickTime = 0;
      var sessionToggleCount = 0;

      var localState = {
        isLiked: false,
        pendingDelta: 0,
        isSyncingPending: false,
        queuedTargetState: null,
        renderLikeButtonState: null,
        syncRemote: null
      };

      function getToastMessage(isLiked) {
        var lang = document.documentElement.getAttribute('lang') || 'ko';
        var strings = (window.__UI_STRINGS__ && window.__UI_STRINGS__[lang]) || (window.__UI_STRINGS__ && window.__UI_STRINGS__['ko']) || {};
        return isLiked
          ? (strings.toastLiked || '생존 기술 유용성을 확인했습니다.')
          : (strings.toastUnliked || '생존 확인이 취소되었습니다.');
      }

      function showToast(msg) {
        var toastEl = document.getElementById('toast');
        if (!toastEl) return;
        toastEl.textContent = msg;
        toastEl.classList.remove('hidden');
        if (window.__toastTimer__) clearTimeout(window.__toastTimer__);
        window.__toastTimer__ = setTimeout(function () {
          toastEl.classList.add('hidden');
        }, 2500);
      }

      function initLocalProtocolUI(protocolId) {
        var likeBtn = document.getElementById('btn-like-protocol');
        var likeIcon = document.getElementById('icon-like');
        var likesEl = document.getElementById('proto-likes-count');
        var likedStorageKey = 'ps_liked_' + protocolId;

        localState.isLiked = safeStorage.getItem(likedStorageKey) === '1';

        function renderLikeButtonState(liked) {
          if (!likeBtn) return;
          likeBtn.setAttribute('aria-pressed', liked ? 'true' : 'false');
          if (liked) {
            likeBtn.classList.remove('bg-[#191919]', 'text-[#999]', 'border-[#333]');
            likeBtn.classList.add('bg-[#1f1d13]', 'text-[#fde68a]', 'border-[#fde68a]');
            if (likeIcon) {
              likeIcon.setAttribute('fill', '#fde68a');
              likeIcon.setAttribute('stroke', '#fde68a');
            }
          } else {
            likeBtn.classList.remove('bg-[#1f1d13]', 'text-[#fde68a]', 'border-[#fde68a]');
            likeBtn.classList.add('bg-[#191919]', 'text-[#999]', 'border-[#333]');
            if (likeIcon) {
              likeIcon.setAttribute('fill', 'none');
              likeIcon.setAttribute('stroke', 'currentColor');
            }
          }
        }

        localState.renderLikeButtonState = renderLikeButtonState;
        renderLikeButtonState(localState.isLiked);

        if (likeBtn) {
          likeBtn.addEventListener('click', function (e) {
            e.preventDefault();
            var nowClick = Date.now();
            if (nowClick - lastLikeClickTime < CLICK_COOLDOWN_MS) return;
            if (sessionToggleCount >= MAX_TOGGLES_PER_SESSION) return;
            lastLikeClickTime = nowClick;
            sessionToggleCount++;

            var targetState = !localState.isLiked;
            localState.isLiked = targetState;

            if (targetState) {
              safeStorage.setItem(likedStorageKey, '1');
            } else {
              safeStorage.removeItem(likedStorageKey);
            }

            renderLikeButtonState(targetState);

            if (likesEl) {
              var currentNum = parseInt((likesEl.textContent || '0').replace(/[^0-9]/g, ''), 10) || 0;
              var nextNum = targetState ? currentNum + 1 : Math.max(0, currentNum - 1);
              likesEl.textContent = formatNumber(nextNum);
              patchFeedMetricsCache(protocolId, { l: nextNum });
            }

            showToast(getToastMessage(targetState));

            if (typeof localState.syncRemote === 'function') {
              localState.syncRemote(targetState);
            } else {
              localState.pendingDelta += (targetState ? 1 : -1);
            }
          });
        }
      }
    
      if (pid) { initLocalProtocolUI(pid); }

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

          if (pid) { initProtocolRemote(db, pid, ref, runTransaction, onValue); }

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

      
      function initProtocolRemote(db, protocolId, ref, runTransaction, onValue) {
        if (!VALID_PID_RE.test(protocolId)) return;

        var viewsEl = document.getElementById('proto-views-count');
        var likesEl = document.getElementById('proto-likes-count');
        var viewStorageKey = 'ps_view_' + protocolId;
        var likedStorageKey = 'ps_liked_' + protocolId;
        var now = Date.now();
        var cooldown = 24 * 60 * 60 * 1000;

        // Zombie View Lock 자가 치유 방어: NaN, 음수, 미래 시간 검증
        var rawViewTime = safeStorage.getItem(viewStorageKey);
        var lastView = parseInt(rawViewTime || '0', 10);
        if (isNaN(lastView) || lastView <= 0 || lastView > now) {
          lastView = 0;
        }

        var viewsRef = ref(db, 'protocol_stats/' + protocolId + '/views');
        if (!isDevOrPreviewHost() && !isAutomatedBot() && now - lastView > cooldown && safeStorage.setItem(viewStorageKey, String(now))) {
          runTransaction(viewsRef, function (curr) {
            return (curr || 0) + 1;
          }).then(function (res) {
            var val = sanitizeMetric((res && res.snapshot && res.snapshot.exists()) ? res.snapshot.val() : 1);
            if (viewsEl) {
              viewsEl.textContent = formatNumber(val);
            }
            patchFeedMetricsCache(protocolId, { v: val });
          }).catch(function () {
            safeStorage.removeItem(viewStorageKey);
          });
        } else {
          onValue(viewsRef, function (snap) {
            var val = sanitizeMetric(snap && snap.exists() ? snap.val() : 0);
            if (viewsEl) {
              viewsEl.textContent = formatNumber(val);
            }
            patchFeedMetricsCache(protocolId, { v: val });
          }, function () {}, { onlyOnce: true });
        }

        // 좋아요 1회 스냅샷 조회 (웹소켓 연결 누수 방지 { onlyOnce: true } + 서버 0일 때 로컬 상태 자가 치유)
        var likesRef = ref(db, 'protocol_stats/' + protocolId + '/likes');
        onValue(likesRef, function (snap) {
          var serverLikes = sanitizeMetric(snap && snap.exists() ? snap.val() : 0);
          if (likesEl) {
            likesEl.textContent = formatNumber(serverLikes);
          }
          patchFeedMetricsCache(protocolId, { l: serverLikes });
          if (serverLikes <= 0 && localState.isLiked && localState.pendingDelta <= 0 && !localState.isSyncingPending && localState.queuedTargetState === null) {
            localState.isLiked = false;
            safeStorage.removeItem(likedStorageKey);
            if (typeof localState.renderLikeButtonState === 'function') {
              localState.renderLikeButtonState(false);
            }
          }
        }, function () {}, { onlyOnce: true });

        var isSyncing = false;
        localState.syncRemote = function (targetState) {
          if (isSyncing) {
            localState.queuedTargetState = targetState;
            return;
          }
          isSyncing = true;
          runTransaction(likesRef, function (curr) {
            if (targetState) {
              return (curr || 0) + 1;
            } else {
              if (curr === null || curr === undefined || curr <= 0) {
                return;
              }
              return curr - 1;
            }
          }).then(function (res) {
            if (res && res.committed && res.snapshot && res.snapshot.exists()) {
              var nextLikes = sanitizeMetric(res.snapshot.val());
              if (likesEl && localState.queuedTargetState === null) likesEl.textContent = formatNumber(nextLikes);
              patchFeedMetricsCache(protocolId, { l: nextLikes });
            }
          }).catch(function () {
            if (localState.queuedTargetState === null) {
              var reverted = !targetState;
              localState.isLiked = reverted;
              if (reverted) {
                safeStorage.setItem(likedStorageKey, '1');
              } else {
                safeStorage.removeItem(likedStorageKey);
              }
              if (typeof localState.renderLikeButtonState === 'function') {
                localState.renderLikeButtonState(reverted);
              }
            }
          }).finally(function () {
            isSyncing = false;
            localState.isSyncingPending = false;
            if (localState.queuedTargetState !== null && localState.queuedTargetState !== undefined) {
              var nextQueued = localState.queuedTargetState;
              localState.queuedTargetState = null;
              localState.syncRemote(nextQueued);
            }
          });
        };

        if (localState.pendingDelta !== 0) {
          var delta = localState.pendingDelta > 0 ? 1 : -1;
          localState.pendingDelta = 0;
          localState.isSyncingPending = true;
          localState.syncRemote(delta > 0);
        }
      }
    
      
    })();
(function () {
      if (typeof window === 'undefined') return;

      var config = {"apiKey":"AIzaSyBcRHzAgxRGSoZ_8yxgNRnKrJwUzgHjmxs","authDomain":"zozero94-462fc.firebaseapp.com","databaseURL":"https://zozero94-462fc-default-rtdb.firebaseio.com","projectId":"zozero94-462fc","storageBucket":"zozero94-462fc.firebasestorage.app","messagingSenderId":"813038880669","appId":"1:813038880669:web:c62941cc79cae32be7d174","measurementId":"G-FJLCKRXCT1","disabled":false};
      var VALID_PID_RE = /^PR-[0-9]{2,4}$/;
      var rawPid = window.__PROTOCOL_ID__;
      var pid = (typeof rawPid === 'string' && VALID_PID_RE.test(rawPid)) ? rawPid : null;
      if (!pid) return;

      var sectionEl = document.getElementById('comment-section');
      if (!sectionEl) return;

      // ─── 0. Safe Storage & Session Cache Helpers ───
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

      var safeSession = {
        getItem: function (k) {
          try { return sessionStorage.getItem(k); } catch (e) { return null; }
        },
        setItem: function (k, v) {
          try { sessionStorage.setItem(k, v); return true; } catch (e) { return false; }
        }
      };

      function getActiveLang() {
        return document.documentElement.getAttribute('lang') || 'ko';
      }

      function getUi() {
        var lang = getActiveLang();
        return (window.__UI_STRINGS__ && window.__UI_STRINGS__[lang]) ||
               (window.__UI_STRINGS__ && window.__UI_STRINGS__['ko']) || {};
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

      // ─── 1. FIPS 180-4 Pure-JS SHA-256 (동기 64자 Hex 해시 / Web Crypto 비지원 환경 100% 호환) ───
      function utf8ToBytes(str) {
        var utf8 = unescape(encodeURIComponent(String(str)));
        var arr = [];
        for (var i = 0; i < utf8.length; i++) {
          arr.push(utf8.charCodeAt(i));
        }
        return arr;
      }

      function sha256Hex(message) {
        var K = [
          0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
          0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
          0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
          0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
          0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
          0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
          0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
          0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
        ];
        var H = [
          0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
          0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19
        ];
        var bytes = utf8ToBytes(message);
        var bitLen = bytes.length * 8;
        bytes.push(0x80);
        while ((bytes.length % 64) !== 56) bytes.push(0);
        var hi = Math.floor(bitLen / 0x100000000);
        var lo = bitLen >>> 0;
        for (var b = 3; b >= 0; b--) bytes.push((hi >>> (b * 8)) & 0xff);
        for (var b2 = 3; b2 >= 0; b2--) bytes.push((lo >>> (b2 * 8)) & 0xff);

        var W = new Array(64);
        function rotr(n, x) { return (x >>> n) | (x << (32 - n)); }

        for (var i = 0; i < bytes.length; i += 64) {
          for (var t = 0; t < 16; t++) {
            var idx = i + t * 4;
            W[t] = ((bytes[idx] << 24) | (bytes[idx + 1] << 16) | (bytes[idx + 2] << 8) | bytes[idx + 3]) >>> 0;
          }
          for (var t2 = 16; t2 < 64; t2++) {
            var s0 = (rotr(7, W[t2 - 15]) ^ rotr(18, W[t2 - 15]) ^ (W[t2 - 15] >>> 3)) >>> 0;
            var s1 = (rotr(17, W[t2 - 2]) ^ rotr(19, W[t2 - 2]) ^ (W[t2 - 2] >>> 10)) >>> 0;
            W[t2] = (W[t2 - 16] + s0 + W[t2 - 7] + s1) >>> 0;
          }
          var a = H[0], bVar = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
          for (var t3 = 0; t3 < 64; t3++) {
            var S1 = (rotr(6, e) ^ rotr(11, e) ^ rotr(25, e)) >>> 0;
            var ch = ((e & f) ^ (~e & g)) >>> 0;
            var temp1 = (h + S1 + ch + K[t3] + W[t3]) >>> 0;
            var S0 = (rotr(2, a) ^ rotr(13, a) ^ rotr(22, a)) >>> 0;
            var maj = ((a & bVar) ^ (a & c) ^ (bVar & c)) >>> 0;
            var temp2 = (S0 + maj) >>> 0;
            h = g; g = f; f = e; e = (d + temp1) >>> 0;
            d = c; c = bVar; bVar = a; a = (temp1 + temp2) >>> 0;
          }
          H[0] = (H[0] + a) >>> 0;
          H[1] = (H[1] + bVar) >>> 0;
          H[2] = (H[2] + c) >>> 0;
          H[3] = (H[3] + d) >>> 0;
          H[4] = (H[4] + e) >>> 0;
          H[5] = (H[5] + f) >>> 0;
          H[6] = (H[6] + g) >>> 0;
          H[7] = (H[7] + h) >>> 0;
        }
        var hex = '';
        for (var hIdx = 0; hIdx < 8; hIdx++) {
          var part = H[hIdx].toString(16);
          while (part.length < 8) part = '0' + part;
          hex += part;
        }
        return hex;
      }

      // ─── 2. Device Secret Token (256-bit) & 2-Factor PIN Hash ───
      var DEVICE_TOKEN_KEY = 'ps_comment_device_token';
      var memoizedDeviceToken = null;
      function getOrCreateDeviceToken() {
        if (memoizedDeviceToken && /^[a-f0-9]{64}$/.test(memoizedDeviceToken)) return memoizedDeviceToken;
        var existing = safeStorage.getItem(DEVICE_TOKEN_KEY);
        if (existing && /^[a-f0-9]{64}$/.test(existing)) {
          memoizedDeviceToken = existing;
          return existing;
        }
        var token = '';
        if (window.crypto && typeof window.crypto.getRandomValues === 'function') {
          var buf = new Uint8Array(32);
          window.crypto.getRandomValues(buf);
          for (var i = 0; i < buf.length; i++) {
            var hx = buf[i].toString(16);
            token += (hx.length < 2 ? '0' + hx : hx);
          }
        } else {
          token = sha256Hex(String(Date.now()) + ':' + String(Math.random()) + ':' + navigator.userAgent);
        }
        memoizedDeviceToken = token;
        safeStorage.setItem(DEVICE_TOKEN_KEY, token);
        return token;
      }

      function computePinHash(commentId, pin) {
        var deviceToken = getOrCreateDeviceToken();
        return sha256Hex(pid + ':' + commentId + ':' + deviceToken + ':' + String(pin).trim());
      }

      // ─── 3. Anti-Spam & URL / Casino / Ad Filter ───
      var SPAM_RAW_RE = /(https?:\/\/|www\.|[a-z0-9-]+\.(com|net|org|kr|io|me|gg|xyz|ly|gl|co|shop|site|club|vip|top|bet)\b|t\.me\/|bit\.ly\/|010-\d{3,4}-\d{4}|카지노|바카라|토토|슬롯|성인용품|조건만남|출장마사지|대출|작업대출|텔레그램|오픈카톡|유튜브\s*구독|무료\s*수익|코인가격|카톡\s*문의|casino|baccarat|viagra|porn|onlyfans|telegram|whatsapp)/i;
      var SPAM_COMPACT_RE = /(https?:\/\/|www\.|카지노|바카라|사설토토|성인용품|조건만남|출장마사지|작업대출|텔레그램|오픈카톡|무료수익)/i;

      function containsSpamOrUrl(text) {
        if (!text) return false;
        var cleaned = String(text).replace(/[\u200B-\u200D\uFEFF]/g, '');
        if (SPAM_RAW_RE.test(cleaned)) return true;
        var compact = cleaned.replace(/[\s\._\-]+/g, '');
        if (SPAM_COMPACT_RE.test(compact)) return true;
        return false;
      }

      // ─── 4. State & Local Cache Management ───
      var CACHE_KEY = 'ps_comments_cache_' + pid;
      var NICK_KEY = 'ps_comment_nick';
      var LAST_POST_KEY = 'ps_comment_last_post_ts';
      var PEND_UPD_KEY = 'ps_cpend_upd_' + pid;
      var PEND_DEL_KEY = 'ps_cpend_del_' + pid;
      var POST_COOLDOWN_MS = 15000;
      var BLIND_REPORT_THRESHOLD = 3;

      var state = {
        commentsMap: Object.create(null),
        localSecrets: Object.create(null),
        translations: Object.create(null),
        openReplyId: null,
        openMoreMenuId: null,
        openPinTarget: null, // { id: string, mode: 'edit' | 'delete' }
        editingId: null,
        pendingCreates: [], // [{ comment: obj, pinHash: string }]
        pendingUpdates: [], // [{ comment: obj, proofHash: string }]
        pendingDeletes: [], // [{ id: string, proofHash: string }]
        isOnline: typeof navigator === 'undefined' || navigator.onLine !== false,
        hasRemoteLoaded: false,
        remoteApi: null
      };

      function loadPendingMutationQueues() {
        try {
          var rawU = safeStorage.getItem(PEND_UPD_KEY);
          if (rawU) {
            var parsedU = JSON.parse(rawU);
            if (Array.isArray(parsedU)) state.pendingUpdates = parsedU;
          }
          var rawD = safeStorage.getItem(PEND_DEL_KEY);
          if (rawD) {
            var parsedD = JSON.parse(rawD);
            if (Array.isArray(parsedD)) state.pendingDeletes = parsedD;
          }
        } catch (e) {}
      }

      function savePendingMutationQueues() {
        try {
          safeStorage.setItem(PEND_UPD_KEY, JSON.stringify(state.pendingUpdates || []));
          safeStorage.setItem(PEND_DEL_KEY, JSON.stringify(state.pendingDeletes || []));
        } catch (e) {}
      }

      function setConnectionIndicator(isOnline) {
        state.isOnline = Boolean(isOnline);
        var dot = document.getElementById('comment-status-dot');
        var badgeLabel = document.getElementById('comment-feed-badge-text');
        var ui = getUi();
        if (dot) {
          if (isOnline) {
            dot.classList.remove('bg-amber-400');
            dot.classList.add('bg-emerald-400');
          } else {
            dot.classList.remove('bg-emerald-400');
            dot.classList.add('bg-amber-400');
          }
        }
        if (badgeLabel) {
          badgeLabel.textContent = isOnline
            ? (ui.commentFeedBadge || '실시간 현장 피드')
            : (ui.commentOfflineNotice || '오프라인 상태 (로컬 캐시 보기)');
        }
      }

      function loadCachedComments() {
        loadPendingMutationQueues();
        var raw = safeStorage.getItem(CACHE_KEY);
        if (!raw) return;
        try {
          var parsed = JSON.parse(raw);
          if (parsed && typeof parsed === 'object') {
            var safeMap = Object.create(null);
            for (var k in parsed) {
              if (Object.prototype.hasOwnProperty.call(parsed, k) && safeStorage.getItem('ps_cdel_' + k) !== '1') {
                safeMap[k] = parsed[k];
              }
            }
            state.commentsMap = safeMap;
          }
        } catch (e) {}
      }

      function saveCachedComments() {
        safeStorage.setItem(CACHE_KEY, JSON.stringify(state.commentsMap));
      }

      function formatRelativeTime(ts) {
        var ui = getUi();
        var diffSec = Math.max(0, Math.floor((Date.now() - Number(ts || 0)) / 1000));
        if (diffSec < 60) return ui.commentJustNow || '방금 전';
        var diffMin = Math.floor(diffSec / 60);
        if (diffMin < 60) return diffMin + (ui.commentMinutesAgo || '분 전');
        var diffHr = Math.floor(diffMin / 60);
        if (diffHr < 24) return diffHr + (ui.commentHoursAgo || '시간 전');
        var diffDay = Math.floor(diffHr / 24);
        return diffDay + (ui.commentDaysAgo || '일 전');
      }

      function getAvatarSvg(nickname, isReply) {
        var str = String(nickname || 'S');
        var sum = 0;
        for (var i = 0; i < str.length; i++) sum += str.charCodeAt(i);
        var variant = sum % 4;
        var sizeCls = isReply ? 'w-3.5 h-3.5' : 'w-4 h-4';
        if (variant === 0) {
          return '<svg class="' + sizeCls + ' text-zinc-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><polygon points="12 2 21 7 21 17 12 22 3 17 3 7 12 2"></polygon><line x1="12" y1="22" x2="12" y2="12"></line><polyline points="21 7 12 12 3 7"></polyline></svg>';
        } else if (variant === 1) {
          return '<svg class="' + sizeCls + ' text-emerald-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>';
        } else if (variant === 2) {
          return '<svg class="' + sizeCls + ' text-sky-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"></circle><polygon points="12 7 16 15 8 15 12 7"></polygon></svg>';
        }
        return '<svg class="' + sizeCls + ' text-amber-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="4"></rect><circle cx="12" cy="12" r="4"></circle></svg>';
      }

      function showAlert(msg) {
        var box = document.getElementById('comment-alert-box');
        var txt = document.getElementById('comment-alert-text');
        if (!box || !txt) return;
        txt.textContent = msg;
        box.classList.remove('hidden');
      }

      function hideAlert() {
        var box = document.getElementById('comment-alert-box');
        if (box) box.classList.add('hidden');
      }

      function notifyToast(msg) {
        if (typeof window.showToast === 'function') {
          window.showToast(msg);
        } else {
          var toastEl = document.getElementById('toast');
          if (!toastEl) return;
          toastEl.textContent = msg;
          toastEl.classList.remove('hidden');
          if (window.__toastTimer__) clearTimeout(window.__toastTimer__);
          window.__toastTimer__ = setTimeout(function () {
            toastEl.classList.add('hidden');
          }, 2500);
        }
      }

      // ─── 5. 1-Click Free Inline Translation Engine (Google GTX + MyMemory Fallback + Session Cache) ───
      function fetchWithTimeoutClient(url, ms) {
        if (typeof AbortController !== 'function') return fetch(url);
        var ctrl = new AbortController();
        var timer = setTimeout(function () { ctrl.abort(); }, ms || 8000);
        return fetch(url, { signal: ctrl.signal }).finally(function () {
          clearTimeout(timer);
        });
      }

      function translateCommentText(commentId, rawText, sourceLang, targetLang, updatedAt, onDone) {
        var cacheKey = 'ps_trans_' + commentId + '_' + Number(updatedAt || 0) + '_' + targetLang;
        var cached = safeSession.getItem(cacheKey);
        if (cached) {
          onDone(cached, true);
          return;
        }
        var gtxTarget = targetLang === 'zh-TW' ? 'zh-TW' : targetLang;
        var gtxUrl = 'https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=' +
          encodeURIComponent(gtxTarget) + '&dt=t&q=' + encodeURIComponent(rawText);

        fetchWithTimeoutClient(gtxUrl, 8000)
          .then(function (res) {
            if (!res.ok) throw new Error('GTX HTTP ' + res.status);
            return res.json();
          })
          .then(function (data) {
            var translated = '';
            if (Array.isArray(data) && Array.isArray(data[0])) {
              for (var i = 0; i < data[0].length; i++) {
                if (data[0][i] && data[0][i][0]) translated += data[0][i][0];
              }
            }
            if (!translated) throw new Error('Empty GTX response');
            safeSession.setItem(cacheKey, translated);
            onDone(translated, true);
          })
          .catch(function () {
            var sl = (sourceLang && sourceLang !== targetLang) ? sourceLang : (targetLang === 'en' ? 'ko' : 'en');
            if (sl === gtxTarget) {
              onDone('', false);
              return;
            }
            var mmUrl = 'https://api.mymemory.translated.net/get?q=' +
              encodeURIComponent(rawText) + '&langpair=' + encodeURIComponent(sl + '|' + gtxTarget);
            fetchWithTimeoutClient(mmUrl, 8000)
              .then(function (r) { return r.json(); })
              .then(function (d) {
                var isOk = d && Number(d.responseStatus) === 200 && !d.quotaFinished && d.responseData && d.responseData.translatedText;
                if (isOk) {
                  var txt = d.responseData.translatedText;
                  safeSession.setItem(cacheKey, txt);
                  onDone(txt, true);
                } else {
                  onDone('', false);
                }
              })
              .catch(function () {
                onDone('', false);
              });
          });
      }

      // ─── 6. Render Comment Feed (Sleek Linear / Vercel Dark Style) ───
      function renderMoreMenuHtml(commentId, ui) {
        if (state.openMoreMenuId !== commentId) return '';
        return (
          '<div role="menu" class="absolute right-0 top-7 z-30 min-w-[128px] py-1 rounded-xl bg-[#18181c] border border-white/[0.12] shadow-2xl comment-animate-in">' +
            '<button type="button" role="menuitem" data-comment-action="open-pin" data-pin-mode="edit" data-comment-id="' + escapeHtmlClient(commentId) + '" class="w-full px-3 py-1.5 text-left text-xs text-zinc-200 hover:bg-white/[0.06] flex items-center gap-2 transition cursor-pointer">' +
              '<svg class="w-3.5 h-3.5 text-zinc-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>' +
              '<span>' + escapeHtmlClient(ui.commentEditBtn || '수정') + '</span>' +
            '</button>' +
            '<button type="button" role="menuitem" data-comment-action="open-pin" data-pin-mode="delete" data-comment-id="' + escapeHtmlClient(commentId) + '" class="w-full px-3 py-1.5 text-left text-xs text-zinc-200 hover:bg-white/[0.06] flex items-center gap-2 transition cursor-pointer">' +
              '<svg class="w-3.5 h-3.5 text-zinc-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>' +
              '<span>' + escapeHtmlClient(ui.commentDeleteBtn || '삭제') + '</span>' +
            '</button>' +
            '<div class="h-px bg-white/[0.08] my-1"></div>' +
            '<button type="button" role="menuitem" data-comment-action="report" data-comment-id="' + escapeHtmlClient(commentId) + '" class="w-full px-3 py-1.5 text-left text-xs text-rose-400 hover:bg-rose-500/10 flex items-center gap-2 transition cursor-pointer">' +
              '<svg class="w-3.5 h-3.5 text-rose-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"></path><line x1="4" y1="22" x2="4" y2="15"></line></svg>' +
              '<span>' + escapeHtmlClient(ui.commentReportBtn || '신고') + '</span>' +
            '</button>' +
          '</div>'
        );
      }

      function renderCommentItemHtml(item, replies, ui) {
        var isReply = Boolean(item.parentId);
        var isBlinded = Number(item.reports || 0) >= BLIND_REPORT_THRESHOLD;
        var langBadge = String(item.lang || 'ko').toUpperCase();
        var timeLabel = formatRelativeTime(item.createdAt);
        var isEdited = Number(item.updatedAt || 0) > Number(item.createdAt || 0) + 1000;
        var transState = state.translations[item.id];
        var isPinOpen = state.openPinTarget && state.openPinTarget.id === item.id;
        var isEditing = state.editingId === item.id;
        var isReplyOpen = !isReply && state.openReplyId === item.id;

        var bodyHtml = '';
        if (isBlinded) {
          bodyHtml = '<p class="mt-1.5 text-xs italic text-zinc-500 select-none">' + escapeHtmlClient(ui.commentBlindedMsg || '다수의 커뮤니티 신고로 블라인드 처리된 댓글입니다.') + '</p>';
        } else if (isEditing) {
          bodyHtml =
            '<div class="mt-2 rounded-xl bg-[#121215] border border-white/[0.14] p-2.5 comment-animate-in">' +
              '<textarea id="edit-textarea-' + escapeHtmlClient(item.id) + '" aria-label="' + escapeHtmlClient(ui.commentEditBtn || '수정') + '" rows="2" maxlength="300" class="w-full bg-transparent text-[13.5px] text-zinc-100 focus:outline-none resize-none select-text">' + escapeHtmlClient(item.content) + '</textarea>' +
              '<div class="flex items-center justify-end gap-2 pt-2 border-t border-white/[0.06] mt-1">' +
                '<button type="button" data-comment-action="cancel-edit" data-comment-id="' + escapeHtmlClient(item.id) + '" class="px-2.5 py-1 rounded-full text-xs text-zinc-400 hover:text-zinc-200 cursor-pointer">' + escapeHtmlClient(ui.commentCancelBtn || '취소') + '</button>' +
                '<button type="button" data-comment-action="save-edit" data-comment-id="' + escapeHtmlClient(item.id) + '" class="px-3 py-1 rounded-full bg-white text-zinc-950 text-xs font-semibold hover:bg-zinc-200 cursor-pointer">' + escapeHtmlClient(ui.commentSaveBtn || '저장') + '</button>' +
              '</div>' +
            '</div>';
        } else {
          bodyHtml = '<p class="mt-1.5 text-[14px] text-zinc-200 leading-relaxed whitespace-pre-wrap break-words select-text">' + escapeHtmlClient(item.content) + '</p>';
        }

        // Inline Translation Card
        var transHtml = '';
        if (!isBlinded && transState && transState.visible) {
          var activeLangUpper = getActiveLang().toUpperCase();
          transHtml =
            '<div class="mt-2.5 p-3.5 rounded-xl bg-white/[0.03] border border-white/[0.08] comment-animate-in">' +
              '<div class="flex items-center justify-between mb-1">' +
                '<div class="flex items-center gap-1.5 text-[11px] font-medium text-amber-300/90">' +
                  '<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z"/></svg>' +
                  '<span>' + escapeHtmlClient(ui.commentTranslatedBadge || '번역됨') + '</span>' +
                '</div>' +
                '<span class="text-[10px] font-mono text-zinc-500">GTX · ' + escapeHtmlClient(langBadge) + ' → ' + escapeHtmlClient(activeLangUpper) + '</span>' +
              '</div>' +
              '<p class="text-[13px] text-zinc-200 leading-relaxed whitespace-pre-wrap break-words select-text">' +
                escapeHtmlClient(transState.loading ? (ui.commentTranslating || '번역 중...') : transState.text) +
              '</p>' +
            '</div>';
        }

        // Action Bar
        var translateBtnLabel = (transState && transState.visible)
          ? (ui.commentTranslateHideBtn || '번역 접기')
          : (ui.commentTranslateBtn || '번역 보기');
        var replyCount = Array.isArray(replies) ? replies.length : 0;
        var replyBtnLabel = (ui.commentReplyBtn || '답글') + (replyCount > 0 ? ' ' + replyCount : '');

        var actionsHtml = '';
        if (!isBlinded) {
          actionsHtml =
            '<div class="mt-2.5 flex flex-wrap items-center gap-4 text-xs text-zinc-400">' +
              (!isReply
                ? '<button type="button" data-comment-action="toggle-reply" data-comment-id="' + escapeHtmlClient(item.id) + '" class="inline-flex items-center gap-1.5 hover:text-zinc-100 transition cursor-pointer">' +
                    '<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>' +
                    '<span>' + escapeHtmlClient(replyBtnLabel) + '</span>' +
                  '</button>'
                : '') +
              '<button type="button" data-comment-action="translate" data-comment-id="' + escapeHtmlClient(item.id) + '" class="inline-flex items-center gap-1.5 ' + ((transState && transState.visible) ? 'text-zinc-200' : '') + ' hover:text-zinc-100 transition cursor-pointer">' +
                '<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m5 8 6 6"></path><path d="m4 14 6-6 2-3"></path><path d="M2 5h12"></path><path d="M7 2h1"></path><path d="m22 22-5-10-5 10"></path><path d="M14 18h6"></path></svg>' +
                '<span>' + escapeHtmlClient(translateBtnLabel) + '</span>' +
              '</button>' +
              '<button type="button" data-comment-action="open-pin" data-pin-mode="edit" data-comment-id="' + escapeHtmlClient(item.id) + '" class="inline-flex items-center gap-1 hover:text-zinc-100 transition cursor-pointer">' +
                '<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>' +
                '<span>' + escapeHtmlClient(ui.commentEditBtn || '수정') + '</span>' +
              '</button>' +
              '<button type="button" data-comment-action="open-pin" data-pin-mode="delete" data-comment-id="' + escapeHtmlClient(item.id) + '" class="inline-flex items-center gap-1 hover:text-rose-400 transition cursor-pointer">' +
                '<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>' +
                '<span>' + escapeHtmlClient(ui.commentDeleteBtn || '삭제') + '</span>' +
              '</button>' +
            '</div>';
        }

        // Sleek Capsule PIN Popover
        var pinPopoverHtml = '';
        if (isPinOpen) {
          var modeLabel = state.openPinTarget.mode === 'delete'
            ? (ui.commentDeleteBtn || '삭제')
            : (ui.commentEditBtn || '수정');
          pinPopoverHtml =
            '<div data-pin-popover="' + escapeHtmlClient(item.id) + '" class="mt-2.5 inline-flex flex-wrap items-center gap-2 max-w-full px-3 py-1.5 rounded-2xl sm:rounded-full bg-[#16161a] border border-white/[0.14] shadow-lg comment-animate-in">' +
              '<svg class="w-3.5 h-3.5 text-zinc-400 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>' +
              '<span class="text-xs text-zinc-300">' + escapeHtmlClient(modeLabel) + ' PIN</span>' +
              '<input id="pin-verify-input-' + escapeHtmlClient(item.id) + '" aria-label="PIN" type="password" inputmode="numeric" maxlength="4" placeholder="••••" class="w-12 bg-white/[0.06] rounded-full px-2 py-0.5 text-xs font-mono text-center text-white focus:outline-none border border-white/[0.12] select-text" />' +
              '<button type="button" data-comment-action="confirm-pin" data-comment-id="' + escapeHtmlClient(item.id) + '" class="px-2.5 py-0.5 rounded-full bg-white text-zinc-950 text-xs font-semibold hover:bg-zinc-200 transition cursor-pointer">' + escapeHtmlClient(ui.commentConfirmBtn || '확인') + '</button>' +
              '<button type="button" data-comment-action="close-pin" data-comment-id="' + escapeHtmlClient(item.id) + '" aria-label="' + escapeHtmlClient(ui.commentCancelBtn || '취소') + '" class="text-xs text-zinc-500 hover:text-zinc-300 px-1 cursor-pointer">✕</button>' +
            '</div>';
        }

        // Inline 1-Level Reply Composer
        var replyFormHtml = '';
        if (isReplyOpen) {
          var currentNick = (document.getElementById('comment-nickname') && document.getElementById('comment-nickname').value) || (ui.commentDefaultNickname || '생존자');
          replyFormHtml =
            '<div class="mt-3 rounded-xl bg-[#121215] border border-white/[0.12] p-2.5 comment-animate-in">' +
              '<textarea id="reply-textarea-' + escapeHtmlClient(item.id) + '" aria-label="' + escapeHtmlClient(ui.commentReplyBtn || '답글') + '" rows="2" maxlength="300" placeholder="@' + escapeHtmlClient(item.nickname) + '..." class="w-full bg-transparent text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none resize-none px-1 select-text"></textarea>' +
              '<div class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/[0.06] mt-1">' +
                '<div class="flex items-center gap-1.5">' +
                  '<input id="reply-nick-' + escapeHtmlClient(item.id) + '" aria-label="' + escapeHtmlClient(ui.commentNicknameAria || '닉네임') + '" type="text" maxlength="16" value="' + escapeHtmlClient(currentNick) + '" class="px-2.5 py-0.5 rounded-full bg-white/[0.04] border border-white/[0.08] text-[11px] text-zinc-200 w-24 focus:outline-none select-text" />' +
                  '<input id="reply-pin-' + escapeHtmlClient(item.id) + '" aria-label="PIN" type="password" inputmode="numeric" maxlength="4" placeholder="••••" class="px-2.5 py-0.5 rounded-full bg-white/[0.04] border border-white/[0.08] text-[11px] font-mono text-zinc-200 w-14 text-center focus:outline-none select-text" />' +
                '</div>' +
                '<div class="flex items-center gap-1.5 ml-auto">' +
                  '<button type="button" data-comment-action="toggle-reply" data-comment-id="' + escapeHtmlClient(item.id) + '" class="px-2.5 py-1 rounded-full text-xs text-zinc-400 hover:text-zinc-200 cursor-pointer">' + escapeHtmlClient(ui.commentCancelBtn || '취소') + '</button>' +
                  '<button type="button" data-comment-action="submit-reply" data-comment-id="' + escapeHtmlClient(item.id) + '" class="px-3 py-1 rounded-full bg-white text-zinc-950 text-xs font-semibold hover:bg-zinc-200 cursor-pointer">' + escapeHtmlClient(ui.commentSubmitBtn || '등록') + ' ↵</button>' +
                '</div>' +
              '</div>' +
            '</div>';
        }

        // Nested Replies HTML
        var nestedRepliesHtml = '';
        if (!isReply && Array.isArray(replies) && replies.length > 0) {
          var rItems = [];
          for (var rIdx = 0; rIdx < replies.length; rIdx++) {
            rItems.push(renderCommentItemHtml(replies[rIdx], [], ui));
          }
          nestedRepliesHtml = '<div class="mt-4 space-y-4">' + rItems.join('') + '</div>';
        }

        var moreMenuBtnHtml =
          '<div class="relative">' +
            '<button type="button" data-comment-action="toggle-more" data-comment-id="' + escapeHtmlClient(item.id) + '" aria-label="' + escapeHtmlClient(ui.commentMoreAria || '더보기') + '" aria-haspopup="menu" aria-expanded="' + (state.openMoreMenuId === item.id ? 'true' : 'false') + '" class="opacity-70 hover:opacity-100 text-zinc-400 hover:text-zinc-200 p-1 rounded-lg hover:bg-white/[0.06] transition cursor-pointer">' +
              '<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="1"></circle><circle cx="19" cy="12" r="1"></circle><circle cx="5" cy="12" r="1"></circle></svg>' +
            '</button>' +
            renderMoreMenuHtml(item.id, ui) +
          '</div>';

        if (isReply) {
          return (
            '<div class="relative flex gap-3 comment-animate-in" data-comment-node="' + escapeHtmlClient(item.id) + '">' +
              '<div class="w-4 h-4 border-l-[1.5px] border-b-[1.5px] border-white/[0.08] rounded-bl-xl -ml-[23px] mt-0 shrink-0" aria-hidden="true"></div>' +
              '<div class="w-7 h-7 rounded-full bg-zinc-900 border border-white/[0.12] flex items-center justify-center shrink-0">' +
                getAvatarSvg(item.nickname, true) +
              '</div>' +
              '<div class="flex-1 min-w-0">' +
                '<div class="flex items-center justify-between gap-2">' +
                  '<div class="flex items-center gap-2 flex-wrap">' +
                    '<span class="text-[13px] font-semibold text-zinc-100">' + escapeHtmlClient(item.nickname) + '</span>' +
                    '<span class="px-1.5 py-0.5 text-[10px] font-mono font-medium rounded-md bg-white/[0.06] text-zinc-400 border border-white/[0.05]">' + escapeHtmlClient(langBadge) + '</span>' +
                    '<span class="text-xs text-zinc-500">· ' + escapeHtmlClient(timeLabel) + '</span>' +
                    (isEdited ? '<span class="text-[11px] text-zinc-500">' + escapeHtmlClient(ui.commentEditedTag || '(수정됨)') + '</span>' : '') +
                  '</div>' +
                  moreMenuBtnHtml +
                '</div>' +
                bodyHtml +
                transHtml +
                actionsHtml +
                pinPopoverHtml +
              '</div>' +
            '</div>'
          );
        }

        var hasThreadLine = (Array.isArray(replies) && replies.length > 0);
        return (
          '<div class="relative group comment-animate-in" data-comment-node="' + escapeHtmlClient(item.id) + '">' +
            (hasThreadLine ? '<div class="absolute left-[15px] top-9 bottom-5 w-[1.5px] bg-white/[0.08]" aria-hidden="true"></div>' : '') +
            '<div class="flex gap-3.5">' +
              '<div class="w-8 h-8 rounded-full bg-zinc-900 border border-white/[0.12] flex items-center justify-center shrink-0 shadow-sm z-10">' +
                getAvatarSvg(item.nickname, false) +
              '</div>' +
              '<div class="flex-1 min-w-0">' +
                '<div class="flex items-center justify-between gap-2">' +
                  '<div class="flex items-center gap-2 flex-wrap">' +
                    '<span class="text-[13px] font-semibold text-zinc-100">' + escapeHtmlClient(item.nickname) + '</span>' +
                    '<span class="px-1.5 py-0.5 text-[10px] font-mono font-medium rounded-md bg-white/[0.06] text-zinc-400 border border-white/[0.05]">' + escapeHtmlClient(langBadge) + '</span>' +
                    '<span class="text-xs text-zinc-500">· ' + escapeHtmlClient(timeLabel) + '</span>' +
                    (isEdited ? '<span class="text-[11px] text-zinc-500">' + escapeHtmlClient(ui.commentEditedTag || '(수정됨)') + '</span>' : '') +
                  '</div>' +
                  moreMenuBtnHtml +
                '</div>' +
                bodyHtml +
                transHtml +
                actionsHtml +
                pinPopoverHtml +
                replyFormHtml +
                nestedRepliesHtml +
              '</div>' +
            '</div>' +
          '</div>'
        );
      }

      function renderFeed() {
        var listEl = document.getElementById('comment-thread-list');
        var countEl = document.getElementById('comment-total-count');
        if (!listEl) return;

        // 리렌더링 전 활성 입력창 초안 및 포커스 보존
        var draftValues = Object.create(null);
        var activeElId = (document.activeElement && document.activeElement.id) ? document.activeElement.id : '';
        var inputs = listEl.querySelectorAll('textarea[id], input[id]');
        for (var dIdx = 0; dIdx < inputs.length; dIdx++) {
          var inp = inputs[dIdx];
          if (inp && inp.id) draftValues[inp.id] = inp.value;
        }

        var ui = getUi();
        var allItems = [];
        var keys = Object.keys(state.commentsMap || {});
        for (var i = 0; i < keys.length; i++) {
          var c = state.commentsMap[keys[i]];
          if (c && c.id && typeof c.content === 'string') {
            // 부모 댓글이 삭제된 고아 답글(Orphan Reply)은 카운트 및 렌더링에서 제외
            if (c.parentId && !state.commentsMap[c.parentId]) continue;
            allItems.push(c);
          }
        }

        if (countEl) {
          countEl.textContent = String(allItems.length);
        }

        // 메인 피드 오프라인/BFCache 캐시(ps_feed_metrics_v1)의 댓글 수 동기화 (초기 미로드 0 덮어쓰기 방지)
        if (state.hasRemoteLoaded || allItems.length > 0) {
          try {
            var rawMetrics = safeStorage.getItem('ps_feed_metrics_v1');
            var parsedMetrics = rawMetrics ? JSON.parse(rawMetrics) : null;
            var nextMetrics = (parsedMetrics && typeof parsedMetrics === 'object' && !Array.isArray(parsedMetrics)) ? parsedMetrics : {};
            if (!nextMetrics[pid] || typeof nextMetrics[pid] !== 'object' || Array.isArray(nextMetrics[pid])) {
              nextMetrics[pid] = {};
            }
            nextMetrics[pid].c = allItems.length;
            safeStorage.setItem('ps_feed_metrics_v1', JSON.stringify(nextMetrics));
          } catch (e) {}
        }

        if (allItems.length === 0) {
          listEl.innerHTML =
            '<div id="comment-empty-state" class="py-10 text-center rounded-2xl bg-[#121215]/50 border border-white/[0.05]">' +
              '<p data-i18n="commentEmptyState" class="text-xs text-zinc-500">' + escapeHtmlClient(ui.commentEmptyState || '첫 번째 현장 피드백이나 대체 자재 팁을 남겨보세요.') + '</p>' +
            '</div>';
          return;
        }

        var parents = [];
        var repliesByParent = Object.create(null);
        for (var j = 0; j < allItems.length; j++) {
          var item = allItems[j];
          if (!item.parentId) {
            parents.push(item);
          } else {
            if (!Array.isArray(repliesByParent[item.parentId])) repliesByParent[item.parentId] = [];
            repliesByParent[item.parentId].push(item);
          }
        }

        parents.sort(function (a, b) { return Number(b.createdAt || 0) - Number(a.createdAt || 0); });
        var parentIds = Object.keys(repliesByParent);
        for (var k = 0; k < parentIds.length; k++) {
          repliesByParent[parentIds[k]].sort(function (a, b) { return Number(a.createdAt || 0) - Number(b.createdAt || 0); });
        }

        var htmlParts = [];
        for (var pIdx = 0; pIdx < parents.length; pIdx++) {
          var pItem = parents[pIdx];
          var rList = repliesByParent[pItem.id] || [];
          if (pIdx > 0) {
            htmlParts.push('<div class="h-px bg-white/[0.06]"></div>');
          }
          htmlParts.push(renderCommentItemHtml(pItem, rList, ui));
        }

        listEl.innerHTML = htmlParts.join('');

        // 보존된 입력 초안 및 포커스 복원
        for (var savedId in draftValues) {
          var restoredEl = document.getElementById(savedId);
          if (restoredEl && typeof draftValues[savedId] === 'string') {
            restoredEl.value = draftValues[savedId];
          }
        }
        if (activeElId) {
          var focusEl = document.getElementById(activeElId);
          if (focusEl && typeof focusEl.focus === 'function') {
            try { focusEl.focus(); } catch (e) {}
          }
        }
      }

      // 다국어 전환 시(switchLocale) 0.01초 즉시 리렌더링 훅 노출
      window.__refreshCommentLocale__ = function () {
        var ui = getUi();
        state.translations = Object.create(null);
        var mainInput = document.getElementById('comment-input');
        if (mainInput && ui.commentPlaceholder) {
          mainInput.setAttribute('aria-label', ui.commentPlaceholder);
        }
        var nickInput = document.getElementById('comment-nickname');
        var pinInput = document.getElementById('comment-pin');
        if (nickInput) {
          nickInput.setAttribute('aria-label', ui.commentNicknameAria || '닉네임');
          if (!safeStorage.getItem(NICK_KEY)) {
            var parts = String(nickInput.value || '').split('-');
            var suffix = (parts.length > 1 && /^[0-9]{4}$/.test(parts[parts.length - 1]))
              ? parts[parts.length - 1]
              : String(Math.floor(1000 + Math.random() * 9000));
            nickInput.value = (ui.commentDefaultNickname || '생존자') + '-' + suffix;
          }
        }
        if (pinInput) {
          pinInput.setAttribute('aria-label', ui.commentPinAria || '비밀번호 (4자리)');
        }
        setConnectionIndicator(state.isOnline);
        renderFeed();
      };

      // ─── 7. Create / Edit / Delete / Report Actions ───
      function generateCommentId() {
        var rand = Math.random().toString(36).substring(2, 8);
        while (rand.length < 6) rand += '0';
        return 'c_' + Date.now() + '_' + rand;
      }

      function handleCreateComment(parentId, rawNickname, rawPin, rawContent) {
        hideAlert();
        var ui = getUi();

        // 1. Honeypot check
        var hpEl = document.getElementById('comment-hp-field');
        if (hpEl && hpEl.value) return false;

        // 2. Cooldown check
        var now = Date.now();
        var lastPost = parseInt(safeStorage.getItem(LAST_POST_KEY) || '0', 10) || 0;
        if (now - lastPost < POST_COOLDOWN_MS) {
          showAlert(ui.commentErrCooldown || '도배 방지를 위해 잠시 후 다시 작성해주세요.');
          return false;
        }

        var nickname = String(rawNickname || '').trim().slice(0, 16) || ((ui.commentDefaultNickname || '생존자') + '-' + String(now).slice(-4));
        var pin = String(rawPin || '').trim();
        var content = String(rawContent || '').trim();

        if (content.length < 2 || content.length > 300) {
          showAlert(ui.commentErrLength || '댓글 내용을 2자 이상 300자 이하로 입력해주세요.');
          return false;
        }
        if (!/^[0-9]{4}$/.test(pin)) {
          showAlert(ui.commentErrPin || '비밀번호는 숫자 4자리로 입력해주세요.');
          return false;
        }
        if (containsSpamOrUrl(nickname) || containsSpamOrUrl(content)) {
          showAlert(ui.commentErrSpam || '보안 정책상 외부 링크(URL) 및 광고·스팸 키워드는 등록할 수 없습니다.');
          return false;
        }

        var commentId = generateCommentId();
        var pinHash = computePinHash(commentId, pin);
        var newComment = {
          id: commentId,
          parentId: parentId ? String(parentId) : '',
          nickname: nickname,
          content: content,
          lang: getActiveLang(),
          createdAt: now,
          updatedAt: now,
          reports: 0,
          unsynced: true
        };

        // 낙관적 로컬 상태 반영
        state.commentsMap[commentId] = newComment;
        state.localSecrets[commentId] = pinHash;
        safeStorage.setItem('ps_csec_' + commentId, pinHash);
        safeStorage.setItem(NICK_KEY, nickname);
        safeStorage.setItem(LAST_POST_KEY, String(now));
        state.openReplyId = null;
        state.openMoreMenuId = null;
        saveCachedComments();
        renderFeed();
        notifyToast(ui.commentToastPosted || '피드백이 등록되었습니다.');

        if ((typeof navigator === 'undefined' || navigator.onLine !== false) && state.remoteApi && typeof state.remoteApi.createComment === 'function') {
          state.remoteApi.createComment(newComment, pinHash).then(function (ok) {
            if (!ok) state.pendingCreates.push({ comment: newComment, pinHash: pinHash });
          });
        } else {
          state.pendingCreates.push({ comment: newComment, pinHash: pinHash });
        }
        return true;
      }

      function executeLocalDelete(commentId) {
        var ui = getUi();
        delete state.commentsMap[commentId];
        for (var k in state.commentsMap) {
          if (Object.prototype.hasOwnProperty.call(state.commentsMap, k)) {
            if (state.commentsMap[k] && state.commentsMap[k].parentId === commentId) {
              delete state.commentsMap[k];
              safeStorage.setItem('ps_cdel_' + k, '1');
            }
          }
        }
        if (Array.isArray(state.pendingCreates) && state.pendingCreates.length > 0) {
          var nextPending = [];
          for (var pIdx = 0; pIdx < state.pendingCreates.length; pIdx++) {
            var pItem = state.pendingCreates[pIdx];
            if (pItem && pItem.comment && pItem.comment.id !== commentId && pItem.comment.parentId !== commentId) {
              nextPending.push(pItem);
            }
          }
          state.pendingCreates = nextPending;
        }
        delete state.localSecrets[commentId];
        delete state.translations[commentId];
        safeStorage.removeItem('ps_csec_' + commentId);
        safeStorage.setItem('ps_cdel_' + commentId, '1');
        state.openPinTarget = null;
        if (state.editingId === commentId) state.editingId = null;
        if (state.openReplyId === commentId) state.openReplyId = null;
        saveCachedComments();
        renderFeed();
        notifyToast(ui.commentToastDeleted || '피드백이 삭제되었습니다.');
      }

      function handleVerifyPin(commentId, inputPin) {
        hideAlert();
        var ui = getUi();
        if (!/^[0-9]{4}$/.test(String(inputPin || '').trim())) {
          showAlert(ui.commentErrPin || '비밀번호는 숫자 4자리로 입력해주세요.');
          return;
        }
        var target = state.openPinTarget;
        if (!target || target.id !== commentId) return;

        var computedHash = computePinHash(commentId, inputPin);
        var storedLocalHash = state.localSecrets[commentId] || safeStorage.getItem('ps_csec_' + commentId);

        if (storedLocalHash && storedLocalHash !== computedHash) {
          showAlert(ui.commentErrWrongPin || '비밀번호(PIN)가 일치하지 않거나 작성한 기기가 다릅니다.');
          return;
        }

        if (target.mode === 'delete') {
          var isNavigatorOnline = (typeof navigator === 'undefined' || navigator.onLine !== false);
          if (storedLocalHash && storedLocalHash === computedHash) {
            var wasUnsynced = Boolean(state.commentsMap[commentId] && state.commentsMap[commentId].unsynced);
            executeLocalDelete(commentId);
            if (isNavigatorOnline && state.remoteApi && typeof state.remoteApi.deleteComment === 'function') {
              state.remoteApi.deleteComment(commentId, computedHash, function (ok) {
                if (!ok && !wasUnsynced) {
                  state.pendingDeletes.push({ id: commentId, proofHash: computedHash });
                  savePendingMutationQueues();
                }
              });
            } else if (!wasUnsynced) {
              state.pendingDeletes.push({ id: commentId, proofHash: computedHash });
              savePendingMutationQueues();
            }
            return;
          }
          if (isNavigatorOnline && state.remoteApi && typeof state.remoteApi.deleteComment === 'function') {
            state.remoteApi.deleteComment(commentId, computedHash, function (ok) {
              if (!ok) {
                showAlert(ui.commentErrWrongPin || '비밀번호(PIN)가 일치하지 않거나 작성한 기기가 다릅니다.');
                return;
              }
              executeLocalDelete(commentId);
            });
          } else {
            showAlert(ui.commentErrWrongPin || '비밀번호(PIN)가 일치하지 않거나 작성한 기기가 다릅니다.');
          }
        } else if (target.mode === 'edit') {
          if (storedLocalHash && storedLocalHash === computedHash) {
            state.localSecrets[commentId] = computedHash;
            state.openPinTarget = null;
            state.editingId = commentId;
            renderFeed();
            return;
          }
          if (state.remoteApi && typeof state.remoteApi.verifyPin === 'function') {
            state.remoteApi.verifyPin(commentId, computedHash, function (ok) {
              if (!ok) {
                showAlert(ui.commentErrWrongPin || '비밀번호(PIN)가 일치하지 않거나 작성한 기기가 다릅니다.');
                return;
              }
              state.localSecrets[commentId] = computedHash;
              safeStorage.setItem('ps_csec_' + commentId, computedHash);
              state.openPinTarget = null;
              state.editingId = commentId;
              renderFeed();
            });
          } else {
            showAlert(ui.commentErrWrongPin || '비밀번호(PIN)가 일치하지 않거나 작성한 기기가 다릅니다.');
          }
        }
      }

      function enqueuePendingUpdate(commentItem, proofHash) {
        var replacedPending = false;
        for (var puIdx = 0; puIdx < state.pendingUpdates.length; puIdx++) {
          if (state.pendingUpdates[puIdx].comment && state.pendingUpdates[puIdx].comment.id === commentItem.id) {
            state.pendingUpdates[puIdx] = { comment: Object.assign({}, commentItem), proofHash: proofHash };
            replacedPending = true;
            break;
          }
        }
        if (!replacedPending) {
          state.pendingUpdates.push({ comment: Object.assign({}, commentItem), proofHash: proofHash });
        }
        savePendingMutationQueues();
      }

      function handleSaveEdit(commentId, newContentRaw) {
        hideAlert();
        var ui = getUi();
        var item = state.commentsMap[commentId];
        if (!item) return;

        var content = String(newContentRaw || '').trim();
        if (content.length < 2 || content.length > 300) {
          showAlert(ui.commentErrLength || '댓글 내용을 2자 이상 300자 이하로 입력해주세요.');
          return;
        }
        if (containsSpamOrUrl(content)) {
          showAlert(ui.commentErrSpam || '보안 정책상 외부 링크(URL) 및 광고·스팸 키워드는 등록할 수 없습니다.');
          return;
        }

        var proofHash = state.localSecrets[commentId] || safeStorage.getItem('ps_csec_' + commentId);
        if (!proofHash) {
          showAlert(ui.commentErrWrongPin || '비밀번호(PIN)가 일치하지 않거나 작성한 기기가 다릅니다.');
          return;
        }

        var hasLocalOwnership = Boolean(state.localSecrets[commentId] === proofHash || safeStorage.getItem('ps_csec_' + commentId) === proofHash);
        var isNavigatorOnline = (typeof navigator === 'undefined' || navigator.onLine !== false);
        var prevContent = item.content;
        var prevUpdated = item.updatedAt;
        item.content = content;
        item.updatedAt = Date.now();
        state.editingId = null;
        delete state.translations[commentId];
        saveCachedComments();
        renderFeed();

        if (hasLocalOwnership) {
          notifyToast(ui.commentToastUpdated || '피드백이 수정되었습니다.');
          if (isNavigatorOnline && state.remoteApi && typeof state.remoteApi.updateComment === 'function') {
            var itemSnapshot = Object.assign({}, item);
            state.remoteApi.updateComment(itemSnapshot, proofHash, function (ok) {
              if (!ok) {
                enqueuePendingUpdate(itemSnapshot, proofHash);
              }
            });
          } else {
            enqueuePendingUpdate(item, proofHash);
          }
          return;
        }

        if (isNavigatorOnline && state.remoteApi && typeof state.remoteApi.updateComment === 'function') {
          state.remoteApi.updateComment(item, proofHash, function (ok) {
            if (!ok) {
              item.content = prevContent;
              item.updatedAt = prevUpdated;
              saveCachedComments();
              renderFeed();
              showAlert(ui.commentErrWrongPin || '비밀번호(PIN)가 일치하지 않거나 작성한 기기가 다릅니다.');
              return;
            }
            notifyToast(ui.commentToastUpdated || '피드백이 수정되었습니다.');
          });
        } else {
          notifyToast(ui.commentToastUpdated || '피드백이 수정되었습니다.');
        }
      }

      function handleReportComment(commentId) {
        var ui = getUi();
        state.openMoreMenuId = null;
        var reportKey = 'ps_creport_' + commentId;
        if (safeStorage.getItem(reportKey) === '1') {
          renderFeed();
          notifyToast(ui.commentToastReported || '신고가 접수되었습니다.');
          return;
        }
        var item = state.commentsMap[commentId];
        if (!item) return;

        safeStorage.setItem(reportKey, '1');
        item.reports = Number(item.reports || 0) + 1;
        saveCachedComments();
        renderFeed();
        notifyToast(ui.commentToastReported || '신고가 접수되었습니다.');

        if (state.remoteApi && typeof state.remoteApi.reportComment === 'function') {
          state.remoteApi.reportComment(item);
        }
      }

      // ─── 8. Phase 1 Initialization (Zero-Dependency Local Setup) ───
      function initPhase1() {
        loadCachedComments();

        var nickInput = document.getElementById('comment-nickname');
        var savedNick = safeStorage.getItem(NICK_KEY);
        if (nickInput) {
          if (savedNick) {
            nickInput.value = savedNick;
          } else {
            var ui = getUi();
            var suffix = String(Math.floor(1000 + Math.random() * 9000));
            var generated = (ui.commentDefaultNickname || '생존자') + '-' + suffix;
            nickInput.value = generated;
          }
        }

        var mainInput = document.getElementById('comment-input');
        var charCountEl = document.getElementById('comment-char-count');
        var submitBtn = document.getElementById('btn-submit-comment');
        var pinInput = document.getElementById('comment-pin');
        var closeAlertBtn = document.getElementById('btn-close-comment-alert');

        if (closeAlertBtn) {
          closeAlertBtn.addEventListener('click', hideAlert);
        }

        if (mainInput && charCountEl) {
          mainInput.addEventListener('input', function () {
            charCountEl.textContent = mainInput.value.length + '/300';
          });
          mainInput.addEventListener('keydown', function (e) {
            if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
              e.preventDefault();
              if (submitBtn) submitBtn.click();
            }
          });
        }

        if (submitBtn) {
          submitBtn.addEventListener('click', function () {
            var nVal = nickInput ? nickInput.value : '';
            var pVal = pinInput ? pinInput.value : '';
            var cVal = mainInput ? mainInput.value : '';
            var ok = handleCreateComment('', nVal, pVal, cVal);
            if (ok && mainInput && charCountEl) {
              mainInput.value = '';
              charCountEl.textContent = '0/300';
            }
          });
        }

        // 외부 영역 클릭 시 더보기(⋯) 메뉴 및 PIN 팝오버 자동 닫기
        document.addEventListener('click', function (e) {
          if (!state.openMoreMenuId && !state.openPinTarget) return;
          var targetEl = e.target && e.target.closest ? e.target : null;
          var clickedAction = targetEl ? targetEl.closest('[data-comment-action]') : null;
          var clickedPopover = targetEl ? targetEl.closest('[data-pin-popover]') : null;
          if (!clickedAction && !clickedPopover) {
            state.openMoreMenuId = null;
            state.openPinTarget = null;
            renderFeed();
          }
        });

        var threadListEl = document.getElementById('comment-thread-list');
        if (threadListEl) {
          threadListEl.addEventListener('keydown', function (e) {
            var t = e.target;
            if (!t || !t.id) return;
            if (e.key === 'Escape') {
              if (state.openMoreMenuId || state.openPinTarget || state.openReplyId || state.editingId) {
                state.openMoreMenuId = null;
                state.openPinTarget = null;
                state.openReplyId = null;
                state.editingId = null;
                renderFeed();
              }
              return;
            }
            if (t.id.indexOf('pin-verify-input-') === 0 && e.key === 'Enter') {
              e.preventDefault();
              var pinCid = t.id.replace('pin-verify-input-', '');
              handleVerifyPin(pinCid, t.value || '');
            } else if (t.id.indexOf('reply-textarea-') === 0 && (e.ctrlKey || e.metaKey) && e.key === 'Enter') {
              e.preventDefault();
              var repCid = t.id.replace('reply-textarea-', '');
              var rNickEl = document.getElementById('reply-nick-' + repCid);
              var rPinEl = document.getElementById('reply-pin-' + repCid);
              handleCreateComment(
                repCid,
                rNickEl ? rNickEl.value : '',
                rPinEl ? rPinEl.value : (pinInput ? pinInput.value : ''),
                t.value || ''
              );
            } else if (t.id.indexOf('edit-textarea-') === 0 && (e.ctrlKey || e.metaKey) && e.key === 'Enter') {
              e.preventDefault();
              var editCid = t.id.replace('edit-textarea-', '');
              handleSaveEdit(editCid, t.value || '');
            }
          });

          threadListEl.addEventListener('click', function (e) {
            var btn = e.target.closest('[data-comment-action]');
            if (!btn) return;
            var action = btn.getAttribute('data-comment-action');
            var cId = btn.getAttribute('data-comment-id');
            if (!cId) return;

            if (action === 'toggle-more') {
              e.stopPropagation();
              state.openMoreMenuId = (state.openMoreMenuId === cId) ? null : cId;
              renderFeed();
            } else if (action === 'toggle-reply') {
              state.openReplyId = (state.openReplyId === cId) ? null : cId;
              state.openMoreMenuId = null;
              state.openPinTarget = null;
              renderFeed();
            } else if (action === 'submit-reply') {
              var rTextEl = document.getElementById('reply-textarea-' + cId);
              var rNickEl = document.getElementById('reply-nick-' + cId);
              var rPinEl = document.getElementById('reply-pin-' + cId);
              handleCreateComment(
                cId,
                rNickEl ? rNickEl.value : '',
                rPinEl ? rPinEl.value : (pinInput ? pinInput.value : ''),
                rTextEl ? rTextEl.value : ''
              );
            } else if (action === 'translate') {
              var item = state.commentsMap[cId];
              if (!item) return;
              state.openMoreMenuId = null;
              var cur = state.translations[cId];
              if (cur && cur.loading) return;
              if (cur && cur.visible) {
                cur.visible = false;
                renderFeed();
                return;
              }
              state.translations[cId] = { visible: true, loading: true, text: '' };
              renderFeed();
              var requestedLang = getActiveLang();
              translateCommentText(cId, item.content, item.lang, requestedLang, item.updatedAt, function (translatedText, ok) {
                if (!state.commentsMap[cId] || getActiveLang() !== requestedLang) return;
                if (!ok || !translatedText) {
                  delete state.translations[cId];
                  renderFeed();
                  notifyToast(getUi().commentOfflineNotice || '오프라인 상태여서 번역을 완료하지 못했습니다.');
                  return;
                }
                state.translations[cId] = { visible: true, loading: false, text: translatedText };
                renderFeed();
              });
            } else if (action === 'open-pin') {
              var mode = btn.getAttribute('data-pin-mode') || 'edit';
              state.openMoreMenuId = null;
              if (state.openPinTarget && state.openPinTarget.id === cId && state.openPinTarget.mode === mode) {
                state.openPinTarget = null;
              } else {
                state.openPinTarget = { id: cId, mode: mode };
              }
              state.editingId = null;
              renderFeed();
            } else if (action === 'close-pin') {
              state.openPinTarget = null;
              renderFeed();
            } else if (action === 'confirm-pin') {
              var vInput = document.getElementById('pin-verify-input-' + cId);
              handleVerifyPin(cId, vInput ? vInput.value : '');
            } else if (action === 'cancel-edit') {
              state.editingId = null;
              renderFeed();
            } else if (action === 'save-edit') {
              var eArea = document.getElementById('edit-textarea-' + cId);
              handleSaveEdit(cId, eArea ? eArea.value : '');
            } else if (action === 'report') {
              handleReportComment(cId);
            }
          });
        }

        renderFeed();
      }

      initPhase1();

      // ─── 9. Phase 2 Remote Firebase Realtime Database Sync ───
      if (!config || !config.apiKey || config.disabled || config.apiKey.indexOf('your_') === 0) {
        setConnectionIndicator(false);
        return;
      }

      var remoteSyncStarted = false;
      function connectRemoteComments() {
        if (remoteSyncStarted) return;
        if (typeof navigator !== 'undefined' && navigator.onLine === false) {
          setConnectionIndicator(false);
          return;
        }
        remoteSyncStarted = true;

      Promise.all([
        import('https://www.gstatic.com/firebasejs/11.4.0/firebase-app.js'),
        import('https://www.gstatic.com/firebasejs/11.4.0/firebase-database.js')
      ]).then(function (modules) {
        var appMod = modules[0];
        var dbMod = modules[1];
        var app = (appMod.getApps && appMod.getApps().length > 0)
          ? appMod.getApps()[0]
          : appMod.initializeApp(config);
        var db = dbMod.getDatabase(app);
        var ref = dbMod.ref;
        var onValue = dbMod.onValue;
        var update = dbMod.update;
        var runTransaction = dbMod.runTransaction;

        function clearVerifiedHash(commentId) {
          var clr = {};
          clr['comment_secrets/' + pid + '/' + commentId + '/verifiedHash'] = null;
          return update(ref(db), clr).catch(function () {});
        }

        state.remoteApi = {
          createComment: function (commentObj, pinHash) {
            var updates = {};
            updates['protocol_comments/' + pid + '/' + commentObj.id] = {
              id: commentObj.id,
              parentId: commentObj.parentId,
              nickname: commentObj.nickname,
              content: commentObj.content,
              lang: commentObj.lang,
              createdAt: commentObj.createdAt,
              updatedAt: commentObj.updatedAt,
              reports: 0
            };
            updates['comment_secrets/' + pid + '/' + commentObj.id + '/pinHash'] = pinHash;
            return update(ref(db), updates)
              .then(function () {
                if (state.commentsMap[commentObj.id]) {
                  delete state.commentsMap[commentObj.id].unsynced;
                  saveCachedComments();
                }
                return true;
              })
              .catch(function (err) {
                console.warn('[SurvivalProtocol Comments] Remote comment write skipped/failed:', err);
                return false;
              });
          },
          verifyPin: function (commentId, proofHash, cb) {
            var secretUpdate = {};
            secretUpdate['comment_secrets/' + pid + '/' + commentId + '/verifiedHash'] = proofHash;
            return update(ref(db), secretUpdate)
              .then(function () {
                return clearVerifiedHash(commentId);
              })
              .then(function () { if (cb) cb(true); return true; })
              .catch(function () {
                return clearVerifiedHash(commentId).then(function () {
                  if (cb) cb(false);
                  return false;
                });
              });
          },
          updateComment: function (commentObj, proofHash, cb) {
            var atomicUpdate = {};
            atomicUpdate['comment_secrets/' + pid + '/' + commentObj.id + '/verifiedHash'] = proofHash;
            atomicUpdate['protocol_comments/' + pid + '/' + commentObj.id] = {
              id: commentObj.id,
              parentId: commentObj.parentId,
              nickname: commentObj.nickname,
              content: commentObj.content,
              lang: commentObj.lang,
              createdAt: commentObj.createdAt,
              updatedAt: commentObj.updatedAt,
              reports: Number(commentObj.reports || 0)
            };
            return update(ref(db), atomicUpdate)
              .then(function () {
                return clearVerifiedHash(commentObj.id);
              })
              .then(function () { if (cb) cb(true); return true; })
              .catch(function (err) {
                // 잔존 verifiedHash 정리 후 단일 원자적 재시도 또는 로컬 전용 댓글 원격 생성 폴백
                return clearVerifiedHash(commentObj.id).then(function () {
                  return update(ref(db), atomicUpdate)
                    .then(function () { return clearVerifiedHash(commentObj.id); })
                    .then(function () { if (cb) cb(true); return true; })
                    .catch(function () {
                      var fallbackUpdates = {};
                      fallbackUpdates['comment_secrets/' + pid + '/' + commentObj.id + '/pinHash'] = proofHash;
                      fallbackUpdates['protocol_comments/' + pid + '/' + commentObj.id] = atomicUpdate['protocol_comments/' + pid + '/' + commentObj.id];
                      return update(ref(db), fallbackUpdates)
                        .then(function () { if (cb) cb(true); return true; })
                        .catch(function () {
                          console.warn('[SurvivalProtocol Comments] Remote update failed:', err);
                          if (cb) cb(false);
                          return false;
                        });
                    });
                });
              });
          },
          deleteComment: function (commentId, proofHash, cb) {
            var atomicDelete = {};
            atomicDelete['comment_secrets/' + pid + '/' + commentId + '/verifiedHash'] = proofHash;
            atomicDelete['protocol_comments/' + pid + '/' + commentId] = null;
            return update(ref(db), atomicDelete)
              .then(function () {
                return clearVerifiedHash(commentId);
              })
              .then(function () { if (cb) cb(true); return true; })
              .catch(function (err) {
                return clearVerifiedHash(commentId).then(function () {
                  return update(ref(db), atomicDelete)
                    .then(function () { return clearVerifiedHash(commentId); })
                    .then(function () { if (cb) cb(true); return true; })
                    .catch(function () {
                      console.warn('[SurvivalProtocol Comments] Remote delete failed:', err);
                      if (cb) cb(false);
                      return false;
                    });
                });
              });
          },
          reportComment: function (commentObj) {
            if (!commentObj || !commentObj.id) return Promise.resolve(false);
            var reportRef = ref(db, 'protocol_comments/' + pid + '/' + commentObj.id);
            if (typeof runTransaction === 'function') {
              return runTransaction(reportRef, function (curr) {
                if (!curr || typeof curr !== 'object') return curr;
                return Object.assign({}, curr, { reports: (Number(curr.reports) || 0) + 1 });
              }).catch(function () { return false; });
            }
            var updates = {};
            updates['protocol_comments/' + pid + '/' + commentObj.id + '/reports'] = Number(commentObj.reports || 1);
            return update(ref(db), updates).catch(function () { return false; });
          }
        };

        function flushPendingMutations() {
          if (!state.remoteApi) return Promise.resolve();
          var chain = Promise.resolve();

          if (state.pendingCreates.length > 0) {
            var createQueue = state.pendingCreates.slice();
            createQueue.forEach(function (item) {
              chain = chain.then(function () {
                return state.remoteApi.createComment(item.comment, item.pinHash).then(function (ok) {
                  if (ok) {
                    state.pendingCreates = state.pendingCreates.filter(function (q) {
                      return !(q && q.comment && q.comment.id === item.comment.id);
                    });
                  }
                });
              });
            });
          }

          if (state.pendingUpdates.length > 0) {
            var updQueue = state.pendingUpdates.slice();
            updQueue.forEach(function (updItem) {
              if (!updItem || !updItem.comment || !updItem.proofHash || safeStorage.getItem('ps_cdel_' + updItem.comment.id) === '1') {
                state.pendingUpdates = state.pendingUpdates.filter(function (q) { return q !== updItem; });
                return;
              }
              chain = chain.then(function () {
                return state.remoteApi.updateComment(updItem.comment, updItem.proofHash).then(function (ok) {
                  if (ok) {
                    state.pendingUpdates = state.pendingUpdates.filter(function (q) {
                      return !(q && q.comment && q.comment.id === updItem.comment.id && q.comment.updatedAt === updItem.comment.updatedAt);
                    });
                    savePendingMutationQueues();
                  }
                });
              });
            });
          }

          if (state.pendingDeletes.length > 0) {
            var delQueue = state.pendingDeletes.slice();
            delQueue.forEach(function (delItem) {
              if (!delItem || !delItem.id || !delItem.proofHash) {
                state.pendingDeletes = state.pendingDeletes.filter(function (q) { return q !== delItem; });
                return;
              }
              chain = chain.then(function () {
                return state.remoteApi.deleteComment(delItem.id, delItem.proofHash).then(function (ok) {
                  if (ok) {
                    state.pendingDeletes = state.pendingDeletes.filter(function (q) {
                      return !(q && q.id === delItem.id);
                    });
                    savePendingMutationQueues();
                  }
                });
              });
            });
          }

          return chain.then(function () {
            savePendingMutationQueues();
          });
        }
        state.flushPending = flushPendingMutations;

        // 대기열 직렬 플러시 완료 후 원격 DB 스냅샷 병합 (오프라인 수정/삭제 덮어쓰기 방지)
        flushPendingMutations().catch(function () {}).finally(function () {
          var commentsRef = ref(db, 'protocol_comments/' + pid);
          onValue(commentsRef, function (snap) {
            state.hasRemoteLoaded = true;
            setConnectionIndicator(true);
            var remoteMap = (snap && snap.exists() && snap.val() && typeof snap.val() === 'object') ? snap.val() : {};
            var pendingDeleteIds = Object.create(null);
            for (var pdIdx = 0; pdIdx < state.pendingDeletes.length; pdIdx++) {
              if (state.pendingDeletes[pdIdx] && state.pendingDeletes[pdIdx].id) {
                pendingDeleteIds[state.pendingDeletes[pdIdx].id] = true;
              }
            }
            var nextMap = Object.create(null);
            for (var rk in remoteMap) {
              if (Object.prototype.hasOwnProperty.call(remoteMap, rk)) {
                if (safeStorage.getItem('ps_cdel_' + rk) !== '1' && !pendingDeleteIds[rk]) {
                  nextMap[rk] = remoteMap[rk];
                }
              }
            }
            // 미동기화(pendingUpdates) 수정분이 남아있는 경우 로컬 최신 내용 우선 보존
            for (var puIdx2 = 0; puIdx2 < state.pendingUpdates.length; puIdx2++) {
              var pUpd = state.pendingUpdates[puIdx2];
              if (pUpd && pUpd.comment && pUpd.comment.id && !pendingDeleteIds[pUpd.comment.id] && safeStorage.getItem('ps_cdel_' + pUpd.comment.id) !== '1') {
                nextMap[pUpd.comment.id] = pUpd.comment;
              }
            }
            // 로컬에만 남아있던 미동기화(unsynced) 본인 작성 댓글만 원격 DB에 백업 동기화 및 유지
            for (var lk in state.commentsMap) {
              if (Object.prototype.hasOwnProperty.call(state.commentsMap, lk)) {
                var localItem = state.commentsMap[lk];
                var localSec = safeStorage.getItem('ps_csec_' + lk);
                if (localItem && localItem.unsynced && localSec && !nextMap[lk] && !pendingDeleteIds[lk] && safeStorage.getItem('ps_cdel_' + lk) !== '1') {
                  nextMap[lk] = localItem;
                  state.remoteApi.createComment(localItem, localSec);
                }
              }
            }
            state.commentsMap = nextMap;
            saveCachedComments();
            renderFeed();
          }, function () {
            remoteSyncStarted = false;
            setConnectionIndicator(false);
          }, { onlyOnce: true });
        });
      }).catch(function () {
        // 오프라인 / 방화벽 차단 시 로컬 캐시 모드로 무결성 유지
        remoteSyncStarted = false;
        setConnectionIndicator(false);
      });
      }

      if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
        window.addEventListener('online', function () {
          if (state.remoteApi && typeof state.flushPending === 'function') {
            setConnectionIndicator(true);
            state.flushPending().catch(function () {});
          }
          connectRemoteComments();
        });
        window.addEventListener('offline', function () {
          setConnectionIndicator(false);
        });
      }
      connectRemoteComments();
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
  function getActiveUiStrings() {
    var activeLang = document.documentElement.lang || 'ko';
    return (window.__UI_STRINGS__ && window.__UI_STRINGS__[activeLang]) || (window.__UI_STRINGS__ && window.__UI_STRINGS__['ko']) || {};
  }

  function showToast(msg) {
    var toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.remove('hidden');
    if (window.__toastTimer__) clearTimeout(window.__toastTimer__);
    window.__toastTimer__ = setTimeout(function() { toast.classList.add('hidden'); }, 2500);
  }
  window.showToast = showToast;

  document.addEventListener('click', function(e) {
    var target = e.target && e.target.closest ? e.target.closest('[data-action]') : null;
    if (!target) return;
    var action = target.getAttribute('data-action');
    if (action === 'toggle-theme' && typeof toggleTheme === 'function') {
      toggleTheme();
    } else if (action === 'save-offline') {
      var ui = getActiveUiStrings();
      showToast(ui.toastOfflineSaved || '문서를 인쇄하거나 PDF로 저장합니다.');
      window.print();
    } else if (action === 'share-protocol') {
      var uiShare = getActiveUiStrings();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(window.location.href).catch(function() {});
      }
      showToast(uiShare.toastCopied || '링크가 복사되었습니다.');
    }
  });

  document.addEventListener('change', function(e) {
    if (e.target && e.target.hasAttribute && e.target.hasAttribute('data-material') && typeof updateChecklist === 'function') {
      updateChecklist();
    }
  });

  document.documentElement.removeAttribute('data-fouc');
})();
