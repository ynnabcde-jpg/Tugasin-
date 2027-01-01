import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './app/App';
import { ErrorBoundary } from './app/ErrorBoundary';
import './styles/index.css';
import './styles/motion.css';
import './features/festive/festive.css';
import './features/festive/festive-global.css';
import './features/festive/globalThemeBridge';
import './features/festive/festive-global-accent.css';
import { initGlobalAccentSync } from './features/festive/globalAccentSync';
initGlobalAccentSync();

// Registrasi Service Worker PWA (mendukung subpath GitHub Pages)
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    const swUrl = `${import.meta.env.BASE_URL}sw.js`;
    navigator.serviceWorker
      .register(swUrl, { scope: import.meta.env.BASE_URL })
      .catch(() => undefined);
  });
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>
);
