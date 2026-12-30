import { FieldValue } from 'firebase-admin/firestore';
import { cleanMobile, isValidMobile } from '../src/lib/mobile.js';
import { withCountryCode } from '../src/lib/policies.js';
import { auth, db } from './firebase.js';
import { Problem } from './problem.js';

const LINK = /https?:|www\.|[<>]/i;

export const cleanEmail = (value) => {
  const email = typeof value === 'string' ? value.trim().toLowerCase() : '';
  if (email.length > 120 || !/^[^\s@<>,;:"()[\]\\]+@[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(email)) throw new Problem('email');
  return email;
};

export const cleanDetails = ({ name, mobile }) => {
  const tidy = typeof name === 'string' ? name.trim() : '';
  if (tidy.length < 2 || tidy.length > 80 || LINK.test(tidy)) throw new Problem('name');
  if (!isValidMobile(mobile)) throw new Problem('mobile');
  return { name: tidy, mobile: cleanMobile(mobile) };
};

/** The user behind an email address that was just proved with a code. */
export const userFor = async (email) => {
  const user = await auth.getUserByEmail(email).catch((error) => {
    if (error.code === 'auth/user-not-found') return auth.createUser({ email, emailVerified: true });
    throw error;
  });
  // The admin panel has its own password. A code by email must never open it.
  if ((await db.collection('admins').doc(user.uid).get()).exists) throw new Problem('office-email');
  if (!user.emailVerified) await auth.updateUser(user.uid, { emailVerified: true });
  return user.uid;
};

/**
 * A code proves the email address, not the mobile number. Someone could type the number of
 * another customer, so the number opens papers only when the office itself saved this email
 * and number together on a policy, or approves the account in the admin panel.
 */
export const saveAccount = async (uid, email, { name, mobile }) => {
  const ref = db.collection('accounts').doc(uid);
  await db.runTransaction(async (transaction) => {
    const saved = (await transaction.get(ref)).data();
    if (saved && saved.status !== 'waiting') return;
    const known = await transaction.get(db.collection('policies').where('mobile', '==', mobile).where('email', '==', email).limit(1));
    transaction.set(ref, {
      email,
      name,
      mobile: withCountryCode(mobile),
      status: known.empty ? 'waiting' : 'linked',
      reminders: saved?.reminders ?? true,
      createdAt: saved?.createdAt ?? FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });
  });
};
