import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { CONFIG } from '../config.js';
import { ProtocolGeneratorService } from './protocol-generator.service.js';
import { DeployService } from './deploy.service.js';
import { buildSite } from '../pipeline.js';
import { SITE_META } from '../site.config.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const defaultRootDir = path.resolve(__dirname, '../..');
function getRootDir()         {
  return process.env.SURVIVAL_ROOT_DIR || defaultRootDir;
}

                                       
               
               
                         
 

                                         
                                            
 

                                 
                    
             
                       
            
                 
                      
                         
                        
      
           
                 
                   
                     
                        
      
                 
                  
    
                    
               
           
                 
                         
                        
      
               
                         
             
                   
        
      
                  
    
 

                                     
                                                                                                                          
              
                            
                 
                                                                            
                                                                  
                   
                            
                      
                 
                                                                            
                                                                  
                                                                                        
                                                                                                                          
              
                
                                                                       
                                                                      
                                                                                                                 
                                                                                  
 

/**
 * Node.js Native fetch 기반 텔레그램 공식 REST API 클라이언트
 */
export class DefaultTelegramApiClient                               {
          botToken        ;

  constructor(botToken        ) {
    this.botToken = botToken;
  }

          async request(method        , body      )               {
    const url = `https://api.telegram.org/bot${this.botToken}/${method}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(15000),
    });
    return res.json();
  }

         async getMe() {
    return this.request('getMe');
  }

         async sendMessage(
    chatId                 ,
    text        ,
    options                                                                 = {}
  ) {
    let sanitizedMarkup = options.reply_markup;
    if (sanitizedMarkup?.inline_keyboard) {
      sanitizedMarkup = {
        inline_keyboard: sanitizedMarkup.inline_keyboard.map((row) =>
          row.map((btn) => {
            if (!btn.callback_data) return btn;
            let cb = btn.callback_data;
            while (Buffer.byteLength(cb, 'utf8') > 64) {
              cb = cb.slice(0, -1);
            }
            return { ...btn, callback_data: cb };
          })
        ),
      };
    }

    const res = await this.request('sendMessage', {
      chat_id: chatId,
      text,
      parse_mode: options.parse_mode,
      reply_markup: sanitizedMarkup,
    });

    if (!res?.ok) {
      // 마크업 또는 HTML 파싱 오류로 거절된 경우 평문으로 안전하게 폴백 전송
      return this.request('sendMessage', {
        chat_id: chatId,
        text: text.replace(/<[^>]+>/g, ''),
      });
    }
    return res;
  }

         async editMessageText(
    chatId                 ,
    messageId        ,
    text        ,
    options                                                                 = {}
  ) {
    const res = await this.request('editMessageText', {
      chat_id: chatId,
      message_id: messageId,
      text,
      parse_mode: options.parse_mode,
      reply_markup: options.reply_markup,
    });

    if (!res?.ok) {
      if (String(res?.description || '').includes('message is not modified')) {
        return { ok: true, result: { message_id: messageId } };
      }
      return this.request('editMessageText', {
        chat_id: chatId,
        message_id: messageId,
        text: text.replace(/<[^>]+>/g, ''),
      });
    }
    return res;
  }

         async answerCallbackQuery(callbackQueryId        , text         ) {
    return this.request('answerCallbackQuery', {
      callback_query_id: callbackQueryId,
      text,
    });
  }

         async getUpdates(offset         , timeout         = 30) {
    return this.request('getUpdates', {
      offset,
      timeout,
    });
  }

         async setWebhook(
    url        ,
    options                                                            = {}
  ) {
    return this.request('setWebhook', {
      url,
      secret_token: options.secret_token,
      drop_pending_updates: options.drop_pending_updates ?? true,
      allowed_updates: ['message', 'callback_query'],
    });
  }

         async deleteWebhook(dropPendingUpdates          = false) {
    return this.request('deleteWebhook', {
      drop_pending_updates: dropPendingUpdates,
    });
  }

         async getWebhookInfo() {
    return this.request('getWebhookInfo');
  }
}

                                
                  
               
                  
 

/**
 * [Service Layer]
 * 텔레그램 원격 제어 고도화 봇 서비스
 * (클라우드 서버리스 Webhook 및 로컬 Long Polling 이중 모드 완벽 지원)
 */
export class TelegramBotService {
          client                    ;
          allowedChatId        ;
          geminiApiKey        ;
          githubToken        ;
          isPolling          = false;
          lastUpdateId         = 0;

  constructor(options   
                                
                      
                           
                          
                         
    = {}) {
    this.allowedChatId = (options.allowedChatId ?? CONFIG.telegram.chatId ?? '').trim();
    this.geminiApiKey = (options.geminiApiKey ?? CONFIG.geminiApiKey ?? '').trim();
    this.githubToken = (options.githubToken ?? process.env.GITHUB_TOKEN ?? '').trim();

    if (options.client) {
      this.client = options.client;
    } else {
      const token = (options.botToken ?? CONFIG.telegram.botToken ?? '').trim();
      this.client = new DefaultTelegramApiClient(token);
    }
  }

  /**
   * 순수 텍스트에서 텔레그램 커맨드 파싱 (테스터블 순수 함수)
   */
         static parseCommand(text        )                {
    const trimmed = (text || '').trim();
    if (!trimmed.startsWith('/')) {
      return { command: '', args: trimmed, rawText: trimmed };
    }

    const spaceIdx = trimmed.indexOf(' ');
    if (spaceIdx === -1) {
      return {
        command: trimmed.toLowerCase().split('@')[0],
        args: '',
        rawText: trimmed,
      };
    }

    return {
      command: trimmed.slice(0, spaceIdx).toLowerCase().split('@')[0],
      args: trimmed.slice(spaceIdx + 1).trim(),
      rawText: trimmed,
    };
  }

  /**
   * 메인 인라인 키보드 메뉴
   */
         static getMainKeyboard()                         {
    return {
      inline_keyboard: [
        [
          { text: '📖 생존 교범 목록', callback_data: 'cb:list' },
          { text: '💡 차기 주제 추천', callback_data: 'cb:recommend' },
        ],
        [
          { text: '📊 시스템 통계', callback_data: 'cb:stats' },
          { text: '🔨 즉시 재빌드 & 배포', callback_data: 'cb:build' },
        ],
        [
          { text: '🌐 라이브 웹사이트 열기', url: SITE_META.siteUrl },
        ],
      ],
    };
  }

  /**
   * 단일 TelegramUpdate(메시지 또는 인라인 버튼 콜백) 처리 엔트리포인트
   * - Vercel Serverless Webhook 핸들러 및 로컬 폴링 데몬에서 공통 호출
   */
         async handleUpdate(update                )                {
    if (!update) return;

    // 1. 일반 텍스트 메시지 처리
    if (update.message && update.message.text) {
      const reply = await this.handleMessage(update.message.chat.id, update.message.text);
      if (!reply.alreadySent && reply.text) {
        await this.client.sendMessage(update.message.chat.id, reply.text, {
          parse_mode: reply.parse_mode,
          reply_markup: reply.reply_markup,
        });
      }
    }

    // 2. 인라인 버튼 콜백 쿼리 처리
    if (update.callback_query) {
      await this.handleCallbackQuery(update.callback_query);
    }
  }

  /**
   * 단일 메시지 처리 및 라우팅 (비즈니스 로직)
   */
         async handleMessage(
    chatId                 ,
    text        
  )                                                                                                               {
    // 1. 보안 인가 확인
    if (!this.allowedChatId || String(chatId) !== this.allowedChatId) {
      return { text: '⛔ [비인가 접근 차단] 승인되지 않은 사용자 ID입니다.' };
    }

    const parsed = TelegramBotService.parseCommand(text);

    switch (parsed.command) {
      case '/start':
      case '/help':
        return {
          text: this.renderHelpMessage(),
          parse_mode: 'HTML',
          reply_markup: TelegramBotService.getMainKeyboard(),
        };

      case '/list': {
        const res = this.renderListResponse();
        return { text: res.text, parse_mode: 'HTML', reply_markup: res.reply_markup };
      }

      case '/view':
        return { text: this.renderViewMessage(parsed.args), parse_mode: 'HTML', reply_markup: this.getViewKeyboard(parsed.args) };

      case '/status':
        return { text: this.renderStatusMessage(), parse_mode: 'HTML' };

      case '/stats':
        return { text: this.renderStatsMessage(), parse_mode: 'HTML' };

      case '/recommend':
        return await this.handleRecommendCommand(chatId);

      case '/stitch':
        return { text: this.handleStitchCommand(parsed.args), parse_mode: 'HTML' };

      case '/archive':
        return { text: await this.handleArchiveCommand(parsed.args, chatId), parse_mode: 'HTML' };

      case '/build':
      case '/deploy':
        return { text: await this.handleDeployCommand(), parse_mode: 'HTML' };

      case '/generate':
      case '/new': {
        const genRes = await this.handleGenerateCommand(parsed.args, chatId);
        return { text: genRes.text, parse_mode: 'HTML', alreadySent: genRes.alreadySent };
      }

      case '/edit': {
        const editRes = await this.handleEditCommand(parsed.args, chatId);
        return { text: editRes.text, parse_mode: 'HTML', alreadySent: editRes.alreadySent };
      }

      default:
        return {
          text: `❓ 알 수 없는 명령어입니다: <code>${TelegramBotService.escapeTelegramHtml(parsed.command)}</code>\n사용 가능한 전술 명령어를 확인하려면 /help 를 입력하세요.`,
          parse_mode: 'HTML',
          reply_markup: TelegramBotService.getMainKeyboard(),
        };
    }
  }

  /**
   * 콜백 쿼리(버튼 터치) 처리
   */
         async handleCallbackQuery(query                                               )                {
    const chatId = query.message?.chat.id;
    if (!chatId) return;

    if (!this.allowedChatId || String(chatId) !== this.allowedChatId) {
      await this.client.answerCallbackQuery(query.id, '비인가 사용자입니다.');
      return;
    }

    await this.client.answerCallbackQuery(query.id);

    const data = query.data || '';
    if (data === 'cb:list' || data.startsWith('cb:list:')) {
      const page = data.startsWith('cb:list:') ? Math.max(1, parseInt(data.slice('cb:list:'.length), 10) || 1) : 1;
      const res = this.renderListResponse(page);
      await this.client.sendMessage(chatId, res.text, {
        parse_mode: 'HTML',
        reply_markup: res.reply_markup,
      });
    } else if (data.startsWith('cb:view:')) {
      const protoId = data.replace('cb:view:', '');
      const text = this.renderViewMessage(protoId);
      await this.client.sendMessage(chatId, text, {
        parse_mode: 'HTML',
        reply_markup: this.getViewKeyboard(protoId),
      });
    } else if (data.startsWith('cb:arch:')) {
      const protoId = data.replace('cb:arch:', '');
      await this.client.sendMessage(chatId, `📦 프로토콜 [${protoId}] 격리 보관 및 배포를 진행합니다...`);
      const res = await this.handleArchiveCommand(protoId, chatId);
      await this.client.sendMessage(chatId, res, { parse_mode: 'HTML' });
    } else if (data.startsWith('cb:stitch:')) {
      const protoId = data.replace('cb:stitch:', '');
      const text = this.handleStitchCommand(protoId);
      await this.client.sendMessage(chatId, text, { parse_mode: 'HTML' });
    } else if (data === 'cb:recommend') {
      const res = await this.handleRecommendCommand(chatId);
      await this.client.sendMessage(chatId, res.text, {
        parse_mode: res.parse_mode,
        reply_markup: res.reply_markup,
      });
    } else if (data === 'cb:stats') {
      const res = this.renderStatsMessage();
      await this.client.sendMessage(chatId, res, { parse_mode: 'HTML' });
    } else if (data === 'cb:build') {
      await this.client.sendMessage(chatId, '⚙️ 즉시 재컴파일 및 Vercel 배포를 시작합니다...');
      const res = await this.handleDeployCommand();
      await this.client.sendMessage(chatId, res, { parse_mode: 'HTML' });
    } else if (data.startsWith('cb:gen:')) {
      const rawPayload = data.replace('cb:gen:', '');
      let topic = rawPayload;
      if (rawPayload.startsWith('rec:')) {
        const recIdx = Number(rawPayload.replace('rec:', ''));
        const rec = ProtocolGeneratorService.getRecommendedTopics();
        const matched = rec.candidates[recIdx] || rec.candidates[0];
        topic = matched ? matched.title : '불 없이 체온을 지키는 낙엽 움막 만드는 법';
      } else {
        try {
          topic = decodeURIComponent(rawPayload);
        } catch {
          topic = rawPayload;
        }
      }
      const genRes = await this.handleGenerateCommand(topic, chatId);
      if (!genRes.alreadySent && genRes.text) {
        await this.client.sendMessage(chatId, genRes.text, { parse_mode: 'HTML' });
      }
    }
  }

          renderHelpMessage()         {
    return `⚔️ <b>[생존 교범 // SURVIVAL PROTOCOL] 전술 원격 제어 봇 v2.0 (Cloud 24/7)</b>

포스트 아포칼립스에서 살아남기 생존 교범을 스마트폰에서 24시간 언제 어디서나 자율 기획·생성·수정·배포하는 클라우드 통제실입니다.

<b>📌 전술 명령어 목록:</b>
• 📖 <code>/list</code> - 현재 발행된 생존 교범 목록 및 1-터치 상세 조회
• 🔍 <code>/view [번호]</code> - 생존 가이드 제원/도면/번역 상태 정밀 감사 (예: <code>/view 01</code>)
• 💡 <code>/recommend</code> - 지식 트리 기반 차기 유망 주제 1-클릭 추천
• 🎨 <code>/stitch [주제/번호]</code> - Stitch MCP 화면 생성용 프롬프트 명세서 발급
• 🚀 <code>/generate [주제]</code> - 신규 생존 가이드 자율 생성 (도면+번역+배포)
• ✏️ <code>/edit [번호] [지침]</code> - 기존 가이드 AI 수정 및 재배포 (예: <code>/edit 01 숯가루 설명 보강</code>)
• 📦 <code>/archive [번호]</code> - 가이드를 보관소로 격리 이동 및 재배포
• 📊 <code>/stats</code> - 6대 도메인, SVG 도면, 번역 통계 대시보드
• 🔨 <code>/build</code> - 정적 웹 & PWA 즉시 빌드 및 Vercel 배포
• 📡 <code>/status</code> - 라이브 배포 URL 및 클라우드 런타임 상태 확인
• ℹ️ <code>/help</code> - 본 가이드 및 빠른 버튼 메뉴 출력

<i>💡 아래 빠른 버튼을 터치하거나 명령어를 직접 입력하십시오.</i>`;
  }

          static escapeTelegramHtml(str         )         {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

          renderListResponse(page         = 1)                                                          {
    const protocols = ProtocolGeneratorService.listProtocols();
    if (protocols.length === 0) {
      return { text: '📭 등록된 생존 교범이 없습니다.' };
    }

    const pageSize = 20;
    const totalPages = Math.max(1, Math.ceil(protocols.length / pageSize));
    const currentPage = Math.min(Math.max(1, page), totalPages);
    const startIdx = (currentPage - 1) * pageSize;
    const pageProtocols = protocols.slice(startIdx, startIdx + pageSize);

    const lines = pageProtocols.map((p) => {
      const num = p.protocolId.replace(/[^0-9]/g, '').padStart(2, '0');
      return `<code>[${TelegramBotService.escapeTelegramHtml(p.category)}]</code> <b>${TelegramBotService.escapeTelegramHtml(p.title)}</b>\n🔗 <a href="${SITE_META.siteUrl}/protocol-${num}">${SITE_META.siteUrl}/protocol-${num}</a>`;
    });

    const buttons                           = pageProtocols.map((p) => [
      {
        text: `📖 [${p.category}] ${p.title.length > 22 ? p.title.slice(0, 22) + '…' : p.title}`,
        callback_data: `cb:view:${p.protocolId}`,
      },
    ]);

    if (totalPages > 1) {
      const navRow                         = [];
      if (currentPage > 1) navRow.push({ text: `◀ 이전 (${currentPage - 1}/${totalPages})`, callback_data: `cb:list:${currentPage - 1}` });
      if (currentPage < totalPages) navRow.push({ text: `다음 (${currentPage + 1}/${totalPages}) ▶`, callback_data: `cb:list:${currentPage + 1}` });
      if (navRow.length > 0) buttons.push(navRow);
    }

    buttons.push([
      { text: '💡 차기 주제 추천', callback_data: 'cb:recommend' },
      { text: '📊 전체 통계', callback_data: 'cb:stats' },
    ]);

    const pageSuffix = totalPages > 1 ? ` · ${currentPage}/${totalPages}페이지` : '';
    return {
      text: `📑 <b>[생존 교범 라이브 목록]</b> (총 ${protocols.length}편${pageSuffix})\n\n` + lines.join('\n\n'),
      reply_markup: { inline_keyboard: buttons },
    };
  }

         renderListMessage()         {
    return this.renderListResponse().text;
  }

         renderViewMessage(protocolId        )         {
    if (!protocolId) {
      return '⚠️ 조회할 가이드 번호를 입력하세요. 예: <code>/view 01</code>';
    }

    const details = ProtocolGeneratorService.getProtocolDetails(protocolId);
    if (!details) {
      return `❌ 가이드 [${TelegramBotService.escapeTelegramHtml(protocolId)}]을 찾을 수 없습니다. /list 로 목록을 확인하세요.`;
    }

    const esc = TelegramBotService.escapeTelegramHtml;
    const { data, stepsStatus, locales } = details;
    const num = data.protocolId.replace(/[^0-9]/g, '').padStart(2, '0');

    const stepsText = stepsStatus
      .map((s) => {
        const statusIcon = s.exists ? `✓ (${(s.size / 1024).toFixed(1)}KB)` : '⚠️ 누락';
        const qaTag = s.auditReport
          ? ` | QA ${s.auditReport.score}점 ${s.auditReport.passed ? 'PASS' : 'FAIL'}`
          : '';
        return `  • <b>Step ${esc(s.stepNumber)}</b>: ${esc(s.title)}\n    └ 도면: <code>${esc(s.svgFileName)}</code> [${statusIcon}${qaTag}]`;
      })
      .join('\n');

    const materialsText = data.materials
      .map((m, idx) => `  ${idx + 1}. <b>${esc(m.name)}</b>: ${esc(m.desc)}`)
      .join('\n');

    return `🛡️ <b>[생존 가이드 전술 제원표 // ${esc(data.title)}]</b>

<b>제목:</b> ${esc(data.title)}
<b>분과:</b> <code>[${esc(data.category)}]</code> | <b>위협도:</b> ${esc(data.threatLevel)}
<b>요약:</b> ${esc(data.summary)}

<b>📐 4열 핵심 제원:</b>
• 소요 시간: <code>${esc(data.timeRequired)}</code>
• 생존율: <code>${esc(data.successRate)}</code>
• 난이도: <code>${esc(data.difficulty)}</code>
• 시간당 산출: <code>${esc(data.outputPerHour || 'N/A')}</code>

<b>🎒 필수 생존 물자 (MATERIALS):</b>
${materialsText}

<b>📐 3단계 실행 지침 및 벡터 도면:</b>
${stepsText}

<b>⚠️ 치명적 경고 (FATAL ERROR):</b>
• <b>${esc(data.fatalMistake.title)}</b>
  └ ${esc(data.fatalMistake.description)}

<b>🌐 다국어 번역 상태 (7개국어):</b>
• EN: ${locales.en ? '✓' : '❌'} | JA: ${locales.ja ? '✓' : '❌'} | ES: ${locales.es ? '✓' : '❌'}
• DE: ${locales.de ? '✓' : '❌'} | PT: ${locales.pt ? '✓' : '❌'} | ZH-TW: ${locales['zh-TW'] ? '✓' : '❌'}

🔗 <b>라이브:</b> <a href="${SITE_META.siteUrl}/protocol-${num}">${SITE_META.siteUrl}/protocol-${num}</a>`;
  }

          getViewKeyboard(protocolId        )                                     {
    const found = ProtocolGeneratorService.getProtocolById(protocolId);
    if (!found) return undefined;
    const cleanId = found.data.protocolId.toUpperCase().replace(/\s+/g, '');
    const num = cleanId.replace(/[^0-9]/g, '').padStart(2, '0');
    return {
      inline_keyboard: [
        [
          { text: '🌐 웹에서 열기', url: `${SITE_META.siteUrl}/protocol-${num}` },
          { text: '🎨 Stitch 프롬프트', callback_data: `cb:stitch:${cleanId}` },
        ],
        [
          { text: '📦 보관소로 격리(삭제)', callback_data: `cb:arch:${cleanId}` },
          { text: '📖 전체 목록으로', callback_data: 'cb:list' },
        ],
      ],
    };
  }

          async handleArchiveCommand(protocolId        , chatId                 )                  {
    if (!protocolId) {
      return '⚠️ 보관할 가이드 번호나 식별자를 입력하세요. 예: <code>/archive 02</code>';
    }

    try {
      const res = await ProtocolGeneratorService.archiveProtocol(protocolId, {
        triggerDeploy: true,
        githubToken: this.githubToken,
      });
      return `✅ <b>[격리 보관 완료]</b>\n${res.message}\n사이트가 재컴파일되어 Vercel에 반영되었습니다.`;
    } catch (e     ) {
      return `❌ 보관 처리 실패: ${e.message || String(e)}`;
    }
  }

          handleStitchCommand(topicOrId        )         {
    const prompt = ProtocolGeneratorService.generateStitchPrompt(topicOrId || '소나무 송진 상처 치료');
    return `🎨 <b>[Stitch 생성 프롬프트 명세서]</b>

아래 프롬프트를 복사하여 Stitch MCP 도구에 입력하시면, 정밀 모노라인 벡터 SVG 도면(FIG. 01~03)이 완비된 브루탈리즘 야전 교범 화면이 자동 생성됩니다:

<code>${TelegramBotService.escapeTelegramHtml(prompt)}</code>`;
  }

          renderStatusMessage()         {
    const commit = DeployService.getCurrentCommit();
    const protocols = ProtocolGeneratorService.listProtocols();
    const runtimeMode = process.env.VERCEL === '1'
      ? '☁️ Vercel Cloud Serverless Webhook (24/7 상시 가동)'
      : '💻 Local Process / Hybrid Mode';

    return `📡 <b>[시스템 및 배포 상태]</b>
• <b>라이브 URL:</b> <a href="${SITE_META.siteUrl}">${SITE_META.siteUrl}</a>
• <b>봇 구동 모드:</b> ${runtimeMode}
• <b>총 프로토콜:</b> ${protocols.length}편 (Stitch 벡터 도면 및 번역 완비)
• <b>최신 커밋:</b> <code>${commit.hash}</code>
• <b>커밋 메시지:</b> ${commit.message}
• <b>PWA 오프라인:</b> 활성화 (100% 영구 보존 캐시)`;
  }

          renderStatsMessage()         {
    const protocols = ProtocolGeneratorService.listProtocols();
    const catCounts                         = {};
    for (const p of protocols) {
      catCounts[p.category] = (catCounts[p.category] || 0) + 1;
    }

    const svgsDir = path.join(getRootDir(), 'content/svgs');
    const svgCount = fs.existsSync(svgsDir) ? fs.readdirSync(svgsDir).filter((f) => f.endsWith('.svg')).length : 0;

    const localesDir = path.join(getRootDir(), 'content/protocols/locales');
    const localeCount = fs.existsSync(localesDir) ? fs.readdirSync(localesDir).filter((f) => f.endsWith('.json')).length : 0;

    return `📊 <b>[생존 교범 인프라 통계 대시보드]</b>

<b>🏷️ 5대 핵심 도메인별 프로토콜 분포:</b>
• 💧 물·식량·보존 (FOOD): ${(catCounts['FOOD'] || 0) + (catCounts['WATER'] || 0)}편
• 🔥 불·거처·보온 (SHELTER): ${(catCounts['SHELTER'] || 0) + (catCounts['FIRE'] || 0)}편
• 🪓 도구·의복·공작 (TOOLS): ${catCounts['TOOLS'] || 0}편
• ⚗️ 소재·천연화학 (MATERIALS): ${catCounts['MATERIALS'] || 0}편
• 🧪 의약·위생·방호 (MEDICINE): ${catCounts['MEDICINE'] || 0}편
──────────────────
<b>📦 총 발행 프로토콜:</b> ${protocols.length}편
<b>🎨 정밀 테크니컬 벡터 SVG:</b> ${svgCount}종
<b>🌐 다국어 번역 데이터셋:</b> ${localeCount}종 (7개국어: KO/EN/JA/ES/DE/PT/ZH-TW)
<b>📶 PWA 오프라인 사전 캐시:</b> 가동 중`;
  }

          async handleRecommendCommand(
    chatId                 
  )                                                                                        {
    const { nextId, candidates } = ProtocolGeneratorService.getRecommendedTopics();

    const candidateLines = candidates
      .map(
        (c, idx) =>
          `<b>${idx + 1}. [${c.category}] ${c.title}</b>\n   └ 분과: ${c.domain}\n   └ 위급도: <code>${c.urgency}</code>`
      )
      .join('\n\n');

    const buttons                           = candidates.map((c, idx) => [
      {
        text: `🚀 후보 ${idx + 1} (${c.category}) 즉시 발행 & 배포`,
        callback_data: `cb:gen:rec:${idx}`,
      },
    ]);

    const replyMarkup                         = {
      inline_keyboard: buttons,
    };

    const text = `🎯 <b>[차기 프론티어 프로토콜 추천 // ${nextId}]</b>

현재 발행된 프로토콜 현황을 분석하여 아직 개척되지 않은 핵심 생존 분과 상위 3개 주제를 선정했습니다:

${candidateLines}

아래 버튼을 누르시면 <b>고증 검증 ➔ 3단계 SVG 도면(QA 감사) ➔ 7개국어 번역 ➔ Vercel 라이브 배포</b>까지 자동 가동됩니다.`;

    return { text, parse_mode: 'HTML', reply_markup: replyMarkup };
  }

          async handleDeployCommand()                  {
    const { workDir, isServerless } = ProtocolGeneratorService.prepareWritableWorkspace();
    try {
      await buildSite({ rootDir: workDir, silent: true });
      const files = isServerless ? DeployService.collectWorkspaceFiles(workDir) : undefined;
      const deploy = await DeployService.commitAndPush('chore: manual rebuild and deploy via telegram bot', {
        cwd: workDir,
        githubToken: this.githubToken,
        files,
      });
      if (deploy.success) {
        return `✅ <b>[배포 완료]</b> 최신 빌드가 Vercel에 반영되었습니다!\nCommit: <code>${deploy.commitHash || 'clean'}</code>\nURL: <a href="${SITE_META.siteUrl}">${SITE_META.siteUrl}</a>`;
      }
      return `⚠️ 빌드는 완료되었으나 푸시 실패: ${deploy.error}`;
    } catch (e) {
      return `❌ 빌드 중 오류 발생: ${e}`;
    } finally {
      ProtocolGeneratorService.cleanupWorkspace(workDir, isServerless);
    }
  }

          async handleGenerateCommand(
    topic        ,
    chatId                 
  )                                                  {
    if (!this.geminiApiKey) {
      return { text: '❌ GEMINI_API_KEY가 설정되어 있지 않습니다.', alreadySent: false };
    }
    if (!DeployService.hasLocalGit() && !this.githubToken) {
      return { text: '❌ 서버리스 환경에서 원격 커밋을 수행하려면 GITHUB_TOKEN 설정이 필요합니다.', alreadySent: false };
    }

    const initialSent = await this.client.sendMessage(
      chatId,
      `⏳ <b>[1/4] 프로토콜 생성 파이프라인 가동</b>\n• 주제: "<code>${topic || '자율 추천'}</code>"\n• 현재 단계: 한국어 마스터 본문 및 고증 설계 중...`,
      { parse_mode: 'HTML' }
    );
    const progressMsgId                     = initialSent?.result?.message_id;
    let skipFirstWaveProgress = true;

    const updateProgress = async (statusText        )                   => {
      if (skipFirstWaveProgress && statusText.includes('[1/4]')) {
        skipFirstWaveProgress = false;
        return false;
      }
      skipFirstWaveProgress = false;
      try {
        if (progressMsgId && this.client.editMessageText) {
          const editRes = await this.client.editMessageText(chatId, progressMsgId, statusText, { parse_mode: 'HTML' });
          return Boolean(editRes?.ok);
        }
      } catch {}
      return false;
    };

    try {
      const result = await ProtocolGeneratorService.generateNewProtocol({
        apiKey: this.geminiApiKey,
        topic: topic || undefined,
        triggerDeploy: true,
        githubToken: this.githubToken,
        onProgress: async (msg) => {
          await updateProgress(msg);
        },
      });

      const localeWarning = result.missingLocales?.length
        ? `\n⚠️ <i>일부 언어 번역 생략: ${result.missingLocales.join(', ')}</i>`
        : '';
      const doneMsg = `🎉 <b>[4/4] 신규 생존 가이드 발행 & 배포 성공!</b>\n\n<b>제목:</b> ${result.protocol?.title}\n<b>카테고리:</b> ${result.protocol?.category}${localeWarning}\n\n🌐 <a href="${result.liveUrl}">라이브 페이지 열기</a>`;
      const edited = await updateProgress(doneMsg);
      return { text: doneMsg, alreadySent: edited };
    } catch (e     ) {
      const errMsg = `❌ <b>생존 가이드 생성 중단</b>:\n${e.message || String(e)}`;
      const edited = await updateProgress(errMsg);
      return { text: errMsg, alreadySent: edited };
    }
  }

          async handleEditCommand(
    args        ,
    chatId                 
  )                                                  {
    if (!this.geminiApiKey) {
      return { text: '❌ GEMINI_API_KEY가 설정되어 있지 않습니다.', alreadySent: false };
    }
    if (!DeployService.hasLocalGit() && !this.githubToken) {
      return { text: '❌ 서버리스 환경에서 원격 커밋을 수행하려면 GITHUB_TOKEN 설정이 필요합니다.', alreadySent: false };
    }

    const parts = args.trim().split(/\s+/);
    if (parts.length < 2) {
      return {
        text: '⚠️ <b>형식 오류!</b> 다음과 같이 입력하세요:\n<code>/edit [가이드 번호] [수정할 내용]</code>\n예: <code>/edit 01 숯가루 채집 방법을 더 자세히 적어줘</code>',
        alreadySent: false,
      };
    }

    const protocolId = parts[0];
    const instructions = parts.slice(1).join(' ');

    const initialSent = await this.client.sendMessage(
      chatId,
      `⚙️ <b>[1/3] 생존 가이드 AI 수정 파이프라인 가동</b>\n대상: <code>${protocolId}</code>\n수정 지침: "${instructions}"`,
      { parse_mode: 'HTML' }
    );
    const progressMsgId                     = initialSent?.result?.message_id;
    let skipFirstEditProgress = true;

    const updateProgress = async (statusText        )                   => {
      if (skipFirstEditProgress && statusText.includes('[1/3]')) {
        skipFirstEditProgress = false;
        return false;
      }
      skipFirstEditProgress = false;
      try {
        if (progressMsgId && this.client.editMessageText) {
          const editRes = await this.client.editMessageText(chatId, progressMsgId, statusText, { parse_mode: 'HTML' });
          return Boolean(editRes?.ok);
        }
      } catch {}
      return false;
    };

    try {
      const result = await ProtocolGeneratorService.editExistingProtocol({
        apiKey: this.geminiApiKey,
        protocolId,
        instructions,
        triggerDeploy: true,
        githubToken: this.githubToken,
        onProgress: async (msg) => {
          await updateProgress(msg);
        },
      });

      const localeWarning = result.missingLocales?.length
        ? `\n⚠️ <i>일부 언어 번역 생략: ${result.missingLocales.join(', ')}</i>`
        : '';
      const doneMsg = `🎉 <b>[생존 가이드 수정 & 배포 완료!]</b>\n\n<b>제목:</b> ${result.protocol?.title}${localeWarning}\n\n🌐 <a href="${result.liveUrl}">라이브 페이지 열기</a>`;
      const edited = await updateProgress(doneMsg);
      return { text: doneMsg, alreadySent: edited };
    } catch (e     ) {
      const errMsg = `❌ 생존 가이드 수정 실패:\n${e.message || String(e)}`;
      const edited = await updateProgress(errMsg);
      return { text: errMsg, alreadySent: edited };
    }
  }

  /**
   * 백그라운드 롱 폴링 루프 시작 (로컬 폴링 모드 시 사용)
   */
         async startPolling()                {
    this.isPolling = true;
    console.log('🤖 [Telegram Bot] 고도화 원격 제어 봇 데몬이 시작되었습니다.');

    while (this.isPolling) {
      try {
        const response = await this.client.getUpdates(this.lastUpdateId + 1, 30);
        if (response.ok && Array.isArray(response.result)) {
          for (const update of response.result) {
            this.lastUpdateId = Math.max(this.lastUpdateId, update.update_id);
            await this.handleUpdate(update);
          }
        }
      } catch (err     ) {
        if (!this.isPolling) break;
        console.error('⚠️ [Telegram Bot Polling Error]:', err.message || err);
        await new Promise((res) => setTimeout(res, 5000));
      }
    }
  }

  /**
   * 폴링 안전 중지
   */
         stopPolling()       {
    this.isPolling = false;
    console.log('🛑 [Telegram Bot] 봇 데몬이 중지되었습니다.');
  }
}
