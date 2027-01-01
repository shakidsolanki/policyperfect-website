import { useEffect, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import Ask from './Ask';
import Toast from './Toast';
import { BIN_DAYS, binRows } from './lib/bin';
import { formatDate } from './lib/leads';
import { store } from './lib/store';
import { useToast } from './lib/useToast';

const leftText = (days) => (days > 1 ? `${days} days left` : 'Goes today');

const Bin = () => {
  const [entries, setEntries] = useState(null);
  const [failed, setFailed] = useState(false);
  const [asking, setAsking] = useState(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useToast();

  useEffect(() => store.watchBin(setEntries, (error) => { console.error('Deleted records could not be loaded:', error); setFailed(true); }), []);

  const run = async (work, done) => {
    setBusy(true);
    try {
      await work();
      setMessage({ text: done });
    } catch (error) {
      console.error('The bin was not changed:', error);
      setMessage({ text: error.code === 'made-again' ? 'This person has already made a new login, so the old one is not needed.' : "That didn't work. Check your internet and try again.", bad: true });
    }
    setBusy(false);
  };
  const putBack = ({ ids, name }) => run(() => store.putBack(ids), `${name} is back where it was.`);
  const removeForEver = ({ ids, name }) => {
    setAsking(null);
    run(() => store.deleteForEver(ids), `${name} is gone for good.`);
  };

  const rows = entries && binRows(entries);
  return (
    <>
      <header className="page-top"><h1>Deleted</h1></header>
      <p className="page-note">Deleted something by mistake? Put it back from here. After {BIN_DAYS} days it goes for good.</p>
      {failed && <p className="notice" role="alert">Couldn't load this page. Check your internet and reload.</p>}
      <section className="card list" aria-label="Deleted">
        {!rows && !failed && <p className="empty" role="status">Loading</p>}
        {rows?.length === 0 && <p className="empty">Nothing here.</p>}
        <ul>
          {rows?.map((item) => (
            <li key={item.ids[0]} className="bin-row">
              <div><strong>{item.name}</strong><p>{item.line}</p></div>
              <p>Deleted {formatDate(item.deletedAt)}<br />{leftText(item.daysLeft)}</p>
              <div className="bin-buttons">
                <button type="button" className="button button-plain" disabled={busy} onClick={() => putBack(item)}><RotateCcw size={17} aria-hidden="true" />Put back</button>
                <button type="button" className="link danger" disabled={busy} onClick={() => setAsking(item)}>Delete for good</button>
              </div>
            </li>
          ))}
        </ul>
      </section>
      {asking && <Ask question={`Delete ${asking.name} for good?`} note="Nobody can bring it back after this." yes="Delete for good" onYes={() => removeForEver(asking)} onNo={() => setAsking(null)} />}
      <Toast message={message} />
    </>
  );
};

export default Bin;
