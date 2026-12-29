import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/libre-franklin';
import '@fontsource-variable/anek-latin';
import App from './App';
import './admin.css';

// Another website could show the panel inside its own page to steal clicks. Nothing is drawn there.
if (window.top === window.self) {
  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}
