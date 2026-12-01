import { useState, useEffect, useRef } from "react";
import { FaTimes, FaWrench, FaMobileAlt, FaHeadset, FaUserTie, FaPaperPlane, FaUndo } from "react-icons/fa";
import { motion, AnimatePresence } from "framer-motion";
import { CONTACT_INFO } from '../data/constants';

type Message = {
  id: number;
  type: 'bot' | 'user';
  text: string;
};

interface ChatHistoryMessage {
  role: 'user' | 'assistant';
  content: string;
}

const ChatBot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [showOptions, setShowOptions] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [chatHistory, setChatHistory] = useState<ChatHistoryMessage[]>([]);

  const wrapperRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const toggleChatbot = () => {
    setIsOpen((prev) => !prev);
  };

  // Inicializar chat
  useEffect(() => {
    if (isOpen && messages.length === 0) {
      setMessages([
        {
          id: 1,
          type: 'bot',
          text: "¡Hola! Soy Áron. 👋 Estoy aquí para ayudarte a encontrar la mejor solución tecnológica. ¿Qué necesitas hoy?"
        }
      ]);
      setShowOptions(true);
    }
  }, [isOpen, messages.length]);

  // Scroll al fondo
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, showOptions, isLoading]);

  const resetChat = () => {
    setMessages([
      {
        id: Date.now(),
        type: 'bot',
        text: "¡Hola! Soy Áron. 👋 Estoy aquí para ayudarte a encontrar la mejor solución tecnológica. ¿Qué necesitas hoy?"
      }
    ]);
    setShowOptions(true);
    setInputValue("");
    setChatHistory([]);
    setIsLoading(false);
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
        body: JSON.stringify({ messages: updatedHistory }),
      });

      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }

      const data = await response.json();
      const aiReply = data.reply || "Lo siento, no pude procesar tu mensaje. ¿Puedes intentarlo de nuevo?";

      // Actualizar historial
      setChatHistory([
        ...updatedHistory,
        { role: 'assistant', content: aiReply },
      ]);

      // Mostrar respuesta del bot
      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        type: 'bot',
        text: aiReply,
      }]);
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

  const handleOptionClick = (id: number, label: string) => {
    // Agregar mensaje del usuario
    const userMsg: Message = { id: Date.now(), type: 'user', text: label };
    setMessages(prev => [...prev, userMsg]);
    setShowOptions(false);

    if (id === 4) {
      // Redirección directa para "Hablar con un asesor"
      setTimeout(() => {
        const url = `${CONTACT_INFO.whatsappLink}?text=${encodeURIComponent("Hola, quisiera hablar con un asesor.")}`;
        window.open(url, "_blank");
      }, 1000);
      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        type: 'bot',
        text: "¡Te estoy redirigiendo a WhatsApp para que hables con un asesor! 📱",
      }]);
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
    setShowOptions(false);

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
                  <h3 className="font-bold text-white text-lg leading-tight">Áron</h3>
                  <p className="text-teal-100 text-xs">Asistente Virtual • En línea</p>
                </div>
              </div>
              <div className="flex items-center space-x-1">
                {!showOptions && (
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
              {messages.map((msg) => (
                <div key={msg.id} className={`flex gap-3 ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}>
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
              ))}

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
              {showOptions && (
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
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                disabled={isLoading}
                placeholder={isLoading ? "Áron está escribiendo..." : "Escribe tu mensaje..."}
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