import { fits, originals } from '../../../src/data/content.js';

export { originals };
export const SITE = import.meta.env.DEV ? 'http://localhost:5180' : originals.site.url;

const products = Object.keys(originals).filter((id) => id.startsWith('product.')).map((id) => originals[id]);
const withPrefix = (prefix) => Object.keys(originals).filter((id) => id.startsWith(prefix));

const PAGES = {
  'page.home': ['Home page', '/'],
  'page.paper': ['Sample policy on the home page', '/'],
  'page.about': ['About us', '/about-us'],
  'page.contact': ['Contact', '/contact-us'],
  'page.support': ['Customer support', '/support'],
  'page.renewal': ['Renew a policy', '/policy-renewal'],
  'page.claims': ['Claim page', '/claim-assistance'],
  'page.account': ['My policies', '/my-policies'],
  'page.rules': ['Headings on the rules page', '/insurance-rules'],
  'page.all': ['All insurance', '/all-insurance'],
  'page.quote': ['Quote page', '/get-quote'],
  'page.product': ['Headings on every insurance page', '/car-insurance'],
  'page.forms': ['Words on every form', '/get-quote/car-insurance'],
  'page.frame': ['Top bar, menu and footer', '/'],
  'page.notFound': ['Page not found', '/not-found'],
  site: ['Phone, address, hours and logo', '/contact-us'],
  rules: ['Rules and time limits', '/insurance-rules'],
  insurers: ['Insurance companies and logos', '/'],
  directory: ['List on the all insurance page', '/all-insurance'],
  groups: ['Names of the insurance groups', '/'],
};

const parseId = (id) => {
  const cut = id.indexOf('.');
  return cut < 0 ? [id, ''] : [id.slice(0, cut), id.slice(cut + 1)];
};

/** Name and address on the website of one editable part. */
export const describe = (id) => {
  if (PAGES[id]) return { title: PAGES[id][0], path: PAGES[id][1] };
  const [kind, key] = parseId(id);
  if (kind === 'claim') return { title: `Claim: ${originals[id].label}`, path: `/claim-assistance?type=${key}` };
  if (kind === 'legal') return { title: originals[id].title, path: `/${key}` };
  const { name } = originals[`product.${key}`];
  return { title: name, path: kind === 'quote' ? `/get-quote/${key}` : `/${key}` };
};

/** An insurance has three parts that are edited side by side. */
export const tabsOf = (id) => {
  const [kind, key] = parseId(id);
  if (!['product', 'guide', 'quote'].includes(kind)) return [];
  return [[`product.${key}`, 'Name, cover and papers'], [`guide.${key}`, 'Types, price and questions'], [`quote.${key}`, 'Quote form']];
};

export const AREAS = [
  { title: 'Office', text: 'Phone, WhatsApp, address, hours and logo', ids: ['site'] },
  { title: 'Home page', text: 'Main picture, text and sample policy', ids: ['page.home', 'page.paper'] },
  { title: 'Insurance companies', text: 'Logos, names and website links', ids: ['insurers'] },
  { title: 'Insurance pages', text: 'Every insurance: text, picture and quote form', ids: products.map(({ slug }) => `product.${slug}`) },
  { title: 'Claims', text: 'Steps, papers and reasons for rejection', ids: ['page.claims', ...withPrefix('claim.')] },
  { title: 'Rules', text: 'IRDAI rules and time limits', ids: ['rules', 'page.rules'] },
  { title: 'Other pages', text: 'About and founder photos, contact, support, renewal, customer account and lists', ids: ['page.about', 'page.contact', 'page.support', 'page.renewal', 'page.account', 'page.quote', 'page.all', 'directory', 'page.notFound'] },
  { title: 'Menu, buttons and forms', text: 'Words that appear on many pages', ids: ['page.frame', 'page.forms', 'page.product', 'groups'] },
  { title: 'Legal pages', text: 'Privacy, terms and other policies', ids: withPrefix('legal.') },
];

export const productChoices = products.map(({ slug, name }) => [slug, name]);
export const pathChoices = [
  ...Object.entries(PAGES).filter(([id]) => ['page.home', 'page.about', 'page.contact', 'page.support', 'page.renewal', 'page.claims', 'page.account', 'page.rules', 'page.all', 'page.quote'].includes(id)).map(([, [title, path]]) => [path, title === 'Headings on the rules page' ? 'Rules and rights' : title]),
  ...withPrefix('legal.').map((id) => [`/${parseId(id)[1]}`, originals[id].title]),
  ...products.map(({ slug, name }) => [`/${slug}`, name]),
];

/** Saved text of one part on top of the original. A damaged save counts as no save, as on the website. */
export const currentValue = (id, saved) => {
  try {
    const value = saved[id] && JSON.parse(saved[id]);
    if (value && fits(originals[id], value)) return { ...structuredClone(originals[id]), ...value };
  } catch {
    // Falls through to the original.
  }
  return structuredClone(originals[id]);
};

/** Every insurance under the name it has on the website now. */
export const productsNow = (saved) => products.map(({ slug }) => ({ slug, name: currentValue(`product.${slug}`, saved).name }));
export const insurerNames = (saved) => Object.values(currentValue('insurers', saved)).flat().map(({ name }) => name);

export const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/** Only what differs from the original gets saved, so that a later change of the other texts still reaches the website. */
export const changesOf = (id, value) => Object.fromEntries(Object.entries(value).filter(([key, item]) => !same(item, originals[id][key])));
export { fits };

/** Settings the pages depend on. They are kept as they are and not shown. */
export const HIDDEN = new Set(['group', 'icon', 'icons', 'kindIcons', 'claim', 'clock', 'tint', 'id', 'upper']);
export const isHidden = (id, key, original) => {
  if (id === 'page.product' || id === 'page.rules') return false;
  if (HIDDEN.has(key)) return true;
  if (id === 'site') return key === 'url';
  if (id.startsWith('product.')) return key === 'slug';
  if (id.startsWith('guide.')) return key === 'rules' || original === null;
  return id.startsWith('quote.') && key === 'name';
};

const collect = (id, value, path, add) => {
  if (typeof value === 'string') add(value, path);
  else if (value && typeof value === 'object') Object.entries(value).forEach(([key, item]) => !isHidden(id, key, item) && collect(id, item, [...path, key], add));
};

/** Finds any words on the website and says where they are edited. */
export const findText = (query, saved) => {
  const words = query.trim().toLowerCase();
  if (words.length < 2) return [];
  const found = [];
  Object.keys(originals).forEach((id) => collect(id, currentValue(id, saved), [], (text, path) => {
    if (text.toLowerCase().includes(words)) found.push({ id, path: path.join('.'), text });
  }));
  return found;
};
