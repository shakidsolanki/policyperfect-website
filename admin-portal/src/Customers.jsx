import { useState } from 'react';
import { ArrowLeft, MessageCircle, Phone } from 'lucide-react';
import { Link, useNavigate, useOutletContext, useParams, useSearchParams } from 'react-router-dom';
import { expiryText } from '../../src/lib/policies.js';
import { formatDate } from './lib/leads';
import { store } from './lib/store';

const TABS = {
  All: () => true,
  'To check': ({ status }) => status === 'waiting',
  Approved: ({ status }) => status === 'linked',
  'Not accepted': ({ status }) => status === 'refused',
};
const STATUS = { waiting: 'To check', refused: 'Not accepted' };

const Customer = ({ account, policies, onClose, onRemove }) => {
  const [state, setState] = useState('');
  const { id, name, email, mobile, status, reminders, createdAt } = account;
  const papers = policies.filter((policy) => policy.mobile === mobile || policy.agentMobile === mobile);
  const message = status === 'linked'
    ? `Hello ${name}, your account on policyperfect.in is ready. Sign in with ${email} to see your policies. Policy Perfect Insurance`
    : `Hello ${name}, did you make an account on policyperfect.in with the email ${email}? Please reply YES, and we will open your policies in it. Policy Perfect Insurance`;

  const set = async (next) => {
    setState('saving');
    try {
      await store.setAccountStatus(id, next);
      setState('saved');
    } catch (error) {
      console.error('The customer was not saved:', error);
      setState('failed');
    }
  };

  return (
    <div className="record">
      <button type="button" className="link back" onClick={onClose}><ArrowLeft size={18} aria-hidden="true" />Back to the list</button>
      <h2>{name}</h2>
      <p className="muted">{email}, since {formatDate(createdAt)}. {reminders ? 'Gets' : 'Has switched off'} renewal emails.</p>
      <div className="row">
        <a className="button button-plain" href={`tel:+91${mobile}`}><Phone size={18} aria-hidden="true" />{mobile}</a>
        <a className="button button-plain" href={`https://wa.me/91${mobile}?text=${encodeURIComponent(message)}`} target="_blank" rel="noreferrer"><MessageCircle size={18} aria-hidden="true" />{status === 'linked' ? 'Tell them it is ready' : 'Ask on WhatsApp'}</a>
      </div>

      <h3>Policies this number can open</h3>
      {papers.length === 0 && <p className="muted">None yet.</p>}
      <ul className="steps">
        {papers.map((policy) => <li key={policy.id}><div><Link to={`/policies/${policy.id}`}><strong>{policy.holder}</strong></Link><p>{[policy.product, policy.about, policy.agentMobile === mobile && 'as the agent'].filter(Boolean).join(', ')}</p></div><time>{expiryText(policy)}</time></li>)}
      </ul>
      {status !== 'linked' && <p className="notice">The email is proved with a code, the mobile number is not. Call or message {mobile} and approve only if this person answers and knows about the account. After that they can open every policy above.</p>}

      <div className="row record-end">
        {status !== 'linked' && <button type="button" className="button" onClick={() => set('linked')} disabled={state === 'saving'}>Approve</button>}
        {status !== 'refused' && <button type="button" className="button button-plain" onClick={() => set('refused')} disabled={state === 'saving'}>{status === 'linked' ? 'Close access' : 'Do not accept'}</button>}
        <p role="status" className={state === 'failed' ? 'problem' : 'good'}>{{ saving: 'Saving', saved: 'Saved', failed: 'Not saved. Check your internet and try again.' }[state]}</p>
        <button type="button" className="link danger" onClick={onRemove}>Remove account</button>
      </div>
    </div>
  );
};

const Customers = () => {
  const { accounts, policies } = useOutletContext();
  const { openId } = useParams();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [error, setError] = useState('');

  const tab = TABS[params.get('show')] ? params.get('show') : 'All';
  const search = params.get('search') ?? '';
  const filter = (key, value) => setParams((now) => { if (value) now.set(key, value); else now.delete(key); return now; }, { replace: true });
  const go = (id) => navigate({ pathname: id ? `/customers/${id}` : '/customers', search: params.toString() });

  const words = search.trim().toLowerCase();
  const found = (accounts ?? []).filter(({ name, email, mobile }) => !words || `${name} ${email} ${mobile}`.toLowerCase().includes(words));
  const visible = found.filter(TABS[tab]);
  const open = accounts?.find(({ id }) => id === openId);

  const remove = async (account) => {
    if (!window.confirm(`Remove the account of ${account.name}? Their policies stay here. They can make a new account later.`)) return;
    try {
      await store.deleteAccount(account.id);
      go();
    } catch (failure) {
      console.error('The account was not removed:', failure);
      setError('The account was not removed. Try again.');
    }
  };

  return (
    <>
      <header className="page-top"><h1>Customers</h1></header>
      {error && <p role="alert" className="notice">{error}</p>}

      <div className={openId ? 'card leads leads-open' : 'card leads'}>
        <section className="list" aria-label="List of customers">
          <div className="tabs">
            {Object.entries(TABS).map(([name, has]) => <button type="button" key={name} aria-pressed={tab === name} onClick={() => filter('show', name === 'All' ? '' : name)}>{name} <span>{found.filter(has).length}</span></button>)}
          </div>
          <div className="filters"><input type="search" placeholder="Name, email or number" aria-label="Search customers" value={search} onChange={(event) => filter('search', event.target.value)} /></div>
          {!accounts && <p className="empty" role="status">Loading customers</p>}
          {accounts && !visible.length && <p className="empty">{accounts.length ? 'Nothing matches.' : 'Nobody has made an account yet.'}</p>}
          <ul>
            {visible.map((account) => (
              <li key={account.id}>
                <button type="button" aria-current={account.id === openId} onClick={() => go(account.id)}>
                  <strong>{account.name}</strong><time>{formatDate(account.createdAt)}</time>
                  <span>{account.email}</span>{STATUS[account.status] && <span className="status status-New">{STATUS[account.status]}</span>}
                </button>
              </li>
            ))}
          </ul>
        </section>
        <section className="detail" aria-label="Customer">
          {open ? <Customer key={open.id} account={open} policies={policies ?? []} onClose={() => go()} onRemove={() => remove(open)} /> : <p className="empty">Choose a customer.</p>}
        </section>
      </div>
    </>
  );
};

export default Customers;
