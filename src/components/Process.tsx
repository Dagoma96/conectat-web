import React from 'react';
import { motion } from 'framer-motion';
import { ClipboardList, Search, MessageSquare, Wrench, CheckCircle, Truck, Store } from 'lucide-react';
import { CONTACT_INFO } from '../data/constants';

const steps = [
    {
        icon: ClipboardList,
        title: 'Recepción y Escucha',
        description: 'Nos cuentas qué le sucede a tu equipo. Tomamos nota de todos los detalles y síntomas que has notado para tener un panorama claro desde el inicio.',
        color: 'bg-blue-100 text-blue-600 border-blue-200',
        iconBg: 'bg-blue-500',
    },
    {
        icon: Search,
        title: 'Diagnóstico Gratuito',
        description: 'Revisamos a fondo tu dispositivo sin costo alguno. Buscamos la raíz del problema utilizando herramientas especializadas.',
        color: 'bg-teal-100 text-teal-600 border-teal-200',
        iconBg: 'bg-teal-500',
    },
    {
        icon: MessageSquare,
        title: 'Propuesta Clara',
        description: 'Te explicamos el problema de forma sencilla, sin tecnicismos confusos. Te damos la solución, el costo exacto y esperamos tu aprobación.',
        color: 'bg-purple-100 text-purple-600 border-purple-200',
        iconBg: 'bg-purple-500',
    },
    {
        icon: Wrench,
        title: 'Reparación Experta',
        description: 'Con tu luz verde, ponemos manos a la obra. Utilizamos repuestos de alta calidad y cuidamos cada componente interno de tu equipo.',
        color: 'bg-orange-100 text-orange-600 border-orange-200',
        iconBg: 'bg-orange-500',
    },
    {
        icon: CheckCircle,
        title: 'Entrega y Garantía',
        description: 'Hacemos pruebas finales rigurosas. Te entregamos tu equipo funcionando al 100% junto con tu garantía por escrito para total tranquilidad.',
        color: 'bg-green-100 text-green-600 border-green-200',
        iconBg: 'bg-green-500',
    },
];

export default function Process() {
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
                        Nuestro <span className="text-teal-700">Proceso de Trabajo</span>
                    </motion.h1>
                    <motion.p 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="text-xl text-gray-600 max-w-3xl mx-auto"
                    >
                        Desde que nos contactas hasta que enciendes tu equipo reparado, te acompañamos paso a paso con total transparencia.
                    </motion.p>
                </div>
            </section>

            {/* 2. TIMELINE (LÍNEA DE TIEMPO ZIG-ZAG) */}
            <section className="py-20 max-w-5xl mx-auto px-6 relative">
                {/* Línea central (oculta en móviles, visible en md en adelante) */}
                <div className="hidden md:block absolute left-1/2 top-24 bottom-24 w-1 bg-teal-200 transform -translate-x-1/2 rounded-full opacity-50"></div>

                <div className="space-y-12 md:space-y-24">
                    {steps.map((step, index) => {
                        const Icon = step.icon;
                        const isEven = index % 2 === 0;

                        return (
                            <div key={index} className="relative flex flex-col md:flex-row items-center justify-between w-full">
                                {/* Lado Izquierdo (Contenido o vacío) */}
                                <div className={`w-full md:w-[45%] ${isEven ? 'md:text-right md:pr-8' : 'md:order-3 md:text-left md:pl-8'}`}>
                                    <motion.div
                                        initial={{ opacity: 0, x: isEven ? -50 : 50, y: 20 }}
                                        whileInView={{ opacity: 1, x: 0, y: 0 }}
                                        viewport={{ once: true, margin: "-100px" }}
                                        transition={{ duration: 0.6 }}
                                        className={`bg-white p-8 rounded-2xl shadow-lg border-2 ${step.color.split(' ')[0]} ${step.color.split(' ')[2]} relative z-10 hover:shadow-xl transition-shadow`}
                                    >
                                        <div className={`md:hidden w-12 h-12 rounded-full ${step.iconBg} text-white flex items-center justify-center mb-4`}>
                                            <Icon className="w-6 h-6" />
                                        </div>
                                        <h3 className="text-2xl font-bold text-gray-900 mb-3">
                                            <span className="text-teal-600 mr-2">0{index + 1}.</span> 
                                            {step.title}
                                        </h3>
                                        <p className="text-gray-600 leading-relaxed text-lg">
                                            {step.description}
                                        </p>
                                    </motion.div>
                                </div>

                                {/* Centro (Icono circular) */}
                                <div className="hidden md:flex absolute left-1/2 transform -translate-x-1/2 w-16 h-16 rounded-full bg-white border-4 border-teal-100 items-center justify-center z-20 shadow-md">
                                    <div className={`w-12 h-12 rounded-full ${step.iconBg} flex items-center justify-center text-white shadow-inner`}>
                                        <Icon className="w-6 h-6" />
                                    </div>
                                </div>

                                {/* Lado Derecho (Vacío o contenido en móvil) */}
                                <div className={`hidden md:block w-[45%] ${isEven ? 'order-3' : 'order-1'}`}></div>
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* 3. MODALIDADES DE SERVICIO */}
            <section className="py-20 bg-teal-800 text-white">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl font-bold mb-4">Modalidades de Servicio</h2>
                        <p className="text-teal-100 text-lg max-w-2xl mx-auto">
                            Nos adaptamos a tu tiempo y comodidad. Elige la forma que mejor te funcione para entregarnos tu equipo.
                        </p>
                    </div>

                    <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            className="bg-teal-700 p-10 rounded-3xl border border-teal-600 hover:bg-teal-600 transition-colors duration-300"
                        >
                            <div className="bg-teal-500 w-16 h-16 rounded-2xl flex items-center justify-center mb-6 shadow-lg">
                                <Truck className="w-8 h-8 text-white" />
                            </div>
                            <h3 className="text-2xl font-bold mb-4">Servicio a Domicilio</h3>
                            <p className="text-teal-50 leading-relaxed text-lg">
                                Recogemos el equipo directamente en tu casa u oficina y te lo devolvemos cuando esté listo. Ideal si no tienes tiempo de desplazarte o prefieres la comodidad de tu hogar.
                            </p>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: 0.2 }}
                            className="bg-teal-700 p-10 rounded-3xl border border-teal-600 hover:bg-teal-600 transition-colors duration-300"
                        >
                            <div className="bg-teal-500 w-16 h-16 rounded-2xl flex items-center justify-center mb-6 shadow-lg">
                                <Store className="w-8 h-8 text-white" />
                            </div>
                            <h3 className="text-2xl font-bold mb-4">Atención en Taller</h3>
                            <p className="text-teal-50 leading-relaxed text-lg">
                                Tráenos tu equipo directamente. Podrás conocer nuestro espacio, dejarnos el dispositivo de forma presencial y recogerlo tú mismo una vez finalizada la reparación.
                            </p>
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* 4. CTA FINAL */}
            <section className="py-24 bg-white text-center">
                <div className="max-w-3xl mx-auto px-6">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                    >
                        <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
                            ¿Listo para revivir tu equipo?
                        </h2>
                        <p className="text-xl text-gray-600 mb-10">
                            Escríbenos ahora mismo, cuéntanos el problema y empecemos con el paso 1. ¡Tu diagnóstico te espera!
                        </p>
                        <a
                            href={CONTACT_INFO.whatsappLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center px-10 py-5 bg-green-500 text-white font-bold text-xl rounded-2xl hover:bg-green-600 transition shadow-xl hover:-translate-y-1 hover:shadow-2xl"
                        >
                            <MessageSquare className="w-6 h-6 mr-3" />
                            Iniciar mi diagnóstico por WhatsApp
                        </a>
                    </motion.div>
                </div>
            </section>
        </div>
    );
}
