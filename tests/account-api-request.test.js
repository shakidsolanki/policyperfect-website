import test from 'node:test';
import assert from 'node:assert/strict';
import { accountRequest, readAccountResponse } from '../src/account/apiRequest.js';

const response = (body, status = 200) => ({
  ok: status >= 200 && status < 300,
  json: async () => body,
});

test('successful account response is returned unchanged', async () => {
  assert.deepEqual(await readAccountResponse(response({ token: 'test-token' })), { token: 'test-token' });
});

test('known API refusal code is preserved', async () => {
  await assert.rejects(readAccountResponse(response({ problem: 'wrong-code' }, 400)),
    (error) => error.code === 'wrong-code');
});

test('non-JSON response is reported as service unavailable', async () => {
  await assert.rejects(readAccountResponse({ ok: false, json: async () => { throw new SyntaxError('HTML returned'); } }),
    (error) => error.code === 'service-unavailable');
});

test('empty response is not mistaken for a successful sign-in', async () => {
  await assert.rejects(readAccountResponse(response(null)), (error) => error.code === 'service-unavailable');
});

test('network error is identified separately', async () => {
  await assert.rejects(accountRequest('https://example.invalid', 'send', { email: 'test@example.com' }, async () => {
    throw new TypeError('Failed to fetch');
  }), (error) => error.code === 'network');
});

test('request keeps action and values in JSON POST', async () => {
  let called;
  const got = await accountRequest('https://example.invalid', 'send', { email: 'test@example.com' }, async (url, options) => {
    called = { url, options };
    return response({});
  });
  assert.deepEqual(got, {});
  assert.equal(called.url, 'https://example.invalid');
  assert.equal(called.options.method, 'POST');
  assert.deepEqual(JSON.parse(called.options.body), { action: 'send', email: 'test@example.com' });
});

test('the send request works without AbortSignal.timeout and keeps an abort signal', async () => {
  const original = AbortSignal.timeout;
  try {
    AbortSignal.timeout = undefined;
    const result = await accountRequest('https://example.invalid', 'send', {}, async (_, { signal }) => {
      assert.ok(signal instanceof AbortSignal);
      return response({});
    });
    assert.deepEqual(result, {});
  } finally {
    AbortSignal.timeout = original;
  }
});

test('a too-soon refusal survives so the customer can enter an existing code', async () => {
  await assert.rejects(accountRequest('https://example.invalid', 'send', {}, async () =>
    response({ problem: 'too-soon' }, 400)), { code: 'too-soon' });
});

test('a verify response must carry a nonempty token', async () => {
  for (const bad of [{}, { token: 13 }, { token: ' ' }, { problem: 'failed' }]) {
    await assert.rejects(accountRequest('https://example.invalid', 'verify', {}, async () =>
      response(bad)), { code: 'service-unavailable' });
  }
  const got = await accountRequest('https://example.invalid', 'verify', {}, async () =>
    response({ token: 'valid-test-token' }));
  assert.equal(got.token, 'valid-test-token');
});

test('unexpected errors cannot pass server details into the sign-in form', async () => {
  for (const problem of ['internal details', 'constructor', '__proto__', 'failed']) {
    await assert.rejects(readAccountResponse(response({ problem }, 500)), { code: 'service-unavailable' });
  }
});

test('an interrupted request is not retried and the deadline timer is released', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  let calls = 0;
  const pending = accountRequest('https://example.invalid', 'send', {}, async (_, { signal }) => {
    calls += 1;
    return new Promise((_, reject) => signal.addEventListener('abort', () => reject(new Error('timeout'))));
  });
  t.mock.timers.tick(30000);
  await assert.rejects(pending, { code: 'network' });
  assert.equal(calls, 1);
});
