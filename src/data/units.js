/* The course: units, their stages (bands) and the words and phrases each one teaches. */
import {V} from './fmt.js';
import {LET} from './letters.js';
import {A1} from './units-a1.js';
import {A2} from './units-a2.js';
import {B1} from './units-b1.js';

const UNITS=[
{t:'The alphabet',ar:'الحروف',c:'#b3261e',sc:'kw',shared:1,tip:'Arabic is written right to left. Most letters join the next letter and change shape to do it; the Letters tab shows all four shapes. Six letters (ا د ذ ر ز و) never join the letter after them.',st:[
 {n:'Alif to thaa',L:'ابتث'},{n:'Jeem to daal',L:'جحخد'},{n:'Dhaal to seen',L:'ذرزس'},{n:'Sheen to ṭaa',L:'شصضط'},{n:'Ẓaa to faa',L:'ظعغف'},{n:'Qaaf to meem',L:'قكلم'},{n:'Noon to yaa',L:'نهوي'},{n:'All 28 letters',L:LET.map(l=>l.ar).join(''),rev:1,g:'أ‌ي'}]},
{t:'First reading',ar:'القراءة',c:'#0f6f78',sc:'bh',shared:1,tip:'Short vowels are small marks: fatha (a) above a letter, kasra (i) below it, damma (u) above it. Everyday writing leaves them out, so the long vowels ا و ي carry the sound.',st:[
 {n:'Short vowels',m:'tr',g:'بَ',items:V(`بَ;ba;b + fatha;the dash above adds a short “a”
بِ;bi;b + kasra;the dash below adds a short “i”
بُ;bu;b + damma;the little curl adds a short “u”
تَ;ta;t + fatha;
سِ;si;s + kasra;
مُ;mu;m + damma;`)},
 {n:'Long vowels',m:'tr',g:'بو',items:V(`با;baa;b + alif;alif has no sound of its own here: after a letter it makes a long “aa”, like in “bar”
بي;bee;b + yaa;yaa is a “y” at the start of a word, but after a letter it makes a long “ee”, like in “bee”
بو;boo;b + waaw;waaw is a “w” at the start of a word, but after a letter it makes a long “oo”, like in “boot”
نا;naa;n + alif;the alif makes the long “aa” again
سي;see;s + yaa;after a letter, yaa makes a long “ee”
لو;loo;l + waaw;after a letter, waaw makes a long “oo”`)},
 {n:'First words',g:'باب',items:V(`باب;baab;door;
تمر;tamr;dates;the Gulf’s favourite fruit
بيت;bait;house;
نور;noor;light;
ورد;ward;roses;
سمك;samak;fish;many Gulf speakers say samach`)},
 {n:'Gulf words',g:'دلة',items:V(`دلة;dalla;coffee pot;the brass pot used for Arabic coffee
نخلة;nakhla;palm tree;
صقر;ṣagr;falcon;ق said as “g”
جمل;jamal;camel;yamal in parts of the Gulf
رمل;raml;sand;
بحر;baḥar;sea;`)}]},
{t:'Greetings',ar:'التحية',c:'#3d3a80',sc:'qa',tip:'In Gulf speech ق usually becomes “g” (qahwa → gahwa), and ك often becomes “ch” when talking to a woman (shlonak → shlonich). Always answer a greeting with its matching reply.',st:[
 {n:'Hello and goodbye',g:'هلا',items:V(`هلا;hala;hi;the everyday Gulf hello
مرحبا;marḥaba;hello;
السلام عليكم;as-salaamu ʿalaikum;peace be upon you;the classic greeting, fine anywhere
وعليكم السلام;wa ʿalaikum as-salaam;and peace be upon you;the reply to as-salaamu ʿalaikum
أهلاً وسهلاً;ahlan wa sahlan;welcome;
مع السلامة;maʿa as-salaama;goodbye;`)},
 {n:'How are you?',g:'شلون',items:V(`شلونك؟;shlonak?;how are you? (to a man);
شلونچ؟;shlonich?;how are you? (to a woman);چ is the Gulf “ch” letter
زين;zain;good / fine;
الحمد لله;al-ḥamdu lillaah;praise God (I’m well);the usual answer
تمام;tamaam;great / all good;
وانت شلونك؟;w-inta shlonak?;and how are you?;`)},
 {n:'Morning and evening',g:'صباح',items:V(`صباح الخير;ṣabaaḥ al-khair;good morning;
صباح النور;ṣabaaḥ an-noor;good morning (reply);literally “morning of light”
مساء الخير;masaa al-khair;good evening;
مساء النور;masaa an-noor;good evening (reply);
تصبح على خير;tiṣbaḥ ʿala khair;good night;
الله يحفظك;allah yiḥfaḍhak;God keep you;a warm goodbye`)},
 {n:'Polite words',g:'شكراً',items:V(`شكراً;shukran;thank you;
مشكور;mashkoor;thanks;very common in the Gulf
العفو;al-ʿafu;you’re welcome;
لو سمحت;law samaḥt;please / excuse me;
آسف;aasif;sorry;
إن شاء الله;inshallah;God willing;used for any future plan`)}]},
{t:'Everyday words',ar:'كلمات',c:'#a8690a',sc:'ae',tip:'Khaleeji differs most from formal Arabic in small words: شنو (what), وين (where), ليش (why), أبي (I want). Learn these and you can ask for almost anything.',st:[
 {n:'Yes, no, what?',g:'؟',items:V(`إي;ee;yes;
لا;laa;no;
شنو؟;shino?;what?;
وين؟;wain?;where?;
ليش؟;laish?;why?;
متى؟;mita?;when?;`)},
 {n:'People',g:'أنا',items:V(`أنا;ana;I;
انت;inta;you (to a man);
انتي;inti;you (to a woman);
هو;huwa;he;
هي;hiya;she;
احنا;iḥna;we;`)},
 {n:'Want and have',g:'أبي',items:V(`أبي;abi;I want;the most useful Gulf word
ما أبي;ma abi;I don’t want;
عندي;ʿindi;I have;
ما عندي;ma ʿindi;I don’t have;
في;fee;there is;
ماكو;maaku;there isn’t;`)},
 {n:'Gulf favourites',g:'يلا',items:V(`وايد;waayid;very / a lot;
شوي;shway;a little;
يلا;yalla;come on / let’s go;
خلاص;khalaaṣ;done / enough;
ماشي;maashi;okay;
يعني;yaʿni;I mean / like;the Gulf’s favourite filler`)}]},
{t:'Numbers',ar:'الأرقام',c:'#7a3b1d',sc:'om',shared:1,tip:'Numbers are written left to right, even inside Arabic text. Gulf signs and prices use both Eastern Arabic digits (١٢٣) and 123.',st:[
 {n:'One to five',g:'١',items:V(`واحد;waaḥid;one;١
اثنين;ithnain;two;٢
ثلاثة;thalaatha;three;٣
أربعة;arbaʿa;four;٤
خمسة;khamsa;five;٥`)},
 {n:'Six to ten',g:'٦',items:V(`ستة;sitta;six;٦
سبعة;sabʿa;seven;٧
ثمانية;thamaanya;eight;٨
تسعة;tisʿa;nine;٩
عشرة;ʿashara;ten;١٠`)},
 {n:'Arabic digits',m:'tr',g:'١٢',items:V(`١;1;one;
٢;2;two;
٣;3;three;
٤;4;four;
٥;5;five;
٦;6;six;
٧;7;seven;
٨;8;eight;
٩;9;nine;
٠;0;zero;a dot, not a circle`)}]},
{t:'Conversations',ar:'السوالف',c:'#b3261e',sc:'sa',tip:'Build whole sentences here. Remember “you” changes: inta to a man, inti to a woman, and endings follow (shlonak, shlonich). Gulf people say sawaalif for a good chat.',st:[
 {n:'Introduce yourself',P:1,g:'اسمي',items:V(`شسمك؟;sh-ismak?;What is your name;to a man
اسمي سارة;ismi Saara;My name is Sara;
من وين انت؟;min wain inta?;Where are you from;
أنا من دبي;ana min Dubai;I am from Dubai;
تشرفنا;tasharrafna;Nice to meet you;
أنا وايد زين;ana waayid zain;I am very well;`)},
 {n:'At the café',P:1,g:'قهوة',items:V(`أبي قهوة;abi gahwa;I want coffee;
أبي چاي لو سمحت;abi chaay law samaḥt;I want tea please;
بدون سكر;bidoon sikkar;without sugar;
وايد حلو;waayid ḥilu;very nice;ḥilu also means sweet
الحساب لو سمحت;il-ḥsaab law samaḥt;the bill please;
شكراً وايد;shukran waayid;thanks a lot;`)},
 {n:'Getting around',P:1,g:'وين',items:V(`وين الحمام؟;wain il-ḥammaam?;Where is the bathroom;
وين المول؟;wain il-mall?;Where is the mall;
يمين;yimeen;right;
يسار;yisaar;left;
سيدا;seeda;straight ahead;
وقف هني;wagif hini;stop here;what you tell a taxi driver`)},
 {n:'Shopping',P:1,g:'بكم',items:V(`بكم هذا؟;bcham haadha?;How much is this;ك said “ch”
وايد غالي;waayid ghaali;too expensive;
في خصم؟;fee khaṣim?;Is there a discount;
أبي هذا;abi haadha;I want this;
عطني واحد;ʿaṭni waaḥid;give me one;
خلاص تمام;khalaaṣ tamaam;okay it is a deal;`)}]},
{t:'Around the Gulf',ar:'حول الخليج',c:'#14524f',free:1,tip:'Every Gulf country has its own flavour of Khaleeji. These bands are side trips you can open any time, in any order. The words are typical of each country, though cities, regions and families vary.',st:[
 {n:'Kuwait',arn:'الكويت',mot:'kw',items:V(`ماكو;maaku;there isn’t;Kuwaiti (and Iraqi) for ma fee
اكو;aku;there is;
هالحزة;hal-ḥazza;right now;
چذي;chidhi;like this;
ريّال;rayyaal;man;ج said as “y”: rajjaal becomes rayyaal;kw,bh,qa,ae
يمّه;yumma;mum;;-`)},
 {n:'Bahrain',arn:'البحرين',mot:'bh',items:V(`شخبارك؟;shakhbaarak?;how are you? (what’s your news?);
ويش؟;waish?;what?;heard across Bahrain and the eastern Gulf;bh,sa:the Eastern Province
حيل;ḥail;very;ḥail zain means very good
شفيك؟;shfeek?;what’s wrong?;
هني;hni;here;;-
بعد;baʿad;too / also;;-`)},
 {n:'Qatar',arn:'قطر',mot:'qa',items:V(`يا هلا وغلا;yaa hala wa ghala;a warm welcome;;-
هيه;hee;yes;Qatari and Emirati;qa,ae
واجد;waajid;a lot;Qatar keeps the “j” where Kuwait says waayid
حقي;ḥaggi;mine;ḥagg means “belonging to”
عيل;ʿayal;so / then;
الله يعافيك;allah yiʿaafeek;thank you (God keep you well);;-`)},
 {n:'UAE',arn:'الإمارات',mot:'ae',items:V(`شحالك؟;shḥaalak?;how are you?;the Emirati greeting
شو؟;shu?;what?;;ae
مب;mub;not;mub zain means not good;qa,ae
سير;seer;go;
هالحين;hal-ḥeen;now;
مرحبا الساع;marḥaba s-saaʿ;a warm hello;`)},
 {n:'Oman',arn:'عُمان',mot:'om',items:V(`كيف حالك؟;kaif ḥaalak?;how are you?;;-
بخير;bikhair;fine / well;;-
مو باغي؟;mu baaghi?;what do you want?;
باغي;baaghi;I want;the Omani form of abi, a woman says baaya
زين;zain;good;;-`)},
 {n:'Saudi Arabia',arn:'السعودية',mot:'sa',items:V(`وش؟;wesh?;what?;central Saudi Arabia, around Riyadh;sa:Najd
إيش؟;eesh?;what? (Jeddah);the west coast, around Jeddah and Mecca;sa:Hejaz
أبغى;abgha;I want;in Najd people say abi or aba;sa:Hejaz
مرة;marra;very;marra zain means very good
طيب;ṭayyib;okay;;-
كيفك؟;kaifak?;how are you?;;sa:Najd and Hejaz
وش أخبارك؟;wesh akhbaarak?;how are you? (what’s your news?);;sa:Najd
عساك بخير؟;ʿasaak bkhair?;are you well? (I hope you’re well);a warm way to ask;sa:Najd`)}]}
];
UNITS.push(...A1,...A2,...B1);
/* six-country bands: each different form of a word becomes an item (for audio, matching and tests) */
UNITS.forEach(u=>u.st.forEach(s=>{
  if(s.six)s.items=s.six.flatMap(c=>{const seen=new Map();for(const[k,f]of Object.entries(c.forms)){if(!seen.has(f.ar))seen.set(f.ar,{ar:f.ar,tr:f.tr,en:c.en,cs:[]});seen.get(f.ar).cs.push(k)}return[...seen.values()]});
  if(s.m==='az')s.items.forEach(it=>{it.az=it.tr});
  /* where a word is typical: its own tag, or the country of its band; - means used everywhere */
  if(s.items&&!s.six)s.items.forEach(it=>{it.c=it.c==='-'?'':(it.c||s.mot||'')});
}));
UNITS.forEach(u=>{u.pool=u.st.filter(s=>s.items&&!s.m).flatMap(s=>s.items)});
/* each unit knows its level (lv), its number within that level (li) and a stable key for saved progress;
   A0 keys stay "0", "1"… so progress saved before levels existed still matches */
{const n={};UNITS.forEach(u=>{u.lv=u.lv||'A0';u.li=n[u.lv]=(n[u.lv]??-1)+1;u.key=u.lv==='A0'?String(u.li):u.lv+'.'+u.li})}
const FLAT=UNITS.flatMap(u=>u.st.map((s,si)=>Object.assign(s,{id:u.key+'-'+si,u,ui:u.li,si,k:s.L?'L':'V',m:s.m||'en',pool:(s.m||s.mot)?s.items:u.pool})));

export {FLAT,UNITS};
