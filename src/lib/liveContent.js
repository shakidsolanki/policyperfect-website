import { applyContent } from '../data/content';

const HOST = import.meta.env.DEV && import.meta.env.VITE_USE_EMULATOR === '1' ? 'http://127.0.0.1:8080' : 'https://firestore.googleapis.com';
const DOCUMENTS = `${HOST}/v1/projects/policy-perfect/databases/(default)/documents`;
const CACHE_KEY = 'pp-content';
const FIRST_VISIT_WAIT_MS = 800;

const readSaved = () => {
  try {
    return localStorage.getItem(CACHE_KEY);
  } catch {
    return null;
  }
};

const keep = (text) => {
  try {
    localStorage.setItem(CACHE_KEY, text);
  } catch {
    // Without storage the texts are simply loaded again on the next visit.
  }
};

const parse = (text) => {
  try {
    return Object.fromEntries(Object.entries(JSON.parse(text)).map(([id, json]) => [id, JSON.parse(json)]));
  } catch {
    return {};
  }
};

/** Loads the texts saved in the admin panel, as one string to compare and store. Null when that fails. */
const fetchSaved = async () => {
  try {
    const response = await fetch(`${DOCUMENTS}/site_content/live`);
    if (response.status === 404) return '{}';
    if (!response.ok) return null;
    const { fields } = await response.json();
    const entries = fields?.entries?.mapValue?.fields ?? {};
    return JSON.stringify(Object.fromEntries(Object.entries(entries).map(([id, { stringValue }]) => [id, stringValue])));
  } catch {
    return null;
  }
};

/**
 * Shows the last known texts at once and calls `onChange` if newer ones arrive.
 * A visitor who has started typing keeps the page as it is until the next visit.
 */
export const startContent = async (onChange) => {
  const stored = readSaved();
  let shown = stored ?? '{}';
  let started = false;
  let typing = false;
  applyContent(parse(shown));
  document.addEventListener('input', () => { typing = true; }, { once: true, capture: true });

  const fresh = fetchSaved().then((text) => {
    if (text === null) return;
    keep(text);
    if (text === shown || typing) return;
    shown = text;
    applyContent(parse(text));
    if (started) onChange();
  });
  if (stored === null) await Promise.race([fresh, new Promise((resolve) => { setTimeout(resolve, FIRST_VISIT_WAIT_MS); })]);
  started = true;
};

/** Pictures uploaded in the admin panel are kept in the database under an id that never changes. */
export const CLOUD = 'cloud:';

export const fetchPicture = async (src) => {
  const url = `${DOCUMENTS}/site_images/${encodeURIComponent(src.slice(CLOUD.length))}`;
  const store = await window.caches?.open('pp-pictures').catch(() => null);
  let response = await store?.match(url);
  if (!response) {
    response = await fetch(url);
    if (!response.ok) throw new Error(`Picture ${src} could not be loaded`);
    await store?.put(url, response.clone()).catch(() => {});
  }
  const { fields } = await response.json();
  return fields.data.stringValue;
};
