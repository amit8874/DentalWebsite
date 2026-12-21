const topics = {
  greeting: [
    'Hi, I’m Dantika. Ask me about clinic hours, directions, appointments or treatments.',
    'नमस्ते! मैं दंतिका हूँ। आप क्लिनिक के समय, पते, अपॉइंटमेंट या उपचारों के बारे में पूछ सकते हैं।'
  ],
  booking: [
    'Open the clinic scheduler to choose an appointment in PappyJoe.',
    'अपॉइंटमेंट के लिए PappyJoe पर क्लिनिक का बुकिंग पेज खोलें।',
    ['booking']
  ],
  hours: [
    'Monday–Saturday: November–February, 10 am–2 pm and 4–7 pm. March–October, 11 am–2 pm and 4–8 pm. Sundays are closed except for announced special camps.',
    'सोमवार से शनिवार: नवंबर से फ़रवरी सुबह 10 से दोपहर 2 और शाम 4 से 7 बजे तक। मार्च से अक्टूबर सुबह 11 से दोपहर 2 और शाम 4 से 8 बजे तक। घोषित विशेष शिविरों को छोड़कर रविवार को क्लिनिक बंद रहता है।'
  ],
  location: [
    'The clinic is at 2/457, Vivek Khand 2, Gomti Nagar, Lucknow.',
    'क्लिनिक का पता 2/457, विवेक खंड 2, गोमती नगर, लखनऊ है।',
    ['directions']
  ],
  services: [
    'The clinic offers dental implants, root canal treatment, crowns, dentures and custom eye prostheses.',
    'क्लिनिक में डेंटल इम्प्लांट, रूट कैनाल, क्राउन, नकली दाँत (डेंचर) और कस्टम कृत्रिम आँख की सेवाएँ उपलब्ध हैं।',
    ['services']
  ],
  implant: [
    'The clinic offers dental implant consultations for replacing missing teeth. At the consultation, the dentist can explain the assessment and available options.',
    'गायब दाँतों की जगह डेंटल इम्प्लांट के लिए क्लिनिक में परामर्श उपलब्ध है। जाँच के बाद डॉक्टर उपलब्ध विकल्प समझाएँगी।',
    ['implant']
  ],
  root_canal: [
    'The clinic offers root canal treatment (RCT), which treats the inside of a tooth. A dentist can explain the steps and whether a crown may be needed after examining the tooth.',
    'क्लिनिक में रूट कैनाल उपचार (RCT) की सुविधा है। इसमें दाँत के अंदर का उपचार किया जाता है। दाँत की जाँच के बाद डॉक्टर प्रक्रिया और क्राउन की ज़रूरत समझाएँगी।',
    ['root_canal']
  ],
  crown: [
    'The clinic offers dental crowns, which cover and help restore a tooth. The dentist can discuss materials and options at a consultation.',
    'क्लिनिक में डेंटल क्राउन की सुविधा है। क्राउन दाँत को ढककर उसे फिर से उपयोग में लाने में मदद करता है। डॉक्टर परामर्श में सामग्री और विकल्प समझा सकती हैं।',
    ['crown']
  ],
  denture: [
    'The clinic offers denture consultations for replacing some or all missing teeth with removable dentures.',
    'कुछ या सभी गायब दाँतों की जगह निकालने वाले नकली दाँत (डेंचर) लगवाने के लिए क्लिनिक में परामर्श उपलब्ध है।',
    ['denture']
  ],
  eye: [
    'The clinic provides consultations for custom eye prostheses. Reception can help you arrange a consultation.',
    'कस्टम कृत्रिम आँख (आई प्रोस्थेसिस) के लिए क्लिनिक में परामर्श उपलब्ध है। रिसेप्शन अपॉइंटमेंट लेने में आपकी मदद कर सकता है।',
    ['eye']
  ],
  reception: [
    'Reception can help with personal symptoms, fees, availability or an existing appointment. Call or open WhatsApp to speak with the clinic.',
    'लक्षण, शुल्क, उपलब्ध समय या पहले से लिए गए अपॉइंटमेंट के बारे में रिसेप्शन मदद कर सकता है। क्लिनिक से बात करने के लिए कॉल करें या WhatsApp खोलें।',
    ['reception']
  ],
  pain: [
    'For tooth or gum pain, call the clinic reception at 92084 30808 so the team can help arrange a dental visit. You can also contact reception on WhatsApp or book a consultation online.',
    'दाँत या मसूड़ों में दर्द होने पर क्लिनिक के रिसेप्शन को 92084 30808 पर कॉल करें। रिसेप्शन जल्द परामर्श लेने में आपकी मदद कर सकता है। आप WhatsApp कर सकते हैं या ऑनलाइन अपॉइंटमेंट भी ले सकते हैं।',
    ['reception', 'booking']
  ],
  emergency: [
    'If you are having trouble breathing or swallowing, have heavy bleeding that will not stop, or have swelling around the eye or neck, seek emergency medical care now.',
    'अगर साँस लेने या निगलने में कठिनाई हो, बहुत खून बह रहा हो और रुक न रहा हो, या आँख के आसपास या गर्दन में सूजन हो, तो तुरंत आपात चिकित्सा सहायता लें।'
  ],
  privateDetails: [
    'Please keep contact details and medical information out of this chat. You can speak directly with reception.',
    'कृपया इस चैट में संपर्क विवरण या मेडिकल जानकारी साझा न करें। आप सीधे रिसेप्शन से बात कर सकते हैं।',
    ['reception']
  ]
};

export const clinicChatIntents = Object.keys(topics).filter(topic => !['emergency', 'privateDetails'].includes(topic));
export const clinicChatMaxLength = 400;

const emergencySigns = [
  /\b(?:cannot|can['’]?t|unable to|hard to|struggling to)\s+(?:breathe|swallow)\b/i,
  /\b(?:difficulty|trouble)\s+(?:with\s+)?(?:breathing|swallowing)\b|\b(?:shortness of breath|choking)\b/i,
  /\b(?:uncontrolled bleeding|bleeding (?:that )?(?:will not|won['’]t|does not|doesn['’]t) stop|bleeding won['’]t stop)\b/i,
  /\bswell(?:ing|en)\s+(?:around\s+(?:the\s+|my\s+)?eye|(?:in|around)\s+(?:the\s+|my\s+)?(?:neck|throat))\b|\b(?:neck|throat)\s+(?:is\s+)?swell(?:ing|en)\b/i,
  /(?:साँस|सांस)\s+नहीं\s+ले\s+पा|(?:साँस|सांस)\s+लेने\s+में\s+(?:दिक्कत|तकलीफ़|तकलीफ|मुश्किल|कठिनाई)|निगलने\s+में\s+(?:दिक्कत|मुश्किल|कठिनाई)|खून\s+(?:बहना\s+)?(?:नहीं\s+रुक|रुक\s+नहीं)|(?:आँख|आंख)\s+के\s+आसपास.*सूजन|गर्दन\s+में\s+सूजन/u,
  /\b(?:saans|sans|saas)\s+(?:nahi[n]?\s+aa|lene\s+mein\s+(?:dikkat|mushkil))|\bkhoon\s+(?:nahi[n]?\s+ruk|ruk\s+nahi[n]?)/i
];

const dentalPain = /\b(?:toothaches?|tooth[\s-]?ache|tooth pain|dental pain|gum pain|(?:tooth|teeth|gums?)\s+(?:really\s+)?(?:hurts?|aches?)|(?:pain|ache)\s+in\s+(?:(?:my|a|the)\s+)?(?:tooth|teeth|gums?))\b|(?:द[ाँां]*त|दन्त|मसूड़[ेों]*).{0,20}(?:दर्द|तकलीफ)|\b(?:daant|dant|dental|masood[ae])\b.{0,25}\bdard\b/iu;

const receptionQuestions = /\b(?:reschedul\w*|cancel\w*|chang(?:e|ing) (?:my |an |the )?appointment|prices?|fees?|costs?|charges?|medicines?|medication|prescription|dosage|special camp|available slots?|antibiotics?|diagnos\w*|should i|do i need|is it safe)\b|क्या मुझे|शुल्क|फीस|कितने पैसे|दवा|रद्द|कैंप|शिविर/iu;
const faqQuestions = [
  ['hours', /\b(?:hours|timings?|open(?:ing)?|clos(?:ed|ing|e)|sundays?|kab khul|kitne baje)\b|समय|कब खुल|बजे|रविवार|टाइमिंग/iu],
  ['location', /\b(?:address|location|directions|where (?:are you|is (?:your |the )?clinic)|how (?:do i get|to reach)|kah[aa]+n|kidhar|pata)\b|पता|कहाँ|कहां|लोकेशन|रास्ता/iu],
  ['booking', /\b(?:appointments?|book(?:ing)?|schedul\w*|pappyjoe)\b|अपॉइंटमेंट|अपॉइन्टमेंट|बुकिंग|बुक\s+कर/iu],
  ['implant', /\bimplants?\b|इम्प्लांट|इंप्लांट/iu],
  ['root_canal', /\b(?:root[\s-]+canal|rct)\b|रूट\s+कैनाल/iu],
  ['crown', /\b(?:dental\s+crowns?|crown)\b|क्राउन/iu],
  ['denture', /\bdentures?\b|डेंचर/iu],
  ['eye', /\b(?:artificial\s+eyes?|eye\s+prosthe(?:sis|ses))\b|कृत्रिम\s+आँख|कृत्रिम\s+आंख|आई\s+प्रोस्थेसिस/iu],
  ['services', /\b(?:services|treatments (?:do you|are available)|what treatments)\b|कौन\s+से\s+उपचार|कौन\s+सी\s+सेवाएँ/iu]
];

function messageLanguage(message, preferredLanguage) {
  const hindi = /\p{Script=Devanagari}|\b(?:daant|dant|dard|mujhe|aapka|kahan|kahaan|kidhar|khulta|kitne|saans|khoon|namaste|namaskar)\b/iu;
  return hindi.test(message) ? 'hi' : preferredLanguage;
}

export function chatReply(language, selectedTopics) {
  const copyIndex = language === 'hi' ? 1 : 0;
  const uniqueTopics = [...new Set(selectedTopics)];
  return {
    language,
    text: uniqueTopics.map(topic => topics[topic][copyIndex]).join('\n\n'),
    actions: [...new Set(uniqueTopics.flatMap(topic => topics[topic][2] ?? []))]
  };
}

export function localChatReply(message, preferredLanguage) {
  const language = messageLanguage(message, preferredLanguage);
  const symptomText = message
    .replace(/\b(?:no|without)\s+(?:any\s+)?(?:difficulty|trouble)\s+(?:with\s+)?(?:breathing|swallowing)\b/gi, '')
    .replace(/(?:साँस|सांस)\s+लेने\s+में\s+(?:दिक्कत|तकलीफ़|तकलीफ|मुश्किल|कठिनाई)\s+नहीं/gu, '');

  if (emergencySigns.some(pattern => pattern.test(symptomText))) return chatReply(language, ['emergency']);
  if (dentalPain.test(message)) return chatReply(language, ['pain']);
  if (/(?:\p{Nd}[\s().-]*){8}|[^\s@]+@[^\s@]+/u.test(message)) {
    return chatReply(language, ['privateDetails']);
  }
  if (/^(?:hi|hello|hey|namaste|namaskar|नमस्ते|नमस्कार)[!.\s]*$/iu.test(message)) {
    return chatReply(language, ['greeting']);
  }
  return null;
}

export function fallbackChatReply(message, preferredLanguage) {
  const immediate = localChatReply(message, preferredLanguage);
  if (immediate) return immediate;
  const language = messageLanguage(message, preferredLanguage);
  if (receptionQuestions.test(message)) return chatReply(language, ['reception']);
  const matched = faqQuestions.filter(([, pattern]) => pattern.test(message)).map(([topic]) => topic);
  return chatReply(language, matched.length ? matched.slice(0, 3) : ['reception']);
}
