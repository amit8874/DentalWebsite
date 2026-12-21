import assert from 'node:assert/strict';
import test from 'node:test';
import { classifyClinicQuestion } from '../services/clinicChat.js';
import { fallbackChatReply, localChatReply } from '../../src/data/clinicChatReplies.js';

test('dental pain routes to reception and booking in English, Hindi and Hinglish', () => {
  const cases = [
    ['I have severe dental pain', 'en'],
    ['My tooth hurts and I have no difficulty breathing', 'en'],
    ['मेरे दाँत में दर्द है।', 'hi'],
    ['Mere daant mein bahut dard hai', 'hi']
  ];
  for (const [message, expectedLanguage] of cases) {
    const reply = localChatReply(message, 'en');
    assert.equal(reply.language, expectedLanguage);
    assert.match(reply.text, /92084 30808/);
    assert.deepEqual(reply.actions, ['reception', 'booking']);
  }
});

test('explicit emergency signs take priority over ordinary tooth pain', () => {
  for (const message of [
    'My tooth hurts and I cannot breathe.',
    'My tooth hurts and the bleeding will not stop.',
    'दाँत में दर्द है और साँस लेने में दिक्कत हो रही है।'
  ]) {
    const reply = localChatReply(message, 'en');
    assert.match(reply.text, /emergency medical care|आपात चिकित्सा/u);
    assert.deepEqual(reply.actions, []);
  }
});

test('common questions and reception still work without the AI provider', () => {
  const practical = fallbackChatReply('What time are you open and where is your clinic?', 'en');
  assert.match(practical.text, /10 am–2 pm/);
  assert.match(practical.text, /2\/457, Vivek Khand 2/);
  assert.deepEqual(practical.actions, ['directions']);
  assert.deepEqual(fallbackChatReply('अपॉइंटमेंट कैसे बुक करें?', 'en').actions, ['booking']);
  const hindi = fallbackChatReply('क्या आप रूट कैनाल करते हैं और अपॉइंटमेंट कैसे लूँ?', 'en');
  assert.equal(hindi.language, 'hi');
  assert.deepEqual(hindi.actions, ['booking', 'root_canal']);
  assert.deepEqual(fallbackChatReply('Can I change my appointment?', 'en').actions, ['reception']);
  assert.deepEqual(fallbackChatReply('What will my consultation cost?', 'en').actions, ['reception']);
  assert.deepEqual(fallbackChatReply('A question about my records', 'en').actions, ['reception']);
});

test('the AI can classify dental pain without choosing an emergency response', async () => {
  const classifyAs = intent => () => Response.json({
    status: 'completed',
    output: [{ content: [{ type: 'output_text', text: JSON.stringify({ language: 'en', intents: [intent] }) }] }]
  });
  const options = { key: 'test-only', model: 'test-model', language: 'en' };
  const reply = await classifyClinicQuestion('My molar is aching', { ...options, fetcher: classifyAs('pain') });
  assert.deepEqual(reply.actions, ['reception', 'booking']);
  await assert.rejects(
    classifyClinicQuestion('I have dental pain', { ...options, fetcher: classifyAs('emergency') }),
    /Invalid clinic chat classification/
  );
});
