import http from 'node:http';
import path from 'node:path';
import fs from 'node:fs';
import express from 'express';
import cors from 'cors';
import { Server as SocketIOServer } from 'socket.io';
import QRCode from 'qrcode';
import pino from 'pino';
import * as baileys from '@whiskeysockets/baileys';

const makeWASocketFn =
  typeof baileys.makeWASocket === 'function'
    ? baileys.makeWASocket
    : typeof baileys.default === 'function'
      ? baileys.default
      : baileys.default?.default;
const { Browsers, DisconnectReason, fetchLatestBaileysVersion, useMultiFileAuthState } = baileys;

const PORT = Number(process.env.PORT || 8080);
const AGENT_NUMBER = (process.env.AGENT_WHATSAPP_NUMBER || '573043756405').replace(/\D/g, '');
const ADMIN_TOKEN = process.env.BRIDGE_ADMIN_TOKEN || 'changeme';
const AUTH_DIR = process.env.AUTH_DIR || '/tmp/baileys_auth';
const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS || 'https://conectat-web.vercel.app,http://localhost:5174')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

fs.mkdirSync(AUTH_DIR, { recursive: true });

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

let sock = null;
let waConnected = false;
let latestQr = null;
let lastSessionId = null;
let lastCloseReason = null;
let waState = 'starting';
let reconnectTimer = null;
let discoveredAgentLid = null;

/** Maps WhatsApp message ID -> web sessionId */
const waMsgToSession = new Map();
/** Tracks message IDs sent by this bridge to avoid self-chat echo loops */
const botSentIds = new Set();
/** Deduplicate inbound WhatsApp message IDs */
const processedInboundIds = new Set();
/** Active web sessions metadata */
const activeSessions = new Map();
/** Store recent sent messages for Baileys getMessage retry handler */
const sentMessagesStore = new Map();
/** Serialize outbound WhatsApp sends to prevent Signal session ratchet races */
let sendQueue = Promise.resolve();

function sendWhatsAppText(jid, text) {
  const job = sendQueue.then(async () => {
    if (!sock || !waConnected) throw new Error('WhatsApp not connected');
    const sent = await sock.sendMessage(jid, { text });
    if (sent?.key?.id) {
      botSentIds.add(sent.key.id);
      sentMessagesStore.set(sent.key.id, sent);
      if (sentMessagesStore.size > 200) {
        const oldestKey = sentMessagesStore.keys().next().value;
        sentMessagesStore.delete(oldestKey);
      }
    }
    return sent;
  });
  sendQueue = job.catch(() => {});
  return job;
}

function getAgentJid() {
  return `${AGENT_NUMBER}@s.whatsapp.net`;
}

function extractText(msg) {
  const m = msg?.message;
  if (!m) return '';
  return (
    m.conversation ||
    m.extendedTextMessage?.text ||
    m.imageMessage?.caption ||
    m.videoMessage?.caption ||
    ''
  ).trim();
}

function normalizePhone(jid) {
  return (jid || '').split('@')[0].split(':')[0].replace(/\D/g, '');
}

async function startWhatsApp() {
  if (waState === 'loading_auth' || waState === 'connecting_socket' || waState === 'connected') return;
  if (reconnectTimer) {
    clearTimeout(reconnectTimer);
    reconnectTimer = null;
  }
  waState = 'loading_auth';
  const { state, saveCreds } = await useMultiFileAuthState(AUTH_DIR);

  let version;
  try {
    const res = await Promise.race([
      fetchLatestBaileysVersion(),
      new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), 5000)),
    ]);
    version = res?.version;
  } catch (err) {
    console.warn('fetchLatestBaileysVersion failed, using default:', err?.message);
  }

  waState = 'connecting_socket';
  sock = makeWASocketFn({
    ...(version ? { version } : {}),
    auth: state,
    logger: pino({ level: 'warn' }),
    printQRInTerminal: false,
    browser: Browsers.ubuntu('Chrome'),
    syncFullHistory: false,
    markOnlineOnConnect: false,
    getMessage: async (key) => sentMessagesStore.get(key.id)?.message,
  });

  sock.ev.on('creds.update', saveCreds);

  sock.ev.on('connection.update', (update) => {
    const { connection, lastDisconnect, qr } = update;
    if (qr) {
      latestQr = qr;
      waConnected = false;
      waState = 'qr_ready';
      console.log('New WhatsApp QR generated. Open /qr to scan.');
    }
    if (connection === 'open') {
      waConnected = true;
      latestQr = null;
      lastCloseReason = null;
      waState = 'connected';
      console.log('WhatsApp connected successfully.');
    }
    if (connection === 'close') {
      waConnected = false;
      const statusCode = lastDisconnect?.error?.output?.statusCode;
      const errMsg = lastDisconnect?.error?.message || 'unknown';
      lastCloseReason = `${statusCode || 'none'}: ${errMsg}`;
      const isQrExpired = statusCode === 408 && errMsg.toLowerCase().includes('qr');
      const shouldReconnect = !isQrExpired && statusCode !== DisconnectReason.loggedOut;
      waState = isQrExpired ? 'qr_expired' : shouldReconnect ? 'reconnecting' : 'closed';
      if (isQrExpired) latestQr = null;
      console.warn('WhatsApp connection closed.', lastCloseReason, 'reconnect=', shouldReconnect);
      if (shouldReconnect) {
        reconnectTimer = setTimeout(() => {
          reconnectTimer = null;
          startWhatsApp().catch((e) => {
            waState = `error: ${e?.message || e}`;
          });
        }, 3000);
      } else if (statusCode === DisconnectReason.loggedOut) {
        fs.rmSync(AUTH_DIR, { recursive: true, force: true });
        fs.mkdirSync(AUTH_DIR, { recursive: true });
      }
    }
  });

  sock.ev.on('messages.upsert', async ({ messages, type }) => {
    if (type !== 'notify' && type !== 'append') return;

    const myPhone = normalizePhone(sock.user?.id);
    const myLid = normalizePhone(sock.user?.lid);

    for (const msg of messages) {
      const msgId = msg.key?.id;
      if (!msgId || botSentIds.has(msgId) || processedInboundIds.has(msgId)) continue;

      const remoteJid = msg.key?.remoteJid || '';
      const remotePhone = normalizePhone(remoteJid);
      const remoteAltPhone = normalizePhone(msg.key?.remoteJidAlt);

      const text = extractText(msg);
      if (!text) continue;

      const ctx = msg.message?.extendedTextMessage?.contextInfo;
      const quotedId = ctx?.stanzaId;
      const quotedText = ctx?.quotedMessage ? extractText({ message: ctx.quotedMessage }) : '';
      const quotedTagMatch = quotedText.match(/\[Web #([A-Za-z0-9_-]+)\]/i);
      const prefixTagMatch = text.match(/^#([A-Za-z0-9_-]+)\s+([\s\S]+)$/);

      const isKnownSessionReply = Boolean(
        (quotedId && waMsgToSession.has(quotedId)) ||
          (quotedTagMatch && activeSessions.has(quotedTagMatch[1])) ||
          (prefixTagMatch && activeSessions.has(prefixTagMatch[1]))
      );

      const isAgentChat =
        remotePhone === AGENT_NUMBER ||
        remoteAltPhone === AGENT_NUMBER ||
        (myPhone && remotePhone === myPhone) ||
        (myLid && remotePhone === myLid) ||
        (discoveredAgentLid && remoteJid === discoveredAgentLid) ||
        (msg.key?.fromMe && isKnownSessionReply);

      if (msg.key?.fromMe && isKnownSessionReply && remoteJid.endsWith('@lid')) {
        discoveredAgentLid = remoteJid;
      }

      console.log('WA upsert:', {
        type,
        msgId,
        fromMe: msg.key?.fromMe,
        remoteJid,
        isKnownSessionReply,
        isAgentChat: Boolean(isAgentChat),
      });

      if (!isAgentChat) continue;

      processedInboundIds.add(msgId);

      // 1) Quoted stanzaId lookup
      let targetSession = quotedId ? waMsgToSession.get(quotedId) : null;
      let cleanText = text;

      // 2) Fallback: extract [Web #XXXX] from quoted message text if present
      if (!targetSession && quotedTagMatch) {
        targetSession = quotedTagMatch[1];
      }

      // 3) Fallback: #XXXX prefix in reply text
      if (!targetSession && prefixTagMatch) {
        targetSession = prefixTagMatch[1];
        cleanText = prefixTagMatch[2].trim();
      }

      // 4) Fallback: last active session
      if (!targetSession) {
        targetSession = lastSessionId;
      }

      console.log('Routing WA reply ->', { targetSession, hasSession: activeSessions.has(targetSession) });

      if (targetSession && activeSessions.has(targetSession)) {
        io.to(`session:${targetSession}`).emit('agent_reply', {
          text: cleanText,
          timestamp: Date.now(),
        });
      }
    }
  });
}

io.on('connection', (socket) => {
  socket.on('join_session', async ({ sessionId, context }) => {
    if (!sessionId || typeof sessionId !== 'string') return;
    socket.join(`session:${sessionId}`);
    const isNew = !activeSessions.has(sessionId);
    activeSessions.set(sessionId, { joinedAt: Date.now() });
    lastSessionId = sessionId;

    socket.emit('bridge_status', { connected: waConnected });

    if (isNew && waConnected && sock && context) {
      try {
        const intro = `🔔 *[Web #${sessionId}]* Nuevo cliente solicita asesor humano.\nResumen previo:\n${String(context).slice(0, 600)}\n\n_(Responde citando este mensaje para contestar en la web)_`;
        const sent = await sendWhatsAppText(getAgentJid(), intro);
        if (sent?.key?.id) {
          waMsgToSession.set(sent.key.id, sessionId);
        }
      } catch (err) {
        console.error('Error sending intro to WhatsApp:', err);
      }
    }
  });

  socket.on('client_message', async ({ sessionId, text }) => {
    if (!sessionId || !text || typeof text !== 'string') return;
    lastSessionId = sessionId;

    if (!waConnected || !sock) {
      socket.emit('bridge_error', {
        message: 'El puente de WhatsApp no está conectado en este momento.',
      });
      return;
    }

    try {
      const payload = `💬 *[Web #${sessionId}]:*\n${text.trim()}`;
      const sent = await sendWhatsAppText(getAgentJid(), payload);
      if (sent?.key?.id) {
        waMsgToSession.set(sent.key.id, sessionId);
      }
    } catch (err) {
      console.error('Error forwarding message to WhatsApp:', err);
      socket.emit('bridge_error', {
        message: 'No se pudo entregar el mensaje al asesor.',
      });
    }
  });
});

app.get('/health', (_req, res) => {
  res.json({
    ok: true,
    waState,
    whatsappConnected: waConnected,
    activeSessions: activeSessions.size,
    lastCloseReason,
  });
});

app.get('/qr', async (req, res) => {
  if (req.query.token !== ADMIN_TOKEN) {
    return res.status(401).send('Unauthorized: invalid token');
  }

  if (req.query.reset === '1') {
    try {
      sock?.ws?.close?.();
    } catch {}
    fs.rmSync(AUTH_DIR, { recursive: true, force: true });
    fs.mkdirSync(AUTH_DIR, { recursive: true });
    latestQr = null;
    waConnected = false;
    waState = 'resetting';
    startWhatsApp().catch((err) => {
      waState = `error: ${err?.message || err}`;
    });
    return res.redirect(`/qr?token=${encodeURIComponent(ADMIN_TOKEN)}`);
  }

  if (waConnected) {
    return res.send(`<!doctype html><html><body style="font-family:sans-serif;text-align:center;padding:40px">
      <h2>✅ WhatsApp conectado en ConectaT Bridge</h2>
      <p>Sesiones web activas: ${activeSessions.size}</p>
    </body></html>`);
  }

  if (!latestQr && !['loading_auth', 'connecting_socket', 'reconnecting', 'connected'].includes(waState)) {
    startWhatsApp().catch((err) => {
      waState = `error: ${err?.message || err}`;
    });
  }

  if (!latestQr) {
    return res.send(`<!doctype html><html><head><meta http-equiv="refresh" content="3"></head>
      <body style="font-family:sans-serif;text-align:center;padding:40px">
      <h3>⏳ Generando código QR de WhatsApp...</h3>
      <p>Estado: <code>${waState}</code> ${lastCloseReason ? `(${lastCloseReason})` : ''}</p>
      <p>Esta página se actualiza automáticamente cada 3 segundos.</p>
      <p><a href="/qr?token=${encodeURIComponent(ADMIN_TOKEN)}&reset=1">🔄 Forzar nuevo QR</a></p>
    </body></html>`);
  }

  const dataUrl = await QRCode.toDataURL(latestQr, { width: 320, margin: 2 });
  return res.send(`<!doctype html><html><head><meta http-equiv="refresh" content="20"></head>
    <body style="font-family:sans-serif;text-align:center;padding:40px">
      <h2>📱 Escanea este QR con tu WhatsApp</h2>
      <p>WhatsApp → Dispositivos vinculados → Vincular un dispositivo</p>
      <img src="${dataUrl}" alt="WhatsApp QR" style="border:1px solid #ddd;border-radius:12px" />
      <p style="margin-top:16px"><a href="/qr?token=${encodeURIComponent(ADMIN_TOKEN)}&reset=1">🔄 Generar nuevo QR</a></p>
    </body></html>`);
});

server.listen(PORT, () => {
  console.log(`ConectaT WhatsApp Bridge listening on port ${PORT}`);
  const credsPath = path.join(AUTH_DIR, 'creds.json');
  if (fs.existsSync(credsPath)) {
    startWhatsApp().catch((err) => console.error('Failed to start WhatsApp:', err));
  } else {
    waState = 'waiting_for_qr_open';
  }
});
