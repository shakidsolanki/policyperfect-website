import { useState } from 'react';
import { MessageCircle, Phone } from 'lucide-react';
import { Link, useOutletContext } from 'react-router-dom';
import { expiryText, REMINDER_DAYS, reminderDaysOf } from '../../src/lib/policies.js';
import Records from './Records';
import { formatDate } from './lib/leads';
import { store } from './lib/store';
import { titleOf } from './lib/titles';

const TABS = {
  All: () => true,
  'To check': ({ status }) => status === 'waiting',
  Approved: ({ status }) => status === 'linked',
  'Not accepted': ({ status }) => status === 'refused',
};
const STATUS = { waiting: { status: 'To check', tone: 'new' }, linked: { status: 'Approved', tone: 'good' }, refused: { status: 'Not accepted', tone: 'off' } };

const Customer = ({ account, policies }) => {
  const [state, setState] = useState('');
  const { id, name, email, mobile, status, reminders, createdAt } = account;
  const days = REMINDER_DAYS.filter(([day]) => reminderDaysOf(account).includes(day)).map(([, label]) => label.toLowerCase());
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
      <h2>{name}</h2>
      <p className="muted">{email}, since {formatDate(createdAt)}. {reminders ? `Renewal emails: ${days.join(', ')}.` : 'Has switched off renewal emails.'}</p>
      <div className="row">
        <a className="button button-plain" href={`tel:+91${mobile}`}><Phone size={18} aria-hidden="true" />{mobile}</a>
        <a className="button button-plain" href={`https://wa.me/91${mobile}?text=${encodeURIComponent(message)}`} target="_blank" rel="noreferrer"><MessageCircle size={18} aria-hidden="true" />{status === 'linked' ? 'Tell them it is ready' : 'Ask on WhatsApp'}</a>
      </div>

      <h3>Policies this number can open</h3>
      {papers.some((policy) => policy.mobile === mobile) && <p><Link to={`/policies/of-${mobile}`}>Everything about this customer</Link></p>}
      {papers.length === 0 && <p className="muted">None yet.</p>}
      <ul className="steps">
        {papers.map((policy) => <li key={policy.id}><div><Link to={`/policies/${policy.id}`}><strong>{titleOf(policy)}</strong></Link><p>{[policy.product, policy.about, policy.agentMobile === mobile && 'as the agent'].filter(Boolean).join(', ')}</p></div><time>{expiryText(policy)}</time></li>)}
      </ul>
      {status !== 'linked' && <p className="notice">The email is proved with a code, the mobile number is not. Call or message {mobile} and approve only if this person answers and knows about the account. After that they can open every policy above.</p>}

      <div className="row record-end">
        {status !== 'linked' && <button type="button" className="button" onClick={() => set('linked')} disabled={state === 'saving'}>Approve</button>}
        {status !== 'refused' && <button type="button" className="button button-plain" onClick={() => set('refused')} disabled={state === 'saving'}>{status === 'linked' ? 'Close access' : 'Do not accept'}</button>}
        <p role="status" className={state === 'failed' ? 'problem' : 'good'}>{{ saving: 'Saving', saved: 'Saved', failed: 'Not saved. Check your internet and try again.' }[state]}</p>
      </div>
    </div>
  );
};

const Customers = () => {
  const { accounts, policies } = useOutletContext();
  return (
    <Records
      title="Customers"
      noun="account"
      many="customers"
      path="/customers"
      tabs={TABS}
      items={accounts}
      placeholder="Name, email or number"
      emptyText="Nobody has made an account yet."
      searchIn={({ name, email, mobile }) => [name, email, mobile]}
      row={(account) => ({ name: account.name, time: formatDate(account.createdAt), line: account.email, ...STATUS[account.status] })}
      deleteWord="Remove"
      deleteNote="Their policies stay here. They can make a new account later."
      onDelete={(account) => store.deleteAccount(account.id)}
    >
      {(account) => account && <Customer key={account.id} account={account} policies={policies ?? []} />}
    </Records>
  );
};

export default Customers;
