
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

// Defensive Service Worker registration for PWA features
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js')
      .then(() => console.log('EduVerse ServiceWorker ready'))
      .catch((err) => {
        // Log as warning rather than error to prevent app-breaking logs in restricted environments
        console.warn('EduVerse ServiceWorker registration skipped or failed:', err.message);
      });
  });
}

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
