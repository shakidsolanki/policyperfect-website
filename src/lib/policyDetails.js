/**
 * Finds the details of a policy in the text of its PDF. Every insurer prints them differently, so this looks
 * for the label first ("Policy No.") and then for a fitting value behind or below it. What does not fit is
 * left out: an empty box is better than a wrong one.
 *
 * The text comes as lines from top to bottom. A line is a list of cells: { text, x, end, y, size }.
 */
import { COMPANY_WORDS, HEALTH_WORDS, KIND_WORDS, STATES, VEHICLE_WORDS } from './policyWords.js';

const DAY_MS = 86400000;
const OLD_POLICY = /previous|prev\.|expiring|expired|earlier|last year|existing policy|portab/i;
const OTHER_PEOPLE = /nominee|appointee|agent|intermediary|broker|advisor|financ|hypothec|hospital|toll|helpline|customer care|branch|office|issued by|surveyor|\btpa\b/i;

const textOf = (line) => line.map(({ text }) => text).join(' ');
const count = (text, words) => text.match(words)?.length ?? 0;
const first = (list, find) => {
  for (const item of list) {
    const found = find(item);
    if (found) return found;
  }
  return '';
};

/* ---- Cells of a table whose text runs over several lines ---- */

const joinCells = (lines) => lines.flat().reduce((blocks, cell) => {
  const above = blocks.filter(({ x, bottom, size }) => Math.abs(x - cell.x) < 2 && bottom - cell.y > 0 && bottom - cell.y < size * 1.4).at(-1);
  if (!above || cell.text.includes(':')) return [...blocks, { ...cell, top: cell.y, bottom: cell.y }];
  Object.assign(above, { text: `${above.text} ${cell.text}`, end: Math.max(above.end, cell.end), bottom: cell.y });
  return blocks;
}, []);

/** A second view of a page: every cell with all its lines, followed by the cells to its right. Empty lines keep them apart. */
const asTable = (lines) => {
  const blocks = joinCells(lines);
  return blocks.flatMap((block) => {
    const right = blocks.filter((other) => other.x > block.end && other.bottom < block.top + 4 && other.top > block.bottom - 4);
    return [[block, ...right.sort((a, b) => a.x - b.x)], [], []];
  });
};

/* ---- Values behind or below a label ---- */

/** What follows the label in the same cell, without the rest of the label: "No. (new) : 123" gives "123". */
const behind = (cell, match) => {
  const rest = cell.text.slice(match.index + match[0].length);
  const colon = rest.slice(0, 32).search(/:(?!\d\d)/);
  return rest.slice(colon + 1).replace(/^[\s:.\-–)*]+/, '');
};

const below = (lines, index, cell) => lines.slice(index + 1, index + 3)
  .flatMap((line) => line.filter(({ x, end }) => x < cell.end + 6 && end > cell.x - 6).slice(0, 1).map(({ text }) => text));

/** Looks at every place where the label stands and returns the first value that `accept` takes. */
const findValue = (views, labels, accept, skip = OLD_POLICY) => first(labels, (label) => first(views, (lines) => {
  for (const [index, line] of lines.entries()) {
    for (const [place, cell] of line.entries()) {
      const match = label.exec(cell.text);
      if (!match || skip.test(cell.text)) continue;
      const next = line.slice(place + 1).map(({ text }) => text).filter((text) => !/^[\s:.\-–]*$/.test(text)).map((text) => text.replace(/^[\s:]+/, ''));
      const found = first([behind(cell, match), ...next.slice(0, 1), ...below(lines, index, cell), ...next.slice(1, 3)], accept);
      if (found) return found;
    }
  }
  return '';
}));

/* ---- Dates ---- */

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const MONTH = `(${MONTHS.join('|')})[a-z]*`;
const DATES = [
  [/\b(20\d\d)-(\d\d)-(\d\d)\b/g, ([, year, month, day]) => [year, month, day]],
  [/\b(\d{1,2})\s?[/.-]\s?(\d{1,2})\s?[/.-]\s?(20\d\d|\d\d)\b/g, ([, day, month, year]) => [year, month, day]],
  [new RegExp(`\\b(\\d{1,2})(?:st|nd|rd|th)?[\\s/.,-]*${MONTH}[\\s/.,'’-]*(20\\d\\d|\\d\\d)\\b`, 'gi'), ([, day, month, year]) => [year, MONTHS.indexOf(month.toLowerCase()) + 1, day]],
  [new RegExp(`\\b${MONTH}[\\s.]*(\\d{1,2})(?:st|nd|rd|th)?[\\s,]+(20\\d\\d)\\b`, 'gi'), ([, month, day, year]) => [year, MONTHS.indexOf(month.toLowerCase()) + 1, day]],
];

const toDay = ([year, month, day]) => {
  const date = new Date(Date.UTC(Number(year) % 100 + 2000, month - 1, day));
  return date.getUTCMonth() === month - 1 ? date.toISOString().slice(0, 10) : '';
};

/** All dates in a text, in the order in which they stand there. Indian order: day, month, year. */
export const datesIn = (text) => {
  const found = DATES.flatMap(([pattern, parts]) => [...text.matchAll(pattern)].map((match) => ({ at: match.index, end: match.index + match[0].length, day: toDay(parts(match)) })));
  return found.filter(({ day, at }, index) => day && !found.slice(0, index).some((other) => at >= other.at && at < other.end)).sort((a, b) => a.at - b.at).map(({ day }) => day);
};
const oneDate = (text) => datesIn(text)[0] ?? '';

const PERIOD = /period of (?:insurance|cover|policy)|(?:policy|insurance|cover|coverage|risk) (?:period|tenure|duration|validity)|own damage|\bod\b|valid(?:ity)?\b|^period/i;
const STARTS = [/(?:policy|risk|cover|insurance|od) ?(?:start|commencement|inception|effective) ?(?:date)?|(?:start|commencement|inception|effective) date|date of (?:commencement|inception)|valid from|risk commence/i, /^from\b/i];
const ENDS = [/(?:expiry|end|expiration) date|(?:policy|risk|cover|insurance) ?(?:end|expiry)|date of expiry|valid (?:till|up ?to|until)|expires? on|midnight (?:of|on)/i, /^to\b/i, /date of maturity|maturity date/i];
const NOT_PERIOD = /previous|prev\.|expiring|earlier|birth|\bdob\b|proposal|receipt|invoice|nominee|registration date|date of registration/i;

const isPeriod = (starts, expires) => {
  const days = (Date.parse(expires) - Date.parse(starts)) / DAY_MS;
  return days >= 1 && days < 36525;
};

const pairsIn = (lines) => lines.flatMap((line, index) => line.flatMap((cell, place) => {
    const match = PERIOD.exec(cell.text);
    if (!match || NOT_PERIOD.test(cell.text)) return [];
    const after = [cell.text.slice(match.index), ...line.slice(place + 1).map(({ text }) => text)].join(' ');
    const windows = [after, ...[1, 2].map((more) => [after, ...lines.slice(index + 1, index + 1 + more).filter((next) => !NOT_PERIOD.test(textOf(next))).map(textOf)].join(' '))];
    const dates = windows.map(datesIn).find(({ length }) => length > 1);
    return dates && isPeriod(dates[0], dates[1]) ? [{ starts: dates[0], expires: dates[1] }] : [];
  }));

const findPeriod = (views) => {
  const pairs = [...views].reverse().map(pairsIn).find(({ length }) => length) ?? [];
  // The newest start leaves out the policy before this one. A new bike is covered for 5 years against
  // harm to others and for 1 year against its own damage, and the first of the two has to be renewed first.
  const [pair] = pairs.sort((a, b) => b.starts.localeCompare(a.starts) || a.expires.localeCompare(b.expires));
  if (pair) return pair;
  const starts = findValue(views, STARTS, oneDate, NOT_PERIOD);
  const expires = findValue(views, ENDS, oneDate, NOT_PERIOD);
  if (starts && expires && !isPeriod(starts, expires)) return { starts: '', expires: '' };
  return { starts, expires };
};

/* ---- Name, numbers and amounts ---- */

const LABEL_WORDS = /\b(?:policy|number|no|address|date|mobile|phone|period|insurance|certificate|code|e-?mail|gst(?:in)?|premium|details?|type|name|age|gender|relation(?:ship)?|insured|proposer|customer|schedule|vehicle|registration|occupation|from|to|sum|plan|cover|own damage|third party|total|engine|chassis|invoice|document)\b/i;
const TITLE = /^(?:mr|mrs|ms|miss|dr|shri|smt|kum|master|m\/s)\b[.\s]*/i;
const inCapitals = (name) => name === name.toUpperCase();

const asName = (text) => {
  const clean = text.replace(/^[\s:.,-]+/, '').replace(TITLE, '').replace(TITLE, '');
  const cut = clean.search(/[,:;|(]|\s\d|\bs\/o\b|\bd\/o\b|\bw\/o\b/i);
  const name = (cut < 0 ? clean : clean.slice(0, cut)).trim();
  if (name.length < 3 || name.length > 70 || !/^[\p{L}][\p{L}\p{M}\s.&'’/-]+$/u.test(name) || LABEL_WORDS.test(name)) return '';
  return inCapitals(name) ? name.toLowerCase().replace(/(^|[\s.&/-])(\p{L})/gu, (match, before, letter) => before + letter.toUpperCase()) : name;
};
const PERSON = "(?:insured|proposer|policy ?holder|life assured|(?:registered )?owner|customer)";
const NAMES = [
  new RegExp(`name of (?:the )?${PERSON}(?:\\(?s\\)?)?`, 'i'),
  new RegExp(`\\b${PERSON}(?:['’]?s['’]?)? ?(?:full )?name`, 'i'),
  new RegExp(`^(?:the )?${PERSON}\\s*(?=:|$)`, 'i'),
  /^name\s*(?=:|$)/i,
  /^dear\b/i,
];

const asPolicyNumber = (text) => {
  const [found] = text.match(/^[A-Z0-9][A-Z0-9/.-]*(?: ?\/ ?\d+| (?=[A-Z/-]{0,4}\d)[A-Z0-9/-]+)*/i) ?? [''];
  const number = found.replace(/[./-]+$/, '');
  return number.replace(/\D/g, '').length >= 6 && number.length <= 45 && !oneDate(number.slice(0, 11)) ? number : '';
};
const POLICY_NUMBERS = [
  /policy(?: ?(?:\/|&|and|cum) ?certificate| certificate| schedule)? ?(?:no|number|num)\b\.?/i,
  /certificate ?(?:no|number)\b\.?/i,
];
const NOT_POLICY_NUMBER = /previous|prev\.|expiring|earlier|proposal|master|quote|endorsement/i;

const VEHICLE_NUMBER = new RegExp(`\\b(?:(?:${STATES})[\\s-]?\\d{1,2}[\\s-]?[A-Z]{0,3}[\\s-]?\\d{1,4}|\\d\\d[\\s-]?BH[\\s-]?\\d{4}[\\s-]?[A-Z]{1,2})\\b`);
const asVehicleNumber = (text) => text.toUpperCase().match(VEHICLE_NUMBER)?.[0].replace(/[\s-]/g, '') ?? '';
const VEHICLE_LABELS = [/(?:registration|regn?\.?) ?(?:mark|no|number)|vehicle ?(?:registration )?(?:no|number)/i];

const asAmount = (text) => {
  const [, digits] = text.match(/^(?:\(?(?:₹|`|rs\.?|inr)\)?[\s.:]*)?(\d[\d,]*(?:\.\d{1,2})?)(?![\d/%-])/i) ?? [];
  const amount = Math.round(Number(digits?.replace(/,/g, '')));
  return amount >= 100 ? `₹${amount.toLocaleString('en-IN')}` : '';
};
const PREMIUMS = [
  /(?:total|gross|final) (?:policy )?premium (?:payable|paid|amount)|(?:total|final) (?:amount )?payable|premium (?:payable|paid)|total (?:amount|premium) ?\(?incl/i,
  /gross premium|final premium|total (?:policy )?premium/i,
  /premium.{0,12}incl/i,
];

const asMobile = (text) => text.match(/(?:^|\D)(?:\+?91[\s-]*)?([6-9]\d{4}\s?\d{5})(?!\d)/)?.[1].replace(/\s/, '') ?? '';
const asEmail = (text) => text.match(/[\w.+-]+@(?:gmail|yahoo|hotmail|outlook|rediffmail|icloud|live)\.[a-z.]{2,6}/i)?.[0].toLowerCase() ?? '';

/** Taken only when the policy shows a single one. A wrong number would open the policy for someone else. */
const onlyOne = (lines, label, accept) => {
  const found = new Set(lines.flatMap((line, index) => line.flatMap((cell, place) => {
    if (!label.test(cell.text) || OTHER_PEOPLE.test(textOf(line))) return [];
    return [first([cell.text, ...line.slice(place + 1, place + 3).map(({ text }) => text), ...below(lines, index, cell)], accept)].filter(Boolean);
  })));
  return found.size === 1 ? [...found][0] : '';
};

/* ---- Company and kind of insurance ---- */

const best = (scores) => {
  const [[name, score] = ['', 0], [, second] = ['', 0]] = scores.sort((a, b) => b[1] - a[1]);
  return score > second ? name : '';
};

const findCompany = (firstPage, all) => best(COMPANY_WORDS.map(([name, words]) => [name, count(firstPage, words) * 3 + Math.min(count(all, words), 6)]));

const findKind = (title, firstPage, all) => {
  const withoutCompany = (text) => COMPANY_WORDS.reduce((rest, [, words]) => rest.replace(words, ' '), text.replace(/health (?:and|&) allied insurance/gi, ' '));
  const [top, front, whole] = [title, firstPage, all].map(withoutCompany);
  // Of two equal ones, the one that is named first wins.
  const early = (words) => (count(front, words) ? 1 - front.search(words) / front.length : 0);
  const winner = (list) => best(list.map(([slug, words]) => [slug, count(top, words) * 5 + count(front, words) * 2 + Math.min(count(whole, words), 3) + early(words)]));
  if (/chassis/i.test(whole)) return winner(VEHICLE_WORDS);
  if (!KIND_WORDS.some(([, words]) => count(front, words))) return '';
  const kind = winner(KIND_WORDS);
  return kind === 'health-insurance' ? HEALTH_WORDS.find(([, words]) => words.test(front))?.[0] ?? kind : kind;
};

/** `pages` holds the lines of each page. Returns only what was found. `product` is the address of the insurance on the website. */
export const findDetails = (pages) => {
  const lines = pages.flat();
  const views = [lines, pages.flatMap(asTable)];
  const own = lines.filter((line) => !OLD_POLICY.test(textOf(line)));
  const firstPage = (pages[0] ?? []).map(textOf).join('\n');
  const product = findKind((pages[0] ?? []).slice(0, 8).map(textOf).join('\n'), firstPage, own.map(textOf).join('\n'));
  const isVehicle = VEHICLE_WORDS.some(([slug]) => slug === product) || /chassis/i.test(firstPage);
  const details = {
    holder: findValue(views, NAMES, asName, OTHER_PEOPLE),
    product,
    insurer: findCompany((pages[0] ?? []).filter((line) => own.includes(line)).map(textOf).join('\n'), own.map(textOf).join('\n')),
    number: findValue(views, POLICY_NUMBERS, asPolicyNumber, NOT_POLICY_NUMBER),
    about: isVehicle ? findValue(views, VEHICLE_LABELS, asVehicleNumber) : '',
    ...findPeriod(views),
    premium: findValue(views, PREMIUMS, asAmount, /previous|net premium|without|excluding/i),
    mobile: onlyOne(lines, /mobile|contact|phone|\btel\b/i, asMobile),
    email: onlyOne(lines, /e-?mail/i, asEmail),
  };
  return Object.fromEntries(Object.entries(details).filter(([, value]) => value));
};
