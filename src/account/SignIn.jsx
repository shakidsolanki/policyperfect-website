import { useId, useState } from 'react';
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
})[code] ?? text.sendError;
/** Refusals that ask for another email. The others leave the box for the code open. */
const EMAIL_REFUSED = ['email', 'office-email'];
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
  const run = async (action) => {
    setBusy(true);
    setProblems({});
    try {
      await action();
    } catch (error) {
      console.error('Sign-in failed:', error.code ?? error);
      setProblems({ [FIELD_OF[error.code] ?? 'form']: messageFor(error.code) });
    }
    setBusy(false);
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
      <button className="button" type="submit" disabled={busy}>{busy ? pages.forms.sending : text.detailsButton}</button>
      <Consent />
    </form>
  );
};

/** Signs in, or makes an account for someone who has none: first the email, then the code sent to it. */
const SignIn = () => {
  const [isNew, setIsNew] = useState(false);
  const [step, setStep] = useState('start');
  const [values, setValues] = useState({ name: '', mobile: '', email: '', code: '' });
  const [sending, setSending] = useState(false);
  const { busy, problems, setProblems, run } = useAction();
  const change = (event) => setValues({ ...values, [event.target.name]: event.target.value });
  const email = values.email.trim();

  const send = () => {
    const found = { ...(isNew && personProblems(values)), ...(!EMAIL.test(email) && { email: text.emailError }) };
    if (Object.keys(found).length) return setProblems(found);
    // The box for the code opens at once. The email is sent meanwhile.
    setValues({ ...values, code: '' });
    setStep('code');
    setSending(true);
    return run(async () => {
      try {
        const { sendCode } = await import('./accountStore');
        await sendCode(email);
      } catch (error) {
        if (EMAIL_REFUSED.includes(error.code)) setStep('start');
        throw error;
      } finally {
        setSending(false);
      }
    });
  };
  const check = (code = values.code) => {
    if (code.length !== 6) return setProblems({ code: text.codeError });
    return run(async () => {
      const { checkCode } = await import('./accountStore');
      await checkCode(email, code, isNew ? { name: values.name, mobile: values.mobile } : undefined);
    });
  };
  /** The sixth digit sends the code by itself. */
  const typeCode = (event) => {
    const code = event.target.value.replace(/\D/g, '');
    setValues({ ...values, code });
    if (code.length === 6 && code !== values.code && !busy) check(code);
  };
  const show = (next) => { next(); setProblems({}); };

  if (step === 'code') {
    return (
      <form className="form" noValidate onSubmit={submit(() => check())}>
        <h2>{isNew ? text.create : text.signIn}</h2>
        <p className="form-note" role="status">{fill(sending ? text.sendingCode : text.codeSent, { yourEmail: email })}</p>
        <Field key="code" name="code" label={text.code} className="code-input" inputMode="numeric" autoComplete="one-time-code" maxLength={6} autoFocus value={values.code} onChange={typeCode} problem={problems.code} />
        <FormProblem>{problems.form}</FormProblem>
        <button className="button" type="submit" disabled={busy}>{busy ? pages.forms.sending : text.checkCode}</button>
        <p className="form-links">
          <button type="button" onClick={() => show(() => setStep('start'))} disabled={busy}>{text.changeEmail}</button>
          <button type="button" onClick={send} disabled={busy}>{text.sendAgain}</button>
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
      <button className="button" type="submit" disabled={busy}>{busy ? pages.forms.sending : text.sendCode}</button>
      {isNew && <Consent />}
      <p className="form-switch"><button className="button button-plain" type="button" onClick={() => show(() => setIsNew(!isNew))} disabled={busy}>{isNew ? text.haveAccount : text.needAccount}</button></p>
    </form>
  );
};

export default SignIn;
