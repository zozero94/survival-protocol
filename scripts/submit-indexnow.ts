import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE_META, SEO_CONFIG } from '../src/site.config.ts';

const SCRIPT_ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const INDEXNOW_DEFAULT_ENDPOINT = 'https://api.indexnow.org/indexnow';
const INDEXNOW_ALLOWED_HOSTS = new Set([
  'api.indexnow.org',
  'www.bing.com',
  'yandex.com',
  'searchadvisor.naver.com',
  'search.seznam.cz',
  'indexnow.yep.com',
]);
const INDEXNOW_KEY_REGEX = /^[a-zA-Z0-9-]{8,128}$/;

export function validateIndexNowKey(key: string): boolean {
  return typeof key === 'string' && INDEXNOW_KEY_REGEX.test(key.trim());
}

export function validateIndexNowEndpoint(endpoint: string): string {
  let parsed: URL;
  try {
    parsed = new URL(String(endpoint || '').trim());
  } catch {
    throw new Error(`유효하지 않은 IndexNow 엔드포인트 URL입니다: ${endpoint}`);
  }
  if (parsed.protocol !== 'https:' || !INDEXNOW_ALLOWED_HOSTS.has(parsed.hostname.toLowerCase())) {
    throw new Error(`허용되지 않은 IndexNow 엔드포인트입니다 (HTTPS 공식 호스트만 허용): ${parsed.origin}`);
  }
  return parsed.toString();
}

export function selectLatestProtocolUrls(
  urlList: string[],
  siteUrl: string,
  latestCount: number
): string[] {
  if (!latestCount || latestCount <= 0) return urlList;
  const cleanSiteUrl = siteUrl.replace(/\/$/, '');
  const rootUrls = urlList.filter(
    (u) => u === `${cleanSiteUrl}/` || /^https?:\/\/[^/]+\/(?:en|ja|es|de|pt|zh-tw)$/.test(u)
  );
  const byProtoNum = new Map<number, string[]>();
  for (const u of urlList) {
    const match = u.match(/\/protocol-(\d+)$/);
    if (!match) continue;
    const protoNum = parseInt(match[1], 10);
    const group = byProtoNum.get(protoNum) || [];
    group.push(u);
    byProtoNum.set(protoNum, group);
  }
  const latestProtoNums = Array.from(byProtoNum.keys())
    .sort((a, b) => a - b)
    .slice(-latestCount);
  const recentUrls = latestProtoNums.flatMap((num) => byProtoNum.get(num) || []);
  return Array.from(new Set([...rootUrls, ...recentUrls]));
}

export function parseSitemapUrls(sitemapXml: string): string[] {
  if (!sitemapXml) return [];
  const seen = new Set<string>();
  const locRegex = /<loc>\s*([^<\s]+)\s*<\/loc>/gi;
  let match: RegExpExecArray | null;
  while ((match = locRegex.exec(sitemapXml)) !== null) {
    const cleanUrl = match[1].trim();
    if (cleanUrl) seen.add(cleanUrl);
  }
  return Array.from(seen);
}

export interface IndexNowPayload {
  host: string;
  key: string;
  keyLocation: string;
  urlList: string[];
}

export function buildIndexNowPayload(options: {
  host: string;
  key: string;
  keyLocation: string;
  urlList: string[];
}): IndexNowPayload {
  if (!validateIndexNowKey(options.key)) {
    throw new Error('유효하지 않은 IndexNow 키 형식입니다 (영숫자·하이픈 8~128자 필수).');
  }
  const cleanHost = options.host.trim().replace(/^https?:\/\//i, '').replace(/\/.*$/, '').toLowerCase();
  if (!cleanHost) {
    throw new Error('IndexNow host 값이 비어 있습니다.');
  }
  const uniqueUrls = Array.from(
    new Set(
      (options.urlList || [])
        .map((u) => u.trim())
        .filter((u) => {
          if (!u) return false;
          try {
            const parsed = new URL(u);
            return parsed.protocol === 'https:' && parsed.host.toLowerCase() === cleanHost;
          } catch {
            return false;
          }
        })
    )
  ).slice(0, 10000);
  if (uniqueUrls.length === 0) {
    throw new Error('IndexNow 제출 대상 URL 목록이 비어 있습니다.');
  }
  return {
    host: cleanHost,
    key: options.key.trim(),
    keyLocation: options.keyLocation.trim(),
    urlList: uniqueUrls,
  };
}

function parseCliArgs(argv: string[]) {
  let dryRun = false;
  let latestCount = 0;
  let endpoint = INDEXNOW_DEFAULT_ENDPOINT;
  const customUrls: string[] = [];

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--dry-run') {
      dryRun = true;
    } else if (arg === '--url' && argv[i + 1]) {
      customUrls.push(argv[++i]);
    } else if (arg.startsWith('--url=')) {
      customUrls.push(arg.slice('--url='.length));
    } else if (arg === '--latest' && argv[i + 1]) {
      latestCount = Math.max(0, parseInt(argv[++i], 10) || 0);
    } else if (arg.startsWith('--latest=')) {
      latestCount = Math.max(0, parseInt(arg.slice('--latest='.length), 10) || 0);
    } else if (arg === '--endpoint' && argv[i + 1]) {
      endpoint = argv[++i];
    } else if (arg.startsWith('--endpoint=')) {
      endpoint = arg.slice('--endpoint='.length);
    }
  }

  return { dryRun, latestCount, endpoint, customUrls };
}

function normalizeTargetUrl(raw: string, siteUrl: string): string {
  if (/^https?:\/\//i.test(raw)) return raw;
  const cleanPath = raw.startsWith('/') ? raw : `/${raw}`;
  return `${siteUrl}${cleanPath}`;
}

async function runCli() {
  const { dryRun, latestCount, endpoint: rawEndpoint, customUrls } = parseCliArgs(process.argv.slice(2));
  const endpoint = validateIndexNowEndpoint(rawEndpoint);
  const siteUrl = SITE_META.siteUrl.replace(/\/$/, '');
  const key = SEO_CONFIG.indexNowKey;

  if (!validateIndexNowKey(key)) {
    console.error('❌ 유효한 INDEXNOW_KEY가 설정되어 있지 않습니다.');
    process.exit(1);
  }

  const host = new URL(siteUrl).host;
  const keyLocation = `${siteUrl}/${key}.txt`;
  let urlList: string[] = [];

  if (customUrls.length > 0) {
    urlList = customUrls.map((u) => normalizeTargetUrl(u, siteUrl));
  } else {
    const sitemapPath = path.resolve(SCRIPT_ROOT_DIR, 'public/sitemap.xml');
    if (!fs.existsSync(sitemapPath)) {
      console.error(`❌ 사이트맵 파일을 찾을 수 없습니다: ${sitemapPath} (먼저 npm run build를 실행하세요)`);
      process.exit(1);
    }
    const sitemapXml = fs.readFileSync(sitemapPath, 'utf-8');
    urlList = parseSitemapUrls(sitemapXml);
    if (latestCount > 0) {
      urlList = selectLatestProtocolUrls(urlList, siteUrl, latestCount);
    }
  }

  const payload = buildIndexNowPayload({ host, key, keyLocation, urlList });

  console.log('===========================================================');
  console.log('📡 [IndexNow 즉시 색인 제출 도구]');
  console.log(`- 대상 호스트: ${payload.host}`);
  console.log(`- 인증 키 위치: ${payload.keyLocation}`);
  console.log(`- 제출 URL 수: ${payload.urlList.length}건`);
  console.log(`- 엔드포인트: ${endpoint}`);
  console.log(`- 모드: ${dryRun ? 'DRY RUN (네트워크 전송 생략)' : 'LIVE POST'}`);
  console.log('===========================================================');

  if (dryRun) {
    console.log('미리보기 URL (최대 10건):');
    payload.urlList.slice(0, 10).forEach((u) => console.log(`  - ${u}`));
    return;
  }

  const MAX_ATTEMPTS = 3;
  let res: Response | null = null;
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    try {
      res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(15000),
      });
      if (res.ok || (res.status !== 429 && res.status < 500)) {
        break;
      }
      if (attempt < MAX_ATTEMPTS) {
        await new Promise((r) => setTimeout(r, 1000 * 2 ** (attempt - 1)));
      }
    } catch (err) {
      if (attempt === MAX_ATTEMPTS) throw err;
      await new Promise((r) => setTimeout(r, 1000 * 2 ** (attempt - 1)));
    }
  }

  if (!res || !res.ok) {
    const errBody = res ? await res.text().catch(() => '') : '응답 없음';
    console.error(`❌ IndexNow 제출 실패 (HTTP ${res?.status ?? 'ERR'}): ${errBody}`);
    process.exit(1);
  }

  console.log(`✅ IndexNow 색인 요청 성공 (HTTP ${res.status}, ${payload.urlList.length}건 제출 완료)`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) {
  runCli().catch((err) => {
    console.error('❌ IndexNow 실행 오류:', err);
    process.exit(1);
  });
}
