import { fits, originals } from './site';

const LABELS = {
  seoTitle: 'Title in Google', seoDescription: 'Text under the title in Google', title: 'Heading', intro: 'Text under the heading', photo: 'Picture', logo: 'Logo', call: 'Phone link',
  addressLines: 'Address', mapUrl: 'Google Maps link', sunday: 'Sunday', since: 'Started on', registration: 'IRDAI registration, shown in the footer', name: 'Name', whatsapp: 'WhatsApp number', phone: 'Phone number', email: 'Email', hours: 'Office hours',
  quickTitle: 'Heading above the pictures', quick: 'Pictures on the home page', slug: 'Insurance', to: 'Opens', url: 'Website', text: 'Text', heading: 'Heading', label: 'Label',
  line: 'One line about it', covers: 'What is covered', excludes: 'What is not covered', tips: 'Check before you buy', documents: 'Papers for a quote', hidden: 'Hide this insurance from the website',
  kindsTitle: 'Heading above the types', kinds: 'Types', addons: 'Extra covers', price: 'What decides the premium', table: 'Table', note: 'Note', rows: 'Rows', faq: 'Questions and answers',
  questions: 'Questions on the form', placeholder: 'Example inside the box', required: 'Must be answered', options: 'Choices', type: 'Kind of answer', min: 'Smallest number', max: 'Largest number',
  steps: 'Steps', papers: 'Papers needed', rejected: 'Why claims are rejected', safer: 'What helps', life: 'Life and health', general: 'General', items: 'List', sections: 'Sections', summary: 'Summary', updated: 'Date line', fields: 'Extra boxes on the form',
  facts: 'Figures', founders: 'Founders', role: 'Role', links: 'Menu links', footerLinks: 'Footer links', menu: 'Names in the page menu', whatsappMessage: 'First WhatsApp message', clocks: 'Time limits', health: 'Health', rulesInfo: 'Checked on', checked: 'Date',
  local: 'Heading about helping all over India', localText: 'Text about helping all over India', mapEmbed: 'Map on the contact page', on: 'Customers can sign in', closed: 'Text while sign-in is off', buyerRights: 'When you buy or cancel', claimRules: 'Limits on rejecting a claim', complaintSteps: 'How to complain', healthRules: 'Health insurance', lifeRules: 'Life insurance', motorRules: 'Motor insurance', ruleSources: 'Sources', taxRules: 'GST', workRules: 'Workers', topics: 'Choices for what it is about', topicLabel: 'Question about the topic', topSupport: 'Support link at the top', renewRows: 'Renewal times',
};

const words = (key) => key.replace(/([A-Z])/g, ' $1').toLowerCase().replace(/^./, (letter) => letter.toUpperCase()).replace('Seo', 'Google');
export const labelOf = (key) => LABELS[key] ?? words(key);

export const ANSWER_KINDS = [['choice', 'Choose one'], ['text', 'Text'], ['number', 'Number'], ['date', 'Date']];
export const isPicture = (key) => key === 'photo' || key === 'logo';
export const isLong = (original, value) => String(original ?? '').length > 70 || String(value ?? '').length > 70 || String(value ?? '').includes('\n');

/** Lists whose items belong to fixed pictures or groups can be reworded, not added to or moved. */
export const isFixedList = (id, key, parent) => id === 'groups' || (key === 'kinds' && Boolean(parent.kindIcons)) || (key === 'options' && Boolean(parent.icons));

const blankLike = (sample) => {
  if (Array.isArray(sample)) return sample.map(() => '');
  if (sample && typeof sample === 'object') return Object.fromEntries(Object.entries(sample).map(([key, value]) => [key, Array.isArray(value) ? [] : typeof value === 'boolean' ? false : typeof value === 'number' ? 0 : '']));
  return '';
};

export const newItem = (id, key, originalList) => {
  if (id.startsWith('quote.') && key === 'questions') return { name: '', label: '', type: 'choice', required: false, placeholder: '', options: ['', ''], min: 0, max: 1000000 };
  return blankLike(originalList[0]);
};

const isBlank = (value) => (Array.isArray(value) ? value.every(isBlank) : value && typeof value === 'object' ? Object.values(value).every((item) => typeof item !== 'string' || isBlank(item)) : typeof value === 'string' && !value.trim());

/** Trims texts and drops rows that were left empty. */
const tidy = (value, isTuple = false) => {
  if (typeof value === 'string') return value.trim();
  if (Array.isArray(value)) {
    const items = value.map((item) => tidy(item, Array.isArray(item)));
    return isTuple ? items : items.filter((item) => !isBlank(item));
  }
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, tidy(item)]));
  return value;
};

const tidyQuestions = (questions) => {
  const taken = new Set();
  return questions.map((question) => {
    let name = question.name || question.label;
    while (taken.has(name)) name += ' 2';
    taken.add(name);
    return { ...question, name };
  });
};

export const prepare = (id, draft) => {
  const value = tidy(draft);
  if (id.startsWith('quote.')) value.questions = tidyQuestions(value.questions);
  return value;
};

const MUST_HAVE = new Set(['title', 'name', 'label', 'heading', 'phone', 'whatsapp', 'email', 'slug', 'to', 'url']);
const isWeb = (value) => /^https?:\/\/[^\s.]+\.\S+$/.test(value);

/** Returns { path: message } for everything that would look broken on the website. */
export const findProblems = (id, value) => {
  const problems = {};
  const visit = (item, path, key) => {
    if (typeof item === 'string') {
      if (!item && MUST_HAVE.has(key)) problems[path] = 'This cannot be empty.';
      else if (item && (key === 'url' || key === 'mapUrl') && !isWeb(item)) problems[path] = 'Write the full link, starting with https://';
      else if (item && key === 'mapEmbed' && !item.startsWith('https://www.google.com/maps')) problems[path] = 'Use a map link that starts with https://www.google.com/maps';
      else if ((key === 'phone' || key === 'whatsapp') && id === 'site' && !/^\d{10,12}$/.test(item.replace(/\D/g, ''))) problems[path] = 'Write a 10-digit number.';
      else if (key === 'email' && id === 'site' && !/^\S+@\S+\.\S+$/.test(item)) problems[path] = 'Check this email address.';
      return;
    }
    if (item && typeof item === 'object') Object.entries(item).forEach(([next, child]) => visit(child, path ? `${path}.${next}` : next, next));
  };
  visit(value, '', '');
  if (id.startsWith('quote.')) {
    value.questions.forEach((question, index) => {
      if (question.type === 'choice' && question.options.length < 2) problems[`questions.${index}.options`] = 'Write at least two choices.';
      if (question.type === 'number' && question.min >= question.max) problems[`questions.${index}.max`] = 'This must be more than the smallest number.';
    });
  }
  if (!Object.keys(problems).length && !fits(originals[id], value)) problems[''] = 'Something is missing in this form. Restore the original and try again.';
  return problems;
};
