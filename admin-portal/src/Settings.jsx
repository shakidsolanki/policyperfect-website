import { useEffect, useState } from 'react';
import Input from './Input';
import { store } from './lib/store';

const EMAIL = /^[^\s@<>,;:"()[\]\\]+@[a-z0-9-]+(\.[a-z0-9-]+)+$/i;
const MOST = 5;

const readEmails = (text) => [...new Set(text.split(/[\s,;]+/).filter(Boolean).map((email) => email.toLowerCase()))];
const problemWith = (on, emails) => {
  if (on && !emails.length) return 'Enter an email address.';
  if (emails.length > MOST) return `You can add up to ${MOST} emails.`;
  const wrong = emails.find((email) => !EMAIL.test(email));
  return wrong && `This one doesn't look right: ${wrong}`;
};

const Settings = () => {
  const [on, setOn] = useState(true);
  const [emails, setEmails] = useState('');
  const [problem, setProblem] = useState('');
  const [message, setMessage] = useState({ text: 'Loading' });

  useEffect(() => {
    store.getAlerts()
      .then((alerts) => { setOn(alerts.on); setEmails(alerts.emails.join(', ')); setMessage({ text: '' }); })
      .catch((error) => { console.error('The settings could not be loaded:', error); setMessage({ text: "Couldn't load your settings. Check your internet and reload.", bad: true }); });
  }, []);

  const save = async () => {
    const list = readEmails(emails);
    const found = problemWith(on, list);
    setProblem(found);
    if (found) return false;
    setMessage({ text: 'Saving', busy: true });
    try {
      await store.saveAlerts({ on, emails: list });
      setMessage({ text: 'Saved' });
      return true;
    } catch (error) {
      console.error('The settings were not saved:', error);
      setMessage({ text: "Couldn't save. Check your internet and try again.", bad: true });
      return false;
    }
  };

  const test = async () => {
    if (!await save()) return;
    setMessage({ text: 'Sending', busy: true });
    try {
      const sentTo = await store.testAlerts();
      setMessage({ text: `Sent to ${sentTo.join(' and ')}. If you don't see it, check spam.` });
    } catch (error) {
      console.error('The test was not sent:', error);
      setMessage({ text: error.code === 'too-many' ? 'Too many tests today. Try again tomorrow.' : "Couldn't send it. Try again in a minute.", bad: true });
    }
  };

  return (
    <>
      <header className="page-top"><h1>Settings</h1></header>
      <form className="card settings" noValidate onSubmit={(event) => { event.preventDefault(); save(); }}>
        <h2>Email for new enquiries</h2>
        <p className="muted">When someone fills a form on the website, we email you their name and number, so you can call them right away.</p>
        <label className="check"><input type="checkbox" checked={on} onChange={(event) => { setOn(event.target.checked); setProblem(''); setMessage({ text: '' }); }} />Email me every new enquiry and support request</label>
        {on && <Input label="Send to" type="text" inputMode="email" name="emails" maxLength={400} problem={problem} value={emails} placeholder="name@example.com" onChange={(value) => { setEmails(value); setProblem(''); setMessage({ text: '' }); }} />}
        {on && <p className="muted record-tip">Want it on more than one email? Put a comma between them.</p>}
        <div className="row">
          <button type="submit" className="button" disabled={message.busy}>Save</button>
          {on && <button type="button" className="button button-plain" onClick={test} disabled={message.busy}>Send a test email</button>}
        </div>
        <p role="status" className={message.bad ? 'settings-message problem' : 'settings-message good'}>{message.text}</p>
      </form>
    </>
  );
};

export default Settings;
