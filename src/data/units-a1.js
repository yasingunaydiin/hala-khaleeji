/* Level A1 (Elementary): everyday Gulf life. Expressions, the majlis, food, the souq, getting around and the weather.
   Format: see fmt.js. Bands with P:1 are whole phrases (they also get sentence-building questions);
   chat adds "choose your reply" questions, ask adds "what would you say?" situations. */
import {C,S,V} from './fmt.js';

const A1=[
{t:'Everyday expressions',ar:'كلام كل يوم',c:'#5b3a8c',sc:'kw',tip:'These expressions come from religion but everyone in the Gulf uses them all day long, whatever their faith. You will hear inshallah for any plan, mashallah when someone admires something, and al-ḥamdu lillaah after almost any “how are you?”.',st:[
 {n:'Inshallah and mashallah',g:'الله',items:V(`إن شاء الله;inshallah;God willing;for any plan, from tonight to next year
ما شاء الله;mashallah;God has willed it;to admire something without envy
الحمد لله;al-ḥamdu lillaah;praise God;after good news, or when asked how you are
والله؟;wallah?;really?;wallah means “by God”, but as a question it means “really?”
والله العظيم;wallah il-ʿaḍheem;I swear;to insist you are telling the truth
سبحان الله;subḥaan allah;glory be to God;for something amazing or strange`),
  ask:S(`Your friend says they will visit tomorrow. You add…;إن شاء الله
Someone shows you their new baby. You say…;ما شاء الله
Someone asks how you are, and you are fine. You say…;الحمد لله
Your friend tells you some surprising news. You ask…;والله؟
Nobody believes your story. To insist, you say…;والله العظيم
You watch an amazing sunset over the desert. You say…;سبحان الله`)},
 {n:'Yalla and khalaṣ',g:'يلا',items:V(`يلا;yalla;let’s go;also “hurry up”
خلاص;khalaaṣ;that’s enough;also “it’s settled” or “stop”
ما عليه;ma ʿalaih;never mind;when something small goes wrong
عادي;ʿaadi;no big deal;literally “normal”
طيب;ṭayyib;alright;
إن شاء الله خير;inshallah khair;hopefully it’s nothing bad;when you hear worrying news`),
  ask:S(`The taxi is waiting and your friend is still getting ready. You say…;يلا
Your host keeps filling your plate. You say…;خلاص
A waiter spills a little water and says sorry. You say…;ما عليه
Someone thanks you for a small favour. You say…;عادي
Your friend asks to meet at eight instead of seven. You agree:;طيب
Your phone rings very late at night. You say…;إن شاء الله خير`)},
 {n:'Kind words',g:'عافية',items:V(`الله يعطيك العافية;allah yiʿṭeek il-ʿaafya;God give you strength;say it to anyone who is working
الله يعافيك;allah yiʿaafeek;and to you;the reply to yiʿṭeek il-ʿaafya
مبروك;mabrook;congratulations;
الله يبارك فيك;allah ybaarik feek;God bless you too;the reply to mabrook
سلامات;salaamaat;get well soon;
بالعافية;bil-ʿaafya;enjoy your meal;said to someone eating`),
  chat:C(`مبروك;mabrook;Congratulations!;الله يبارك فيك;allah ybaarik feek
الله يعطيك العافية;allah yiʿṭeek il-ʿaafya;God give you strength;الله يعافيك;allah yiʿaafeek
شلونك؟;shlonak?;How are you?;الحمد لله;al-ḥamdu lillaah
مشكور;mashkoor;Thanks;العفو;al-ʿafu`)},
 {n:'Small talk',P:1,g:'سوالف',items:V(`شلون الأهل؟;shloon il-ahal?;How is the family;
كلهم بخير;kullhum bkhair;They are all well;
وين هالغيبة؟;wain hal-ghaiba?;Where have you been;said to someone you have not seen for a while
والله مشغول;wallah mashghool;Honestly I am busy;
تسلم;tislam;Thank you;literally “be safe”
الله يسلمك;allah ysallmak;God keep you safe;the reply to tislam`),
  chat:C(`شلون الأهل؟;shloon il-ahal?;How is the family?;كلهم بخير;kullhum bkhair
وين هالغيبة؟;wain hal-ghaiba?;Where have you been?;والله مشغول;wallah mashghool
تسلم;tislam;Thank you;الله يسلمك;allah ysallmak`)}]},

{t:'The majlis and gahwa',ar:'المجلس والقهوة',c:'#8a5a12',sc:'bh',tip:'The majlis is the sitting room where guests are welcomed. Arabic coffee (gahwa) is poured a little at a time into a small cup, served and taken with the right hand. When you have had enough, gently shake the cup from side to side as you hand it back; otherwise it will be filled again.',st:[
 {n:'Welcome in',P:1,g:'حياك',items:V(`حياك الله;ḥayyaak allah;Welcome;to a man (ḥayyaach allah to a woman)
تفضل;tfaḍḍal;Please come in;also “please, go ahead”
البيت بيتك;il-bait baitak;Make yourself at home;literally “the house is your house”
الله يحييك;allah yḥayyeek;Thank you for having me;the reply to ḥayyaak allah
نورت;nawwart;You light up the place;said to a guest
النور نورك;in-noor noorak;The light is yours;the reply to nawwart`),
  chat:C(`حياك الله;ḥayyaak allah;Welcome!;الله يحييك;allah yḥayyeek
نورت;nawwart;You light up the place;النور نورك;in-noor noorak
البيت بيتك;il-bait baitak;Make yourself at home;تسلم;tislam`)},
 {n:'The coffee table',g:'دلة',items:V(`قهوة;gahwa;Arabic coffee;light, with cardamom and sometimes saffron
فنجان;finjaan;small coffee cup;
دلة;dalla;coffee pot;
هيل;hail;cardamom;
زعفران;zaʿfaraan;saffron;
تمر;tamr;dates;always served with gahwa`)},
 {n:'Coffee manners',P:1,g:'فنجان',items:V(`صب القهوة;ṣubb il-gahwa;Pour the coffee;
بس شكراً;bas shukran;That is enough thanks;say it as you shake your cup
زيدني;zeedni;Give me more;
دايمة;daayma;May it always be so;said after coffee or a meal in someone’s home
جيبوا البخور;jeebu il-bukhoor;Bring the incense;incense going round means the visit is ending
عطني الفنجان;ʿaṭni il-finjaan;Give me the cup;`),
  ask:S(`You have had two cups and want no more. You shake your cup and say…;بس شكراً
You finish your coffee and thank your host. You say…;دايمة
You would like another cup. You hold it out and say…;زيدني
You are the host and your guest’s cup is empty. You tell your son…;صب القهوة`)},
 {n:'In the majlis',P:1,g:'مجلس',items:V(`اقعد هني;igʿid hini;Sit here;
شتشرب؟;sh-tishrab?;What will you drink;
قهوة لو سمحت;gahwa law samaḥt;Coffee please;
تبي چاي؟;tabi chaay?;Do you want tea;
لا مشكور;laa mashkoor;No thanks;
الله يخليك;allah ykhalleek;You are very kind;literally “God keep you”`),
  chat:C(`اقعد هني;igʿid hini;Sit here;الله يخليك;allah ykhalleek
شتشرب؟;sh-tishrab?;What will you drink?;قهوة لو سمحت;gahwa law samaḥt
تبي چاي؟;tabi chaay?;Do you want tea?;لا مشكور;laa mashkoor
حياك الله;ḥayyaak allah;Welcome!;الله يحييك;allah yḥayyeek`)}]},

{t:'Food',ar:'الأكل',c:'#9c2b17',sc:'qa',tip:'Gulf food is built around rice, fish, meat and dates. Machboos, spiced rice with meat or fish, is the national dish in most of the Gulf. In the Gulf ʿaish means rice, not bread. Karak, strong tea with milk and cardamom, is sold at every roadside café.',st:[
 {n:'Gulf dishes',g:'مچبوس',items:V(`مچبوس;machboos;spiced rice with meat;the Gulf’s national dish
هريس;harees;wheat and meat porridge;slow-cooked, a Ramadan favourite
لقيمات;lgaimaat;sweet dumplings;fried and topped with date syrup
كرك;karak;karak tea;strong tea with milk and cardamom
ثريد;threed;bread and meat stew;
بلاليط;balaaleeṭ;sweet noodles with egg;a breakfast dish`)},
 {n:'At the table',g:'عيش',items:V(`عيش;ʿaish;rice;elsewhere ʿaish means bread
خبز;khubz;bread;
لحم;laḥam;meat;
دياي;diyaay;chicken;from dijaaj: ج becomes “y”;kw,bh,qa,ae
سمك;samach;fish;
ماي;maay;water;`)},
 {n:'Ordering',P:1,g:'سفري',items:V(`أبي كرك واحد;abi karak waaḥid;I want one karak;
شنو عندكم؟;shino ʿindakum?;What do you have;
شنو تنصحني؟;shino tinṣaḥni?;What do you recommend;
بدون بصل;bidoon baṣal;Without onion;
سفري;safari;To take away;literally “for travel”
الحساب علي;il-ḥsaab ʿalay;The bill is on me;friends often argue over who pays`),
  chat:C(`هلا، شنو تبي؟;hala, shino tabi?;Hi, what would you like?;أبي كرك واحد;abi karak waaḥid
هني ولا سفري؟;hini walla safari?;Here or to take away?;سفري;safari
كل شي زين اليوم;kil shay zain il-yoom;Everything is good today;شنو تنصحني؟;shino tinṣaḥni?
خلني أدفع;khallni adfaʿ;Let me pay;الحساب علي;il-ḥsaab ʿalay`)},
 {n:'Tastes',g:'لذيذ',items:V(`حلو;ḥilu;sweet;also “nice”
حار;ḥaarr;spicy;
مالح;maaliḥ;salty;
لذيذ;ladheedh;delicious;
بارد;baarid;cold;
شبعت;shbiʿt;I’m full;`),
  ask:S(`You cannot eat another bite. You say…;شبعت
The lgaimaat are dripping with date syrup. They are…;حلو
The machboos is wonderful. You tell the cook it is…;لذيذ
Your karak has been sitting for an hour. Now it is…;بارد`)}]},

{t:'The souq',ar:'السوق',c:'#0b5f67',sc:'ae',tip:'Kuwait and Bahrain use the dinar; Saudi Arabia, Qatar and Oman the riyal; the UAE the dirham. In the souq a price is often just a starting point. Bargain with a smile: offer less, and meet in the middle.',st:[
 {n:'Money',g:'فلوس',items:V(`دينار;dinaar;dinar;Kuwait and Bahrain
ريال;riyaal;riyal;Saudi Arabia, Qatar and Oman
درهم;dirham;dirham;the UAE
فلوس;floos;money;
كاش;kaash;cash;
بطاقة;biṭaaga;card;`)},
 {n:'Big numbers',g:'١٠٠',items:V(`عشرين;ʿishreen;twenty;٢٠
ثلاثين;thalaatheen;thirty;٣٠
خمسين;khamseen;fifty;٥٠
مية;miya;a hundred;١٠٠
ميتين;meeteen;two hundred;٢٠٠
ألف;alf;a thousand;١٠٠٠`)},
 {n:'Bargaining',P:1,g:'سعر',items:V(`آخر سعر؟;aakhir siʿir?;What is your best price;literally “last price?”
غالي علي;ghaali ʿalay;It is too expensive for me;
نزل شوي;nazzil shway;Lower it a little;
أعطيك خمسين;aʿṭeek khamseen;I will give you fifty;
ماشي اتفقنا;maashi ittafagna;Okay we have a deal;
بشوف محل ثاني;bashoof maḥal thaani;I will try another shop;`),
  chat:C(`بمية دينار;b-miya dinaar;A hundred dinars;غالي علي;ghaali ʿalay
آخر سعر ثمانين;aakhir siʿir thamaaneen;My best price is eighty;أعطيك خمسين;aʿṭeek khamseen
سبعين وخلاص;sabʿeen w-khalaaṣ;Seventy, and that’s it;ماشي اتفقنا;maashi ittafagna
ما أقدر أنزل;ma agdar anazzil;I can’t go any lower;بشوف محل ثاني;bashoof maḥal thaani`)},
 {n:'In the shop',g:'كبير',items:V(`كبير;chibeer;big;ك said as “ch”
صغير;ṣagheer;small;
جديد;jideed;new;yideed in Kuwait and the UAE
رخيص;rkheeṣ;cheap;
لون ثاني;loon thaani;another colour;
مقاس;magaas;size;`)}]},

{t:'Getting around',ar:'المشاوير',c:'#3d3a80',sc:'om',tip:'Gulf cities are built around the car, and people give directions by landmarks, not street names: “after the roundabout, next to the mosque”. In a taxi, say where you are going and tell the driver where to stop.',st:[
 {n:'Directions',g:'دوار',items:V(`دوار;dawwaar;roundabout;
إشارة;ishaara;traffic light;
قدام;giddaam;in front;
ورا;wara;behind;
جنب;jamb;next to;
بعد;baʿad;after;`)},
 {n:'Places',g:'مول',items:V(`مسجد;masjid;mosque;
مول;mool;mall;
مطار;maṭaar;airport;
مستشفى;mustashfa;hospital;
كورنيش;korneesh;seafront;every Gulf city has a corniche
صيدلية;ṣaydaliyya;pharmacy;`)},
 {n:'In the taxi',P:1,g:'تاكسي',items:V(`ودني المطار;waddni il-maṭaar;Take me to the airport;
لف يمين عند الإشارة;liff yimeen ʿind il-ishaara;Turn right at the light;
سيدا بعد الدوار;seeda baʿad id-dawwaar;Straight on after the roundabout;
نزلني هني;nazzilni hini;Drop me here;
كم الأجرة؟;cham il-ujra?;How much is the fare;ك said as “ch”
على مهلك;ʿala mahlak;Slow down;literally “at your ease”`),
  chat:C(`وين تبي؟;wain tabi?;Where to?;ودني المطار;waddni il-maṭaar
أي طريق؟;ay ṭareeg?;Which way?;سيدا بعد الدوار;seeda baʿad id-dawwaar
وصلنا;wiṣalna;We’re here;كم الأجرة؟;cham il-ujra?
هني زين؟;hini zain?;Is here okay?;نزلني هني;nazzilni hini`)},
 {n:'Asking the way',P:1,g:'وين',items:V(`وين أقرب صيدلية؟;wain agrab ṣaydaliyya?;Where is the nearest pharmacy;
بعيد؟;baʿeed?;Is it far;
قريب وايد;gareeb waayid;It is very close;
امش سيدا;imshi seeda;Walk straight on;
ضعت;ḍiʿt;I am lost;
بالسيارة ولا مشي؟;bis-sayyaara walla mashi?;By car or on foot;`),
  chat:C(`تبي شي؟;tabi shay?;Can I help you?;وين أقرب صيدلية؟;wain agrab ṣaydaliyya?
الصيدلية جنب المسجد;iṣ-ṣaydaliyya jamb il-masjid;The pharmacy is next to the mosque;بعيد؟;baʿeed?
لا، قريب وايد;laa, gareeb waayid;No, it’s very close;بالسيارة ولا مشي؟;bis-sayyaara walla mashi?`)}]},

{t:'Gulf weather',ar:'الجو',c:'#b5651d',sc:'sa',tip:'Summer in the Gulf reaches 45 to 50°C, with sticky humidity on the coast and dust storms inland. Winter is mild and lovely: the season for kashta, camping trips in the desert. The weather is the safest small talk there is.',st:[
 {n:'Heat, humidity, dust',g:'حر',items:V(`حر;ḥarr;heat;
رطوبة;ruṭooba;humidity;
غبار;ghbaar;dust;
شمس;shams;sun;
مطر;maṭar;rain;
برد;bard;cold weather;`)},
 {n:'Seasons',g:'شتا',items:V(`الصيف;iṣ-ṣaif;summer;
الشتا;ish-shita;winter;
الربيع;ir-rabeeʿ;spring;
كشتة;kashta;desert camping trip;a winter tradition
مكيف;mukayyif;air conditioner;
هوا;hawa;wind;`)},
 {n:'Weather small talk',P:1,g:'جو',items:V(`الجو حر اليوم;ij-jaw ḥarr il-yoom;It is hot today;
الرطوبة وايد;ir-ruṭooba waayid;It is very humid;
في غبار;fee ghbaar;It is dusty;
الجو حلو;ij-jaw ḥilu;The weather is nice;
بتمطر؟;bitmaṭir?;Will it rain;
شغل المكيف;shaghghil il-mukayyif;Turn on the air conditioner;`),
  chat:C(`شلون الجو برا؟;shloon ij-jaw barra?;What’s the weather like outside?;الجو حر اليوم;ij-jaw ḥarr il-yoom
حر وايد!;ḥarr waayid!;It’s so hot!;شغل المكيف;shaghghil il-mukayyif
السما غيم;is-sama ghaim;The sky is cloudy;بتمطر؟;bitmaṭir?
يلا نطلع كشتة;yalla niṭlaʿ kashta;Let’s go camping in the desert;الجو حلو;ij-jaw ḥilu`)},
 {n:'Hot or cold',g:'حار',items:V(`حار;ḥaarr;hot;
بارد;baarid;cold;
دافي;daafi;warm;
يحرق;yiḥrig;scorching;literally “it burns”
عرقان;ʿargaan;sweaty;
بردان;bardaan;feeling cold;`),
  ask:S(`It is 48°C in August. The sun is…;يحرق
You walked to the shop in July. Now you are…;عرقان
A desert night in January. You are…;بردان
A pleasant winter afternoon. The weather is…;دافي`)}]},

/* a side trip (free): added after learners had progress in A1, so it opens at any time and never blocks the next unit or level */
{t:'Small talk',ar:'سوالف',c:'#2f6f4f',sc:'qa',free:1,tip:'Gulf conversations take their time. Before getting to the point, people ask after your news, your family and your health, often more than once, and a goodbye can take a few rounds too. These short phrases keep a chat going; you can open these bands any time, in any order.',st:[
 {n:'Catching up',P:1,g:'أخبار',items:V(`شخبارك؟;sh-akhbaarak?;What is your news;the everyday “how’s it going?”
ماكو شي جديد;maaku shay jideed;Nothing new;
كل شي تمام;kil shay tamaam;Everything is fine;
من زمان ما شفتك;min zamaan ma shiftak;Long time no see;
اشتقنا لك;ishtagnaa lak;We missed you;
الحمد لله على السلامة;il-ḥamdu lillaah ʿala s-salaama;Welcome back;to someone back from a trip or from being ill`),
  chat:C(`من زمان ما شفتك;min zamaan ma shiftak;Long time no see!;اشتقنا لك;ishtagnaa lak
شخبارك؟;sh-akhbaarak?;What’s your news?;كل شي تمام;kil shay tamaam
شنو الجديد؟;shino il-jideed?;What’s new?;ماكو شي جديد;maaku shay jideed
رجعت من السفر أمس;rjaʿt min is-safar ams;I got back from my trip yesterday;الحمد لله على السلامة;il-ḥamdu lillaah ʿala s-salaama`)},
 {n:'About you',P:1,g:'انت',items:V(`انت من هني؟;inta min hini?;Are you from here;
وين تشتغل؟;wain tishtighil?;Where do you work;
ساكن قريب؟;saakin gareeb?;Do you live nearby;
متزوج؟;mitzawwij?;Are you married;to a woman: mitzawwja?
عندك عيال؟;ʿindak ʿyaal?;Do you have children;
من متى انت هني؟;min mita inta hini?;How long have you been here;`),
  ask:S(`You meet someone at a wedding and wonder if they are local. You ask…;انت من هني؟
Your new neighbour mentions their office. You ask…;وين تشتغل؟
You keep seeing the same man at your local bakery. You ask…;ساكن قريب؟
Your colleague just moved to the Gulf. You ask how long ago:;من متى انت هني؟`)},
 {n:'Keeping it going',P:1,g:'صج',items:V(`صج؟;ṣij?;Really;
لا تقول!;la tgool!;No way;literally “don’t say!”
زين سويت;zain sawwait;Good for you;literally “you did well”
يا حليلك;ya ḥaleelak;Aww, how sweet;said warmly to someone, often a child
الله كريم;allah kareem;It will work out;literally “God is generous”, when things are hard
أكيد;akeed;Of course;`),
  ask:S(`Your friend says they met a famous footballer at the mall. You say…;لا تقول!
Your friend says they finally quit smoking. You say…;زين سويت
A little boy proudly shows you his drawing. You say…;يا حليلك
Your friend is worried because business is slow this month. You say…;الله كريم
Someone asks if you would like to join them for dinner. You say…;أكيد`)},
 {n:'Wrapping up',P:1,g:'يلا',items:V(`يلا، أخليك;yalla, akhalleek;Okay, I will let you go;a polite way to end a chat
نشوفك على خير;nshoofak ʿala khair;See you soon;
سلم لي على الأهل;sallim li ʿala l-ahal;Say hi to the family;
يوصل;yooṣal;I will pass it on;the reply to sallim li, literally “it will arrive”
لا تطول علينا;la tṭawwil ʿalaina;Don’t be a stranger;literally “don’t stay away from us long”
الله وياك;allah wiyyaak;Take care;literally “God be with you”`),
  chat:C(`سلم لي على الأهل;sallim li ʿala l-ahal;Say hi to the family;يوصل;yooṣal
يلا، أخليك;yalla, akhalleek;Okay, I’ll let you go;الله وياك;allah wiyyaak
لا تطول علينا;la tṭawwil ʿalaina;Don’t be a stranger;نشوفك على خير;nshoofak ʿala khair`)}]}
];
A1.forEach(u=>{u.lv='A1'});

export {A1};
