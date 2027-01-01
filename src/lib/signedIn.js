import { useSyncExternalStore } from 'react';

const KEY = 'pp-signed-in';
const CHANGED = 'pp-signed-in-changed';

const wasSignedIn = () => {
  try {
    return localStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
};

/** Only a note for the button and the waiting text. Whether someone really is signed in is decided by Firebase. */
export const rememberSignIn = (on) => {
  if (on === wasSignedIn()) return;
  try {
    if (on) localStorage.setItem(KEY, '1');
    else localStorage.removeItem(KEY);
  } catch {
    // Without storage the button keeps saying "Sign in".
  }
  window.dispatchEvent(new Event(CHANGED));
};

const listen = (onChange) => {
  window.addEventListener(CHANGED, onChange);
  return () => window.removeEventListener(CHANGED, onChange);
};
export const useSignedIn = () => useSyncExternalStore(listen, wasSignedIn, () => false);

let started = false;

/** Loads the account's code and wakes the server as soon as someone is about to sign in. */
export const getAccountReady = () => {
  if (started) return;
  started = true;
  const load = Promise.all([import('../account/accountStore'), import('../account/Papers')]);
  load.then(([{ wakeServer }]) => { if (!wasSignedIn()) wakeServer(); }).catch(() => { started = false; });
};
