import http from 'node:http';
import path from 'node:path';
import fs from 'node:fs';
import express from 'express';
import cors from 'cors';
import { Server as SocketIOServer } from 'socket.io';
import QRCode from 'qrcode';
import pino from 'pino';
import makeWASocket, {
  Browsers,
  DisconnectReason,
  fetchLatestBaileysVersion,
  useMultiFileAuthState,
} from '@whiskeysockets/baileys';

const PORT = Number(process.env.PORT || 8080);
const AGENT_NUMBER = (process.env.AGENT_WHATSAPP_NUMBER || '573043756405').replace(/\D/g, '');
const ADMIN_TOKEN = process.env.BRIDGE_ADMIN_TOKEN || 'changeme';
const AUTH_DIR = process.env.AUTH_DIR || (process.env.HOME ? path.join(process.env.HOME, 'baileys_auth') : './baileys_auth');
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

/** Maps WhatsApp message ID -> web sessionId */
const waMsgToSession = new Map();
/** Tracks message IDs sent by this bridge to avoid self-chat echo loops */
const botSentIds = new Set();
/** Active web sessions metadata */
const activeSessions = new Map();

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
  const { state, saveCreds } = await useMultiFileAuthState(AUTH_DIR);
  const { version } = await fetchLatestBaileysVersion();

  sock = makeWASocket({
    version,
    auth: state,
    logger: pino({ level: 'warn' }),
    printQRInTerminal: false,
    browser: Browsers.ubuntu('Chrome'),
  });

  sock.ev.on('creds.update', saveCreds);

  sock.ev.on('connection.update', (update) => {
    const { connection, lastDisconnect, qr } = update;
    if (qr) {
      latestQr = qr;
      waConnected = false;
      console.log('New WhatsApp QR generated. Open /qr to scan.');
    }
    if (connection === 'open') {
      waConnected = true;
      latestQr = null;
      lastCloseReason = null;
      console.log('WhatsApp connected successfully.');
    }
    if (connection === 'close') {
      waConnected = false;
      const statusCode = lastDisconnect?.error?.output?.statusCode;
      const errMsg = lastDisconnect?.error?.message || 'unknown';
      lastCloseReason = `${statusCode || 'none'}: ${errMsg}`;
      const shouldReconnect = statusCode !== DisconnectReason.loggedOut;
      console.warn('WhatsApp connection closed.', lastCloseReason, 'reconnect=', shouldReconnect);
      if (shouldReconnect) {
        setTimeout(startWhatsApp, 4000);
      } else {
        fs.rmSync(AUTH_DIR, { recursive: true, force: true });
        fs.mkdirSync(AUTH_DIR, { recursive: true });
        setTimeout(startWhatsApp, 2000);
      }
    }
  });

  sock.ev.on('messages.upsert', async ({ messages, type }) => {
    if (type !== 'notify') return;

    for (const msg of messages) {
      const msgId = msg.key?.id;
      if (!msgId || botSentIds.has(msgId)) continue;

      const remotePhone = normalizePhone(msg.key?.remoteJid);
      if (remotePhone !== AGENT_NUMBER) continue;

      const text = extractText(msg);
      if (!text) continue;

      // Determine target web session: quoted message -> #ID prefix -> last active session
      const quotedId = msg.message?.extendedTextMessage?.contextInfo?.stanzaId;
      let targetSession = quotedId ? waMsgToSession.get(quotedId) : null;
      let cleanText = text;

      if (!targetSession) {
        const tagMatch = text.match(/^#([A-Za-z0-9_-]+)\s+([\s\S]+)$/);
        if (tagMatch) {
          targetSession = tagMatch[1];
          cleanText = tagMatch[2].trim();
        }
      }

      if (!targetSession) {
        targetSession = lastSessionId;
      }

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
        const sent = await sock.sendMessage(getAgentJid(), { text: intro });
        if (sent?.key?.id) {
          botSentIds.add(sent.key.id);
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
      const sent = await sock.sendMessage(getAgentJid(), { text: payload });
      if (sent?.key?.id) {
        botSentIds.add(sent.key.id);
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
    whatsappConnected: waConnected,
    activeSessions: activeSessions.size,
    lastCloseReason,
  });
});

app.get('/qr', async (req, res) => {
  if (req.query.token !== ADMIN_TOKEN) {
    return res.status(401).send('Unauthorized: invalid token');
  }

  if (waConnected) {
    return res.send(`<!doctype html><html><body style="font-family:sans-serif;text-align:center;padding:40px">
      <h2>✅ WhatsApp conectado en ConectaT Bridge</h2>
      <p>Sesiones web activas: ${activeSessions.size}</p>
    </body></html>`);
  }

  if (!latestQr) {
    return res.send(`<!doctype html><html><head><meta http-equiv="refresh" content="3"></head>
      <body style="font-family:sans-serif;text-align:center;padding:40px">
      <h3>⏳ Generando código QR de WhatsApp...</h3>
      <p>Esta página se actualiza automáticamente cada 3 segundos.</p>
    </body></html>`);
  }

  const dataUrl = await QRCode.toDataURL(latestQr, { width: 320, margin: 2 });
  return res.send(`<!doctype html><html><head><meta http-equiv="refresh" content="15"></head>
    <body style="font-family:sans-serif;text-align:center;padding:40px">
      <h2>📱 Escanea este QR con tu WhatsApp</h2>
      <p>WhatsApp → Dispositivos vinculados → Vincular un dispositivo</p>
      <img src="${dataUrl}" alt="WhatsApp QR" style="border:1px solid #ddd;border-radius:12px" />
    </body></html>`);
});

server.listen(PORT, () => {
  console.log(`ConectaT WhatsApp Bridge listening on port ${PORT}`);
  startWhatsApp().catch((err) => console.error('Failed to start WhatsApp:', err));
});
