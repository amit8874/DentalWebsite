import React, { useEffect, useRef, useState } from 'react';
import { CalendarDays, MessageCircle, Phone, Send, X } from 'lucide-react';
import { clinicBookingUrl } from '../data/clinicBooking';
import { defaultSiteConfig } from '../data/defaultSiteConfig';
import { clinicChatMaxLength, fallbackChatReply, localChatReply } from '../data/clinicChatReplies';
import './ClinicChat.css';

const copy = {
  en: {
    launcher: 'Chat with Dantika',
    title: 'Dantika',
    welcome: 'Hi! I’m the clinic’s virtual assistant. How can I help?',
    booking: 'Book an appointment',
    ask: 'Ask a question',
    reception: 'Talk to reception',
    handoff: 'Call or open WhatsApp to speak directly with reception.',
    call: 'Call reception',
    whatsapp: 'WhatsApp reception',
    directions: 'Get directions',
    services: 'View treatments',
    implant: 'About dental implants',
    root_canal: 'About root canal treatment',
    crown: 'About dental crowns',
    denture: 'About dentures',
    eye: 'About custom eye prostheses',
    privacy: 'Some questions are processed by Render and OpenAI. Please leave out names, contact details and medical records.',
    message: 'Your question',
    placeholder: 'Type your clinic question…',
    waiting: 'Finding an answer…',
    close: 'Close clinic chat',
    send: 'Send question'
  },
  hi: {
    launcher: 'दंतिका से चैट करें',
    title: 'दंतिका',
    welcome: 'नमस्ते! मैं क्लिनिक की वर्चुअल सहायक हूँ। मैं आपकी कैसे मदद कर सकती हूँ?',
    booking: 'अपॉइंटमेंट बुक करें',
    ask: 'सवाल पूछें',
    reception: 'रिसेप्शन से बात करें',
    handoff: 'रिसेप्शन से सीधे बात करने के लिए कॉल करें या WhatsApp खोलें।',
    call: 'रिसेप्शन को कॉल करें',
    whatsapp: 'रिसेप्शन को WhatsApp करें',
    directions: 'रास्ता देखें',
    services: 'सभी उपचार देखें',
    implant: 'डेंटल इम्प्लांट के बारे में',
    root_canal: 'रूट कैनाल उपचार के बारे में',
    crown: 'डेंटल क्राउन के बारे में',
    denture: 'डेंचर के बारे में',
    eye: 'कस्टम कृत्रिम आँख के बारे में',
    privacy: 'कुछ सवाल Render और OpenAI के ज़रिए प्रोसेस होते हैं। कृपया अपना नाम, संपर्क विवरण या मेडिकल रिकॉर्ड साझा न करें।',
    message: 'आपका सवाल',
    placeholder: 'क्लिनिक के बारे में अपना सवाल लिखें…',
    waiting: 'जवाब ढूँढ रहे हैं…',
    close: 'क्लिनिक चैट बंद करें',
    send: 'सवाल भेजें'
  }
};

const linkTargets = {
  directions: 'https://maps.app.goo.gl/gV1kefn5Y7JUoU3w9',
  services: '/services',
  implant: '/treatment/dental-implant',
  root_canal: '/treatment/root-canal',
  crown: '/treatment/dental-crowns',
  denture: '/treatment/dentures',
  eye: '/treatment/maxillofacial-surgery'
};

function DantikaAvatar() {
  return <img className="clinic-chat-avatar" src="/assets/dantika-avatar.webp" width="36" height="36" alt="" />;
}

function trackChatClick(eventName) {
  window.gtag?.('event', eventName, { send_to: 'G-V0BLS230GR' });
}

function ReceptionLinks({ labels }) {
  const { contactSettings, floatingWhatsApp } = defaultSiteConfig;
  return (
    <div className="clinic-chat-links">
      <a href={contactSettings.phoneHref} onClick={() => trackChatClick('clinic_chat_reception_phone_click')}>
        <Phone size={16} aria-hidden />{labels.call}
      </a>
      <a
        href={`https://wa.me/${floatingWhatsApp.whatsappNumber}`}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => trackChatClick('clinic_chat_reception_whatsapp_click')}
      >
        <MessageCircle size={16} aria-hidden />{labels.whatsapp}
      </a>
    </div>
  );
}

function BookingLink({ label }) {
  return (
    <a
      href={clinicBookingUrl}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => trackChatClick('clinic_chat_booking_click')}
    >
      <CalendarDays size={16} aria-hidden />{label}
    </a>
  );
}

function ReplyActions({ actions, labels }) {
  return actions.map(action => {
    if (action === 'booking') return <div className="clinic-chat-links" key={action}><BookingLink label={labels.booking} /></div>;
    if (action === 'reception') return <ReceptionLinks key={action} labels={labels} />;
    if (!Object.hasOwn(linkTargets, action)) return null;
    const href = linkTargets[action];
    return (
      <div className="clinic-chat-links" key={action}>
        <a href={href} target={action === 'directions' ? '_blank' : undefined}
          rel={action === 'directions' ? 'noopener noreferrer' : undefined}>{labels[action]}</a>
      </div>
    );
  });
}

export default function ClinicChat() {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState(null);
  const [language, setLanguage] = useState('en');
  const [message, setMessage] = useState('');
  const [exchange, setExchange] = useState(null);
  const [waiting, setWaiting] = useState(false);
  const launcher = useRef(null);
  const heading = useRef(null);
  const input = useRef(null);
  const answer = useRef(null);
  const content = useRef(null);
  const pending = useRef(null);
  const labels = copy[language];

  useEffect(() => {
    if (open) heading.current?.focus();
  }, [open]);

  useEffect(() => {
    if (mode === 'question') input.current?.focus();
    if (mode === 'reception') answer.current?.focus();
  }, [mode, open]);

  useEffect(() => {
    if (mode === 'question' && exchange && content.current) {
      content.current.scrollTop = content.current.scrollHeight;
    }
  }, [exchange, mode]);

  useEffect(() => () => pending.current?.abort(), []);

  function closeChat() {
    pending.current?.abort();
    pending.current = null;
    setWaiting(false);
    setMode(null);
    setMessage('');
    setExchange(null);
    setOpen(false);
    launcher.current?.focus();
  }

  async function submitQuestion(event) {
    event.preventDefault();
    const question = message.trim();
    if (!question || pending.current) return;
    setMessage('');
    const immediate = localChatReply(question, language);
    if (immediate) {
      setExchange({ question, reply: immediate });
      return;
    }

    const controller = new AbortController();
    pending.current = controller;
    let reply = fallbackChatReply(question, language);
    setExchange({ question, reply: null });
    setWaiting(true);
    try {
      const response = await fetch('/api/public/clinic-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'omit',
        body: JSON.stringify({ message: question, language }),
        signal: AbortSignal.any([controller.signal, AbortSignal.timeout(12000)])
      });
      const data = await response.json();
      if (typeof data?.text === 'string' && ['en', 'hi'].includes(data.language) && Array.isArray(data.actions)) {
        reply = data;
      }
    } catch {
      // The device can still answer common questions and offer reception links.
    }
    if (pending.current !== controller) return;
    pending.current = null;
    setExchange({ question, reply });
    setWaiting(false);
  }

  return (
    <aside className="clinic-chat" lang={language}
      onKeyDown={event => { if (open && event.key === 'Escape') closeChat(); }}>
      <section id="clinic-chat-panel" className="clinic-chat-panel" role="dialog"
        aria-labelledby="clinic-chat-title" hidden={!open}>
        <header className="clinic-chat-header">
          <div className="clinic-chat-identity">
            <DantikaAvatar />
            <h2 id="clinic-chat-title" ref={heading} tabIndex={-1}>{labels.title}</h2>
          </div>
          <button className="clinic-chat-close" type="button" onClick={closeChat} aria-label={labels.close}>
            <X size={20} aria-hidden />
          </button>
        </header>
        {open && (
          <>
            <div className="clinic-chat-content" ref={content}>
              <div className="clinic-chat-intro">
                <p>{labels.welcome}</p>
                <div className="clinic-chat-languages">
                  <button type="button" lang="en" aria-pressed={language === 'en'} onClick={() => setLanguage('en')}>English</button>
                  <button type="button" lang="hi" aria-pressed={language === 'hi'} onClick={() => setLanguage('hi')}>हिन्दी</button>
                </div>
              </div>
              <div className="clinic-chat-links">
                <BookingLink label={labels.booking} />
                <button type="button" onClick={() => setMode('question')} aria-pressed={mode === 'question'}>
                  <MessageCircle size={16} aria-hidden />{labels.ask}
                </button>
                <button type="button" onClick={() => setMode('reception')} aria-pressed={mode === 'reception'}>
                  <Phone size={16} aria-hidden />{labels.reception}
                </button>
              </div>
              {mode === 'reception' && (
                <div className="clinic-chat-reply">
                  <p ref={answer} tabIndex={-1}>{labels.handoff}</p>
                  <ReceptionLinks labels={labels} />
                </div>
              )}
              {mode === 'question' && (
                <div className="clinic-chat-exchange" aria-live="polite" aria-atomic="false">
                  {exchange && <p className="clinic-chat-question" lang={/\p{Script=Devanagari}/u.test(exchange.question) ? 'hi' : 'en'}>{exchange.question}</p>}
                  {waiting && <p role="status">{labels.waiting}</p>}
                  {exchange?.reply && (
                    <div className="clinic-chat-reply" lang={exchange.reply.language}>
                      <p>{exchange.reply.text}</p>
                      <ReplyActions actions={exchange.reply.actions} labels={copy[exchange.reply.language]} />
                    </div>
                  )}
                </div>
              )}
            </div>
            {mode === 'question' && (
              <div className="clinic-chat-composer">
                <p className="clinic-chat-privacy" id="clinic-chat-privacy">{labels.privacy}</p>
                <form className="clinic-chat-form" onSubmit={submitQuestion}>
                  <input
                    ref={input}
                    aria-label={labels.message}
                    aria-describedby="clinic-chat-privacy"
                    placeholder={labels.placeholder}
                    type="text"
                    maxLength={clinicChatMaxLength}
                    autoComplete="off"
                    value={message}
                    onChange={event => setMessage(event.target.value)}
                  />
                  <button type="submit" aria-label={labels.send} disabled={waiting || !message.trim()}>
                    <Send size={19} aria-hidden />
                  </button>
                </form>
              </div>
            )}
          </>
        )}
      </section>
      <button ref={launcher} className="clinic-chat-launcher" type="button" aria-expanded={open}
        aria-controls="clinic-chat-panel" onClick={() => open ? closeChat() : setOpen(true)}>
        <span className="clinic-chat-launcher-icon" aria-hidden="true">
          <DantikaAvatar />
          <span className="clinic-chat-launcher-bubble"><MessageCircle size={13} /></span>
        </span>
        {labels.launcher}
      </button>
    </aside>
  );
}
