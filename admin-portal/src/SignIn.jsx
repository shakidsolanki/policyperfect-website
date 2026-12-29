import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { store } from './lib/store';

const messageFor = (code) => {
  if (code === 'auth/too-many-requests') return 'Too many attempts. Wait a few minutes and try again.';
  if (code === 'auth/network-request-failed') return 'No internet connection.';
  if (code === 'auth/operation-not-allowed') return 'Email sign-in is not turned on in Firebase.';
  return 'The email or password is not correct.';
};

const SignIn = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [visible, setVisible] = useState(false);
  const [message, setMessage] = useState({});
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setMessage({});
    try {
      await store.signIn(email.trim(), password);
    } catch (error) {
      setMessage({ text: messageFor(error.code), bad: true });
      setBusy(false);
    }
  };

  const reset = async () => {
    if (!email.trim()) {
      setMessage({ text: 'Write your email first, then choose forgot password.', bad: true });
      return;
    }
    try {
      await store.resetPassword(email.trim());
    } catch (error) {
      console.error('Password reset failed:', error);
    }
    setMessage({ text: 'If this email has an account, a link to set a new password is on its way.' });
  };

  return (
    <div className="sign-in">
      <div className="sign-in-side">
        <img src="/hero.webp" alt="" width="1060" height="939" />
        <p>Enquiries, customers and every word on your website, in one place.</p>
      </div>
      <form onSubmit={submit}>
        <img src="/logo.png" alt="Policy Perfect Insurance" width="196" />
        <h1>Sign in to your office</h1>
        <label className="field"><span>Email</span><input type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} /></label>
        <div className="field">
          <label htmlFor="password">Password</label>
          <div className="password">
            <input id="password" type={visible ? 'text' : 'password'} autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} />
            <button type="button" aria-label={visible ? 'Hide password' : 'Show password'} aria-pressed={visible} onClick={() => setVisible(!visible)}>{visible ? <EyeOff size={20} /> : <Eye size={20} />}</button>
          </div>
        </div>
        {message.text && <p role="alert" className={message.bad ? 'problem' : 'good'}>{message.text}</p>}
        <button type="submit" className="button" disabled={busy}>{busy ? 'Signing in' : 'Sign in'}</button>
        <button type="button" className="link" onClick={reset}>Forgot password</button>
      </form>
    </div>
  );
};

export default SignIn;
