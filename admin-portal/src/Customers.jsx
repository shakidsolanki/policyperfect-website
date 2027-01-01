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
  'Not approved': ({ status }) => status === 'refused',
};
const STATUS = { waiting: { status: 'To check', tone: 'new' }, linked: { status: 'Approved', tone: 'good' }, refused: { status: 'Not approved', tone: 'off' } };

const Customer = ({ account, policies }) => {
  const [state, setState] = useState('');
  const { id, name, email, mobile, status, reminders, createdAt } = account;
  const days = REMINDER_DAYS.filter(([day]) => reminderDaysOf(account).includes(day)).map(([, label]) => label.toLowerCase());
  const papers = policies.filter((policy) => policy.mobile === mobile || policy.agentMobile === mobile);
  const message = status === 'linked'
    ? `Hello ${name}, your login on policyperfect.in is ready. Sign in with ${email} to see your policies. Policy Perfect Insurance`
    : `Hello ${name}, did you sign up on policyperfect.in with ${email}? Please reply YES and we will add your policies there. Policy Perfect Insurance`;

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
      <p className="muted">{email}, signed up {formatDate(createdAt)}</p>
      <div className="row">
        <a className={status === 'linked' ? 'button' : 'button button-plain'} href={`tel:+91${mobile}`}><Phone size={18} aria-hidden="true" />{mobile}</a>
        <a className="button button-plain" href={`https://wa.me/91${mobile}?text=${encodeURIComponent(message)}`} target="_blank" rel="noreferrer"><MessageCircle size={18} aria-hidden="true" />{status === 'linked' ? 'Tell them on WhatsApp' : 'Ask on WhatsApp'}</a>
      </div>

      {status !== 'linked' && (
        <div className="notice approve">
          <p>Call {mobile} and ask if they signed up. If they say yes, approve it. They can then see the policies below.</p>
          <div className="row">
            <button type="button" className="button" onClick={() => set('linked')} disabled={state === 'saving'}>Approve</button>
            {status === 'waiting' && <button type="button" className="button button-plain" onClick={() => set('refused')} disabled={state === 'saving'}>Don't approve</button>}
          </div>
        </div>
      )}

      <h3>{status === 'linked' ? 'Policies they can see' : 'Policies they will see'}</h3>
      {papers.some((policy) => policy.mobile === mobile) && <p><Link to={`/policies/of-${mobile}`}>Open the customer page</Link></p>}
      {papers.length === 0 && <p className="muted">None yet.</p>}
      <ul className="steps">
        {papers.map((policy) => <li key={policy.id}><div><Link to={`/policies/${policy.id}`}><strong>{titleOf(policy)}</strong></Link><p>{[policy.product, policy.about, policy.agentMobile === mobile && 'as the agent'].filter(Boolean).join(', ')}</p></div><time>{expiryText(policy)}</time></li>)}
      </ul>
      <h3>Renewal emails</h3>
      <p>{reminders ? days.join(', ') : 'They turned these off.'}</p>

      <div className="row record-end">
        {status === 'linked' && <button type="button" className="button button-plain" onClick={() => set('refused')} disabled={state === 'saving'}>Stop their access</button>}
        <p role="status" className={state === 'failed' ? 'problem' : 'good'}>{{ saving: 'Saving', saved: 'Saved', failed: "Couldn't save. Check your internet and try again." }[state]}</p>
      </div>
    </div>
  );
};

const Customers = () => {
  const { accounts, policies } = useOutletContext();
  return (
    <Records
      title="Website logins"
      noun="login"
      many="logins"
      path="/customers"
      tabs={TABS}
      items={accounts}
      placeholder="Name, email or number"
      emptyText="No one has signed up on the website yet."
      searchIn={({ name, email, mobile }) => [name, email, mobile]}
      row={(account) => ({ name: account.name, mobile: account.mobile, time: formatDate(account.createdAt), line: account.email, ...STATUS[account.status] })}
      deleteWord="Delete login"
      actOn={(account) => ({ kind: 'accounts', ids: [account.id], name: account.name, question: `Delete the website login of ${account.name}?`, note: "Their policies stay with you. They just can't see them on the website any more." })}
    >
      {(account) => account && <Customer key={account.id} account={account} policies={policies ?? []} />}
    </Records>
  );
};

export default Customers;
