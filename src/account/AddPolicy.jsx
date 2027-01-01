import { useId, useRef, useState } from 'react';
import { insurers } from '../data/insurers';
import { pages } from '../data/pages';
import { shownProducts } from '../data/products';
import { cleanMobile, isValidMobile } from '../lib/mobile';
import { FILE_TYPES, isDay, readFile } from '../lib/policies';
import { PERIODS, aboutLabel, byCategory, categoryOf, readingText, tidyAbout, withChange, withDetails } from '../lib/policyForm';
import { readPolicy } from '../lib/readPolicy';
import { requestPolicy } from './accountStore';

const text = pages.account;
const LINK = /https?:|www\.|[<>]/i;

const Field = ({ label, optional, problem, children }) => {
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id}>{label}{optional && <> <span className="optional">{pages.forms.optional}</span></>}</label>
      {children({ id, 'aria-invalid': Boolean(problem), 'aria-describedby': problem && `${id}-problem` })}
      {problem && <p className="field-error" id={`${id}-problem`}>{problem}</p>}
    </div>
  );
};

/** A customer or agent sends a policy of their own. The office checks it first. */
const AddPolicy = ({ name, mobile, policies, onSent, onCancel }) => {
  const formRef = useRef(null);
  const [values, setValues] = useState({ holder: name, mobile, product: '', insurer: '', number: '', about: '', starts: '', period: '1', expires: '' });
  const [file, setFile] = useState(null);
  const [problems, setProblems] = useState({});
  const [reading, setReading] = useState({ filled: [] });
  const byHand = useRef(new Set(['mobile']));
  const latest = useRef(null);
  const [state, setState] = useState('');

  const categories = byCategory(shownProducts());
  const category = categoryOf(values.product, categories);
  const change = (event) => {
    const { name: changed, value } = event.target;
    byHand.current.add(changed);
    setValues((now) => withChange(now, changed, value));
    setReading((now) => ({ ...now, filled: now.filled.filter((item) => item !== changed) }));
    setProblems((now) => ({ ...now, [changed]: undefined, ...(['starts', 'period'].includes(changed) && { expires: undefined }) }));
  };
  const input = (name, more = {}) => (shared) => <input {...shared} {...more} name={name} value={values[name]} onChange={change} data-filled={reading.filled.includes(name) || undefined} />;

  /** Fills the boxes from a PDF. Only the file that was chosen last counts. */
  const fillFrom = async (chosen) => {
    const turn = {};
    latest.current = turn;
    setReading((now) => ({ reading: Boolean(chosen), filled: now.filled }));
    const { details, problem } = chosen ? await readPolicy(chosen) : {};
    if (latest.current !== turn) return;
    const fill = (now) => withDetails(now, { details, products: shownProducts(), filled: reading.filled, byHand: byHand.current });
    const { filled } = fill(values);
    setValues((now) => fill(now).values);
    setReading({ problem, filled });
    setProblems((now) => ({ ...now, ...Object.fromEntries(filled.map((item) => [item, undefined])) }));
  };

  const choose = async (event) => {
    const [chosen] = event.target.files;
    const read = chosen ? await readFile(chosen) : null;
    const usable = read?.problem ? null : read;
    setFile(usable);
    setProblems((now) => ({ ...now, file: read?.problem }));
    await fillFrom(usable);
  };

  const findProblems = () => {
    const found = {};
    if (!file) found.file = problems.file ?? 'Choose the PDF or a clear photo of the policy.';
    if (values.holder.trim().length < 2 || LINK.test(values.holder)) found.holder = pages.forms.nameError;
    if (!isValidMobile(values.mobile)) found.mobile = pages.forms.mobileError;
    if (!values.product) found.product = 'Choose one.';
    if (!isDay(values.expires)) found.expires = 'Choose the date printed on the policy.';
    else if (values.starts && values.starts > values.expires) found.expires = 'This is before the start date.';
    return found;
  };

  const send = async (event) => {
    event.preventDefault();
    const found = findProblems();
    setProblems(found);
    const [first] = Object.keys(found);
    if (first) {
      formRef.current.elements[first].focus();
      return;
    }
    setState('sending');
    try {
      const tidy = Object.fromEntries(Object.entries(values).filter(([key]) => key !== 'period').map(([key, value]) => [key, value.trim()]));
      await requestPolicy(mobile, { ...tidy, about: tidyAbout(values.about, category), mobile: cleanMobile(values.mobile) }, file, policies);
      onSent();
    } catch (error) {
      console.error('Policy was not sent:', error);
      setState('failed');
    }
  };

  return (
    <form className="form add-policy" ref={formRef} onSubmit={send} noValidate>
      <h2>{text.add}</h2>
      <p className="form-note">{text.addNote}</p>
      <Field label="Policy file, PDF or photo up to 4 MB" problem={problems.file}>{(shared) => <input {...shared} type="file" name="file" accept={FILE_TYPES.join(',')} onChange={choose} />}</Field>
      <p className="field-tip" role="status">{readingText(reading) || 'Start here. The PDF from the insurer fills the boxes below by itself.'}</p>
      <div className="field-grid">
        <Field label="Name on the policy" problem={problems.holder}>{input('holder', { autoComplete: 'name', maxLength: 80 })}</Field>
        <Field label="Mobile number of the policy holder" problem={problems.mobile}>{input('mobile', { type: 'tel', inputMode: 'tel', maxLength: 16 })}</Field>
        <Field label="Insurance" problem={problems.product}>
          {(shared) => <select {...shared} name="product" value={values.product} onChange={change} data-filled={reading.filled.includes('product') || undefined}><option value="">Choose one</option>{categories.map(([label, names]) => <optgroup label={label} key={label}>{names.map((item) => <option key={item}>{item}</option>)}</optgroup>)}</select>}
        </Field>
        <Field label="Insurance company" optional>{input('insurer', { maxLength: 80, list: 'insurer-names', placeholder: 'Type a few letters' })}</Field>
        <Field label="Policy number" optional>{input('number', { maxLength: 60 })}</Field>
        <Field label={values.product ? aboutLabel(category) : 'Vehicle number or who is covered'} optional>{input('about', { maxLength: 120 })}</Field>
      </div>
      <div className="field-grid field-dates">
        <Field label="Starts on" optional>{input('starts', { type: 'date', min: '2000-01-01', max: '2099-12-31' })}</Field>
        <Field label="Policy period">{(shared) => <select {...shared} name="period" value={values.period} onChange={change}>{PERIODS.map(([years, label]) => <option key={label} value={years}>{label}</option>)}</select>}</Field>
        <Field label="Expires on" problem={problems.expires}>{input('expires', { type: 'date', min: '2000-01-01', max: '2099-12-31' })}</Field>
      </div>
      <p className="field-tip">The end date fills itself from the start date. Check it against your policy.</p>
      <datalist id="insurer-names">{[...insurers.general, ...insurers.life].map((item) => <option key={item.name} value={item.name} />)}</datalist>
      {state === 'failed' && <p className="form-failed" role="alert">{pages.forms.failedText}</p>}
      <div className="form-actions">
        <button className="button" type="submit" disabled={state === 'sending'}>{state === 'sending' ? pages.forms.sending : text.addButton}</button>
        <button className="button button-plain" type="button" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
};

export default AddPolicy;
