import { auth, db } from './firebase.js';

const STAYS_WARM = 5 * 60000;
let warmed = 0;

/**
 * The first contact with Google takes over a second, because this function has to prove who it is.
 * The website asks for that while someone is still typing, so that the code comes at once.
 */
export const warmUp = async () => {
  if (Date.now() - warmed < STAYS_WARM) return;
  warmed = Date.now();
  await Promise.allSettled([db.collection('limits').doc('warm').get(), auth.createCustomToken('warm')]);
};
