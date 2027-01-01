import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { Link, useOutletContext } from 'react-router-dom';
import Ask from './Ask';
import Input from './Input';
import { formatDate } from './lib/leads';
import { store } from './lib/store';
import { VEHICLE_NOTICE, VEHICLE_PROBLEMS, tidyPlate, vehicleGroups, vehicleSummary } from './lib/vehicle';
import { downloadVehiclePdf } from './lib/vehiclePdf';

const Key = ({ open }) => {
  const [key, setKey] = useState('');
  const [state, setState] = useState('');

  const save = async (event) => {
    event.preventDefault();
    if (!key.trim()) return;
    setState('saving');
    try {
      await store.saveVehicleKey(key);
      setKey('');
      setState('saved');
    } catch (error) {
      console.error('The key was not saved:', error);
      setState('failed');
    }
  };

  return (
    <details className="card vehicle-key" open={open}>
      <summary>API key</summary>
      <p className="muted">Paste the key from your apitxt.com account. A new key replaces the old one. For safety we never show it again.</p>
      <form className="vehicle-search" onSubmit={save}>
        <Input label="New key" type="password" name="key" autoComplete="off" value={key} onChange={(value) => { setKey(value); setState(''); }} />
        <button className="button button-plain" disabled={state === 'saving'}>Save key</button>
      </form>
      <p role="status" className={state === 'failed' ? 'problem' : 'good'}>{{ saving: 'Saving', saved: 'Key saved. You can search now.', failed: "Couldn't save the key. Copy it again and try once more." }[state]}</p>
    </details>
  );
};

const Vehicle = ({ search, policies, busy, onFresh, onForget }) => {
  const [state, setState] = useState('');
  const { plate, vehicle, searchedAt } = search;
  const own = policies.filter(({ about }) => tidyPlate(about) === plate);

  const download = async () => {
    setState('making');
    try {
      await downloadVehiclePdf(search);
      setState('');
    } catch (error) {
      console.error('The PDF was not made:', error);
      setState('failed');
    }
  };

  return (
    <section className="card vehicle" aria-label={`Vehicle ${plate}`}>
      <div className="vehicle-top">
        <div>
          <h2>{plate}</h2>
          <p className="muted">Details of {formatDate(new Date(searchedAt))}</p>
        </div>
        <button type="button" className="button" onClick={download} disabled={state === 'making'}><Download size={18} aria-hidden="true" />{state === 'making' ? 'Making PDF' : 'Download PDF'}</button>
      </div>
      {state === 'failed' && <p role="alert" className="problem">Couldn't make the PDF. Check your internet and try again.</p>}
      {own.map((policy) => <p key={policy.id}><Link to={`/policies/${policy.id}`}>Policy of {policy.holder}</Link>, <a href={`tel:+91${policy.mobile}`}>{policy.mobile}</a></p>)}
      <div className="vehicle-groups">
        {vehicleGroups(vehicle).map(([title, rows]) => (
          <div key={title}>
            <h3>{title}</h3>
            <dl className="answers">{rows.map(([label, text]) => <div key={label}><dt>{label}</dt><dd>{text}</dd></div>)}</dl>
          </div>
        ))}
      </div>
      <div className="row record-end">
        <button type="button" className="button button-plain" onClick={onFresh} disabled={busy}>Search again (1 credit)</button>
        <button type="button" className="link danger" onClick={onForget}>Remove from past searches</button>
      </div>
      <div className="vehicle-notice">{VEHICLE_NOTICE.map((text) => <p key={text}>{text}</p>)}</div>
    </section>
  );
};

const History = ({ searches, failed, openPlate, onOpen }) => (
  <section className="card vehicle-history">
    <h2>Past searches</h2>
    {failed && <p role="alert" className="problem">Couldn't load your past searches. Check your internet and reload.</p>}
    {!searches && !failed && <p className="muted" role="status">Loading</p>}
    {searches?.length === 0 && <p className="muted">Vehicles you search will be listed here.</p>}
    <ul>
      {searches?.map((search) => {
        const [name, insured] = vehicleSummary(search.vehicle);
        return (
          <li key={search.plate}>
            <button type="button" aria-current={search.plate === openPlate} onClick={() => onOpen(search)}>
              <strong>{search.plate}</strong><time>{formatDate(new Date(search.searchedAt))}</time>
              <span>{name}</span><span>{insured}</span>
            </button>
          </li>
        );
      })}
    </ul>
  </section>
);

const Vehicles = () => {
  const { policies } = useOutletContext();
  const [number, setNumber] = useState('');
  const [result, setResult] = useState({});
  const [searches, setSearches] = useState(null);
  const [failed, setFailed] = useState(false);
  const [asking, setAsking] = useState(null);

  useEffect(() => {
    store.vehicleHistory().then(setSearches, (error) => { console.error('The history could not be loaded:', error); setFailed(true); });
  }, []);

  const find = async (plate, fresh) => {
    setResult((now) => ({ searching: true, search: fresh ? now.search : undefined }));
    try {
      const search = await store.findVehicle(plate, fresh);
      setSearches((now) => [search, ...(now ?? []).filter((item) => item.plate !== plate)].sort((a, b) => b.searchedAt - a.searchedAt));
      setResult({ search });
    } catch (error) {
      console.error('The vehicle was not found:', error);
      setResult({ problem: error.code in VEHICLE_PROBLEMS ? error.code : 'vehicle-service', detail: error.detail });
    }
  };

  const submit = (event) => {
    event.preventDefault();
    const plate = tidyPlate(number);
    if (plate.length < 6) setResult({ problem: 'vehicle-number' });
    else find(plate, false);
  };

  const open = (search) => {
    setNumber(search.plate);
    setResult({ search });
    window.scrollTo({ top: 0 });
  };

  const forget = async (plate) => {
    setAsking(null);
    try {
      await store.forgetVehicle(plate);
      setSearches((now) => now?.filter((item) => item.plate !== plate));
      setResult({});
    } catch (error) {
      console.error('The search was not deleted:', error);
      setResult((now) => ({ ...now, problem: 'vehicle-delete' }));
    }
  };

  const { search, searching, problem, detail } = result;
  const keyProblem = ['vehicle-no-key', 'vehicle-key'].includes(problem);
  return (
    <>
      <header className="page-top"><h1>Vehicle search</h1></header>
      <form className="card vehicle-search" onSubmit={submit}>
        <Input label="Vehicle number" name="plate" placeholder="GJ02AB1234" autoComplete="off" autoCapitalize="characters" spellCheck={false} maxLength={16} value={number} onChange={(value) => setNumber(value.toUpperCase())} problem={problem && [VEHICLE_PROBLEMS[problem], detail && `The service says: ${detail}`].filter(Boolean).join(' ')} />
        <button className="button" disabled={searching}>{searching ? 'Searching' : 'Search'}</button>
      </form>
      <p className="sr-only" role="status">{searching ? 'Searching' : search && `Details of ${search.plate} are shown`}</p>
      {search && <Vehicle key={search.plate} search={search} policies={policies ?? []} busy={searching} onFresh={() => find(search.plate, true)} onForget={() => setAsking(search.plate)} />}
      <History searches={searches} failed={failed} openPlate={search?.plate} onOpen={open} />
      <Key key={String(keyProblem)} open={keyProblem} />
      {asking && <Ask question={`Remove ${asking} from past searches?`} note="Searching it again costs 1 credit." yes="Remove" onYes={() => forget(asking)} onNo={() => setAsking(null)} />}
    </>
  );
};

export default Vehicles;
