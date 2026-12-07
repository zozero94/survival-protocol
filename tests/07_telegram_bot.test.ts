import { describe, it } from 'node:test';
import assert from 'node:assert';
import { TelegramBotService, type ITelegramApiClient, type TelegramUpdate } from '../src/services/telegram-bot.service.ts';

/**
 * 외부 통신 없는 격리형 Mock 텔레그램 클라이언트
 */
class MockTelegramApiClient implements ITelegramApiClient {
  public sentMessages: Array<{ chatId: string | number; text: string; reply_markup?: any }> = [];
  public answeredCallbacks: string[] = [];

  public async getMe() {
    return {
      ok: true,
      result: { id: 8955629850, username: 'survival_zero_bot' },
    };
  }

  public async sendMessage(chatId: string | number, text: string, options: any = {}) {
    this.sentMessages.push({ chatId, text, reply_markup: options.reply_markup });
    return { ok: true, result: { message_id: this.sentMessages.length } };
  }

  public async answerCallbackQuery(callbackQueryId: string, text?: string) {
    this.answeredCallbacks.push(callbackQueryId);
    return { ok: true };
  }

  public async getUpdates(offset?: number, timeout?: number) {
    return { ok: true, result: [] };
  }
}

describe('🤖 [Suite 7: 텔레그램 원격 제어 고도화] 커맨드 파싱, 인가 제어, 인라인 키보드 및 콜백 검증', () => {
  it('순수 커맨드 파싱 함수가 공백, 봇 멘션(@), 인자를 정확히 분리해야 한다', () => {
    const r1 = TelegramBotService.parseCommand('/generate 원시 화살촉 가공법');
    assert.strictEqual(r1.command, '/generate');
    assert.strictEqual(r1.args, '원시 화살촉 가공법');

    const r2 = TelegramBotService.parseCommand('/edit@survival_zero_bot PR-02 밑판 나뭇가지 변경');
    assert.strictEqual(r2.command, '/edit');
    assert.strictEqual(r2.args, 'PR-02 밑판 나뭇가지 변경');

    const r3 = TelegramBotService.parseCommand('/list');
    assert.strictEqual(r3.command, '/list');
    assert.strictEqual(r3.args, '');

    const r4 = TelegramBotService.parseCommand('일반 잡담 텍스트');
    assert.strictEqual(r4.command, '');
    assert.strictEqual(r4.args, '일반 잡담 텍스트');
  });

  it('비인가 사용자의 커맨드는 즉시 차단되고 실행이 거부되어야 한다', async () => {
    const mockClient = new MockTelegramApiClient();
    const bot = new TelegramBotService({
      client: mockClient,
      allowedChatId: '12345678',
      geminiApiKey: 'test-key',
    });

    const attackerReply = await bot.handleMessage(99999999, '/list');
    assert.match(attackerReply.text, /비인가 접근 차단/);

    const authorizedReply = await bot.handleMessage(12345678, '/help');
    assert.match(authorizedReply.text, /생존 교범 \/\/ SURVIVAL PROTOCOL/);
    assert.ok(authorizedReply.reply_markup?.inline_keyboard?.length! > 0);
  });

  it('/help 명령 시 전술 가이드와 2열 인라인 키보드 매트릭스를 반환해야 한다', async () => {
    const mockClient = new MockTelegramApiClient();
    const bot = new TelegramBotService({
      client: mockClient,
      allowedChatId: '1234',
    });

    const reply = await bot.handleMessage(1234, '/help');
    assert.match(reply.text, /\/list/);
    assert.match(reply.text, /\/generate/);
    assert.match(reply.text, /\/recommend/);
    assert.match(reply.text, /\/stats/);
    assert.ok(reply.reply_markup?.inline_keyboard);
    assert.strictEqual(reply.reply_markup.inline_keyboard[0][0].text, '📖 생존 교범 목록');
  });

  it('/list 명령 시 현재 발행된 프로토콜 목록을 정확히 열거하고 버튼에 PR 문구가 없어야 한다', async () => {
    const mockClient = new MockTelegramApiClient();
    const bot = new TelegramBotService({ client: mockClient, allowedChatId: '1234' });

    const reply = await bot.handleMessage(1234, '/list');
    assert.match(reply.text, /https:\/\/survival-protocol\.com\/protocol-01/);
    assert.ok(reply.reply_markup?.inline_keyboard);
    // 모든 버튼 텍스트에 'PR-' 문구가 없음을 엄격히 검증
    assert.ok(
      reply.reply_markup.inline_keyboard.every((row) =>
        row.every((btn) => !btn.text.includes('PR-') && !btn.text.includes('PR '))
      ),
      '버튼 텍스트에 PR 식별자가 포함되어서는 안 됩니다.'
    );
  });

  it('/stats 명령 시 5대 핵심 카테고리별 통계 및 SVG/번역 완비 현황을 반환해야 한다', async () => {
    const mockClient = new MockTelegramApiClient();
    const bot = new TelegramBotService({ client: mockClient, allowedChatId: '1234' });

    const reply = await bot.handleMessage(1234, '/stats');
    assert.match(reply.text, /생존 교범 인프라 통계/);
    assert.match(reply.text, /물·식량·보존 \(FOOD\)/);
    assert.match(reply.text, /불·거처·보온 \(SHELTER\)/);
    assert.match(reply.text, /소재·천연화학 \(MATERIALS\)/);
    assert.match(reply.text, /정밀 테크니컬 벡터 SVG/);
    assert.match(reply.text, /다국어 번역 데이터셋/);
  });

  it('/recommend 명령 시 차기 유망 프로토콜과 1-클릭 생성 인라인 버튼을 반환해야 한다 (텔레그램 64바이트 제한 준수 필수)', async () => {
    const mockClient = new MockTelegramApiClient();
    const bot = new TelegramBotService({ client: mockClient, allowedChatId: '1234' });

    const reply = await bot.handleMessage(1234, '/recommend');
    assert.match(reply.text, /차기 프론티어 프로토콜 추천/);
    assert.ok(reply.reply_markup?.inline_keyboard);
    assert.ok(reply.reply_markup.inline_keyboard[0][0].callback_data?.startsWith('cb:gen:'));
    for (const row of reply.reply_markup.inline_keyboard) {
      for (const btn of row) {
        if (btn.callback_data) {
          assert.ok(
            Buffer.byteLength(btn.callback_data, 'utf8') <= 64,
            `callback_data(${btn.callback_data})는 텔레그램 API 64바이트 제한 이하여야 합니다.`
          );
        }
      }
    }
  });

  it('handleCallbackQuery는 버튼 클릭 이벤트에 대해 텔레그램 응답을 안전하게 처리해야 한다', async () => {
    const mockClient = new MockTelegramApiClient();
    const bot = new TelegramBotService({ client: mockClient, allowedChatId: '1234' });

    await bot.handleCallbackQuery({
      id: 'query-12345',
      from: { id: 1234, first_name: 'Zero' },
      message: { message_id: 1, chat: { id: 1234 } },
      data: 'cb:list',
    });

    assert.ok(mockClient.answeredCallbacks.includes('query-12345'));
    assert.ok(mockClient.sentMessages.some((m) => m.text.includes('생존 교범 라이브 목록')));
  });

  it('/view 명령 시 프로토콜 상세 제원, 도면 검증 상태, 인라인 키보드를 반환해야 한다', async () => {
    const mockClient = new MockTelegramApiClient();
    const bot = new TelegramBotService({ client: mockClient, allowedChatId: '1234' });

    const reply = await bot.handleMessage(1234, '/view PR-01');
    assert.match(reply.text, /생존 가이드 전술 제원표/);
    assert.match(reply.text, /4열 핵심 제원/);
    assert.match(reply.text, /필수 생존 물자/);
    assert.match(reply.text, /치명적 경고/);
    assert.match(reply.text, /다국어 번역 상태/);
    assert.ok(reply.reply_markup?.inline_keyboard);
    assert.strictEqual(reply.reply_markup.inline_keyboard[0][1].text, '🎨 Stitch 프롬프트');
  });

  it('/stitch 명령 시 Stitch MCP 입력용 브루탈리즘 테크니컬 프롬프트를 반환해야 한다', async () => {
    const mockClient = new MockTelegramApiClient();
    const bot = new TelegramBotService({ client: mockClient, allowedChatId: '1234' });

    const reply = await bot.handleMessage(1234, '/stitch PR-02');
    assert.match(reply.text, /Stitch 생성 프롬프트 명세서/);
    assert.match(reply.text, /Utilitarian Brutalism/);
    assert.match(reply.text, /VITAL REQUIREMENT/);
  });

  it('handleCallbackQuery는 cb:view 및 cb:stitch 버튼 터치를 정확히 라우팅해야 한다', async () => {
    const mockClient = new MockTelegramApiClient();
    const bot = new TelegramBotService({ client: mockClient, allowedChatId: '1234' });

    await bot.handleCallbackQuery({
      id: 'cb-view-1',
      from: { id: 1234, first_name: 'Zero' },
      message: { message_id: 2, chat: { id: 1234 } },
      data: 'cb:view:PR-02',
    });

    assert.ok(
      mockClient.sentMessages.some(
        (m) =>
          m.text.includes('생존 가이드 전술 제원표') &&
          (m.text.includes('나무 마찰') || m.text.includes('불 피우는 법'))
      )
    );

    await bot.handleCallbackQuery({
      id: 'cb-stitch-1',
      from: { id: 1234, first_name: 'Zero' },
      message: { message_id: 3, chat: { id: 1234 } },
      data: 'cb:stitch:PR-02',
    });

    assert.ok(mockClient.sentMessages.some((m) => m.text.includes('Stitch 생성 프롬프트 명세서')));
  });

  it('WebhookContextService는 AES-256-GCM으로 런타임 설정을 안전하게 암호화/복호화하고 위변조를 차단해야 한다', async () => {
    const { WebhookContextService } = await import('../src/services/webhook-context.service.ts');
    const original = {
      botToken: '123456:ABC-DEF1234ghIkl-zyx57W2v1u123ew11',
      chatId: '7137542168',
      geminiApiKey: 'AIzaSyTestKey1234567890',
      githubToken: 'ghp_testGitHubToken987654321',
    };

    const encrypted = WebhookContextService.encryptContext(original);
    assert.ok(!encrypted.includes(original.botToken));
    assert.ok(!encrypted.includes(original.geminiApiKey));

    const decrypted = WebhookContextService.decryptContext(encrypted);
    assert.deepStrictEqual(decrypted, original);

    // 변조된 토큰은 null을 반환해야 함
    const tampered = encrypted.slice(0, -4) + 'XXXX';
    assert.strictEqual(WebhookContextService.decryptContext(tampered), null);

    // Secret Token 생성 검증
    const secret = WebhookContextService.generateSecretToken(original.botToken);
    assert.strictEqual(secret.length, 32);
    assert.match(secret, /^[a-f0-9]{32}$/);
  });

  it('handleUpdate는 서버리스 웹훅으로 유입된 메시지 및 콜백 업데이트를 모두 처리해야 한다', async () => {
    const mockClient = new MockTelegramApiClient();
    const bot = new TelegramBotService({ client: mockClient, allowedChatId: '1234' });

    await bot.handleUpdate({
      update_id: 9001,
      message: {
        message_id: 10,
        chat: { id: 1234, type: 'private' },
        date: Date.now(),
        text: '/status',
      },
    });

    assert.ok(mockClient.sentMessages.some((m) => m.text.includes('시스템 및 배포 상태')));
  });

  it('api/telegram.js 웹훅 핸들러는 32자 UTF-8 멀티바이트 시크릿 헤더에서 RangeError 200 우회 없이 401을 반환해야 한다', async () => {
    const prevToken = process.env.TELEGRAM_BOT_TOKEN;
    const prevBypass = process.env.ALLOW_UNSIGNED_WEBHOOK;
    process.env.TELEGRAM_BOT_TOKEN = '123456:TEST_TOKEN_FOR_WEBHOOK';
    delete process.env.ALLOW_UNSIGNED_WEBHOOK;

    try {
      const { default: handler } = await import('../api/telegram.js');
      const createMockRes = () => {
        const res: any = { statusCode: 0, body: null };
        res.status = (code: number) => {
          res.statusCode = code;
          return res;
        };
        res.json = (payload: any) => {
          res.body = payload;
          return res;
        };
        return res;
      };

      const res = createMockRes();
      await handler(
        {
          method: 'POST',
          headers: { 'x-telegram-bot-api-secret-token': '가'.repeat(32) },
          query: {},
          body: { update_id: 99999 },
        },
        res
      );
      assert.strictEqual(res.statusCode, 401, '멀티바이트 32자 헤더도 401로 거부되어야 함');
    } finally {
      if (prevToken === undefined) delete process.env.TELEGRAM_BOT_TOKEN;
      else process.env.TELEGRAM_BOT_TOKEN = prevToken;
      if (prevBypass !== undefined) process.env.ALLOW_UNSIGNED_WEBHOOK = prevBypass;
    }
  });

  it('TelegramBotService는 존재하지 않는 /view 대상 및 HTML 특수문자 명령어에서 이스케이프를 보장해야 한다', async () => {
    const mockClient = new MockTelegramApiClient();
    const bot = new TelegramBotService({ client: mockClient, allowedChatId: '1234' });
    const res = await bot.handleMessage('1234', '/unknown<script>');
    assert.strictEqual(res.text.includes('<script>'), false);
    assert.ok(res.text.includes('&lt;script&gt;'));

    const missingView = await bot.handleMessage('1234', '/view invalid');
    assert.strictEqual(missingView.reply_markup, undefined, '존재하지 않는 가이드에는 인라인 키보드를 붙이지 않아야 함');
  });
});


