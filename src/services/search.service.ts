import Fuse, { type IFuseOptions } from 'fuse.js';
import fs from 'node:fs';
import path from 'node:path';
import { FEED_CATEGORY_KEYS, type FeedCategoryKey, type Protocol, type ProtocolCategory } from '../types/protocol.types.ts';
import type { SupportedLocale } from '../i18n/locales.ts';
import { getLocalizedPath } from '../i18n/locales.ts';
import { extractChosung, isPureChosung, cleanSearchText } from '../utils/hangul.util.ts';
import { UI_STRINGS } from '../i18n/ui-strings.ts';
import { isSafeAssetFileName } from '../utils/sanitize.util.ts';

/**
 * [Data Layer]
 * 검색 전용 경량 슬림 인덱스 문서
 * 대용량 SVG 벡터 도면, 실사 이미지, 타임스탬프 등을 완전 배제하여
 * 메모리 80% 이상 절감 및 100% 오프라인 고속 탐색을 지원한다.
 */

export interface SearchDocument {
  id: string;               // "PR-01"
  url: string;              // "/protocol-01"
  category: ProtocolCategory;
  categoryName: string;     // "[물·식량·보존]"
  title: string;            // "흙탕물을 깨끗한 식수로 바꾸는 법"
  titleChosung?: string;    // "ㅎㅌㅁㅇ ㄲㄲㅎ ㅅㅅㄹ ㅂㄲㄴ ㅂ"
  summary: string;          // 요약문
  summaryChosung?: string;  // 요약문 초성
  materials: string;        // "참나무, 고운 모래, 굵은 모래, 숯"
  materialsChosung?: string;// 재료 초성
  steps: string;            // 단계별 제목 및 본문 결합
  deepDives: string;        // 스티치 딥다이브 뱃지 및 과학적 원리
  thumbnailUrl?: string;    // "/images/pr01-outcome-diagram.webp" (레거시 폴백: "/svgs/pr01-outcome.svg")
  timeRequired?: string;    // "30분"
  successRate?: string;     // "90%"
}

export interface SearchResultItem {
  id: string;
  url: string;
  category: string;
  categoryName: string;
  title: string;
  titleHighlighted: string;
  snippet: string;
  score: number;
}

export const REGULAR_FUSE_OPTIONS: IFuseOptions<SearchDocument> = {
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
    { name: 'categoryName', weight: 0.05 },
  ],
};

export const CHOSUNG_FUSE_OPTIONS: IFuseOptions<SearchDocument> = {
  includeMatches: true,
  includeScore: true,
  threshold: 0.25,
  ignoreLocation: true,
  minMatchCharLength: 1,
  keys: [
    { name: 'titleChosung', weight: 0.50 },
    { name: 'summaryChosung', weight: 0.30 },
    { name: 'materialsChosung', weight: 0.20 },
  ],
};

interface FuseCacheEntry {
  length: number;
  firstId: string;
  lastId: string;
  scopedCache: Map<string, Fuse<SearchDocument>>;
  resultCache: Map<string, SearchResultItem[]>;
}

/**
 * [Service Layer]
 * 클라이언트 및 서버 공용 인메모리 검색 엔진 서비스
 */
export class SearchService {
  private static readonly MAX_RESULT_CACHE_SIZE = 128;
  private static readonly fuseCache = new WeakMap<SearchDocument[], FuseCacheEntry>();
  /**
   * 원본 프로토콜 배열로부터 검색 전용 슬림 인덱스를 추출·구축한다.
   */
  public static buildSlimIndex(
    protocols: Protocol[],
    locale: SupportedLocale = 'ko'
  ): SearchDocument[] {
    return protocols.map((p) => {
      const num = p.protocolId.replace(/\D/g, '').padStart(2, '0');
      const url = getLocalizedPath(`/protocol-${num}`, locale);

      const cleanTitle = cleanSearchText(p.title);
      const cleanSummary = cleanSearchText(p.summary);

      const matList = (p.materials || [])
        .map((m) => cleanSearchText((m.name || '').replace(/\s*[（(].*?[)）]\s*/g, '')))
        .filter(Boolean)
        .join(', ');
      const stepTextList = (p.steps || [])
        .map((s) => `${cleanSearchText(s.title)} ${cleanSearchText(s.description)} ${cleanSearchText(s.actionNote || '')}`)
        .join(' ');

      const deepDivesList = (p.steps || [])
        .filter((s) => s.deepDive)
        .map((s) => {
          const specsText = (s.deepDive?.fieldSpecs || [])
            .map((fs) => {
              const traitsStr = (fs.traits || []).map((t) => `${cleanSearchText(t.label)} ${cleanSearchText(t.value)}`).join(' ');
              return `${cleanSearchText(fs.name)} ${cleanSearchText(fs.scientificName || '')} ${traitsStr} ${cleanSearchText(fs.fieldUse || '')}`;
            })
            .join(' ');
          return `${cleanSearchText(s.deepDive?.badge || '')} ${cleanSearchText(s.deepDive?.title || '')} ${cleanSearchText(s.deepDive?.text || '')} ${specsText}`.trim();
        })
        .join(' ');

      const ui = UI_STRINGS[locale] || UI_STRINGS.ko;
      const catKey = (`cat_${p.category}`) as keyof typeof ui;
      const categoryName = (ui[catKey] as string) || `[${p.category}]`;

      // 호버 프리뷰 썸네일 경로 추출 (초경량 방안 A+ WebP 도면 우선, 미존재 시 레거시 SVG 폴백)
      let thumbnailUrl = `/svgs/pr${num}-outcome.svg`;
      const outcomeWebp = p.outcome?.imageFileName;
      const step0Webp = p.steps?.[0]?.imageFileName;
      const outcomeSvg = p.outcome?.svgFileName;
      const step0Svg = p.steps?.[0]?.svgFileName;
      if (isSafeAssetFileName(outcomeWebp) && /\.webp$/i.test(outcomeWebp!)) {
        thumbnailUrl = `/images/${outcomeWebp}`;
      } else if (isSafeAssetFileName(step0Webp) && /\.webp$/i.test(step0Webp!)) {
        thumbnailUrl = `/images/${step0Webp}`;
      } else if (isSafeAssetFileName(outcomeSvg) && /\.svg$/i.test(outcomeSvg!)) {
        thumbnailUrl = `/svgs/${outcomeSvg}`;
      } else if (isSafeAssetFileName(step0Svg) && /\.svg$/i.test(step0Svg!)) {
        thumbnailUrl = `/svgs/${step0Svg}`;
      }

      // 물결표(~) 등 수치 범위를 보존하며 괄호 부연 설명만 제거
      const shortTime = (p.timeRequired || '')
        .replace(/<[^>]+>/g, '')
        .split(/[（(]/)[0]
        .trim();
      const shortSuccess = (p.successRate || '')
        .replace(/<[^>]+>/g, '')
        .split(/[（(]/)[0]
        .trim();

      const doc: SearchDocument = {
        id: p.protocolId,
        url,
        category: p.category,
        categoryName,
        title: cleanTitle,
        summary: cleanSummary,
        materials: matList,
        steps: stepTextList,
        deepDives: deepDivesList,
        thumbnailUrl,
        timeRequired: shortTime,
        successRate: shortSuccess,
      };

      if (locale === 'ko') {
        doc.titleChosung = extractChosung(cleanTitle);
        doc.summaryChosung = extractChosung(cleanSummary);
        doc.materialsChosung = extractChosung(matList);
      }

      return doc;
    });
  }

  /**
   * Fuse.js 인스턴스를 생성한다.
   */
  public static createFuseInstance(
    docs: SearchDocument[],
    isChosung: boolean = false
  ): Fuse<SearchDocument> {
    const options = isChosung ? CHOSUNG_FUSE_OPTIONS : REGULAR_FUSE_OPTIONS;
    return new Fuse(docs, options);
  }

  /**
   * 배열 참조별 WeakMap 엔트리를 조회·검증하고 길이·경계 ID 변동 시 새 엔트리로 무효화한다.
   */
  private static getCacheEntry(docs: SearchDocument[]): FuseCacheEntry {
    const length = docs.length;
    const firstId = docs[0]?.id ?? '';
    const lastId = docs[docs.length - 1]?.id ?? '';

    let entry = this.fuseCache.get(docs);
    if (!entry || entry.length !== length || entry.firstId !== firstId || entry.lastId !== lastId) {
      entry = {
        length,
        firstId,
        lastId,
        scopedCache: new Map<string, Fuse<SearchDocument>>(),
        resultCache: new Map<string, SearchResultItem[]>(),
      };
      this.fuseCache.set(docs, entry);
    }

    return entry;
  }

  /**
   * 배열 참조별 WeakMap + 카테고리/초성 키 Map으로 Fuse 인덱스를 재사용한다.
   */
  private static getCachedFuseInstance(
    docs: SearchDocument[],
    isChosung: boolean,
    categoryFilter: FeedCategoryKey = 'ALL'
  ): Fuse<SearchDocument> {
    const entry = this.getCacheEntry(docs);

    const cacheKey = `${categoryFilter}:${isChosung ? '1' : '0'}`;
    const cached = entry.scopedCache.get(cacheKey);
    if (cached) {
      return cached;
    }

    const scopedDocs =
      categoryFilter && categoryFilter !== 'ALL'
        ? docs.filter((d) => d.category === categoryFilter)
        : docs;
    const fuse = this.createFuseInstance(scopedDocs, isChosung);
    entry.scopedCache.set(cacheKey, fuse);
    return fuse;
  }

  /**
   * 카테고리별 전체 또는 검색 결과 건수를 집계한다.
   */
  public static countByCategory(
    docs: SearchDocument[],
    rawQuery: string = ''
  ): Record<FeedCategoryKey, number> {
    const counts = {} as Record<FeedCategoryKey, number>;
    for (const key of FEED_CATEGORY_KEYS) {
      counts[key] = 0;
    }

    const query = rawQuery.trim();
    const targetDocs = query
      ? this.getCachedFuseInstance(docs, isPureChosung(query), 'ALL')
          .search(query, { limit: docs.length })
          .map((r) => r.item)
      : docs;

    counts.ALL = targetDocs.length;
    for (const doc of targetDocs) {
      if (doc.category in counts) {
        counts[doc.category]++;
      }
    }
    return counts;
  }

  /**
   * 검색어에 따라 일반 검색 또는 초성 검색을 분기 실행하고, 선택된 카테고리로 필터링하여 반환한다.
   */
  public static search(
    docs: SearchDocument[],
    rawQuery: string,
    limit: number = 10,
    categoryFilter: FeedCategoryKey = 'ALL'
  ): SearchResultItem[] {
    const query = rawQuery.trim();

    if (!query) {
      if (!categoryFilter || categoryFilter === 'ALL') return [];
      const scopedDocs = docs.filter((d) => d.category === categoryFilter);
      return scopedDocs.slice(0, limit).map((doc) => ({
        id: doc.id,
        url: doc.url,
        category: doc.category,
        categoryName: doc.categoryName,
        title: doc.title,
        titleHighlighted: this.escapeHtml(doc.title),
        snippet: doc.summary.length > 80 ? `${this.escapeHtml(doc.summary.slice(0, 80))}...` : this.escapeHtml(doc.summary),
        score: 0,
      }));
    }

    const entry = this.getCacheEntry(docs);
    const resultKey = `${categoryFilter}:${limit}:${query}`;
    const cachedResults = entry.resultCache.get(resultKey);
    if (cachedResults) {
      return [...cachedResults];
    }

    const isChosung = isPureChosung(query);
    const fuse = this.getCachedFuseInstance(docs, isChosung, categoryFilter);
    const fuseResults = fuse.search(query, { limit });

    const items = fuseResults.map((result) => {
      const doc = result.item;
      const score = result.score ?? 1.0;
      const matches = result.matches || [];

      // 1. 제목 하이라이팅 추출
      let titleHighlighted = doc.title;
      const titleMatch = matches.find(
        (m) => m.key === 'title' || (isChosung && m.key === 'titleChosung')
      );

      if (titleMatch && titleMatch.indices && titleMatch.indices.length > 0) {
        // titleChosung 매칭의 경우 글자 수가 1:1 대응하므로 title 원본에 그대로 하이라이트 투영
        titleHighlighted = this.highlightText(doc.title, titleMatch.indices);
      } else {
        // 퍼지 일치로 놓쳤거나 직접 매칭된 경우 보조 검색
        titleHighlighted = this.highlightFallback(doc.title, query);
      }

      // 2. 스니펫 발췌 (요약문 -> 재료 -> 스텝 순으로 매칭 탐색)
      let snippet = '';
      const summaryMatch = matches.find(
        (m) => m.key === 'summary' || (isChosung && m.key === 'summaryChosung')
      );
      const materialsMatch = matches.find(
        (m) => m.key === 'materials' || (isChosung && m.key === 'materialsChosung')
      );
      const stepsMatch = matches.find((m) => m.key === 'steps');
      const deepDivesMatch = matches.find((m) => m.key === 'deepDives');

      if (summaryMatch && summaryMatch.indices && summaryMatch.indices.length > 0) {
        snippet = this.extractSnippet(doc.summary, summaryMatch.indices);
      } else if (materialsMatch && materialsMatch.indices && materialsMatch.indices.length > 0) {
        snippet = `[재료] ${this.extractSnippet(doc.materials, materialsMatch.indices)}`;
      } else if (stepsMatch && stepsMatch.indices && stepsMatch.indices.length > 0) {
        snippet = `[스텝] ${this.extractSnippet(doc.steps, stepsMatch.indices)}`;
      } else if (deepDivesMatch && deepDivesMatch.indices && deepDivesMatch.indices.length > 0) {
        snippet = `[원리] ${this.extractSnippet(doc.deepDives, deepDivesMatch.indices)}`;
      } else {
        // 매칭 정보가 없으면 기본 요약문 앞부분 발췌
        snippet = doc.summary.length > 80 ? `${doc.summary.slice(0, 80)}...` : doc.summary;
      }

      return {
        id: doc.id,
        url: doc.url,
        category: doc.category,
        categoryName: doc.categoryName,
        title: doc.title,
        titleHighlighted,
        snippet,
        score,
      };
    });

    if (entry.resultCache.size >= this.MAX_RESULT_CACHE_SIZE) {
      const oldestKey = entry.resultCache.keys().next().value;
      if (oldestKey !== undefined) {
        entry.resultCache.delete(oldestKey);
      }
    }
    entry.resultCache.set(resultKey, items);
    return [...items];
  }

  /**
   * Fuse.js 매칭 인덱스 구간을 택티컬 옐로우(#fde68a) 하이라이트 태그로 변환한다.
   */
  public static highlightText(
    text: string,
    rawIndices: readonly [number, number][]
  ): string {
    if (!text) return '';
    if (!rawIndices || rawIndices.length === 0) return this.escapeHtml(text);

    // 인덱스 정렬 및 겹치는 구간 병합
    const sorted = [...rawIndices].sort((a, b) => a[0] - b[0]);
    const merged: [number, number][] = [sorted[0]];

    for (let i = 1; i < sorted.length; i++) {
      const prev = merged[merged.length - 1];
      const cur = sorted[i];
      if (cur[0] <= prev[1] + 1) {
        prev[1] = Math.max(prev[1], cur[1]);
      } else {
        merged.push(cur);
      }
    }

    let result = '';
    let lastIndex = 0;

    for (const [start, end] of merged) {
      if (start > lastIndex) {
        result += this.escapeHtml(text.slice(lastIndex, start));
      }
      const matchedSlice = text.slice(start, end + 1);
      result += `<mark class="bg-[#fde68a]/20 text-[#fde68a] font-bold px-0.5 border-b border-[#fde68a]/60">${this.escapeHtml(matchedSlice)}</mark>`;
      lastIndex = end + 1;
    }

    if (lastIndex < text.length) {
      result += this.escapeHtml(text.slice(lastIndex));
    }

    return result;
  }

  /**
   * 긴 본문에서 매칭 위치 중심 앞뒤 40자를 발췌하고 스니펫을 생성한다.
   */
  public static extractSnippet(
    text: string,
    indices: readonly [number, number][],
    radius: number = 35
  ): string {
    if (!text) return '';
    if (!indices || indices.length === 0) {
      return text.length > radius * 2 ? `${this.escapeHtml(text.slice(0, radius * 2))}...` : this.escapeHtml(text);
    }

    const firstMatch = indices[0];
    const matchStart = firstMatch[0];
    const matchEnd = firstMatch[1];

    const sliceStart = Math.max(0, matchStart - radius);
    const sliceEnd = Math.min(text.length, matchEnd + radius);

    // 스니펫 내부의 인덱스로 재계산
    const adjustedIndices: [number, number][] = indices
      .filter(([s, e]) => s >= sliceStart && e <= sliceEnd)
      .map(([s, e]) => [s - sliceStart, e - sliceStart]);

    const snippetRaw = text.slice(sliceStart, sliceEnd);
    const highlighted = this.highlightText(snippetRaw, adjustedIndices);

    const prefix = sliceStart > 0 ? '...' : '';
    const suffix = sliceEnd < text.length ? '...' : '';

    return `${prefix}${highlighted}${suffix}`;
  }

  /**
   * 브라우저 환경에서 window.Fuse로 즉시 실행 가능한 번들 스크립트를 반환한다.
   */
  public static getBrowserFuseScript(): string {
    const candidatePaths = [
      path.join(process.cwd(), 'node_modules/fuse.js/dist/fuse.basic.min.cjs'),
      path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../node_modules/fuse.js/dist/fuse.basic.min.cjs'),
    ];
    let rawCjs = '';
    for (const p of candidatePaths) {
      if (fs.existsSync(p)) {
        rawCjs = fs.readFileSync(p, 'utf-8');
        break;
      }
    }
    if (!rawCjs) {
      throw new Error('fuse.basic.min.cjs 파일을 찾을 수 없습니다.');
    }
    return `/* Fuse.js v7.5.0 Browser Runtime Wrapper (100% Offline) */
(function(global) {
  var module = { exports: {} };
${rawCjs}
  global.Fuse = module.exports;
})(typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : this));
`;
  }

  /**
   * Fuse matches가 없을 때 검색어 직접 부분 문자열 매칭 폴백
   * HTML 엔티티 파괴를 방지하기 위해 원본 텍스트 매칭 인덱스를 기반으로 슬라이스 후 이스케이프한다.
   */
  private static highlightFallback(text: string, query: string): string {
    if (!text) return '';
    if (!query) return this.escapeHtml(text);
    const lowerText = text.toLowerCase();
    const lowerQuery = query.toLowerCase();
    const indices: [number, number][] = [];
    let pos = 0;
    while ((pos = lowerText.indexOf(lowerQuery, pos)) !== -1) {
      indices.push([pos, pos + query.length - 1]);
      pos += query.length;
    }
    if (indices.length > 0) {
      return this.highlightText(text, indices);
    }
    return this.escapeHtml(text);
  }

  private static escapeHtml(str: string): string {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
}
