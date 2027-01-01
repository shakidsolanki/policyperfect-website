import { auth } from './firebase.js';
import { cleanDetails, cleanEmail, saveAccount, userFor } from './accounts.js';
import { mailAboutLead, mailMissedLeads, sendTestMail } from './alerts.js';
import { checkCode, sendCode } from './codes.js';
import { Problem } from './problem.js';
import { sendReminders } from './reminders.js';
import { findVehicle, forgetVehicle, saveVehicleKey, vehicleHistory } from './vehicle.js';
import { warmUp } from './warm.js';

const actions = {
  ready: async () => {
    await warmUp();
    return {};
  },

  send: async ({ email }, ip) => {
    await sendCode(cleanEmail(email), ip);
    return {};
  },

  /** Name and mobile number come along when someone makes a new account. */
  verify: async ({ email: typed, code, details }) => {
    const email = cleanEmail(typed);
    const person = details && cleanDetails(details);
    if (typeof code !== 'string' || !/^\d{6}$/.test(code)) throw new Problem('wrong-code');
    await checkCode(email, code);
    const uid = await userFor(email);
    if (person) await saveAccount(uid, email, person);
    return { token: await auth.createCustomToken(uid) };
  },

  /** For someone who signed in first and gives name and mobile number afterwards. */
  details: async ({ idToken, details }) => {
    const person = cleanDetails(details ?? {});
    const user = await auth.verifyIdToken(String(idToken)).catch(() => { throw new Problem('signed-out'); });
    if (!user.email_verified) throw new Problem('signed-out');
    await saveAccount(user.uid, user.email, person);
    return {};
  },

  /** The website says that it has saved a form. Nothing about the form is told back. */
  enquiry: async ({ id }) => {
    await mailAboutLead(id);
    return {};
  },

  /** The ones below are for the admin panel. */
  'alert-test': async (values) => ({ emails: await sendTestMail(values) }),

  vehicle: findVehicle,
  'vehicle-history': async (values) => ({ searches: await vehicleHistory(values) }),
  'vehicle-forget': async (values) => {
    await forgetVehicle(values);
    return {};
  },
  'vehicle-key': async (values) => {
    await saveVehicleKey(values);
    return {};
  },
};

const answer = (statusCode, body) => ({ statusCode, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }, body: JSON.stringify(body) });

/** Called by the website over HTTP, and once a day by the schedule with { task: 'reminders' }. */
export const handler = async (event) => {
  // Only someone with access to the AWS account can send an event without `requestContext`.
  if (!event.requestContext) {
    if (event.task !== 'reminders') throw new Error('Unknown task');
    await mailMissedLeads().catch((error) => console.error('Missed enquiries were not mailed:', error));
    const count = await sendReminders();
    console.log('Reminders:', JSON.stringify(count));
    return count;
  }
  try {
    const { action, ...values } = JSON.parse((event.isBase64Encoded ? Buffer.from(event.body, 'base64').toString() : event.body) || '{}');
    if (event.requestContext.http.method !== 'POST' || !Object.hasOwn(actions, action)) return answer(400, { problem: 'failed' });
    return answer(200, await actions[action](values, event.requestContext.http.sourceIp));
  } catch (error) {
    if (error instanceof Problem) return answer(400, { problem: error.code, detail: error.detail });
    console.error(error);
    return answer(500, { problem: 'failed' });
  }
};
