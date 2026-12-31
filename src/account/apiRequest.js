/** Make failures of the account API predictable without exposing backend internals. */
export const accountError = (code) =>
  Object.assign(new Error('The account service could not complete the request.'), { code });

/**
 * Preserve known, safe refusal codes; distinguish malformed/failed responses
 * from problems with a customer's email or verification code.
 */
export const readAccountResponse = async (response) => {
  let answer;
  try {
    answer = await response.json();
  } catch {
    throw accountError('service-unavailable');
  }
  if (!answer || typeof answer !== 'object' || Array.isArray(answer)) {
    throw accountError('service-unavailable');
  }
  if (!response.ok) {
    throw accountError(typeof answer.problem === 'string' ? answer.problem : 'service-unavailable');
  }
  return answer;
};

/** The fetcher argument allows network-free tests and does not change production behavior. */
export const accountRequest = async (url, action, values, fetcher = fetch) => {
  let response;
  try {
    response = await fetcher(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, ...values }),
      signal: AbortSignal.timeout(30000),
    });
  } catch {
    throw accountError('network');
  }
  return readAccountResponse(response);
};
