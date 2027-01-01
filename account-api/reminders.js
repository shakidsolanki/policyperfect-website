import { daysLeft, formatDay, productOf } from '../src/lib/policies.js';
import { site } from '../src/data/site.js';
import { sha256 } from './codes.js';
import { db } from './firebase.js';
import { sendMail } from './mail.js';

const DAY = 86400000;
// Days before the end of a policy. If a day is missed, the reminder goes out on the next run.
const STAGES = [1, 7, 15, 30];
const MAX_MAILS = 400;

const dayInIndia = (now) => new Date(now + 5.5 * 3600000).toISOString().slice(0, 10);
const addDays = (day, count) => new Date(Date.parse(`${day}T00:00:00Z`) + count * DAY).toISOString().slice(0, 10);

const whenText = (days) => (days === 0 ? 'today' : days === 1 ? 'tomorrow' : `in ${days} days`);
const lineFor = ({ about, insurer, number, holder, expires, days, ...policy }) => [
  `${productOf(policy)}${about ? ` for ${about}` : ''}`,
  holder && `Name: ${holder}`,
  insurer && `Insurer: ${insurer}`,
  number && `Policy number: ${number}`,
  `Ends on ${formatDay(expires)}, ${whenText(days)}`,
].filter(Boolean).join('\n');

/** Who gets a reminder for which policy: accounts that may see it, and the email saved on it. */
const collect = async (today) => {
  const [policies, accounts] = await Promise.all([
    db.collection('policies').where('expires', '>=', today).where('expires', '<=', addDays(today, STAGES.at(-1))).get(),
    db.collection('accounts').where('status', '==', 'linked').get(),
  ]);
  const people = accounts.docs.map((item) => item.data());
  const refused = new Set(people.filter(({ reminders }) => reminders === false).map(({ email }) => email));
  const mails = new Map();
  for (const item of policies.docs) {
    const policy = item.data();
    if (policy.status !== 'active') continue;
    const days = daysLeft(policy.expires, today);
    const stage = STAGES.find((limit) => days <= limit);
    const emails = new Set([...people.filter(({ mobile }) => policy.viewers.includes(mobile)).map(({ email }) => email), policy.email].filter((email) => email && !refused.has(email)));
    for (const email of emails) {
      const id = `${item.id}_${policy.expires}_${stage}_${sha256(email).slice(0, 16)}`;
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

const removeOld = async (now) => {
  for (const name of ['codes', 'limits', 'reminders', 'lead_mails']) {
    const old = await db.collection(name).where('until', '<', now).limit(400).get();
    const batch = db.batch();
    old.docs.forEach((item) => batch.delete(item.ref));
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
        subject: mine.length === 1 ? `Your ${productOf(mine[0]).toLowerCase()} ends ${whenText(mine[0].days)}` : `${mine.length} policies end soon`,
        lines: [
          mine.length === 1 ? 'This policy ends soon. Renew it before that day, so that you stay covered.' : 'These policies end soon. Renew them before that day, so that you stay covered.',
          ...mine.map(lineFor),
          `Reply to this email or call ${site.phone} and we will get the renewal price for you. If you have already renewed, you can ignore this.`,
          `You can stop these reminders in your account on ${site.url}/my-policies or by replying STOP.`,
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
  return count;
};
