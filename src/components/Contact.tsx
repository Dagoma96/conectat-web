import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Phone, Mail, Clock, Send, CheckCircle2 } from 'lucide-react';
import emailjs from '@emailjs/browser';
import { CONTACT_INFO } from '../data/constants';

export default function Contact() {
  const form = useRef<HTMLFormElement>(null);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const sendEmail = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setStatus(null);

    if (!form.current) return;

    emailjs
      .sendForm(
        'service_56ztlmx',
        'template_tkwuobb',
        form.current,
        'fzEM8s0Rj_GSbitBD'
      )
      .then(
        () => {
          setStatus({ type: 'success', message: '¡Tu mensaje ha sido enviado con éxito! Nos comunicaremos pronto.' });
          form.current?.reset();
        },
        () => {
          setStatus({ type: 'error', message: 'Hubo un problema al enviar tu mensaje. Intenta nuevamente o contáctanos vía WhatsApp.' });
        }
      )
      .finally(() => setLoading(false));
  };

  const contactCards = [
    {
      icon: Phone,
      title: 'WhatsApp / Teléfono',
      content: CONTACT_INFO.phone,
      subtext: 'Respuesta rápida garantizada',
      link: CONTACT_INFO.whatsappLink,
      color: 'text-green-600',
      bg: 'bg-green-50'
    },
    {
      icon: Mail,
      title: 'Correo Electrónico',
      content: CONTACT_INFO.email,
      subtext: 'Para consultas detalladas',
      link: `mailto:${CONTACT_INFO.email}`,
      color: 'text-blue-600',
      bg: 'bg-blue-50'
    },
    {
      icon: Clock,
      title: 'Horario de Atención',
      content: 'Lun - Vie: 8:00 AM a 5:30 PM',
      subtext: 'Sábados: 8:00 AM a 12:00 PM',
      link: null,
      color: 'text-orange-600',
      bg: 'bg-orange-50'
    },
    {
      icon: MapPin,
      title: 'Nuestra Dirección',
      content: CONTACT_INFO.address,
      subtext: 'Cali, Colombia',
      link: null,
      color: 'text-teal-600',
      bg: 'bg-teal-50'
    }
  ];

  return (
    <div className="bg-gray-50 min-h-screen pt-24 pb-20">
      {/* 1. HEADER DE LA PÁGINA */}
      <section className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-16 md:py-24 text-center">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-5xl font-extrabold text-gray-900 tracking-tight mb-6"
          >
            Hablemos de tu <span className="text-teal-700">dispositivo</span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-xl text-gray-600 max-w-3xl mx-auto"
          >
            Ya sea para agendar un diagnóstico, consultar sobre un repuesto o hacernos una pregunta, estamos aquí para ti.
          </motion.p>
        </div>
      </section>

      {/* 2. TARJETAS DE INFORMACIÓN */}
      <section className="py-16 max-w-7xl mx-auto px-6 -mt-10 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {contactCards.map((card, index) => {
            const Icon = card.icon;
            const CardContent = (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="bg-white rounded-2xl p-6 shadow-md border border-gray-100 hover:shadow-xl transition-shadow h-full text-center"
              >
                <div className={`w-14 h-14 ${card.bg} rounded-full flex items-center justify-center mx-auto mb-4`}>
                  <Icon className={`w-7 h-7 ${card.color}`} />
                </div>
                <h3 className="font-bold text-gray-900 mb-2">{card.title}</h3>
                <p className="text-gray-800 font-medium mb-1">{card.content}</p>
                <p className="text-sm text-gray-500">{card.subtext}</p>
              </motion.div>
            );

            return card.link ? (
              <a key={index} href={card.link} target="_blank" rel="noopener noreferrer" className="block">
                {CardContent}
              </a>
            ) : (
              <div key={index}>{CardContent}</div>
            );
          })}
        </div>
      </section>

      {/* 3. FORMULARIO Y MAPA */}
      <section className="py-12 max-w-7xl mx-auto px-6">
        <div className="grid lg:grid-cols-2 gap-12 bg-white rounded-3xl shadow-lg border border-gray-100 overflow-hidden">
          
          {/* Formulario */}
          <div className="p-8 md:p-12 lg:p-16">
            <div className="mb-8">
              <h2 className="text-3xl font-bold text-gray-900 mb-3">Envíanos un mensaje</h2>
              <p className="text-gray-600">Completa el formulario y te responderemos lo más pronto posible.</p>
            </div>

            <form ref={form} onSubmit={sendEmail} className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Nombre completo</label>
                  <input
                    type="text"
                    name="user_name"
                    placeholder="Ej. Juan Pérez"
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition-all"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Correo electrónico</label>
                  <input
                    type="email"
                    name="user_email"
                    placeholder="Ej. juan@correo.com"
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition-all"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">¿En qué podemos ayudarte?</label>
                <textarea
                  rows={5}
                  name="message"
                  placeholder="Describe el problema de tu equipo o tu consulta aquí..."
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition-all resize-none"
                  required
                ></textarea>
              </div>

              {status && (
                <motion.div 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`p-4 rounded-xl flex items-start gap-3 ${status.type === 'success' ? 'bg-green-50 text-green-800 border border-green-200' : 'bg-red-50 text-red-800 border border-red-200'}`}
                >
                  {status.type === 'success' && <CheckCircle2 className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />}
                  <p className="text-sm font-medium">{status.message}</p>
                </motion.div>
              )}

              <button
                type="submit"
                disabled={loading}
                className={`w-full flex items-center justify-center gap-2 py-4 rounded-xl font-bold text-lg transition-all shadow-md ${
                  loading ? 'bg-teal-400 cursor-not-allowed text-white' : 'bg-teal-600 hover:bg-teal-700 hover:shadow-lg text-white hover:-translate-y-0.5'
                }`}
              >
                {loading ? 'Enviando...' : (
                  <>
                    <Send className="w-5 h-5" /> Enviar mensaje
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Mapa */}
          <div className="bg-gray-100 min-h-[400px] lg:min-h-full relative">
            <iframe
              title="Mapa de Ubicación ConectaT"
              src={`https://www.google.com/maps?q=${encodeURIComponent(CONTACT_INFO.address)}&output=embed`}
              width="100%"
              height="100%"
              style={{ border: 0, position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}
              allowFullScreen={false}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            ></iframe>
          </div>

        </div>
      </section>
    </div>
  );
}
