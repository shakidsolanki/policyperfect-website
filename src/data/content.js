import { claimGuides } from './claims.js';
import { directory, guides } from './guides.js';
import { insurers } from './insurers.js';
import { legalPages } from './legal.js';
import { pages } from './pages.js';
import { groups, products } from './products.js';
import { quoteForms } from './quoteForms.js';
import * as rules from './rules.js';
import { site } from './site.js';

const named = (prefix, items) => Object.entries(items).map(([key, value]) => [`${prefix}.${key}`, value]);

/** Everything on the website that can be edited, by id. The pages read these same objects. */
const live = Object.fromEntries([
  ['site', site],
  ...named('page', pages),
  ...products.map((product) => [`product.${product.slug}`, product]),
  ...named('guide', guides),
  ...named('quote', quoteForms),
  ...named('claim', claimGuides),
  ['rules', { ...rules }],
  ...named('legal', legalPages),
  ['insurers', insurers],
  ['directory', { items: directory }],
  ['groups', { items: groups }],
]);

const copy = (value) => JSON.parse(JSON.stringify(value));

/** The text that ships with the website, before any change made in the admin panel. */
export const originals = copy(live);

const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);

const fitsItem = (samples, item) => {
  const [sample] = samples;
  if (sample === undefined) return typeof item === 'string';
  if (Array.isArray(sample)) return Array.isArray(item) && item.length === sample.length && item.every((cell) => typeof cell === 'string');
  if (!isObject(sample)) return typeof item === typeof sample;
  const shared = Object.keys(sample).filter((key) => samples.every((other) => key in other));
  return isObject(item) && shared.every((key) => fits(sample[key], item[key]));
};

/** A saved text must have the same shape as the original, so a bad save can never break a page. */
export function fits(original, value) {
  if (original === null) return value === null;
  if (Array.isArray(original)) return Array.isArray(value) && value.every((item) => fitsItem(original, item));
  if (isObject(original)) return isObject(value) && Object.keys(original).every((key) => !(key in value) || fits(original[key], value[key]));
  return typeof value === typeof original;
}

const replaceInside = (target, value) => {
  if (Array.isArray(target)) {
    target.splice(0, target.length, ...value);
    return;
  }
  Object.entries(value).forEach(([key, next]) => {
    const both = (check) => check(target[key]) && check(next);
    if (both(Array.isArray) || both(isObject)) replaceInside(target[key], next);
    else target[key] = next;
  });
};

const withTokens = (value, tokens) => {
  if (typeof value === 'string') return value.replace(/\{(\w+)\}/g, (match, key) => tokens[key] ?? match);
  if (Array.isArray(value)) return value.map((item) => withTokens(item, tokens));
  if (isObject(value)) return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, withTokens(item, tokens)]));
  return value;
};

/** Puts the saved texts, and the office details inside them, into the pages. */
export const applyContent = (saved = {}) => {
  const chosen = Object.fromEntries(Object.entries(originals).map(([id, original]) => {
    const value = saved[id];
    return [id, value && fits(original, value) ? { ...original, ...value } : original];
  }));
  const { phone, email, hours, sunday, since, name, addressLines } = chosen.site;
  const tokens = { phone, email, hours, sunday, since, name, address: addressLines.join(', ') };
  Object.entries(chosen).forEach(([id, value]) => {
    if (id === 'rules') Object.entries(value).forEach(([key, list]) => replaceInside(live.rules[key], withTokens(list, tokens)));
    else replaceInside(live[id], copy(withTokens(value, tokens)));
  });
};
