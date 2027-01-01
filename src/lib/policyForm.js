/** Help for filling in a policy, shared by the customer account and the admin panel. */
import { isDay } from './policies.js';

export const OTHER_INSURANCE = 'Other insurance';

const VEHICLES = ['Private vehicles', 'Commercial vehicles'];
const PEOPLE = ['Health', 'Life and savings', 'Travel, accident and pet'];
const CATEGORIES = [
  ['Private vehicles', ['car-insurance', 'bike-insurance']],
  ['Commercial vehicles', ['commercial-vehicle-insurance']],
  ['Health', ['health-insurance', 'senior-citizen-insurance', 'critical-illness-insurance', 'super-top-up-health-insurance', 'group-health-insurance']],
  ['Life and savings', ['life-insurance', 'savings-plans', 'ulip-plans', 'child-plans', 'pension-plans', 'group-life-insurance']],
  ['Travel, accident and pet', ['travel-insurance', 'personal-accident-insurance', 'pet-insurance']],
  ['Home and farm', ['home-insurance', 'crop-insurance', 'cattle-insurance']],
];
const BUSINESS = 'Business';
const OTHER = 'Other';

const categoryOfSlug = (slug) => CATEGORIES.find(([, slugs]) => slugs.includes(slug))?.[0] ?? BUSINESS;

/** The insurance names sorted into categories: [['Health', ['Health insurance', …]], …]. */
export const byCategory = (products) => [
  ...[...CATEGORIES.map(([label]) => label), BUSINESS].map((label) => [label, products.filter(({ slug }) => categoryOfSlug(slug) === label).map(({ name }) => name)]),
  [OTHER, [OTHER_INSURANCE]],
].filter(([, names]) => names.length);

export const categoryOf = (name, categories) => categories.find(([, names]) => names.includes(name))?.[0] ?? OTHER;

/** What the policy covers is asked in the words of its category. */
export const aboutLabel = (category) => {
  if (VEHICLES.includes(category)) return 'Vehicle number';
  return PEOPLE.includes(category) ? 'Who is covered' : 'What is covered';
};
export const tidyAbout = (about, category) => (VEHICLES.includes(category) ? about.trim().toUpperCase() : about.trim());

/** Choices for the policy period. The empty one is for dates that are not whole years. */
export const PERIODS = [['1', '1 year'], ['2', '2 years'], ['3', '3 years'], ['5', '5 years'], ['', 'Other dates']];

/** A policy from 1 January 2027 for one year ends on 31 December 2027. */
export const endAfter = (starts, years) => {
  const [year, month, day] = starts.split('-').map(Number);
  return new Date(Date.UTC(year + Number(years), month - 1, day - 1)).toISOString().slice(0, 10);
};

export const periodOf = ({ starts, expires }) => (isDay(starts) && isDay(expires) ? PERIODS.find(([years]) => years && endAfter(starts, years) === expires)?.[0] ?? '' : '');

/** Changes one value of the form. The end date follows the start date and the period until it is chosen by hand. */
export const withChange = (values, name, value) => {
  const next = { ...values, [name]: value };
  if (name === 'expires') return { ...next, period: periodOf(next) };
  if (['starts', 'period'].includes(name) && next.period && isDay(next.starts)) return { ...next, expires: endAfter(next.starts, next.period) };
  return name === 'starts' ? { ...next, period: next.period || periodOf(next) } : next;
};

/* ---- Details read from the PDF of a policy ---- */

const FOUND_WORDS = { holder: 'name', mobile: 'mobile number', email: 'email', product: 'insurance', insurer: 'company', number: 'policy number', about: 'vehicle number', starts: 'start date', expires: 'end date', premium: 'premium' };

/**
 * Puts what was found in the PDF into the form. `filled` names the boxes an earlier PDF filled, which are emptied first.
 * Boxes in `byHand` were written by a person and stay as they are.
 */
export const withDetails = (values, { details = {}, products, filled, byHand }) => {
  const product = products.find(({ slug }) => slug === details.product)?.name ?? '';
  const found = Object.entries({ ...details, product }).filter(([name, value]) => value && name in FOUND_WORDS && name in values && !byHand.has(name));
  const emptied = { ...values, ...Object.fromEntries(filled.filter((name) => !byHand.has(name)).map((name) => [name, ''])) };
  const next = { ...emptied, ...Object.fromEntries(found) };
  const names = found.map(([name]) => name);
  if (names.includes('starts') && names.includes('expires')) next.period = periodOf(next);
  else if (names.includes('starts') && !byHand.has('expires')) Object.assign(next, withChange({ ...next, period: next.period || '1' }, 'starts', next.starts));
  else if (names.includes('expires')) next.period = periodOf(next);
  return { values: next, filled: names };
};

const NOT_READ = {
  photo: 'Details can be read only from a PDF, not from a photo. Write them below.',
  scan: 'This PDF is only a picture of the policy, so nothing could be read. Write the details below.',
  locked: 'This PDF has a password, so nothing could be read. Write the details below.',
  unread: 'No details were found in this PDF. Write them below.',
};

/** What the form says under the chosen file. */
export const readingText = ({ reading, problem, filled }) => {
  if (reading) return 'Reading the policy';
  if (problem) return NOT_READ[problem];
  return filled.length ? `Filled from the PDF: ${filled.map((name) => FOUND_WORDS[name]).join(', ')}. Check each one against the policy.` : '';
};
