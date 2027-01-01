const STATUSES = ['New', 'Called', 'Quoted', 'Won', 'Lost'];
const SUPPORT_STATUSES = ['New', 'Working', 'Solved'];
export const statusesOf = (type) => (type === 'support' ? SUPPORT_STATUSES : STATUSES);
export const STATUS_TONES = { New: 'new', Called: 'busy', Quoted: 'busy', Working: 'busy', Won: 'good', Solved: 'good', Lost: 'off' };
export const TYPES = { quote: 'Quote', renewal: 'Renewal', claim: 'Claim', contact: 'Message', support: 'Support' };

export const normaliseLead = (data) => ({
  id: data.id,
  type: TYPES[data.type] ? data.type : 'quote',
  name: data.name || 'No name',
  mobile: data.mobile ?? '',
  product: data.product ?? '',
  details: data.details ?? '',
  message: data.message ?? '',
  page: data.page ?? '',
  status: statusesOf(data.type).includes(data.status) ? data.status : 'New',
  note: data.note ?? '',
  createdAt: data.createdAt?.toDate?.() ?? null,
});

export const newestFirst = (a, b) => (b.createdAt?.getTime() ?? 0) - (a.createdAt?.getTime() ?? 0);

/** What the customer answered, as [question, answer] pairs. */
export const answersOf = ({ details }) => details.split('\n').filter(Boolean).map((line) => {
  const cut = line.indexOf(': ');
  return cut < 0 ? ['Details', line] : [line.slice(0, cut), line.slice(cut + 2)];
});

const startOfDay = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());
export const daysAgo = (days, now = new Date()) => new Date(now.getFullYear(), now.getMonth(), now.getDate() - days);

export const PERIODS = {
  all: { label: 'Any date', has: () => true },
  today: { label: 'Today', has: (date) => date >= daysAgo(0) },
  week: { label: 'Last 7 days', has: (date) => date >= daysAgo(6) },
  month: { label: 'This month', has: (date) => date >= monthStart(0) },
  lastMonth: { label: 'Last month', has: (date) => date >= monthStart(1) && date < monthStart(0) },
};

export function monthStart(back, now = new Date()) {
  return new Date(now.getFullYear(), now.getMonth() - back, 1);
}

/** Enquiries per day for the last days, oldest first. */
export const perDay = (leads, days) => Array.from({ length: days }, (_, index) => {
  const date = daysAgo(days - 1 - index);
  return { date, count: leads.filter(({ createdAt }) => createdAt && startOfDay(createdAt).getTime() === date.getTime()).length };
});

export const formatDate = (date) =>
  date ? date.toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) : 'No date';

export const timeSince = (date, now = Date.now()) => {
  if (!date) return '';
  const minutes = Math.max(1, Math.round((now - date.getTime()) / 60000));
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} ${hours === 1 ? 'hour' : 'hours'}`;
  const days = Math.round(hours / 24);
  return `${days} ${days === 1 ? 'day' : 'days'}`;
};
