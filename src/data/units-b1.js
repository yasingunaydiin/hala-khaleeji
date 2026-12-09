/* Level B1 (Intermediate): telling what happened, plans, opinions, everyday problems, work,
   big life moments, Gulf folk tales, and whole sentences across the six countries.
   Format: see fmt.js. talk: a conversation to listen to (who: the speakers' voices), qs: questions about it.
   fill: pick the word that completes a sentence. Needs checking by a native speaker before release. */
import {C,F,P,Q,S,T,V,X} from './fmt.js';

const B1=[
{t:'What happened?',ar:'شصار؟',c:'#7a3b1d',sc:'kw',tip:'Talking about the past in Gulf Arabic is mostly about endings. I and you (to a man) end in -t: riḥt, I went. You (to a woman) adds -i: riḥti. We ends in -na: riḥna. They ends in -aw: raaḥaw. He has no ending: raaḥ, and she adds -at: raaḥat.',st:[
 {n:'I went, I saw',P:1,g:'رحت',items:V(`رحت;riḥt;I went;also “you went” to a man
شفت;shift;I saw;
كليت;kalait;I ate;
شربت;shirabt;I drank;
سويت;sawwait;I did;sawwa is the Gulf “do” and “make”
قلت;gilt;I said;ق said as “g”`)},
 {n:'Who did it?',g:'رحنا',items:V(`رحنا;riḥna;we went;
راحوا;raaḥaw;they went;
راح;raaḥ;he went;
راحت;raaḥat;she went;
رحتي;riḥti;you went (to a woman);
أمس;ams;yesterday;`),
  fill:F(`أمس ___ السوق أنا وربعي;رحنا;رحت,راحوا,راحت;ams riḥna is-soog ana w-rabʿi;Yesterday my friends and I went to the souq
أختي ___ الدوام متأخرة;راحت;راح,رحنا,رحت;ukhti raaḥat id-dawaam mitʾakhkhra;My sister went to work late
ربعي ___ البر يوم الجمعة;راحوا;راح,رحنا,راحت;rabʿi raaḥaw il-barr yoom il-jumʿa;My friends went to the desert on Friday
أنا ___ فيلم حلو أمس;شفت;شافوا,شافت,شفنا;ana shift filim ḥilu ams;I saw a good film yesterday
هو ___ ثلاث فناجين قهوة;شرب;شربت,شربوا,شربنا;huwa shirab thalaath fanaajeen gahwa;He drank three cups of coffee
انتي وين ___ أمس؟;رحتي;رحت,راح,رحنا;inti wain riḥti ams?;Where did you go yesterday? (to a woman)`)},
 {n:'Your weekend',P:1,g:'طلعنا',items:V(`شسويت أمس؟;shsawwait ams?;What did you do yesterday;
طلعنا مع الأهل;ṭilaʿna maʿ il-ahal;We went out with the family;
نمت بدري;nimt badri;I slept early;
ما سويت شي;ma sawwait shay;I didn’t do anything;
كان حلو;kaan ḥilu;It was nice;
كان زحمة;kaan zaḥma;It was crowded;`),
  chat:C(`شسويت أمس؟;shsawwait ams?;What did you do yesterday?;طلعنا مع الأهل;ṭilaʿna maʿ il-ahal
شلون كانت الطلعة؟;shlon kaanat iṭ-ṭalʿa?;How was the outing?;كان حلو;kaan ḥilu
ليش ما جيت الحفلة؟;laish ma jait il-ḥafla?;Why didn’t you come to the party?;نمت بدري;nimt badri
رحت المول يوم الخميس؟;riḥt il-mool yoom il-khamees?;Did you go to the mall on Thursday?;إي، كان زحمة;ee, kaan zaḥma`)},
 {n:'A lost phone',g:'ضاع',who:'sa-m,kw-f',talk:T(`A;شفيچ؟ شصار؟;shfeech? shṣaar?;What’s wrong? What happened?
B;ضاع تلفوني في التاكسي;ḍaaʿ tilifooni fit-taksi;I lost my phone in the taxi
A;متى؟;mita?;When?
B;أمس بالليل، وأنا راجعة من الشغل;ams bil-lail, w-ana raajʿa min ish-shughul;Last night, on my way back from work
A;اتصلتي عليه؟;ittaṣalti ʿalaih?;Did you call it?
B;إي، والسايق رد وقال بيرجعه اليوم;ee, w-is-saayig radd w-gaal biyrajjʿah il-yoom;Yes, the driver answered and said he’ll bring it back today
A;الحمد لله!;il-ḥamdu lillaah!;Thank God!`),
  qs:Q(`;What did she lose?;Her phone;Her bag;Her keys;Her wallet
;Where did she lose it?;In a taxi;At work;At the mall;At home
;When did it happen?;Last night;This morning;Last week;At lunch
;What did the driver say?;He’ll bring it back today;He didn’t find it;She must pay him;He threw it away`),
  items:V(`ضاع;ḍaaʿ;it got lost;
تلفون;tilifoon;phone;
اتصلت;ittaṣalt;I called;
رد;radd;he answered;
السايق;is-saayig;the driver;
راجع;raajiʿ;on the way back;raajʿa for a woman`)}]},

{t:'Plans',ar:'المواعيد',c:'#0f6f78',sc:'ae',tip:'To talk about the future, put b- in front of the verb: barooḥ, I will go, biyji, he will come, bansaafir, we will travel. Most Gulf countries work Sunday to Thursday, so the weekend is Friday and Saturday. The UAE now works Monday to Friday.',st:[
 {n:'The week',g:'الأحد',items:V(`يوم الأحد;yoom il-aḥad;Sunday;the first day of the work week in most of the Gulf
يوم الإثنين;yoom il-ithnain;Monday;
يوم الثلاثاء;yoom ith-thalaathaa;Tuesday;
يوم الأربعاء;yoom il-arbiʿaa;Wednesday;
يوم الخميس;yoom il-khamees;Thursday;the last day of the work week
الويكند;il-weekend;the weekend;Friday and Saturday: yoom il-jumʿa w-is-sabt`)},
 {n:'What time?',g:'الساعة',items:V(`الساعة كم؟;is-saaʿa kam?;what time is it?;
الساعة ثلاث;is-saaʿa thalaath;three o’clock;
ثلاث ونص;thalaath w-nuṣṣ;half past three;
أربع إلا ربع;arbaʿ illa rubʿ;quarter to four;illa means “minus”
الصبح;iṣ-ṣubḥ;in the morning;
العصر;il-ʿaṣir;in the afternoon;the time of the afternoon prayer`),
  ask:S(`A stranger asks you the time. You ask a friend…;الساعة كم؟
Your watch says 3:00. You say…;الساعة ثلاث
Your watch says 3:30. You say…;ثلاث ونص
The meeting is at 3:45. You say it is at…;أربع إلا ربع
You go to the gym before work. You go…;الصبح`)},
 {n:'I will…',g:'بروح',items:V(`بروح;barooḥ;I will go;b- in front of a verb makes it future
بشوفك;bashoofak;I’ll see you;to a man, bashoofich to a woman
بيجي;biyji;he will come;
بنسافر;bansaafir;we will travel;
باچر;baachir;tomorrow;چ is said “ch”
الأسبوع الياي;il-usbooʿ il-yaay;next week;yaay is the Gulf “jaay”, coming`),
  fill:F(`باچر ___ الدوام بدري;بروح;رحت,راح,راحوا;baachir barooḥ id-dawaam badri;Tomorrow I’ll go to work early
الأسبوع الياي ___ دبي;بنسافر;سافرنا,سافروا,سافر;il-usbooʿ il-yaay bansaafir dubai;Next week we’ll travel to Dubai
أخوي ___ الساعة ثمان;بيجي;جا,جيت,جينا;akhooy biyji is-saaʿa thamaan;My brother will come at eight
أمس ___ الدكتور;رحت;بروح,بيروح,بنروح;ams riḥt id-diktoor;Yesterday I went to the doctor`)},
 {n:'Making plans',g:'نتلاقى',who:'ae-m,ae-f',talk:T(`A;شرايچ نطلع يوم الخميس؟;shraayich niṭlaʿ yoom il-khamees?;How about going out on Thursday?
B;يوم الخميس عندي دوام لين الساعة خمس;yoom il-khamees ʿindi dawaam lain is-saaʿa khams;On Thursday I work until five
A;زين، نتلاقى الساعة سبع؟;zain, nitlaaga is-saaʿa sabaʿ?;Okay, shall we meet at seven?
B;سبع ونص أحسن;sabaʿ w-nuṣṣ aḥsan;Half past seven is better
A;تمام، وين؟;tamaam, wain?;Great, where?
B;في الكافيه اللي جنب البحر;fil-kafee illi jamb il-baḥar;At the café next to the sea`),
  qs:Q(`;When will they go out?;On Thursday;On Friday;On Sunday;Tomorrow morning
;Until when does she work?;Until five;Until seven;Until noon;All night
;What time will they meet?;Half past seven;Seven;Five;Eight
;Where will they meet?;At a café by the sea;At the mall;At her house;At the office`),
  items:V(`شرايك؟;shraayik?;how about it?;literally “what is your opinion?”
نتلاقى;nitlaaga;we meet;
لين;lain;until;
أحسن;aḥsan;better;
اللي;illi;that / which;
جنب;jamb;next to;`)}]},

{t:'What I think',ar:'رايي',c:'#3d3a80',sc:'bh',tip:'Gulf people disagree gently. A soft “mu mitʾakkid” (I’m not sure) or “ʿala kaifak” (as you like) keeps things friendly, a flat “la” can sound rude. Yiʿjibni (it pleases me) is how you say you like something, for something feminine it becomes tiʿjibni.',st:[
 {n:'I like it',g:'يعجبني',items:V(`يعجبني;yiʿjibni;I like it;literally “it pleases me”
ما يعجبني;ma yiʿjibni;I don’t like it;
أحب;aḥibb;I love;
أكره;akrah;I hate;
أفضل;afaḍḍil;I prefer;
عادي;ʿaadi;it’s fine;very common: “no big deal”, “normal”`),
  ask:S(`Your friend asks if you like the new café. You do. You say…;يعجبني
The film everyone loves bored you. You say…;ما يعجبني
Someone worries the food is too spicy for you. It isn’t. You shrug…;عادي
Tea or coffee? You would rather have tea. You say “I ___ tea”…;أفضل`)},
 {n:'Agree or not',P:1,g:'صح',items:V(`أظن;aẓun;I think;
صح كلامك;ṣaḥḥ kalaamak;you’re right;literally “your words are right”
معاك حق;maʿaak ḥagg;you have a point;
لا والله;la wallah;no way;
مو متأكد;mu mitʾakkid;I’m not sure;
على كيفك;ʿala kaifak;as you like;`),
  chat:C(`الصيف هني وايد حار;iṣ-ṣaif hni waayid ḥaarr;Summer here is really hot;صح كلامك;ṣaḥḥ kalaamak
تبي تاكل برا ولا في البيت؟;tabi taakil barra walla fil-bait?;Do you want to eat out or at home?;على كيفك;ʿala kaifak
المباراة اليوم الساعة ثمان؟;il-mubaaraa il-yoom is-saaʿa thamaan?;Is the match at eight today?;مو متأكد;mu mitʾakkid
الكرك أحسن من القهوة;il-karak aḥsan min il-gahwa;Karak is better than coffee;لا والله;la wallah`)},
 {n:'Who likes what?',g:'تحب',items:V(`تعجبني;tiʿjibni;I like it (something feminine);for a car, a city, a dish that is feminine
يعجبه;yiʿjbah;he likes it;
تحب;tḥibb;she loves;also “you love”
نحب;nḥibb;we love;
يحبون;yḥibboon;they love;
الطبخ;iṭ-ṭabkh;cooking;`),
  fill:F(`هالسيارة ___ وايد;تعجبني;يعجبني,تعجبه,يعجبك;has-sayyaara tiʿjibni waayid;I really like this car
هالمطعم ما ___;يعجبني;تعجبني,يعجبه,تعجبك;hal-maṭʿam ma yiʿjibni;I don’t like this restaurant
أختي ___ الطبخ;تحب;يحب,أحب,نحب;ukhti tḥibb iṭ-ṭabkh;My sister loves cooking
احنا ___ نسافر في الشتا;نحب;تحب,يحبون,أحب;iḥna nḥibb nsaafir fish-shita;We love travelling in winter`)},
 {n:'Where to eat?',g:'مطعم',who:'bh-m,bh-f',talk:T(`A;وين نتغدى اليوم؟;wain nitghadda il-yoom?;Where shall we have lunch today?
B;شرايك في المطعم الهندي؟;shraayik fil-maṭʿam il-hindi?;What about the Indian restaurant?
A;لا والله، أكله وايد حار;la wallah, aklah waayid ḥaarr;No way, the food there is too spicy
B;زين، المطعم اللبناني؟ أظن يعجبك;zain, il-maṭʿam il-libnaani? aẓun yiʿjibk;Okay, the Lebanese restaurant? I think you’ll like it
A;إي، هذا أحسن. الأكل هناك خفيف;ee, haadha aḥsan. il-akil hnaak khafeef;Yes, that’s better. The food there is light`),
  qs:Q(`;Why doesn’t he want the Indian restaurant?;The food is too spicy;It is too far;It is closed;It is too expensive
;Which restaurant do they choose?;The Lebanese one;The Indian one;A burger place;They eat at home
;What does he say about the food there?;It’s light;It’s spicy;It’s cheap;It’s cold`),
  items:V(`نتغدى;nitghadda;we have lunch;
مطعم;maṭʿam;restaurant;
حار;ḥaarr;spicy;also “hot” for weather
خفيف;khafeef;light;
هناك;hnaak;there;
أكل;akil;food;`)}]},

{t:'Everyday problems',ar:'مشاكل يومية',c:'#b3261e',sc:'qa',tip:'Start with “law samaḥt” (excuse me), then say what is wrong. Kharbaan means broken and is the word for anything that stops working: the AC, the car, the lift. Yʿawwirni means “it hurts me”: raasi yʿawwirni, my head hurts.',st:[
 {n:'At the doctor',P:1,g:'دوا',items:V(`عندي صداع;ʿindi ṣudaaʿ;I have a headache;
بطني يعورني;baṭni yʿawwirni;My stomach hurts;yʿawwir is the Gulf “hurt”
عندي حرارة;ʿindi ḥaraara;I have a fever;
عندي كحة;ʿindi kuḥḥa;I have a cough;
أبي دوا;abi dawa;I need medicine;
عندي موعد;ʿindi mawʿid;I have an appointment;`),
  ask:S(`You wake up hot and shivering. At the clinic you say…;عندي حرارة
You ate something bad last night. You tell the doctor…;بطني يعورني
You booked a time with the doctor. At reception you say…;عندي موعد
You can’t stop coughing. You say…;عندي كحة`)},
 {n:'Things break',P:1,g:'خربان',items:V(`المكيف خربان;il-mukayyif kharbaan;The AC is broken;the most urgent problem in a Gulf summer
الماي ما ينزل;il-maay ma yinzil;There’s no water;literally “the water doesn’t come down”
الكهربا مقطوعة;il-kahraba magṭooʿa;The power is out;
النت ضعيف;in-net ḍaʿeef;The internet is weak;
تعال صلحه;taʿaal ṣalliḥah;Come and fix it;
متى تقدر تجي؟;mita tigdar tiji?;When can you come;`),
  chat:C(`السلام عليكم، شنو المشكلة؟;as-salaamu ʿalaikum, shino il-mushkila?;Hello, what’s the problem?;المكيف خربان;il-mukayyif kharbaan
من متى؟;min mita?;Since when?;من أمس;min ams
أقدر أجي بعد باچر;agdar aji baʿd baachir;I can come the day after tomorrow;لا، تعال اليوم لو سمحت;la, taʿaal il-yoom law samaḥt
خلاص، بجي العصر;khalaaṣ, baji il-ʿaṣir;Fine, I’ll come this afternoon;مشكور;mashkoor`)},
 {n:'The car broke down',g:'ونش',who:'sa-m,kw-f',talk:T(`A;ألو، وينچ؟ تأخرتي;alo, wainich? tʾakhkharti;Hello, where are you? You’re late
B;السيارة خربت في الطريق;is-sayyaara khirbat fiṭ-ṭareeg;The car broke down on the way
A;شفيها؟;shfeeha?;What’s wrong with it?
B;ما أدري، طفت فجأة وما تشتغل;ma adri, ṭaffat fajʾa w-ma tishtaghil;I don’t know, it suddenly died and won’t start
A;لا تحاتين، بتصل على الونش;la tḥaateen, bataṣṣil ʿala il-winsh;Don’t worry, I’ll call the tow truck
B;مشكور، أنا جنب محطة البترول;mashkoor, ana jamb maḥaṭṭat il-bitrool;Thanks, I’m next to the petrol station`),
  qs:Q(`;Why is she late?;Her car broke down;She overslept;She got lost;She was still at work
;What happened to the car?;It died and won’t start;It has a flat tyre;It was stolen;It was in an accident
;Who will he call?;The tow truck;The police;Her father;A taxi
;Where is she?;Next to the petrol station;At home;At the mall;At the airport`),
  items:V(`خربت;khirbat;it broke down;for something feminine, like a car
ما تشتغل;ma tishtaghil;it won’t start;also “it doesn’t work”
لا تحاتي;la tḥaati;don’t worry;la tḥaateen to a woman
الونش;il-winsh;the tow truck;
محطة بترول;maḥaṭṭat bitrool;petrol station;
فجأة;fajʾa;suddenly;`)},
 {n:'Complaining politely',P:1,g:'مشكلة',items:V(`لو سمحت، عندي مشكلة;law samaḥt, ʿindi mushkila;Excuse me, I have a problem;
الفاتورة غلط;il-faatoora ghalaṭ;The bill is wrong;
أبي أكلم المدير;abi akallim il-mudeer;I want to speak to the manager;
أبي أرجع هذا;abi arajjiʿ haadha;I want to return this;
ممكن تساعدني؟;mumkin tsaaʿidni?;Can you help me;
ماكو مشكلة;maaku mushkila;No problem;;kw`),
  ask:S(`The restaurant charged you for two dishes, but you ordered one. You say…;الفاتورة غلط
The shirt you bought doesn’t fit. At the shop you say…;أبي أرجع هذا
Nobody is listening to your complaint. You say…;أبي أكلم المدير
You are lost and need a hand. You ask…;ممكن تساعدني؟
The waiter apologises for a small mistake. You say…;ماكو مشكلة`)}]},

{t:'Work',ar:'الدوام',c:'#a8690a',sc:'om',tip:'Dawaam means working hours, and people say it for work itself: raayiḥ id-dawaam, going to work. Offices are polite and personal: ask about family before business. Wasṭa (knowing the right person) still matters, but say it with a smile. Kaan + a verb is how you say “used to”: kint ashtaghil, I used to work.',st:[
 {n:'At the office',g:'مكتب',items:V(`الدوام;id-dawaam;work hours;also just “work”: raayiḥ id-dawaam
المدير;il-mudeer;the manager;il-mudeera for a woman
اجتماع;ijtimaaʿ;meeting;
مكتب;maktab;office;also “desk”
زميلي;zameeli;my colleague;
إجازة;ijaaza;leave;time off, or a holiday`)},
 {n:'Work talk',P:1,g:'اجتماع',items:V(`عندي اجتماع الحين;ʿindi ijtimaaʿ il-ḥeen;I have a meeting now;
بخلص الشغل وأجي;bakhalliṣ ish-shughul w-aji;I’ll finish work and come;
أبي إجازة يوم الأحد;abi ijaaza yoom il-aḥad;I want Sunday off;
المدير مو موجود;il-mudeer mu mawjood;The manager isn’t in;
أرسلت لك إيميل;arsalt lak eemail;I sent you an email;
كنت تعبان;kint taʿbaan;I was ill;taʿbaan is tired or unwell`),
  chat:C(`تقدر تجي الاجتماع الساعة عشر؟;tigdar tiji il-ijtimaaʿ is-saaʿa ʿashar?;Can you come to the meeting at ten?;إي، أكيد;ee, akeed
وين المدير؟;wain il-mudeer?;Where is the manager?;المدير مو موجود;il-mudeer mu mawjood
رسلت لي الملف؟;rassalt li il-milaff?;Did you send me the file?;أرسلت لك إيميل;arsalt lak eemail
ليش ما جيت أمس؟;laish ma jait ams?;Why didn’t you come yesterday?;كنت تعبان;kint taʿbaan`)},
 {n:'I used to…',g:'كنت',items:V(`كنت;kint;I was;also “you were”
كان;kaan;he was;also “it was”
كانت;kaanat;she was;
كانوا;kaanaw;they were;
قبل;gabl;before;also “in the past”
اللي طاف;illi ṭaaf;last;as in “last week”: literally “that passed”`),
  fill:F(`كنت ___ في البنك قبل;أشتغل;تشتغل,يشتغلون,نشتغل;kint ashtaghil fil-bank gabl;I used to work at the bank
أمس ___ عندنا اجتماع طويل;كان;كانت,كانوا,كنا;ams kaan ʿindina ijtimaaʿ ṭaweel;Yesterday we had a long meeting
المديرة ___ مسافرة الأسبوع اللي طاف;كانت;كان,كنت,كانوا;il-mudeera kaanat msaafra il-usbooʿ illi ṭaaf;The manager was away last week
ربعي ___ يشتغلون في دبي;كانوا;كان,كانت,كنت;rabʿi kaanaw yishtaghloon fi dubai;My friends used to work in Dubai`)},
 {n:'Asking for leave',g:'إجازة',who:'qa-m,qa-f',talk:T(`A;صباح الخير، عندچ دقيقة؟;ṣabaaḥ il-khair, ʿindich dageega?;Good morning, do you have a minute?
B;أكيد، تفضل;akeed, tfaḍḍal;Of course, go ahead
A;أبي إجازة يوم الأحد، أختي بتعرس;abi ijaaza yoom il-aḥad, ukhti bitʿarris;I’d like Sunday off, my sister is getting married
B;مبروك! بس الأحد عندنا اجتماع مهم;mabrook! bas il-aḥad ʿindina ijtimaaʿ muhimm;Congratulations! But we have an important meeting on Sunday
A;أقدر أخلص التقرير يوم الخميس;agdar akhalliṣ it-taqreer yoom il-khamees;I can finish the report on Thursday
B;زين، خلاص. الله يتمم بخير;zain, khalaaṣ. allah ytammim bkhair;Fine, that’s settled. May it all go well`),
  qs:Q(`;What does he want?;Sunday off;A pay rise;A new office;To leave early today
;Why?;His sister is getting married;He is ill;He is travelling;His car broke down
;What is happening on Sunday?;An important meeting;A holiday;A party;Nothing
;What does he offer?;To finish the report on Thursday;To work on Friday;To skip the meeting;To bring his sister to work`),
  items:V(`عندك دقيقة؟;ʿindak dageega?;do you have a minute?;ʿindich to a woman
تفضل;tfaḍḍal;go ahead;also “come in” and “help yourself”
بتعرس;bitʿarris;she is getting married;
مهم;muhimm;important;
تقرير;taqreer;report;
بس;bas;but;also “only” and “enough”`)}]},

{t:'Big moments',ar:'المناسبات',c:'#14524f',sc:'sa',tip:'Weddings, births, illness and death all come with set phrases, and people notice when you use them. Each has a fixed reply, so learn them in pairs: mabrook, allah ybaarik feek, salaamtak, allah ysallmak. Exams, new jobs and journeys have their own wishes too. Many phrases change for a man or a woman, and the notes give both.',st:[
 {n:'Weddings and babies',P:1,g:'مبروك',items:V(`مبروك;mabrook;Congratulations;
الله يبارك فيك;allah ybaarik feek;Thank you, God bless you;the reply to mabrook
عرس;ʿiris;wedding;
عقبالك;ʿugbaalak;May you be next;to someone single at a wedding
الله يخليه لكم;allah ykhalleeh lakum;May God keep him for you;said about a new baby boy
تستاهل;tistaahil;You deserve it;tistaahlin to a woman`),
  ask:S(`Your colleague tells you she got engaged. You say…;مبروك
Someone says “mabrook” to you. You answer…;الله يبارك فيك
At a wedding, your single friend is dancing. You tease…;عقبالك
Friends show you their new baby boy. You say…;الله يخليه لكم
Your friend got the promotion they worked hard for. You say…;تستاهل`)},
 {n:'Get well',P:1,g:'سلامتك',items:V(`سلامتك;salaamtak;Get well soon;to a man, salaamtich to a woman
الله يسلمك;allah ysallmak;Thank you, God keep you safe;the reply to salaamtak
الحمد لله على السلامة;il-ḥamdu lillaah ʿala is-salaama;Glad you’re back safe;to someone back from hospital or a trip
مستشفى;mustashfa;hospital;
عملية;ʿamaliyya;operation;
شد حيلك;shidd ḥailak;Stay strong;to someone ill or going through a hard time`),
  chat:C(`أمس طلعت من المستشفى;ams ṭilaʿt min il-mustashfa;I got out of hospital yesterday;الحمد لله على السلامة;il-ḥamdu lillaah ʿala is-salaama
أنا مريض اليوم;ana mareeḍ il-yoom;I’m ill today;سلامتك;salaamtak
سلامتك!;salaamtak!;Get well soon!;الله يسلمك;allah ysallmak
عندي عملية باچر;ʿindi ʿamaliyya baachir;I have an operation tomorrow;شد حيلك;shidd ḥailak`)},
 {n:'Condolences',P:1,g:'عزا',items:V(`عظم الله أجركم;ʿaẓẓam allah ajrakum;May God reward your patience;said to the family when someone has died
الله يرحمه;allah yirḥamah;May God have mercy on him;yirḥamha for a woman
شكر الله سعيكم;shakar allah saʿyakum;Thank you for coming;the family’s reply
الله يصبركم;allah yṣabbirkum;May God give you patience;
عزا;ʿaza;mourning gathering;usually three days of visits to the family
توفى;twaffa;he passed away;twaffat for a woman`),
  ask:S(`You visit a family after their grandfather passed away. You say…;عظم الله أجركم
Someone mentions their late father. You add…;الله يرحمه
You are in the family, thanking people for coming. You say…;شكر الله سعيكم
Your friend’s family is grieving. You wish them…;الله يصبركم`)},
 {n:'Back from hospital',g:'سلامة',who:'kw-f,kw-m',talk:T(`A;الحمد لله على السلامة يا خالد;il-ḥamdu lillaah ʿala is-salaama ya khaalid;Glad you’re back safe, Khalid
B;الله يسلمچ، تفضلي;allah ysallmich, tfaḍḍali;Thank you, come in
A;شلونك الحين؟;shlonak il-ḥeen?;How are you now?
B;أحسن وايد، العملية كانت سهلة;aḥsan waayid, il-ʿamaliyya kaanat sahla;Much better, the operation was easy
A;جبت لك تمر وقهوة;jibt lak tamir w-gahwa;I brought you dates and coffee
B;ما قصرتي، الله يعطيچ العافية;ma gaṣṣarti, allah yʿaṭeech il-ʿaafya;You’re too kind, thank you`),
  qs:Q(`;Where was Khalid?;In hospital;On holiday;At work;At a wedding
;How is he now?;Much better;Still very ill;Very tired;Back at work
;How was the operation?;Easy;Long and difficult;Cancelled;Next week
;What did she bring?;Dates and coffee;Flowers;A book;Medicine`),
  items:V(`أحسن وايد;aḥsan waayid;much better;
سهلة;sahla;easy;for something feminine, like an operation
جبت;jibt;I brought;
ما قصرت;ma gaṣṣart;you’re too kind;literally “you didn’t fall short”
تفضلي;tfaḍḍali;come in (to a woman);
العافية;il-ʿaafya;good health;`)},
 {n:'Good luck',P:1,g:'بالتوفيق',items:V(`بالتوفيق;bit-tawfeeg;Good luck;before an exam, an interview or anything new
الله يوفقك;allah ywaffgak;May God give you success;to a man, ywaffgich to a woman
آمين;aameen;Amen;the reply to a good wish
في أمان الله;fi amaan illaah;Go safely;to a guest leaving your home
توصل بالسلامة;tooṣal bis-salaama;Have a safe trip;to a man, tooṣleen to a woman
إن شاء الله خير;in shaa allah khair;Hopefully it’s good news;to someone waiting for news`),
  ask:S(`Your friend has a job interview tomorrow. You say…;بالتوفيق
Your cousin is starting his own business. You wish him…;الله يوفقك
Someone wishes you success. You answer…;آمين
Your guest is leaving your house late at night. You say…;في أمان الله
Your brother is driving to Dubai tonight. You say…;توصل بالسلامة
Your friend is nervous about tomorrow’s exam results. You say…;إن شاء الله خير`)}]},

{t:'Gulf stories',ar:'حزايات',c:'#1f6b3a',sc:'kw',tip:'Before television, grandmothers told ḥazzaayaat, folk tales, on summer nights on the roof. Many were meant to keep children safe: away from the sea at night, and indoors in the midday heat. Every Gulf country tells them, with small changes.',st:[
 {n:'Bu Darya',g:'بحر',read:P(`بو درية مخلوق يعيش في البحر;bu daryaa makhlooq yʿeesh fil-baḥar;Bu Darya is a creature that lives in the sea
البحارة يقولون إنه يطلع في الليل;il-baḥḥaara ygooloon innah yiṭlaʿ fil-lail;Sailors say he comes out at night
ينادي البحار باسمه عشان ينزل البحر;ynaadi il-baḥḥaar bismah ʿashaan yinzil il-baḥar;He calls a sailor by name to make him go into the sea
عشان چذي البحارة ما يردون على أحد في الليل;ʿashaan chidhi il-baḥḥaara ma yraddoon ʿala aḥad fil-lail;That’s why sailors don’t answer anyone at night`),
  qs:Q(`;Where does Bu Darya live?;In the sea;In the desert;In the mountains;In old houses
;When does he come out?;At night;At noon;At dawn;In winter
;What does he do?;Calls sailors by their names;Steals pearls;Sinks ships in storms;Sings songs
;What do sailors do because of him?;Don’t answer anyone at night;Never go to sea;Sleep all day;Carry swords`),
  items:V(`مخلوق;makhlooq;creature;
بحار;baḥḥaar;sailor;
ينادي;ynaadi;he calls out to;
باسمه;bismah;by his name;
عشان چذي;ʿashaan chidhi;that’s why;
يعيش;yʿeesh;he lives;`)},
 {n:'Um Al-Duwais',g:'بخور',read:P(`أم الدويس امرأة حلوة وايد;umm id-duwais imraa ḥilwa waayid;Um Al-Duwais is a very beautiful woman
ريحتها عطر وبخور;reeḥatha ʿiṭir w-bukhoor;She smells of perfume and incense
بس رجولها رجول حمار ويدها منجل;bas rjoolha rjool ḥmaar w-yidha minjal;But she has a donkey’s legs and a sickle for a hand
الأمهات يقولون هالقصة عشان العيال ما يطلعون في الليل;il-ummahaat ygooloon hal-giṣṣa ʿashaan il-ʿiyaal ma yiṭlaʿoon fil-lail;Mothers tell this story so children don’t go out at night`),
  qs:Q(`;What does Um Al-Duwais look like at first?;A very beautiful woman;An old man;A big fish;A camel
;What does she smell of?;Perfume and incense;The sea;Coffee;Smoke
;What is strange about her?;A donkey’s legs and a sickle hand;She has no eyes;She is invisible;She can fly
;Why do mothers tell this story?;So children stay in at night;To make children laugh;To teach cooking;Before weddings`),
  items:V(`امرأة;imraa;woman;
عطر;ʿiṭir;perfume;
بخور;bukhoor;incense;burned for its smell in every Gulf home
رجول;rjool;legs;
منجل;minjal;sickle;
قصة;giṣṣa;story;`)},
 {n:'The midday donkey',g:'قايلة',read:P(`في الصيف الظهر وايد حار;fiṣ-ṣaif iḍ-ḍuhur waayid ḥaarr;In summer, midday is very hot
زمان الأهل يخوفون العيال بحمارة القايلة;zamaan il-ahal ykhawwfoon il-ʿiyaal bi-ḥmaarat il-gaayla;In the old days, parents scared children with the midday donkey
يقولون إنها تمشي في الفريج وقت القايلة;ygooloon innaha timshi fil-freej wagt il-gaayla;They said she walks through the neighbourhood during the midday rest
وكل ياهل برا البيت تاخذه;w-kil yaahil barra il-bait taakhdhah;And takes any child who is outside`),
  qs:Q(`;When does the midday donkey walk around?;At midday in summer;At midnight;At dawn;During Eid
;Who told this story?;Parents;Teachers;Fishermen;Children
;Where does she walk?;Through the neighbourhood;In the sea;In the desert;At the souq
;What was the story for?;Keeping children indoors in the heat;Making children eat;Teaching children to swim;Getting children to school`),
  items:V(`الظهر;iḍ-ḍuhur;midday;
زمان;zamaan;in the old days;
يخوفون;ykhawwfoon;they scare;
الفريج;il-freej;the neighbourhood;the old Gulf word for a quarter of town
القايلة;il-gaayla;the midday rest;
ياهل;yaahil;child;ج becomes ي: jaahil becomes yaahil`)},
 {n:'Tell us a story',g:'حزاية',who:'bh-m,bh-f',talk:T(`A;تكفين، قولي لنا حزاية;tkfain, gooli lana ḥazzaaya;Please, tell us a story
B;أي حزاية تبون؟;ay ḥazzaaya tabboon?;Which story do you want?
A;حزاية بو درية!;ḥazzaayat bu daryaa!;The story of Bu Darya!
B;لا، هذي تخوف. بقول لكم حزاية السندباد;la, haadhi tkhawwif. bagool lakum ḥazzaayat is-sindibaad;No, that one is scary. I’ll tell you the story of Sinbad
A;زين، بس لا تنامين قبل النهاية;zain, bas la tnaameen gabl in-nihaaya;Okay, but don’t fall asleep before the end
B;إن شاء الله، تعالوا يمي;inshallah, taʿaalaw yammi;I’ll try. Come and sit by me`),
  qs:Q(`;What do the children want?;A story;Sweets;To go outside;To watch TV
;Which story do they ask for first?;Bu Darya;Sinbad;Um Al-Duwais;The midday donkey
;Why does she say no?;It is scary;It is too long;She forgot it;It is boring
;Which story will she tell?;Sinbad;Bu Darya;A new one she made up;None`),
  items:V(`تكفى;tkfa;please;a strong “please”, “I beg you”, tkfain to a woman
حزاية;ḥazzaaya;folk tale;the Gulf word for a story told at home
تبون;tabboon;you all want;
تخوف;tkhawwif;scary;
النهاية;in-nihaaya;the end;
يمي;yammi;next to me;`)}]},

{t:'Same sentence, six countries',ar:'جملة وحدة',c:'#3d3a80',sc:'om',tip:'In A2 you compared single words. Whole sentences change too: the question word, the verb for “want”, even “very”. You will be understood with any of them, but using the local one always gets a smile.',st:[
 {n:'Questions',m:'six',g:'شتبي',six:X(`What do you want?|kw:شتبي؟:shtabi?|bh:شتبي؟:shtabi?|qa:شتبي؟:shtabi?|ae:شو تبا؟:shu tiba?|om:مو باغي؟:mu baaghi?|sa:وش تبغى؟:wesh tibgha?
What are you doing?|kw:شقاعد تسوي؟:shgaaʿid tsawwi?|bh:شقاعد تسوي؟:shgaaʿid tsawwi?|qa:شقاعد تسوي؟:shgaaʿid tsawwi?|ae:شو تسوي؟:shu tsawwi?|om:مو تسوي؟:mu tsawwi?|sa:وش تسوي؟:wesh tsawwi?
There’s no problem|kw:ماكو مشكلة:maaku mushkila|bh:ما في مشكلة:ma fee mushkila|qa:ما في مشكلة:ma fee mushkila|ae:ما في مشكلة:ma fee mushkila|om:ما شي مشكلة:ma shi mushkila|sa:ما فيه مشكلة:ma feeh mushkila`)},
 {n:'Everyday sentences',m:'six',g:'وايد',six:X(`I want to go home|kw:أبي أروح البيت:abi arooḥ il-bait|bh:أبي أروح البيت:abi arooḥ il-bait|qa:أبي أروح البيت:abi arooḥ il-bait|ae:أبا أروح البيت:aba arooḥ il-bait|om:باغي أروح البيت:baaghi arooḥ il-bait|sa:أبغى أروح البيت:abgha arooḥ il-bait
It’s really nice|kw:وايد حلو:waayid ḥilu|bh:حيل حلو:ḥail ḥilu|qa:واجد حلو:waajid ḥilu|ae:وايد حلو:waayid ḥilu|om:واجد حلو:waajid ḥilu|sa:مرة حلو:marra ḥilu
I’m busy right now|kw:هالحزة مشغول:hal-ḥazza mashghool|bh:الحين مشغول:il-ḥeen mashghool|qa:الحين مشغول:il-ḥeen mashghool|ae:الحين مشغول:il-ḥeen mashghool|om:تو مشغول:tu mashghool|sa:الحين مشغول:il-ḥeen mashghool`)}]}
];
B1.forEach(u=>{u.lv='B1'});

export {B1};
