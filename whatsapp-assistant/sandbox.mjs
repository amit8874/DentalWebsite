import { reply } from './reply.mjs';

export async function buildSandboxReplies(event, { testPhoneId, testRecipient, classify, wabaId, replyPrefix = '' }) {
  if (!testPhoneId || !testRecipient || event.object !== 'whatsapp_business_account') return [];

  const replies = [];
  for (const entry of event.entry ?? []) {
    if (wabaId && entry.id !== wabaId) continue;
    for (const change of entry.changes ?? []) {
      const value = change.value;
      if (change.field !== 'messages' || value?.metadata?.phone_number_id !== testPhoneId) continue;

      for (const message of value.messages ?? []) {
        if (!message.id || message.from !== testRecipient) continue;
        const text = message.type === 'text' ? message.text?.body : undefined;
        const selection = message.type === 'interactive' && message.interactive?.type === 'list_reply'
          ? message.interactive.list_reply?.id
          : undefined;
        if (!text && !selection) continue;

        const answer = await reply({ text, selection }, classify);
        const answerText = `${replyPrefix}${answer.text}`;
        const recipient = {
          messaging_product: 'whatsapp',
          recipient_type: 'individual',
          to: testRecipient,
        };
        const payload = answer.menu
          ? {
              ...recipient,
              type: 'interactive',
              interactive: {
                type: 'list',
                body: { text: answerText },
                action: { button: 'Clinic options', sections: [{ title: 'Clinic help', rows: answer.menu }] },
              },
            }
          : { ...recipient, type: 'text', text: { body: answerText, preview_url: false } };
        replies.push({ inboundId: message.id, payload });
      }
    }
  }
  return replies;
}
