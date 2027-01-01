/** Payments of a policy. Only the office sees them, so they are saved apart from the policy. */
import { today } from '../../../src/lib/policies.js';

export const MONEY_FIELDS = ['received', 'paidBy', 'commission', 'cashback', 'privateNote'];
export const AMOUNTS = ['received', 'commission', 'cashback'];
export const PAID_BY = ['UPI', 'Cash', 'Card', 'Bank transfer', 'Cheque', 'Straight to the insurer'];

/** Reads 12500, 12,500 or ₹ 12,500.50. Answers null when nothing is written and NaN when it is not an amount. */
export const amountOf = (text) => {
  const tidy = String(text ?? '').replace(/₹|rs\.?|inr|[\s,]|\/-$/gi, '');
  if (!tidy) return null;
  return /^\d{1,9}(\.\d{1,2})?$/.test(tidy) ? Number(tidy) : NaN;
};

export const rupees = (amount) => `₹${amount.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;

/** What the customer still has to pay. Known only when the premium and the payment are written down. */
const toReceive = (premium, received) => (premium > 0 && received !== null ? Math.max(0, premium - received) : null);
const leftOver = (commission, cashback) => (commission === null && cashback === null ? null : (commission ?? 0) - (cashback ?? 0));

export const moneyOf = ({ premium, money }) => {
  const [received, commission, cashback] = AMOUNTS.map((name) => amountOf(money?.[name]));
  const amount = amountOf(premium);
  return { premium: amount, received, pending: toReceive(amount, received), commission, cashback, left: leftOver(commission, cashback) };
};
export const isPending = (policy) => moneyOf(policy).pending > 0;

const LABELS = { premium: 'Premium', received: 'Received', pending: 'Still to receive', commission: 'Commission', cashback: 'Cashback given', left: 'Left after cashback' };

/** The sums of some policies as [label, amount]. */
export const sumsOf = (policies) => {
  const all = policies.map(moneyOf);
  return Object.entries(LABELS).map(([name, label]) => [label, all.reduce((sum, money) => sum + (money[name] || 0), 0)]);
};

export const moneyColumns = [
  ...Object.entries(LABELS).filter(([name]) => name !== 'premium').map(([name, label]) => [label, 16, (policy) => moneyOf(policy)[name] ?? '']),
  ['Paid by', 16, ({ money }) => money?.paidBy],
  ['Private note', 34, ({ money }) => money?.privateNote],
];

const dayOf = ({ starts, createdAt }) => starts || (createdAt ? today(createdAt) : '');
const monthOf = (back) => { const now = new Date(); return today(new Date(now.getFullYear(), now.getMonth() - back, 1, 12)).slice(0, 7); };
/** The year for tax runs from April to March. */
const yearStart = (back) => { const now = new Date(); return now.getFullYear() - (now.getMonth() < 3 ? 1 : 0) - back; };
const inYear = (back) => (day) => day >= `${yearStart(back)}-04-01` && day < `${yearStart(back) + 1}-04-01`;
const yearName = (back) => `April ${yearStart(back)} to March ${yearStart(back) + 1}`;

export const POLICY_PERIODS = {
  month: ['Started this month', (day) => day.startsWith(monthOf(0))],
  lastMonth: ['Started last month', (day) => day.startsWith(monthOf(1))],
  year: [yearName(0), inYear(0)],
  lastYear: [yearName(1), inYear(1)],
};
export const startedIn = (period) => (policy) => POLICY_PERIODS[period][1](dayOf(policy));
