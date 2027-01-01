/** Made-up data kept in memory, to try the panel without touching real enquiries. */
import { binnedUntil } from './bin';

const HOUR = 3600000;
const at = (hoursAgo) => { const date = new Date(Date.now() - hoursAgo * HOUR); return { toDate: () => date }; };
const people = ['Ramesh Patel', 'Kinjal Shah', 'Imran Mansuri', 'Hetal Chaudhary', 'Vijay Thakor', 'Nisha Prajapati', 'Yusuf Memon', 'Bhavna Desai', 'Arjun Rabari', 'Meena Solanki', 'Dinesh Barot', 'Farida Shaikh'];
const products = [['Car insurance', 'Vehicle number: GJ02AB1234\nYour policy is: Running'], ['Health insurance', 'Who needs cover: With children\nAge of the eldest member: 41'], ['Bike and scooter insurance', 'Vehicle number: GJ02CD5678'], ['Commercial vehicle insurance', 'Which vehicle: Truck'], ['Term life insurance', 'Your age: 34\nDo you use tobacco: No']];
const statuses = ['New', 'New', 'Called', 'Quoted', 'Won', 'Lost'];

let session = sessionStorage.getItem('demo') ? { state: 'admin', uid: 'demo', email: 'admin@example.com' } : { state: 'signed-out' };
let entries = JSON.parse(sessionStorage.getItem('demo-entries') ?? '{}');
let leads = Array.from({ length: 46 }, (_, index) => {
  const [product, details] = products[(index * 7) % 5 > 2 ? index % 5 : index % 3];
  if (index % 9 === 4) return { id: `lead-${index}`, type: 'support', name: people[index % 12], mobile: `98250${String(10000 + index * 731)}`, product: ['Correction in my policy', 'Copy of my policy', 'Claim'][index % 3], details: 'Policy or vehicle number: GJ02AB1234', message: 'My name is spelled wrong in the policy. Please correct it.', page: '/support', status: ['New', 'Working', 'Solved'][index % 3], note: '', createdAt: at(index * 11 + 1) };
  return { id: `lead-${index}`, type: ['quote', 'quote', 'quote', 'renewal', 'claim', 'contact'][index % 6], name: people[index % 12], mobile: `98250${String(10000 + index * 731)}`, product, details, message: index % 4 ? '' : '=Please call after 5 pm', page: '/car-insurance', status: statuses[index < 5 ? 0 : index % 6], note: '', createdAt: at(index * index * 0.6 + index * 5 + 0.4) };
});
const inDays = (days) => new Date(Date.now() + days * 24 * HOUR).toISOString().slice(0, 10);
const files = {};
let policies = [-20, 4, 18, 41, 75, 130, 220, 300].map((days, index) => ({ id: `policy-${index}`, viewers: [], holder: people[index], mobile: `98250${10000 + index * 731}`, email: '', agentMobile: '', product: products[index % 5][0], insurer: 'New India Assurance', number: `31/2026/${1000 + index}`, about: index % 2 ? '' : 'GJ02AB1234', starts: inDays(days - 365), expires: inDays(days), premium: index === 3 ? '12,500' : index === 1 ? '9,800' : '', note: '', reason: '', status: index === 2 ? 'waiting' : 'active', requestedBy: index === 2 ? '+919900011122' : '', file: null, createdAt: at(index * 30), updatedAt: at(index * 30) }));
policies = [...policies, { ...policies[1], id: 'policy-8', product: products[0][0], about: 'GJ02CD7788', insurer: 'HDFC ERGO', number: 'P-7788', starts: inDays(-345), expires: inDays(20), premium: '8,890' }, { ...policies[1], id: 'policy-9', product: products[0][0], about: 'GJ02XX0001', insurer: 'Tata AIG', number: 'T-1', starts: inDays(-370), expires: inDays(-5), premium: '7,100' }, { ...policies[1], id: 'policy-10', product: products[0][0], about: 'GJ02XX0001', insurer: 'Tata AIG', number: 'T-2', starts: inDays(-4), expires: inDays(360), premium: '7,400' }];
let claims = [{ id: 'claim-0', viewers: [], holder: people[1], mobile: '9825010731', agentMobile: '', title: 'Car claim for GJ02AB1234', insurer: 'New India Assurance', claimNumber: 'C-55', policyNumber: '31/2026/1001', steps: [{ stage: 'Claim reported', date: inDays(-6), note: '' }, { stage: 'Survey or check', date: inDays(-3), note: 'The surveyor visits the garage on Monday.' }], createdAt: at(140), updatedAt: at(70) }];
let accounts = [['waiting', 2], ['waiting', 9], ['linked', 1], ['refused', 6]].map(([status, person], index) => ({ id: `account-${index}`, email: `${people[person].toLowerCase().replace(' ', '.')}@example.com`, name: people[person], mobile: `+9198250${10000 + person * 731}`, status, reminders: index !== 2, createdAt: at(index * 20 + 2) }));
let made = 0;
const pictures = {};
const watchers = { session: new Set(), leads: new Set(), policies: new Set(), claims: new Set(), accounts: new Set(), content: new Set(), money: new Set(), hidden: new Set(), bin: new Set() };
let bin = [];
let hidden = [];
let alerts = { on: true, emails: ['admin@example.com'] };
let money = [{ id: 'policy-1', received: 8000, paidBy: 'UPI', commission: 1450, cashback: 500, privateNote: '' }, { id: 'policy-3', received: 12500, paidBy: 'Cash', commission: 2100, cashback: '', privateNote: '' }];
const watch = (kind, read) => (onData) => {
  const send = () => onData(read());
  watchers[kind].add(send);
  setTimeout(send, 60);
  return () => watchers[kind].delete(send);
};
const tell = (kind) => watchers[kind].forEach((send) => send());

const lists = {
  policy_leads: { name: 'leads', read: () => leads, write: (items) => { leads = items; } },
  policies: { name: 'policies', read: () => policies, write: (items) => { policies = items; } },
  claims: { name: 'claims', read: () => claims, write: (items) => { claims = items; } },
  accounts: { name: 'accounts', read: () => accounts, write: (items) => { accounts = items; } },
};

let searches = [];
const demoVehicle = { status: 'VALID', owner: 'ASHA PATEL', owner_count: '1', vehicle_manufacturer_name: 'MARUTI SUZUKI INDIA LTD', model: 'SWIFT VXI', class: 'Motor Car', type: 'PETROL', chassis: 'MA3EWDE1S00123456', engine: 'K12N4567890', reg_date: '24/12/2021', rc_status: 'ACTIVE', reg_authority: 'MEHSANA RTO, Gujarat', vehicle_insurance_company_name: 'HDFC ERGO', vehicle_insurance_upto: '14/01/2027', rc_financer: 'NA', mobile_number: null, is_commercial: false, pucc_upto: '23/12/2026', present_address: '12 Lake Road, Mahesana, Gujarat, 384002', non_use_status: 'NO' };

export const demoStore = {
  watchSession: watch('session', () => session),
  signIn: async (email, password) => {
    if (password !== 'demo') throw Object.assign(new Error('Wrong password'), { code: 'auth/invalid-credential' });
    session = { state: 'admin', uid: 'demo', email };
    sessionStorage.setItem('demo', '1');
    tell('session');
  },
  resetPassword: async () => {},
  signOut: async () => { session = { state: 'signed-out' }; sessionStorage.removeItem('demo'); tell('session'); },
  watchLeads: watch('leads', () => leads),
  updateLead: async (id, changes) => { leads = leads.map((lead) => (lead.id === id ? { ...lead, ...changes } : lead)); tell('leads'); },
  watchPolicies: watch('policies', () => policies),
  watchMoney: watch('money', () => money),
  savePolicy: async ({ money: before, ...policy } = {}, values, file, sums) => {
    const id = policy.id ?? `made-${made += 1}`;
    if (before || Object.values(sums).some((value) => value !== '')) { money = [...money.filter((item) => item.id !== id), { ...sums, id }]; tell('money'); }
    if (file) files[id] = file.parts;
    const next = { file: null, requestedBy: '', createdAt: at(0), ...policy, ...values, ...(file && { file: file.info }), id, updatedAt: at(0) };
    policies = policy.id ? policies.map((item) => (item.id === id ? next : item)) : [...policies, next];
    tell('policies');
    return id;
  },
  getPolicyFile: async ({ id }) => files[id],
  watchHidden: watch('hidden', () => hidden),
  setHidden: async (ids, on) => { hidden = [...hidden.filter((item) => !ids.includes(item)), ...(on ? ids : [])]; tell('hidden'); },
  getAlerts: async () => alerts,
  saveAlerts: async (values) => { alerts = values; },
  testAlerts: async () => alerts.emails,
  watchClaims: watch('claims', () => claims),
  saveClaim: async (claim, values) => {
    const id = claim?.id ?? `made-${made += 1}`;
    const next = { createdAt: at(0), ...claim, ...values, id, updatedAt: at(0) };
    claims = claim ? claims.map((item) => (item.id === id ? next : item)) : [...claims, next];
    tell('claims');
    return id;
  },
  watchAccounts: watch('accounts', () => accounts),
  setAccountStatus: async (id, status) => { accounts = accounts.map((item) => (item.id === id ? { ...item, status } : item)); tell('accounts'); },
  toBin: async (kind, ids) => {
    const { read, write, name } = lists[kind];
    const gone = read().filter(({ id }) => ids.includes(id)).map((data) => ({ id: `bin-${made += 1}`, kind, together: ids.join(), data, until: binnedUntil() }));
    bin = [...bin, ...gone];
    write(read().filter(({ id }) => !ids.includes(id)));
    tell(name);
    tell('bin');
    return gone.map(({ id }) => id);
  },
  watchBin: watch('bin', () => bin),
  putBack: async (ids) => {
    bin.filter(({ id }) => ids.includes(id)).forEach(({ kind, data }) => { const { read, write, name } = lists[kind]; write([...read(), data]); tell(name); });
    bin = bin.filter(({ id }) => !ids.includes(id));
    tell('bin');
  },
  deleteForEver: async (ids) => { bin = bin.filter(({ id }) => !ids.includes(id)); tell('bin'); },
  findVehicle: async (number, fresh) => {
    if (number.endsWith('0000')) throw Object.assign(new Error('Unknown'), { code: 'vehicle-number' });
    const before = searches.find(({ plate }) => plate === number);
    if (before && !fresh) return before;
    const search = { plate: number, vehicle: { ...demoVehicle, reg_no: number }, searchedAt: Date.now() };
    searches = [search, ...searches.filter((item) => item !== before)];
    return search;
  },
  vehicleHistory: async () => searches,
  forgetVehicle: async (number) => { searches = searches.filter(({ plate }) => plate !== number); },
  saveVehicleKey: async () => {},
  watchContent: watch('content', () => entries),
  saveText: async (id, json) => {
    entries = { ...entries, [id]: json };
    if (json === null) delete entries[id];
    sessionStorage.setItem('demo-entries', JSON.stringify(entries));
    tell('content');
  },
  addPicture: async (data) => { const id = `picture${Object.keys(pictures).length}`; pictures[id] = data; return id; },
  getPicture: async (id) => pictures[id] ?? '',
};
