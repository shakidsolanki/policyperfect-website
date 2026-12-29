/** Made-up data kept in memory, to try the panel without touching real enquiries. */
const HOUR = 3600000;
const at = (hoursAgo) => { const date = new Date(Date.now() - hoursAgo * HOUR); return { toDate: () => date }; };
const people = ['Ramesh Patel', 'Kinjal Shah', 'Imran Mansuri', 'Hetal Chaudhary', 'Vijay Thakor', 'Nisha Prajapati', 'Yusuf Memon', 'Bhavna Desai', 'Arjun Rabari', 'Meena Solanki', 'Dinesh Barot', 'Farida Shaikh'];
const products = [['Car insurance', 'Vehicle number: GJ02AB1234\nYour policy is: Running'], ['Health insurance', 'Who needs cover: With children\nAge of the eldest member: 41'], ['Bike and scooter insurance', 'Vehicle number: GJ02CD5678'], ['Commercial vehicle insurance', 'Which vehicle: Truck'], ['Term life insurance', 'Your age: 34\nDo you use tobacco: No']];
const statuses = ['New', 'New', 'Called', 'Quoted', 'Won', 'Lost'];

let session = sessionStorage.getItem('demo') ? { state: 'admin', uid: 'demo', email: 'admin@example.com' } : { state: 'signed-out' };
let entries = JSON.parse(sessionStorage.getItem('demo-entries') ?? '{}');
let leads = Array.from({ length: 46 }, (_, index) => {
  const [product, details] = products[(index * 7) % 5 > 2 ? index % 5 : index % 3];
  return { id: `lead-${index}`, type: ['quote', 'quote', 'quote', 'renewal', 'claim', 'contact'][index % 6], name: people[index % 12], mobile: `98250${String(10000 + index * 731)}`, product, details, message: index % 4 ? '' : '=Please call after 5 pm', page: '/car-insurance', status: statuses[index < 5 ? 0 : index % 6], note: '', createdAt: at(index * index * 0.6 + index * 5 + 0.4) };
});
const pictures = {};
const watchers = { session: new Set(), leads: new Set(), content: new Set() };
const watch = (kind, read) => (onData) => {
  const send = () => onData(read());
  watchers[kind].add(send);
  setTimeout(send, 60);
  return () => watchers[kind].delete(send);
};
const tell = (kind) => watchers[kind].forEach((send) => send());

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
  deleteLead: async (id) => { leads = leads.filter((lead) => lead.id !== id); tell('leads'); },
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
