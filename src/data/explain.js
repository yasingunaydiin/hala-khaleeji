/* A short explanation for each lesson (band), shown as the first card of every lesson, practice included (src/lessons/questions.js). Keyed by band id (unit key + '-' + band
   number), which never changes, so the text never moves progress.
   Each entry: the text (paragraphs split by \n) and then links, each 'Label|url'.
   Keep them dialect-neutral: a learner may take the band in any of the six dialects (src/data/variants.js swaps
   the words), so don't quote a word that a dialect replaces. tools/check-questions.js checks this and the links' form. */
const W=p=>'https://en.wikipedia.org/wiki/'+p;
const EX={
/* A0 · The alphabet */
'0-0':[`Arabic is written from right to left, and most letters join to the letter after them, so a letter changes shape a little depending on where it sits in a word. Don’t worry about the shapes yet: here you learn each letter’s name and sound.
Notice that ب ت ث have the same body. Only the dots change: one dot below is b, two above is t, three above is th. Dots matter a lot in Arabic.`,`The Arabic alphabet|${W('Arabic_alphabet')}`],
'0-1':[`Another family that shares one shape: ج ح خ. One dot below is j, no dot is ḥ, one dot above is kh.
ḥ (ح) has no English match. Breathe out hard from deep in your throat, like fogging up a mirror. kh (خ) is the rough sound in Scottish “loch”. In much of the Gulf ج is often said like a y, which you will meet later.`,`Arabic sounds|${W('Arabic_phonology')}`],
'0-2':[`د and ذ are a pair: no dot is d, a dot on top is dh, the “th” in “this”. ر and ز are a pair too: r is rolled like in Spanish, z has a dot.
These four letters never join to the letter after them, which is why you will see little gaps inside words.`],
'0-3':[`ش is س with three dots: s becomes sh. ص and ض are “heavy” letters: say them with the back of your tongue raised, so the sound comes out deeper and fuller than s and d.
ط is a heavy t. Heavy letters also darken the vowels around them, so a word like “ṣabaaḥ” sounds rounder than you might expect.`],
'0-4':[`ظ is the heavy version of ذ. In the Gulf it usually sounds the same as ض.
ع (ʿain) and غ (ghain) look alike, one dot apart. ʿain is squeezed from the middle of your throat, a sound English doesn’t have, so it takes practice. ghain is like a French r, gargled softly at the back. ف is f.`,`ʿAin|${W('Ayin')}`,`Ghain|${W('Ghayn')}`],
'0-5':[`ق is a deep k from the very back of the throat. In everyday Gulf speech it is usually said as a hard g, so you will often see it written “g” in this course.
ك is k, ل is l and م is m. The letters ل and ا join into the special shape لا, which also means “no”.`,`Qaaf|${W('Qaf')}`],
'0-6':[`ن is n and ه is h, a soft breath. و and ي are special: at the start of a syllable they are the consonants w and y, but after another letter they usually stretch a vowel into “oo” and “ee”. You will see this in First reading.`,`Waaw|${W('Waw_(letter)')}`],
'0-7':[`A review of all 28 letters, mixed together: names, sounds, and words that start with each letter. Take your time. If one letter keeps tricking you, go back to its band and practise it again.`],
/* A0 · First reading */
'1-0':[`Arabic writes the consonants as letters. The short vowels a, i and u are tiny marks instead: a dash above the letter (fatha) is a, a dash below (kasra) is i, and a little curl above (damma) is u.
Everyday writing leaves these marks out, and readers fill in the vowels from knowing the word. Beginners’ books, children’s books and the Qur’an show them.`,`Arabic vowel marks|${W('Arabic_diacritics')}`],
'1-1':[`Long vowels are written with real letters, and three letters do this job: alif (ا), waaw (و) and yaa (ي).
Alif after a letter makes a long “aa”. Waaw and yaa have two jobs: at the start of a word or syllable they are the consonants w and y (as in ورد ward, “roses”), but after another letter they stretch the vowel. So بو, a b followed by waaw, reads “boo”, not “bw”, and بي, a b followed by yaa, reads “bee”.
That’s also why everyday writing can skip the short-vowel marks: the long vowels are always written.`,`Alif|${W('Alif')}`,`Waaw|${W('Waw_(letter)')}`],
'1-2':[`Your first real words, written as Arabic is usually written: without the short-vowel marks. Use the long vowels to help you. In بيت the yaa is the “ai” sound, and in نور the waaw is the long “oo”.
If a word has no long vowel, like تمر, you just have to know it. That comes quickly with practice.`],
'1-3':[`Words you will see everywhere in the Gulf: on signs, in shop names and on banknotes. The falcon, the camel, the palm and the dallah coffee pot are symbols of Gulf life and heritage.`,`The dallah|${W('Dallah_(coffee_pot)')}`,`Date palm|${W('Date_palm')}`],
/* A0 · Greetings */
'2-0':[`Greetings matter a lot in the Gulf. Always greet before you ask anything, even in a shop.
السلام عليكم (“peace be upon you”) works everywhere and with everyone, and the reply is always وعليكم السلام. هلا and مرحبا are more casual, for friends and family.`,`As-salamu alaykum|${W('As-salamu_alaykum')}`],
'2-1':[`In Arabic, “you” changes for a man or a woman, so “how are you?” has two forms. Listen for the ending: the woman’s form ends in a different sound.
The usual answer isn’t “fine” but “praise God” (الحمد لله): you thank God whether your day is good or not. It’s polite to ask back.`,`Alhamdulillah|${W('Alhamdulillah')}`],
'2-2':[`Morning and evening greetings come in pairs: the reply repeats the greeting with a nicer word. “Morning of goodness” is answered with “morning of light”.
You’ll hear these at work, in shops and on the phone. Answering with the right pair shows good manners.`],
'2-3':[`A few small words go a long way. إن شاء الله (“God willing”) is said about anything in the future, from a meeting tomorrow to a trip next year. It can mean a real yes, or a polite maybe.
Gulf Arabic has a few ways to say thank you: شكراً is fine everywhere, and you will learn warmer ones later.`,`Inshallah|${W('Inshallah')}`],
/* A0 · Everyday words */
'3-0':[`Question words are the most useful words you can learn: with just a question word and a noun, people will understand you.
In Gulf Arabic the question word usually comes first, and your voice rises at the end, just like in English.`],
'3-1':[`Arabic has a separate “you” for a man and for a woman, and you will hear the difference in verbs and endings too. Gulf speech often drops “I” and “you” when the verb already shows who it is, but they are useful for emphasis: “me? I’m fine”.`,`Arabic pronouns|${W('Arabic_pronouns')}`],
'3-2':[`To say you don’t want or don’t have something, put ما in front. That small word turns most verbs negative.
“I have” in Arabic is really “with me” (عندي), so there is no separate verb “to have”.`],
'3-3':[`These little words fill everyday speech and make you sound natural. يلا (“come on, let’s go”) and خلاص (“done, enough”) are understood all over the Arab world.
Use يعني the way English speakers use “like” or “I mean” while thinking of the next word.`],
/* A0 · Numbers */
'4-0':[`Numbers are the same across the Gulf, so this unit is shared by every dialect. Gulf speech shortens some of them, and you will hear the “th” in ثلاثة said as a “t” by many people.
When you count things, the number usually comes before the noun.`],
'4-1':[`Six to ten finish the basics. With them you can say prices, phone numbers and times.
Fun fact: unlike the words, numbers are written from left to right, even inside right-to-left Arabic text.`],
'4-2':[`Many Gulf signs, receipts and number plates use the Eastern Arabic digits (١ ٢ ٣). They work exactly like the digits you know, only the shapes differ.
A tip: ٠ is zero and ٥ is five, which surprises many learners at first.`,`Eastern Arabic numerals|${W('Eastern_Arabic_numerals')}`],
/* A0 · Conversations */
'5-0':[`Now you build whole sentences. Arabic doesn’t need “am”, “is” or “are” in the present: “I from Dubai” is a correct sentence.
After you meet someone, a warm “nice to meet you” is expected, and people often ask where you are from.`],
'5-1':[`Gulf cafés serve both Arabic coffee and sweet tea. Ordering is simple: “I want…” plus the thing, and “please” at the end.
Asking for the bill is polite and normal. Friends often fight to pay it: insisting on paying is a sign of generosity.`],
'5-2':[`Directions in the Gulf are given with landmarks more than street names: the mall, the mosque, the roundabout. Learn right, left and straight, and point while you speak.`],
'5-3':[`In shops with price tags you pay the price, but in the souq bargaining is normal and friendly. Ask the price, say it is expensive with a smile, and see what happens. You will learn more in A1.`,`Souq|${W('Souq')}`],
/* A0 · Around the Gulf */
'6-0':[`Some favourite words of Kuwait. Kuwaitis say ماكو for “there isn’t” and اكو for “there is”, words also used in Iraq. They also turn many k sounds into ch, as in چذي (“like this”).`,`Kuwaiti Arabic|${W('Kuwaiti_Arabic')}`],
'6-1':[`Bahraini speech has its own flavour. ويش is “what?” and حيل means “very”. The way people speak can even show which village or community they come from.`,`Bahrani Arabic|${W('Bahrani_Arabic')}`],
'6-2':[`Qataris answer “yes” with هيه, and say واجد for “a lot”. Qatari hospitality is famous, and يا هلا وغلا is a very warm welcome.`,`Qatari Arabic|${W('Qatari_Arabic')}`],
'6-3':[`Emiratis greet with شحالك؟ and say شو for “what?”. مب means “not”: “mub zain”, not good. You’ll hear these in Dubai, Abu Dhabi and across the Emirates.`,`Emirati Arabic|${W('Emirati_Arabic')}`],
'6-4':[`Omani Arabic sounds a little different from the rest of the Gulf. Many Omanis say مو for “what?” and باغي for “I want” (a woman says baaya). Omani Arabic also varies a lot between the coast, the mountains and the south.`,`Omani Arabic|${W('Omani_Arabic')}`],
'6-5':[`Saudi Arabia is big, and its two best-known ways of speaking are Najdi in the centre (Riyadh) and Hijazi in the west (Jeddah, Makkah). وش is the Riyadh “what?”, إيش the Jeddah one. مرة means “very” all over.`,`Najdi Arabic|${W('Najdi_Arabic')}`,`Hijazi Arabic|${W('Hijazi_Arabic')}`],
/* A1 · Everyday expressions */
'A1.0-0':[`These phrases mention God, and you will hear them from everyone, religious or not, all day long.
ما شاء الله (“God has willed it”) is said when you admire something or someone: a baby, a new car, good news. It also wishes that nothing bad happens to it. سبحان الله shows amazement.`,`Mashallah|${W('Masha%27Allah')}`,`Inshallah|${W('Inshallah')}`],
'A1.0-1':[`Little words that keep conversations moving. خلاص closes things (“done, that’s it”), يلا gets people moving, and ما عليه calms a small problem down: “never mind, no worries”.
Your tone matters with these: said sharply, خلاص can mean “stop it”.`],
'A1.0-2':[`Kind phrases come in pairs, with a fixed reply. When someone says “God give you strength” to thank you for your work, you answer “and to you”. Learning the reply is as important as the phrase.
مبروك (congratulations) works for anything good: a new job, a wedding, a new phone.`],
'A1.0-3':[`Gulf small talk starts with family. Asking how someone’s family is, before anything else, is polite and expected.
“Where have you been?” isn’t a real question: it means “I missed you”.`],
/* A1 · The majlis and gahwa */
'A1.1-0':[`The majlis is the sitting room where guests are welcomed, often with cushions along the walls. Hosts welcome you again and again, and you answer each welcome with a thank-you.
A typical exchange: the host says you light up the place, and you answer that the light is theirs.`,`Majlis|${W('Majlis')}`],
'A1.1-1':[`Gulf Arabic coffee (gahwa) is light, flavoured with cardamom and sometimes saffron, and poured from a dallah into small cups without handles. Dates are served with it.`,`Arabic coffee|${W('Arabic_coffee')}`,`The dallah|${W('Dallah_(coffee_pot)')}`],
'A1.1-2':[`Coffee has manners. The host pours a little at a time and keeps refilling your cup. When you have had enough, gently shake the cup from side to side as you hand it back.
Holding the cup out without shaking it means “more, please”. Incense (bukhoor) is often passed around at the end of a visit.`,`Arabic coffee|${W('Arabic_coffee')}`,`Bukhoor|${W('Bukhoor')}`],
'A1.1-3':[`In the majlis the host offers, and offers again. It’s polite to say no once before accepting. Use the warm thank-yous from this band when someone serves you.`],
/* A1 · Food */
'A1.2-0':[`Gulf food is built around rice, meat, fish and spices. Machboos (spiced rice with meat) is the national dish in several countries. Harees is served in Ramadan and at weddings. Luqaimat are sweet fried dumplings with date syrup.
Karak is strong tea cooked with milk, sugar and cardamom, sold at little shops everywhere.`,`Machboos|${W('Machbous')}`,`Harees|${W('Harees')}`,`Luqaimat|${W('Luqaimat')}`,`Karak tea|${W('Karak_tea')}`],
'A1.2-1':[`Basic words for the table. In the Gulf, the everyday word for rice comes from a word that means “life”: rice is that central.
Many Gulf speakers say j as y, so you may hear one word with a y where you expected a j.`,`Emirati cuisine|${W('Emirati_cuisine')}`,`Kuwaiti cuisine|${W('Kuwaiti_cuisine')}`],
'A1.2-2':[`Ordering is like the café, with more detail: what do you have, what do you recommend, and “without onion”. سفري means “to take away”, from the word for travel.
Saying the bill is on you is generous, and your friends may argue with you about it.`],
'A1.2-3':[`Describing taste. حلو means both “sweet” and “nice”, so you will hear it everywhere, not only about food.
When your host offers more, “I’m full” with “praise God” is the polite way to stop.`],
/* A1 · The souq */
'A1.3-0':[`Each Gulf country has its own money: the dinar in Kuwait and Bahrain, the riyal in Qatar and Saudi Arabia, the rial in Oman and the dirham in the UAE. Cash is still common in old souqs, but cards are used almost everywhere.`,`Gulf Cooperation Council|${W('Gulf_Cooperation_Council')}`],
'A1.3-1':[`Tens are easy once you see the pattern: most of them are the number with -een at the end (thalatha, three; thalatheen, thirty). Two hundred has its own short form instead of “two hundreds”.
In prices, the bigger unit comes first, as in English.`],
'A1.3-2':[`Bargaining in the souq is a friendly game. Ask the best price, say it’s expensive for you, offer less, and meet in the middle. Smile the whole time.
Saying you will try another shop is the strongest move, and often brings the price down.`,`Haggling|${W('Haggling')}`],
'A1.3-3':[`Words to choose what you buy: size, colour, new or cheap. Adjectives come after the noun in Arabic: “a shirt big”, not “a big shirt”.`],
/* A1 · Getting around */
'A1.4-0':[`Gulf cities are built around roundabouts and traffic lights, so directions use them a lot: “after the roundabout”, “at the light”.
Front and behind, next to and after: with these you can follow almost any directions.`],
'A1.4-1':[`Places you will need. Many Gulf words for modern places are borrowed from English, like the mall. The seafront promenade, the corniche, is where families walk in the evening.`],
'A1.4-2':[`Taxi phrases. Say where you are going, then guide the driver near the end with right, left and straight. Ask the fare before you start if there’s no meter.`],
'A1.4-3':[`Asking the way politely: start with an excuse me, then ask. People often walk you there or explain with landmarks. “Is it far?” is a good question, because “close” in a hot Gulf summer can still be a long walk.`],
/* A1 · Gulf weather */
'A1.5-0':[`Summer in the Gulf reaches 45 to 50 °C, and on the coast the humidity makes it feel even hotter. Dust storms, carried by the shamal wind, can turn the sky orange.
Rain is rare, so when it comes, people get excited.`,`Shamal wind|${W('Shamal_(wind)')}`,`Dust storm|${W('Dust_storm')}`],
'A1.5-1':[`The Gulf has two main seasons: a long hot summer and a short, lovely winter. Winter is the time for desert camping (a kashta), picnics and sitting outside.
The air conditioner is the most important machine in a Gulf house.`,`Climate of the UAE|${W('Climate_of_the_United_Arab_Emirates')}`],
'A1.5-2':[`Weather is the easiest small talk anywhere. In the Gulf people mostly complain about the heat and humidity. Agreeing is the friendly answer.`],
'A1.5-3':[`Two words for temperature can describe a thing or a person, so watch the context: is the tea hot, or are you hot? Some words here describe how you feel, like sweaty or cold.`],
/* A2 · Ramadan and Eid */
'A2.0-0':[`In Ramadan, Muslims fast from dawn to sunset. Iftar breaks the fast at sunset, often with dates and water first. Suhoor is the meal before dawn.
In the Gulf, a ghabga is a late-night Ramadan gathering with food and friends. Gergean is a mid-Ramadan night when children go from house to house collecting sweets.`,`Ramadan|${W('Ramadan')}`,`Iftar|${W('Iftar')}`,`Gergean|${W('Qarqe%27an')}`],
'A2.0-1':[`Eid al-Fitr celebrates the end of Ramadan, and starts when the new moon is seen. People pray the Eid prayer in the morning, visit family, wear new clothes, and children receive Eid money (eidiyya).`,`Eid al-Fitr|${W('Eid_al-Fitr')}`,`Eidi|${W('Eidi')}`],
'A2.0-2':[`Ramadan and Eid greetings come with fixed replies. When someone wishes you a generous Ramadan, you answer that God is more generous. For Eid, “may you see it again many times” is a lovely wish.`],
'A2.0-3':[`Your first reading passage. Read it once for the general idea, then read again and tap the lines you need to hear. Don’t worry about understanding every word.`,`Gergean|${W('Qarqe%27an')}`],
/* A2 · WhatsApp Arabic */
'A2.1-0':[`When people text Arabic in Latin letters, they use numbers for the sounds English has no letter for. 7 is ح (it looks like it), 3 is ع (a mirror image), 2 is the glottal stop, and 5 is often خ.
So “7abibi” is حبيبي. It looks strange at first, but you will read it fast in a day.`,`Arabic chat alphabet|${W('Arabic_chat_alphabet')}`],
'A2.1-1':[`Short messages use the same words as speech, written the way they sound. Vowels are spelled however the writer likes, so “wenk” and “weink” are the same word.`],
'A2.1-2':[`Read real-looking chats. Look for the number letters first, then sound the word out. Context helps a lot: a message about the airport and being late is probably about a pickup.`],
'A2.1-3':[`How to reply like a local. Gulf thank-yous are warm and a little poetic: “you didn’t fall short”, “on my head”. Use them and people will smile.`],
/* A2 · Heritage */
'A2.2-0':[`Before oil, pearl diving was the Gulf’s main industry. Divers went down on one breath with a nose clip and a stone weight, again and again, for months at sea. The captain (nokhatha) led the ship.
Pearling is still remembered in songs, museums and festivals. Bahrain’s Pearling Path is a UNESCO World Heritage Site.`,`Pearl hunting|${W('Pearl_hunting')}`],
'A2.2-1':[`Falconry is an old Bedouin hunting tradition and still loved across the Gulf. Falcons wear a leather hood (burqa) to keep them calm. There are falcon hospitals, falcon passports and falcon races.`,`Falconry|${W('Falconry')}`],
'A2.2-2':[`The desert (al-barr) is part of Gulf identity: the Bedouin life, camels, tents and fires under the stars. Many families still go camping in the desert in winter.`,`Bedouin|${W('Bedouin')}`,`Al Sadu weaving|${W('Al_Sadu')}`],
'A2.2-3':[`The sea gave the Gulf fish, trade and pearls. Wooden dhows carried goods to India and East Africa. Some dhows still sail today, and old harbours are full of them.`,`Dhow|${W('Dhow')}`],
/* A2 · Same word, six countries */
'A2.3-0':[`Every Gulf country greets a little differently, and Gulf people enjoy guessing where someone is from by their words. Here you hear the same question in all six. Notice which ones are close and which sound very different.`,`Gulf Arabic|${W('Gulf_Arabic')}`],
'A2.3-1':[`Small, common words change most from country to country. You don’t need to learn all of them. Recognising them helps you understand people from everywhere in the Gulf.`,`Varieties of Arabic|${W('Varieties_of_Arabic')}`],
/* B1 · What happened? */
'B1.0-0':[`The past tense. For “I did it”, Gulf Arabic puts -t at the end of the verb. Learn the past forms as words at first: the pattern will start to feel natural.`,`Arabic verbs|${W('Arabic_verbs')}`],
'B1.0-1':[`The ending of a past verb tells you who did it: -na is “we”, -aw is “they”, and a man or woman “you” or “she” has its own ending. “He” has no ending at all, the bare verb.
Once you know these endings, you can use them on any verb.`,`Arabic verbs|${W('Arabic_verbs')}`],
'B1.0-2':[`Talking about your weekend uses the past tense with everyday verbs. “It was” is كان, the same word you will use to say “I used to” later on.`],
'B1.0-3':[`Your first listening conversation. Play it all once without reading. Then answer the questions, and open the words only if you need them. Understanding the gist is the goal.`],
/* B1 · Plans */
'B1.1-0':[`Most Gulf days of the week are numbers: Sunday is “day one”, Monday “day two” and so on. Since 2022 most Gulf countries have a Saturday–Sunday or Friday–Saturday weekend, and many people just say “the weekend”.`,`Workweek and weekend|${W('Workweek_and_weekend')}`],
'B1.1-1':[`Telling the time: “the hour” plus the number. Half past is “and a half”, quarter to is “except a quarter”. Gulf people often use English words for times too.`],
'B1.1-2':[`For the future, add b- to the start of the present verb: “I go” becomes “I will go”. That single sound does the whole job.`,`Arabic verbs|${W('Arabic_verbs')}`],
'B1.1-3':[`A conversation about making plans. Listen for the days, times and places, and how people agree. “How about it?” is a friendly way to suggest anything.`],
/* B1 · What I think */
'B1.2-0':[`To say you like something, Gulf Arabic says “it pleases me”, so the thing you like is the one doing the verb. This feels strange at first but quickly becomes natural.`],
'B1.2-1':[`Gulf people disagree gently. Before saying no, they often agree with part of what you said: “you have a point, but…”. A strong disagreement is said softly, often with a smile.`],
'B1.2-2':[`Because the thing you like does the verb, the verb changes with it: masculine and feminine things take different forms. The verb also shows who likes it.`],
'B1.2-3':[`Friends deciding where to eat. Listen for the opinions: who wants what, and why. Notice how they agree in the end.`],
/* B1 · Everyday problems */
'B1.3-0':[`At the doctor’s, “I have” plus the problem works for most things: a headache, a fever, a cough. For pain, say the body part and “hurts me”.
Pharmacists in the Gulf give advice too, and often speak English and Arabic.`],
'B1.3-1':[`Things break, especially air conditioners in summer. Say what’s broken, then ask when someone can come. A broken AC in July is an emergency, and people will understand your urgency.`],
'B1.3-2':[`A car that breaks down on the road. Listen for what happened and what they decide to do. “Don’t worry” is a phrase you will hear a lot.`],
'B1.3-3':[`Complain politely: start with “excuse me”, explain the problem calmly, then ask for help. Asking for the manager is fine, but a calm tone gets better results.`],
/* B1 · Work */
'B1.4-0':[`Dawaam means working hours, and people ask “when does your dawaam finish?”. Office life in the Gulf mixes Arabic and English: an email is just an email.`],
'B1.4-1':[`Everyday work sentences. You can join two actions with “and”: “I’ll finish work and come”. Saying you were unwell is the usual reason for missing a day.`],
'B1.4-2':[`كان (was) turns the present into “used to”. Put it before a present verb to talk about old habits, like how things were in your grandparents’ time.`,`Arabic verbs|${W('Arabic_verbs')}`],
'B1.4-3':[`Asking your manager for a day off. Notice the polite opening (“do you have a minute?”), the reason, and the offer to finish your work first.`],
/* B1 · Big moments */
'B1.5-0':[`Weddings and births are big family events in the Gulf. Each congratulation has its own reply. To an unmarried friend at a wedding, people add “may you be next!”.`,`Arabic wedding|${W('Arabic_wedding')}`],
'B1.5-1':[`Visiting someone who is ill is important. Each phrase has a set answer: when someone wishes you well, you wish them safety back.`],
'B1.5-2':[`Condolences are formal and fixed. When someone passes away, families receive visitors for three days, often in a majlis or tent. Visitors say a short phrase, sit, drink coffee and leave. Knowing these phrases shows real respect.`,`Islamic funeral|${W('Islamic_funeral')}`],
'B1.5-3':[`A visit to someone back from hospital. Listen for the warm phrases and the replies, and what the visitor brings.`],
/* B1 · Gulf stories */
'B1.6-0':[`Bu Darya (“the father of the sea”) is a sea creature from Gulf folklore that called sailors by name at night and pulled them into the water. Pearl divers told this story on long trips at sea.`],
'B1.6-1':[`Um Al-Duwais is a beautiful woman in Gulf folk tales who smells of perfume and incense but has one leg like a donkey’s and carries a sickle. Parents told the story to keep young men away from strangers at night.`,`Jinn|${W('Jinn')}`],
'B1.6-2':[`The midday donkey was a story to keep children inside during the hot midday rest. Children who went out at noon would meet it in the empty streets of the neighbourhood.`],
'B1.6-3':[`Children asking grandma for a story. The opening “please, please!” is a strong Gulf way to beg. Listen to which story she picks, and why.`],
/* B1 · Same sentence, six countries */
'B1.7-0':[`Questions change the most between countries, because the question word changes. You will be understood with any of them, but a local one always gets a smile.`,`Gulf Arabic|${W('Gulf_Arabic')}`],
'B1.7-1':[`Whole everyday sentences in all six dialects. Notice that only one or two words change. The rest of the sentence is the same everywhere in the Gulf.`],
};
const exOf=s=>{const e=EX[s.id];return e?{t:e[0],lk:e.slice(1).map(l=>{const[n,u]=l.split('|');return{n,u}})}:null};

export {EX,exOf};
