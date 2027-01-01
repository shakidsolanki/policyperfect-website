/** Sign-in by a code sent by email, and the papers of the mobile number in that account. Loaded only on the account page. */
import { browserLocalPersistence, connectAuthEmulator, indexedDBLocalPersistence, initializeAuth, onAuthStateChanged, signInWithCustomToken, signOut } from 'firebase/auth';
import { Bytes, collection, doc, getDoc, getDocs, query, serverTimestamp, updateDoc, where, writeBatch } from 'firebase/firestore/lite';
import { app, firestore } from '../lib/firebase';
import { ACCOUNT_API } from '../lib/accountLinks';
import { nextFirst, normaliseClaim, normalisePolicy, withCountryCode, withRenewed } from '../lib/policies';

const PLACES = 60;

// Without the parts for Google or Facebook sign-in, which would load code from more addresses.
const auth = initializeAuth(app, { persistence: [indexedDBLocalPersistence, browserLocalPersistence] });
if (import.meta.env.DEV && import.meta.env.VITE_USE_EMULATOR === '1') connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });

// Sent as plain text, so that the browser does not ask for permission first. That saves one trip.
const ask = async (action, values) => {
  const response = await fetch(ACCOUNT_API, { method: 'POST', body: JSON.stringify({ action, ...values }), signal: AbortSignal.timeout(30000) });
  const answer = await response.json();
  if (!response.ok) throw Object.assign(new Error(`The server refused to ${action}`), { code: answer.problem });
  return answer;
};

/** Wakes the server while someone is still typing. Nothing depends on the answer. */
export const wakeServer = () => { ask('ready').catch(() => {}); };

export const sendCode = (email) => ask('send', { email });

/** `details` are the name and mobile number of a new account. */
export const checkCode = async (email, code, details) => {
  const { token } = await ask('verify', { email, code, details });
  await signInWithCustomToken(auth, token);
};

const accountOf = (user) => doc(firestore, 'accounts', user.uid);
const readSession = async (user) => {
  const saved = await getDoc(accountOf(user));
  return { email: user.email, account: saved.exists() ? saved.data() : null };
};

/** Tells null when nobody is signed in, otherwise { email, account }, or { error } when it could not be loaded. */
export const watchAccount = (onChange) => onAuthStateChanged(auth, async (user) => {
  if (!user) return onChange(null);
  try {
    return onChange(await readSession(user));
  } catch (error) {
    console.error('The account could not be loaded:', error);
    return onChange({ email: user.email, account: null, error: true });
  }
});

export const saveDetails = async (details) => {
  await ask('details', { idToken: await auth.currentUser.getIdToken(), details });
  return readSession(auth.currentUser);
};
/** `choice` is { reminders, reminderDays }. */
export const saveReminders = (choice) => updateDoc(accountOf(auth.currentUser), choice);
export const leave = () => signOut(auth);

const papers = async (name, mobile) => {
  const found = await getDocs(query(collection(firestore, name), where('viewers', 'array-contains', withCountryCode(mobile))));
  return found.docs.map((item) => ({ ...item.data(), id: item.id }));
};

export const loadPapers = async (mobile) => {
  const [policies, claims] = await Promise.all([papers('policies', mobile), papers('claims', mobile)]);
  return {
    policies: withRenewed(policies.map(normalisePolicy)).sort(nextFirst),
    claims: claims.map(normaliseClaim).sort((a, b) => (b.updatedAt?.getTime() ?? 0) - (a.updatedAt?.getTime() ?? 0)),
  };
};

export const loadFile = ({ id, file }) => Promise.all(Array.from({ length: file.parts }, async (_, index) => {
  const part = await getDoc(doc(firestore, 'policies', id, 'parts', String(index)));
  return part.data().data.toUint8Array();
}));

const freePlaces = (mobile, policies) => {
  const taken = new Set(policies.map(({ id }) => id));
  return Array.from({ length: PLACES }, (_, index) => `91${mobile}-${index + 1}`).filter((id) => !taken.has(id));
};

/** Sends a policy with its file to the office for checking. */
export const requestPolicy = async (mobile, values, { info, parts }, policies) => {
  // A place can be taken by a policy this number no longer sees, so a few more are tried.
  const places = freePlaces(mobile, policies).slice(0, 4);
  for (const [attempt, id] of places.entries()) {
    const place = doc(firestore, 'policies', id);
    const batch = writeBatch(firestore);
    batch.set(place, {
      ...values, email: '', agentMobile: '', premium: '', note: '', reason: '', status: 'waiting', file: info,
      viewers: [withCountryCode(mobile)], requestedBy: withCountryCode(mobile), createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
    });
    parts.forEach((part, index) => batch.set(doc(collection(place, 'parts'), String(index)), { data: Bytes.fromUint8Array(part) }));
    try {
      await batch.commit();
      return;
    } catch (error) {
      if (error.code !== 'permission-denied' || attempt === places.length - 1) throw error;
    }
  }
  throw new Error('No place is left for another policy');
};
