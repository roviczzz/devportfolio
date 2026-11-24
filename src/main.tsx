import React from 'react';
import ReactDOM from 'react-dom/client';
import 'puppertino/dist/css/cards.css';
import 'puppertino/dist/css/shadows.css';
import './styles/index.css';
import './styles/projects.css';
import './styles/admin.css';
import App from './App';
import { applyThemeToDom, getInitialTheme } from './utils/theme';

applyThemeToDom(getInitialTheme());

// Theme-aware favicon logic
const updateFavicon = (isDark: boolean) => {
  const link = document.querySelector('link[rel="icon"]') as HTMLLinkElement;
  if (link) {
    // Use the same logo.webp but apply filter inversion for dark mode
    link.href = '/logo.webp';
    if (isDark) {
      // Create a canvas to invert the image
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d')!;
        canvas.width = img.width;
        canvas.height = img.height;
        ctx.filter = 'invert(1)';
        ctx.drawImage(img, 0, 0);
        link.href = canvas.toDataURL();
      };
      img.src = '/logo.webp';
    } else {
      link.href = '/logo.webp';
    }
  }
};

// Detect initial theme
const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
console.log('Initial theme:', mediaQuery.matches ? 'dark' : 'light');
updateFavicon(mediaQuery.matches);

// Listen for theme changes
mediaQuery.addEventListener('change', (e) => {
  console.log('Theme changed to:', e.matches ? 'dark' : 'light');
  updateFavicon(e.matches);
});

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
