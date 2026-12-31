import { Buffer } from 'node:buffer';
import { createHash, randomBytes, randomInt, timingSafeEqual } from 'node:crypto';
import { db } from './firebase.js';
import { sendMail } from './mail.js';
import { Problem } from './problem.js';

const MINUTE = 60000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const CODE_LIVES = 10 * MINUTE;
const WAIT_BETWEEN = 45000;
const TRIES = 5;
const PER_HOUR = 5;
const PER_DAY = 10;
const PER_ADDRESS_AN_HOUR = 30;
// The mailbox may send 1,000 a day. The rest is kept for reminders and the office itself.
const ALL_PER_DAY = 500;

export const sha256 = (text) => createHash('sha256').update(text).digest('hex');
const codeRef = (email) => db.collection('codes').doc(sha256(email));

export const sendCode = async (email, ip) => {
  const now = Date.now();
  const code = String(randomInt(1000000)).padStart(6, '0');
  const salt = randomBytes(16).toString('hex');

  const codeDoc = codeRef(email);
  const byIp = db.collection('limits').doc(`ip-${sha256(ip).slice(0, 32)}-${Math.floor(now / HOUR)}`);
  const byDay = db.collection('limits').doc(`all-${Math.floor(now / DAY)}`);
  await db.runTransaction(async (transaction) => {
    // One batch read within the transaction. Every retry checks all three limits again.
    const [previous, ipLimit, dailyLimit] = await transaction.getAll(codeDoc, byIp, byDay);
    const sends = (previous.data()?.sends ?? []).filter((time) => time > now - DAY);
    if (sends.length >= PER_DAY || sends.filter((time) => time > now - HOUR).length >= PER_HOUR) throw new Problem('too-many');
    if (sends.at(-1) > now - WAIT_BETWEEN) throw new Problem('too-soon');
    const ipCount = ipLimit.data()?.count ?? 0;
    const dayCount = dailyLimit.data()?.count ?? 0;
    if (ipCount >= PER_ADDRESS_AN_HOUR || dayCount >= ALL_PER_DAY) throw new Problem('too-many');
    transaction.set(byIp, { count: ipCount + 1, until: now + HOUR });
    transaction.set(byDay, { count: dayCount + 1, until: now + DAY });
    transaction.set(codeDoc, { hash: sha256(salt + code), salt, expires: now + CODE_LIVES, tries: 0, sends: [...sends, now], until: now + DAY });
  });

  await sendMail({
    to: email,
    subject: `${code} is your Policy Perfect code`,
    lines: ['Use this code to sign in and see your policies:', { code }, 'It works for 10 minutes. Do not share it with anyone, not even with us.', 'If you did not ask for it, you can ignore this email.'],
  });
};

/** A code works once, and only for a few tries. */
export const checkCode = async (email, code) => {
  // The wrong try has to be saved, so the transaction returns its answer instead of throwing it.
  const problem = await db.runTransaction(async (transaction) => {
    const saved = (await transaction.get(codeRef(email))).data();
    if (!saved?.hash || saved.expires < Date.now()) return 'old-code';
    if (saved.tries >= TRIES) return 'too-many-tries';
    if (!timingSafeEqual(Buffer.from(saved.hash), Buffer.from(sha256(saved.salt + code)))) {
      transaction.update(codeRef(email), { tries: saved.tries + 1 });
      return 'wrong-code';
    }
    transaction.update(codeRef(email), { hash: '', salt: '' });
    return '';
  });
  if (problem) throw new Problem(problem);
};
