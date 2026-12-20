/* More pages for search engines, in the same frame as the dialect pages (tools/pages.js), made from the course when the site is built:
   topic pages (/gulf-arabic-greetings/ and so on), one per course unit, with every word, its recording and how the other dialects say it,
   and the hub page /khaleeji-arabic/, "What is Khaleeji Arabic?", which links them all. vite.config.js adds them to the build.
   Words are shown as the course has them (Kuwaiti), with the other dialects' forms under each where they differ. */
import {SITE, ORDER, D, esc, clip, cap, arIn, flagSvg, rug, feature, shell, loadCourse} from './pages.js';

/* one entry per topic page: the unit it is made from, and the words around it.
   about: the heading over the intro; chat: lines from the unit shown as chat bubbles beside it; short: what "Practise …" names */
const TOPICS = [
  {slug: 'arabic-alphabet', special: 'alphabet', unit: 'The alphabet', name: 'The Arabic alphabet', h1: 'The Arabic alphabet', short: 'the letters',
    title: 'The Arabic alphabet: all 28 letters with audio, shapes and pronunciation | Hala',
    desc: 'All 28 letters of the Arabic alphabet with a recording of each, how to pronounce them, their four joined shapes and a Gulf Arabic word for every letter, plus the short and long vowels.',
    sub: 'All 28 letters, how each one sounds, its four shapes and a Gulf word for each, with a recording of every letter and word.',
    about: 'How Arabic writing works', chat: ['هلا', 'قهوة', 'جمل', 'صقر'],
    intro: [`Arabic has 28 letters, and most of them are consonants: short vowels are small marks above and below the letters, which everyday writing usually leaves out. Many letters you will know straight away; a few, like ع (ʿain) and ح (ḥaa), are made deep in the throat and take some practice.`]},
  {slug: 'gulf-arabic-greetings', unit: 'Greetings', name: 'Gulf Arabic greetings', h1: 'Greetings in Gulf Arabic', short: 'greetings', end: 'هلا والله!',
    title: 'Gulf Arabic greetings, with audio: hello, how are you and goodbye | Hala',
    desc: 'How to say hello, how are you, good morning, thank you and goodbye in Gulf Arabic (Khaleeji), with a recording of every greeting and its reply, and how each one changes from Kuwait to Oman.',
    sub: 'Hello, how are you, good morning and goodbye, the way people say them across the Gulf, with a recording of each one and its reply.',
    about: 'How people greet in the Gulf', chat: ['السلام عليكم', 'وعليكم السلام', 'صباح الخير', 'صباح النور'],
    intro: [`In the Gulf a greeting is rarely a single word. People greet, ask how you are, ask after your family, and almost every greeting has a set reply. Say السلام عليكم (as-salaamu ʿalaikum) and you will hear وعليكم السلام (wa ʿalaikum as-salaam). Say صباح الخير (ṣabaaḥ al-khair, good morning) and the answer is صباح النور (ṣabaaḥ an-noor), “morning of light”.`]},
  {slug: 'gulf-arabic-words', unit: 'Everyday words', name: 'Essential Gulf Arabic words', h1: 'The first Gulf Arabic words to learn', short: 'these words',
    title: 'Essential Gulf Arabic words: what, where, I want, very, with audio | Hala',
    desc: 'The everyday Gulf Arabic (Khaleeji) words you need first: yes and no, what, where and why, I want, there is, very and yalla, with a recording of each and how they change from Kuwait to Saudi Arabia.',
    sub: 'Yes and no, what, where and why, I want and I have: the small words you will use all day, each with a recording.',
    about: 'The little words that do the most work', chat: ['شنو؟', 'أبي', 'وايد', 'يلا'],
    intro: [`Gulf Arabic and the Arabic of textbooks differ most in the small words people use all day. Where Modern Standard Arabic asks ماذا؟ (maadhaa?) for “what?”, a Kuwaiti asks شنو؟ (shino?), an Emirati شو؟ (shu?) and a Saudi وش؟ (wesh?).`]},
  {slug: 'gulf-arabic-numbers', unit: 'Numbers', name: 'Numbers in Gulf Arabic', h1: 'Numbers in Gulf Arabic', short: 'numbers',
    title: 'Arabic numbers 1 to 10 in Gulf Arabic, with audio and Arabic digits | Hala',
    desc: 'Count from one to ten in Gulf Arabic (Khaleeji) with a recording of each number, and learn to read the Arabic digits ١٢٣ you see on Gulf signs and prices.',
    sub: 'One to ten with a recording of each, and the Arabic digits you see on signs and price tags.',
    about: 'Counting in the Gulf', chat: ['واحد', 'اثنين', 'ثلاثة', 'عشرة'],
    intro: [`Numbers are one of the first things you need in the Gulf: for prices, phone numbers and the time. Hala teaches them the same way for every Gulf dialect, and they are understood from Kuwait to Oman.`]},
  {slug: 'gulf-arabic-phrases', unit: 'Conversations', name: 'Gulf Arabic phrases for beginners', h1: 'Gulf Arabic phrases for beginners', short: 'these phrases',
    title: 'Gulf Arabic phrases for beginners: names, the café, directions, shopping | Hala',
    desc: 'Beginner Gulf Arabic (Khaleeji) phrases with audio: introduce yourself, order coffee and tea, ask for the bathroom, tell a taxi where to stop and ask “how much is this?”, with how each changes across the Gulf.',
    sub: 'Introduce yourself, order a coffee, find your way and ask a price, with a recording of every phrase.',
    about: 'Your first conversations', chat: ['شسمك؟', 'اسمي سارة', 'من وين انت؟', 'أنا من دبي'],
    intro: [`With a handful of phrases you can already introduce yourself, order at a café, find your way and ask what something costs. These are the phrases you will use in your first week in the Gulf.`]},
  {slug: 'gulf-arabic-expressions', unit: 'Everyday expressions', name: 'Everyday Gulf Arabic expressions', h1: 'Inshallah, mashallah, yalla: everyday Gulf expressions', short: 'these expressions',
    title: 'Inshallah, mashallah, yalla: everyday Gulf Arabic expressions and their meaning | Hala',
    desc: 'What inshallah, mashallah, wallah, yalla, khalaṣ and yiʿṭeek il-ʿaafya mean, when Gulf Arabic speakers say them and how to reply, with a recording of each.',
    sub: 'The expressions you hear all day in the Gulf, what they mean, when to say them and how to reply.',
    about: 'Words you hear all day', chat: ['إن شاء الله', 'ما شاء الله', 'الله يعطيك العافية', 'الله يعافيك'],
    intro: [`Many of these have a set reply, and using it shows you know the culture: answer مبروك (mabrook, congratulations) with الله يبارك فيك (allah ybaarik feek), and الله يعطيك العافية (allah yiʿṭeek il-ʿaafya) with الله يعافيك (allah yiʿaafeek).`]},
  {slug: 'majlis-and-gahwa', unit: 'The majlis and gahwa', name: 'The majlis and Arabic coffee', h1: 'The majlis and Arabic coffee', short: 'majlis manners',
    title: 'Majlis and gahwa: what to say as a guest in the Gulf, with audio | Hala',
    desc: 'How to be a guest in a Gulf majlis: the welcome and its reply, Arabic coffee (gahwa) and how to say you have had enough, with a recording of every phrase in Gulf Arabic.',
    sub: 'What your host says, what you answer, and how Arabic coffee is served and refused, with a recording of each phrase.',
    about: 'Being a guest in the majlis', chat: ['حياك الله', 'الله يحييك', 'نورت', 'النور نورك'],
    intro: [`Being welcomed into a majlis comes with its own phrases, and each one has a reply. Your host says حياك الله (ḥayyaak allah, welcome) and you answer الله يحييك (allah yḥayyeek). When incense goes round, the visit is coming to an end.`]},
  {slug: 'gulf-arabic-food', unit: 'Food', name: 'Food in Gulf Arabic', h1: 'Food words in Gulf Arabic', short: 'food words',
    title: 'Food in Gulf Arabic: machboos, karak and how to order, with audio | Hala',
    desc: 'Gulf dishes like machboos, harees and lgaimaat, everyday food words and how to order in Gulf Arabic (Khaleeji), with a recording of each and how they change across the Gulf.',
    sub: 'Gulf dishes, food on the table and how to order, with a recording of every word.',
    about: 'Eating in the Gulf', chat: ['أبي كرك واحد', 'شنو عندكم؟', 'بدون بصل', 'سفري'],
    intro: [`Here are the dishes you will meet, the words for what is on the table, and the phrases for ordering at a café or restaurant.`]},
  {slug: 'gulf-arabic-shopping', unit: 'The souq', name: 'Shopping and bargaining in Gulf Arabic', h1: 'Shopping and bargaining in Gulf Arabic', short: 'bargaining',
    title: 'Shopping and bargaining in Gulf Arabic: prices, money and the souq | Hala',
    desc: 'How to ask the price, bargain and pay in a Gulf souq: dinar, riyal and dirham, big numbers and bargaining phrases in Gulf Arabic (Khaleeji), with a recording of each.',
    sub: 'Money, prices and the phrases for bargaining in the souq, with a recording of each one.',
    about: 'In the souq', chat: ['آخر سعر؟', 'غالي علي', 'نزل شوي', 'ماشي اتفقنا'],
    intro: []},
  {slug: 'gulf-arabic-directions', unit: 'Getting around', name: 'Directions and taxis in Gulf Arabic', h1: 'Directions and taxi phrases in Gulf Arabic', short: 'directions',
    title: 'Directions in Gulf Arabic: left, right, taxi phrases and asking the way | Hala',
    desc: 'Left, right, straight on, roundabout and traffic light, what to tell a taxi driver and how to ask the way in Gulf Arabic (Khaleeji), with a recording of each phrase.',
    sub: 'Left, right and straight on, what to tell a taxi driver and how to ask the way, with a recording of each.',
    about: 'Finding your way', chat: ['ودني المطار', 'لف يمين عند الإشارة', 'نزلني هني', 'كم الأجرة؟'],
    intro: []},
  {slug: 'gulf-arabic-weather', unit: 'Gulf weather', name: 'The weather in Gulf Arabic', h1: 'Talking about the weather in Gulf Arabic', short: 'weather talk',
    title: 'Weather in Gulf Arabic: heat, humidity, dust and small talk, with audio | Hala',
    desc: 'Heat, humidity, dust, the seasons and the kashta: how to talk about the weather in Gulf Arabic (Khaleeji), with a recording of every word and phrase.',
    sub: 'Heat, humidity, dust and the seasons, and the small talk that goes with them, with a recording of each.',
    about: 'The safest small talk there is', chat: ['الجو حر اليوم', 'الرطوبة وايد', 'الجو حلو', 'بتمطر؟'],
    intro: [`When in doubt, talk about the weather: in the Gulf there is always something to say about it.`]},
  {slug: 'gulf-arabic-small-talk', unit: 'Small talk', name: 'Small talk in Gulf Arabic', h1: 'Small talk in Gulf Arabic', short: 'small talk',
    title: 'Small talk in Gulf Arabic: catching up, questions and goodbyes, with audio | Hala',
    desc: 'How to catch up, ask about someone, keep a chat going and say goodbye politely in Gulf Arabic (Khaleeji), with a recording of every phrase and how it changes across the Gulf.',
    sub: 'Catching up, asking about someone, keeping a chat going and wrapping it up, with a recording of each phrase.',
    about: 'Taking your time', chat: ['شخبارك؟', 'كل شي تمام', 'من زمان ما شفتك', 'اشتقنا لك'],
    intro: [`In the Gulf a good chat is called سوالف (sawaalif), and nobody rushes it.`]},
  {slug: 'ramadan-eid-greetings', unit: 'Ramadan and Eid', name: 'Ramadan and Eid greetings', h1: 'Ramadan and Eid greetings in Gulf Arabic', short: 'Ramadan and Eid words',
    title: 'Ramadan Kareem, Eid Mubarak: Ramadan and Eid greetings in Gulf Arabic | Hala',
    desc: 'Ramadan and Eid greetings in Gulf Arabic and their replies: ramaḍaan kareem, ʿeedkum mbaarak, ʿasaakum min ʿwaada, plus iftar, suhoor, ghabga and Gergean, with a recording of each.',
    sub: 'The greetings for Ramadan and Eid and their replies, and the words for iftar, suhoor, ghabga and Gergean, with a recording of each.',
    about: 'Ramadan in the Gulf', chat: ['رمضان كريم', 'الله أكرم', 'عيدكم مبارك', 'عساكم من عواده'],
    intro: [`Every Ramadan and Eid greeting has its own reply: to رمضان كريم (ramaḍaan kareem) you answer الله أكرم (allah akram), “God is more generous”.`]},
  {slug: 'gulf-arabic-words-by-country', unit: 'Around the Gulf', name: 'Words from each Gulf country', h1: 'Around the Gulf: words from each country', short: 'local words',
    title: 'Kuwaiti, Bahraini, Qatari, Emirati, Omani and Saudi words, with audio | Hala',
    desc: 'The words that mark out each Gulf country: Kuwaiti maaku, Bahraini shakhbaarak, Qatari waajid, Emirati shḥaalak, Omani baaghi and Saudi wesh, each recorded by a voice from that country.',
    sub: 'The words that give each Gulf country its own flavour, each one recorded by a voice from that country.',
    about: 'Six countries, six flavours', chat: ['ماكو', 'شخبارك؟', 'شحالك؟', 'وش؟'],
    intro: [`Most Khaleeji is shared across the Gulf, but every country has a few words that give it away. Hear ماكو (maaku) and you are probably talking to a Kuwaiti; شحالك؟ (shḥaalak?) is the Emirati “how are you?”.`]},
  {slug: 'arabizi', unit: 'WhatsApp Arabic', name: 'Arabizi: WhatsApp Arabic', h1: 'WhatsApp Arabic: reading Arabizi', short: 'reading Arabizi', end: 'يلا!',
    title: 'Arabizi: what 3, 7 and 5 mean in WhatsApp Arabic, with audio | Hala',
    desc: 'Why Gulf Arabic speakers type 3, 7, 5 and 9 in words on WhatsApp: the Arabizi number letters, common chat messages and replies, each with the Arabic, a recording and what it means.',
    sub: 'Why there are numbers in Arabic chat messages, and the everyday messages you will see, each with the Arabic and a recording.',
    about: 'Why there are numbers in the words', chat: ['حبيبي', 'عشان', 'خلاص', 'الحين جاي'],
    tipFirst: true, intro: [`This way of writing is called Arabizi. Once you know which number stands for which letter, it is quick to read.`]},
  {slug: 'congratulations-and-condolences-in-arabic', unit: 'Big moments', name: 'Congratulations, get well and condolences', h1: 'What to say at weddings, births, illness and loss', short: 'these wishes',
    title: 'Mabrook, salaamtak, condolences: what to say on big occasions in Gulf Arabic | Hala',
    desc: 'What to say in Gulf Arabic for a wedding, a new baby, someone ill, a death in the family, an exam or a journey, and the reply to each, with a recording of every phrase.',
    sub: 'Congratulations, get well wishes, condolences and good luck, each with its reply and a recording.',
    about: 'Words for the big moments', chat: ['مبروك', 'الله يبارك فيك', 'سلامتك', 'الله يسلمك'],
    intro: [`At a wedding, a hospital bed or a house of mourning, people listen for the right words, and a learner who knows them is always appreciated.`]},
  {slug: 'gulf-arabic-for-work', unit: 'Work', name: 'Gulf Arabic for work', h1: 'Gulf Arabic for work', short: 'office Arabic',
    title: 'Gulf Arabic for work: the office, meetings and asking for leave, with audio | Hala',
    desc: 'Gulf Arabic (Khaleeji) for the workplace: dawaam, meetings, the manager, emails and asking for leave, with a recording of each phrase and how it changes across the Gulf.',
    sub: 'The office, meetings, talking about work and asking for time off, with a recording of each phrase.',
    about: 'At the office', chat: ['عندك دقيقة؟', 'تفضل', 'عندي اجتماع الحين', 'أرسلت لك إيميل'],
    intro: [`Gulf workplaces mix Arabic and English, but a few Arabic phrases go a long way with colleagues.`]},
];

const items = C => { const m = new Map(); C.FLAT.forEach(s => (s.items || []).forEach(i => { if (!m.has(i.ar)) m.set(i.ar, i); })); return m; };
const spk = (ar, d = 'kw') => { const a = clip(d, ar); return a ? `<button type="button" class="spk" data-a="${a}" aria-label="Listen">${'__SPK__'}</button>` : ''; };
const land = d => D[d].land.replace(/^the /, '');
/* how the other dialects say a course line, where they say it differently */
const elsewhere = (C, it) => {
  const g = new Map();
  for (const d of ORDER.slice(1)) { const v = C.VARS[d] && C.VARS[d].get(it.ar); if (!v || v.full || !v.ar || v.ar === it.ar) continue; if (!g.has(v.ar)) g.set(v.ar, {tr: v.tr, ls: []}); g.get(v.ar).ls.push(land(d)); }
  return [...g].map(([a, {tr, ls}]) => `<span><bdi lang="ar" dir="rtl">${esc(a)}</bdi> ${esc(tr)} · ${esc(ls.join(', '))}</span>`).join('');
};
/* d: whose voices read it. A country's own band (Around the Gulf) has no "elsewhere": its words are that country's, as in the app */
const card = (C, it, d = 'kw', own = false) => { const o = own ? '' : elsewhere(C, it); return `<li class="pg-w"><div class="pg-wa">${spk(it.ar, d)}<span class="ar" lang="ar" dir="rtl">${esc(it.ar)}</span></div><small>${esc(it.tr)} · ${esc(cap(it.en))}</small>${it.note ? `<em>${arIn(cap(it.note))}</em>` : ''}${o ? `<p>Elsewhere: ${o}</p>` : ''}</li>`; };
const withIcon = (C, html) => html.split('__SPK__').join(C.IC.spk);

/* the account call to action: what an account gives you, and the button */
const join = (what, u) => `<section class="tp-join for-out"><div class="sadu"></div><div class="tp-joinin">
  <div><h2>Practise ${esc(what)} in real lessons</h2>
  <ul><li>Hear every word in the voices of your own Gulf country</li><li>Short quizzes that bring back the words you miss</li><li>Your progress and streak saved on every device</li></ul></div>
  <div class="tp-joinbtn"><a class="btn" href="/#signup">Create a free account</a><small>Free, no card needed. Sign up with Google or email.</small></div>
</div></section>
${u ? `<section class="tp-join for-in"><div class="sadu"></div><div class="tp-joinin">
  <div><h2>Practise ${esc(what)} in real lessons</h2><p class="tp-where">This topic is ${u.lv} unit ${u.li + 1}, “${esc(u.t)}”, on your Learn path, with quizzes and every word in your dialect’s voices.</p></div>
  <div class="tp-joinbtn"><a class="btn" href="/#learn">Continue learning</a><a class="tp-back" href="/#topics">Back to topics</a></div>
</div></section>` : ''}`;

function topicPage(C, T) {
  const u = C.UNITS.find(x => x.t === T.unit), url = `${SITE}/${T.slug}/`, its = items(C);
  const bands = u.st.filter(s => (s.items || []).length);
  const words = bands.flatMap(s => s.items);
  const ut = u.t.replace(/^The /, ''), unit = esc(/^(Ramadan|WhatsApp|Gulf)\b/.test(ut) ? ut : ut.charAt(0).toLowerCase() + ut.slice(1));
  const lead = bands.every(s => s.mot) ? `Every word below is from Hala’s ${unit} unit, grouped by the country it is typical of, and recorded by a voice from that country. Tap a red button to hear it.`
    : u.shared ? `Every word below is from Hala’s ${unit} unit, and is the same in every Gulf dialect. Tap a red button to hear it.`
    : bands.every(s => s.m === 'az') ? `Every message below is from Hala’s ${unit} unit: the Arabic, how it is typed in Arabizi, and what it means. Tap a red button to hear it.`
    : `Every word below is from Hala’s ${unit} unit. They are written as they are said in Kuwait; where another Gulf country says it differently, you see that under the word. Tap a red button to hear it.`;
  const ld = {'@context': 'https://schema.org', '@graph': [
    {'@type': 'LearningResource', name: T.name, description: T.desc, url, inLanguage: 'en', teaches: 'Gulf Arabic (Khaleeji)', isAccessibleForFree: true, learningResourceType: 'Vocabulary list',
      provider: {'@type': 'Organization', name: 'Hala', url: SITE + '/'}},
    {'@type': 'BreadcrumbList', itemListElement: [{'@type': 'ListItem', position: 1, name: 'Hala', item: SITE + '/'}, {'@type': 'ListItem', position: 2, name: 'Khaleeji Arabic', item: SITE + '/khaleeji-arabic/'}, {'@type': 'ListItem', position: 3, name: T.name, item: url}]}]};
  const mine = new Map(words.map(i => [i.ar, i]));
  const voice = ar => { const b = bands.find(s => s.items.some(i => i.ar === ar)); return b && b.mot || 'kw'; };
  const bub = (ar, i) => { const it = mine.get(ar) || its.get(ar); return `<div class="hl-bub${i % 2 ? ' r' : ''}"><div><span class="ar" lang="ar" dir="rtl">${esc(ar)}</span><small>${esc(it.tr)} · ${esc(cap(it.en))}</small></div>${spk(ar, voice(ar))}</div>`; };
  /* a country's band (Around the Gulf) has its flag, and its words in that country's voices */
  const sec = s => `<section class="pg-sec"><h2>${s.mot ? flagSvg(C, s.mot, 'tp-hfl') : ''}${esc(s.n)}</h2><ul class="pg-words">${s.items.map(it => card(C, it, s.mot || 'kw', !!s.mot)).join('')}</ul></section>`;
  const body = `<section class="hl-hero">
  ${u.sc ? rug(C, u.sc) : mixRug(C)}
  <div class="hl-intro">
    <p class="pg-kick"><a href="/khaleeji-arabic/">Khaleeji Arabic</a><span aria-hidden="true">›</span><span>${esc(u.t)}</span><span class="ar" lang="ar" dir="rtl">${esc(u.ar)}</span></p>
    <h1>${esc(T.h1)}</h1>
    <p class="hl-sub">${esc(T.sub)}</p>
    <div class="hl-cta"><a class="btn for-out" href="/#signup">Create a free account</a><a class="btn for-in" href="/#topics">Back to topics</a><a class="btn ghost" href="#words">See all ${words.length} words</a></div>
  </div>
</section>
${feature(false, esc(T.about), (T.tipFirst ? [u.tip, ...T.intro] : [...T.intro, u.tip]).map(p => `<p>${arIn(p)}</p>`).join(''),
  `<div class="hl-chat">${T.chat.map(bub).join('')}</div>`)}
<div id="words" class="pg-sec tp-lead"><p class="pg-lead">${lead}</p></div>
${bands.slice(0, 2).map(sec).join('\n')}
${join(T.short, u)}
${bands.slice(2).map(sec).join('\n')}
${feature(true, 'Learn them in your dialect', `<p>Hala teaches six Gulf dialects. Pick yours and every lesson uses its words, read by voices from that country. Switch any time; your progress in each one is kept.</p><p><a href="/khaleeji-arabic/">What is Khaleeji Arabic?</a></p>`,
  `<ul class="pg-dl">${ORDER.map(k => `<li><a href="/${D[k].slug}/">${flagSvg(C, k, 'pg-fl')}<b>${esc(D[k].full || D[k].nm)}</b></a></li>`).join('')}</ul>`)}
<nav class="pg-sec tp-more" aria-label="More topics"><h2>More topics</h2><ul>${TOPICS.filter(t => t !== T).map(t => `<li><a href="/${t.slug}/">${esc(t.name)}</a></li>`).join('')}</ul></nav>
<section class="hl-end"><div class="sadu"></div><div class="hl-endin"><p class="ar" lang="ar" dir="rtl">${esc(T.end || 'يلا!')}</p><h2>Your first lesson takes five minutes</h2><div class="hl-cta"><a class="btn for-out" href="/#signup">Create a free account</a><a class="btn for-in" href="/#topics">Back to topics</a><a class="btn ghost for-in" href="/#learn">Continue learning</a></div></div></section>`;
  return shell(C, {title: T.title, desc: T.desc, url, ogTitle: T.name, ld, body: withIcon(C, body), css: TCSS});
}

/* a rug with a landmark from each country, for pages about the whole Gulf */
const mixRug = C => `<div class="hl-rug"><div class="sadu"></div><div class="hl-tiles">${ORDER.map(d => { const l = C.SCN[d][0]; return `<svg class="hl-lm" viewBox="30 -6 160 116" preserveAspectRatio="xMidYMax meet" style="background:${C.SCC[d]};color:${C.SCC[d]}" role="img" aria-label="${esc(l.t)}">${l.s}</svg>`; }).join('')}</div><div class="sadu"></div><div class="hl-fringe"></div></div>`;

/* the hub: what Khaleeji is, its six dialects, how it differs from MSA, and links to every dialect and topic page */
const MSA_WORDS = ['هلا', 'شلونك؟', 'زين', 'شنو؟', 'وين؟', 'ليش؟', 'أبي', 'ماكو', 'وايد', 'مشكور', 'تمام', 'شوي'];
const FAQ = [
  ['Is Khaleeji the same as Saudi Arabic?', 'Partly. Najdi Arabic, spoken in Riyadh and central Saudi Arabia, is close to the other Gulf dialects and Hala teaches it as one of the six. The Arabic of Jeddah and Mecca (Hijazi) is a different dialect and is not usually counted as Khaleeji.'],
  ['Do I need to learn Modern Standard Arabic first?', 'No. Hala starts with the 28 letters and then teaches the Arabic people speak in the Gulf day to day. If you already know some Modern Standard Arabic, Hala shows you the standard word under each answer, so you can see what changed.'],
  ['Which Gulf dialect should I learn?', 'The one of the country you live in, or where your family and friends are from. The dialects are close enough that you will be understood across the Gulf with any of them, and in Hala you can switch any time without losing your progress.'],
  ['Can people from different Gulf countries understand each other?', 'Yes. The six dialects share most of their words and grammar. They differ most in small everyday words, like “what?”, “very” and “I want”, which is why Hala shows them side by side.'],
  ['Is Hala free?', 'Yes. Every lesson is free, on the web and on Android.'],
];

function hubPage(C) {
  const url = `${SITE}/khaleeji-arabic/`, its = items(C);
  const six = C.FLAT.filter(s => s.six).flatMap(s => s.six);
  const msa = MSA_WORDS.map(w => [its.get(w), C.MSA.get(w)]).filter(([i, m]) => i && m);
  const desc = 'Khaleeji, or Gulf Arabic, is the everyday Arabic of Kuwait, Bahrain, Qatar, the UAE, Oman and central Saudi Arabia. How the six dialects differ, how Khaleeji differs from Modern Standard Arabic, and where to start, with audio.';
  const ld = {'@context': 'https://schema.org', '@graph': [
    {'@type': 'Article', headline: 'What is Khaleeji Arabic?', description: desc, url, inLanguage: 'en', author: {'@type': 'Organization', name: 'Hala', url: SITE + '/'}, publisher: {'@type': 'Organization', name: 'Hala', url: SITE + '/'}, image: SITE + '/og.jpg'},
    {'@type': 'FAQPage', mainEntity: FAQ.map(([q, a]) => ({'@type': 'Question', name: q, acceptedAnswer: {'@type': 'Answer', text: a}}))},
    {'@type': 'BreadcrumbList', itemListElement: [{'@type': 'ListItem', position: 1, name: 'Hala', item: SITE + '/'}, {'@type': 'ListItem', position: 2, name: 'Khaleeji Arabic', item: url}]}]};
  const cell = (d, f) => `<td>${f ? `<div class="tp-c">${spk(f.ar, d)}<span><span class="ar" lang="ar" dir="rtl">${esc(f.ar)}</span><small>${esc(f.tr)}</small></span></div>` : ''}</td>`;
  /* a landmark from each country, for the hero rug */
  const body = `<section class="hl-hero">
  ${mixRug(C)}
  <div class="hl-intro">
    <p class="pg-kick"><span>Gulf Arabic</span><span class="ar" lang="ar" dir="rtl">اللهجة الخليجية</span></p>
    <h1>What is Khaleeji Arabic?</h1>
    <p class="hl-sub">Khaleeji (خليجي, “of the Gulf”), or Gulf Arabic, is the Arabic people speak day to day in Kuwait, Bahrain, Qatar, the UAE, Oman and central Saudi Arabia.</p>
    <div class="hl-cta"><a class="btn for-out" href="/#signup">Start learning for free</a><a class="btn for-in" href="/#topics">Topics</a><a class="btn ghost" href="#dialects">The six dialects</a></div>
  </div>
</section>
${feature(false, 'One language, six dialects', `<p>${arIn('Every Arab country writes and reads the same Modern Standard Arabic (فصحى, fuṣḥa), but at home, in the majlis and on WhatsApp people speak their own dialect. Around the Gulf that dialect is Khaleeji.')}</p><p>Khaleeji is not one fixed way of speaking. Each country has its own version, and the six are close enough that a Kuwaiti and an Omani understand each other easily. The differences that do exist are mostly in small, very common words, like “what?” and “very”.</p>`,
  `<div class="hl-chat">${['what?', 'very'].map(en => six.find(r => r.en === en)).filter(Boolean).flatMap(r => ['kw', 'ae', 'sa'].map(d => [d, r])).slice(0, 3).map(([d, r], i) => `<div class="hl-bub${i % 2 ? ' r' : ''}"><div><span class="ar" lang="ar" dir="rtl">${esc(r.forms[d].ar)}</span><small>${esc(r.forms[d].tr)} · “${esc(r.en)}” in ${esc(land(d))}</small></div>${spk(r.forms[d].ar, d)}</div>`).join('')}</div>`)}
<section class="pg-sec" id="dialects"><h2>The six Gulf dialects</h2>
  <p class="pg-lead">Hala teaches all six. Open one to hear what it sounds like.</p>
  <ul class="tp-dials">${ORDER.map(d => `<li><a href="/${D[d].slug}/">${flagSvg(C, d, 'pg-fl')}<span><b>${esc(D[d].head || (D[d].full || D[d].nm) + ' Arabic')}</b><span class="ar" lang="ar" dir="rtl">${esc(D[d].ar)}</span><small>${esc(cap(D[d].in.replace(/^in /, 'Spoken in ')))}</small></span></a></li>`).join('')}</ul>
</section>
<section class="pg-sec"><h2>Same word, six countries</h2>
  <p class="pg-lead">The same everyday phrases, the way each country says them. Tap one to hear it in that country’s voice.</p>
  <div class="tp-scroll"><table class="tp-six"><thead><tr><th scope="col">English</th>${ORDER.map(d => `<th scope="col">${flagSvg(C, d, 'tp-fl')}${esc(land(d))}</th>`).join('')}</tr></thead>
  <tbody>${six.map(r => `<tr><th scope="row">${esc(cap(r.en))}</th>${ORDER.map(d => cell(d, r.forms[d])).join('')}</tr>`).join('')}</tbody></table></div>
</section>
${join('Khaleeji')}
<section class="pg-sec"><h2>Khaleeji and Modern Standard Arabic</h2>
  <p class="pg-lead">If you learned Arabic at school or from a textbook, you learned Modern Standard Arabic (MSA). Gulf speech keeps most of its grammar but swaps many everyday words, and drops the case endings.</p>
  <div class="tp-scroll"><table class="tp-msa"><thead><tr><th scope="col">English</th><th scope="col">Khaleeji</th><th scope="col">MSA</th></tr></thead>
  <tbody>${msa.map(([i, m]) => `<tr><th scope="row">${esc(cap(i.en))}</th><td><div class="tp-c">${spk(i.ar)}<span><span class="ar" lang="ar" dir="rtl">${esc(i.ar)}</span><small>${esc(i.tr)}</small></span></div></td><td><div class="tp-c"><span><span class="ar" lang="ar" dir="rtl">${esc(m.ar)}</span><small>${esc(m.tr)}</small></span></div></td></tr>`).join('')}</tbody></table></div>
</section>
<section class="pg-sec"><h2>Sounds that change</h2>
  <p class="pg-lead">A few letters are said differently in the Gulf. Know these and many words you know from MSA become easy to recognise.</p>
  <ul class="pg-words">
    <li class="pg-w"><div class="pg-wa">${spk('صقر')}<span class="tp-snd" dir="ltr"><bdi lang="ar">ق</bdi> → g</span></div><small>Qahwa (coffee) becomes gahwa, and ṣaqr (falcon) becomes ṣagr.</small></li>
    <li class="pg-w"><div class="pg-wa">${spk('شلونچ؟')}<span class="tp-snd" dir="ltr"><bdi lang="ar">ك</bdi> → <bdi lang="ar">چ</bdi></span></div><small>Talking to a woman, k often becomes ch: shlonak? (how are you?) becomes shlonich?</small></li>
    <li class="pg-w"><div class="pg-wa">${spk('جمل')}<span class="tp-snd" dir="ltr"><bdi lang="ar">ج</bdi> → y</span></div><small>In parts of the Gulf j becomes y: jamal (camel) can be yamal.</small></li>
  </ul>
</section>
<section class="pg-sec"><h2>Learn by topic</h2>
  <ul class="tp-topics">${TOPICS.map(t => `<li><a href="/${t.slug}/"><b>${esc(t.name)}</b><small>${esc(t.sub)}</small></a></li>`).join('')}</ul>
</section>
<section class="pg-sec tp-faq"><h2>Questions</h2>${FAQ.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</section>
<section class="hl-end"><div class="sadu"></div><div class="hl-endin"><p class="ar" lang="ar" dir="rtl">يلا!</p><h2>Start with the 28 letters, in five minutes</h2><div class="hl-cta"><a class="btn for-out" href="/#signup">Create a free account</a><a class="btn for-in" href="/#topics">Back to topics</a><a class="btn ghost for-in" href="/#learn">Continue learning</a></div></div></section>`;
  return shell(C, {title: 'What is Khaleeji Arabic? The Gulf dialects, with audio | Hala', desc, url, ogTitle: 'What is Khaleeji Arabic?', ld, body: withIcon(C, body), css: TCSS});
}

/* what these pages add to the dialect pages' styles */
const TCSS = `.pg-kick a{color:inherit}
.pg-w em{display:block;font-style:normal;color:var(--ink);font-size:14px;margin-top:6px}
.pg-w p span small{color:inherit}
.tp-lead{padding-bottom:22px}
.tp-join{max-width:1040px;margin:0 auto 48px;padding:0 20px}
.tp-join+.pg-sec{padding-top:0}
.tp-join>.sadu{border-radius:14px 14px 0 0}
.tp-joinin{display:grid;grid-template-columns:1fr auto;align-items:center;gap:24px 40px;background:var(--card);border:2px solid var(--line);border-top:0;border-radius:0 0 18px 18px;padding:26px 30px}
.tp-joinin h2{font-size:clamp(24px,3vw,32px);color:var(--acc);margin:0 0 12px;line-height:1.15}
.tp-joinin ul{margin:0;padding:0 0 0 20px;color:var(--mut);font-size:16px;line-height:1.7}
.tp-joinbtn{display:grid;justify-items:center;gap:8px}.tp-joinbtn small{color:var(--mut);font-size:13px}
.tp-where{margin:0;color:var(--mut);font-size:16px;max-width:560px}.tp-back{color:var(--mut);font-size:14px}
.tp-dials,.tp-topics{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:14px}
.tp-dials a,.tp-topics a{display:flex;gap:14px;align-items:center;padding:16px 18px;background:var(--card);border:2px solid var(--line);border-bottom-width:5px;border-radius:14px;text-decoration:none;color:var(--ink)}
.tp-dials a:hover,.tp-topics a:hover{border-color:var(--warp)}
.tp-dials a>span,.tp-topics a{display:grid;gap:2px}.tp-dials .ar{font-size:18px;color:var(--acc)}
.tp-dials small,.tp-topics small{color:var(--mut);font-size:14px}
.tp-scroll{overflow-x:auto;border:2px solid var(--line);border-radius:16px;background:var(--card)}
.tp-scroll table{border-collapse:collapse;width:100%;min-width:620px;text-align:start}
.tp-six{min-width:1000px!important}
.tp-scroll th,.tp-scroll td{padding:10px 12px;border-bottom:1.5px solid var(--line);vertical-align:middle;text-align:start}
.tp-scroll tr:last-child>*{border-bottom:0}
.tp-scroll thead th{font-size:14px;color:var(--mut);white-space:nowrap;background:var(--wool)}
.tp-scroll tbody th{font-weight:600;font-size:15px;min-width:120px}
.tp-scroll .ar{font-family:'Noto Naskh Arabic',serif;font-weight:700;font-size:20px;display:block;line-height:1.5}
.tp-scroll small{display:block;color:var(--mut);font-size:13px}
.tp-c>span{display:grid;justify-items:start}.tp-snd{font-size:24px;font-weight:700;color:var(--ink)}.tp-snd bdi{font-family:'Noto Naskh Arabic',serif}
.tp-c{display:flex;align-items:center;gap:10px}.tp-c .spk{width:34px;height:34px}.tp-c .spk svg{width:18px;height:18px}
.tp-fl{width:22px;height:15px;border-radius:2px;vertical-align:-2px;margin-inline-end:6px;box-shadow:0 0 0 1px var(--line)}
.tp-ls{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:14px}
.tp-l{background:var(--card);border:2px solid var(--line);border-radius:18px;padding:14px 16px 16px;display:grid;gap:10px;align-content:start}
.tp-lh{display:flex;align-items:center;gap:12px}
.tp-lb{font-family:'Noto Naskh Arabic',serif;font-weight:700;font-size:52px;line-height:1.1;color:var(--ink);min-width:44px;text-align:center}
.tp-ln{display:grid;margin-inline-start:auto;text-align:end}.tp-ln b{font-size:18px}.tp-ln small{color:var(--mut);font-size:14px}
.tp-lhint{margin:0;color:var(--mut);font-size:14px;line-height:1.45}
.tp-lhint bdi{font-family:'Noto Naskh Arabic',serif;font-weight:700;color:var(--ink)}
.tp-lf{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(4,1fr);gap:6px;direction:ltr}
.tp-lf li{display:grid;justify-items:center;background:var(--wool);border-radius:10px;padding:4px 2px 6px}
.tp-lf span{font-family:'Noto Naskh Arabic',serif;font-weight:700;font-size:24px;line-height:1.5}
.tp-lf small{color:var(--mut);font-size:11px}
.tp-lw{display:flex;align-items:center;gap:10px;padding-top:10px;border-top:1.5px dashed var(--line);flex-wrap:wrap}
.tp-lw .spk{width:34px;height:34px}.tp-lw .spk svg{width:18px;height:18px}
.tp-lw .ar{font-family:'Noto Naskh Arabic',serif;font-weight:700;font-size:22px}
.tp-lw small{color:var(--mut);font-size:13px}
.tp-hfl{width:42px;height:28px;border-radius:4px;vertical-align:-1px;margin-inline-end:14px;box-shadow:0 0 0 1px var(--line)}
.tp-more ul{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:10px}
.tp-more a{display:block;padding:9px 16px;background:var(--card);border:2px solid var(--line);border-radius:999px;text-decoration:none;color:var(--ink);font-weight:600;font-size:15px}
.tp-more a:hover{border-color:var(--warp)}
.tp-faq details{border-bottom:1.5px solid var(--line);padding:14px 0}
.tp-faq summary{cursor:pointer;font-weight:600;font-size:18px}
.tp-faq details p{color:var(--mut);margin:10px 0 0;max-width:720px}
@media (max-width:820px){.tp-join{padding:0 16px;margin-bottom:36px}.tp-joinin{grid-template-columns:1fr;text-align:start;padding:22px}.tp-faq{text-align:start}}`;

/* the alphabet page: the 28 letters in the course's own sets of four, each with its sound, shapes and a Gulf word, then the vowels */
function alphabetPage(C, T) {
  const u = C.UNITS.find(x => x.t === T.unit), url = `${SITE}/${T.slug}/`, its = items(C);
  const sets = u.st.filter(s => s.L && !s.rev);
  const reading = C.UNITS.find(x => x.t === 'First reading').st.filter(s => /vowels/i.test(s.n));
  const ld = {'@context': 'https://schema.org', '@graph': [
    {'@type': 'LearningResource', name: T.name, description: T.desc, url, inLanguage: 'en', teaches: 'The Arabic alphabet', isAccessibleForFree: true, learningResourceType: 'Alphabet chart',
      provider: {'@type': 'Organization', name: 'Hala', url: SITE + '/'}},
    {'@type': 'BreadcrumbList', itemListElement: [{'@type': 'ListItem', position: 1, name: 'Hala', item: SITE + '/'}, {'@type': 'ListItem', position: 2, name: 'Khaleeji Arabic', item: SITE + '/khaleeji-arabic/'}, {'@type': 'ListItem', position: 3, name: T.name, item: url}]}]};
  const letter = l => `<li class="tp-l"><div class="tp-lh">${spk(l.ar)}<span class="tp-lb" lang="ar" dir="rtl">${l.ar}</span><span class="tp-ln"><b>${esc(l.nm)}</b><small>${esc(C.sndLabel(l))}</small></span></div>
    <p class="tp-lhint">${arIn(cap(l.hint))}</p>
    <ol class="tp-lf" aria-label="Its shapes">${C.forms(l.ar).map(([n, f]) => `<li><span lang="ar" dir="rtl">${f}</span><small>${n}</small></li>`).join('')}</ol>
    <div class="tp-lw">${spk(l.w)}<span class="ar" lang="ar" dir="rtl">${esc(l.w)}</span><small>${esc(l.wt)} · ${esc(l.we)}</small></div></li>`;
  const set = s => `<section class="pg-sec"><h2>${esc(s.n)}</h2><ul class="tp-ls">${[...s.L].map(c => C.LBY[c]).filter(Boolean).map(letter).join('')}</ul></section>`;
  const bub = (ar, i) => { const w = C.LET.find(l => l.w === ar), it = its.get(ar) || (w && {tr: w.wt, en: w.we}); return `<div class="hl-bub${i % 2 ? ' r' : ''}"><div><span class="ar" lang="ar" dir="rtl">${esc(ar)}</span><small>${esc(it.tr)} · ${esc(cap(it.en))}</small></div>${spk(ar)}</div>`; };
  const body = `<section class="hl-hero">
  ${rug(C, u.sc)}
  <div class="hl-intro">
    <p class="pg-kick"><a href="/khaleeji-arabic/">Khaleeji Arabic</a><span aria-hidden="true">›</span><span>${esc(u.t)}</span><span class="ar" lang="ar" dir="rtl">${esc(u.ar)}</span></p>
    <h1>${esc(T.h1)}</h1>
    <p class="hl-sub">${esc(T.sub)}</p>
    <div class="hl-cta"><a class="btn for-out" href="/#signup">Create a free account</a><a class="btn for-in" href="/#topics">Back to topics</a><a class="btn ghost" href="#letters">See all 28 letters</a></div>
  </div>
</section>
${feature(false, esc(T.about), [...T.intro, u.tip].map(p => `<p>${arIn(p)}</p>`).join(''), `<div class="hl-chat">${T.chat.map(bub).join('')}</div>`)}
<div id="letters" class="pg-sec tp-lead"><p class="pg-lead">The letters in the order Hala teaches them, four at a time. Each card shows the letter’s name and sound, its shape alone and at the start, middle and end of a word, and a Gulf word that uses it. Tap a red button to hear it.</p></div>
${sets.slice(0, 3).map(set).join('\n')}
${join(T.short, u)}
${sets.slice(3).map(set).join('\n')}
${reading.map(s => `<section class="pg-sec"><h2>${esc(s.n)}</h2><ul class="pg-words">${s.items.map(it => card(C, it)).join('')}</ul></section>`).join('\n')}
${feature(true, 'Then on to real Gulf Arabic', `<p>Once you can read the letters, Hala moves on to the Arabic people speak every day: greetings, numbers, the majlis, the souq. Pick one of six Gulf dialects and every lesson uses its words, read by voices from that country.</p><p><a href="/khaleeji-arabic/">What is Khaleeji Arabic?</a></p>`,
  `<ul class="pg-dl">${ORDER.map(k => `<li><a href="/${D[k].slug}/">${flagSvg(C, k, 'pg-fl')}<b>${esc(D[k].full || D[k].nm)}</b></a></li>`).join('')}</ul>`)}
<nav class="pg-sec tp-more" aria-label="More topics"><h2>More topics</h2><ul>${TOPICS.filter(t => t !== T).map(t => `<li><a href="/${t.slug}/">${esc(t.name)}</a></li>`).join('')}</ul></nav>
<section class="hl-end"><div class="sadu"></div><div class="hl-endin"><p class="ar" lang="ar" dir="rtl">يلا!</p><h2>Start with the 28 letters, in five minutes</h2><div class="hl-cta"><a class="btn for-out" href="/#signup">Create a free account</a><a class="btn for-in" href="/#topics">Back to topics</a><a class="btn ghost for-in" href="/#learn">Continue learning</a></div></div></section>`;
  return shell(C, {title: T.title, desc: T.desc, url, ogTitle: T.name, ld, body: withIcon(C, body), css: TCSS});
}

/* every page: [path, html] */
async function topicPages() {
  const C = await loadCourse();
  C.MSA = (await import('../src/data/msa.js')).MSA;
  Object.assign(C, await import('../src/data/letters.js'));
  /* the app's Topics tab (src/data/topics.js) links to these pages: each of its links must be a page here, made from the same unit */
  const {TOPICS: TAB} = await import('../src/data/topics.js');
  for (const [slug, key] of TAB.flatMap(t => t.ts)) {
    const T = TOPICS.find(x => x.slug === slug), u = C.UNITS.find(x => x.key === key);
    if (!T || !u || T.unit !== u.t) throw new Error(`src/data/topics.js lists /${slug}/ for unit ${key}, but tools/topics.js has no such page for that unit`);
  }
  return [...TOPICS.map(T => [`${T.slug}/index.html`, T.special === 'alphabet' ? alphabetPage(C, T) : topicPage(C, T)]), ['khaleeji-arabic/index.html', hubPage(C)]];
}
const TOPIC_URLS = [`${SITE}/khaleeji-arabic/`, ...TOPICS.map(T => `${SITE}/${T.slug}/`)];

export {topicPages, TOPIC_URLS};
