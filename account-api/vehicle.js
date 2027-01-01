import { FieldValue, Timestamp } from 'firebase-admin/firestore';
import { auth, db } from './firebase.js';
import { Problem } from './problem.js';

const SERVICE = process.env.VEHICLE_API ?? 'https://apitxt.com/api/vehicleRcVerify';

const HISTORY_LENGTH = 200;

// The database rules close both collections to everyone, the admin panel included.
const keyPlace = db.collection('secrets').doc('vehicle');
const searches = db.collection('vehicle_searches');

/** The codes of a refusal: those in the documentation, and what the service really sends, such as 401 with AUTH_FAILED. */
const REFUSALS = { 105: 'vehicle-key', 304: 'vehicle-key', 401: 'vehicle-key', AUTH_FAILED: 'vehicle-key', 301: 'vehicle-balance', 402: 'vehicle-balance', 111: 'vehicle-number', 214: 'vehicle-number' };

/** Every search costs money and shows who owns a vehicle, so only the admin panel may ask. */
const officeOnly = async (idToken) => {
  const user = await auth.verifyIdToken(String(idToken)).catch(() => { throw new Problem('signed-out'); });
  if (!(await db.collection('admins').doc(user.uid).get()).exists) throw new Problem('signed-out');
};

export const saveVehicleKey = async ({ idToken, key }) => {
  await officeOnly(idToken);
  const tidy = typeof key === 'string' ? key.trim() : '';
  if (!/^[\x21-\x7e]{8,300}$/.test(tidy)) throw new Problem('vehicle-key');
  await keyPlace.set({ key: tidy, updatedAt: FieldValue.serverTimestamp() });
};

const ask = async (authkey, number) => {
  try {
    const response = await fetch(SERVICE, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ authkey, vehicle_number: number }),
      redirect: 'error',
      signal: AbortSignal.timeout(20000),
    });
    return { http: response.status, answer: await response.json() };
  } catch (error) {
    console.error('The vehicle service did not answer:', error.name, error.cause?.code ?? '');
    throw new Problem('vehicle-service');
  }
};

const cleanPlate = (number) => {
  const plate = typeof number === 'string' ? number.toUpperCase().replace(/[^A-Z0-9]/g, '') : '';
  if (!/^(?=.*\d)(?=.*[A-Z])[A-Z0-9]{6,11}$/.test(plate)) throw new Problem('vehicle-number');
  return plate;
};

const askService = async (plate) => {
  const key = (await keyPlace.get()).data()?.key;
  if (!key) throw new Problem('vehicle-no-key');

  const { http, answer } = await ask(key, plate);
  const { data } = answer ?? {};
  if (data && typeof data === 'object' && data.status === 'VALID') return data;
  if (data?.status === 'INVALID') throw new Problem('vehicle-number');
  const code = [answer?.code, answer?.error_code, answer?.status, http].find((value) => value in REFUSALS);
  const message = String(answer?.message ?? '').replaceAll(key, '***').slice(0, 200);
  console.error('The vehicle service refused:', http, code, message);
  throw new Problem(REFUSALS[code] ?? 'vehicle-service', message);
};

/** One search as the admin panel gets it. The details are kept as text, because their fields can change. */
const asSearch = (saved) => ({ plate: saved.id, vehicle: JSON.parse(saved.get('details')), searchedAt: saved.get('searchedAt').toMillis() });

/** A number that was searched before comes from the history and costs nothing. `fresh` asks the service again. */
export const findVehicle = async ({ idToken, number, fresh }) => {
  await officeOnly(idToken);
  const plate = cleanPlate(number);
  const saved = await searches.doc(plate).get();
  if (saved.exists && fresh !== true) return asSearch(saved);
  const vehicle = await askService(plate);
  const searchedAt = Timestamp.now();
  // The search is already paid for, so it is shown even if it cannot be kept.
  await searches.doc(plate).set({ details: JSON.stringify(vehicle), searchedAt }).catch((error) => console.error('The search was not kept:', error));
  return { plate, vehicle, searchedAt: searchedAt.toMillis() };
};

export const vehicleHistory = async ({ idToken }) => {
  await officeOnly(idToken);
  return (await searches.orderBy('searchedAt', 'desc').limit(HISTORY_LENGTH).get()).docs.map(asSearch);
};

export const forgetVehicle = async ({ idToken, number }) => {
  await officeOnly(idToken);
  await searches.doc(cleanPlate(number)).delete();
};
