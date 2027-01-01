/** Policies put together by customer. The mobile number tells who it is, and without one the name. */
import { groupBy, nextFirst } from '../../../src/lib/policies.js';
import { titleOf } from './titles';

const words = (text) => text.replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '').toLowerCase();

export const personId = ({ id, mobile, holder }) => {
  if (mobile) return `of-${mobile}`;
  return holder && words(holder) ? `name-${words(holder)}` : `one-${id}`;
};

const latestFirst = (a, b) => (b.createdAt?.getTime() ?? 0) - (a.createdAt?.getTime() ?? 0);

/** One customer with { id, name, mobile, email, account, policies }, the next renewal first and the renewed ones last. */
const asPerson = (id, policies, accounts) => {
  const [{ mobile }] = policies;
  const account = mobile ? accounts.find((item) => item.mobile === mobile && item.status === 'linked') : undefined;
  const latest = [...policies].sort(latestFirst);
  return {
    id,
    mobile,
    account,
    name: account?.name || titleOf(latest.find(({ holder }) => holder) ?? latest[0]),
    email: account?.email || latest.find(({ email }) => email)?.email || '',
    policies: [...policies].sort((a, b) => Boolean(a.renewed) - Boolean(b.renewed) || nextFirst(a, b)),
  };
};

export const peopleOf = (policies, accounts) => [...groupBy(policies, personId)].map(([id, group]) => asPerson(id, group, accounts));
