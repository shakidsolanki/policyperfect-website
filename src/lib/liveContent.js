import { applyContent } from '../data/content';

const HOST = import.meta.env.DEV && import.meta.env.VITE_USE_EMULATOR === '1' ? 'http://127.0.0.1:8080' : 'https://firestore.googleapis.com';
const DOCUMENTS = `${HOST}/v1/projects/policy-perfect/databases/(default)/documents`;
const CACHE_KEY = 'pp-content';

/** The texts kept from the last visit, or null. */
export const readKept = () => {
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

export const parseContent = (text) => {
  try {
    return Object.fromEntries(Object.entries(JSON.parse(text)).map(([id, json]) => [id, JSON.parse(json)]));
  } catch {
    return {};
  }
};

/** Loads the texts saved in the admin panel, as one string to compare and store. Null when that fails. */
export const fetchSaved = async () => {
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

/** Loads the newest texts and keeps them for the next visit. */
export const loadContent = async () => {
  const text = await fetchSaved();
  if (text !== null) keep(text);
  return text;
};

let shown = null;

/** Puts texts into the pages. Tells whether anything has to be drawn again. */
export const showContent = (text) => {
  if (text === null || text === shown) return false;
  shown = text;
  applyContent(parseContent(text));
  return true;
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
