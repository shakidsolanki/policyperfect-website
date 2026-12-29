import { onAuthStateChanged, sendPasswordResetEmail, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { addDoc, collection, deleteDoc, deleteField, doc, getDoc, onSnapshot, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { auth, firestore } from './firebaseApp';

const lead = (id) => doc(firestore, 'policy_leads', id);
const content = doc(firestore, 'site_content', 'live');

export const firebaseStore = {
  watchSession: (onChange) => onAuthStateChanged(auth, async (user) => {
    if (!user) return onChange({ state: 'signed-out' });
    const session = { uid: user.uid, email: user.email };
    try {
      const admin = await getDoc(doc(firestore, 'admins', user.uid));
      return onChange({ ...session, state: admin.exists() ? 'admin' : 'no-access' });
    } catch (error) {
      console.error('Could not check admin access:', error);
      return onChange({ ...session, state: 'error' });
    }
  }),
  signIn: (email, password) => signInWithEmailAndPassword(auth, email, password),
  resetPassword: (email) => sendPasswordResetEmail(auth, email),
  signOut: () => signOut(auth),

  watchLeads: (onData, onError) => onSnapshot(
    collection(firestore, 'policy_leads'),
    (snapshot) => onData(snapshot.docs.map((item) => ({ id: item.id, ...item.data({ serverTimestamps: 'estimate' }) }))),
    onError,
  ),
  updateLead: (id, changes) => updateDoc(lead(id), changes),
  deleteLead: (id) => deleteDoc(lead(id)),

  /** Saved texts are kept as JSON by id, in one document that the website reads. */
  watchContent: (onData, onError) => onSnapshot(content, (snapshot) => onData(snapshot.data()?.entries ?? {}), onError),
  saveText: (id, json) => setDoc(content, { entries: { [id]: json ?? deleteField() }, updatedAt: serverTimestamp() }, { merge: true }),

  addPicture: async (data) => (await addDoc(collection(firestore, 'site_images'), { data, createdAt: serverTimestamp() })).id,
  getPicture: async (id) => (await getDoc(doc(firestore, 'site_images', id))).data()?.data ?? '',
};
