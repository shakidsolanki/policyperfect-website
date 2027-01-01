import { onAuthStateChanged, sendPasswordResetEmail, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { Bytes, addDoc, collection, deleteDoc, deleteField, doc, getDoc, onSnapshot, serverTimestamp, setDoc, updateDoc, writeBatch } from 'firebase/firestore';
import { auth, firestore } from './firebaseApp';
import { askOffice } from './office';

const lead = (id) => doc(firestore, 'policy_leads', id);
const content = doc(firestore, 'site_content', 'live');

const watchAll = (name) => (onData, onError) => onSnapshot(
  collection(firestore, name),
  (snapshot) => onData(snapshot.docs.map((item) => ({ ...item.data({ serverTimestamps: 'estimate' }), id: item.id }))),
  onError,
);
/** A file is kept in parts under its policy, because one document holds less than 1 MB. */
const part = (id, index) => doc(firestore, 'policies', id, 'parts', String(index));
const partsOf = (policy) => Array.from({ length: policy?.file?.parts ?? 0 }, (_, index) => index);

const whoAsks = async () => ({ idToken: await auth.currentUser.getIdToken() });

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

  watchLeads: watchAll('policy_leads'),
  updateLead: (id, changes) => updateDoc(lead(id), changes),
  deleteLead: (id) => deleteDoc(lead(id)),

  watchPolicies: watchAll('policies'),
  /** Saves a new or changed policy, together with a new file if there is one. Returns its id. */
  savePolicy: async (policy, values, file) => {
    const place = policy ? doc(firestore, 'policies', policy.id) : doc(collection(firestore, 'policies'));
    const batch = writeBatch(firestore);
    const saved = { ...values, ...(file && { file: file.info }), updatedAt: serverTimestamp() };
    if (policy) batch.update(place, saved);
    else batch.set(place, { file: null, requestedBy: '', ...saved, createdAt: serverTimestamp() });
    if (file) {
      partsOf(policy).filter((index) => index >= file.parts.length).forEach((index) => batch.delete(part(place.id, index)));
      file.parts.forEach((data, index) => batch.set(part(place.id, index), { data: Bytes.fromUint8Array(data) }));
    }
    await batch.commit();
    return place.id;
  },
  getPolicyFile: (policy) => Promise.all(partsOf(policy).map(async (index) => (await getDoc(part(policy.id, index))).data().data.toUint8Array())),
  deletePolicy: (policy) => {
    const batch = writeBatch(firestore);
    partsOf(policy).forEach((index) => batch.delete(part(policy.id, index)));
    batch.delete(doc(firestore, 'policies', policy.id));
    return batch.commit();
  },

  watchClaims: watchAll('claims'),
  saveClaim: async (claim, values) => {
    if (claim) {
      await updateDoc(doc(firestore, 'claims', claim.id), { ...values, updatedAt: serverTimestamp() });
      return claim.id;
    }
    return (await addDoc(collection(firestore, 'claims'), { ...values, createdAt: serverTimestamp(), updatedAt: serverTimestamp() })).id;
  },
  deleteClaim: (id) => deleteDoc(doc(firestore, 'claims', id)),

  watchAccounts: watchAll('accounts'),
  setAccountStatus: (id, status) => updateDoc(doc(firestore, 'accounts', id), { status, updatedAt: serverTimestamp() }),
  deleteAccount: (id) => deleteDoc(doc(firestore, 'accounts', id)),

  /** A vehicle that was searched before comes from the history. `fresh` asks the service again, which costs a credit. */
  findVehicle: async (number, fresh = false) => askOffice('vehicle', { ...await whoAsks(), number, fresh }),
  vehicleHistory: async () => (await askOffice('vehicle-history', await whoAsks())).searches,
  forgetVehicle: async (number) => { await askOffice('vehicle-forget', { ...await whoAsks(), number }); },
  saveVehicleKey: async (key) => { await askOffice('vehicle-key', { ...await whoAsks(), key }); },

  /** Saved texts are kept as JSON by id, in one document that the website reads. */
  watchContent: (onData, onError) => onSnapshot(content, (snapshot) => onData(snapshot.data()?.entries ?? {}), onError),
  saveText: (id, json) => setDoc(content, { entries: { [id]: json ?? deleteField() }, updatedAt: serverTimestamp() }, { merge: true }),

  addPicture: async (data) => (await addDoc(collection(firestore, 'site_images'), { data, createdAt: serverTimestamp() })).id,
  getPicture: async (id) => (await getDoc(doc(firestore, 'site_images', id))).data()?.data ?? '',
};
