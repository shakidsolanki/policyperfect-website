import { auth, db } from './firebase.js';
import { Problem } from './problem.js';

/** Lets only someone through who is signed in to the admin panel. */
export const officeOnly = async (idToken) => {
  const user = await auth.verifyIdToken(String(idToken)).catch(() => { throw new Problem('signed-out'); });
  if (!(await db.collection('admins').doc(user.uid).get()).exists) throw new Problem('signed-out');
};

/** The emails the people of the office sign in with. */
const officeEmails = async () => {
  const admins = await db.collection('admins').get();
  if (admins.empty) return [];
  const { users } = await auth.getUsers(admins.docs.map(({ id }) => ({ uid: id })));
  return users.map(({ email }) => email).filter(Boolean);
};

/** Who gets an email about a new enquiry. Chosen in the admin panel under Settings. */
export const alertEmails = async () => {
  const saved = (await db.collection('office_settings').doc('alerts').get()).data();
  if (saved?.on === false) return [];
  return saved?.emails?.length ? saved.emails : officeEmails();
};
