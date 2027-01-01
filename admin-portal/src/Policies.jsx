import { useMemo, useState } from 'react';
import { Download, Plus } from 'lucide-react';
import { useNavigate, useOutletContext, useParams, useSearchParams } from 'react-router-dom';
import { downloadPolicies, expiryText, isDue, isExpired, nextFirst } from '../../src/lib/policies.js';
import { byCategory, categoryOf } from '../../src/lib/policyForm.js';
import PolicyForm from './PolicyForm';
import { productsNow } from './lib/site';
import { store } from './lib/store';

const TABS = {
  All: () => true,
  'To check': ({ status }) => status === 'waiting',
  'Due in 60 days': (policy) => policy.status === 'active' && isDue(policy),
  Expired: (policy) => policy.status === 'active' && isExpired(policy),
  'Not accepted': ({ status }) => status === 'rejected',
};
const STATUS = { waiting: 'To check', rejected: 'Not accepted' };

const Policies = () => {
  const { policies, saved } = useOutletContext();
  const { openId } = useParams();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [error, setError] = useState('');
  const [making, setMaking] = useState(false);

  const tab = TABS[params.get('show')] ? params.get('show') : 'All';
  const search = params.get('search') ?? '';
  const category = params.get('category') ?? '';
  const categories = useMemo(() => byCategory(productsNow(saved)), [saved]);
  const filter = (key, value) => setParams((now) => { if (value) now.set(key, value); else now.delete(key); return now; }, { replace: true });
  const go = (id) => navigate({ pathname: id ? `/policies/${id}` : '/policies', search: params.toString() });

  const found = useMemo(() => {
    const words = search.trim().toLowerCase();
    return (policies ?? []).filter((policy) => !category || categoryOf(policy.product, categories) === category).filter((policy) => !words || [policy.holder, policy.mobile, policy.email, policy.agentMobile, policy.product, policy.insurer, policy.number, policy.about].join(' ').toLowerCase().includes(words)).sort(nextFirst);
  }, [policies, search, category, categories]);
  const visible = found.filter(TABS[tab]);
  const open = policies?.find(({ id }) => id === openId);

  const download = async () => {
    setMaking(true);
    try {
      await downloadPolicies(visible, { office: true, categoryOf: (product) => categoryOf(product, categories) });
      setError('');
    } catch (failure) {
      console.error('Excel was not made:', failure);
      setError('The Excel file could not be made. Try again.');
    }
    setMaking(false);
  };

  const remove = async (policy) => {
    if (!window.confirm(`Delete the policy of ${policy.holder} and its file? This cannot be undone.`)) return;
    try {
      await store.deletePolicy(policy);
      go();
    } catch (failure) {
      console.error('Policy was not deleted:', failure);
      setError('The policy was not deleted. Try again.');
    }
  };

  return (
    <>
      <header className="page-top">
        <h1>Policies</h1>
        <div className="page-buttons">
          <button type="button" className="button button-plain" onClick={download} disabled={!visible.length || making}><Download size={18} aria-hidden="true" />{making ? 'Making the file' : `Excel, ${visible.length} ${visible.length === 1 ? 'row' : 'rows'}`}</button>
          <button type="button" className="button" onClick={() => go('new')}><Plus size={18} aria-hidden="true" />Add policy</button>
        </div>
      </header>
      {error && <p role="alert" className="notice">{error}</p>}

      <div className={openId ? 'card leads leads-open' : 'card leads'}>
        <section className="list" aria-label="List of policies">
          <div className="tabs">
            {Object.entries(TABS).map(([name, has]) => (
              <button type="button" key={name} aria-pressed={tab === name} onClick={() => filter('show', name === 'All' ? '' : name)}>{name} <span>{found.filter(has).length}</span></button>
            ))}
          </div>
          <div className="filters">
            <input type="search" placeholder="Name, number, vehicle or insurer" aria-label="Search policies" value={search} onChange={(event) => filter('search', event.target.value)} />
            <select aria-label="Category" value={category} onChange={(event) => filter('category', event.target.value)}><option value="">All insurance</option>{categories.map(([name]) => <option key={name}>{name}</option>)}</select>
          </div>
          {!policies && <p className="empty" role="status">Loading policies</p>}
          {policies && !visible.length && <p className="empty">{policies.length ? 'Nothing matches.' : 'No policies yet. Add one, and the customer can download it from their account.'}</p>}
          <ul>
            {visible.map((policy) => (
              <li key={policy.id}>
                <button type="button" aria-current={policy.id === openId} onClick={() => go(policy.id)}>
                  <strong>{policy.holder}</strong><time>{expiryText(policy)}</time>
                  <span>{[policy.product, policy.about].filter(Boolean).join(', ')}</span>{STATUS[policy.status] && <span className="status status-New">{STATUS[policy.status]}</span>}
                </button>
              </li>
            ))}
          </ul>
        </section>
        <section className="detail" aria-label="Policy">
          {openId === 'new' && <PolicyForm key="new" onClose={() => go()} onSaved={go} />}
          {open && <PolicyForm key={open.id} policy={open} onClose={() => go()} onSaved={go} onDelete={() => remove(open)} />}
          {!open && openId !== 'new' && <p className="empty">Choose a policy, or add a new one.</p>}
        </section>
      </div>
    </>
  );
};

export default Policies;
