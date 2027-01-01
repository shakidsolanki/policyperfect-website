/** Shared by the customer account and the admin panel. */
import { cleanMobile, isValidMobile } from './mobile.js';

export const DUE_DAYS = 60;
const PART_BYTES = 900000;
export const MAX_FILE_BYTES = 4194304;
export const FILE_TYPES = ['application/pdf', 'image/jpeg', 'image/png'];

export const CLAIM_STAGES = ['Claim reported', 'Papers sent', 'More papers needed', 'Survey or check', 'Insurer is deciding', 'Paid', 'Rejected'];
const CLOSED_STAGES = ['Paid', 'Rejected'];

export const withCountryCode = (mobile) => `+91${cleanMobile(mobile)}`;
export const withoutCountryCode = (number) => String(number ?? '').replace(/^\+91/, '');

/** The numbers that may see a policy or claim: the customer and, if there is one, the agent. */
export const viewersOf = ({ mobile, agentMobile }) => [...new Set([mobile, agentMobile].filter(isValidMobile).map(withCountryCode))];

const toDate = (value) => value?.toDate?.() ?? null;

export const normalisePolicy = (data) => ({
  holder: '', mobile: '', email: '', agentMobile: '', product: '', insurer: '', number: '', about: '', starts: '', expires: '', premium: '', note: '', reason: '', requestedBy: '', file: null,
  ...data,
  status: ['active', 'waiting', 'rejected'].includes(data.status) ? data.status : 'waiting',
  createdAt: toDate(data.createdAt),
  updatedAt: toDate(data.updatedAt),
});

export const normaliseAccount = (data) => ({
  email: '', name: '', reminders: true,
  ...data,
  mobile: withoutCountryCode(data.mobile),
  status: ['linked', 'waiting', 'refused'].includes(data.status) ? data.status : 'waiting',
  createdAt: toDate(data.createdAt),
});

export const normaliseClaim = (data) => ({
  holder: '', mobile: '', agentMobile: '', title: '', insurer: '', claimNumber: '', policyNumber: '',
  ...data,
  steps: Array.isArray(data.steps) ? data.steps : [],
  createdAt: toDate(data.createdAt),
  updatedAt: toDate(data.updatedAt),
});

/** When a renewal email can come: [days before the end, words]. Below 0 is after the end. */
export const REMINDER_DAYS = [[60, '2 months before'], [30, '1 month before'], [15, '15 days before'], [7, '7 days before'], [1, '1 day before'], [0, 'On the day it ends'], [-1, '1 day after it ends']];
export const USUAL_REMINDERS = [30, 7, 0, -1];
/** What a customer chose. Nobody has to choose, so there is a usual answer. */
export const reminderDaysOf = ({ reminderDays }) => (Array.isArray(reminderDays) ? REMINDER_DAYS.map(([day]) => day).filter((day) => reminderDays.includes(day)) : USUAL_REMINDERS);

const USUAL_NEXT = { 'Claim reported': 'Papers sent', 'Papers sent': 'Survey or check', 'More papers needed': 'Papers sent', 'Survey or check': 'Insurer is deciding', 'Insurer is deciding': 'Paid' };
export const usualNext = (stage) => USUAL_NEXT[stage] ?? '';

/** A policy can be saved with a few details only, so something has to stand in for an empty name. */
export const productOf = ({ product }) => product || 'Insurance policy';

export const stageOf = ({ steps }) => steps.at(-1)?.stage ?? CLAIM_STAGES[0];
export const isClosed = (claim) => CLOSED_STAGES.includes(stageOf(claim));

/** Dates are kept as text like 2027-03-31, so that no time zone can move them by a day. */
export const today = (now = new Date()) => new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const asUtc = (day) => Date.parse(`${day}T00:00:00Z`);
export const isDay = (day) => /^20\d\d-\d\d-\d\d$/.test(day) && !Number.isNaN(asUtc(day));
export const formatDay = (day) => (isDay(day) ? new Date(asUtc(day)).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }) : '');
export const daysLeft = (day, from = today()) => (isDay(day) ? Math.round((asUtc(day) - asUtc(from)) / 86400000) : null);

/** A policy that was already renewed asks for nothing any more, see `withRenewed`. */
export const isExpired = ({ expires, renewed }) => !renewed && daysLeft(expires) !== null && daysLeft(expires) < 0;
export const isDue = ({ expires, renewed }) => !renewed && daysLeft(expires) !== null && daysLeft(expires) >= 0 && daysLeft(expires) <= DUE_DAYS;

export const expiryText = ({ expires }) => {
  const days = daysLeft(expires);
  if (days === null) return 'No expiry date';
  if (days < -1) return `Expired ${-days} days ago`;
  if (days === -1) return 'Expired yesterday';
  if (days === 0) return 'Expires today';
  if (days === 1) return 'Expires tomorrow';
  return days <= DUE_DAYS ? `${days} days left` : `Until ${formatDay(expires)}`;
};

const sameWords = (one, other) => one.replace(/[^\p{L}\p{N}]/gu, '').toLowerCase() === other.replace(/[^\p{L}\p{N}]/gu, '').toLowerCase();

/**
 * Tells whether `next` is the renewal of `policy`: the same customer, insurance and vehicle, started
 * around the day the first one ends. When in doubt it is not, because then a reminder still goes out.
 */
const renews = (next, policy) => {
  if (next === policy || next.status !== 'active' || next.product !== policy.product || next.expires <= policy.expires) return false;
  const isSameThing = policy.about || next.about ? sameWords(policy.about, next.about) : sameWords(policy.holder, next.holder);
  return isSameThing && next.starts > policy.starts && daysLeft(policy.expires, next.starts) <= DUE_DAYS;
};

/** Map.groupBy, which phones from before 2024 do not have. */
export const groupBy = (items, keyOf) => {
  const groups = new Map();
  items.forEach((item) => { const key = keyOf(item); groups.set(key, [...(groups.get(key) ?? []), item]); });
  return groups;
};

/** Marks every policy that has been followed by a new one. */
export const withRenewed = (policies) => {
  const byMobile = groupBy(policies, ({ mobile }) => mobile);
  return policies.map((policy) => ({ ...policy, renewed: Boolean(policy.mobile && policy.expires) && byMobile.get(policy.mobile).some((next) => renews(next, policy)) }));
};

/** The next renewal first. Policies without a date come last. */
export const nextFirst = (a, b) => (a.expires || '9999').localeCompare(b.expires || '9999');

const STARTS = [['application/pdf', [0x25, 0x50, 0x44, 0x46]], ['image/jpeg', [0xff, 0xd8, 0xff]], ['image/png', [0x89, 0x50, 0x4e, 0x47]]];

/** Checks a chosen file by its content, not only its name. Returns { info, parts } or { problem }. */
export const readFile = async (file) => {
  if (file.size > MAX_FILE_BYTES) return { problem: 'This file is larger than 4 MB. Choose a smaller one.' };
  const bytes = new Uint8Array(await file.arrayBuffer());
  const type = STARTS.find(([, start]) => start.every((byte, index) => bytes[index] === byte))?.[0];
  if (!type) return { problem: 'Choose a PDF, JPG or PNG file.' };
  const parts = [];
  for (let from = 0; from < bytes.length; from += PART_BYTES) parts.push(bytes.slice(from, from + PART_BYTES));
  return { info: { name: file.name.slice(-120), type, size: bytes.length, parts: parts.length }, parts };
};

const ENDINGS = { 'application/pdf': 'pdf', 'image/jpeg': 'jpg', 'image/png': 'png' };

/** Saves a file to the device. It is never opened inside the page. */
export const saveFile = (parts, policy) => {
  const { type } = policy.file;
  const name = ['policy', policy.product, policy.number || policy.holder || policy.about].join(' ').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '').toLowerCase();
  const url = URL.createObjectURL(new Blob(parts, { type: FILE_TYPES.includes(type) ? type : 'application/octet-stream' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `${name}.${ENDINGS[type] ?? 'bin'}`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
};

const STATUS_WORDS = { active: 'Confirmed', waiting: 'Waiting for check', rejected: 'Not accepted' };

/**
 * Makes an Excel list of policies, with the next renewal first.
 * `more` are columns that only the office has: [title, width, (policy) => number or text].
 */
export const downloadPolicies = async (policies, { office = false, categoryOf, more = [] } = {}) => {
  const { default: writeExcelFile } = await import('write-excel-file/browser');
  const text = (value) => ({ type: String, value: String(value ?? ''), wrap: true, alignVertical: 'top' });
  const day = (value) => (isDay(value) ? { type: Date, value: new Date(asUtc(value)), format: 'dd mmm yyyy', alignVertical: 'top' } : text(''));
  const number = (value) => (value === null || value === '' ? text('') : { type: Number, value, alignVertical: 'top' });
  const columns = [
    ['Expires on', 14, ({ expires }) => day(expires)], ['Days left', 10, ({ expires }) => number(daysLeft(expires))],
    ['Name', 24, ({ holder }) => text(holder)], ['Mobile', 14, ({ mobile }) => text(mobile)],
    ...(categoryOf ? [['Category', 22, ({ product }) => text(categoryOf(product))]] : []), ['Insurance', 26, ({ product }) => text(product)], ['For', 22, ({ about }) => text(about)],
    ['Insurer', 22, ({ insurer }) => text(insurer)], ['Policy number', 24, ({ number: value }) => text(value)],
    ['Starts on', 14, ({ starts }) => day(starts)], ['Premium', 12, ({ premium }) => text(premium)],
    ['Status', 18, ({ status }) => text(STATUS_WORDS[status])],
    ...(office ? [['Email', 28, ({ email }) => text(email)], ['Agent mobile', 14, ({ agentMobile }) => text(agentMobile)]] : []),
    ['Note', 34, ({ note }) => text(note)],
    ...more.map(([title, width, read]) => [title, width, (policy) => { const value = read(policy); return typeof value === 'number' ? number(value) : text(value); }]),
  ];
  const head = columns.map(([value]) => ({ value, fontWeight: 'bold', textColor: '#ffffff', backgroundColor: '#14294f' }));
  const rows = [...policies].sort(nextFirst).map((policy) => columns.map(([, , cell]) => cell(policy)));
  await writeExcelFile([{ sheet: 'Renewals', stickyRowsCount: 1, columns: columns.map(([, width]) => ({ width })), data: [head, ...rows] }]).toFile(`policy-renewals-${today()}.xlsx`);
};
