import { motion } from 'framer-motion';
import { FaWrench, FaClock, FaHandshake, FaQuoteLeft, FaStar } from 'react-icons/fa';
import { SiSamsung, SiHp, SiLenovo, SiAsus, SiDell, SiMotorola, SiApple } from 'react-icons/si';
import { Link } from 'react-router-dom';
import Hero from './Hero';

export default function Home() {
  const whyChooseUs = [
    {
      icon: FaHandshake,
      title: 'Confianza y Transparencia',
      description: 'Te explicamos el problema real de tu equipo sin tecnicismos y te cobramos lo justo.',
      color: 'text-teal-700'
    },
    {
      icon: FaClock,
      title: 'Rapidez Garantizada',
      description: 'Sabemos que necesitas tu dispositivo. La mayoría de nuestras reparaciones se realizan el mismo día.',
      color: 'text-teal-600'
    },
    {
      icon: FaWrench,
      title: 'Repuestos de Calidad',
      description: 'Utilizamos piezas originales o de la más alta calidad para asegurar que tu equipo funcione como nuevo.',
      color: 'text-teal-500'
    }
  ];

  const testimonials = [
    {
      name: 'Carlos Mendoza',
      service: 'Mantenimiento de Portátil',
      text: '"Tenía mi portátil muy lento, pensé que me tocaba comprar uno nuevo, pero en ConectaT le hicieron mantenimiento y le pusieron un disco sólido. ¡Quedó volando y me ahorré mucha plata!"',
      rating: 5
    },
    {
      name: 'Laura Gómez',
      service: 'Reparación de Pantalla',
      text: '"Llevé mi celular porque la pantalla estaba rota, me la cambiaron el mismo día y a un precio súper justo. Además la atención fue muy amable. Los recomiendo al 100%."',
      rating: 5
    },
    {
      name: 'Andrés Felipe',
      service: 'Instalación de Programas (Mac)',
      text: '"Necesitaba instalar unos programas de diseño en mi Mac y revisar que el sistema estuviera bien. Fueron muy profesionales y me explicaron cómo optimizar su uso."',
      rating: 5
    }
  ];

  const brands = [
    { name: 'Samsung', icon: SiSamsung, extraClass: 'text-7xl md:text-[5.5rem]' },
    { name: 'HP', icon: SiHp, extraClass: 'text-5xl md:text-6xl' },
    { name: 'Lenovo', icon: SiLenovo, extraClass: 'text-7xl md:text-[5rem]' },
    { name: 'Asus', icon: SiAsus, extraClass: 'text-7xl md:text-[5.5rem]' },
    { name: 'Dell', icon: SiDell, extraClass: 'text-5xl md:text-6xl' },
    { name: 'Motorola', icon: SiMotorola, extraClass: 'text-5xl md:text-6xl' }
  ];

  return (
    <div className="flex flex-col min-h-screen">
      {/* 1. Hero Section */}
      <Hero />

      {/* 2. Por qué elegirnos */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">¿Por qué confiar en Conecta<span className="text-teal-700">T</span>?</h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Nos enfocamos en darte la mejor experiencia, cuidando tu dispositivo y tu bolsillo.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {whyChooseUs.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.2 }}
                viewport={{ once: true }}
                className="bg-teal-50 p-8 rounded-2xl text-center hover:shadow-lg transition-shadow"
              >
                <div className="bg-white w-16 h-16 mx-auto rounded-full flex items-center justify-center mb-6 shadow-sm">
                  <feature.icon className={`text-3xl ${feature.color}`} />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">{feature.title}</h3>
                <p className="text-gray-600 leading-relaxed">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Marcas */}
      <section className="py-16 bg-gray-50 border-y border-gray-100">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <h3 className="text-2xl font-bold text-gray-900 mb-8">Marcas que soportamos</h3>
          <div className="flex flex-wrap justify-center items-center gap-10 md:gap-16 opacity-70 grayscale">
            {brands.map((brand, index) => {
              const IconComponent = brand.icon;
              return (
                <div key={index} className="hover:grayscale-0 hover:opacity-100 transition-all text-gray-500 hover:text-teal-700 flex items-center justify-center h-16" title={brand.name}>
                  <IconComponent className={brand.extraClass} />
                </div>
              );
            })}
          </div>
          <div className="mt-12 inline-block bg-white border border-yellow-200 p-6 md:px-6 md:py-4 rounded-xl shadow-sm max-w-2xl mx-auto">
            <div className="flex flex-col md:flex-row items-center md:items-start text-center md:text-left gap-4 md:gap-3">
              <SiApple className="text-gray-800 text-4xl md:text-2xl flex-shrink-0" />
              <p className="text-sm md:text-base text-gray-700 font-medium">
                <strong>Aviso para dispositivos Mac/Apple:</strong> Solo realizamos validaciones de sistema o instalación de programas (no arreglos físicos).
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Testimonios */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Lo que dicen nuestros clientes</h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Historias reales de personas que confiaron en nosotros para recuperar su tecnología.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.2 }}
                viewport={{ once: true }}
                className="bg-white border border-gray-100 p-8 rounded-2xl shadow-sm hover:shadow-md transition-shadow relative"
              >
                <FaQuoteLeft className="text-4xl text-teal-100 absolute top-6 right-6" />
                <div className="flex text-yellow-400 mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <FaStar key={i} />
                  ))}
                </div>
                <p className="text-gray-700 italic mb-6 leading-relaxed relative z-10">
                  {testimonial.text}
                </p>
                <div className="mt-auto">
                  <h4 className="font-bold text-gray-900">{testimonial.name}</h4>
                  <p className="text-sm text-teal-600 font-medium">{testimonial.service}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Llamado a la acción (CTA) */}
      <section className="bg-gradient-to-br from-teal-700 to-teal-900 py-20 relative overflow-hidden">
        {/* Círculos decorativos de fondo */}
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-64 h-64 rounded-full bg-teal-600 opacity-20 blur-3xl"></div>
        <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-64 h-64 rounded-full bg-teal-400 opacity-20 blur-3xl"></div>
        
        <div className="max-w-4xl mx-auto px-6 text-center relative z-10">
          <motion.h2 
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
            className="text-3xl md:text-5xl font-bold text-white mb-6"
          >
            ¿Tienes un dispositivo fallando?
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            viewport={{ once: true }}
            className="text-xl text-teal-100 mb-10"
          >
            No dejes que un problema técnico te detenga. Contáctanos hoy para un diagnóstico gratuito.
          </motion.p>
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            viewport={{ once: true }}
            className="flex flex-col sm:flex-row justify-center gap-4"
          >
            <a
              href="https://wa.me/573043756405"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-green-500 text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-green-600 transition shadow-lg flex items-center justify-center gap-2"
            >
              Escribir al WhatsApp
            </a>
            <Link
              to="/contacto"
              className="bg-white text-teal-800 px-8 py-4 rounded-xl font-bold text-lg hover:bg-gray-100 transition shadow-lg flex items-center justify-center gap-2"
            >
              Ver más formas de contacto
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
