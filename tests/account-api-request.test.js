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
