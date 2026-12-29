import { useId, useRef, useState } from 'react';
import { pages } from '../data/pages';
import { shownProducts } from '../data/products';
import { cleanMobile, isValidMobile } from '../lib/mobile';
import { FILE_TYPES, isDay, readFile } from '../lib/policies';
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
const AddPolicy = ({ mobile, policies, onSent, onCancel }) => {
  const formRef = useRef(null);
  const [values, setValues] = useState({ holder: '', mobile, product: '', insurer: '', number: '', about: '', starts: '', expires: '' });
  const [file, setFile] = useState(null);
  const [problems, setProblems] = useState({});
  const [state, setState] = useState('');

  const change = (event) => setValues({ ...values, [event.target.name]: event.target.value });
  const input = (name, more = {}) => (shared) => <input {...shared} {...more} name={name} value={values[name]} onChange={change} />;

  const choose = async (event) => {
    const [chosen] = event.target.files;
    const read = chosen ? await readFile(chosen) : null;
    setFile(read?.problem ? null : read);
    setProblems((now) => ({ ...now, file: read?.problem }));
  };

  const findProblems = () => {
    const found = {};
    if (values.holder.trim().length < 2 || LINK.test(values.holder)) found.holder = pages.forms.nameError;
    if (!isValidMobile(values.mobile)) found.mobile = pages.forms.mobileError;
    if (!values.product) found.product = 'Choose one.';
    if (!isDay(values.expires)) found.expires = 'Choose the date printed on the policy.';
    else if (values.starts && values.starts > values.expires) found.expires = 'This is before the start date.';
    if (!file) found.file = problems.file ?? 'Choose the PDF or a clear photo of the policy.';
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
      const tidy = Object.fromEntries(Object.entries(values).map(([key, value]) => [key, value.trim()]));
      await requestPolicy(mobile, { ...tidy, mobile: cleanMobile(values.mobile) }, file, policies);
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
      <div className="field-grid">
        <Field label="Name on the policy" problem={problems.holder}>{input('holder', { autoComplete: 'name', maxLength: 80 })}</Field>
        <Field label="Mobile number of the policy holder" problem={problems.mobile}>{input('mobile', { type: 'tel', inputMode: 'tel', maxLength: 16 })}</Field>
        <Field label="Insurance" problem={problems.product}>
          {(shared) => <select {...shared} name="product" value={values.product} onChange={change}><option value="">Choose one</option>{shownProducts().map(({ slug, name }) => <option key={slug}>{name}</option>)}<option>Other insurance</option></select>}
        </Field>
        <Field label="Insurance company" optional>{input('insurer', { maxLength: 80 })}</Field>
        <Field label="Policy number" optional>{input('number', { maxLength: 60 })}</Field>
        <Field label="Vehicle number or who is covered" optional>{input('about', { maxLength: 120 })}</Field>
        <Field label="Starts on" optional>{input('starts', { type: 'date', min: '2000-01-01', max: '2099-12-31' })}</Field>
        <Field label="Expires on" problem={problems.expires}>{input('expires', { type: 'date', min: '2000-01-01', max: '2099-12-31' })}</Field>
      </div>
      <Field label="Policy file, PDF or photo up to 4 MB" problem={problems.file}>{(shared) => <input {...shared} type="file" name="file" accept={FILE_TYPES.join(',')} onChange={choose} />}</Field>
      {state === 'failed' && <p className="form-failed" role="alert">{pages.forms.failedText}</p>}
      <div className="form-actions">
        <button className="button" type="submit" disabled={state === 'sending'}>{state === 'sending' ? pages.forms.sending : text.addButton}</button>
        <button className="button button-plain" type="button" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
};

export default AddPolicy;
