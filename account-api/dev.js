/** Runs the function on this computer, against the local test database: node dev.js, or node dev.js ./dist/index.mjs */
import { createServer } from 'node:http';

process.env.FIRESTORE_EMULATOR_HOST ??= '127.0.0.1:8080';
process.env.FIREBASE_AUTH_EMULATOR_HOST ??= '127.0.0.1:9099';
const { handler } = await import(process.argv[2] ?? './index.js');

const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'content-type' };

createServer(async (request, response) => {
  if (request.method === 'OPTIONS') return response.writeHead(204, CORS).end();
  const chunks = await Array.fromAsync(request);
  const body = Buffer.concat(chunks).toString();
  if (request.url === '/reminders') return response.writeHead(200, CORS).end(JSON.stringify(await handler({ task: 'reminders' })));
  const sourceIp = request.headers['x-test-ip'] ?? '127.0.0.1';
  const result = await handler({ body, requestContext: { http: { method: request.method, sourceIp } } });
  return response.writeHead(result.statusCode, { ...result.headers, ...CORS }).end(result.body);
}).listen(5195, '127.0.0.1', () => console.log('http://127.0.0.1:5195'));
