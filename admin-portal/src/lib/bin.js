/** What was deleted stays in the bin for a while. The daily job in account-api removes it afterwards. */
import { groupBy, productOf } from '../../../src/lib/policies.js';
import { TYPES } from './leads';
import { titleOf } from './titles';

const DAY = 86400000;
export const BIN_DAYS = 30;
export const binnedUntil = (now = Date.now()) => now + BIN_DAYS * DAY;

const KINDS = {
  policy_leads: (data) => ({ name: data.name, line: [data.type === 'support' ? 'Support request' : 'Enquiry', data.product || TYPES[data.type]] }),
  policies: (data) => ({ name: titleOf(data), line: ['Policy', productOf(data), data.about] }),
  claims: (data) => ({ name: data.holder, line: ['Claim', data.title] }),
  accounts: (data) => ({ name: data.name, line: ['Website login', data.email] }),
};

const asRow = (group) => {
  const [{ kind, data, until }] = group;
  const { name, line } = KINDS[kind](data);
  return {
    ids: group.map(({ id }) => id),
    name,
    line: group.length > 1 ? `Customer with ${group.length} policies` : line.filter(Boolean).join(', '),
    until,
    deletedAt: new Date(until - BIN_DAYS * DAY),
    daysLeft: Math.max(0, Math.ceil((until - Date.now()) / DAY)),
  };
};

/** One row for everything that was deleted together, the latest first. */
export const binRows = (entries) => [...groupBy(entries.filter(({ kind }) => KINDS[kind]), ({ together }) => together).values()].map(asRow).sort((a, b) => b.until - a.until);
