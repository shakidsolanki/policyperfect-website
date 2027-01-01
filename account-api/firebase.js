import { applicationDefault, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';

// The Google library would look both up over the network, which takes seconds after a rest.
process.env.GOOGLE_CLOUD_PROJECT ??= 'policy-perfect';
process.env.METADATA_SERVER_DETECTION ??= 'none';

/**
 * No key is stored anywhere. On AWS the function proves who it is with its own AWS role, and
 * Google lets that role act as one service account (google.json only names the two).
 */
const isTest = Boolean(process.env.FIRESTORE_EMULATOR_HOST);
const app = initializeApp({
  projectId: process.env.GOOGLE_CLOUD_PROJECT,
  ...(!isTest && { credential: applicationDefault(), serviceAccountId: process.env.GOOGLE_SERVICE_ACCOUNT }),
});

export const auth = getAuth(app);
export const db = getFirestore(app);
