/* Level A2 (Pre-intermediate): Ramadan and Eid, WhatsApp Arabic, heritage readings, and how the six countries differ.
   Format: see fmt.js. read: a short passage shown first, qs: questions about it.
   m:'az' bands teach Arabic typed in Latin letters (the second field is how it is typed).
   six: bands compare one word across the six countries. */
import {C,P,Q,V,X} from './fmt.js';

const A2=[
{t:'Ramadan and Eid',ar:'رمضان والعيد',c:'#14524f',sc:'bh',tip:'In Ramadan, Muslims fast from dawn to sunset. Evenings are lively: iftar at sunset, visits, and a ghabga late at night. If you are not fasting, avoid eating or drinking in public during the day. Gergean falls in the middle of the month, when children in traditional clothes go from house to house singing for sweets.',st:[
 {n:'Ramadan words',g:'رمضان',items:V(`رمضان;ramaḍaan;Ramadan;the month of fasting
صيام;ṣiyaam;fasting;
فطور;fṭoor;iftar;the meal at sunset that breaks the fast
سحور;suḥoor;suhoor;the meal before dawn
غبقة;ghabga;ghabga;a late-night Ramadan gathering with food
قرقيعان;gargeeʿaan;Gergean;the mid-Ramadan night (Bahrain says gergaoon, Qatar garangao)`)},
 {n:'Eid',g:'عيد',items:V(`العيد;il-ʿeed;Eid;
عيدية;ʿeediyya;Eid money;a gift of money for children
صلاة العيد;ṣalaat il-ʿeed;the Eid prayer;early on Eid morning
حلويات;ḥalawiyyaat;desserts;
زيارة;zyaara;visit;
الهلال;il-hilaal;the new moon;its sighting starts and ends Ramadan`)},
 {n:'Ramadan greetings',P:1,g:'كريم',items:V(`رمضان كريم;ramaḍaan kareem;Happy Ramadan;literally “Ramadan is generous”
الله أكرم;allah akram;God is more generous;the reply to ramaḍaan kareem
عيدكم مبارك;ʿeedkum mbaarak;Happy Eid;
عساكم من عواده;ʿasaakum min ʿwaada;Many happy returns;the Gulf Eid wish, and its reply
أنا صايم;ana ṣaayim;I am fasting;
منا ومنكم;minna w-minkum;From us and from you;the reply to tagabbal allah`),
  chat:C(`رمضان كريم;ramaḍaan kareem;Happy Ramadan!;الله أكرم;allah akram
عيدكم مبارك;ʿeedkum mbaarak;Happy Eid!;عساكم من عواده;ʿasaakum min ʿwaada
تفضل كل شي;tfaḍḍal kil shay;Please, have something to eat;أنا صايم;ana ṣaayim
تقبل الله;tagabbal allah;May God accept it;منا ومنكم;minna w-minkum`)},
 {n:'Gergean night',g:'قرقيعان',read:P(`في نص رمضان تجي ليلة القرقيعان;fi nuṣṣ ramaḍaan tiji lailat il-gargeeʿaan;In the middle of Ramadan comes Gergean night
العيال يلبسون ملابس تراثية;il-ʿiyaal yilbisoon malaabis turaathiyya;The children wear traditional clothes
ويدورون على البيوت ويغنون;w-ydooroon ʿala il-byoot w-yghannoon;They go round the houses and sing
والناس يعطونهم حلاو ومكسرات;w-in-naas yʿaṭoonhum ḥalaaw w-mkassaraat;People give them sweets and nuts`),
  qs:Q(`;When is Gergean night?;In the middle of Ramadan;At the end of Ramadan;On Eid morning;Before Ramadan starts
;What do the children wear?;Traditional clothes;School uniforms;Football shirts;Pyjamas
;What do the children do at each house?;They sing;They pray;They cook;They sleep
;What do people give them?;Sweets and nuts;Money;Books;Coffee and dates`),
  items:V(`ليلة;laila;night;
نص;nuṣṣ;middle;also “half”
العيال;il-ʿiyaal;the children;
البيوت;il-byoot;the houses;
حلاو;ḥalaaw;sweets;
مكسرات;mkassaraat;nuts;`)}]},

{t:'WhatsApp Arabic',ar:'عربي الواتساب',c:'#1f6b3a',sc:'ae',tip:'Many people in the Gulf type Arabic in Latin letters, especially in quick messages. Numbers stand in for sounds English does not have: 2 is ء, 3 is ع, 5 is خ, 6 is ط, 7 is ح, 9 is ص. Spellings vary from person to person, so read for the sound.',st:[
 {n:'Number letters',m:'az',g:'3',items:V(`عشان;3shan;because;3 is ع
حبيبي;7abibi;my dear;7 is ح
خلاص;5alas;done;5 is خ
طيب;6ayeb;okay;6 is ط
صباح;9aba7;morning;9 is ص, 7 is ح
سؤال;su2al;question;2 is the catch in the throat, ء`)},
 {n:'Short messages',m:'az',g:'7',items:V(`الحمد لله;al7mdellah;praise God;
وينك؟;wenk?;where are you?;
الحين جاي;al7een jay;I’m coming now;
مع السلامة;ma3a salama;goodbye;
تصبح على خير;t9ba7 3la 5er;good night;
ما عليه;ma3leh;never mind;`)},
 {n:'Reading chats',m:'az',g:'5',items:V(`بعدين;ba3dain;later;
ساعة;sa3a;an hour;
المطار;alma6ar;the airport;
تأخرت;t2a55art;I’m late;
الحين;al7een;now;
خبرني;5abrni;let me know;`),
  qs:Q(`ana bel ma6ar, t2a55art sa3a;Your friend sends this. What is happening?;They are an hour late at the airport;They are at the mall;They lost their phone;They are hungry
5abrni ba3dain;What does your friend want?;You to let them know later;To meet you now;You to call the police;A coffee
wenk? al7een jay;What does this mean?;Where are you? I’m coming now;Good night, see you;I am lost;Happy Eid
ma3leh 7abibi, 5alas;How is your friend feeling?;It’s fine, they’ve let it go;Very angry;Hungry;Late`)},
 {n:'Writing back',m:'az',g:'9',items:V(`ما قصرت;ma g9art;thanks so much;literally “you didn’t fall short”
على راسي;3ala rasi;with pleasure;literally “on my head”
صح;9a7;right;
يعطيك العافية;y36eek el3afya;thanks for your effort;
حياك;7ayak;you’re welcome to come;
أكيد;akeed;of course;`)}]},

{t:'Heritage',ar:'التراث',c:'#7a3b1d',sc:'qa',tip:'Before oil, Gulf life depended on the sea and the desert: pearl diving in summer, fishing and trade by dhow, camels and falcons inland. These stories are told with pride, and their words are still everywhere. Read each passage, tap a line to hear it, then answer the questions.',st:[
 {n:'Pearl diving',g:'لولو',read:P(`قبل النفط، الغوص كان شغل الناس في الخليج;gabl in-nifṭ, il-ghooṣ kaan shughl in-naas fil-khaleej;Before oil, pearl diving was the work of the Gulf’s people
الغواص ينزل البحر ويطلع المحار;il-ghawwaaṣ yinzil il-baḥar w-yṭalliʿ il-maḥaar;The diver goes down into the sea and brings up oysters
والنوخذة هو ريس السفينة;w-in-nookhadha huwa rayyis is-sifeena;The nookhadha is the captain of the ship
والرحلة تطول أربعة شهور في الصيف;w-ir-riḥla tṭool arbaʿa shuhoor fiṣ-ṣaif;The trip lasts four months in summer`),
  qs:Q(`;What did the divers bring up?;Oysters;Fish;Sand;Gold coins
;Who is the nookhadha?;The ship’s captain;The diver;A merchant;The cook
;How long did a diving trip last?;Four months;Four days;Four weeks;A whole year
;When was pearl diving the Gulf’s main work?;Before oil;After oil was found;Only in winter;Last year`),
  items:V(`الغوص;il-ghooṣ;pearl diving;
الغواص;il-ghawwaaṣ;the diver;
محار;maḥaar;oysters;
لولو;loolo;pearls;
النوخذة;in-nookhadha;the captain;
سفينة;sifeena;ship;`)},
 {n:'Falconry',g:'صقر',read:P(`الصقر غالي عند أهل الخليج;iṣ-ṣagr ghaali ʿind ahl il-khaleej;The falcon is precious to the people of the Gulf
الصقار يدرب الصقر على الصيد;iṣ-ṣaggaar ydarrib iṣ-ṣagr ʿala iṣ-ṣaid;The falconer trains the falcon to hunt
يحط عليه برقع عشان يهدأ;yḥuṭṭ ʿalaih burgaʿ ʿashaan yihda;He puts a hood on it to keep it calm
وفي مستشفيات خاصة للصقور;w-fee mustashfayaat khaaṣṣa liṣ-ṣgoor;There are even special hospitals for falcons`),
  qs:Q(`;What does the falconer do?;Trains the falcon to hunt;Sells falcons;Feeds the camels;Builds hospitals
;Why does the falcon wear a hood?;To keep it calm;To keep it warm;To look beautiful;To hide it from thieves
;What special places are there for falcons?;Hospitals;Schools;Hotels;Restaurants
;How do Gulf people feel about falcons?;They are precious;They are scary;They are pests;They are boring`),
  items:V(`صقر;ṣagr;falcon;
صقار;ṣaggaar;falconer;
صيد;ṣaid;hunting;
برقع;burgaʿ;falcon hood;
يدرب;ydarrib;he trains;
عشان;ʿashaan;so that;also “because”`)},
 {n:'The desert',g:'بر',read:P(`في الشتا الناس يطلعون البر;fish-shita in-naas yiṭlaʿoon il-barr;In winter people head out to the desert
يحطون خيمة ويشبون نار;yḥuṭṭoon khaima w-yshibboon naar;They put up a tent and light a fire
البدو عاشوا في البر مع الإبل;il-badu ʿaashaw fil-barr maʿ il-ibil;The Bedouin lived in the desert with their camels
والليل في البر هادي ونجومه وايد;w-il-lail fil-barr haadi w-njoomah waayid;Desert nights are quiet and full of stars`),
  qs:Q(`;When do people head out to the desert?;In winter;In summer;During Ramadan;Every morning
;What do they do there?;Put up a tent and light a fire;Go swimming;Go shopping;Plant palm trees
;Who lived in the desert with camels?;The Bedouin;The divers;The traders;The falcons
;What are desert nights like?;Quiet and full of stars;Loud and busy;Hot and humid;Rainy`),
  items:V(`البر;il-barr;the desert;barr is the open desert
خيمة;khaima;tent;
نار;naar;fire;
البدو;il-badu;the Bedouin;
الإبل;il-ibil;camels;
نجوم;njoom;stars;`)},
 {n:'The sea',g:'بحر',read:P(`البحر كان حياة أهل الخليج;il-baḥar kaan ḥayaat ahl il-khaleej;The sea was the life of the Gulf
الصيادين يطلعون الفجر بالطراد;iṣ-ṣayyaadeen yiṭlaʿoon il-fajir biṭ-ṭarraad;Fishermen go out at dawn in small boats
والتجار يسافرون بالبوم للهند وأفريقيا;w-it-tujjaar ysaafroon bil-boom lil-hind w-afreegya;Traders sailed by dhow to India and Africa
والحين الناس يحبون البحر للسباحة والصيد;w-il-ḥeen in-naas yḥibboon il-baḥar lis-sbaaḥa w-iṣ-ṣaid;Today people love the sea for swimming and fishing`),
  qs:Q(`;When do fishermen go out?;At dawn;At midnight;At noon;Only on Fridays
;Where did traders sail to?;India and Africa;Europe and America;China and Japan;Nowhere, they stayed home
;What is a boom?;A kind of dhow;A kind of fish;A harbour;A storm
;What do people use the sea for today?;Swimming and fishing;Pearl diving only;Nothing;Drinking water`),
  items:V(`صياد;ṣayyaad;fisherman;
طراد;ṭarraad;small boat;
بوم;boom;dhow;a large wooden trading ship
تاجر;taajir;trader;
سباحة;sbaaḥa;swimming;
الفجر;il-fajir;dawn;`)}]},

{t:'Same word, six countries',ar:'كلمة وحدة',c:'#3d3a80',sc:'om',tip:'You have learned the Khaleeji that every Gulf country understands. On top of it, each country has its own favourite words. Here you compare them side by side. Do not worry about mixing them: Gulf people understand each other perfectly, and enjoy spotting where someone is from.',st:[
 {n:'Greetings and yes',m:'six',g:'شلون',six:X(`how are you?|kw:شلونك؟:shlonak?|bh:شخبارك؟:shakhbaarak?|qa:شلونك؟:shlonak?|ae:شحالك؟:shḥaalak?|om:كيف حالك؟:kaif ḥaalak?|sa:كيفك؟:kaifak?
what?|kw:شنو؟:shino?|bh:ويش؟:waish?|qa:شنو؟:shino?|ae:شو؟:shu?|om:مو؟:mu?|sa:وش؟:wesh?
yes|kw:إي:ee|bh:إي:ee|qa:هيه:hee|ae:هيه:hee|om:إي:ee|sa:إيه:eeh`)},
 {n:'Little words',m:'six',g:'وايد',six:X(`very|kw:وايد:waayid|bh:حيل:ḥail|qa:واجد:waajid|ae:وايد:waayid|om:واجد:waajid|sa:مرة:marra
I want|kw:أبي:abi|bh:أبي:abi|qa:أبي:abi|ae:أبا:aba|om:باغي:baaghi|sa:أبغى:abgha
there isn’t|kw:ماكو:maaku|bh:ما في:ma fee|qa:ما في:ma fee|ae:ما في:ma fee|om:ما شي:ma shi|sa:ما فيه:ma feeh`)}]}
];
A2.forEach(u=>{u.lv='A2'});

export {A2};
