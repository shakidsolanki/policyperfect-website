/** Asks the function in account-api for things only the office may do. `idToken` proves who asks. */
const API = import.meta.env.DEV ? 'http://127.0.0.1:5195' : __ACCOUNT_API__;

// Sent as plain text, so that the browser does not ask for permission first. That saves one trip.
export const askOffice = async (action, values) => {
  const response = await fetch(API, { method: 'POST', body: JSON.stringify({ action, ...values }), signal: AbortSignal.timeout(30000) });
  const answer = await response.json();
  if (!response.ok) throw Object.assign(new Error(`The server refused: ${action}`), { code: answer.problem, detail: answer.detail });
  return answer;
};
