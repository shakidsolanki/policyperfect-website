import { useId, useState } from 'react';
import { Consent, ContactFields, LeadSent, MessageField, SendFailed } from './LeadParts';
import { pages } from '../data/pages';
import { useLeadSubmit } from '../lib/useLeadSubmit';

/** Short form for renewals, claims and messages. Quotations use QuoteForm. */
const LeadForm = ({ type, title, note, button = pages.forms.callBack, topic, fields = [], messageLabel }) => {
  const id = useId();
  const { formRef, values, errors, status, change, submit } = useLeadSubmit();
  const [details, setDetails] = useState({});

  if (status === 'sent') return <LeadSent values={values} />;

  return (
    <form className="form" noValidate ref={formRef} onSubmit={(event) => { event.preventDefault(); submit({ type, product: topic, details }); }}>
      {title && <h2>{title}</h2>}
      {note && <p className="form-note">{note}</p>}
      <ContactFields values={values} errors={errors} change={change} />
      {fields.map(({ name, placeholder, type: inputType = 'text' }) => (
        <div className="field" key={name}>
          <label htmlFor={`${id}-${name}`}>{name} <span className="optional">{pages.forms.optional}</span></label>
          <input id={`${id}-${name}`} type={inputType} placeholder={placeholder} maxLength={200} value={details[name] ?? ''} onChange={(event) => setDetails({ ...details, [name]: event.target.value })} />
        </div>
      ))}
      {messageLabel && <MessageField label={messageLabel} values={values} change={change} />}
      {status === 'failed' && <SendFailed values={values} product={topic} details={details} />}
      <button className="button" type="submit" disabled={status === 'sending'}>{status === 'sending' ? pages.forms.sending : button}</button>
      <Consent />
    </form>
  );
};

export default LeadForm;
