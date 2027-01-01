import { useMemo, useState } from 'react';
import { Download, Plus } from 'lucide-react';
import { useOutletContext } from 'react-router-dom';
import { downloadPolicies, expiryText, isDue, isExpired, nextFirst } from '../../src/lib/policies.js';
import { byCategory, categoryOf } from '../../src/lib/policyForm.js';
import PolicyForm from './PolicyForm';
import Records from './Records';
import { POLICY_PERIODS, isPending, moneyColumns, rupees, startedIn, sumsOf } from './lib/money';
import { productsNow } from './lib/site';
import { store } from './lib/store';
import { titleOf } from './lib/titles';
import { useFilters } from './lib/useFilters';

const isActive = ({ status }) => status === 'active';
const TABS = {
  All: () => true,
  'To check': ({ status }) => status === 'waiting',
  'Due in 60 days': (policy) => isActive(policy) && isDue(policy),
  Expired: (policy) => isActive(policy) && isExpired(policy),
  'Money pending': isPending,
  'Not accepted': ({ status }) => status === 'rejected',
};

const stateOf = (policy) => {
  if (policy.status === 'waiting') return { status: 'To check', tone: 'new' };
  if (policy.status === 'rejected') return { status: 'Not accepted', tone: 'off' };
  if (isExpired(policy)) return { status: 'Expired', tone: 'bad' };
  return isDue(policy) ? { status: 'Renew soon', tone: 'new' } : {};
};

const Sums = ({ policies }) => (
  <details className="card sums">
    <summary>Accounts of {policies.length === 1 ? 'this policy' : `these ${policies.length} policies`}</summary>
    <dl>{sumsOf(policies).map(([label, amount]) => <div key={label}><dt>{label}</dt><dd>{rupees(amount)}</dd></div>)}</dl>
    <p className="muted">Counts the policies in the list below. Choose a tab, a category or a period to change it. Only you see this.</p>
  </details>
);

const Policies = () => {
  const { policies, saved } = useOutletContext();
  const [filter, setFilter] = useFilters();
  const [excel, setExcel] = useState('');

  const category = filter('category');
  const period = POLICY_PERIODS[filter('period')] ? filter('period') : '';
  const categories = useMemo(() => byCategory(productsNow(saved)), [saved]);
  const items = useMemo(() => policies
    ?.filter((policy) => (!category || categoryOf(policy.product, categories) === category) && (!period || startedIn(period)(policy)))
    .sort(nextFirst), [policies, category, period, categories]);

  const download = async (visible) => {
    setExcel('making');
    try {
      await downloadPolicies(visible, { office: true, categoryOf: (product) => categoryOf(product, categories), more: moneyColumns });
      setExcel('');
    } catch (error) {
      console.error('Excel was not made:', error);
      setExcel('failed');
    }
  };

  return (
    <Records
      title="Policies"
      noun="policy"
      many="policies"
      path="/policies"
      tabs={TABS}
      items={items}
      placeholder="Name, number, vehicle or insurer"
      emptyText="No policies yet. Add one, and the customer can download it from their account."
      searchIn={(policy) => [policy.holder, policy.mobile, policy.email, policy.agentMobile, policy.product, policy.insurer, policy.number, policy.about, policy.money?.privateNote]}
      row={(policy) => ({ name: titleOf(policy), time: expiryText(policy), line: [policy.product, policy.holder && policy.about].filter(Boolean).join(', '), ...stateOf(policy) })}
      deleteNote="The policy, its file and its accounts are deleted for you and the customer. This cannot be undone."
      onDelete={(policy) => store.deletePolicy(policy)}
      buttons={(visible, go) => (
        <>
          <button type="button" className="button button-plain" onClick={() => download(visible)} disabled={!visible.length || excel === 'making'}><Download size={18} aria-hidden="true" />{excel === 'making' ? 'Making the file' : 'Excel'}</button>
          <button type="button" className="button" onClick={() => go('new')}><Plus size={18} aria-hidden="true" />Add policy</button>
        </>
      )}
      above={(visible) => (
        <>
          {excel === 'failed' && <p role="alert" className="notice">The Excel file could not be made. Try again.</p>}
          {visible.length > 0 && <Sums policies={visible} />}
        </>
      )}
      filters={(
        <>
          <select aria-label="Category" value={category} onChange={(event) => setFilter('category', event.target.value)}><option value="">All insurance</option>{categories.map(([name]) => <option key={name}>{name}</option>)}</select>
          <select aria-label="Period" value={period} onChange={(event) => setFilter('period', event.target.value)}><option value="">Any date</option>{Object.entries(POLICY_PERIODS).map(([key, [label]]) => <option key={key} value={key}>{label}</option>)}</select>
        </>
      )}
    >
      {(policy, go) => <PolicyForm key={policy?.id ?? 'new'} policy={policy} onSaved={go} />}
    </Records>
  );
};

export default Policies;
