/** How a policy stands, for the lists and for the page of a customer. */
import { isDue, isExpired } from '../../../src/lib/policies.js';
import { isPending } from './money';

const isActive = ({ status }) => status === 'active';

export const POLICY_TABS = {
  All: () => true,
  'To check': ({ status }) => status === 'waiting',
  'Due in 60 days': (policy) => isActive(policy) && isDue(policy),
  Expired: (policy) => isActive(policy) && isExpired(policy),
  'Money pending': isPending,
  'Not approved': ({ status }) => status === 'rejected',
};

export const stateOf = (policy) => {
  if (policy.status === 'waiting') return { status: 'To check', tone: 'new' };
  if (policy.status === 'rejected') return { status: 'Not approved', tone: 'off' };
  if (policy.renewed) return { status: 'Renewed', tone: 'good' };
  if (isExpired(policy)) return { status: 'Expired', tone: 'bad' };
  return isDue(policy) ? { status: 'Renew soon', tone: 'new' } : {};
};

const URGENT = ['To check', 'Expired', 'Due in 60 days'];

/** The policy of a customer that has to be looked at first. */
export const mostUrgent = (policies) => {
  const found = URGENT.map((name) => policies.find(POLICY_TABS[name])).find(Boolean);
  return found ?? policies.find((policy) => isActive(policy) && !policy.renewed) ?? policies[0];
};
