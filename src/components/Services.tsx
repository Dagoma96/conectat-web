import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  ShoppingCart,
  Wrench,
  Smartphone,
  Monitor,
  Headphones,
  Tablet,
  Database,
  Download,
  ShieldCheck,
  ChevronDown
} from 'lucide-react';

const Services: React.FC = () => {
  const navigate = useNavigate();

  const services = [
    {
      icon: Wrench,
      title: 'Reparación de Hardware',
      description: 'Solucionamos daños físicos en tu equipo: cambios de pantalla, baterías, pines de carga, teclados y reparación de placas.',
      features: ['Diagnóstico preciso', 'Repuestos de alta calidad', 'Garantía en mano de obra'],
      color: 'text-teal-600',
      bgColor: 'bg-teal-50'
    },
    {
      icon: ShieldCheck,
      title: 'Mantenimiento Preventivo',
      description: 'Alarga la vida útil de tu dispositivo con limpieza interna, cambio de pasta térmica y revisión de componentes.',
      features: ['Evita sobrecalentamiento', 'Mejora el rendimiento', 'Recomendado cada 6-12 meses'],
      color: 'text-blue-600',
      bgColor: 'bg-blue-50'
    },
    {
      icon: Download,
      title: 'Instalación de Software',
      description: 'Instalación de sistemas operativos, formateo, antivirus, Office y programas de diseño.',
      features: ['Sistemas limpios', 'Sin pérdida de datos', 'Asesoría de uso'],
      color: 'text-indigo-600',
      bgColor: 'bg-indigo-50'
    },
    {
      icon: Database,
      title: 'Recuperación de Datos',
      description: '¿Perdiste tus archivos? Rescatamos información vital de discos duros dañados, memorias USB y celulares.',
      features: ['Alta tasa de éxito', 'Total confidencialidad', 'Diagnóstico inicial'],
      color: 'text-purple-600',
      bgColor: 'bg-purple-50'
    },
    {
      icon: ShoppingCart,
      title: 'Venta de Equipos y Accesorios',
      description: 'Encuentra computadores, celulares y todos los accesorios que necesites (cargadores, cables, audífonos).',
      features: ['Precios competitivos', 'Asesoría de compra', 'Garantía de tienda'],
      color: 'text-green-600',
      bgColor: 'bg-green-50'
    }
  ];

  const devices = [
    { icon: Monitor, name: 'Computadores', color: 'text-teal-700' },
    { icon: Smartphone, name: 'Celulares', color: 'text-teal-600' },
    { icon: Tablet, name: 'Tablets', color: 'text-teal-500' },
    { icon: Headphones, name: 'Accesorios', color: 'text-teal-400' },
  ];

  const faqs = [
    {
      question: '¿El diagnóstico o revisión tiene algún costo?',
      answer: '¡No! Nuestro diagnóstico es completamente gratuito. Revisamos tu equipo, encontramos el fallo y te damos una cotización sin ningún compromiso.'
    },
    {
      question: '¿Cuánto tiempo tarda una reparación?',
      answer: 'Depende del problema y la disponibilidad del repuesto. Sin embargo, la gran mayoría de reparaciones (como cambios de pantalla o mantenimiento de software) se realizan el mismo día o en 24 horas en promedio.'
    },
    {
      question: '¿Ofrecen garantía por los arreglos?',
      answer: 'Sí, todas nuestras reparaciones de hardware tienen garantía (usualmente entre 1 a 3 meses dependiendo del repuesto). Queremos que te sientas totalmente tranquilo con nuestro trabajo.'
    },
    {
      question: '¿Si formatean mi computador, pierdo mis archivos?',
      answer: 'No necesariamente. Siempre ofrecemos la opción de realizar un "Backup" (Copia de seguridad) de tus fotos, documentos y archivos importantes antes de proceder con cualquier formateo.'
    }
  ];

  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const toggleFaq = (index: number) => {
    setOpenFaqIndex(openFaqIndex === index ? null : index);
  };

  return (
    <div className="bg-gray-50 min-h-screen pt-24 pb-20">
      {/* HEADER DE LA PÁGINA */}
      <section className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-16 md:py-24 text-center">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-5xl font-extrabold text-gray-900 tracking-tight mb-6"
          >
            Nuestros <span className="text-teal-700">Servicios</span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-xl text-gray-600 max-w-3xl mx-auto"
          >
            Soluciones tecnológicas integrales para mantener tu vida digital siempre funcionando.
          </motion.p>
        </div>
      </section>

      {/* CATÁLOGO DE SERVICIOS */}
      <section className="py-20 max-w-7xl mx-auto px-6">
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {services.map((service, index) => {
            const IconComponent = service.icon;
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                viewport={{ once: true }}
                className="bg-white rounded-2xl p-8 shadow-sm hover:shadow-xl transition-all border border-gray-100 flex flex-col h-full"
              >
                <div className={`w-14 h-14 rounded-xl ${service.bgColor} flex items-center justify-center mb-6`}>
                  <IconComponent className={`w-7 h-7 ${service.color}`} />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-3">{service.title}</h3>
                <p className="text-gray-600 mb-6 flex-grow">{service.description}</p>
                
                <ul className="space-y-2 mt-auto pt-6 border-t border-gray-100">
                  {service.features.map((feature, fIndex) => (
                    <li key={fIndex} className="flex items-center text-sm text-gray-700 font-medium">
                      <span className={`w-1.5 h-1.5 rounded-full bg-current ${service.color} mr-3`} />
                      {feature}
                    </li>
                  ))}
                </ul>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* DISPOSITIVOS */}
      <section className="py-16 bg-teal-800 text-white">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div
            className="text-center mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h3 className="text-3xl font-bold mb-2">Especialistas en cada dispositivo</h3>
            <p className="text-teal-100 italic">Disponibles tanto para soporte técnico como para venta.</p>
          </motion.div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {devices.map((device, index) => {
              const IconComponent = device.icon;
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.1 }}
                  viewport={{ once: true }}
                  className="bg-teal-700/50 rounded-2xl p-6 text-center border border-teal-600/50 hover:bg-teal-600 transition-colors"
                >
                  <IconComponent className="w-12 h-12 mx-auto mb-4 text-teal-300" />
                  <p className="font-semibold text-lg">{device.name}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* PREGUNTAS FRECUENTES (FAQ) */}
      <section className="py-20 bg-white">
        <div className="max-w-4xl mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Preguntas Frecuentes</h2>
            <p className="text-gray-600">Resolvemos tus dudas más comunes antes de que nos visites.</p>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <div 
                key={index} 
                className={`border rounded-xl transition-all ${openFaqIndex === index ? 'border-teal-500 ring-1 ring-teal-500 shadow-md' : 'border-gray-200 hover:border-teal-300'}`}
              >
                <button
                  onClick={() => toggleFaq(index)}
                  className="w-full flex items-center justify-between p-6 text-left focus:outline-none"
                >
                  <span className="font-bold text-gray-900 text-lg pr-4">{faq.question}</span>
                  <ChevronDown 
                    className={`w-6 h-6 text-teal-600 transition-transform duration-300 ${openFaqIndex === index ? 'rotate-180' : ''}`} 
                  />
                </button>
                <AnimatePresence>
                  {openFaqIndex === index && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="p-6 pt-0 text-gray-600 leading-relaxed border-t border-gray-100 mt-2">
                        {faq.answer}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-3xl mx-auto px-6"
        >
          <h2 className="text-3xl font-bold text-gray-900 mb-6">¿No encuentras el servicio que buscas?</h2>
          <p className="text-xl text-gray-600 mb-10">Escríbenos directamente y cuéntanos tu problema. Estamos aquí para ayudarte.</p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href="https://wa.me/573043756405?text=¡Hola%20ConectaT!%20Tengo%20una%20duda%20sobre%20un%20servicio."
              target="_blank"
              rel="noopener noreferrer"
              className="bg-green-500 text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-green-600 transition shadow-lg flex items-center justify-center gap-2"
            >
              Consultar por WhatsApp
            </a>
            <button
              onClick={() => navigate('/contacto')}
              className="bg-white border-2 border-teal-700 text-teal-800 px-8 py-4 rounded-xl font-bold text-lg hover:bg-teal-50 transition flex items-center justify-center gap-2"
            >
              Ir a la página de Contacto
            </button>
          </div>
        </motion.div>
      </section>
    </div>
  );
};

export default Services;