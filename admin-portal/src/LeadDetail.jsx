import { useState } from 'react';
import { ArrowLeft, MessageCircle, Phone } from 'lucide-react';
import { STATUSES, TYPES, answersOf, formatDate } from './lib/leads';

const LeadDetail = ({ lead, onClose, onDelete, onChange }) => {
  const [note, setNote] = useState(lead.note);
  const [saved, setSaved] = useState(false);
  const greeting = `Hello ${lead.name}, this is Policy Perfect Insurance, Mahesana. You contacted us${lead.product ? ` about ${lead.product.toLowerCase()}` : ''}.`;

  const saveNote = async () => setSaved(await onChange({ note }));

  return (
    <>
      <button type="button" className="link back" onClick={onClose}><ArrowLeft size={18} aria-hidden="true" />Back to the list</button>
      <h2>{lead.name}</h2>
      <p className="muted">{[TYPES[lead.type], lead.product, formatDate(lead.createdAt)].filter(Boolean).join(', ')}</p>
      <div className="row">
        <a className="button" href={`tel:+91${lead.mobile}`}><Phone size={18} aria-hidden="true" />{lead.mobile}</a>
        <a className="button button-plain" href={`https://wa.me/91${lead.mobile}?text=${encodeURIComponent(greeting)}`} target="_blank" rel="noreferrer"><MessageCircle size={18} aria-hidden="true" />WhatsApp</a>
      </div>

      <fieldset className="states">
        <legend>Where it stands</legend>
        {STATUSES.map((status) => (
          <label key={status}><input type="radio" name="status" checked={lead.status === status} onChange={() => onChange({ status })} /><span>{status}</span></label>
        ))}
      </fieldset>

      {lead.details && <dl className="answers">{answersOf(lead).map(([question, answer]) => <div key={question}><dt>{question}</dt><dd>{answer}</dd></div>)}</dl>}
      {lead.message && <><h3>Message</h3><p className="message">{lead.message}</p></>}

      <label className="field"><span>Your note</span><textarea rows={4} maxLength={2000} value={note} onChange={(event) => { setNote(event.target.value); setSaved(false); }} /></label>
      <div className="row">
        <button type="button" className="button" onClick={saveNote} disabled={note === lead.note}>{saved && note === lead.note ? 'Saved' : 'Save note'}</button>
        <button type="button" className="link danger" onClick={onDelete}>Delete enquiry</button>
      </div>
      {lead.page && <p className="muted small">Sent from {lead.page}</p>}
    </>
  );
};

export default LeadDetail;
