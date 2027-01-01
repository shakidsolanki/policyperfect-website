import { useState } from 'react';
import { Download } from 'lucide-react';
import { useOutletContext } from 'react-router-dom';
import LeadDetail from './LeadDetail';
import Records from './Records';
import { PERIODS, STATUS_TONES, TYPES, formatDate, statusesOf } from './lib/leads';
import { useFilters } from './lib/useFilters';

const tabsFor = (statuses) => ({ All: () => true, ...Object.fromEntries(statuses.map((status) => [status, (lead) => lead.status === status])) });

const KINDS = {
  enquiries: { title: 'Enquiries', noun: 'enquiry', many: 'enquiries', path: '/enquiries', tabs: tabsFor(statusesOf('quote')), emptyText: "No enquiries yet. When someone fills a form on the website, you'll see them here." },
  support: { title: 'Support', noun: 'request', many: 'requests', path: '/support', tabs: tabsFor(statusesOf('support')), emptyText: 'No one needs help right now.' },
};

/** Enquiries of new customers, or requests for support. Both come from forms on the website. */
const Leads = ({ kind }) => {
  const { [kind]: leads } = useOutletContext();
  const [filter, setFilter] = useFilters();
  const [excel, setExcel] = useState('');
  const isSupport = kind === 'support';

  const type = filter('type');
  const period = PERIODS[filter('period')] ? filter('period') : 'all';
  const items = leads?.filter((lead) => (!type || lead.type === type) && (period === 'all' || (lead.createdAt && PERIODS[period].has(lead.createdAt))));

  const download = async (visible) => {
    setExcel('making');
    try {
      await (await import('./lib/excel')).downloadExcel(visible, kind);
      setExcel('');
    } catch (error) {
      console.error('Excel was not made:', error);
      setExcel('failed');
    }
  };

  return (
    <Records
      {...KINDS[kind]}
      items={items}
      placeholder="Name, number or vehicle"
      searchIn={(lead) => [lead.name, lead.mobile, lead.product, lead.details, lead.message, lead.note]}
      row={(lead) => ({ name: lead.name, mobile: lead.mobile, time: formatDate(lead.createdAt), line: lead.product || TYPES[lead.type], status: lead.status, tone: STATUS_TONES[lead.status] })}
      actOn={(lead) => ({ kind: 'policy_leads', ids: [lead.id], name: lead.name, question: `Delete ${isSupport ? 'this request' : 'this enquiry'} from ${lead.name}?` })}
      buttons={(visible) => <button type="button" className="button button-plain" onClick={() => download(visible)} disabled={!visible.length || excel === 'making'}><Download size={18} aria-hidden="true" />{excel === 'making' ? 'Making it' : 'Excel'}</button>}
      above={() => excel === 'failed' && <p role="alert" className="notice">Couldn't make the Excel file. Try once more.</p>}
      filters={(
        <>
          {!isSupport && (
            <select aria-label="Kind" value={type} onChange={(event) => setFilter('type', event.target.value)}>
              <option value="">All kinds</option>
              {Object.entries(TYPES).filter(([key]) => key !== 'support').map(([key, label]) => <option key={key} value={key}>{label}</option>)}
            </select>
          )}
          <select aria-label="Date" value={period} onChange={(event) => setFilter('period', event.target.value === 'all' ? '' : event.target.value)}>
            {Object.entries(PERIODS).map(([key, { label }]) => <option key={key} value={key}>{label}</option>)}
          </select>
        </>
      )}
    >
      {(lead) => lead && <LeadDetail key={lead.id} lead={lead} />}
    </Records>
  );
};

export default Leads;
