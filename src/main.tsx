import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './lib/install'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// Service worker (për instalimin si aplikacion dhe njoftimet e adminit).
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => { navigator.serviceWorker.register('/sw.js').catch(() => {}); });
}
