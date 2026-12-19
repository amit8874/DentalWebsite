import { classifyDemo, reply } from './reply.mjs';

const [mode, ...args] = process.argv.slice(2);
const input = args.join(' ');
const { OPENAI_API_KEY: key, OPENAI_MODEL: model } = process.env;

if (mode === '--ai-demo' && (!key || !model || !input)) {
  console.error('Set OPENAI_API_KEY and OPENAI_MODEL, then supply a fictional message.');
  process.exitCode = 1;
} else if (mode === '--ai-demo') {
  const result = await reply({ text: input }, text => classifyDemo(text, { key, model }));
  console.log(result.text);
  if (result.aiUnavailable) {
    console.error('AI preview unavailable. The assistant returned the clinic contact.');
    process.exitCode = 1;
  }
} else {
  const result = await reply(mode === '--select' ? { selection: input } : {});
  console.log(result.text);
  for (const option of result.menu ?? []) console.log(`  ${option.id}: ${option.title}`);
}
