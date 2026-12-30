/**
 * Writes account-api/dist, everything the AWS function needs: npm run build
 * Our code and the libraries become one file. Loading that takes about 1 second instead of 5,
 * and a customer waits for it when the function has been asleep.
 */
import { copyFile, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { build } from 'rolldown';

const at = (file) => fileURLToPath(new URL(file, import.meta.url));

await rm(at('dist'), { recursive: true, force: true });
await build({
  input: at('index.js'),
  platform: 'node',
  resolve: { mainFields: ['main', 'module'] },
  external: ['@google-cloud/storage'], // file storage, never used here
  output: { file: at('dist/index.mjs'), format: 'esm', codeSplitting: false, minify: true },
  onLog: (level, log, show) => { if (log.code !== 'EVAL') show(level, log); },
});
await copyFile(at('google.json'), at('dist/google.json')); // names only, no secret
