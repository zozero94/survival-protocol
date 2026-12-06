import crypto from 'node:crypto';
import { TelegramBotService, WebhookContextService, ProtocolGeneratorService } from '../dist/services/index.js';
import { ensureContentAvailable } from '../dist/content-bundle.js';

// Telegram 웹훅 중복 재전송(Retry)으로 인한 이중 실행 방지 캐시
const processedUpdateIds = new Set();
const MAX_TRACKED_UPDATES = 200;

/**
 * [Vercel Cloud Serverless Function]
 * POST /api/telegram - 24/7 무중단 텔레그램 봇 웹훅 엔드포인트
 * GET  /api/telegram - 클라우드 웹훅 헬스체크 엔드포인트
 */
export default async function handler(req, res) {
  try {
    ensureContentAvailable();

    // 1. 헬스체크 (GET)
    if (req.method === 'GET') {
      const protocols = ProtocolGeneratorService.listProtocols();
      return res.status(200).json({
        ok: true,
        service: 'SURVIVAL PROTOCOL Telegram Tactical Webhook',
        mode: 'Vercel Cloud Serverless (24/7 Active)',
        protocolsCount: protocols.length,
        timestamp: new Date().toISOString(),
      });
    }

    if (req.method !== 'POST') {
      return res.status(405).json({ ok: false, error: 'Method Not Allowed' });
    }

    // 2. 런타임 컨텍스트 해석 (환경변수 우선 + 암호화된 Webhook URL ctx 파라미터 병합)
    let ctxParam = req.query?.ctx;
    if (!ctxParam && req.url) {
      try {
        const parsedUrl = new URL(req.url, 'https://survival-protocol.com');
        ctxParam = parsedUrl.searchParams.get('ctx') || undefined;
      } catch {}
    }

    const decrypted = ctxParam ? WebhookContextService.decryptContext(String(ctxParam)) : null;

    const botToken = (process.env.TELEGRAM_BOT_TOKEN || decrypted?.botToken || '').trim();
    const chatId = (process.env.TELEGRAM_CHAT_ID || decrypted?.chatId || '').trim();
    const geminiApiKey = (process.env.GEMINI_API_KEY || decrypted?.geminiApiKey || '').trim();
    const githubToken = (process.env.GITHUB_TOKEN || decrypted?.githubToken || '').trim();

    if (!botToken) {
      return res.status(401).json({ ok: false, error: 'Unauthorized: Missing bot token context' });
    }

    // 3. Telegram 공식 Secret Token 헤더 Fail-Closed 검증
    if (process.env.ALLOW_UNSIGNED_WEBHOOK !== 'true') {
      const incomingSecret = req.headers?.['x-telegram-bot-api-secret-token'];
      const expectedSecret = WebhookContextService.generateSecretToken(botToken);
      const isValid =
        typeof incomingSecret === 'string' &&
        incomingSecret.length === expectedSecret.length &&
        crypto.timingSafeEqual(Buffer.from(incomingSecret), Buffer.from(expectedSecret));
      if (!isValid) {
        return res.status(401).json({ ok: false, error: 'Unauthorized: Missing or invalid secret token' });
      }
    }

    // 4. Update 페이로드 파싱
    let update = req.body;
    if (typeof update === 'string' && update.trim()) {
      try {
        update = JSON.parse(update);
      } catch {
        return res.status(400).json({ ok: false, error: 'Invalid JSON body' });
      }
    }

    if (!update || typeof update !== 'object') {
      return res.status(200).json({ ok: true, skipped: true });
    }

    // 4-1. 동일 update_id 중복 실행 원천 차단 (Idempotency Guard)
    if (typeof update.update_id === 'number') {
      if (processedUpdateIds.has(update.update_id)) {
        return res.status(200).json({ ok: true, deduplicated: true });
      }
      processedUpdateIds.add(update.update_id);
      if (processedUpdateIds.size > MAX_TRACKED_UPDATES) {
        const oldest = processedUpdateIds.values().next().value;
        if (oldest !== undefined) processedUpdateIds.delete(oldest);
      }
    }

    // 5. 봇 서비스 실행 및 업데이트 처리
    // Vercel Fluid Compute (maxDuration: 300s) 환경에서 텔레그램 자체의 60초 웹훅 타임아웃 및 재전송을 원천 방지하기 위해
    // waitUntil이 지원되면 텔레그램 서버에는 즉시 200 OK를 반환하고 백그라운드에서 최대 300초간 안전하게 실행한다.
    const bot = new TelegramBotService({
      botToken,
      allowedChatId: chatId,
      geminiApiKey,
      githubToken,
    });

    const vercelRequestContext = globalThis[Symbol.for('@vercel/request-context')]?.get?.();
    if (vercelRequestContext && typeof vercelRequestContext.waitUntil === 'function') {
      vercelRequestContext.waitUntil(
        bot.handleUpdate(update).catch((err) => {
          console.error('❌ [Telegram Background Worker Error]:', err);
        })
      );
      return res.status(200).json({ ok: true, background: true });
    }

    await bot.handleUpdate(update);

    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('❌ [Telegram Serverless Webhook Error]:', err);
    // Telegram 서버의 무한 재시도(Retry Loop)를 방지하기 위해 에러 로깅 후 200 반환
    return res.status(200).json({ ok: false, handledError: true });
  }
}
