import { useRef, useState } from 'react';
import { MessageCircle, Phone, Trash2 } from 'lucide-react';
import { cleanMobile, isValidMobile } from '../../src/lib/mobile.js';
import { CLAIM_STAGES, formatDay, isDay, nextFirst, productOf, stageOf, today, usualNext, viewersOf } from '../../src/lib/policies.js';
import Ask from './Ask';
import Input from './Input';
import { store } from './lib/store';

const FIELDS = ['holder', 'mobile', 'agentMobile', 'title', 'insurer', 'claimNumber', 'policyNumber'];
const nextStage = (steps) => usualNext(steps.at(-1)?.stage);

const findProblems = (values) => {
  const found = {};
  if (values.holder.trim().length < 2) found.holder = "Enter the customer's name.";
  if (!isValidMobile(values.mobile)) found.mobile = 'Enter a 10-digit mobile number.';
  if (values.agentMobile && !isValidMobile(values.agentMobile)) found.agentMobile = 'Enter a 10-digit mobile number, or leave it empty.';
  if (values.title.trim().length < 2) found.title = 'Enter what the claim is for.';
  return found;
};

const ClaimForm = ({ claim, policies, onSaved }) => {
  const formRef = useRef(null);
  const [values, setValues] = useState(() => Object.fromEntries(FIELDS.map((name) => [name, claim?.[name] ?? ''])));
  const [steps, setSteps] = useState(() => claim?.steps ?? [{ stage: CLAIM_STAGES[0], date: today(), note: '' }]);
  const [step, setStep] = useState({ stage: nextStage(claim?.steps ?? []), date: today(), note: '' });
  const [problems, setProblems] = useState({});
  const [state, setState] = useState('');
  const [asking, setAsking] = useState(null);

  const input = (name, label, more = {}) => <Input label={label} problem={problems[name]} name={name} value={values[name]} onChange={(value) => { setValues({ ...values, [name]: value }); setState(''); }} {...more} />;
  const active = policies.filter(({ status }) => status === 'active').sort((a, b) => a.holder.localeCompare(b.holder) || nextFirst(a, b));
  const nameOf = ({ holder, product, about, mobile }) => [holder, product, about, mobile].filter(Boolean).join(', ');

  const fillFrom = (id) => {
    const policy = active.find((item) => item.id === id);
    if (policy) setValues({ ...values, holder: policy.holder, mobile: policy.mobile, agentMobile: policy.agentMobile, insurer: policy.insurer, policyNumber: policy.number, title: [productOf(policy).replace(/ (insurance|policy)$/i, ''), 'claim', policy.about && `for ${policy.about}`].filter(Boolean).join(' ') });
  };

  const save = async (nextSteps) => {
    const found = findProblems(values);
    setProblems(found);
    const [first] = Object.keys(found);
    if (first) {
      formRef.current.elements[first].focus();
      return;
    }
    setState('saving');
    const tidy = Object.fromEntries(Object.entries(values).map(([key, value]) => [key, value.trim()]));
    const numbers = { mobile: cleanMobile(tidy.mobile), agentMobile: tidy.agentMobile && cleanMobile(tidy.agentMobile) };
    try {
      const id = await store.saveClaim(claim, { ...tidy, ...numbers, viewers: viewersOf(numbers), steps: nextSteps });
      setSteps(nextSteps);
      setStep({ stage: nextStage(nextSteps), date: today(), note: '' });
      setState('saved');
      onSaved(id);
    } catch (error) {
      console.error('Claim was not saved:', error);
      setState('failed');
    }
  };

  const update = claim && `Hello ${claim.holder}, news about your claim (${claim.title}): ${stageOf(claim)}.${steps.at(-1)?.note ? ` ${steps.at(-1).note}` : ''} Policy Perfect Insurance`;
  const message = { saving: 'Saving', saved: 'Saved', failed: "Couldn't save. Check your internet and try again." }[state];

  return (
    <form className="record" ref={formRef} noValidate onSubmit={(event) => { event.preventDefault(); save(steps); }}>
      <h2>{claim ? claim.title : 'Add a claim'}</h2>
      {claim && (
        <>
          <p className="muted">{claim.holder}</p>
          <div className="row">
            <a className="button" href={`tel:+91${claim.mobile}`}><Phone size={18} aria-hidden="true" />{claim.mobile}</a>
            <a className="button button-plain" href={`https://wa.me/91${claim.mobile}?text=${encodeURIComponent(update)}`} target="_blank" rel="noreferrer"><MessageCircle size={18} aria-hidden="true" />Send update on WhatsApp</a>
          </div>
          <div className="claim-steps">
            <div>
              <h3>Progress so far</h3>
              <p className="muted">Your customer sees this on the website.</p>
              <ol className="steps">
                {steps.map(({ stage, date, note }, index) => (
                  <li key={`${stage}-${date}-${index}`}>
                    <div><strong>{stage}</strong> <time>{formatDay(date)}</time>{note && <p>{note}</p>}</div>
                    {steps.length > 1 && <button type="button" aria-label={`Remove step ${stage}`} title="Remove" disabled={state === 'saving'} onClick={() => setAsking(index)}><Trash2 size={16} /></button>}
                  </li>
                ))}
              </ol>
            </div>
            <fieldset className="next-step">
              <legend>What happened next?</legend>
              <div className="record-grid">
                <Input label="Step" options={CLAIM_STAGES} value={step.stage} onChange={(stage) => setStep({ ...step, stage })} />
                <Input label="Date" type="date" value={step.date} onChange={(date) => setStep({ ...step, date })} />
              </div>
              <Input label="Note for the customer" value={step.note} maxLength={300} onChange={(note) => setStep({ ...step, note })} />
              <button type="button" className="button" disabled={!step.stage || !isDay(step.date) || state === 'saving'} onClick={() => save([...steps, { ...step, note: step.note.trim() }])}>Add step</button>
            </fieldset>
          </div>
          <h3>Claim details</h3>
        </>
      )}
      {!claim && active.length > 0 && (
        <label className="field"><span>Which policy is it for?</span><select defaultValue="" onChange={(event) => fillFrom(event.target.value)}><option value="">Choose one, or type the details below</option>{active.map((policy) => <option key={policy.id} value={policy.id}>{nameOf(policy)}</option>)}</select></label>
      )}
      <div className="record-grid">
        {input('holder', 'Customer name', { maxLength: 80 })}
        {input('mobile', 'Customer mobile', { type: 'tel', maxLength: 16 })}
        {input('title', 'What the claim is for', { maxLength: 120, placeholder: 'Car claim for GJ02AB1234' })}
        {input('insurer', 'Insurance company', { maxLength: 80 })}
        {input('claimNumber', 'Claim number', { maxLength: 60 })}
        {input('policyNumber', 'Policy number', { maxLength: 60 })}
        {input('agentMobile', 'Agent mobile (they can see it too)', { type: 'tel', maxLength: 16 })}
      </div>
      <div className="row record-end">
        <button type="submit" className={claim ? 'button button-plain' : 'button'} disabled={state === 'saving'}>{claim ? 'Save details' : 'Add claim'}</button>
        <p role="status" className={state === 'failed' ? 'problem' : 'good'}>{message}</p>
      </div>
      {asking !== null && <Ask question={`Remove the step "${steps[asking].stage}"?`} note="Your customer won't see this step any more." yes="Remove" onNo={() => setAsking(null)} onYes={() => { setAsking(null); save(steps.filter((_, at) => at !== asking)); }} />}
    </form>
  );
};

export default ClaimForm;
