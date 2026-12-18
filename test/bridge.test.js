import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const bridge = fileURLToPath(new URL('../index.js', import.meta.url));

// A stand-in for Relaycade's server: JSON for most calls, server-sent events for one, nothing for notifications.
function fakeServer() {
  const seen = [];
  const server = createServer((req, res) => {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      const message = JSON.parse(body);
      seen.push({message, auth: req.headers.authorization, accept: req.headers.accept});
      if (message.id === undefined) return res.writeHead(202).end();
      if (message.method === 'broken') return res.writeHead(500).end();
      if (message.method === 'stream') {
        res.writeHead(200, {'Content-Type': 'text/event-stream'});
        return res.end('event: message\ndata: ' + JSON.stringify({jsonrpc: '2.0', id: message.id, result: {streamed: true}}) + '\n\n');
      }
      res.writeHead(200, {'Content-Type': 'application/json'});
      res.end(JSON.stringify({jsonrpc: '2.0', id: message.id, result: {method: message.method}}));
    });
  });
  return new Promise(resolve => server.listen(0, '127.0.0.1', () => resolve({server, seen, url: 'http://127.0.0.1:' + server.address().port + '/mcp'})));
}

function run(url, lines, env = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [bridge], {env: {...process.env, RELAYCADE_MCP_URL: url, RELAYCADE_TOKEN: '', ...env}});
    let out = '';
    child.stdout.on('data', chunk => out += chunk);
    child.on('error', reject);
    child.on('close', () => resolve(out.trim().split('\n').filter(Boolean).map(line => JSON.parse(line))));
    child.stdin.end(lines.map(line => typeof line === 'string' ? line : JSON.stringify(line)).join('\n') + '\n');
  });
}

test('passes requests through in order and stays quiet for notifications', async () => {
  const {server, seen, url} = await fakeServer();
  const out = await run(url, [
    {jsonrpc: '2.0', id: 1, method: 'initialize', params: {}},
    {jsonrpc: '2.0', method: 'notifications/initialized'},
    {jsonrpc: '2.0', id: 2, method: 'tools/list'},
    {jsonrpc: '2.0', id: 3, method: 'stream'},
  ]);
  server.close();
  assert.deepEqual(out, [
    {jsonrpc: '2.0', id: 1, result: {method: 'initialize'}},
    {jsonrpc: '2.0', id: 2, result: {method: 'tools/list'}},
    {jsonrpc: '2.0', id: 3, result: {streamed: true}},
  ]);
  assert.equal(seen.length, 4);
  assert.equal(seen[0].auth, undefined);
  assert.match(seen[0].accept, /application\/json/);
});

test('sends the agent token only when one is set', async () => {
  const {server, seen, url} = await fakeServer();
  await run(url, [{jsonrpc: '2.0', id: 1, method: 'tools/list'}], {RELAYCADE_TOKEN: 'rca_example'});
  server.close();
  assert.equal(seen[0].auth, 'Bearer rca_example');
});

test('answers with a JSON-RPC error when the server fails or the input is not JSON', async () => {
  const {server, url} = await fakeServer();
  const out = await run(url, ['not json', {jsonrpc: '2.0', id: 7, method: 'broken'}]);
  server.close();
  assert.equal(out[0].error.code, -32700);
  assert.equal(out[1].id, 7);
  assert.equal(out[1].error.code, -32603);
});

test('answers with a JSON-RPC error when the server cannot be reached', async () => {
  const out = await run('http://127.0.0.1:9/mcp', [{jsonrpc: '2.0', id: 'a', method: 'ping'}]);
  assert.equal(out[0].id, 'a');
  assert.match(out[0].error.message, /Could not reach Relaycade/);
});
