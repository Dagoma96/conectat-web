// src/App.tsx
import { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Outlet, useLocation } from 'react-router-dom';
import Header from './components/Header';
import Home from './components/Home';
import ErrorBoundary from './components/ErrorBoundary';
import GlobalErrorCatcher from './components/GlobalErrorCatcher';
import ChatBot from './components/ChatBot';
import ScrollToTop from './components/ScrollToTop';

// Lazy load components that are not immediately visible
const Services = lazy(() => import('./components/Services'));
const About = lazy(() => import('./components/About'));
const Process = lazy(() => import('./components/Process'));
const Contact = lazy(() => import('./components/Contact'));
const Footer = lazy(() => import('./components/Footer'));

function ScrollReset() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

function Layout() {
  return (
    <div className="min-h-screen bg-white">
      <GlobalErrorCatcher />
      <ErrorBoundary label="Header">
        <Header />
      </ErrorBoundary>

      <main>
        <Suspense fallback={<div className="h-96 flex items-center justify-center"><div className="w-8 h-8 border-4 border-teal-600 border-t-transparent rounded-full animate-spin"></div></div>}>
          <Outlet />
        </Suspense>
      </main>

      <ErrorBoundary label="Footer">
        <Suspense fallback={null}>
          <Footer />
        </Suspense>
      </ErrorBoundary>

      {/* ChatBot personalizado */}
      <ChatBot />
      <ScrollToTop />
    </div>
  );
}

function App() {
  return (
    <Router>
      <ScrollReset />
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={
            <ErrorBoundary label="Home">
              <Home />
            </ErrorBoundary>
          } />
          <Route path="servicios" element={
            <ErrorBoundary label="Services">
              <Services />
            </ErrorBoundary>
          } />
          <Route path="nosotros" element={
            <ErrorBoundary label="About">
              <About />
            </ErrorBoundary>
          } />
          <Route path="proceso" element={
            <ErrorBoundary label="Process">
              <Process />
            </ErrorBoundary>
          } />
          <Route path="contacto" element={
            <ErrorBoundary label="Contact">
              <Contact />
            </ErrorBoundary>
          } />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;