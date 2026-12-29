import { initializeApp } from 'firebase/app';
import { connectAuthEmulator, getAuth } from 'firebase/auth';
import { connectFirestoreEmulator, getFirestore } from 'firebase/firestore';

// This web config is public by design. Access is controlled by firestore.rules.
const app = initializeApp({
  apiKey: 'AIzaSyD35KFc4xxq3Vn6-5cnB5MnNWcmghgJcRM',
  authDomain: 'policy-perfect.firebaseapp.com',
  projectId: 'policy-perfect',
  storageBucket: 'policy-perfect.firebasestorage.app',
  messagingSenderId: '756410485093',
  appId: '1:756410485093:web:ceab839f090726d32d398c',
});

export const auth = getAuth(app);
export const firestore = getFirestore(app);

if (import.meta.env.DEV && import.meta.env.VITE_USE_EMULATOR === '1') {
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
  connectFirestoreEmulator(firestore, '127.0.0.1', 8080);
}
