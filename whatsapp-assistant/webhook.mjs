import { createHmac, timingSafeEqual } from 'node:crypto';
import { createServer } from 'node:http';
import { pathToFileURL } from 'node:url';
import { classifyDemo } from './reply.mjs';
import { buildSandboxReplies } from './sandbox.mjs';

export function createWebhook(env = process.env, fetcher = fetch) {
  const {
    META_APP_SECRET: secret, META_VERIFY_TOKEN: verifyToken, META_ACCESS_TOKEN,
    META_TEST_PHONE_ID, META_TEST_RECIPIENT,
    META_PILOT_ENABLED, META_PILOT_WABA_ID, META_PILOT_PHONE_ID, META_PILOT_SENDER, META_PILOT_ACCESS_TOKEN,
    META_GRAPH_VERSION: version = 'v27.0', OPENAI_API_KEY: key, OPENAI_MODEL: model,
  } = env;
  const pilot = META_PILOT_ENABLED === 'true';
  // Run one sender route at a time so the sandbox cannot answer a pilot reply.
  const token = pilot ? META_PILOT_ACCESS_TOKEN : META_ACCESS_TOKEN;
  const testPhoneId = pilot ? META_PILOT_PHONE_ID : META_TEST_PHONE_ID;
  const testRecipient = pilot ? META_PILOT_SENDER : META_TEST_RECIPIENT;
  const configured = Boolean(secret && verifyToken && token && /^\d+$/.test(testPhoneId ?? '') &&
    /^\d{7,15}$/.test(testRecipient ?? '') && /^v\d+\.0$/.test(version) &&
    (!pilot || (/^\d+$/.test(META_PILOT_WABA_ID ?? '') && key && model)));
  const classify = key && model ? text => classifyDemo(text, { key, model, fetcher }) : undefined;
  const mode = pilot ? 'pilot' : 'sandbox';
  // Run a single instance. Restarting clears its retry history.
  const seen = new Map();
  const pending = new Map();

  async function sendOnce({ inboundId, payload }) {
    const now = Date.now();
    for (const [id, expires] of seen) if (expires <= now) seen.delete(id);
    if (seen.has(inboundId)) return;
    if (pending.has(inboundId)) return pending.get(inboundId);
    const sending = (async () => {
      const response = await fetcher(`https://graph.facebook.com/${version}/${testPhoneId}/messages`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(8000),
      });
      if (!response.ok) {
        const details = await response.json().catch(() => ({}));
        const { code, error_subcode: subcode } = details.error ?? {};
        console.warn('WhatsApp Graph API rejected automated reply', {
          mode,
          status: response.status,
          code: Number.isInteger(code) ? code : undefined,
          subcode: Number.isInteger(subcode) ? subcode : undefined,
        });
        throw new Error('WhatsApp rejected the reply');
      }
      console.info('WhatsApp accepted automated reply', { mode, type: payload.type });
      seen.set(inboundId, now + 24 * 60 * 60 * 1000);
    })();
    pending.set(inboundId, sending);
    try {
      await sending;
    } finally {
      pending.delete(inboundId);
    }
  }

  return createServer(async (request, response) => {
    const url = new URL(request.url, 'http://localhost');
    const finish = (status, body = '') => response.writeHead(status, {
      'Content-Type': 'text/plain; charset=utf-8',
    }).end(body);

    if (url.pathname === '/healthz' && request.method === 'GET') {
      return finish(200, 'ok');
    }
    if (url.pathname !== '/webhook') return finish(404);
    if (!configured) return finish(503);
    if (request.method === 'GET') {
      const challenge = url.searchParams.get('hub.challenge');
      if (url.searchParams.get('hub.mode') === 'subscribe' && challenge &&
          matches(url.searchParams.get('hub.verify_token'), verifyToken)) {
        return finish(200, challenge);
      }
      return finish(403);
    }
    if (request.method !== 'POST') return finish(405);

    const parts = [];
    let length = 0;
    let event;
    try {
      for await (const chunk of request) {
        length += chunk.length;
        if (length > 256 * 1024) return finish(413);
        parts.push(chunk);
      }
      const body = Buffer.concat(parts);
      const signature = 'sha256=' + createHmac('sha256', secret).update(body).digest('hex');
      if (!matches(request.headers['x-hub-signature-256'], signature)) {
        console.warn('WhatsApp webhook signature validation failed');
        return finish(401);
      }
      event = JSON.parse(body.toString('utf8'));
      if (!event || typeof event !== 'object' || Array.isArray(event)) return finish(400);
    } catch {
      return finish(400);
    }
    try {
      const replies = await buildSandboxReplies(event, {
        testPhoneId, testRecipient, classify,
        wabaId: pilot ? META_PILOT_WABA_ID : undefined,
        replyPrefix: pilot ? '[AI pilot] ' : ''
      });
      console.info('Verified WhatsApp webhook', { mode, replies: replies.length });
      for (const message of replies) await sendOnce(message);
      return finish(200);
    } catch {
      return finish(502);
    }
  });
}

function matches(candidate, expected) {
  if (typeof candidate !== 'string') return false;
  const actual = Buffer.from(candidate);
  const target = Buffer.from(expected);
  return actual.length === target.length && timingSafeEqual(actual, target);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  createWebhook().listen(process.env.PORT || 10000, '0.0.0.0');
}
