import { test } from 'node:test';
import assert from 'node:assert/strict';
import { submitBatches } from '../scripts/indexnow-client.mjs';

const host = 'example.org';
const config = {
  host, key: '0123456789', keyLocation: 'https://example.org/0123456789.txt',
  endpoint: 'https://indexnow.example/indexnow',
};
const urls = Array.from({ length: 60 }, (_, n) => 'https://example.org/' + n + '/');

function simulate(...results) {
  const calls = [], waits = [];
  return {
    calls, waits,
    request: async (endpoint, options) => {
      calls.push({ endpoint, ...options });
      const result = results.shift();
      if (result instanceof Error) throw result;
      return typeof result === 'number' ? new Response(null, {status:result}) : result;
    },
    sleep: async delay => { waits.push(delay); },
  };
}

test('one JSON request for all changed URLs; no request for an empty diff', async () => {
  const mock = simulate(200);
  await submitBatches([], config, mock);
  await submitBatches(urls, config, mock);
  assert.equal(mock.calls.length, 1);
  const [call] = mock.calls;
  assert.equal(call.endpoint, config.endpoint);
  assert.equal(call.method, 'POST');
  assert.match(call.headers['Content-Type'], /^application\/json/);
  assert.deepEqual(JSON.parse(call.body), { host, key: config.key, keyLocation: config.keyLocation, urlList: urls });
});

test('split at 10,000 and do not retry a pending 202', async () => {
  const mock = simulate(202, 200);
  const full = Array.from({ length: 10001 }, (_, n) => 'https://example.org/' + n + '/');
  await submitBatches(full, config, mock);
  const batches = mock.calls.map(call => JSON.parse(call.body).urlList);
  assert.deepEqual(batches.map(b => b.length), [10000, 1]);
  assert.deepEqual(batches.flat(), full);
});

test('retry identical POST after timeout, 429 with Retry-After and server error', async () => {
  const mock = simulate(new DOMException('Timeout', 'TimeoutError'),
    new Response(null, {status:429, headers:{'Retry-After':'45'}}), 503, 200);
  await submitBatches(urls, config, mock);
  assert.deepEqual(mock.waits, [5000, 45000, 20000]);
  assert.equal(new Set(mock.calls.map(call => call.body)).size, 1);
});

test('stop on permanent errors and surface status without echoing remote input', async () => {
  for (const status of [400,403,422]) {
    const mock = simulate(new Response('untrusted', {status}));
    await assert.rejects(submitBatches(urls, config, mock), new RegExp('HTTP ' + status + '$'));
    assert.equal(mock.calls.length, 1);
  }
});

test('cap transient failures and do not ignore long server cooldowns', async () => {
  const mock = simulate(503, 503, 503, 503);
  await assert.rejects(submitBatches(urls, config, mock), /4 attempt.*HTTP 503/);
  assert.equal(mock.calls.length, 4);
  const busy = simulate(new Response(null, {status:429,headers:{'Retry-After':'3600'}}));
  await assert.rejects(submitBatches(urls, config, busy), /HTTP 429/);
  assert.equal(busy.calls.length, 1);
});
