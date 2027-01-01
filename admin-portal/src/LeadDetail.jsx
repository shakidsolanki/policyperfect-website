import { useState } from 'react';
import { MessageCircle, Phone } from 'lucide-react';
import { TYPES, answersOf, formatDate, statusesOf } from './lib/leads';
import { store } from './lib/store';

const LeadDetail = ({ lead }) => {
  const [note, setNote] = useState(lead.note);
  const [state, setState] = useState('');
  const greeting = `Hello ${lead.name}, this is Policy Perfect Insurance. You asked us about ${lead.product ? lead.product.toLowerCase() : 'insurance'}.`;

  const save = async (changes) => {
    setState('saving');
    try {
      await store.updateLead(lead.id, changes);
      setState('saved');
    } catch (error) {
      console.error('The change was not saved:', error);
      setState('failed');
    }
  };

  return (
    <div className="lead">
      <div>
        <h2>{lead.name}</h2>
        <p className="muted">{[TYPES[lead.type], lead.product, formatDate(lead.createdAt)].filter(Boolean).join(', ')}</p>
        <div className="row">
          <a className="button" href={`tel:+91${lead.mobile}`}><Phone size={18} aria-hidden="true" />{lead.mobile}</a>
          <a className="button button-plain" href={`https://wa.me/91${lead.mobile}?text=${encodeURIComponent(greeting)}`} target="_blank" rel="noreferrer"><MessageCircle size={18} aria-hidden="true" />WhatsApp</a>
        </div>

        <fieldset className="states">
          <legend>Status</legend>
          {statusesOf(lead.type).map((status) => (
            <label key={status}><input type="radio" name="status" checked={lead.status === status} onChange={() => save({ status })} /><span>{status}</span></label>
          ))}
        </fieldset>

        <label className="field"><span>Your note (only you can see it)</span><textarea rows={4} maxLength={2000} value={note} onChange={(event) => { setNote(event.target.value); setState(''); }} /></label>
        <div className="row">
          <button type="button" className="button" onClick={() => save({ note })} disabled={note === lead.note || state === 'saving'}>Save note</button>
          <p role="status" className={state === 'failed' ? 'problem' : 'good'}>{{ saving: 'Saving', saved: 'Saved', failed: "Couldn't save. Check your internet and try again." }[state]}</p>
        </div>
      </div>
      <aside className="lead-said">
        <h3>What they told us</h3>
        {lead.message && <p className="message">{lead.message}</p>}
        {lead.details && <dl className="answers">{answersOf(lead).map(([question, answer]) => <div key={question}><dt>{question}</dt><dd>{answer}</dd></div>)}</dl>}
        {!lead.message && !lead.details && <p className="muted">Nothing more than the name and number.</p>}
        {lead.page && <p className="muted small">They were on the page {lead.page}</p>}
      </aside>
    </div>
  );
};

export default LeadDetail;
