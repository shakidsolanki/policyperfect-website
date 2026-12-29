/** Sign-in by SMS code and the papers of one mobile number. Loaded only on the account page. */
import { RecaptchaVerifier, browserLocalPersistence, connectAuthEmulator, indexedDBLocalPersistence, initializeAuth, onAuthStateChanged, signInWithPhoneNumber, signOut } from 'firebase/auth';
import { Bytes, collection, doc, getDoc, getDocs, query, serverTimestamp, where, writeBatch } from 'firebase/firestore/lite';
import { app, firestore } from '../lib/firebase';
import { nextFirst, normaliseClaim, normalisePolicy, withCountryCode, withoutCountryCode } from '../lib/policies';

const PLACES = 60;
const ROBOT_CHECK_MS = 60000;

// Without the parts for Google or Facebook sign-in, which would load code from more addresses.
const auth = initializeAuth(app, { persistence: [indexedDBLocalPersistence, browserLocalPersistence] });
if (import.meta.env.DEV && import.meta.env.VITE_USE_EMULATOR === '1') {
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
  auth.settings.appVerificationDisabledForTesting = true;
}

let robotCheck = null;

/** Sends the SMS. Resolves to a function that takes the code from it. */
export const sendCode = async (mobile, container) => {
  robotCheck?.clear();
  const place = container.appendChild(document.createElement('div'));
  robotCheck = new RecaptchaVerifier(auth, place, { size: 'invisible' });
  // Google never answers when someone closes its picture puzzle, so waiting has to end by itself.
  const givenUp = new Promise((_, reject) => { setTimeout(() => reject(new Error('The robot check was not finished')), ROBOT_CHECK_MS); });
  const confirmation = await Promise.race([signInWithPhoneNumber(auth, withCountryCode(mobile), robotCheck), givenUp]);
  return (code) => confirmation.confirm(code);
};

export const watchAccount = (onChange) => onAuthStateChanged(auth, (user) => onChange(user?.phoneNumber ? withoutCountryCode(user.phoneNumber) : null));
export const leave = () => signOut(auth);

const papers = async (name, mobile) => {
  const found = await getDocs(query(collection(firestore, name), where('viewers', 'array-contains', withCountryCode(mobile))));
  return found.docs.map((item) => ({ ...item.data(), id: item.id }));
};

export const loadPapers = async (mobile) => {
  const [policies, claims] = await Promise.all([papers('policies', mobile), papers('claims', mobile)]);
  return {
    policies: policies.map(normalisePolicy).sort(nextFirst),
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
      ...values, agentMobile: '', premium: '', note: '', reason: '', status: 'waiting', file: info,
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
