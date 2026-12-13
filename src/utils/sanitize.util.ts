/**
 * [Utils Layer]
 * XSS 방어, HTML Entity 인코딩, 인라인 스크립트 JSON 이스케이프 및 파일/URL 검증 유틸리티
 */
export function escapeHtml(str: string): string {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * HTML <script> 블록 내부에 안전하게 JSON을 임베딩하기 위한 직렬화 (<, >, U+2028, U+2029 이스케이프)
 */
export function escapeJsonForScript(value: unknown): string {
  const json = JSON.stringify(value) ?? 'null';
  return json
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

/**
 * 로컬 정적 이미지 등 자산 파일명 안전성 검증 (경로 탐색 및 특수문자 차단)
 */
export function isSafeAssetFileName(name?: string): boolean {
  if (!name || typeof name !== 'string') return false;
  if (name.includes('..')) return false;
  return /^[a-zA-Z0-9._-]+$/.test(name);
}

/**
 * 인라인 링크 href 허용 스킴 검증 (http:, https:, /, # 만 허용)
 */
export function isSafeHref(url: string): boolean {
  if (!url || typeof url !== 'string') return false;
  return /^(?:https?:\/\/|\/(?![\/\\])|#)/i.test(url.trim());
}
