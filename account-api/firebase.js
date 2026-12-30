import { applicationDefault, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';

/**
 * No key is stored anywhere. On AWS the function proves who it is with its own AWS role, and
 * Google lets that role act as one service account (google.json only names the two).
 */
const isTest = Boolean(process.env.FIRESTORE_EMULATOR_HOST);
const app = initializeApp({
  projectId: 'policy-perfect',
  ...(!isTest && { credential: applicationDefault(), serviceAccountId: process.env.GOOGLE_SERVICE_ACCOUNT }),
});

export const auth = getAuth(app);
export const db = getFirestore(app);
// Plain web requests start faster than Firestore's usual connection in a function that often sleeps.
if (!isTest) db.settings({ preferRest: true });
