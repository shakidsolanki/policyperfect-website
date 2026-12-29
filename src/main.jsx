import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import '@fontsource-variable/libre-franklin';
import '@fontsource-variable/anek-latin';
import '@fontsource/kalam/400.css';
import './index.css';
import App from './App';
import { clearOldSiteData } from './lib/clearOldSiteData';
import { startContent } from './lib/liveContent';

clearOldSiteData();

const root = createRoot(document.getElementById('root'));
let version = 0;

const render = () => root.render(
  <StrictMode>
    <BrowserRouter key={version}>
      <App />
    </BrowserRouter>
  </StrictMode>,
);

startContent(() => {
  version += 1;
  render();
}).then(render);
