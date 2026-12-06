/**
 * [i18n Layer]
 * 지원 언어 정의 및 메타데이터
 */
                                                                                

                             
                        
               
                     
               
 

export const SUPPORTED_LOCALES                                      = {
  ko: { code: 'ko', name: 'Korean', nativeName: '한국어', flag: '🇰🇷' },
  en: { code: 'en', name: 'English', nativeName: 'English', flag: '🇺🇸' },
  ja: { code: 'ja', name: 'Japanese', nativeName: '日本語', flag: '🇯🇵' },
  es: { code: 'es', name: 'Spanish', nativeName: 'Español', flag: '🇪🇸' },
  de: { code: 'de', name: 'German', nativeName: 'Deutsch', flag: '🇩🇪' },
  pt: { code: 'pt', name: 'Portuguese', nativeName: 'Português', flag: '🇧🇷' },
  'zh-TW': { code: 'zh-TW', name: 'Traditional Chinese', nativeName: '繁體中文', flag: '🇹🇼' },
};

export const DEFAULT_LOCALE                  = 'ko';

/**
 * 클라이언트 명시적 ?lang= 파라미터 검증 스니펫 (Head FOUC 차단 및 Runtime 공통 SSOT)
 * (hreflang="ko" 단일 정적 아키텍처에 따라 명시적 언어 전환 파라미터가 없으면 기본 한국어('ko') 유지)
 */
export const CLIENT_LOCALE_DETECTOR_BODY = `
  try { localStorage.removeItem('archive0_locale'); } catch(e) {}
  var urlParams = new URLSearchParams(window.location.search);
  var rawLang = urlParams.get('lang');
  var allowed = { ko: 1, en: 1, ja: 1, es: 1, de: 1, pt: 1, 'zh-TW': 1 };
  var lang = (rawLang && allowed[rawLang]) ? rawLang : 'ko';
`.trim();
