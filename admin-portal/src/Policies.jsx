import { useMemo, useState } from 'react';
import { Download, IndianRupee, Plus } from 'lucide-react';
import { useOutletContext } from 'react-router-dom';
import { downloadPolicies, expiryText, nextFirst, productOf } from '../../src/lib/policies.js';
import { byCategory, categoryOf } from '../../src/lib/policyForm.js';
import PolicyForm from './PolicyForm';
import Person from './Person';
import Records from './Records';
import { peopleOf, personId } from './lib/people';
import { POLICY_TABS, mostUrgent, stateOf } from './lib/policyState';
import { POLICY_PERIODS, moneyColumns, rupees, startedIn, sumsOf } from './lib/money';
import { productsNow } from './lib/site';
import { titleOf } from './lib/titles';
import { useFilters } from './lib/useFilters';

const ALL = 'all';

const Sums = ({ policies }) => (
  <section className="card sums" id="sums">
    <h2>{policies.length === 1 ? 'Money from 1 policy' : `Money from ${policies.length} policies`}</h2>
    <dl>{sumsOf(policies).map(([label, amount]) => <div key={label}><dt>{label}</dt><dd>{rupees(amount)}</dd></div>)}</dl>
    <p className="muted">This counts what's in the list below, so filter the list to see one month or one kind. Only you can see it.</p>
  </section>
);

const wordsOf = (policy) => [policy.holder, policy.mobile, policy.email, policy.agentMobile, policy.product, policy.insurer, policy.number, policy.about, policy.money?.privateNote];
const countText = (count) => (count === 1 ? '1 policy' : `${count} policies`);

/** The list shows customers, and their policies open from there. It can also show every policy by itself. */
const Policies = () => {
  const { policies, accounts, saved, hidden } = useOutletContext();
  const [filter, setFilter] = useFilters();
  const [excel, setExcel] = useState('');
  const [showSums, setShowSums] = useState(false);

  const isAll = filter('view') === ALL;
  const category = filter('category');
  const period = POLICY_PERIODS[filter('period')] ? filter('period') : '';
  const categories = useMemo(() => byCategory(productsNow(saved)), [saved]);
  const items = useMemo(() => policies
    ?.filter((policy) => (!category || categoryOf(policy.product, categories) === category) && (!period || startedIn(period)(policy)))
    .sort(nextFirst), [policies, category, period, categories]);
  const people = useMemo(() => peopleOf(policies ?? [], accounts ?? []), [policies, accounts]);

  /** A customer in the list has only the policies that fit the choices above it. Someone is hidden when all of these are. */
  const listed = useMemo(() => items && peopleOf(items, accounts ?? [])
    .map((person) => {
      const shown = person.policies.filter(({ id }) => !hidden.has(id));
      return { ...person, isHidden: !shown.length, policies: shown.length ? shown : person.policies };
    })
    .sort((a, b) => nextFirst(mostUrgent(a.policies), mostUrgent(b.policies))), [items, accounts, hidden]);

  const policiesIn = (visible, tab) => (isAll ? visible : visible.flatMap((person) => person.policies.filter(POLICY_TABS[tab] ?? POLICY_TABS.All)));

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

  const actOnPolicy = (policy) => ({
    kind: 'policies', ids: [policy.id], name: titleOf(policy), isHidden: hidden.has(policy.id),
    question: `Delete this policy of ${titleOf(policy)}?`,
    note: `${[productOf(policy), policy.about].filter(Boolean).join(', ')}. The customer won't see it any more.`,
  });
  const actOnPerson = ({ id, name, isHidden }) => {
    const all = people.find((person) => person.id === id)?.policies ?? [];
    return {
      kind: 'policies', ids: all.map((policy) => policy.id), name, isHidden: isHidden ?? all.every((policy) => hidden.has(policy.id)),
      question: `Delete ${name}?`,
      note: `${all.length === 1 ? 'Their policy goes too' : `All ${all.length} of their policies go too`}, and they won't see ${all.length === 1 ? 'it' : 'them'} on the website any more.`,
    };
  };
  /** The address has a customer or one of their policies. */
  const findPerson = (id) => {
    const policy = policies?.find((item) => item.id === id);
    const person = people.find((item) => item.id === (policy ? personId(policy) : id));
    if (!policy || !person) return { item: person };
    const isLast = person.policies.length === 1;
    return { item: person, policy, act: { ...actOnPolicy(policy), hiddenText: isLast ? undefined : 'Policy hidden. You can still open it at the bottom of this page.', back: isLast ? undefined : { id: person.id, name: person.name } } };
  };

  const views = (
    <div className="views" role="group" aria-label="Show">
      {[['', 'By customer', people.length], [ALL, 'All policies', policies?.length ?? 0]].map(([key, label, count]) => <button type="button" key={label} aria-pressed={isAll === (key === ALL)} onClick={() => setFilter('view', key)}>{label} <span>{count}</span></button>)}
    </div>
  );
  const byPerson = {
    noun: 'customer',
    many: 'customers',
    items: listed,
    tabs: Object.fromEntries(Object.entries(POLICY_TABS).map(([name, has]) => [name, (person) => person.policies.some(has)])),
    searchIn: (person) => [person.name, person.email, ...person.policies.flatMap(wordsOf)],
    row: ({ name, mobile, policies: theirs }) => {
      const first = mostUrgent(theirs);
      return { name, mobile, time: expiryText(first), line: [countText(theirs.length), first.product].filter(Boolean).join(', '), ...stateOf(first) };
    },
    isHidden: (person) => person.isHidden,
    actOn: actOnPerson,
    find: findPerson,
  };
  const byPolicy = {
    noun: 'policy',
    many: 'policies',
    items,
    tabs: POLICY_TABS,
    searchIn: wordsOf,
    row: (policy) => ({ name: titleOf(policy), mobile: policy.mobile, time: expiryText(policy), line: [policy.product, policy.holder && policy.about].filter(Boolean).join(', '), ...stateOf(policy) }),
    actOn: actOnPolicy,
  };

  return (
    <Records
      key={isAll ? ALL : 'people'}
      {...(isAll ? byPolicy : byPerson)}
      title="Policies"
      path="/policies"
      views={views}
      placeholder="Name, number, vehicle or insurer"
      emptyText="No policies yet. Add the first one, and your customer can download it from the website."
      buttons={(visible, go, tab) => (
        <>
          <button type="button" className="button button-plain" aria-expanded={showSums} aria-controls="sums" onClick={() => setShowSums(!showSums)} disabled={!visible.length}><IndianRupee size={17} aria-hidden="true" />Money</button>
          <button type="button" className="button button-plain" onClick={() => download(policiesIn(visible, tab))} disabled={!visible.length || excel === 'making'}><Download size={18} aria-hidden="true" />{excel === 'making' ? 'Making it' : 'Excel'}</button>
          <button type="button" className="button" onClick={() => go('new')}><Plus size={18} aria-hidden="true" />Add policy</button>
        </>
      )}
      above={(visible, tab) => (
        <>
          {excel === 'failed' && <p role="alert" className="notice">Couldn't make the Excel file. Try once more.</p>}
          {showSums && visible.length > 0 && <Sums policies={policiesIn(visible, tab)} />}
        </>
      )}
      filters={(
        <>
          <select aria-label="Category" value={category} onChange={(event) => setFilter('category', event.target.value)}><option value="">All insurance</option>{categories.map(([name]) => <option key={name}>{name}</option>)}</select>
          <select aria-label="Period" value={period} onChange={(event) => setFilter('period', event.target.value)}><option value="">Any date</option>{Object.entries(POLICY_PERIODS).map(([key, [label]]) => <option key={key} value={key}>{label}</option>)}</select>
        </>
      )}
    >
      {(item, go, opened) => {
        const policy = isAll ? item : opened?.policy;
        return item && !policy ? <Person person={item} /> : <PolicyForm key={policy?.id ?? 'new'} policy={policy} onSaved={go} />;
      }}
    </Records>
  );
};

export default Policies;
