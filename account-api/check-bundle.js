/** Cold-start only the two files allowed in the Lambda package, outside node_modules. */
import process from 'node:process';
import { execFileSync } from 'node:child_process';
import { copyFile, mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const dist = fileURLToPath(new URL('./dist/', import.meta.url));
const scratch = await mkdtemp(join(tmpdir(), 'policyperfect-account-'));
try {
  const files = ['index.mjs', 'google.json'];
  for (const file of files) await copyFile(join(dist, file), join(scratch, file));
  const config = JSON.parse(await readFile(join(scratch, 'google.json'), 'utf8'));
  assert.equal(config.type, 'external_account');
  assert.ok(!config.private_key);
  // Unbundled Firebase dependencies may throw ERR_REQUIRE_ESM with this flag.
  // Invalid input stops before any database lookup, token generation or email.
  execFileSync(process.execPath, ['--no-experimental-require-module', '--input-type=module', '-e', `
    import assert from 'node:assert/strict';
    import { handler } from './index.mjs';
    const requestContext = { http: { method: 'POST', sourceIp: '127.0.0.1' } };
    for (const [input, problem] of [
      [{ action: 'send', email: 'invalid' }, 'email'],
      [{ action: 'verify', email: 'test@example.invalid', code: 'invalid' }, 'wrong-code'],
    ]) {
      const response = await handler({ requestContext, body: JSON.stringify(input) });
      assert.equal(response.statusCode, 400);
      assert.equal(response.headers['Cache-Control'], 'no-store');
      assert.deepEqual(JSON.parse(response.body), { problem });
    }
  `], {
    cwd: scratch, stdio: 'inherit', timeout: 20000,
    env: { FIRESTORE_EMULATOR_HOST: '127.0.0.1:1', FIREBASE_AUTH_EMULATOR_HOST: '127.0.0.1:1', MAIL_HOST: '127.0.0.1', MAIL_PORT: '1' },
  });
  if (process.argv.includes('--zip')) {
    // Always start a fresh archive so no earlier index.js or node_modules can survive.
    execFileSync('zip', ['-q', '-X', 'account-api.zip', ...files], { cwd: scratch });
    await copyFile(join(scratch, 'account-api.zip'), join(dist, 'account-api.zip'));
  }
  console.log('Lambda bundle started successfully and rejected invalid input.');
} finally {
  await rm(scratch, { recursive: true, force: true });
}
