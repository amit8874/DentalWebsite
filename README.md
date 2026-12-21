# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.

## Website clinic assistant

The home and treatment pages use the website server's same-origin chat endpoint.
On the existing Render **website** service, set the server-side `OPENAI_API_KEY`
from the clinic's OpenAI project and optionally set `OPENAI_MODEL` to the same
Structured Outputs-compatible model used there. The default is `gpt-4.1-mini`.
Environment variables on the separate WhatsApp service are scoped to that service.
The website uses no Meta credentials. The booking and reception links work even
if AI configuration or the provider is unavailable.

Chat uses one short question per request, without sending the UI's prior
messages or attaching the visitor's contact information. OpenAI classifies the
question; the site displays a clinic-controlled English or Hindi answer.
The website's GA4 stream measures three chatbot actions:

- `clinic_chat_booking_click` when a visitor opens the PappyJoe scheduler.
- `clinic_chat_reception_phone_click` when a visitor uses the call link.
- `clinic_chat_reception_whatsapp_click` when a visitor opens the reception WhatsApp link.

These are click events. Confirm appointments from PappyJoe and report them
separately. Chat text and visitor contact details are not sent with these events.
