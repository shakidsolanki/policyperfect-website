import { useCallback, useEffect, useState } from 'react';
import { Download, FileSpreadsheet, Plus } from 'lucide-react';
import { Rich } from '../components/Rich';
import { pages } from '../data/pages';
import { saveLead } from '../lib/leads';
import { downloadPolicies, expiryText, formatDay, isClosed, isDue, isExpired, productOf, REMINDER_DAYS, reminderDaysOf, saveFile, stageOf, USUAL_REMINDERS, withoutCountryCode } from '../lib/policies';
import AddPolicy from './AddPolicy';
import { leave, loadFile, loadPapers, saveReminders } from './accountStore';

const text = pages.account;

const Facts = ({ items }) => (
  <dl className="paper-facts">{items.filter(([, value]) => value).map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
);

const Policy = ({ policy, account }) => {
  const mobile = withoutCountryCode(account.mobile);
  const [state, setState] = useState('');
  const { holder, about, insurer, number, starts, expires, premium, note, status, reason, file } = policy;
  const isActive = status === 'active';
  const needsRenewal = isActive && (isDue(policy) || isExpired(policy));

  const run = async (name, action) => {
    setState(name);
    try {
      await action();
      setState(name === 'renew' ? 'asked' : '');
    } catch (error) {
      console.error(`Could not ${name}:`, error);
      setState('failed');
    }
  };
  const download = () => run('download', async () => saveFile(await loadFile(policy), policy));
  const renew = () => run('renew', () => saveLead({ type: 'renewal', name: holder || account.name, mobile, product: productOf(policy), details: { 'Policy number': number, Insurer: insurer, For: about, 'Expires on': formatDay(expires), 'Asked from': 'Policy account' } }));

  return (
    <li className="paper-card">
      <div className="paper-top">
        <h3>{productOf(policy)}</h3>
        {isActive
          ? <span className={needsRenewal ? 'paper-state paper-state-due' : 'paper-state'}>{expiryText(policy)}</span>
          : <span className="paper-state paper-state-waiting">{status === 'waiting' ? text.waiting : text.rejected}</span>}
      </div>
      <Facts items={[['Name', holder], ['For', about], ['Insurer', insurer], ['Policy number', number], ['Starts on', formatDay(starts)], ['Expires on', formatDay(expires)], ['Premium', premium]]} />
      {status === 'rejected' && reason && <p className="paper-text">{reason}</p>}
      {isActive && note && <p className="paper-text">{note}</p>}
      <div className="paper-actions">
        {file ? <button type="button" className="button button-small" onClick={download} disabled={state === 'download'}><Download size={18} aria-hidden="true" />{text.download}</button> : <p className="small">{text.noFile}</p>}
        {needsRenewal && state !== 'asked' && <button type="button" className="button button-small button-plain" onClick={renew} disabled={state === 'renew'}>{text.renew}</button>}
        <p role="status">{state === 'asked' ? text.renewSent : state === 'failed' ? pages.forms.failedText : ''}</p>
      </div>
    </li>
  );
};

const Claim = ({ claim }) => {
  const steps = claim.steps.map((step, index) => ({ ...step, index })).reverse();
  return (
    <li className="paper-card">
      <div className="paper-top"><h3>{claim.title}</h3><span className={isClosed(claim) ? 'paper-state' : 'paper-state paper-state-waiting'}>{stageOf(claim)}</span></div>
      <Facts items={[['Name', claim.holder], ['Insurer', claim.insurer], ['Claim number', claim.claimNumber], ['Policy number', claim.policyNumber]]} />
      <ol className="claim-track">
        {steps.map(({ index, stage, date, note }) => <li key={index}><strong>{stage}</strong><time dateTime={date}>{formatDay(date)}</time>{note && <p>{note}</p>}</li>)}
      </ol>
    </li>
  );
};

/** A choice is shown at once, and taken back if it could not be saved. */
const Reminders = ({ account }) => {
  const [choice, setChoice] = useState({ reminders: account.reminders !== false, reminderDays: reminderDaysOf(account) });
  const [failed, setFailed] = useState(false);
  const save = async (next) => {
    setChoice(next);
    setFailed(false);
    try {
      await saveReminders(next);
    } catch (error) {
      console.error('The choice was not saved:', error);
      setChoice(choice);
      setFailed(true);
    }
  };
  const setDay = (day, on) => {
    const reminderDays = on ? [...choice.reminderDays, day] : choice.reminderDays.filter((item) => item !== day);
    // Without a day there is nothing to send, so the emails are switched off. Switched on again, the usual days are back.
    save(reminderDays.length ? { reminders: true, reminderDays } : { reminders: false, reminderDays: USUAL_REMINDERS });
  };
  return (
    <div className="reminders">
      <label className="tick"><input type="checkbox" checked={choice.reminders} onChange={(event) => save({ ...choice, reminders: event.target.checked })} />{text.reminders}</label>
      {choice.reminders && (
        <fieldset>
          <legend>{text.reminderDays}</legend>
          <div className="choices">
            {REMINDER_DAYS.map(([day, label]) => <label className="choice" key={day}><input type="checkbox" checked={choice.reminderDays.includes(day)} onChange={(event) => setDay(day, event.target.checked)} /><span>{label}</span></label>)}
          </div>
        </fieldset>
      )}
      {failed && <p className="field-error" role="alert">{pages.forms.notSaved}</p>}
    </div>
  );
};

/** Everything saved for the mobile number of the account that is signed in. */
const Papers = ({ account }) => {
  const mobile = withoutCountryCode(account.mobile);
  const [papers, setPapers] = useState(null);
  const [failed, setFailed] = useState(false);
  const [adding, setAdding] = useState(false);
  const [message, setMessage] = useState('');

  const load = useCallback(() => loadPapers(mobile)
    .then((found) => { setPapers(found); setFailed(false); })
    .catch((error) => { console.error('Papers could not be loaded:', error); setFailed(true); }), [mobile]);
  useEffect(() => { load(); }, [load]);

  const sent = () => {
    setAdding(false);
    setMessage(text.addSent);
    load();
  };
  const excel = () => downloadPolicies(papers.policies).catch((error) => { console.error(error); setMessage(pages.forms.failedText); });

  return (
    <div className="papers">
      <div className="papers-bar"><p>Signed in as <strong>{account.email}</strong>, mobile {mobile}</p><button type="button" onClick={leave}>{text.signOut}</button></div>
      <p className="papers-help"><Rich>{text.help}</Rich></p>
      {failed && <p className="form-failed" role="alert">{text.loadError}</p>}
      {!papers && !failed && <p role="status">Loading your papers</p>}
      {papers && (
        <>
          <section>
            <div className="papers-top">
              <h2>{text.policies}</h2>
              <div>
                {papers.policies.length > 0 && <button type="button" className="button button-small button-plain" onClick={excel}><FileSpreadsheet size={18} aria-hidden="true" />{text.excel}</button>}
                {!adding && <button type="button" className="button button-small button-plain" onClick={() => { setAdding(true); setMessage(''); }}><Plus size={18} aria-hidden="true" />{text.add}</button>}
              </div>
            </div>
            <Reminders account={account} />
            <p role="status" className={message ? 'papers-message' : undefined}>{message}</p>
            {adding && <AddPolicy name={account.name} mobile={mobile} policies={papers.policies} onSent={sent} onCancel={() => setAdding(false)} />}
            {papers.policies.length === 0 && !adding && <p>{text.noPolicies}</p>}
            <ul className="paper-list">{papers.policies.map((policy) => <Policy key={policy.id} policy={policy} account={account} />)}</ul>
          </section>
          <section>
            <div className="papers-top"><h2>{text.claims}</h2></div>
            {papers.claims.length === 0 && <p><Rich>{text.noClaims}</Rich></p>}
            <ul className="paper-list">{papers.claims.map((claim) => <Claim key={claim.id} claim={claim} />)}</ul>
          </section>
        </>
      )}
    </div>
  );
};

export default Papers;
