import { useId } from 'react';
import { Rich } from './Rich';
import { pages } from '../data/pages';
import { telLink, whatsappLink } from '../data/site';
import { fill } from '../lib/fill';
import { formatDetails } from '../lib/leads';

const text = pages.forms;

export const ContactFields = ({ values, errors, change }) => {
  const id = useId();
  return (
    <>
      <div className="field">
        <label htmlFor={`${id}-name`}>{text.name}</label>
        <input id={`${id}-name`} name="name" autoComplete="name" maxLength={80} value={values.name} onChange={change} aria-invalid={Boolean(errors.name)} aria-describedby={errors.name && `${id}-name-error`} />
        {errors.name && <p className="field-error" id={`${id}-name-error`}>{errors.name}</p>}
      </div>
      <div className="field">
        <label htmlFor={`${id}-mobile`}>{text.mobile}</label>
        <input id={`${id}-mobile`} name="mobile" type="tel" inputMode="tel" autoComplete="tel" maxLength={16} value={values.mobile} onChange={change} aria-invalid={Boolean(errors.mobile)} aria-describedby={errors.mobile && `${id}-mobile-error`} />
        {errors.mobile && <p className="field-error" id={`${id}-mobile-error`}>{errors.mobile}</p>}
      </div>
      <div className="trap" aria-hidden="true">
        <label>Website<input name="website" tabIndex={-1} autoComplete="off" value={values.website} onChange={change} /></label>
      </div>
    </>
  );
};

export const MessageField = ({ label, values, change }) => {
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id}>{label} <span className="optional">{text.optional}</span></label>
      <textarea id={id} name="message" rows={3} maxLength={1000} value={values.message} onChange={change} />
    </div>
  );
};

export const SendFailed = ({ values, product, details }) => {
  const message = ['Hello, I could not send the form on your website.', `Name: ${values.name}`, product && `For: ${product}`, formatDetails(details), values.message].filter(Boolean).join('\n');
  return (
    <div className="form-failed" role="alert">
      <p>{text.failedText}</p>
      <p><a href={whatsappLink(message)} target="_blank" rel="noreferrer">{text.failedWhatsapp}</a>, <a href={telLink()}>{text.failedCall}</a></p>
    </div>
  );
};

export const Consent = () => (
  <p className="consent"><Rich>{text.consent}</Rich></p>
);

/** The message is much shorter than the form it replaces, so on a phone it would be above the screen. */
const bringIntoView = (element) => element?.scrollIntoView({ block: 'nearest' });

export const LeadSent = ({ values }) => (
  <div className="form form-sent" role="status" ref={bringIntoView}>
    <svg className="sent-mark" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="24" pathLength="1" /><path d="m15 27 8 8 15-17" pathLength="1" /></svg>
    <h2>{fill(text.sentTitle, { customer: values.name.trim().split(' ')[0] })}</h2>
    <p>{fill(text.sentText, { mobile: values.mobile })}</p>
    <p><a href={telLink()}>{text.sentUrgent}</a></p>
  </div>
);
