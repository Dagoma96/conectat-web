import { FaShieldAlt, FaBolt, FaHeart } from 'react-icons/fa';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

export default function Hero() {
  return (
    <section
      id="inicio"
      className="w-full bg-gradient-to-br from-teal-50 to-white pt-28 pb-20"
    >
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center px-6 gap-12">
        {/* Texto principal */}
        <div className="flex-1 text-center md:text-left space-y-7">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="font-heading text-4xl md:text-5xl lg:text-6xl font-extrabold leading-normal tracking-tight text-gray-900 pb-1 md:text-center"
          >
            Tecnología que <span className="text-teal-700">te entiende</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-lg md:text-xl text-gray-600 max-w-xl mx-auto md:mx-0"
          >
            En <strong>ConectaT</strong> cuidamos tus dispositivos como si fueran nuestros.
            Compra y repara con total confianza y un servicio cercano.
          </motion.p>

          {/* Features */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-2">
            {[
              { icon: FaShieldAlt, text: "Confianza garantizada", color: "text-teal-700", delay: 0.3 },
              { icon: FaBolt, text: "Reparación rápida", color: "text-teal-600", delay: 0.4 },
              { icon: FaHeart, text: "Experiencia cercana", color: "text-teal-500", delay: 0.5 }
            ].map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: feature.delay }}
                className="flex items-center gap-3 justify-center md:justify-start"
              >
                <feature.icon className={`${feature.color} text-2xl`} />
                <span className="text-gray-800 font-medium">{feature.text}</span>
              </motion.div>
            ))}
          </div>

          {/* Botones */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.6 }}
            className="flex flex-wrap justify-center md:justify-start gap-5 pt-6"
          >
            <Link
              to="/servicios"
              className="bg-teal-700 text-white px-8 py-3 rounded-xl font-semibold text-lg hover:bg-teal-800 transition"
            >
              Conoce nuestros servicios
            </Link>
            <a
              href="https://wa.me/573043756405"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-green-500 text-white px-8 py-3 rounded-xl font-semibold text-lg hover:bg-green-600 transition"
            >
              Chatea con nosotros
            </a>
          </motion.div>
        </div>

        {/* Imagen */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="flex-1 flex justify-center md:justify-end"
        >
          <img
            src="/Logo sin Fondo.png"
            alt="ConectaT"
            className="w-full max-w-md md:max-w-lg drop-shadow-2xl rounded-2xl"
          />
        </motion.div>
      </div>
    </section>
  );
}