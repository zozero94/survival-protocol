import type { ProtocolCategory } from '../types/protocol.types.ts';
import type { SupportedLocale } from '../i18n/locales.ts';

export interface CategoryEditorialInfo {
  slug: string;
  label: string;
  shortDesc: string;
  overview: string;
}

const KO_CATEGORY_META: Record<ProtocolCategory, CategoryEditorialInfo> = {
  FOOD: {
    slug: 'food',
    label: '식수·식량',
    shortDesc: '정수·살균·비상 급수·식재료 보관',
    overview:
      '단수와 정전, 야외 고립 상황에서 마실 물을 안전하게 구하고 식재료 변질을 늦추는 방법을 모았습니다. 정수·살균·비상 급수부터 식중독을 피하는 보관·선별 기준까지 순서대로 따라 할 수 있는 실전 가이드를 확인해 보세요.',
  },
  SHELTER: {
    slug: 'shelter',
    label: '체온·은신',
    shortDesc: '보온·난방·화재 연기 차단·대피',
    overview:
      '한파 정전, 실내 화재, 폭풍과 강풍 속에서 체온을 지키고 안전한 대피 공간을 확보하는 요령을 정리했습니다. 일산화탄소 중독과 저체온증을 예방하면서 주변 물건으로 열 손실을 줄이는 방법을 안내합니다.',
  },
  TOOLS: {
    slug: 'tools',
    label: '도구·탈출',
    shortDesc: '비상 탈출·도구 활용·구조 신호',
    overview:
      '침수된 차량이나 건물 내부의 위험한 상황에서 빠져나오고, 비상 시 필요한 기본 도구와 운반 수단을 만드는 절차를 담았습니다. 힘과 부상을 줄이면서 침착하게 대피 경로와 구조를 확보하는 방법을 다룹니다.',
  },
  MATERIALS: {
    slug: 'materials',
    label: '보수·물자',
    shortDesc: '배관·외풍 차단·통신·비상 물자 관리',
    overview:
      '갑작스러운 누수와 유리 파손, 장시간 정전 시 스마트폰 배터리 절약과 집 안 임시 보수 요령을 모았습니다. 평상시에 점검할 비상 물자 관리법과 위기 직후 피해를 줄이는 응급 조치 방법을 확인하세요.',
  },
  MEDICINE: {
    slug: 'medicine',
    label: '응급·위생',
    shortDesc: '지혈·부목·감염 예방·비상 위생',
    overview:
      '전문 구급 인력이 도착하기 전까지 출혈과 화상, 골절, 탈수, 열사병을 악화시키지 않도록 돕는 기초 응급처치와 단수 시 위생 관리 수칙을 정리했습니다. 실제 응급 상황에서는 반드시 119 신고를 최우선으로 해 주세요.',
  },
};

const EN_CATEGORY_META: Record<ProtocolCategory, CategoryEditorialInfo> = {
  FOOD: {
    slug: 'food',
    label: 'Water & Food',
    shortDesc: 'Purification, storage, rationing',
    overview: 'Practical guides on securing safe drinking water, preventing food spoilage during outages, and managing emergency nutrition step by step.',
  },
  SHELTER: {
    slug: 'shelter',
    label: 'Warmth & Shelter',
    shortDesc: 'Insulation, heat, smoke safety',
    overview: 'Guidance for preserving body heat during winter outages, reducing indoor drafts, preventing carbon monoxide exposure, and choosing safe shelter.',
  },
  TOOLS: {
    slug: 'tools',
    label: 'Tools & Escape',
    shortDesc: 'Egress, basic tools, signaling',
    overview: 'Step-by-step instructions for escaping hazardous environments, creating basic makeshift gear, and signaling for rescue safely.',
  },
  MATERIALS: {
    slug: 'materials',
    label: 'Repairs & Supplies',
    shortDesc: 'Leaks, power saving, reserves',
    overview: 'Emergency home sealing, phone battery preservation, leak control, and practical supply management during prolonged service disruptions.',
  },
  MEDICINE: {
    slug: 'medicine',
    label: 'First Aid & Hygiene',
    shortDesc: 'Bleeding, splints, sanitation',
    overview: 'Basic first-aid stabilization and outage sanitation practices to prevent infection while awaiting professional emergency responders.',
  },
};

const LOCALE_CATEGORY_LABELS: Partial<Record<SupportedLocale, Record<ProtocolCategory, string>>> = {
  ko: { FOOD: '식수·식량', SHELTER: '체온·은신', TOOLS: '도구·탈출', MATERIALS: '보수·물자', MEDICINE: '응급·위생' },
  en: { FOOD: 'Water & Food', SHELTER: 'Warmth & Shelter', TOOLS: 'Tools & Escape', MATERIALS: 'Repairs & Supplies', MEDICINE: 'First Aid & Hygiene' },
  ja: { FOOD: '水・食料', SHELTER: '保温・避難', TOOLS: '道具・脱出', MATERIALS: '補修・物資', MEDICINE: '応急・衛生' },
  es: { FOOD: 'Agua y comida', SHELTER: 'Abrigo y calor', TOOLS: 'Herramientas', MATERIALS: 'Reparaciones', MEDICINE: 'Primeros auxilios' },
  de: { FOOD: 'Wasser & Nahrung', SHELTER: 'Schutz & Wärme', TOOLS: 'Werkzeuge', MATERIALS: 'Reparatur', MEDICINE: 'Erste Hilfe' },
  pt: { FOOD: 'Água e alimentos', SHELTER: 'Abrigo e calor', TOOLS: 'Ferramentas', MATERIALS: 'Reparos', MEDICINE: 'Primeiros socorros' },
  'zh-TW': { FOOD: '飲水・糧食', SHELTER: '保暖・避難', TOOLS: '工具・脫困', MATERIALS: '修補・物資', MEDICINE: '急救・衛生' },
};

export function getCategoryEditorialMeta(
  category: ProtocolCategory,
  locale: SupportedLocale = 'ko'
): CategoryEditorialInfo {
  if (locale === 'ko') return KO_CATEGORY_META[category];
  const base = EN_CATEGORY_META[category];
  const label = LOCALE_CATEGORY_LABELS[locale]?.[category] || base.label;
  return { ...base, label };
}
