import { onAuthStateChanged, sendPasswordResetEmail, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { Bytes, addDoc, arrayRemove, arrayUnion, collection, deleteField, doc, getDoc, onSnapshot, serverTimestamp, setDoc, updateDoc, writeBatch } from 'firebase/firestore';
import { auth, firestore } from './firebaseApp';
import { binnedUntil } from './bin';
import { askOffice } from './office';

const lead = (id) => doc(firestore, 'policy_leads', id);
const content = doc(firestore, 'site_content', 'live');
const hiddenOnes = doc(firestore, 'office_settings', 'hidden');
const alerts = doc(firestore, 'office_settings', 'alerts');
const moneyOf = (id) => doc(firestore, 'policy_money', id);

const watchAll = (name) => (onData, onError) => onSnapshot(
  collection(firestore, name),
  (snapshot) => onData(snapshot.docs.map((item) => ({ ...item.data({ serverTimestamps: 'estimate' }), id: item.id }))),
  onError,
);
/** A file is kept in parts under its policy, because one document holds less than 1 MB. */
const part = (id, index) => doc(firestore, 'policies', id, 'parts', String(index));
const partsOf = (policy) => Array.from({ length: policy?.file?.parts ?? 0 }, (_, index) => index);

const binned = (id) => doc(firestore, 'bin', id);
const binnedPart = (id, index) => doc(firestore, 'bin', id, 'parts', String(index));
const readAll = (places) => Promise.all(places.map(async (place) => (await getDoc(place)).data()));

/** Takes a record out of its place, so that customers and reminders no longer find it, and keeps all of it in the bin. */
const binOne = async (kind, id, together) => {
  const place = doc(firestore, kind, id);
  const data = (await getDoc(place)).data();
  if (!data) return null;
  const isPolicy = kind === 'policies';
  const indexes = isPolicy ? partsOf(data) : [];
  const [money, ...parts] = isPolicy ? await readAll([moneyOf(id), ...indexes.map((index) => part(id, index))]) : [];
  const entry = doc(collection(firestore, 'bin'));
  const batch = writeBatch(firestore);
  batch.set(entry, { kind, was: id, together, data, money: money ?? null, until: binnedUntil() });
  indexes.forEach((index) => {
    if (parts[index]) batch.set(binnedPart(entry.id, index), parts[index]);
    batch.delete(part(id, index));
  });
  if (money) batch.delete(moneyOf(id));
  batch.delete(place);
  await batch.commit();
  return entry.id;
};

const putOneBack = async (entryId) => {
  const [entry] = await readAll([binned(entryId)]);
  if (!entry) return;
  const { kind, was, data, money } = entry;
  const isTaken = (await getDoc(doc(firestore, kind, was))).exists();
  if (isTaken && kind === 'accounts') throw Object.assign(new Error('There is a new account'), { code: 'made-again' });
  // A customer may have sent another policy into the place that became free.
  const id = isTaken ? doc(collection(firestore, kind)).id : was;
  const indexes = partsOf(data);
  const parts = await readAll(indexes.map((index) => binnedPart(entryId, index)));
  const batch = writeBatch(firestore);
  batch.set(doc(firestore, kind, id), data);
  if (money) batch.set(moneyOf(id), money);
  indexes.forEach((index) => {
    if (parts[index]) batch.set(part(id, index), parts[index]);
    batch.delete(binnedPart(entryId, index));
  });
  batch.delete(binned(entryId));
  await batch.commit();
};

const removeForEver = async (entryId) => {
  const [entry] = await readAll([binned(entryId)]);
  const batch = writeBatch(firestore);
  partsOf(entry?.data).forEach((index) => batch.delete(binnedPart(entryId, index)));
  batch.delete(binned(entryId));
  await batch.commit();
};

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

  watchPolicies: watchAll('policies'),
  watchMoney: watchAll('policy_money'),
  /** Saves a new or changed policy, with a new file if there is one. `money` is kept apart, where customers cannot read it. Returns the id. */
  savePolicy: async (policy, values, file, money) => {
    const place = policy ? doc(firestore, 'policies', policy.id) : doc(collection(firestore, 'policies'));
    const batch = writeBatch(firestore);
    const saved = { ...values, ...(file && { file: file.info }), updatedAt: serverTimestamp() };
    if (policy) batch.update(place, saved);
    else batch.set(place, { file: null, requestedBy: '', ...saved, createdAt: serverTimestamp() });
    if (file) {
      partsOf(policy).filter((index) => index >= file.parts.length).forEach((index) => batch.delete(part(place.id, index)));
      file.parts.forEach((data, index) => batch.set(part(place.id, index), { data: Bytes.fromUint8Array(data) }));
    }
    if (policy?.money || Object.values(money).some((value) => value !== '')) batch.set(moneyOf(place.id), { ...money, updatedAt: serverTimestamp() });
    await batch.commit();
    return place.id;
  },
  getPolicyFile: (policy) => Promise.all(partsOf(policy).map(async (index) => (await getDoc(part(policy.id, index))).data().data.toUint8Array())),

  watchClaims: watchAll('claims'),
  saveClaim: async (claim, values) => {
    if (claim) {
      await updateDoc(doc(firestore, 'claims', claim.id), { ...values, updatedAt: serverTimestamp() });
      return claim.id;
    }
    return (await addDoc(collection(firestore, 'claims'), { ...values, createdAt: serverTimestamp(), updatedAt: serverTimestamp() })).id;
  },

  watchAccounts: watchAll('accounts'),
  setAccountStatus: (id, status) => updateDoc(doc(firestore, 'accounts', id), { status, updatedAt: serverTimestamp() }),

  /** Deleting moves records into the bin. Returns their ids there, for putting them back. `kind` is the collection. */
  toBin: async (kind, ids) => {
    const together = doc(collection(firestore, 'bin')).id;
    return (await Promise.all(ids.map((id) => binOne(kind, id, together)))).filter(Boolean);
  },
  watchBin: watchAll('bin'),
  putBack: (entryIds) => Promise.all(entryIds.map(putOneBack)),
  deleteForEver: (entryIds) => Promise.all(entryIds.map(removeForEver)),

  /** What the office has hidden in its lists, of every kind. The ids are random, so they never meet. */
  watchHidden: (onData, onError) => onSnapshot(hiddenOnes, (snapshot) => onData(snapshot.data()?.ids ?? []), onError),
  setHidden: (ids, on) => setDoc(hiddenOnes, { ids: on ? arrayUnion(...ids) : arrayRemove(...ids) }, { merge: true }),

  /** Who gets an email about a new enquiry. Until something is saved, that is the address of the sign-in. */
  getAlerts: async () => ({ on: true, emails: [auth.currentUser.email], ...(await getDoc(alerts)).data() }),
  saveAlerts: ({ on, emails }) => setDoc(alerts, { on, emails, updatedAt: serverTimestamp() }),
  testAlerts: async () => (await askOffice('alert-test', await whoAsks())).emails,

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
