import { useState, useEffect, useRef } from "react";
import { FaTimes, FaWrench, FaMobileAlt, FaHeadset, FaUserTie, FaPaperPlane, FaUndo } from "react-icons/fa";
import { motion, AnimatePresence } from "framer-motion";
import { io, type Socket } from "socket.io-client";
import { CONTACT_INFO } from '../data/constants';

const WA_BRIDGE_URL =
  import.meta.env.VITE_WA_BRIDGE_URL || 'https://conectat-wa-bridge.azurewebsites.net';

type Message = {
  id: number;
  type: 'bot' | 'user';
  text: string;
};

interface ChatHistoryMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface LeadInfo {
  name: string;
  email: string;
  phone: string;
}

const ChatBot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [showOptions, setShowOptions] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [chatHistory, setChatHistory] = useState<ChatHistoryMessage[]>([]);
  const [humanMode, setHumanMode] = useState(false);
  const [bridgeConnected, setBridgeConnected] = useState(false);
  const [leadInfo, setLeadInfo] = useState<LeadInfo>({ name: '', email: '', phone: '' });
  const [onboardingStep, setOnboardingStep] = useState<'name' | 'email' | 'phone' | 'done'>('name');
  const [unreadCount, setUnreadCount] = useState(0);

  const wrapperRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const lastBotMsgRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const socketRef = useRef<Socket | null>(null);
  const isOpenRef = useRef(isOpen);
  const seenReplyIdsRef = useRef<Set<number>>(new Set());
  const lastReplyIdRef = useRef<number>(0);
  const sessionIdRef = useRef<string>(
    `C${Math.random().toString(36).slice(2, 6).toUpperCase()}`
  );

  const toggleChatbot = () => {
    setIsOpen((prev) => !prev);
  };

  // Mantener ref de isOpen sincronizada y limpiar no leídos al abrir
  useEffect(() => {
    isOpenRef.current = isOpen;
    if (isOpen) {
      setUnreadCount(0);
    }
  }, [isOpen]);

  const playNotificationSound = () => {
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1175, ctx.currentTime + 0.08);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.22);
    } catch {
      // Ignore if browser blocks audio before user gesture
    }
  };

  const notifyIfMinimized = () => {
    if (!isOpenRef.current) {
      setUnreadCount((c) => c + 1);
      playNotificationSound();
    }
  };

  // Inicializar chat
  useEffect(() => {
    if (isOpen && messages.length === 0) {
      setMessages([
        {
          id: 1,
          type: 'bot',
          text: "¡Hola! Soy Áron, asistente virtual de ConectaT. 👋 Antes de comenzar, ¿me podrías indicar tu nombre completo por favor?"
        }
      ]);
      setShowOptions(true);
    }
  }, [isOpen, messages.length]);

  // Scroll inteligente: al inicio del último mensaje del bot/asesor (incluso al reabrir el chat)
  useEffect(() => {
    if (!isOpen) return;
    const timer = setTimeout(() => {
      if (isLoading) {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
        return;
      }
      const lastMsg = messages[messages.length - 1];
      if (lastMsg?.type === 'bot' && messages.length > 1) {
        lastBotMsgRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      } else {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
      }
    }, 60);
    return () => clearTimeout(timer);
  }, [messages, showOptions, isLoading, onboardingStep, isOpen]);

  // Mantener el cursor listo en la barra de respuesta cuando responde el bot o asesor
  useEffect(() => {
    if (isOpen && !isLoading) {
      inputRef.current?.focus({ preventScroll: true });
    }
  }, [isOpen, isLoading, messages.length]);

  // Limpiar socket al desmontar y reconectar al volver a la pestaña
  useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState === 'visible' && socketRef.current && !socketRef.current.connected) {
        socketRef.current.connect();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      socketRef.current?.disconnect();
    };
  }, []);

  const resetChat = () => {
    socketRef.current?.disconnect();
    socketRef.current = null;
    sessionIdRef.current = `C${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
    setHumanMode(false);
    setBridgeConnected(false);
    setLeadInfo({ name: '', email: '', phone: '' });
    setOnboardingStep('name');
    setMessages([
      {
        id: Date.now(),
        type: 'bot',
        text: "¡Hola! Soy Áron, asistente virtual de ConectaT. 👋 Antes de comenzar, ¿me podrías indicar tu nombre completo por favor?"
      }
    ]);
    setShowOptions(true);
    setInputValue("");
    setChatHistory([]);
    setIsLoading(false);
  };

  const connectToHumanAgent = (overrideHistory?: ChatHistoryMessage[]) => {
    if (humanMode && bridgeConnected) return;
    setIsLoading(true);
    setShowOptions(false);

    socketRef.current?.disconnect();
    const socket = io(WA_BRIDGE_URL, {
      transports: ['polling', 'websocket'],
      timeout: 15000,
      reconnectionAttempts: 2,
    });
    socketRef.current = socket;

    const leadSummary = [
      leadInfo.name ? `Nombre: ${leadInfo.name}` : null,
      leadInfo.phone ? `Teléfono: ${leadInfo.phone}` : null,
      leadInfo.email ? `Correo: ${leadInfo.email}` : null,
    ]
      .filter(Boolean)
      .join(' | ');

    const historyContext = overrideHistory
      ? overrideHistory
          .slice(-12)
          .map((m) => `${m.role === 'user' ? 'Cliente' : 'Áron'}: ${m.content}`)
          .join('\n')
      : messages
          .slice(-12)
          .map((m) => `${m.type === 'user' ? 'Cliente' : 'Áron'}: ${m.text}`)
          .join('\n');

    const context = leadSummary ? `Datos: ${leadSummary}\n${historyContext}` : historyContext;

    let settled = false;

    socket.on('connect', () => {
      socket.emit('join_session', {
        sessionId: sessionIdRef.current,
        clientName: leadInfo.name.trim(),
        context,
        lastReplyId: lastReplyIdRef.current,
      });
    });

    socket.on('bridge_status', ({ connected }: { connected: boolean }) => {
      if (settled) return;
      settled = true;
      setIsLoading(false);

      if (connected) {
        setHumanMode(true);
        setBridgeConnected(true);
        const hasPriorContext = overrideHistory ? overrideHistory.length > 0 : messages.length > 1;
        setMessages((prev) => [
          ...prev,
          {
            id: Date.now() + 1,
            type: 'bot',
            text: hasPriorContext
              ? `¡Conectado con un asesor humano de ConectaT! 🙋‍♂️ (Sesión #${sessionIdRef.current})\nYa le compartimos el detalle de tu consulta; en un momento continuará contigo aquí mismo.`
              : `¡Conectado con un asesor humano de ConectaT! 🙋‍♂️ (Sesión #${sessionIdRef.current})\nCuéntanos en qué te podemos ayudar y te responderemos en tiempo real.`,
          },
        ]);
      } else {
        socket.disconnect();
        setMessages((prev) => [
          ...prev,
          {
            id: Date.now() + 1,
            type: 'bot',
            text: `En este momento nuestros asesores en línea están ocupados. Puedes escribirnos directo por WhatsApp aquí: ${CONTACT_INFO.whatsappLink}`,
          },
        ]);
      }
    });

    socket.on('agent_reply', ({ id, text }: { id?: number; text: string }) => {
      if (id) {
        if (seenReplyIdsRef.current.has(id)) return;
        seenReplyIdsRef.current.add(id);
        if (id > lastReplyIdRef.current) lastReplyIdRef.current = id;
      }
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + Math.random(),
          type: 'bot',
          text,
        },
      ]);
      notifyIfMinimized();
    });

    socket.on('session_closed', ({ message }: { message?: string }) => {
      socket.disconnect();
      socketRef.current = null;
      sessionIdRef.current = `C${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
      setHumanMode(false);
      setBridgeConnected(false);
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + Math.random(),
          type: 'bot',
          text:
            message ||
            'La atención con el asesor humano ha finalizado. 👋 Ahora sigues conversando con Áron (Asistente Virtual).',
        },
      ]);
      notifyIfMinimized();
    });

    socket.on('bridge_error', ({ message }: { message: string }) => {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + Math.random(),
          type: 'bot',
          text: `${message} También puedes escribirnos por WhatsApp: ${CONTACT_INFO.whatsappLink}`,
        },
      ]);
    });

    let errorCount = 0;
    socket.on('connect_error', () => {
      if (settled) return;
      errorCount += 1;
      if (errorCount < 3) return;
      settled = true;
      setIsLoading(false);
      socket.disconnect();
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          type: 'bot',
          text: `No pude conectar el chat en vivo ahora mismo. 😅 Puedes hablar directo con un asesor aquí: ${CONTACT_INFO.whatsappLink}`,
        },
      ]);
    });
  };

  const sendToAI = async (userMessage: string) => {
    setIsLoading(true);

    const updatedHistory: ChatHistoryMessage[] = [
      ...chatHistory,
      { role: 'user', content: userMessage },
    ];

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: updatedHistory,
          lead: leadInfo.name || leadInfo.email || leadInfo.phone ? leadInfo : undefined,
        }),
      });

      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }

      const data = await response.json();
      const aiReply = data.reply || "Lo siento, no pude procesar tu mensaje. ¿Puedes intentarlo de nuevo?";

      const nextHistory: ChatHistoryMessage[] = [
        ...updatedHistory,
        { role: 'assistant', content: aiReply },
      ];

      // Actualizar historial
      setChatHistory(nextHistory);

      // Mostrar respuesta del bot
      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        type: 'bot',
        text: aiReply,
      }]);
      notifyIfMinimized();

      if (data.transferToHuman) {
        connectToHumanAgent(nextHistory);
      }
    } catch (error) {
      console.error('Error calling AI:', error);
      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        type: 'bot',
        text: `Disculpa, tuve un problema técnico. 😅 Puedes hablar directamente con un asesor aquí: ${CONTACT_INFO.whatsappLink}`,
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleOnboardingInput = async (rawText: string) => {
    const value = rawText.trim();

    if (onboardingStep === 'name') {
      const cleaned = value
        .replace(/^(hola+|buen[oa]s(\s+(d[ií]as|tardes|noches))?|saludos|hey)[,!.\s]*/i, '')
        .replace(/^(mi nombre es|me llamo|soy|yo soy)\s+/i, '')
        .trim();

      const blockedWords = new Set([
        'hola', 'buenas', 'buenos', 'dias', 'tardes', 'noches', 'hey', 'saludos',
        'ok', 'si', 'no', 'gracias', 'ayuda', 'info', 'informacion', 'precio',
        'cotizacion', 'reparacion', 'soporte', 'asesor', 'necesito', 'quiero',
        'tengo', 'equipo', 'celular', 'computador', 'portatil', 'tablet',
        'prueba', 'test', 'asdf', 'qwer', 'anonimo', 'usuario', 'cliente', 'ninguno', 'malo',
      ]);

      const words = cleaned.split(/\s+/).filter(Boolean);
      const onlyLetters = /^[a-zA-ZáéíóúÁÉÍÓÚüÜñÑ\s]+$/.test(cleaned);
      const validWords =
        words.length >= 2 &&
        words.length <= 5 &&
        words.every(
          (w) =>
            w.length >= 2 &&
            !/(.)\1{2,}/i.test(w) &&
            !blockedWords.has(w.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''))
        );

      if (!onlyLetters || !validWords) {
        setMessages((prev) => [
          ...prev,
          {
            id: Date.now() + 1,
            type: 'bot',
            text: 'Por favor indícame tu nombre y apellido reales para poder continuar (por ejemplo: Carlos Gómez). 😊',
          },
        ]);
        return;
      }

      setIsLoading(true);
      try {
        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'validate_name', candidateName: cleaned }),
        });
        const data = await res.json();
        if (!data?.valid) {
          setMessages((prev) => [
            ...prev,
            {
              id: Date.now() + 1,
              type: 'bot',
              text: 'Eso no parece un nombre real de persona. 😅 Por favor escribe tu nombre y apellido reales para poder atenderte.',
            },
          ]);
          return;
        }

        const formattedName =
          data.formattedName ||
          words.map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');

        setLeadInfo((prev) => ({ ...prev, name: formattedName }));
        setOnboardingStep('email');
        setMessages((prev) => [
          ...prev,
          {
            id: Date.now() + 1,
            type: 'bot',
            text: `¡Mucho gusto, ${formattedName}! 😊 Ahora, ¿me compartes tu correo electrónico por favor?`,
          },
        ]);
      } catch {
        setMessages((prev) => [
          ...prev,
          {
            id: Date.now() + 1,
            type: 'bot',
            text: 'No pude validar tu nombre en este momento. ¿Me lo confirmas nuevamente (nombre y apellido)?',
          },
        ]);
      } finally {
        setIsLoading(false);
      }
      return;
    }

    if (onboardingStep === 'email') {
      const emailMatch = value.match(/\S+@\S+\.\S+/);
      if (!emailMatch) {
        setMessages((prev) => [
          ...prev,
          {
            id: Date.now() + 1,
            type: 'bot',
            text: 'Por favor indícame un correo electrónico válido (por ejemplo: nombre@correo.com) para poder continuar. 📧',
          },
        ]);
        return;
      }

      const email = emailMatch[0];
      setLeadInfo((prev) => ({ ...prev, email }));
      setOnboardingStep('phone');
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          type: 'bot',
          text: '¡Perfecto! Por último, ¿cuál es tu número de celular o WhatsApp? 📱',
        },
      ]);
      return;
    }

    if (onboardingStep === 'phone') {
      const digits = value.replace(/\D/g, '');
      if (digits.length < 7 || digits.length > 15) {
        setMessages((prev) => [
          ...prev,
          {
            id: Date.now() + 1,
            type: 'bot',
            text: 'Necesito un número de celular o WhatsApp válido (mínimo 7 dígitos) para finalizar el registro y atenderte. 📱',
          },
        ]);
        return;
      }

      const updatedLead = { ...leadInfo, phone: value };
      setLeadInfo(updatedLead);
      setOnboardingStep('done');
      setShowOptions(true);

      fetch(`${WA_BRIDGE_URL}/api/leads`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId: sessionIdRef.current,
          name: updatedLead.name,
          email: updatedLead.email,
          phone: updatedLead.phone,
        }),
      }).catch((err) => console.warn('No se pudo guardar el contacto:', err));

      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          type: 'bot',
          text: `¡Excelente, ${updatedLead.name}! Muchas gracias por tus datos. 😊 Ahora sí, cuéntame ¿en qué te puedo ayudar hoy?`,
        },
      ]);
    }
  };

  const handleOptionClick = (id: number, label: string) => {
    // Agregar mensaje del usuario
    const userMsg: Message = { id: Date.now(), type: 'user', text: label };
    setMessages(prev => [...prev, userMsg]);
    setShowOptions(false);

    if (id === 4) {
      connectToHumanAgent();
    } else {
      // Enviar a la IA
      sendToAI(label);
    }
  };

  const handleSendMessage = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!inputValue.trim() || isLoading) return;

    const userText = inputValue;
    setMessages(prev => [...prev, { id: Date.now(), type: 'user' as const, text: userText }]);
    setInputValue("");

    if (onboardingStep !== 'done') {
      handleOnboardingInput(userText);
      return;
    }

    setShowOptions(false);

    if (humanMode && bridgeConnected && socketRef.current) {
      socketRef.current.emit('client_message', {
        sessionId: sessionIdRef.current,
        text: userText,
      });
      return;
    }

    // Enviar a la IA
    sendToAI(userText);
  };

  const chatOptions = [
    { id: 1, label: "Quiero reparar mi equipo", icon: FaWrench },
    { id: 2, label: "Busco equipos nuevos", icon: FaMobileAlt },
    { id: 3, label: "Soporte técnico", icon: FaHeadset },
    { id: 4, label: "Hablar con un asesor", icon: FaUserTie },
  ];

  // Cerrar con tecla Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => { if (e.key === "Escape") setIsOpen(false); };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Cerrar con clic fuera
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (isOpen && wrapperRef.current && !wrapperRef.current.contains(e.target as Node) && buttonRef.current && !buttonRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  return (
    <div className="fixed bottom-5 md:bottom-8 right-5 md:right-8 z-[120] flex flex-col items-end space-y-3 pointer-events-none">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="chatbot"
            ref={wrapperRef}
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2, ease: "easeInOut" }}
            className="relative z-50 mb-4 w-[calc(100vw-40px)] sm:w-[380px] bg-white rounded-2xl shadow-2xl overflow-hidden border border-gray-100 flex flex-col pointer-events-auto font-sans"
          >
            {/* Header */}
            <div className="bg-teal-600 p-4 flex items-center justify-between shadow-md z-10">
              <div className="flex items-center space-x-3">
                <div className="relative">
                  <img src="/aron.jpg" alt="Áron" className="w-10 h-10 rounded-full object-cover border-2 border-white" />
                  <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-400 border-2 border-teal-600 rounded-full"></span>
                </div>
                <div>
                  <h3 className="font-bold text-white text-lg leading-tight">
                    {humanMode ? 'Asesor ConectaT' : 'Áron'}
                  </h3>
                  <p className="text-teal-100 text-xs">
                    {humanMode ? 'Chat en vivo • Conectado' : 'Asistente Virtual • En línea'}
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-1">
                {!showOptions && !humanMode && (
                  <button
                    onClick={resetChat}
                    className="text-teal-100 hover:text-white transition p-2 hover:bg-teal-700 rounded-full"
                    aria-label="Volver al menú"
                    title="Volver al inicio"
                  >
                    <FaUndo className="text-sm" />
                  </button>
                )}
                <button
                  onClick={() => setIsOpen(false)}
                  className="text-teal-100 hover:text-white transition p-2 hover:bg-teal-700 rounded-full"
                  aria-label="Cerrar chat"
                >
                  <FaTimes />
                </button>
              </div>
            </div>

            {/* Chat Body */}
            <div className="bg-gray-50 p-4 h-[350px] overflow-y-auto flex flex-col gap-4">
              {messages.map((msg, idx) => {
                const isLastBotMsg =
                  msg.type === 'bot' &&
                  idx === messages.map((m) => m.type).lastIndexOf('bot');
                return (
                <div
                  key={msg.id}
                  ref={isLastBotMsg ? lastBotMsgRef : undefined}
                  className={`flex gap-3 ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {msg.type === 'bot' && (
                    <img src="/aron.jpg" alt="Áron" className="w-8 h-8 rounded-full object-cover mt-1 flex-shrink-0" />
                  )}
                  <div className={`p-3 rounded-2xl shadow-sm border max-w-[85%] ${msg.type === 'user'
                    ? 'bg-teal-600 text-white rounded-tr-none border-teal-700'
                    : 'bg-white text-gray-700 rounded-tl-none border-gray-100'
                    }`}>
                    <p className="text-sm whitespace-pre-wrap">
                      {msg.text.split(/(https?:\/\/[^\s]+)/g).map((part, i) =>
                        part.match(/https?:\/\/[^\s]+/) ? (
                          <a
                            key={i}
                            href={part}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`underline font-bold break-all ${msg.type === 'user' ? 'text-white hover:text-teal-100' : 'text-teal-600 hover:text-teal-800'}`}
                          >
                            {part}
                          </a>
                        ) : (
                          part
                        )
                      )}
                    </p>
                  </div>
                </div>
                );
              })}

              {/* Typing indicator */}
              {isLoading && (
                <div className="flex gap-3 justify-start">
                  <img src="/aron.jpg" alt="Áron" className="w-8 h-8 rounded-full object-cover mt-1 flex-shrink-0" />
                  <div className="p-3 rounded-2xl shadow-sm border bg-white text-gray-700 rounded-tl-none border-gray-100">
                    <div className="flex space-x-1.5 items-center h-5">
                      <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                      <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                      <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                    </div>
                  </div>
                </div>
              )}

              {/* Opciones */}
              {/* Opciones (solo después de completar el registro conversacional) */}
              {showOptions && onboardingStep === 'done' && (
                <div className="grid gap-2 pl-11 animate-fade-in-up">
                  {chatOptions.map((option) => (
                    <button
                      key={option.id}
                      onClick={() => handleOptionClick(option.id, option.label)}
                      className="text-left bg-white hover:bg-teal-50 text-teal-700 hover:text-teal-800 p-3 rounded-xl shadow-sm border border-gray-200 transition-all duration-200 flex items-center gap-3 group"
                    >
                      <div className="bg-teal-100 text-teal-600 p-2 rounded-lg group-hover:bg-teal-200 transition-colors">
                        <option.icon className="text-sm" />
                      </div>
                      <span className="text-sm font-medium">{option.label}</span>
                    </button>
                  ))}
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <form onSubmit={handleSendMessage} className="p-3 bg-gray-100 border-t border-gray-200 flex items-center gap-2">
              <input
                ref={inputRef}
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                disabled={isLoading}
                placeholder={
                  isLoading
                    ? "Áron está escribiendo..."
                    : onboardingStep === 'name'
                      ? "Escribe tu nombre completo..."
                      : onboardingStep === 'email'
                        ? "Escribe tu correo electrónico..."
                        : onboardingStep === 'phone'
                          ? "Escribe tu número o WhatsApp..."
                          : "Escribe tu mensaje..."
                }
                className={`w-full border rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 transition-colors ${isLoading ? "bg-gray-200 text-gray-500 cursor-not-allowed border-gray-200" : "bg-white text-gray-700 border-gray-300"
                  }`}
              />
              <button
                type="submit"
                disabled={!inputValue.trim() || isLoading}
                className={`p-2 rounded-full transition-colors ${!inputValue.trim() || isLoading
                  ? 'bg-gray-300 text-white cursor-not-allowed'
                  : 'bg-teal-600 text-white hover:bg-teal-700'
                  }`}
              >
                <FaPaperPlane className="text-sm" />
              </button>
            </form>

          </motion.div>
        )}
      </AnimatePresence>

      {!isOpen && unreadCount > 0 && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="pointer-events-auto bg-white text-gray-800 text-xs font-medium px-3 py-2 rounded-xl shadow-lg border border-teal-200 flex items-center gap-2 hover:bg-teal-50 transition animate-fade-in"
        >
          <span className="w-2 h-2 rounded-full bg-teal-500 animate-pulse" />
          <span>
            {humanMode ? 'Nueva respuesta del asesor' : 'Nueva respuesta de Áron'}
          </span>
        </button>
      )}

      <motion.button
        ref={buttonRef}
        onClick={toggleChatbot}
        aria-label="Abrir chatbot"
        aria-expanded={isOpen}
        className="w-16 h-16 md:w-16 md:h-16 bg-teal-600 text-white rounded-full shadow-lg flex items-center justify-center text-2xl
                 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-300
                 transition pointer-events-auto relative
                 hover:bg-teal-700 hover:scale-105"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 400, damping: 10 }}
        whileHover={{ scale: 1.1, y: -4 }}
        whileTap={{ scale: 0.9 }}
        style={{
          paddingRight: "env(safe-area-inset-right)",
          paddingBottom: "env(safe-area-inset-bottom)",
        }}
      >
        {isOpen ? (
          <FaTimes className="pointer-events-none text-xl" />
        ) : (
          <img
            src="/aron.jpg"
            alt="Áron - Asistente ConectaT"
            className="w-full h-full object-cover rounded-full pointer-events-none"
          />
        )}
        {!isOpen && unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold min-w-[22px] h-[22px] px-1 rounded-full flex items-center justify-center shadow-md border-2 border-white">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
        {!isOpen && (
          <span
            className="absolute inset-0 -z-10 rounded-full animate-ping bg-teal-500 opacity-20 pointer-events-none"
            aria-hidden="true"
          />
        )}
      </motion.button>
    </div>
  );
};

export default ChatBot;