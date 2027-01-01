import { useRef, useState } from 'react';
import { Download, MessageCircle, Phone } from 'lucide-react';
import { useLocation, useOutletContext } from 'react-router-dom';
import { cleanMobile, isValidMobile } from '../../src/lib/mobile.js';
import { FILE_TYPES, expiryText, formatDay, isDay, isDue, isExpired, productOf, readFile, saveFile, viewersOf, withoutCountryCode } from '../../src/lib/policies.js';
import { PERIODS, aboutLabel, byCategory, categoryOf, periodOf, readingText, tidyAbout, withChange, withDetails } from '../../src/lib/policyForm.js';
import { readPolicy } from '../../src/lib/readPolicy.js';
import Input from './Input';
import { AMOUNTS, MONEY_FIELDS, PAID_BY, amountOf, moneyOf, rupees } from './lib/money';
import { insurerNames, productsNow } from './lib/site';
import { store } from './lib/store';
import { titleOf } from './lib/titles';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const FIELDS = ['mobile', 'holder', 'email', 'agentMobile', 'product', 'insurer', 'number', 'about', 'starts', 'expires', 'premium', 'note', 'reason'];
const empty = { ...Object.fromEntries([...FIELDS, ...MONEY_FIELDS].map((name) => [name, ''])), period: '1' };

/** An agent who sends the policy of a customer stays on it, so it does not vanish from their list. */
const startValues = (policy) => {
  if (!policy) return empty;
  const values = { ...Object.fromEntries([...FIELDS.map((name) => [name, policy[name] ?? '']), ...MONEY_FIELDS.map((name) => [name, policy.money?.[name] ?? ''])]), period: periodOf(policy) };
  const sender = withoutCountryCode(policy.requestedBy);
  return policy.status === 'waiting' && sender && sender !== policy.mobile && !values.agentMobile ? { ...values, agentMobile: sender } : values;
};

/** A number the office already knows brings its name and email. Nothing that is written gets replaced. */
const withKnownCustomer = (values, policies, accounts) => {
  if (!isValidMobile(values.mobile)) return values;
  const mobile = cleanMobile(values.mobile);
  const earlier = policies?.find((policy) => policy.mobile === mobile && policy.status === 'active');
  const account = accounts?.find((item) => item.mobile === mobile && item.status === 'linked');
  return { ...values, holder: values.holder || earlier?.holder || account?.name || '', email: values.email || earlier?.email || account?.email || '' };
};

/** Every box may stay empty, but one of these is needed to find the policy again. */
const findProblems = (values, status, hasFile) => {
  const found = {};
  if (!hasFile && !['mobile', 'holder', 'about', 'number'].some((name) => values[name].trim())) found.holder = 'Write at least a name, a number or a vehicle, or choose the file.';
  if (values.mobile.trim() && !isValidMobile(values.mobile)) found.mobile = 'Write a 10-digit mobile number or leave it empty.';
  if (values.email.trim() && !EMAIL.test(values.email.trim())) found.email = 'Check this email address or leave it empty.';
  if (values.agentMobile && !isValidMobile(values.agentMobile)) found.agentMobile = 'Write a 10-digit mobile number or leave it empty.';
  if (values.starts && !isDay(values.starts)) found.starts = 'Check this date.';
  if (values.expires && !isDay(values.expires)) found.expires = 'Check this date.';
  else if (values.expires && values.starts && values.starts > values.expires) found.expires = 'This is before the start date.';
  AMOUNTS.filter((name) => Number.isNaN(amountOf(values[name]))).forEach((name) => { found[name] = 'Write only the amount, for example 1500.'; });
  if (status === 'rejected' && !values.reason.trim()) found.reason = 'Tell the customer why.';
  return found;
};

const PolicyForm = ({ policy, onSaved }) => {
  const formRef = useRef(null);
  const moneyRef = useRef(null);
  const { saved, policies, accounts } = useOutletContext();
  // "Add policy" on the page of a customer brings their name, number and email along.
  const { state: known } = useLocation();
  const [values, setValues] = useState(() => (policy ? startValues(policy) : { ...empty, ...known }));
  const [file, setFile] = useState(null);
  const [problems, setProblems] = useState({});
  const [reading, setReading] = useState({ filled: [] });
  // What a saved policy already says is never replaced by what is read from a file.
  const byHand = useRef(new Set(policy ? FIELDS.filter((name) => policy[name]) : []));
  const latest = useRef(null);
  const [state, setState] = useState('');
  const [moneyAtStart] = useState(() => MONEY_FIELDS.some((name) => policy?.money?.[name]));

  const categories = byCategory(productsNow(saved));
  const category = categoryOf(values.product, categories);
  const unknown = values.product && !categories.some(([, names]) => names.includes(values.product));

  const change = (name, value) => {
    setValues((now) => {
      const next = withChange(now, name, value);
      return name === 'mobile' && !policy ? withKnownCustomer(next, policies, accounts) : next;
    });
    setReading((now) => ({ ...now, filled: now.filled.filter((item) => item !== name) }));
    setProblems((now) => ({ ...now, [name]: undefined, ...(['starts', 'period'].includes(name) && { expires: undefined }) }));
    setState('');
  };
  const input = (name, label, more = {}) => (
    <Input label={label} problem={problems[name]} name={name} value={values[name]} onChange={(value) => change(name, value)} data-filled={reading.filled.includes(name) || undefined} {...more} />
  );

  /** Fills the boxes from a PDF. Only the file that was chosen last counts. */
  const fillFrom = async (chosen) => {
    const turn = {};
    latest.current = turn;
    setReading((now) => ({ reading: Boolean(chosen), filled: now.filled }));
    const { details, problem } = chosen ? await readPolicy(chosen) : {};
    if (latest.current !== turn) return;
    const fill = (now) => withDetails(now, { details, products: productsNow(saved), filled: reading.filled, byHand: byHand.current });
    const { filled } = fill(values);
    setValues((now) => (policy ? fill(now).values : withKnownCustomer(fill(now).values, policies, accounts)));
    setReading({ problem, filled });
    setProblems((now) => ({ ...now, ...Object.fromEntries(filled.map((item) => [item, undefined])) }));
  };

  const choose = async (event) => {
    const [chosen] = event.target.files;
    const read = chosen ? await readFile(chosen) : null;
    const usable = read?.problem ? null : read;
    setFile(usable);
    setProblems((now) => ({ ...now, file: read?.problem }));
    setState('');
    await fillFrom(usable);
  };

  const save = async (status) => {
    const found = findProblems(values, status, Boolean(file || policy?.file));
    if (problems.file) found.file = problems.file;
    setProblems(found);
    const [first] = Object.keys(found);
    if (first) {
      if (MONEY_FIELDS.includes(first)) moneyRef.current.open = true;
      formRef.current.elements[first]?.focus();
      return;
    }
    setState('saving');
    const tidy = Object.fromEntries(FIELDS.map((key) => [key, values[key].trim()]));
    tidy.email = tidy.email.toLowerCase();
    tidy.about = tidyAbout(tidy.about, category);
    const money = Object.fromEntries(MONEY_FIELDS.map((key) => [key, AMOUNTS.includes(key) ? amountOf(values[key]) ?? '' : values[key].trim()]));
    const numbers = { mobile: tidy.mobile && cleanMobile(tidy.mobile), agentMobile: tidy.agentMobile && cleanMobile(tidy.agentMobile) };
    try {
      const id = await store.savePolicy(policy, { ...tidy, ...numbers, viewers: viewersOf(numbers), status, reason: status === 'rejected' ? tidy.reason : '' }, file, money);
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

  const filePart = (
    <>
      <label className="field"><span>{policy?.file ? 'Replace the file' : 'Policy file, PDF or photo up to 4 MB'}</span><input type="file" name="file" accept={FILE_TYPES.join(',')} onChange={choose} aria-invalid={Boolean(problems.file)} />{problems.file && <p className="problem">{problems.file}</p>}</label>
      <p className="muted record-tip" role="status">{readingText(reading) || (!policy && 'Start with the PDF. We read it and fill in the form for you.')}</p>
    </>
  );

  const status = policy?.status ?? 'active';
  const hello = policy?.holder ? `Hello ${policy.holder}` : 'Hello';
  const product = policy && productOf(policy).toLowerCase();
  const { pending, left } = moneyOf({ premium: values.premium, money: values });
  const reminder = policy && `${hello}, your ${product}${policy.about ? ` for ${policy.about}` : ''} ${isExpired(policy) ? 'expired' : 'expires'} on ${formatDay(policy.expires)}. Shall we send you the renewal quotes? Policy Perfect Insurance`;
  const greeting = policy && `${hello}, this is Policy Perfect Insurance about your ${product}.`;
  const message = { saving: 'Saving', saved: 'Saved', failed: "Couldn't save. Check your internet and try again.", 'no-file': "Couldn't open the file. Try once more." }[state];

  return (
    <form className="record" ref={formRef} noValidate onChange={(event) => byHand.current.add(event.target.name)} onSubmit={(event) => { event.preventDefault(); save(status === 'waiting' ? 'active' : status); }}>
      <h2>{policy ? titleOf(policy) : 'Add a policy'}</h2>
      {!policy && <p className="muted">Fill in what you have now. You can add the rest later.</p>}
      {policy && <p className="muted">{[policy.product, policy.about, expiryText(policy)].filter(Boolean).join(', ')}{policy.requestedBy && `. Sent by ${withoutCountryCode(policy.requestedBy)} from the website`}</p>}
      {policy && (
        <div className="row">
          {policy.mobile && <a className="button button-plain" href={`tel:+91${policy.mobile}`}><Phone size={18} aria-hidden="true" />{policy.mobile}</a>}
          {policy.mobile && <a className="button button-plain" href={`https://wa.me/91${policy.mobile}?text=${encodeURIComponent(status === 'active' && (isDue(policy) || isExpired(policy)) ? reminder : greeting)}`} target="_blank" rel="noreferrer"><MessageCircle size={18} aria-hidden="true" />{status === 'active' && (isDue(policy) || isExpired(policy)) ? 'Send renewal reminder' : 'WhatsApp'}</a>}
          {policy.file && <button type="button" className="button button-plain" onClick={open}><Download size={18} aria-hidden="true" />Open the file</button>}
        </div>
      )}

      {!policy && filePart}
      <h3>Customer</h3>
      <div className="record-grid">
        {input('mobile', 'Mobile number', { type: 'tel', maxLength: 16 })}
        {input('holder', 'Name on the policy', { maxLength: 80 })}
        {input('email', 'Email', { type: 'email', maxLength: 120 })}
        {input('agentMobile', 'Agent mobile (they can see it too)', { type: 'tel', maxLength: 16 })}
      </div>
      <p className="muted record-tip">Add the mobile number and your customer can see this policy on the website. Renewal reminders go to the email.</p>
      <h3>Policy</h3>
      <div className="record-grid">
        {input('product', 'Insurance', { groups: unknown ? [...categories, ['Saved as', [values.product]]] : categories })}
        {input('insurer', 'Insurance company', { maxLength: 80, suggestions: insurerNames(saved), placeholder: 'Type a few letters' })}
        {input('about', values.product ? aboutLabel(category) : 'Vehicle number or who is covered', { maxLength: 120 })}
        {input('number', 'Policy number', { maxLength: 60 })}
        {input('premium', 'Premium', { maxLength: 40 })}
      </div>
      <h3>Dates</h3>
      <div className="record-grid record-dates">
        {input('starts', 'Starts on', { type: 'date' })}
        {input('period', 'Period', { options: PERIODS })}
        {input('expires', 'Expires on', { type: 'date' })}
      </div>
      <p className="muted record-tip">Pick the start date and we work out the end date. You can change it. Reminders need an end date.</p>
      <h3>{policy ? 'File and note' : 'Note'}</h3>
      {policy && filePart}
      {input('note', 'Note for the customer', { long: true, maxLength: 500 })}

      <details className="money" ref={moneyRef} open={moneyAtStart}>
        <summary>Payment and cashback <span>only you can see this</span></summary>
        <div className="record-grid">
          {input('received', 'Received from customer', { inputMode: 'decimal', maxLength: 16, placeholder: '₹' })}
          {input('paidBy', 'Paid by', { options: [['', 'Not set'], ...PAID_BY] })}
          {input('commission', 'Your commission', { inputMode: 'decimal', maxLength: 16, placeholder: '₹' })}
          {input('cashback', 'Cashback given', { inputMode: 'decimal', maxLength: 16, placeholder: '₹' })}
        </div>
        {(pending !== null || left !== null) && !Number.isNaN(pending ?? 0) && !Number.isNaN(left ?? 0) && (
          <dl className="money-sum">
            {pending !== null && <div><dt>Still to collect</dt><dd className={pending > 0 ? 'problem' : 'good'}>{rupees(pending)}</dd></div>}
            {left !== null && <div><dt>Left after cashback</dt><dd>{rupees(left)}</dd></div>}
          </dl>
        )}
        {input('privateNote', 'Private note', { long: true, maxLength: 1000 })}
      </details>
      {status !== 'active' && input('reason', 'If you don\'t approve it, tell them why', { long: true, maxLength: 300 })}

      <div className="save-bar">
        <button type="submit" className="button" disabled={state === 'saving'}>{status === 'waiting' ? 'Approve' : policy ? 'Save' : 'Add policy'}</button>
        {status === 'waiting' && <button type="button" className="button button-plain" onClick={() => save('rejected')} disabled={state === 'saving'}>Don't approve</button>}
        {status === 'rejected' && <button type="button" className="button button-plain" onClick={() => save('active')} disabled={state === 'saving'}>Approve</button>}
        <p role="status" className={['failed', 'no-file'].includes(state) ? 'problem' : 'good'}>{message}</p>
      </div>
    </form>
  );
};

export default PolicyForm;
