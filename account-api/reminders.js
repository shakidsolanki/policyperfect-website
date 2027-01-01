import { daysLeft, formatDay, normalisePolicy, productOf, reminderDaysOf, REMINDER_DAYS, USUAL_REMINDERS, withRenewed } from '../src/lib/policies.js';
import { site } from '../src/data/site.js';
import { sha256 } from './codes.js';
import { db } from './firebase.js';
import { sendMail } from './mail.js';

const DAY = 86400000;
// If the run of a day fails, its reminders still go out on the next two. Later they would only confuse.
const LATE_DAYS = 2;
const FIRST_DAY = REMINDER_DAYS[0][0];
const LAST_DAY = REMINDER_DAYS.at(-1)[0];
const MAX_MAILS = 400;

const dayInIndia = (now) => new Date(now + 5.5 * 3600000).toISOString().slice(0, 10);
const addDays = (day, count) => new Date(Date.parse(`${day}T00:00:00Z`) + count * DAY).toISOString().slice(0, 10);

const whenText = (days) => {
  if (days < 0) return days === -1 ? 'yesterday' : `${-days} days ago`;
  return days === 0 ? 'today' : days === 1 ? 'tomorrow' : `in ${days} days`;
};
const endText = (days) => `${days < 0 ? 'ended' : 'ends'} ${whenText(days)}`;
const lineFor = ({ about, insurer, number, holder, expires, days, ...policy }) => [
  `${productOf(policy)}${about ? ` for ${about}` : ''}`,
  holder && `Name: ${holder}`,
  insurer && `Insurer: ${insurer}`,
  number && `Policy number: ${number}`,
  `${days < 0 ? 'Ended' : 'Ends'} on ${formatDay(expires)}, ${whenText(days)}`,
].filter(Boolean).join('\n');

/** The chosen day that has come last, or null if none did in the last days. */
const stageOf = (days, chosen) => {
  const stage = Math.min(...chosen.filter((day) => days <= day));
  return stage - days <= LATE_DAYS ? stage : null;
};

/** Active policies that end around today and were not renewed yet. */
const endingPolicies = async (today) => {
  const found = await db.collection('policies').where('expires', '>=', addDays(today, LAST_DAY - LATE_DAYS)).where('expires', '<=', addDays(today, FIRST_DAY)).get();
  const read = (item) => ({ ...normalisePolicy(item.data()), id: item.id });
  const ending = found.docs.map(read).filter(({ status }) => status === 'active');
  const mobiles = [...new Set(ending.map(({ mobile }) => mobile).filter(Boolean))];
  const all = await Promise.all(mobiles.map((mobile) => db.collection('policies').where('mobile', '==', mobile).get()));
  const renewed = new Set(withRenewed(all.flatMap(({ docs }) => docs.map(read))).filter((policy) => policy.renewed).map(({ id }) => id));
  return ending.filter(({ id }) => !renewed.has(id));
};

/** Who gets a reminder for which policy: accounts that may see it, and the email saved on it. */
const collect = async (today) => {
  const [policies, accounts] = await Promise.all([
    endingPolicies(today),
    db.collection('accounts').where('status', '==', 'linked').get(),
  ]);
  const people = accounts.docs.map((item) => item.data());
  const chosen = new Map(people.map((person) => [person.email, person.reminders === false ? [] : reminderDaysOf(person)]));
  const mails = new Map();
  for (const policy of policies) {
    const days = daysLeft(policy.expires, today);
    const emails = new Set([...people.filter(({ mobile }) => policy.viewers.includes(mobile)).map(({ email }) => email), policy.email].filter(Boolean));
    for (const email of emails) {
      const stage = stageOf(days, chosen.get(email) ?? USUAL_REMINDERS);
      if (stage === null) continue;
      const id = `${policy.id}_${policy.expires}_${stage}_${sha256(email).slice(0, 16)}`;
      mails.set(email, [...(mails.get(email) ?? []), { ...policy, days, id }]);
    }
  }
  return mails;
};

/** Marks reminders as sent before they are. Returns only those that nobody marked earlier. */
const claim = async (entries, now) => {
  const mine = [];
  for (const entry of entries) {
    try {
      await db.collection('reminders').doc(entry.id).create({ until: now + 60 * DAY });
      mine.push(entry);
    } catch (error) {
      if (error.code !== 6) throw error; // 6: it exists already
    }
  }
  return mine;
};

const introFor = (policies) => {
  if (policies.length > 1) return 'These policies need a renewal. Without one you are not covered after the last day.';
  return policies[0].days < 0
    ? 'This policy has ended, so you may not be covered now. Renew it as soon as you can.'
    : 'This policy ends soon. Renew it before that day, so that you stay covered.';
};

const removeOld = async (now) => {
  for (const name of ['codes', 'limits', 'reminders', 'lead_mails']) {
    const old = await db.collection(name).where('until', '<', now).limit(400).get();
    const batch = db.batch();
    old.docs.forEach((item) => batch.delete(item.ref));
    await batch.commit();
  }
};

/** What the office deleted more than 30 days ago. The file of a policy lies in parts under it. */
const emptyBin = async (now) => {
  const old = await db.collection('bin').where('until', '<', now).limit(200).get();
  for (const item of old.docs) {
    const batch = db.batch();
    (await item.ref.collection('parts').listDocuments()).forEach((part) => batch.delete(part));
    batch.delete(item.ref);
    await batch.commit();
  }
};

export const sendReminders = async (now = Date.now()) => {
  const mails = await collect(dayInIndia(now));
  const count = { sent: 0, failed: 0 };
  for (const [email, entries] of mails) {
    if (count.sent + count.failed >= MAX_MAILS) break;
    const mine = (await claim(entries, now)).sort((a, b) => a.days - b.days);
    if (!mine.length) continue;
    try {
      await sendMail({
        to: email,
        subject: mine.length === 1 ? `Your ${productOf(mine[0]).toLowerCase()} ${endText(mine[0].days)}` : `${mine.length} policies need a renewal`,
        lines: [
          introFor(mine),
          ...mine.map(lineFor),
          `Reply to this email or call ${site.phone} and we will get the renewal price for you. If you have already renewed, you can ignore this.`,
          `You can choose the days of these reminders, or stop them, in your account on ${site.url}/my-policies or by replying STOP.`,
        ],
      });
      count.sent += 1;
    } catch (error) {
      console.error('A reminder was not sent:', error.message);
      count.failed += 1;
      await Promise.all(mine.map(({ id }) => db.collection('reminders').doc(id).delete()));
    }
  }
  await removeOld(now);
  await emptyBin(now);
  return count;
};
