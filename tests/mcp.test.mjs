import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { handleMcpRequest } from '../worker/worker.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BIN = path.resolve(__dirname, '../bin/khalidnaami-mcp.mjs');
const FIXTURES = path.resolve(__dirname, './fixtures');
const MANIFEST_PATH = path.resolve(__dirname, '../manifest/mcp.json');

async function mockFetchJson(relPath) {
  const file = path.basename(relPath);
  return JSON.parse(fs.readFileSync(path.join(FIXTURES, file), 'utf-8'));
}

function runStdio(messages, extraArgs = []) {
  const input = messages.map((m) => JSON.stringify(m)).join('\n') + '\n';
  const r = spawnSync(process.execPath, [BIN, ...extraArgs], {
    input,
    encoding: 'utf-8',
    timeout: 10_000,
  });
  assert.equal(r.status, 0, r.stderr);
  return r.stdout
    .trim()
    .split('\n')
    .filter(Boolean)
    .map((line) => JSON.parse(line));
}

test('Manifest SHA-256 matches bin/khalidnaami-mcp.mjs', () => {
  const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf-8'));
  const expectedSha = crypto.createHash('sha256').update(fs.readFileSync(BIN)).digest('hex');
  assert.equal(manifest.transports.stdio.sha256, expectedSha);
  assert.equal(manifest.name, 'khalidnaami-mcp');
});

test('Stdio Code Mode: initialize, 2026-07-28 server/discover, 2 compact read-only tools (<800 tokens)', () => {
  const replies = runStdio([
    { jsonrpc: '2.0', id: 1, method: 'initialize', params: {} },
    { jsonrpc: '2.0', id: 2, method: 'server/discover', params: {} },
    { jsonrpc: '2.0', id: 3, method: 'tools/list', params: {} },
    { jsonrpc: '2.0', id: 4, method: 'resources/list', params: {} },
    { jsonrpc: '2.0', id: 5, method: 'prompts/list', params: {} },
  ]);

  assert.equal(replies.length, 5);
  assert.equal(replies[0].result.serverInfo.name, 'khalidnaami-mcp');
  assert.equal(replies[1].result.protocolVersion, '2026-07-28');
  assert.equal(replies[1].result.readOnly, true);

  const tools = replies[2].result.tools;
  assert.equal(tools.length, 2);
  assert.deepEqual(
    tools.map((t) => t.name),
    ['khalidnaami_search', 'khalidnaami_execute']
  );
  assert.ok(tools.every((t) => t.annotations.readOnlyHint === true));
  assert.ok(Math.ceil(JSON.stringify(tools).length / 4) < 800);
  assert.equal(replies[3].result.resources.length, 4);
  assert.equal(replies[4].result.prompts.length, 3);
});

test('Stdio Classic Mode exposes 6 individual read-only tools', () => {
  const [reply] = runStdio([{ jsonrpc: '2.0', id: 1, method: 'tools/list', params: {} }], ['--mode', 'classic']);
  assert.equal(reply.result.tools.length, 6);
  assert.ok(reply.result.tools.every((t) => t.annotations.readOnlyHint === true));
});

test('Remote Streamable HTTP Worker handles /mcp JSON-RPC, field projection, on-demand posts & retires /sse (410)', async () => {
  const sseRes = await handleMcpRequest(new Request('https://mcp.khalidnaami.com/sse'), mockFetchJson);
  assert.equal(sseRes.status, 410);

  const searchRes = await handleMcpRequest(
    new Request('https://mcp.khalidnaami.com/mcp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 2,
        method: 'tools/call',
        params: {
          name: 'khalidnaami_search',
          arguments: { query: 'polars', category: 'blog', limit: 3, fields: ['slug', 'title', 'url'] },
        },
      }),
    }),
    mockFetchJson
  );
  assert.equal(searchRes.status, 200);
  const body = await searchRes.json();
  assert.ok(body.result.structuredContent.totalMatches >= 1);
  assert.match(body.result.content[0].text, /<untrusted-data-[0-9a-f-]+>/);
});
