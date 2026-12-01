import React from "react";
import { motion, cubicBezier } from "framer-motion";
import type { Variants } from "framer-motion";
import { Link } from "react-router-dom";
import { Users, Award, Clock, Target, Eye, Wrench, CheckCircle2 } from "lucide-react";

const container: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.12 } },
};

const item: Variants = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: cubicBezier(0.16, 1, 0.3, 1) },
  },
};

export default function About() {
  const values = [
    {
      icon: Award,
      title: "Calidad Garantizada",
      description: "Productos y servicios con garantía y respaldo de años de experiencia en el sector.",
    },
    {
      icon: Clock,
      title: "Eficiencia",
      description: "Procesos optimizados para brindarte soluciones rápidas sin comprometer la calidad del trabajo.",
    },
    {
      icon: Users,
      title: "Confianza",
      description: "Relaciones duraderas basadas en la total transparencia, honestidad y compromiso contigo.",
    },
  ];

  return (
    <div className="bg-gray-50 min-h-screen pt-24 pb-20">
      {/* 1. HEADER DE LA PÁGINA */}
      <section className="bg-white border-b border-gray-200 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-teal-50 to-white pointer-events-none" />
        <div className="max-w-7xl mx-auto px-6 py-16 md:py-24 text-center relative z-10">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-5xl font-extrabold text-gray-900 tracking-tight mb-6"
          >
            Conoce a <span className="text-teal-700">ConectaT</span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-xl text-gray-600 max-w-3xl mx-auto"
          >
            Somos más que una tienda de tecnología: somos tu aliado estratégico en el mundo digital.
          </motion.p>
        </div>
      </section>

      {/* 2. NUESTRA HISTORIA */}
      <section className="py-20 max-w-7xl mx-auto px-6">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-3xl font-bold text-gray-900 mb-6 flex items-center gap-3">
              <Wrench className="text-teal-600 w-8 h-8" /> Nuestra Historia
            </h2>
            <div className="space-y-4 text-gray-600 leading-relaxed text-lg">
              <p>
                ConectaT nació con un propósito claro: hacer que la tecnología deje de ser un dolor de cabeza y se convierta en una herramienta accesible y confiable para todos.
              </p>
              <p>
                Notamos que muchas personas sentían desconfianza al llevar sus equipos a reparar, por miedo a cobros ocultos o falta de claridad. Por eso, decidimos crear un espacio donde <strong>la honestidad y la transparencia</strong> fueran nuestra principal tarjeta de presentación.
              </p>
              <p>
                Hoy, con años de experiencia en el mercado, seguimos innovando constantemente para reparar, inspirar y conectar a nuestra comunidad con las últimas tendencias tecnológicas.
              </p>
            </div>
          </motion.div>
          
          {/* Métrica / Visual Story */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="relative"
          >
            <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100 relative z-10">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-teal-50 rounded-xl p-6 text-center border border-teal-100">
                  <div className="text-4xl font-extrabold text-teal-700 mb-2">8+</div>
                  <div className="text-sm font-medium text-teal-900">Años de exp. técnica</div>
                </div>
                <div className="bg-teal-50 rounded-xl p-6 text-center border border-teal-100">
                  <div className="text-4xl font-extrabold text-teal-700 mb-2">100%</div>
                  <div className="text-sm font-medium text-teal-900">Privacidad garantizada</div>
                </div>
                <div className="bg-teal-50 rounded-xl p-6 text-center border border-teal-100">
                  <div className="text-4xl font-extrabold text-teal-700 mb-2">0</div>
                  <div className="text-sm font-medium text-teal-900">Cobros ocultos</div>
                </div>
                <div className="bg-teal-50 rounded-xl p-6 text-center border border-teal-100">
                  <div className="text-4xl font-extrabold text-teal-700 mb-2">1-3</div>
                  <div className="text-sm font-medium text-teal-900">Meses de garantía</div>
                </div>
              </div>
            </div>
            {/* Sombras decorativas */}
            <div className="absolute -top-6 -right-6 w-full h-full bg-teal-600 rounded-2xl opacity-10" />
            <div className="absolute -bottom-6 -left-6 w-full h-full bg-blue-600 rounded-2xl opacity-10" />
          </motion.div>
        </div>
      </section>

      {/* 3. MISIÓN Y VISIÓN */}
      <section className="py-20 bg-teal-800 text-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid md:grid-cols-2 gap-12">
            {/* Misión */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="bg-teal-700/50 p-10 rounded-3xl border border-teal-600/50"
            >
              <div className="bg-teal-500/30 w-16 h-16 rounded-2xl flex items-center justify-center mb-6">
                <Target className="w-8 h-8 text-teal-100" />
              </div>
              <h3 className="text-2xl font-bold mb-4">Nuestra Misión</h3>
              <p className="text-teal-50 leading-relaxed text-lg">
                Brindar soporte técnico y soluciones tecnológicas eficientes, honestas y accesibles. Buscamos resolver los problemas de nuestros clientes con la mayor rapidez posible, educándolos en el proceso para que saquen el máximo provecho de sus dispositivos.
              </p>
            </motion.div>

            {/* Visión */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="bg-teal-700/50 p-10 rounded-3xl border border-teal-600/50"
            >
              <div className="bg-teal-500/30 w-16 h-16 rounded-2xl flex items-center justify-center mb-6">
                <Eye className="w-8 h-8 text-teal-100" />
              </div>
              <h3 className="text-2xl font-bold mb-4">Nuestra Visión</h3>
              <p className="text-teal-50 leading-relaxed text-lg">
                Convertirnos en el aliado tecnológico de confianza líder en la región, reconocidos por nuestra transparencia, calidad humana y excelencia técnica, creando una comunidad donde la tecnología conecte y no divida.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 4. NUESTROS VALORES */}
      <section className="py-20 max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Lo que nos define</h2>
          <p className="text-gray-600 text-lg">Nuestros valores fundamentales en cada reparación y servicio.</p>
        </div>

        <motion.div
          variants={container}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          className="grid md:grid-cols-3 gap-8"
        >
          {values.map((value, index) => {
            const IconComponent = value.icon;
            return (
              <motion.div
                key={index}
                variants={item}
                className="bg-white rounded-2xl p-8 shadow-sm hover:shadow-xl transition-shadow border border-gray-100 text-center group"
              >
                <div className="w-20 h-20 bg-teal-50 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:bg-teal-600 transition-colors duration-300">
                  <IconComponent className="w-10 h-10 text-teal-600 group-hover:text-white transition-colors duration-300" />
                </div>
                <h4 className="text-xl font-bold text-gray-900 mb-3">
                  {value.title}
                </h4>
                <p className="text-gray-600 leading-relaxed">
                  {value.description}
                </p>
              </motion.div>
            );
          })}
        </motion.div>
      </section>

      {/* 5. NUESTROS COMPROMISOS Y GARANTÍAS */}
      <section className="py-20 bg-teal-50 border-t border-teal-100">
        <div className="max-w-4xl mx-auto px-6">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl font-bold text-teal-900 mb-4">Nuestros Compromisos</h2>
            <p className="text-teal-700 text-lg">Te damos la tranquilidad que necesitas al dejar tu equipo en nuestras manos.</p>
          </motion.div>
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-3xl p-8 md:p-12 shadow-lg border border-teal-100 mb-12"
          >
            <ul className="space-y-8">
              <li className="flex items-start gap-4">
                <CheckCircle2 className="w-8 h-8 text-teal-600 flex-shrink-0 mt-1" />
                <div>
                  <h4 className="text-xl font-bold text-gray-900 mb-2">Privacidad absoluta de tus datos</h4>
                  <p className="text-gray-600">Nadie revisará tus fotos, documentos o archivos personales. Tu información es estrictamente confidencial.</p>
                </div>
              </li>
              <li className="flex items-start gap-4">
                <CheckCircle2 className="w-8 h-8 text-teal-600 flex-shrink-0 mt-1" />
                <div>
                  <h4 className="text-xl font-bold text-gray-900 mb-2">Diagnósticos honestos</h4>
                  <p className="text-gray-600">Te diremos exactamente qué le pasa a tu equipo. No inventamos problemas ni cobramos reparaciones innecesarias.</p>
                </div>
              </li>
              <li className="flex items-start gap-4">
                <CheckCircle2 className="w-8 h-8 text-teal-600 flex-shrink-0 mt-1" />
                <div>
                  <h4 className="text-xl font-bold text-gray-900 mb-2">Uso de repuestos garantizados</h4>
                  <p className="text-gray-600">Utilizamos piezas testeadas y de alta calidad para asegurar que tu dispositivo funcione correctamente a largo plazo.</p>
                </div>
              </li>
            </ul>
          </motion.div>
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.4 }}
            className="text-center"
          >
            <p className="text-xl text-teal-900 font-bold mb-6">¿Listo para conocernos en acción?</p>
            <Link 
              to="/proceso" 
              className="inline-block bg-teal-600 text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-teal-700 transition shadow-lg hover:-translate-y-1"
            >
              Mira cómo trabajamos
            </Link>
          </motion.div>
        </div>
      </section>

    </div>
  );
}