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
  if (!response.ok || Object.hasOwn(answer, 'problem')) {
    const known = ['email', 'mobile', 'name', 'old-code', 'wrong-code', 'too-many-tries',
      'too-soon', 'too-many', 'office-email', 'signed-out'];
    throw accountError(known.includes(answer.problem) ? answer.problem : 'service-unavailable');
  }
  return answer;
};

/** Keep the deadline while reading the body, including on devices without AbortSignal.timeout. */
export const accountRequest = async (url, action, values, fetcher = fetch) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 30000);
  try {
    let response;
    try {
      response = await fetcher(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, ...values }),
        signal: controller.signal,
      });
    } catch {
      throw accountError('network');
    }
    const answer = await readAccountResponse(response);
    if (action === 'verify' && (typeof answer.token !== 'string' || !answer.token.trim())) {
      throw accountError('service-unavailable');
    }
    return answer;
  } finally {
    clearTimeout(timer);
  }
};
