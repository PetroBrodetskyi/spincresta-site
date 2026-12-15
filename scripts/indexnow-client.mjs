import { setTimeout as wait } from 'node:timers/promises';

const MAX_ATTEMPTS = 4;
const MAX_BATCH_SIZE = 10_000;

function retryDelay(value, attempt) {
  const backoff = 5_000 * 2 ** (attempt - 1);
  if (!value) return backoff;
  const delay = /^\d+$/.test(value) ? Number(value) * 1000 : Date.parse(value) - Date.now();
  return Number.isFinite(delay) ? Math.max(backoff, delay) : backoff;
}

async function sendBatch(endpoint, payload, request, sleep) {
  const body = JSON.stringify(payload);
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    let response;
    let reason;
    try {
      response = await request(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
        body,
        redirect: 'error',
        signal: AbortSignal.timeout(30_000),
      });
    } catch (error) {
      reason = error.cause?.code || error.name;
    }
    if (response) {
      await response.body?.cancel().catch(() => {});
      if (response.status === 200 || response.status === 202) return response.status;
      reason = 'HTTP ' + response.status;
      if (![408, 429].includes(response.status) && response.status < 500) {
        throw new Error('IndexNow rejected the request: ' + reason);
      }
    }
    const delay = retryDelay(response?.headers.get('retry-after'), attempt);
    // Never retry earlier than the server allows or run beyond the CI budget.
    if (attempt === MAX_ATTEMPTS || delay > 300_000) {
      throw new Error(`IndexNow failed after ${attempt} attempt(s): ${reason}; retry delay ${delay / 1000}s`);
    }
    console.warn(`IndexNow: ${reason}, retrying in ${delay / 1000}s (attempt ${attempt + 1}/${MAX_ATTEMPTS})`);
    await sleep(delay);
  }
}

export async function submitBatches(urls, { endpoint, host, key, keyLocation, delayMs = 100 },
  { request = fetch, sleep = wait } = {}) {
  for (let i = 0; i < urls.length; i += MAX_BATCH_SIZE) {
    if (i && delayMs > 0) await sleep(delayMs);
    const urlList = urls.slice(i, i + MAX_BATCH_SIZE);
    const status = await sendBatch(endpoint, { host, key, keyLocation, urlList }, request, sleep);
    console.log(`IndexNow HTTP ${status}: submitted ${urlList.length} URLs${status === 202 ? ' (key validation pending)' : ''}`);
  }
}
