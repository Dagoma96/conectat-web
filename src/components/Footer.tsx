import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FaFacebookF, FaInstagram, FaWhatsapp, FaPaperPlane } from 'react-icons/fa';
import { FiMessageSquare } from 'react-icons/fi';
import { NAVIGATION_LINKS, CONTACT_INFO } from '../data/constants';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
  };

  return (
    <footer className="bg-gray-900 text-gray-300 py-10 mt-16">
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-8 items-center">
        {/* Elemento Funcional (Newsletter / Ofertas) */}
        <div className="flex flex-col items-center md:items-start space-y-3">
          <h3 className="font-bold text-lg text-white">
            <span className="text-teal-400">Recibe</span> ofertas exclusivas
          </h3>
          {subscribed ? (
            <p className="text-sm text-teal-400 font-medium">
              ¡Gracias por suscribirte! Pronto recibirás nuestras novedades.
            </p>
          ) : (
            <form className="flex w-full max-w-xs shadow-lg" onSubmit={handleSubscribe}>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Tu correo aquí..."
                className="bg-gray-800 text-gray-200 px-4 py-2 rounded-l-lg focus:outline-none focus:ring-1 focus:ring-teal-500 w-full border border-gray-700 placeholder-gray-500"
              />
              <button
                type="submit"
                className="bg-teal-600 text-white px-4 py-2 rounded-r-lg hover:bg-teal-700 transition flex items-center justify-center"
                aria-label="Suscribirse"
              >
                <FaPaperPlane className="text-sm" />
              </button>
            </form>
          )}
        </div>

        {/* Menú de enlaces (Centrado) */}
        <nav className="flex flex-wrap justify-center gap-6 text-sm font-medium">
          {NAVIGATION_LINKS.map((link) => (
            <Link
              key={link.id}
              to={link.path}
              className="hover:text-teal-400 transition"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Redes sociales (Derecha) */}
        <div className="flex justify-center md:justify-end space-x-5 text-xl">
          <a
            href={CONTACT_INFO.social.facebook}
            target={CONTACT_INFO.social.facebook !== '#' ? '_blank' : undefined}
            rel={CONTACT_INFO.social.facebook !== '#' ? 'noopener noreferrer' : undefined}
            className="hover:text-teal-400 transition transform hover:scale-110"
            aria-label="Facebook"
          >
            <FaFacebookF />
          </a>
          <a
            href={CONTACT_INFO.social.instagram}
            target={CONTACT_INFO.social.instagram !== '#' ? '_blank' : undefined}
            rel={CONTACT_INFO.social.instagram !== '#' ? 'noopener noreferrer' : undefined}
            className="hover:text-teal-400 transition transform hover:scale-110"
            aria-label="Instagram"
          >
            <FaInstagram />
          </a>
          <a
            href={CONTACT_INFO.whatsappLink}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-teal-400 transition transform hover:scale-110"
            aria-label="WhatsApp"
          >
            <FaWhatsapp />
          </a>
          <Link
            to="/contacto"
            className="hover:text-teal-400 transition transform hover:scale-110"
            aria-label="Contacto"
          >
            <FiMessageSquare />
          </Link>
        </div>
      </div>

      <div className="text-center text-gray-500 text-sm mt-8">
        © {new Date().getFullYear()} ConectaT. Todos los derechos reservados.
      </div>
    </footer>
  );
}