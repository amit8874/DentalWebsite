import express from 'express';
import { classifyClinicQuestion } from '../services/clinicChat.js';
import { clinicChatMaxLength, fallbackChatReply, localChatReply } from '../../src/data/clinicChatReplies.js';

export function createClinicChatRouter(env = process.env, fetcher = fetch) {
  const router = express.Router();
  const key = env.OPENAI_API_KEY;
  const model = env.OPENAI_MODEL || 'gpt-4.1-mini';
  // Keep a hard request ceiling per server process even when the endpoint is called directly.
  const limits = [
    { duration: 60_000, max: 20, used: 0, resetsAt: 0 },
    { duration: 86_400_000, max: 250, used: 0, resetsAt: 0 }
  ];

  router.use((req, res, next) => {
    res.set('Cache-Control', 'no-store');
    const origin = req.get('origin');
    const expectedHost = req.get('host');
    if (req.get('sec-fetch-site') === 'cross-site' ||
        (origin && origin !== `https://${expectedHost}` && origin !== `http://${expectedHost}`)) {
      return res.sendStatus(403);
    }
    next();
  });

  router.post('/', express.json({ limit: '4kb' }), async (req, res) => {
    const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
    const language = req.body?.language === 'hi' ? 'hi' : 'en';
    if (!message || message.length > clinicChatMaxLength) return res.sendStatus(400);
    const immediate = localChatReply(message, language);
    if (immediate) return res.json(immediate);

    const fallback = () => fallbackChatReply(message, language);
    if (!key) return res.status(503).json(fallback());

    const now = Date.now();
    for (const limit of limits) {
      if (now >= limit.resetsAt) {
        limit.used = 0;
        limit.resetsAt = now + limit.duration;
      }
      if (limit.used >= limit.max) {
        return res.set('Retry-After', String(Math.ceil((limit.resetsAt - now) / 1000)))
          .status(429).json(fallback());
      }
    }
    for (const limit of limits) limit.used += 1;

    try {
      return res.json(await classifyClinicQuestion(message, { key, model, language, fetcher }));
    } catch (error) {
      // Record a bounded reason without patient text or the provider response body.
      const reason = error.name === 'TimeoutError' ? 'timeout'
        : /^OpenAI HTTP \d{3}$/.test(error.message) ? error.message
        : 'network or invalid response';
      console.warn('Clinic website chat used a fallback:', reason);
      return res.status(503).json(fallback());
    }
  });

  router.use((error, req, res, next) => {
    if (error.type === 'entity.too.large') return res.sendStatus(413);
    if (error.type === 'entity.parse.failed') return res.sendStatus(400);
    next(error);
  });

  return router;
}
