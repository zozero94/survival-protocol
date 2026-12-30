import { getThemeRuntimeScript } from './theme.state.ts';
import { getChecklistRuntimeScript } from './checklist.state.ts';
import { getLangSwitcherUxScript } from './locale.state.ts';
import { getPwaRuntimeScript } from './pwa.state.ts';
import { getSearchRuntimeScript } from './search.state.ts';
import { getCrosslinkRuntimeScript } from './crosslink.state.ts';
import { getFirebaseRuntimeScript } from './firebase.state.ts';
import { getCommentRuntimeScript } from './comment.state.ts';
import { getFeedRuntimeScript } from './feed.state.ts';

/**
 * [Runtime Asset Bundles]
 * 상세/피드/정책 페이지의 대용량 인라인 <script>(기존 ~185KB/페이지)를
 * 캐싱 가능한 외부 JS 파일(/assets/*.js)로 분리해 HTML 본문 비중을 대폭 높인다.
 */
export function buildProtocolRuntimeJs(): string {
  return `/* 재난에서 살아남기 상세 페이지 런타임 번들 */
${getThemeRuntimeScript()}
${getChecklistRuntimeScript()}
${getPwaRuntimeScript()}
${getSearchRuntimeScript()}
${getCrosslinkRuntimeScript()}
${getFirebaseRuntimeScript('protocol')}
${getCommentRuntimeScript()}
${getLangSwitcherUxScript()}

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
`;
}

export function buildFeedRuntimeJs(): string {
  return `/* 재난에서 살아남기 피드/카테고리 아카이브 런타임 번들 */
${getThemeRuntimeScript()}
${getPwaRuntimeScript()}
${getSearchRuntimeScript()}
${getCrosslinkRuntimeScript()}
${getFirebaseRuntimeScript('feed')}
${getFeedRuntimeScript()}
${getLangSwitcherUxScript()}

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
`;
}

export function buildPolicyRuntimeJs(): string {
  return `/* 재난에서 살아남기 운영 안내·404 런타임 번들 */
${getPwaRuntimeScript()}
${getSearchRuntimeScript()}
${getLangSwitcherUxScript()}
`;
}
