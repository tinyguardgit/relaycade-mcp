#!/usr/bin/env node
// relaycade-mcp: a stdio bridge to Relaycade's remote MCP server.
// It reads JSON-RPC messages from stdin, one per line, sends each to the server over HTTP,
// and writes the server's answers to stdout, one per line. Logs go to stderr only.
import {createInterface} from 'node:readline';

const url = process.env.RELAYCADE_MCP_URL || 'https://relaycade.com/mcp';
const token = (process.env.RELAYCADE_TOKEN || '').trim();
const version = '1.1.1';

const write = message => process.stdout.write(JSON.stringify(message) + '\n');
const fail = (id, message) => write({jsonrpc: '2.0', id, error: {code: -32603, message}});

async function forward(line) {
  let message;
  try {
    message = JSON.parse(line);
  } catch {
    return write({jsonrpc: '2.0', id: null, error: {code: -32700, message: 'Parse error: send one JSON-RPC message per line.'}});
  }
  const id = message && typeof message === 'object' && !Array.isArray(message) ? message.id : undefined;
  const headers = {
    'Content-Type': 'application/json',
    Accept: 'application/json, text/event-stream',
    'User-Agent': 'relaycade-mcp/' + version,
  };
  if (token) headers.Authorization = 'Bearer ' + token;
  let response;
  try {
    response = await fetch(url, {method: 'POST', headers, body: JSON.stringify(message), signal: AbortSignal.timeout(120000)});
  } catch (error) {
    console.error('relaycade-mcp: could not reach ' + url + ': ' + error.message);
    if (id !== undefined && id !== null) fail(id, 'Could not reach Relaycade. Check the connection and try again.');
    return;
  }
  const text = await response.text();
  if (!text.trim()) {
    if (!response.ok && id !== undefined && id !== null) fail(id, 'Relaycade answered with HTTP ' + response.status + '.');
    return;
  }
  const type = response.headers.get('content-type') || '';
  const bodies = type.includes('text/event-stream')
    ? text.split(/\r?\n/).filter(l => l.startsWith('data:')).map(l => l.slice(5).trim()).filter(Boolean)
    : [text];
  for (const body of bodies) {
    try {
      write(JSON.parse(body));
    } catch {
      if (id !== undefined && id !== null) fail(id, 'Relaycade answered with HTTP ' + response.status + ' and no JSON-RPC message.');
    }
  }
}

// Answers keep the order of the requests.
let queue = Promise.resolve();
const input = createInterface({input: process.stdin, crlfDelay: Infinity});
input.on('line', line => {
  if (line.trim()) queue = queue.then(() => forward(line));
});
input.on('close', () => queue.then(() => process.exit(0)));
