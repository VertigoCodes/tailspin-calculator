import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// Clear persisted game state on every dev launch for a fresh start
if (import.meta.env.DEV) {
  localStorage.removeItem('tailspin-game-state');
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
