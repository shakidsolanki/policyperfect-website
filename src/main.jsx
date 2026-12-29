import { createRoot, hydrateRoot } from 'react-dom/client';
import '@fontsource-variable/libre-franklin';
import '@fontsource-variable/anek-latin';
import '@fontsource/kalam/400.css';
import './index.css';
import Site from './Site';
import { clearOldSiteData } from './lib/clearOldSiteData';
import { loadContent, readKept, showContent } from './lib/liveContent';

const FIRST_VISIT_WAIT_MS = 800;

const container = document.getElementById('root');
// Pages written at build time carry the texts they were made with.
const builtPage = document.getElementById('built-content');
const built = builtPage?.textContent ?? null;
const isBuiltAddress = () => builtPage?.dataset.path === (window.location.pathname.replace(/\/+$/, '') || '/') && !window.location.search;

const nothing = () => {};
const wait = (ms) => new Promise((resolve) => { setTimeout(resolve, ms, null); });

/** React takes over the finished page that is already on the screen. */
const takeOver = async () => {
  showContent(built);
  let root;
  await new Promise((resolve) => { root = hydrateRoot(container, <Site onStart={resolve} />); });
  if (showContent(readKept())) root.render(<Site onStart={nothing} />);
  return root;
};

/** For addresses without a finished page. The first visit waits a moment for the newest texts. */
const draw = async (newest) => {
  if (!showContent(readKept() ?? built)) showContent(await Promise.race([newest, wait(FIRST_VISIT_WAIT_MS)]));
  const root = createRoot(container);
  root.render(<Site onStart={nothing} />);
  return root;
};

const start = async () => {
  // A visitor who has started typing keeps the page as it is until the next visit.
  let typing = false;
  document.addEventListener('input', () => { typing = true; }, { once: true, capture: true });
  const newest = loadContent();
  const root = isBuiltAddress() ? await takeOver() : await draw(newest);
  const text = await newest;
  if (!typing && showContent(text)) root.render(<Site onStart={nothing} />);
};

clearOldSiteData();
start();
