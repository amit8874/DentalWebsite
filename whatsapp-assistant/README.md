# Clinic WhatsApp assistant

This local prototype uses the clinic's published links and confirmed seasonal
hours. The menu routes patients to PappyJoe, the treatment pages, clinic hours,
Maps or the clinic phone number. Eye prosthesis uses the website's existing
maxillofacial page.

## Preview

From the website repository root, run these commands with Node 22 or later.

    node whatsapp-assistant/demo.mjs
    node whatsapp-assistant/demo.mjs --select booking
    node whatsapp-assistant/demo.mjs --select treatments

The optional AI preview classifies free-form text in English, Hindi or Hinglish.
The app builds the final reply from clinic information and sends unclear or
personal questions to the clinic phone number. Replies are currently in English.

Set OPENAI_API_KEY and OPENAI_MODEL in your environment. Use only fictional
messages for this preview.

    node whatsapp-assistant/demo.mjs --ai-demo "Clinic kahan hai aur shaam ko kab tak khula hai?"

## Rollout

1. Set up a Meta Cloud API test number and add an internal test recipient.
2. Deploy an HTTPS webhook with signature validation and message-ID
   deduplication. Convert the menu into a WhatsApp interactive list and connect
   its selections to the reply logic.
3. Verify delivery and PappyJoe routing on the test number, and decide how staff
   should take over conversations. The prototype displays the clinic phone
   number for staff requests.
4. Agree on how to handle patient messages and test those controls before
   enabling AI on real conversations. Confirm how the clinic's existing number
   and staff's WhatsApp workflow will work before connecting it.

## Render test service

Create a separate Node web service on the sandbox branch. Use
`whatsapp-assistant` as the root directory, `node --check webhook.mjs` as the
build command, `node webhook.mjs` as the start command, and `/healthz` as the
health check path. Run a single instance for the internal test.

Add these values in the service's **Environment** tab, then select **Save and
deploy**. Keep secret values in Render.

| Variable | Value |
| --- | --- |
| `META_APP_SECRET` | The Meta app secret from App Settings |
| `META_VERIFY_TOKEN` | A random secret you generate and also enter when configuring the callback in Meta |
| `META_ACCESS_TOKEN` | A token scoped to the Meta test messaging account |
| `META_TEST_PHONE_ID` | The test sender's Phone Number ID |
| `META_TEST_RECIPIENT` | The verified internal recipient number, digits only with country code |
| `OPENAI_API_KEY` | A project API key created in the OpenAI API dashboard |
| `OPENAI_MODEL` | The model ID enabled in that project |

In Meta, set the callback to the Render service URL followed by `/webhook`,
enter the same verify token, and subscribe to `messages`. From the verified
recipient, send `Hi`, tap **Book an appointment**, and open the link. Then send
a fictional question about clinic hours and location. This sandbox forwards
test text to OpenAI only from the configured recipient. Use fictional input.

## Reception-number pilot

Enable the pilot only after the clinic number is connected in Meta and this
app is subscribed to that WhatsApp Business Account. Keep the Render service
on one instance during the pilot. Add the following Render environment values.

| Variable | Value |
| --- | --- |
| `META_PILOT_ENABLED` | `true` to switch from the sandbox to the pilot |
| `META_PILOT_WABA_ID` | Clinic WhatsApp Business Account ID |
| `META_PILOT_PHONE_ID` | ID of the connected clinic phone number |
| `META_PILOT_SENDER` | The single designated test sender, in digits with country code |
| `META_PILOT_ACCESS_TOKEN` | A token with messaging access to the clinic number |

Keep the existing webhook verification and OpenAI settings. The pilot rejects
messages from every other sender before considering an AI request, and it
ignores delivery statuses and WhatsApp Business app echoes. The sandbox reply
route is inactive during the pilot to prevent the two test numbers replying to
one another. The names and contents of conversations are not logged.

Send a fictional question from the designated test sender. Check for the
`[AI pilot]` reply, then have reception send `Reception test confirmed` from
the WhatsApp Business app in the same chat. To disable the pilot, remove
`META_PILOT_ENABLED` and redeploy to restore sandbox routing.
