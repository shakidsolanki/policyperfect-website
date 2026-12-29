import { useId, useRef, useState } from 'react';
import { Consent } from '../components/LeadParts';
import { pages } from '../data/pages';
import { fill } from '../lib/fill';
import { cleanMobile, isValidMobile } from '../lib/mobile';

const text = pages.account;

const messageFor = ({ code }) => {
  if (code === 'auth/invalid-verification-code') return text.codeError;
  if (code === 'auth/code-expired') return text.codeOld;
  if (code === 'auth/too-many-requests') return text.tooMany;
  return text.sendError;
};

/** Mobile number first, then the code from the SMS. */
const SignIn = () => {
  const id = useId();
  const robotRef = useRef(null);
  const checkRef = useRef(null);
  const [mobile, setMobile] = useState('');
  const [code, setCode] = useState('');
  const [step, setStep] = useState('mobile');
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');

  const run = async (action) => {
    setBusy(true);
    setProblem('');
    try {
      await action();
    } catch (error) {
      console.error('Sign-in failed:', error.code ?? error);
      setProblem(messageFor(error));
    } finally {
      setBusy(false);
    }
  };

  const send = () => {
    if (!isValidMobile(mobile)) {
      setProblem(pages.forms.mobileError);
      return;
    }
    run(async () => {
      const { sendCode } = await import('./accountStore');
      checkRef.current = await sendCode(mobile, robotRef.current);
      setCode('');
      setStep('code');
    });
  };

  const check = () => {
    if (code.length !== 6) {
      setProblem(text.codeError);
      return;
    }
    run(() => checkRef.current(code));
  };

  const back = () => {
    setStep('mobile');
    setProblem('');
  };

  const waitsForCode = step === 'code';
  return (
    <form className="form" noValidate onSubmit={(event) => { event.preventDefault(); if (waitsForCode) check(); else send(); }}>
      <h2>{text.signIn}</h2>
      <p className="form-note" role="status">{waitsForCode ? fill(text.codeSent, { mobile: cleanMobile(mobile) }) : text.signInNote}</p>
      <div className="field">
        <label htmlFor={id}>{waitsForCode ? text.code : pages.forms.mobile}</label>
        {waitsForCode
          ? <input key="code" id={id} className="code-input" inputMode="numeric" autoComplete="one-time-code" maxLength={6} autoFocus value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, ''))} aria-invalid={Boolean(problem)} aria-describedby={problem && `${id}-problem`} />
          : <input key="mobile" id={id} type="tel" inputMode="tel" autoComplete="tel" maxLength={16} value={mobile} onChange={(event) => setMobile(event.target.value)} aria-invalid={Boolean(problem)} aria-describedby={problem && `${id}-problem`} />}
        {problem && <p className="field-error" id={`${id}-problem`} role="alert">{problem}</p>}
      </div>
      <button className="button" type="submit" disabled={busy}>{busy ? pages.forms.sending : waitsForCode ? text.checkCode : text.sendCode}</button>
      {waitsForCode && (
        <p className="form-links">
          <button type="button" onClick={back} disabled={busy}>{text.changeNumber}</button>
          <button type="button" onClick={send} disabled={busy}>{text.sendAgain}</button>
        </p>
      )}
      {!waitsForCode && <Consent />}
      <div ref={robotRef} />
    </form>
  );
};

export default SignIn;
