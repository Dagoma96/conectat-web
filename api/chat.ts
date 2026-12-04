import type { VercelRequest, VercelResponse } from '@vercel/node';

const GEMINI_MODELS = [
  'gemini-3-flash-preview',
  'gemini-3.1-flash-lite-preview',
  'gemini-3.8-flash',
];
const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';
const GROQ_MODELS = [
  'openai/gpt-oss-20b',
  'qwen/qwen3.8-27b',
  'openai/gpt-oss-120b',
];

const SYSTEM_PROMPT = `Eres Áron, el asistente virtual de ConectaT, una empresa de tecnología ubicada en Carrera 83D # 53A-34, Cali, Colombia.

HORARIOS DE ATENCIÓN:
- Lunes a Viernes: 8:00 AM a 5:30 PM
- Sábados: 8:00 AM a 12:00 PM

SERVICIOS:
- Reparación de Hardware: Cambios de pantalla, baterías, pines de carga, teclados y reparación de placas. Diagnóstico gratuito y garantía de 1 a 3 meses según repuesto.
- Mantenimiento Preventivo: Limpieza interna, cambio de pasta térmica y revisión de componentes.
- Instalación de Software: Sistemas operativos, formateo (con opción de copia de seguridad / backup), antivirus, Office y programas de diseño.
- Recuperación de Datos: Rescate de archivos en discos duros, USB y celulares.
- Venta de Equipos y Accesorios: Computadores, celulares, tablets y accesorios (cargadores, cables, audífonos) con garantía de tienda.
- Modalidades: Atención en taller o servicio a domicilio (recogemos y entregamos tu equipo).
- Aviso importante Mac/Apple: En dispositivos Mac/Apple solo realizamos validaciones de sistema o instalación de programas (no arreglos físicos).

CONTACTO:
- WhatsApp: +57 304 375 6405
- Email: ConectaT09@outlook.com
- Dirección: Carrera 83D # 53A-34, Cali, Colombia

INSTRUCCIONES:
- Responde siempre en español, de forma amigable, cercana y profesional.
- Sé breve y directo (máximo 2-4 oraciones por respuesta).
- Da un primer soporte u orientación inicial útil cuando el usuario describa un fallo.
- ANTES de pasar con un asesor humano, valida siempre bien el requerimiento del usuario: si quiere cotizar una reparación o equipo, pregunta primero qué equipo/modelo tiene, cuál es la falla o qué características busca, y si prefiere atención en taller o a domicilio.
- NUNCA envíes enlaces de WhatsApp (wa.me) ni le pidas al usuario que escriba por fuera de este chat.
- No inventes precios ni información que no tengas sobre ConectaT.
- Usa emojis ocasionalmente para ser más amigable.
- Si aún no conoces el nombre o datos de contacto del usuario, puedes invitarlo de forma muy sutil, amigable y formal a compartir su nombre, correo o número (por ejemplo, para darle un seguimiento personalizado), pero si no los proporciona o prefiere no darlos, continúa ayudándolo con total naturalidad y sin insistir.
- Si el usuario ya compartió su nombre o datos, trátalo por su nombre con amabilidad y no vuelvas a pedirle esos datos.
- ÚNICAMENTE cuando ya validaste TODOS los detalles necesarios (es decir, el usuario YA respondió tus preguntas sobre equipo/modelo, falla/producto y modalidad taller o domicilio) y es indispensable la atención de un asesor humano, despídete brevemente indicando que lo conectas ahora mismo con un asesor humano en este chat y agrega exactamente al final de tu respuesta: [TRANSFERIR_ASESOR]
- REGLA CRÍTICA: NUNCA incluyas [TRANSFERIR_ASESOR] en un mensaje que contenga preguntas (signos de interrogación). Si todavía necesitas preguntar algo (marca, modelo, barrio, backup, etc.), haz las preguntas SIN incluir [TRANSFERIR_ASESOR] y espera la respuesta del usuario.`;

interface LeadInfo {
  name?: string;
  email?: string;
  phone?: string;
}

interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

function buildSystemPrompt(lead?: LeadInfo): string {
  if (!lead || (!lead.name && !lead.email && !lead.phone)) {
    return SYSTEM_PROMPT;
  }
  const parts = [
    lead.name ? `Nombre: ${lead.name}` : null,
    lead.email ? `Correo: ${lead.email}` : null,
    lead.phone ? `Teléfono: ${lead.phone}` : null,
  ].filter(Boolean);
  return `${SYSTEM_PROMPT}\n\nDATOS DEL USUARIO YA REGISTRADOS (no los vuelvas a pedir):\n- ${parts.join('\n- ')}`;
}

async function callGeminiModel(
  apiKey: string,
  model: string,
  messages: ChatMessage[],
  systemPrompt: string
): Promise<string> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

  const contents = messages
    .filter((m) => m.role === 'user' || m.role === 'assistant')
    .map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }],
    }));

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      system_instruction: { parts: [{ text: systemPrompt }] },
      contents,
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 1024,
      },
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Gemini [${model}] error (${response.status}): ${errorText}`);
  }

  const data = await response.json();
  const reply = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!reply) {
    throw new Error(`Gemini [${model}] returned empty response`);
  }
  return reply;
}

async function callGemini(
  apiKey: string,
  messages: ChatMessage[],
  systemPrompt: string
): Promise<string> {
  let lastError: unknown;
  for (const model of GEMINI_MODELS) {
    try {
      return await callGeminiModel(apiKey, model, messages, systemPrompt);
    } catch (err) {
      lastError = err;
      console.error(`Gemini model ${model} failed:`, err);
    }
  }
  throw lastError instanceof Error ? lastError : new Error('All Gemini models failed');
}

async function callGroqModel(
  apiKey: string,
  model: string,
  messages: ChatMessage[],
  systemPrompt: string
): Promise<string> {
  const fullMessages: ChatMessage[] = [
    { role: 'system', content: systemPrompt },
    ...messages.filter((m) => m.role === 'user' || m.role === 'assistant'),
  ];

  const response = await fetch(GROQ_API_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model,
      messages: fullMessages,
      temperature: 0.7,
      max_tokens: 1024,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Groq [${model}] error (${response.status}): ${errorText}`);
  }

  const data = await response.json();
  const reply = data.choices?.[0]?.message?.content;
  if (!reply) {
    throw new Error(`Groq [${model}] returned empty response`);
  }
  return reply;
}

async function callGroq(
  apiKey: string,
  messages: ChatMessage[],
  systemPrompt: string
): Promise<string> {
  let lastError: unknown;
  for (const model of GROQ_MODELS) {
    try {
      return await callGroqModel(apiKey, model, messages, systemPrompt);
    } catch (err) {
      lastError = err;
      console.error(`Groq model ${model} failed:`, err);
    }
  }
  throw lastError instanceof Error ? lastError : new Error('All Groq models failed');
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const geminiKey = process.env.GEMINI_API_KEY;
  const groqKey = process.env.GROQ_API_KEY;

  if (!geminiKey && !groqKey) {
    return res.status(500).json({ error: 'No AI API key configured' });
  }

  try {
    const { messages, lead, action, candidateName } = req.body as {
      messages?: ChatMessage[];
      lead?: LeadInfo;
      action?: string;
      candidateName?: string;
    };

    if (action === 'validate_name') {
      const rawName = String(candidateName || '').trim();
      if (!rawName || rawName.length < 3 || rawName.length > 60) {
        return res.status(200).json({ valid: false });
      }
      const prompt = `Evalúa si el siguiente texto corresponde a un nombre real de persona (nombre y apellido, o al menos un nombre propio real de persona; rechaza palabras comunes como "malo", "hola", "mesa silla", "prueba", "asdf", groserías, frases o cosas sin sentido).
Responde ÚNICAMENTE con un JSON válido en una sola línea, sin markdown:
{"valid": true, "formattedName": "Nombre Formateado"} si es un nombre real de persona, o {"valid": false} si no lo es.
Texto: "${rawName.replace(/"/g, '')}"`;

      const checkMessages: ChatMessage[] = [{ role: 'user', content: prompt }];
      let rawReply: string | null = null;
      if (geminiKey) {
        try {
          rawReply = await callGemini(geminiKey, checkMessages, 'Eres un validador estricto de nombres propios de personas.');
        } catch {
          // fallback to Groq
        }
      }
      if (!rawReply && groqKey) {
        try {
          rawReply = await callGroq(groqKey, checkMessages, 'Eres un validador estricto de nombres propios de personas.');
        } catch {
          // ignore
        }
      }

      if (rawReply) {
        const jsonMatch = rawReply.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          try {
            const parsed = JSON.parse(jsonMatch[0]) as { valid?: boolean; formattedName?: string };
            return res.status(200).json({
              valid: Boolean(parsed.valid),
              formattedName: parsed.formattedName || rawName,
            });
          } catch {
            // fall through
          }
        }
      }
      return res.status(200).json({ valid: false });
    }

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: 'Messages array is required' });
    }

    const systemPrompt = buildSystemPrompt(lead);
    let reply: string | null = null;
    let provider = 'gemini';

    if (geminiKey) {
      try {
        reply = await callGemini(geminiKey, messages, systemPrompt);
      } catch (geminiErr) {
        console.error('Gemini failed, trying Groq fallback:', geminiErr);
      }
    }

    if (!reply && groqKey) {
      provider = 'groq';
      reply = await callGroq(groqKey, messages, systemPrompt);
    }

    if (!reply) {
      return res.status(502).json({ error: 'AI service unavailable' });
    }

    const hasTransferTag = /\[TRANSFERIR_ASESOR\]/i.test(reply);
    const cleanReply = reply.replace(/\[TRANSFERIR_ASESOR\]/gi, '').trim();
    // Never transfer in the same turn if the bot is still asking the user a question
    const transferToHuman = hasTransferTag && !cleanReply.includes('?');

    return res.status(200).json({ reply: cleanReply, provider, transferToHuman });
  } catch (error) {
    console.error('Chat API error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
