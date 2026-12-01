import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { FaFacebookF, FaInstagram } from 'react-icons/fa';
import { FiMessageSquare } from 'react-icons/fi';
import { NAVIGATION_LINKS, CONTACT_INFO } from '../data/constants';

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const links = NAVIGATION_LINKS;

  return (
    <header className="w-full bg-white shadow-md fixed top-0 left-0 z-50 motion-safe:animate-fade-in">
      <div className="max-w-7xl mx-auto flex items-center justify-between px-6 py-3">
        {/* Logo + Nombre */}
        <Link to="/" className="flex items-center space-x-3">
          <img
            src="/Logo sin Fondo.png"
            alt="ConectaT logo"
            className="w-12 h-12 object-contain"
          />
          <h1 className="text-2xl font-extrabold tracking-tight">
            <span className="text-gray-900">Conecta</span>
            <span className="text-teal-700">T</span>
          </h1>
        </Link>

        {/* Navegación desktop */}
        <nav className="hidden md:flex items-center space-x-8">
          {links.map((link) => (
            <NavLink
              key={link.id}
              to={link.path || '/'}
              className={({ isActive }) => 
                `text-gray-800 font-medium hover:text-teal-700 transition ${isActive ? 'text-teal-700 font-semibold' : ''}`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        {/* Redes sociales + WhatsApp */}
        <div className="hidden md:flex items-center space-x-4">
          <a href={CONTACT_INFO.social.facebook} className="text-gray-600 hover:text-teal-700 text-lg" aria-label="Facebook">
            <FaFacebookF />
          </a>
          <a href={CONTACT_INFO.social.instagram} className="text-gray-600 hover:text-teal-700 text-lg" aria-label="Instagram">
            <FaInstagram />
          </a>
          <Link to="/contacto" className="text-gray-600 hover:text-teal-700 text-lg" aria-label="Contacto">
            <FiMessageSquare />
          </Link>
          <a
            href={CONTACT_INFO.whatsappLink}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-green-500 text-white px-4 py-2 rounded-lg font-semibold hover:bg-green-600 transition"
          >
            WhatsApp
          </a>
        </div>

        {/* Botón menú móvil */}
        <button
          className="md:hidden text-2xl text-gray-700"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
        >
          ☰
        </button>
      </div>

      {/* Menú móvil */}
      {isMenuOpen && (
        <div className="md:hidden bg-white shadow-lg p-4 space-y-3">
          {links.map((link) => (
            <NavLink
              key={link.id}
              to={link.path || '/'}
              className={({ isActive }) => 
                `block font-medium hover:text-teal-700 ${isActive ? 'text-teal-700 font-semibold' : 'text-gray-800'}`
              }
              onClick={() => setIsMenuOpen(false)}
            >
              {link.label}
            </NavLink>
          ))}
          <div className="flex items-center space-x-3 pt-3">
            <a href={CONTACT_INFO.social.facebook} className="text-gray-600 hover:text-teal-700 text-lg" aria-label="Facebook">
              <FaFacebookF />
            </a>
            <a href={CONTACT_INFO.social.instagram} className="text-gray-600 hover:text-teal-700 text-lg" aria-label="Instagram">
              <FaInstagram />
            </a>
            <Link to="/contacto" onClick={() => setIsMenuOpen(false)} className="text-gray-600 hover:text-teal-700 text-lg" aria-label="Contacto">
              <FiMessageSquare />
            </Link>
          </div>
          <a
            href={CONTACT_INFO.whatsappLink}
            target="_blank"
            rel="noopener noreferrer"
            className="block text-center bg-green-500 text-white px-4 py-2 rounded-lg font-semibold hover:bg-green-600 transition"
          >
            WhatsApp
          </a>
        </div>
      )}
    </header>
  );
}