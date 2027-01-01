import { Timestamp } from 'firebase-admin/firestore';
import { counter } from './codes.js';
import { db } from './firebase.js';
import { sendMail } from './mail.js';
import { alertEmails, officeOnly } from './office.js';
import { Problem } from './problem.js';

const DAY = 86400000;
const ADMIN = 'https://admin.policyperfect.in';
// Keeps a flood of made-up forms from using up the mailbox, which reminders and codes need too.
const MAILS_PER_DAY = 150;
const TESTS_PER_DAY = 20;

const KINDS = { quote: 'Quote', renewal: 'Renewal', claim: 'Claim', contact: 'Message', support: 'Customer support' };

const oneLine = (text) => String(text ?? '').replace(/\s+/g, ' ').trim();

const mailFor = (id, { type, name, mobile, product, details, message }) => {
  const isSupport = type === 'support';
  const about = oneLine(product) || KINDS[type] || 'Enquiry';
  return {
    subject: `${isSupport ? 'Support needed' : 'New enquiry'}: ${about}, ${oneLine(name)}, ${mobile}`,
    lines: [
      isSupport ? 'Someone asked for support on your website.' : 'Someone sent an enquiry on your website.',
      [`Name: ${oneLine(name)}`, `Mobile: ${mobile}`, `Kind: ${KINDS[type] ?? type}`, product && `About: ${oneLine(product)}`, details].filter(Boolean).join('\n'),
      message && `Message:\n${message}`,
      { links: [[`Call ${mobile}`, `tel:+91${mobile}`], ['WhatsApp', `https://wa.me/91${mobile}`], ['Open in admin', `${ADMIN}/#/${isSupport ? 'support' : 'enquiries'}/${id}`]] },
    ].filter(Boolean),
  };
};

/** Marks a lead as mailed before it is. Answers false if that was done earlier. */
const claim = (id, now) => db.runTransaction(async (transaction) => {
  const mark = db.collection('lead_mails').doc(id);
  if ((await transaction.get(mark)).exists) return false;
  const count = await counter(transaction, `lead-mails-${Math.floor(now / DAY)}`, MAILS_PER_DAY, now + DAY);
  count();
  transaction.create(mark, { until: now + 60 * DAY });
  return true;
});

const mailLead = async (lead, emails, now) => {
  if (!await claim(lead.id, now)) return;
  try {
    await sendMail({ to: emails, ...mailFor(lead.id, lead.data()) });
  } catch (error) {
    await db.collection('lead_mails').doc(lead.id).delete();
    throw error;
  }
};

/** Anyone can ask for this, so it mails only what is really saved, and each lead once. */
export const mailAboutLead = async (id, now = Date.now()) => {
  if (typeof id !== 'string' || !/^[A-Za-z0-9]{20}$/.test(id)) throw new Problem('failed');
  const [lead, emails] = await Promise.all([db.collection('policy_leads').doc(id).get(), alertEmails()]);
  if (lead.exists && emails.length) await mailLead(lead, emails, now);
};

/** Once a day, for leads whose email did not go out, for example because the visitor closed the page at once. */
export const mailMissedLeads = async (now = Date.now()) => {
  const emails = await alertEmails();
  if (!emails.length) return;
  const recent = await db.collection('policy_leads').where('createdAt', '>=', Timestamp.fromMillis(now - 2 * DAY)).get();
  for (const lead of recent.docs) await mailLead(lead, emails, now);
};

export const sendTestMail = async ({ idToken }) => {
  await officeOnly(idToken);
  const now = Date.now();
  await db.runTransaction(async (transaction) => (await counter(transaction, `test-mails-${Math.floor(now / DAY)}`, TESTS_PER_DAY, now + DAY))());
  const emails = await alertEmails();
  if (!emails.length) throw new Problem('no-emails');
  await sendMail({ to: emails, subject: 'Test: enquiries will arrive here', lines: ['This is a test from your admin panel. New enquiries and support requests from the website will be sent to this address.'] });
  return emails;
};
