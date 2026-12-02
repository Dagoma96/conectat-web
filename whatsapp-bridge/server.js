import http from 'node:http';
import path from 'node:path';
import fs from 'node:fs';
import express from 'express';
import cors from 'cors';
import { Server as SocketIOServer } from 'socket.io';

const PORT = Number(process.env.PORT || 8080);
const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || '';
const CHAT_ID_FILE = process.env.HOME
  ? path.join(process.env.HOME, 'telegram_chat_id.txt')
  : './telegram_chat_id.txt';
const LEADS_FILE = process.env.HOME
  ? path.join(process.env.HOME, 'leads.json')
  : './leads.json';
const ADMIN_TOKEN = process.env.BRIDGE_ADMIN_TOKEN || 'changeme';
const ALLOWED_ORIGINS = (
  process.env.ALLOWED_ORIGINS || 'https://conectat-web.vercel.app,http://localhost:5174'
)
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

let agentChatId = process.env.TELEGRAM_CHAT_ID || loadSavedChatId();
let lastSessionId = null;
let pollingOffset = 0;

/** Maps Telegram message_id -> web sessionId */
const tgMsgToSession = new Map();
/** Active web sessions metadata */
const activeSessions = new Map();

function loadSavedChatId() {
  try {
    if (fs.existsSync(CHAT_ID_FILE)) {
      const saved = fs.readFileSync(CHAT_ID_FILE, 'utf8').trim();
      return saved || null;
    }
  } catch (err) {
    console.warn('Could not read saved chat id:', err?.message);
  }
  return null;
}

function saveChatId(chatId) {
  agentChatId = String(chatId);
  try {
    fs.writeFileSync(CHAT_ID_FILE, agentChatId, 'utf8');
  } catch (err) {
    console.warn('Could not persist chat id:', err?.message);
  }
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

async function tgApi(method, body) {
  if (!TELEGRAM_BOT_TOKEN) throw new Error('TELEGRAM_BOT_TOKEN not configured');
  const res = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!data.ok) {
    throw new Error(`Telegram ${method} error: ${data.description || res.status}`);
  }
  return data.result;
}

async function sendToAgent(htmlText) {
  if (!agentChatId) throw new Error('Agent Telegram chat not linked yet');
  return tgApi('sendMessage', {
    chat_id: agentChatId,
    text: htmlText,
    parse_mode: 'HTML',
  });
}

async function pollTelegram() {
  if (!TELEGRAM_BOT_TOKEN) return;

  while (true) {
    try {
      const updates = await tgApi('getUpdates', {
        offset: pollingOffset,
        timeout: 25,
        allowed_updates: ['message'],
      });

      for (const update of updates) {
        pollingOffset = update.update_id + 1;
        const msg = update.message;
        if (!msg || !msg.text) continue;

        const chatId = String(msg.chat.id);
        const text = msg.text.trim();

        if (text === '/start') {
          saveChatId(chatId);
          await tgApi('sendMessage', {
            chat_id: chatId,
            text: '✅ ¡Conectado a ConectaT! Aquí recibirás en tiempo real los mensajes de clientes que pidan asesor en la web.\n\nPara responder a un cliente, simplemente haz "Responder" (citar) sobre su mensaje.',
          });
          continue;
        }

        if (!agentChatId) {
          saveChatId(chatId);
        }

        if (chatId !== String(agentChatId)) continue;

        // 1) Quoted reply lookup
        const replyMsg = msg.reply_to_message;
        let targetSession = replyMsg?.message_id
          ? tgMsgToSession.get(replyMsg.message_id)
          : null;
        let cleanText = text;

        // 2) Fallback: [Web #XXXX] in quoted message text
        if (!targetSession && replyMsg?.text) {
          const qMatch = replyMsg.text.match(/\[Web #([A-Za-z0-9_-]+)\]/i);
          if (qMatch) targetSession = qMatch[1];
        }

        // 3) Fallback: #XXXX prefix
        if (!targetSession) {
          const prefixMatch = text.match(/^#([A-Za-z0-9_-]+)\s+([\s\S]+)$/);
          if (prefixMatch) {
            targetSession = prefixMatch[1];
            cleanText = prefixMatch[2].trim();
          }
        }

        // 4) Fallback: last active session
        if (!targetSession) {
          targetSession = lastSessionId;
        }

        if (targetSession && activeSessions.has(targetSession)) {
          if (/^\/(cerrar|fin|bot)$/i.test(cleanText)) {
            io.to(`session:${targetSession}`).emit('session_closed', {
              message:
                'La atención con el asesor humano ha finalizado. 👋 Ahora sigues conversando con Áron (Asistente Virtual).',
            });
            activeSessions.delete(targetSession);
            await tgApi('sendMessage', {
              chat_id: chatId,
              text: `✅ Sesión #${targetSession} cerrada. El cliente volvió a modo Áron (IA).`,
            }).catch(() => {});
          } else {
            io.to(`session:${targetSession}`).emit('agent_reply', {
              text: cleanText,
              timestamp: Date.now(),
            });
          }
        } else {
          await tgApi('sendMessage', {
            chat_id: chatId,
            text: targetSession
              ? `⚠️ La sesión #${targetSession} ya no está activa en la web.`
              : '⚠️ No hay sesiones web activas en este momento.',
          }).catch(() => {});
        }
      }
    } catch (err) {
      console.error('Telegram poll error:', err?.message || err);
      await new Promise((r) => setTimeout(r, 4000));
    }
  }
}

const app = express();
app.use(cors({ origin: ALLOWED_ORIGINS, credentials: true }));
app.use(express.json());

const server = http.createServer(app);
const io = new SocketIOServer(server, {
  cors: {
    origin: ALLOWED_ORIGINS,
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

io.on('connection', (socket) => {
  socket.on('join_session', async ({ sessionId, context }) => {
    if (!sessionId || typeof sessionId !== 'string') return;
    socket.join(`session:${sessionId}`);
    const isNew = !activeSessions.has(sessionId);
    activeSessions.set(sessionId, { joinedAt: Date.now() });
    lastSessionId = sessionId;

    socket.emit('bridge_status', { connected: Boolean(agentChatId) });

    if (isNew && agentChatId && context) {
      try {
        const intro = `🔔 <b>[Web #${escapeHtml(sessionId)}]</b> Nuevo cliente solicita asesor humano.\n\n<i>Resumen previo:</i>\n${escapeHtml(String(context).slice(0, 2500))}\n\n<i>(Responde citando este mensaje para contestar en la web)</i>`;
        const sent = await sendToAgent(intro);
        if (sent?.message_id) {
          tgMsgToSession.set(sent.message_id, sessionId);
        }
      } catch (err) {
        console.error('Error sending intro to Telegram:', err);
      }
    }
  });

  socket.on('client_message', async ({ sessionId, text }) => {
    if (!sessionId || !text || typeof text !== 'string') return;
    lastSessionId = sessionId;

    if (!agentChatId) {
      socket.emit('bridge_error', {
        message: 'El asesor aún no ha vinculado Telegram.',
      });
      return;
    }

    try {
      const payload = `💬 <b>[Web #${escapeHtml(sessionId)}]</b>\n${escapeHtml(text.trim())}`;
      const sent = await sendToAgent(payload);
      if (sent?.message_id) {
        tgMsgToSession.set(sent.message_id, sessionId);
      }
    } catch (err) {
      console.error('Error forwarding message to Telegram:', err);
      socket.emit('bridge_error', {
        message: 'No se pudo entregar el mensaje al asesor.',
      });
    }
  });

  socket.on('close_session', async ({ sessionId }) => {
    if (!sessionId || !activeSessions.has(sessionId)) return;
    activeSessions.delete(sessionId);
    if (agentChatId) {
      await sendToAgent(`ℹ️ El cliente finalizó la sesión <b>#${escapeHtml(sessionId)}</b> y volvió con Áron.`).catch(() => {});
    }
  });
});

function readLeads() {
  try {
    if (fs.existsSync(LEADS_FILE)) {
      return JSON.parse(fs.readFileSync(LEADS_FILE, 'utf8'));
    }
  } catch (err) {
    console.warn('Could not read leads file:', err?.message);
  }
  return [];
}

function saveLead(lead) {
  const leads = readLeads();
  const record = {
    id: Date.now().toString(36),
    sessionId: lead.sessionId || null,
    name: String(lead.name || '').trim().slice(0, 120),
    email: String(lead.email || '').trim().slice(0, 160),
    phone: String(lead.phone || '').trim().slice(0, 40),
    createdAt: new Date().toISOString(),
  };
  leads.push(record);
  fs.writeFileSync(LEADS_FILE, JSON.stringify(leads, null, 2), 'utf8');
  return record;
}

app.post('/api/leads', (req, res) => {
  const { name, email, phone, sessionId } = req.body || {};
  if (!name && !email && !phone) {
    return res.status(400).json({ error: 'At least one contact field is required' });
  }
  const record = saveLead({ name, email, phone, sessionId });
  return res.status(201).json({ ok: true, lead: record });
});

app.get('/api/leads', (req, res) => {
  if (req.query.token !== ADMIN_TOKEN) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  return res.json({ ok: true, count: readLeads().length, leads: readLeads() });
});

app.get('/health', (_req, res) => {
  res.json({
    ok: true,
    mode: 'telegram',
    telegramConnected: Boolean(agentChatId),
    activeSessions: activeSessions.size,
  });
});

server.listen(PORT, () => {
  console.log(`ConectaT Telegram Bridge listening on port ${PORT}`);
  if (TELEGRAM_BOT_TOKEN) {
    pollTelegram();
  } else {
    console.warn('TELEGRAM_BOT_TOKEN is not set.');
  }
});
