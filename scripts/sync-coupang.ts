import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import type { Protocol } from '../src/types/index.ts';
import { AffiliateService, type AffiliateGearItem, type KoreanAffiliateCatalog } from '../src/services/affiliate.service.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

dotenv.config({ path: path.join(ROOT_DIR, '.env'), quiet: true });

export const COUPANG_API_HOST = 'https://api-gateway.coupang.com';
export const COUPANG_SEARCH_PATH = '/v2/providers/affiliate_open_api/apis/openapi/v1/products/search';
// 쿠팡 파트너스 Open API 호출 간 최소 대기 시간(ms): 분당 요청 제한(Rate Limit) 초과 방지용
export const COUPANG_API_RATE_LIMIT_DELAY_MS = 6500;

export interface CoupangProductCandidate {
  productId?: number | string;
  productName: string;
  productPrice: number;
  productImage?: string;
  productUrl: string;
  isRocket?: boolean;
  rank?: number;
}

export interface SyncCoupangCliOptions {
  dryRun: boolean;
  previewMatches: boolean;
  force: boolean;
  onlyId: string;
  limit: number;
}

/**
 * 쿠팡 파트너스 Open API 규격 GMT 서명 시각(`yyMMdd'T'HHmmss'Z'`) 포맷터
 */
export function formatCoupangGmtTimestamp(date: Date = new Date()): string {
  const yy = String(date.getUTCFullYear()).slice(-2);
  const mm = String(date.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(date.getUTCDate()).padStart(2, '0');
  const hh = String(date.getUTCHours()).padStart(2, '0');
  const min = String(date.getUTCMinutes()).padStart(2, '0');
  const ss = String(date.getUTCSeconds()).padStart(2, '0');
  return `${yy}${mm}${dd}T${hh}${min}${ss}Z`;
}

/**
 * 쿠팡 파트너스 Open API `CEA HmacSHA256` Authorization 헤더를 생성한다.
 * 서명 메시지 규격: `signedDate + HTTP_METHOD + path + query`
 */
export function buildCoupangAuthorizationHeader(params: {
  accessKey: string;
  secretKey: string;
  method: string;
  path: string;
  query?: string;
  date?: Date;
}): string {
  const signedDate = formatCoupangGmtTimestamp(params.date || new Date());
  const method = params.method.toUpperCase();
  const cleanQuery = (params.query || '').replace(/^\?/, '');
  const message = `${signedDate}${method}${params.path}${cleanQuery}`;
  const signature = crypto
    .createHmac('sha256', params.secretKey)
    .update(message, 'utf-8')
    .digest('hex');
  return `CEA algorithm=HmacSHA256, access-key=${params.accessKey}, signed-date=${signedDate}, signature=${signature}`;
}

/**
 * 검색 결과 후보 중 유효한 쿠팡 제휴 링크를 가지면서 로켓배송 및 순위가 가장 우수한 상품 1건을 선별한다.
 */
export function pickBestCoupangProduct(candidates: CoupangProductCandidate[]): CoupangProductCandidate | null {
  if (!Array.isArray(candidates) || candidates.length === 0) return null;

  const valid = candidates.filter(
    (c) =>
      c &&
      typeof c.productName === 'string' &&
      c.productName.trim().length > 0 &&
      AffiliateService.isValidCoupangAffiliateUrl(c.productUrl)
  );
  if (valid.length === 0) return null;

  const sorted = [...valid].sort((a, b) => {
    const rocketA = a.isRocket ? 1 : 0;
    const rocketB = b.isRocket ? 1 : 0;
    if (rocketB !== rocketA) return rocketB - rocketA;

    const rankA = typeof a.rank === 'number' && a.rank > 0 ? a.rank : Number.MAX_SAFE_INTEGER;
    const rankB = typeof b.rank === 'number' && b.rank > 0 ? b.rank : Number.MAX_SAFE_INTEGER;
    if (rankA !== rankB) return rankA - rankB;

    return (a.productPrice || Number.MAX_SAFE_INTEGER) - (b.productPrice || Number.MAX_SAFE_INTEGER);
  });

  return sorted[0];
}

export function parseSyncCliArgs(argv: string[]): SyncCoupangCliOptions {
  let dryRun = false;
  let previewMatches = false;
  let force = false;
  let onlyId = '';
  let limit = 0;

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--dry-run') dryRun = true;
    else if (arg === '--preview-matches') previewMatches = true;
    else if (arg === '--force') force = true;
    else if (arg === '--only' && argv[i + 1]) onlyId = argv[++i].trim();
    else if (arg.startsWith('--only=')) onlyId = arg.slice('--only='.length).trim();
    else if (arg === '--limit' && argv[i + 1]) limit = Math.max(0, parseInt(argv[++i], 10) || 0);
    else if (arg.startsWith('--limit=')) limit = Math.max(0, parseInt(arg.slice('--limit='.length), 10) || 0);
  }

  return { dryRun, previewMatches, force, onlyId, limit };
}

function loadAllMasterProtocols(): Protocol[] {
  const dir = path.join(ROOT_DIR, 'content/protocols');
  if (!fs.existsSync(dir)) return [];
  const files = fs
    .readdirSync(dir)
    .filter((f) => /^\d+.*\.json$/.test(f))
    .sort();
  return files.map((f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf-8')) as Protocol);
}

function formatKrwPrice(price?: number): string {
  if (typeof price !== 'number' || !Number.isFinite(price) || price <= 0) return '';
  return `${Math.round(price).toLocaleString('ko-KR')}원`;
}

function writeJsonAtomic(filePath: string, data: KoreanAffiliateCatalog): void {
  const tmpPath = `${filePath}.tmp-${process.pid}`;
  try {
    fs.writeFileSync(tmpPath, `${JSON.stringify(data, null, 2)}\n`, 'utf-8');
    fs.renameSync(tmpPath, filePath);
  } catch (err) {
    try {
      if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath);
    } catch {
      // 임시 파일 정리 실패는 원래 오류 전파를 막지 않는다
    }
    throw err;
  }
}

async function searchCoupangProduct(options: {
  accessKey: string;
  secretKey: string;
  keyword: string;
  subId?: string;
}): Promise<CoupangProductCandidate[]> {
  const params = new URLSearchParams({
    keyword: options.keyword,
    limit: '5',
  });
  if (options.subId) params.set('subId', options.subId);

  const query = params.toString();
  const authHeader = buildCoupangAuthorizationHeader({
    accessKey: options.accessKey,
    secretKey: options.secretKey,
    method: 'GET',
    path: COUPANG_SEARCH_PATH,
    query,
  });

  const url = `${COUPANG_API_HOST}${COUPANG_SEARCH_PATH}?${query}`;
  const MAX_ATTEMPTS = 3;
  let res: Response | null = null;
  let rawText = '';

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    try {
      res = await fetch(url, {
        method: 'GET',
        headers: {
          Authorization: authHeader,
          'Content-Type': 'application/json; charset=utf-8',
        },
        signal: AbortSignal.timeout(15000),
      });
      rawText = await res.text();
      if (res.ok || (res.status !== 429 && res.status < 500)) {
        break;
      }
      if (attempt < MAX_ATTEMPTS) {
        await new Promise((r) => setTimeout(r, 1500 * 2 ** (attempt - 1)));
      }
    } catch (err) {
      if (attempt === MAX_ATTEMPTS) throw err;
      await new Promise((r) => setTimeout(r, 1500 * 2 ** (attempt - 1)));
    }
  }

  if (!res || !res.ok) {
    throw new Error(`쿠팡 파트너스 API 오류 (HTTP ${res?.status ?? 'ERR'}): ${rawText.slice(0, 200)}`);
  }

  const parsed = JSON.parse(rawText) as {
    rCode?: string | number;
    rMessage?: string;
    data?: { productData?: CoupangProductCandidate[] } | CoupangProductCandidate[];
  };
  if (parsed.rCode !== undefined && String(parsed.rCode) !== '0') {
    throw new Error(`쿠팡 파트너스 응답 오류 (rCode=${parsed.rCode}): ${parsed.rMessage || 'unknown'}`);
  }

  if (Array.isArray(parsed.data)) return parsed.data;
  return Array.isArray(parsed.data?.productData) ? parsed.data.productData : [];
}

async function runCli() {
  const opts = parseSyncCliArgs(process.argv.slice(2));
  const catalogPath = path.join(ROOT_DIR, 'content/affiliates/coupang-ko.json');
  const catalog = AffiliateService.loadKoreanCatalog(catalogPath);

  if (opts.previewMatches) {
    const protocols = loadAllMasterProtocols();
    console.log('===========================================================');
    console.log(`🛒 [한국어 전용 비상용품 자동 매칭 미리보기] 총 ${protocols.length}편`);
    console.log('===========================================================');
    for (const p of protocols) {
      const res = AffiliateService.resolveProtocolAffiliateGear(p, catalog, 'ko', 2);
      const labels = res.matchedItems.map((m) => {
        const active = AffiliateService.isValidCoupangAffiliateUrl(m.coupangUrl) ? 'ON' : '미등록';
        return `${m.id}(${active})`;
      });
      console.log(`- ${p.protocolId} [${p.category}] ${p.title} -> ${labels.join(', ')}`);
    }
    const activeCount = catalog.items.filter((it) => AffiliateService.isValidCoupangAffiliateUrl(it.coupangUrl)).length;
    console.log('===========================================================');
    console.log(`활성 제휴 링크: ${activeCount}/${catalog.items.length}개 | 다이나믹 배너: ${catalog.dynamicBanner.enabled ? 'ON' : 'OFF'}`);
    return;
  }

  let targets: AffiliateGearItem[] = catalog.items.filter((item) => {
    if (opts.onlyId && item.id !== opts.onlyId) return false;
    if (!opts.force && AffiliateService.isValidCoupangAffiliateUrl(item.coupangUrl)) return false;
    return Boolean(item.searchKeyword && item.searchKeyword.trim());
  });

  if (opts.limit > 0) {
    targets = targets.slice(0, opts.limit);
  }

  console.log('===========================================================');
  console.log('🛒 [쿠팡 파트너스 비상용품 카탈로그 자동 동기화]');
  console.log(`- 카탈로그 경로: ${catalogPath}`);
  console.log(`- 전체 품목 수: ${catalog.items.length}개`);
  console.log(`- 동기화 대상 품목: ${targets.length}개`);
  console.log(`- 모드: ${opts.dryRun ? 'DRY RUN (API 호출 생략)' : 'LIVE API SYNC'}`);
  console.log('===========================================================');

  if (opts.dryRun) {
    targets.forEach((item) => {
      console.log(`  - [${item.id}] 검색어="${item.searchKeyword}" -> ${COUPANG_SEARCH_PATH}`);
    });
    return;
  }

  const accessKey = (process.env.COUPANG_ACCESS_KEY || '').trim();
  const secretKey = (process.env.COUPANG_SECRET_KEY || '').trim();
  const subId = (process.env.COUPANG_SUB_ID || catalog.dynamicBanner.subId || 'survival-protocol').trim();

  if (!accessKey || !secretKey) {
    console.log('ℹ️  COUPANG_ACCESS_KEY / COUPANG_SECRET_KEY 환경 변수가 아직 설정되지 않았습니다.');
    console.log('   1) API 키 없이 바로 시작: partners.coupang.com 에서 생성한 link.coupang.com 링크 또는');
    console.log('      다이나믹 배너 ID(dynamicBanner)를 content/affiliates/coupang-ko.json 에 입력하세요.');
    console.log('   2) API 키 발급 후(누적 15만 원 최종 승인 시): .env 에 COUPANG_ACCESS_KEY, COUPANG_SECRET_KEY 를');
    console.log('      넣고 `npm run sync:coupang` 을 실행하면 위 16개 품목의 로켓배송 상품·가격·딥링크가 자동 갱신됩니다.');
    return;
  }

  if (targets.length === 0) {
    console.log('✅ 모든 대상 품목에 이미 유효한 쿠팡 제휴 링크가 채워져 있습니다. (강제 갱신: --force)');
    return;
  }

  let updatedCount = 0;
  let failedCount = 0;
  for (let i = 0; i < targets.length; i++) {
    const item = targets[i];
    if (i > 0) {
      await new Promise((r) => setTimeout(r, COUPANG_API_RATE_LIMIT_DELAY_MS));
    }
    try {
      console.log(`🔎 [${i + 1}/${targets.length}] ${item.id} ("${item.searchKeyword}") 조회 중...`);
      const candidates = await searchCoupangProduct({
        accessKey,
        secretKey,
        keyword: item.searchKeyword,
        subId,
      });
      const best = pickBestCoupangProduct(candidates);
      if (!best) {
        console.log(`   ⚠️ 조건에 맞는 제휴 링크를 찾지 못했습니다.`);
        continue;
      }
      item.coupangUrl = best.productUrl.trim();
      if (AffiliateService.isValidCoupangProductImageUrl(best.productImage)) {
        item.productImageUrl = best.productImage!.trim();
      }
      const priceStr = formatKrwPrice(best.productPrice);
      if (priceStr) item.priceText = priceStr;
      item.isRocket = Boolean(best.isRocket);
      item.updatedAt = new Date().toISOString();
      updatedCount++;
      console.log(`   ✅ 반영: ${best.productName} (${priceStr || '가격 미상'}, Rocket=${item.isRocket})`);
    } catch (err) {
      failedCount++;
      console.error(`   ❌ 실패 (${item.id}):`, err instanceof Error ? err.message : err);
    }
  }

  if (updatedCount > 0) {
    writeJsonAtomic(catalogPath, catalog);
    console.log(`💾 완료: ${updatedCount}개 품목이 ${catalogPath} 에 저장되었습니다. 이제 npm run build 로 반영하세요.`);
  }
  if (failedCount > 0 && updatedCount === 0) {
    console.error(`❌ API 동기화 전건 실패 (${failedCount}건 오류)로 종료합니다.`);
    process.exit(1);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) {
  runCli().catch((err) => {
    console.error('❌ sync:coupang 실행 오류:', err);
    process.exit(1);
  });
}
