import { useEffect, useId, useRef, useState } from 'react';
import { preconnect } from 'react-dom';
import { ACCOUNT_API } from '../lib/accountLinks';
import { accountRequest } from './apiRequest';
import { Consent } from '../components/LeadParts';
import { Rich } from '../components/Rich';
import { pages } from '../data/pages';
import { fill } from '../lib/fill';
import { isValidMobile } from '../lib/mobile';

const text = pages.account;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const LINK = /https?:|www\.|[<>]/i;

/** Looked up when needed, because the texts can be replaced from the admin panel. */
const messageFor = (code) => ({
  email: text.emailError, name: pages.forms.nameError, mobile: pages.forms.mobileError,
  'wrong-code': text.codeError, 'old-code': text.codeOld, 'too-many-tries': text.codeOld,
  'too-soon': text.tooSoon, 'too-many': text.tooMany, 'office-email': text.officeEmail,
  network: 'Could not connect to the sign-in service. Check your connection and try again.',
  'service-unavailable': 'We could not confirm your request. Please try again in a minute.',
  'session-failed': 'Your code was accepted but sign-in did not finish. Check your connection and request a new code.',
})[code] ?? text.sendError;
const FIELD_OF = { email: 'email', name: 'name', mobile: 'mobile', 'wrong-code': 'code', 'old-code': 'code', 'too-many-tries': 'code' };

const Field = ({ name, label, note, problem, ...rest }) => {
  const id = useId();
  const described = [note && `${id}-note`, problem && `${id}-problem`].filter(Boolean).join(' ');
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input id={id} name={name} aria-invalid={Boolean(problem)} aria-describedby={described || undefined} {...rest} />
      {note && <p className="small" id={`${id}-note`}>{note}</p>}
      {problem && <p className="field-error" id={`${id}-problem`} role="alert">{problem}</p>}
    </div>
  );
};

/** Runs what a form does, and turns a refusal of the server into a message at the right box. */
const useAction = () => {
  const [busy, setBusy] = useState(false);
  const [problems, setProblems] = useState({});
  const pending = useRef(false);
  const run = async (action) => {
    if (pending.current) return;
    pending.current = true;
    setBusy(true);
    setProblems({});
    try {
      await action();
    } catch (error) {
      setProblems({ [FIELD_OF[error.code] ?? 'form']: messageFor(error.code), reason: error.code });
    } finally {
      pending.current = false;
      setBusy(false);
    }
  };
  return { busy, problems, setProblems, run };
};

const personProblems = ({ name, mobile }) => ({
  ...((name.trim().length < 2 || LINK.test(name)) && { name: pages.forms.nameError }),
  ...(!isValidMobile(mobile) && { mobile: pages.forms.mobileError }),
});

const PersonFields = ({ values, change, problems }) => (
  <>
    <Field name="name" label={pages.forms.name} autoComplete="name" maxLength={80} value={values.name} onChange={change} problem={problems.name} />
    <Field name="mobile" label={pages.forms.mobile} note={text.mobileNote} type="tel" inputMode="tel" autoComplete="tel" maxLength={16} value={values.mobile} onChange={change} problem={problems.mobile} />
  </>
);

const submit = (action) => (event) => { event.preventDefault(); action(); };
const FormProblem = ({ children }) => children && <p className="field-error" role="alert"><Rich>{children}</Rich></p>;

/** Someone signed in with an email that has no account yet. */
export const Details = ({ onSaved }) => {
  const [values, setValues] = useState({ name: '', mobile: '' });
  const { busy, problems, setProblems, run } = useAction();
  const change = (event) => setValues({ ...values, [event.target.name]: event.target.value });
  const save = () => {
    const found = personProblems(values);
    if (Object.keys(found).length) return setProblems(found);
    return run(async () => {
      const { saveDetails } = await import('./accountStore');
      onSaved(await saveDetails(values));
    });
  };
  return (
    <form className="form" noValidate onSubmit={submit(save)}>
      <h2>{text.detailsTitle}</h2>
      <p className="form-note">{text.detailsNote}</p>
      <PersonFields values={values} change={change} problems={problems} />
      <FormProblem>{problems.form}</FormProblem>
      <button className="button" type="submit" disabled={busy} aria-live="polite">{busy ? 'Saving your details…' : text.detailsButton}</button>
    </form>
  );
};

/** Makes an account or signs in: first the email, then the code sent to it. */
const SignIn = () => {
  // Open a connection while the customer types. This sends no email or request body.
  preconnect(new URL(ACCOUNT_API).origin, { crossOrigin: 'anonymous' });
  const [isNew, setIsNew] = useState(false);
  const [step, setStep] = useState('start');
  const [wait, setWait] = useState(0);
  const [retryAt, setRetryAt] = useState(0);
  const [values, setValues] = useState({ name: '', mobile: '', email: '', code: '' });
  const { busy, problems, setProblems, run } = useAction();
  const change = (event) => {
    setProblems({});
    setValues({ ...values, [event.target.name]: event.target.value });
  };
  const email = values.email.trim();
  const canRecover = ['too-soon', 'too-many', 'network', 'service-unavailable'].includes(problems.reason);
  useEffect(() => {
    if (!wait) return;
    const timer = setTimeout(() => setWait(Math.max(0, Math.ceil((retryAt - Date.now()) / 1000))), 1000);
    return () => clearTimeout(timer);
  }, [retryAt, wait]);

  const send = () => {
    if (busy) return;
    const found = { ...(isNew && personProblems(values)), ...(!EMAIL.test(email) && { email: text.emailError }) };
    if (Object.keys(found).length) return setProblems(found);
    return run(async () => {
      // Sending needs only the email API. Firebase can keep loading independently.
      await accountRequest(ACCOUNT_API, 'send', { email });
      setValues({ ...values, code: '' });
      setRetryAt(Date.now() + 45000);
      setWait(45);
      setStep('code');
    });
  };
  const check = () => {
    if (values.code.length !== 6) return setProblems({ code: text.codeError });
    return run(async () => {
      // Warm only the display code. No policy query runs before access is confirmed.
      import('./Papers').catch(() => {});
      const { checkCode } = await import('./accountStore');
      await checkCode(email, values.code, isNew ? { name: values.name, mobile: values.mobile } : undefined);
    });
  };
  const show = (next) => { next(); setProblems({}); };

  if (step !== 'start') {
    return (
      <form className="form" noValidate onSubmit={submit(check)}>
        <h2>{isNew ? text.create : text.signIn}</h2>
        <p className="form-note" role="status">{step === 'recover'
          ? `Enter the most recent code you received at ${email}.`
          : fill(text.codeSent, { yourEmail: email })}</p>
        <Field key="code" name="code" label={text.code} className="code-input" inputMode="numeric" autoComplete="one-time-code" maxLength={6} autoFocus value={values.code} onChange={(event) => setValues({ ...values, code: event.target.value.replace(/\D/g, '') })} problem={problems.code} />
        <FormProblem>{problems.form}</FormProblem>
        <button className="button" type="submit" disabled={busy} aria-live="polite">{busy ? 'Checking your code…' : text.checkCode}</button>
        <p className="form-links">
          <button type="button" onClick={() => show(() => setStep('start'))} disabled={busy}>{text.changeEmail}</button>
          <button type="button" onClick={send} disabled={busy || wait > 0}>{text.sendAgain}{wait > 0 && ` (${wait}s)`}</button>
        </p>
      </form>
    );
  }
  return (
    <form className="form" noValidate onSubmit={submit(send)}>
      <h2>{isNew ? text.create : text.signIn}</h2>
      <p className="form-note">{isNew ? text.createNote : text.signInNote}</p>
      {isNew && <PersonFields values={values} change={change} problems={problems} />}
      <Field name="email" label={text.email} type="email" inputMode="email" autoComplete="email" maxLength={120} value={values.email} onChange={change} problem={problems.email} />
      <FormProblem>{problems.form}</FormProblem>
      {canRecover && <p className="form-links">
        <button type="button" disabled={busy} onClick={() => show(() => {
          setValues({ ...values, code: '' });
          setStep('recover');
        })}>I already have a code</button>
      </p>}
      <button className="button" type="submit" disabled={busy} aria-live="polite">{busy ? 'Sending your code…' : text.sendCode}</button>
      <p className="form-links"><button type="button" onClick={() => show(() => setIsNew(!isNew))} disabled={busy}>{isNew ? text.haveAccount : text.needAccount}</button></p>
      <Consent />
    </form>
  );
};

export default SignIn;
