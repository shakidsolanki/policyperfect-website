import { useRef, useState } from 'react';
import { ArrowLeft, Download, MessageCircle, Phone } from 'lucide-react';
import { cleanMobile, isValidMobile } from '../../src/lib/mobile.js';
import { FILE_TYPES, expiryText, formatDay, isDay, isDue, isExpired, readFile, saveFile, viewersOf, withoutCountryCode } from '../../src/lib/policies.js';
import Input from './Input';
import { productChoices } from './lib/site';
import { store } from './lib/store';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const FIELDS = ['holder', 'mobile', 'email', 'agentMobile', 'product', 'insurer', 'number', 'about', 'starts', 'expires', 'premium', 'note', 'reason'];
const empty = Object.fromEntries(FIELDS.map((name) => [name, '']));

/** An agent who sends the policy of a customer stays on it, so it does not vanish from their list. */
const startValues = (policy) => {
  if (!policy) return empty;
  const values = Object.fromEntries(FIELDS.map((name) => [name, policy[name] ?? '']));
  const sender = withoutCountryCode(policy.requestedBy);
  return policy.status === 'waiting' && sender && sender !== policy.mobile && !values.agentMobile ? { ...values, agentMobile: sender } : values;
};

const findProblems = (values, status) => {
  const found = {};
  if (values.holder.trim().length < 2) found.holder = 'Write the name on the policy.';
  if (!isValidMobile(values.mobile)) found.mobile = 'Write a 10-digit mobile number. The policy opens for this number.';
  if (values.email.trim() && !EMAIL.test(values.email.trim())) found.email = 'Check this email address or leave it empty.';
  if (values.agentMobile && !isValidMobile(values.agentMobile)) found.agentMobile = 'Write a 10-digit mobile number or leave it empty.';
  if (!values.product) found.product = 'Choose one.';
  if (values.starts && !isDay(values.starts)) found.starts = 'Check this date.';
  if (!isDay(values.expires)) found.expires = 'Choose the date printed on the policy.';
  else if (values.starts && values.starts > values.expires) found.expires = 'This is before the start date.';
  if (status === 'rejected' && !values.reason.trim()) found.reason = 'Tell the customer why.';
  return found;
};

const PolicyForm = ({ policy, onClose, onSaved, onDelete }) => {
  const formRef = useRef(null);
  const [values, setValues] = useState(() => startValues(policy));
  const [file, setFile] = useState(null);
  const [problems, setProblems] = useState({});
  const [state, setState] = useState('');

  const input = (name, label, more = {}) => (
    <Input label={label} problem={problems[name]} name={name} value={values[name]} onChange={(value) => { setValues({ ...values, [name]: value }); setState(''); }} {...more} />
  );

  const choose = async (event) => {
    const [chosen] = event.target.files;
    const read = chosen ? await readFile(chosen) : null;
    setFile(read?.problem ? null : read);
    setProblems((now) => ({ ...now, file: read?.problem }));
    setState('');
  };

  const save = async (status) => {
    const found = findProblems(values, status);
    if (problems.file) found.file = problems.file;
    setProblems(found);
    const [first] = Object.keys(found);
    if (first) {
      formRef.current.elements[first]?.focus();
      return;
    }
    setState('saving');
    const tidy = Object.fromEntries(Object.entries(values).map(([key, value]) => [key, value.trim()]));
    tidy.email = tidy.email.toLowerCase();
    const numbers = { mobile: cleanMobile(tidy.mobile), agentMobile: tidy.agentMobile && cleanMobile(tidy.agentMobile) };
    try {
      const id = await store.savePolicy(policy, { ...tidy, ...numbers, viewers: viewersOf(numbers), status, reason: status === 'rejected' ? tidy.reason : '' }, file);
      setFile(null);
      setState('saved');
      onSaved(id);
    } catch (error) {
      console.error('Policy was not saved:', error);
      setState('failed');
    }
  };

  const open = async () => {
    try {
      saveFile(await store.getPolicyFile(policy), policy);
    } catch (error) {
      console.error('File could not be opened:', error);
      setState('no-file');
    }
  };

  const status = policy?.status ?? 'active';
  const reminder = policy && `Hello ${policy.holder}, your ${policy.product.toLowerCase()}${policy.about ? ` for ${policy.about}` : ''} ${isExpired(policy) ? 'expired' : 'expires'} on ${formatDay(policy.expires)}. Shall we send you the renewal quotes? Policy Perfect Insurance`;
  const greeting = policy && `Hello ${policy.holder}, this is Policy Perfect Insurance about your ${policy.product.toLowerCase()}.`;
  const message = { saving: 'Saving', saved: 'Saved', failed: 'Not saved. Check your internet and try again.', 'no-file': 'The file could not be opened. Try again.' }[state];

  return (
    <form className="record" ref={formRef} noValidate onSubmit={(event) => { event.preventDefault(); save(status === 'waiting' ? 'active' : status); }}>
      <button type="button" className="link back" onClick={onClose}><ArrowLeft size={18} aria-hidden="true" />Back to the list</button>
      <h2>{policy ? policy.holder : 'Add a policy'}</h2>
      {policy && <p className="muted">{expiryText(policy)}{policy.requestedBy && `. Sent by ${withoutCountryCode(policy.requestedBy)}`}</p>}
      {policy && (
        <div className="row">
          <a className="button button-plain" href={`tel:+91${policy.mobile}`}><Phone size={18} aria-hidden="true" />{policy.mobile}</a>
          <a className="button button-plain" href={`https://wa.me/91${policy.mobile}?text=${encodeURIComponent(status === 'active' && (isDue(policy) || isExpired(policy)) ? reminder : greeting)}`} target="_blank" rel="noreferrer"><MessageCircle size={18} aria-hidden="true" />{status === 'active' && (isDue(policy) || isExpired(policy)) ? 'Send renewal reminder' : 'WhatsApp'}</a>
          {policy.file && <button type="button" className="button button-plain" onClick={open}><Download size={18} aria-hidden="true" />Open the file</button>}
        </div>
      )}

      <div className="record-grid">
        {input('holder', 'Name on the policy', { maxLength: 80 })}
        {input('mobile', 'Mobile number of the customer', { type: 'tel', maxLength: 16 })}
        {input('email', 'Email of the customer, for sign-in and reminders', { type: 'email', maxLength: 120 })}
        {input('product', 'Insurance', { options: [...new Set([...productChoices.map(([, name]) => name), 'Other insurance', values.product].filter(Boolean))] })}
        {input('about', 'Vehicle number or who is covered', { maxLength: 120 })}
        {input('insurer', 'Insurance company', { maxLength: 80 })}
        {input('number', 'Policy number', { maxLength: 60 })}
        {input('starts', 'Starts on', { type: 'date' })}
        {input('expires', 'Expires on', { type: 'date' })}
        {input('premium', 'Premium', { maxLength: 40 })}
        {input('agentMobile', 'Agent mobile, sees this policy too', { type: 'tel', maxLength: 16 })}
      </div>
      <label className="field"><span>{policy?.file ? 'Replace the file' : 'Policy file, PDF or photo up to 4 MB'}</span><input type="file" name="file" accept={FILE_TYPES.join(',')} onChange={choose} aria-invalid={Boolean(problems.file)} />{problems.file && <p className="problem">{problems.file}</p>}</label>
      {input('note', 'Note for the customer', { long: true, maxLength: 500 })}
      {status !== 'active' && input('reason', 'Reason, if you do not accept it', { long: true, maxLength: 300 })}

      <div className="row record-end">
        <button type="submit" className="button" disabled={state === 'saving'}>{status === 'waiting' ? 'Approve' : policy ? 'Save' : 'Add policy'}</button>
        {status === 'waiting' && <button type="button" className="button button-plain" onClick={() => save('rejected')} disabled={state === 'saving'}>Do not accept</button>}
        {status === 'rejected' && <button type="button" className="button button-plain" onClick={() => save('active')} disabled={state === 'saving'}>Approve after all</button>}
        <p role="status" className={['failed', 'no-file'].includes(state) ? 'problem' : 'good'}>{message}</p>
        {onDelete && <button type="button" className="link danger" onClick={onDelete}>Delete policy</button>}
      </div>
    </form>
  );
};

export default PolicyForm;
