# Customer account Lambda

Use the repository root and the account-api source from the same revision. Install dependencies inside account-api with `npm ci`. Use `npm run build` to compile the bundled entry point and test it in a temporary directory. Use `npm run package` on a machine with Node 24 or 26 and the zip command to build, check and write `dist/account-api.zip`. Neither command publishes anything.

The archive must contain only `index.mjs` and the external account configuration `google.json` at its root. The handler is `index.handler`. Uploading raw source with node_modules can fail at startup when a CommonJS dependency attempts to load jose. The isolated test runs with `--no-experimental-require-module`, rejects two invalid requests locally and never needs a real email address or cloud credential.

Before review, confirm the live frontend's function URL, the AWS region and target function, deployment source, handler, runtime and deployed code hash. Retain the previous package and version for rollback. Check the email-code flow and scheduled reminders separately in staging. Do not put SMTP passwords or private keys into the archive.
