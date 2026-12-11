import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
// Andika wird mitgebaut und vom eigenen Server geladen, kein externes CDN.
import '@fontsource/andika/400.css';
import '@fontsource/andika/700.css';
import './ui/stil.css';
import './ui/spiel.css';
import { App } from './ui/App';

const wurzel = document.getElementById('root');
if (!wurzel) throw new Error('Element #root fehlt in index.html');

createRoot(wurzel).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
