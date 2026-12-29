import { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import { useNavigate, useOutletContext, useParams, useSearchParams } from 'react-router-dom';
import LeadDetail from './LeadDetail';
import { PERIODS, STATUSES, TYPES, formatDate } from './lib/leads';
import { store } from './lib/store';

const Leads = () => {
  const { leads } = useOutletContext();
  const { openId } = useParams();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [error, setError] = useState('');
  const [making, setMaking] = useState(false);

  const status = params.get('status') ?? 'All';
  const type = params.get('type') ?? '';
  const period = PERIODS[params.get('period')] ? params.get('period') : 'all';
  const search = params.get('search') ?? '';
  const filter = (key, value) => setParams((now) => { if (value) now.set(key, value); else now.delete(key); return now; }, { replace: true });
  const go = (id) => navigate({ pathname: id ? `/enquiries/${id}` : '/enquiries', search: params.toString() });

  const inOtherFilters = useMemo(() => {
    const words = search.trim().toLowerCase();
    return (leads ?? []).filter((lead) =>
      (!type || lead.type === type)
      && (period === 'all' || (lead.createdAt && PERIODS[period].has(lead.createdAt)))
      && (!words || `${lead.name} ${lead.mobile} ${lead.product} ${lead.details} ${lead.message} ${lead.note}`.toLowerCase().includes(words)));
  }, [leads, type, period, search]);
  const visible = status === 'All' ? inOtherFilters : inOtherFilters.filter((lead) => lead.status === status);
  const open = leads?.find(({ id }) => id === openId);

  const run = async (action, message) => {
    try {
      await action();
      setError('');
      return true;
    } catch (failure) {
      console.error(message, failure);
      setError(message);
      return false;
    }
  };

  const download = async () => {
    setMaking(true);
    await run(async () => (await import('./lib/excel')).downloadExcel(visible), 'The Excel file could not be made. Try again.');
    setMaking(false);
  };

  const remove = async (lead) => {
    if (!window.confirm(`Delete the enquiry from ${lead.name}? This cannot be undone.`)) return;
    if (await run(() => store.deleteLead(lead.id), 'The enquiry was not deleted. Try again.')) go();
  };

  return (
    <>
      <header className="page-top">
        <h1>Enquiries</h1>
        <button type="button" className="button button-plain" onClick={download} disabled={!visible.length || making}><Download size={18} aria-hidden="true" />{making ? 'Making the file' : `Excel, ${visible.length} ${visible.length === 1 ? 'row' : 'rows'}`}</button>
      </header>
      {error && <p role="alert" className="notice">{error}</p>}

      <div className={open ? 'card leads leads-open' : 'card leads'}>
        <section className="list" aria-label="List of enquiries">
          <div className="tabs">
            {['All', ...STATUSES].map((name) => (
              <button type="button" key={name} aria-pressed={status === name} onClick={() => filter('status', name === 'All' ? '' : name)}>
                {name} <span>{name === 'All' ? inOtherFilters.length : inOtherFilters.filter((lead) => lead.status === name).length}</span>
              </button>
            ))}
          </div>
          <div className="filters">
            <input type="search" placeholder="Name, number or vehicle" aria-label="Search enquiries" value={search} onChange={(event) => filter('search', event.target.value)} />
            <select aria-label="Kind" value={type} onChange={(event) => filter('type', event.target.value)}>
              <option value="">All kinds</option>
              {Object.entries(TYPES).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
            </select>
            <select aria-label="Date" value={period} onChange={(event) => filter('period', event.target.value === 'all' ? '' : event.target.value)}>
              {Object.entries(PERIODS).map(([key, { label }]) => <option key={key} value={key}>{label}</option>)}
            </select>
          </div>
          {!leads && <p className="empty" role="status">Loading enquiries</p>}
          {leads && !visible.length && <p className="empty">{leads.length ? 'Nothing matches these filters.' : 'No enquiries yet. They appear here as soon as someone sends a form.'}</p>}
          <ul>
            {visible.map((lead) => (
              <li key={lead.id}>
                <button type="button" aria-current={lead.id === openId} onClick={() => go(lead.id)}>
                  <strong>{lead.name}</strong><time>{formatDate(lead.createdAt)}</time>
                  <span>{lead.product || TYPES[lead.type]}</span><span className={`status status-${lead.status}`}>{lead.status}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section className="detail" aria-label="Enquiry">
          {open
            ? <LeadDetail key={open.id} lead={open} onClose={() => go()} onDelete={() => remove(open)} onChange={(changes) => run(() => store.updateLead(open.id, changes), 'The change was not saved. Try again.')} />
            : <p className="empty">Choose an enquiry to see the details.</p>}
        </section>
      </div>
    </>
  );
};

export default Leads;
