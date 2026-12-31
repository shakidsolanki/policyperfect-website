import test from 'node:test';
import assert from 'node:assert/strict';
import { pages } from '../src/data/pages.js';
import { oldPaths } from '../src/data/products.js';

test('the legacy login link follows the customer account switch, including after CMS updates', () => {
  const initial = pages.account.on;
  try {
    for (const enabled of [false, true, false]) {
      pages.account.on = enabled;
      const redirects = Object.fromEntries(Object.entries(oldPaths));
      assert.equal(redirects['/login'], enabled ? '/my-policies' : '/contact-us');
      assert.equal(redirects['/dashboard'], '/contact-us');
    }
  } finally {
    pages.account.on = initial;
  }
});
