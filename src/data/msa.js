/* The Modern Standard Arabic (MSA, fuṣḥa) for Gulf words, shown under the answer once a word question is answered
   (src/lessons/runtime.js), for learners who know MSA and want to see what changed.
   One line per word: gulf arabic;msa arabic;msa transliteration;note (note optional: where the Gulf word comes from).
   Keyed by the Arabic as the learner sees it, so a dialect's own word (وش, شحالك, باغي) can have its own line.
   When a dialect swaps a word that has no line here, the course word's MSA is shown without its note (msaOf).
   Only words whose MSA differs: a word that is the same in MSA gets no line. */
const rows=s=>s.trim().split('\n').map(r=>r.split(';').map(x=>x.trim()));
const MSA=new Map();
rows(`
هلا;أهلاً;ahlan;short for ahlan
شلونك؟;كيف حالك؟;kayfa ḥaaluk?;from shu lawnak, “what is your colour?”: lawn also meant “manner”
شلونچ؟;كيف حالكِ؟;kayfa ḥaaluki?;from shu lawnich, “what is your colour?”. ك becomes ch for a woman
وانت شلونك؟;وأنت كيف حالك؟;wa anta kayfa ḥaaluk?;
شحالك؟;كيف حالك؟;kayfa ḥaaluk?;sh (what) + ḥaalak, “what is your state?”
شحالچ؟;كيف حالكِ؟;kayfa ḥaaluki?;sh (what) + ḥaalich. ك becomes ch for a woman
زين;جيد;jayyid;in classical Arabic zain means “beauty, adornment”
تمام;ممتاز;mumtaaz;tamaam means “complete”
مشكور;شكراً;shukran;literally “thanked”
آسف;آسف;aasif;
إي;نعم;naʿam;iy is old Arabic too, as in iy wa rabbi, “yes, by my Lord”
إيه;نعم;naʿam;
شنو؟;ماذا؟;maadhaa?;from shi hu, “what thing is it?”
وش؟;ماذا؟;maadhaa?;from ay shay, “which thing?”
شو؟;ماذا؟;maadhaa?;from shay hu, “what thing is it?”
مو؟;ماذا؟;maadhaa?;
وين؟;أين؟;ayna?;from ayna, with a w in front
ليش؟;لماذا؟;limaadhaa?;from li-ayy shay, “for what thing?”
انت;أنتَ;anta;
انتي;أنتِ;anti;
احنا;نحن;naḥnu;
أبي;أريد;ureed;from the classical verb baghaa, “to seek, to want”
ما أبي;لا أريد;laa ureed;
باغي;أريد;ureed;from the classical verb baghaa, “to seek, to want”
ما باغي;لا أريد;laa ureed;
عندي;لدي;ladayya;ʿindi is good MSA too
ما عندي;ليس عندي;laisa ʿindi;
في;يوجد;yoojad;literally “in it”
فيه;يوجد;yoojad;literally “in it”
ماكو;لا يوجد;laa yoojad;Kuwaiti and Iraqi, the opposite of Iraqi aku, “there is”
ما فيه;لا يوجد;laa yoojad;
ما في;لا يوجد;laa yoojad;
وايد;كثيراً، جداً;katheeran, jiddan;from waajid, “plentiful”, with ج said as y
واجد;كثيراً، جداً;katheeran, jiddan;from wajada, “to find”: plenty to be found
مرة;جداً;jiddan;in MSA marra means “once, one time”
شوي;قليلاً;qaleelan;from shuwayya, “a little thing” (shay)
يلا;هيا;hayyaa;from yaa allah
خلاص;انتهى، كفى;intahaa, kafaa;in MSA khalaaṣ means “rescue, release”
ماشي;حسناً;ḥasanan;literally “going”
شسمك؟;ما اسمك؟;maa ismuk?;sh (what) + ismak
وش اسمك؟;ما اسمك؟;maa ismuk?;
أنا وايد زين;أنا بخير جداً;ana bikhair jiddan;
أبي قهوة;أريد قهوة;ureed qahwa;in the Gulf ق is usually said g: gahwa
أبي چاي لو سمحت;أريد شاياً من فضلك;ureed shaayan min faḍlik;the Gulf says ch for ش in chaay, from Persian
تبي چاي؟;هل تريد شاياً؟;hal tureed shaayan?;
چاي;شاي;shaay;from Persian and Hindi chaay
وايد حلو;جميل جداً;jameel jiddan;ḥilu means “sweet” in MSA
شكراً وايد;شكراً جزيلاً;shukran jazeelan;
وين الحمام؟;أين الحمام؟;ayna il-ḥammaam?;
يسار;يسار;yasaar;
سيدا;مباشرة;mubaasharatan;from Hindi seedha, “straight”
وقف هني;قف هنا;qif huna;
هني;هنا;huna;
اقعد هني;اجلس هنا;ijlis huna;qaʿada is also MSA, “to sit”
بكم هذا؟;بكم هذا؟;bikam haadhaa?;
وايد غالي;غالٍ جداً;ghaalin jiddan;
في خصم؟;هل يوجد خصم؟;hal yoojad khaṣm?;
أبي هذا;أريد هذا;ureed haadhaa;
عطني واحد;أعطني واحداً;aʿṭinee waaḥidan;
عطني;أعطني;aʿṭinee;
عطني الفنجان;أعطني الفنجان;aʿṭinee il-finjaan;
زيدني;زدني;zidnee;
والله؟;حقاً؟;ḥaqqan?;literally “by God?”
ما عليه;لا بأس;laa baʾs;
عادي;لا بأس;laa baʾs;ʿaadi means “normal”
طيب;حسناً;ḥasanan;ṭayyib means “good, kind”
شلون الأهل؟;كيف حال الأهل؟;kayfa ḥaal il-ahl?;
كيف الأهل؟;كيف حال الأهل؟;kayfa ḥaal il-ahl?;
والله مشغول;حقاً أنا مشغول;ḥaqqan ana mashghool;
تسلم;شكراً;shukran;literally “may you be safe”
نورت;أنرت المكان;anarta il-makaan;literally “you lit up (the place)”
شتشرب؟;ماذا تشرب؟;maadhaa tashrab?;
وش تشرب؟;ماذا تشرب؟;maadhaa tashrab?;
لا مشكور;لا شكراً;laa shukran;
مچبوس;مكبوس;makboos;“pressed”: the rice is pressed into the pot. ك said as ch
عيش;أرز;aruzz;ʿaish means “life, living” in MSA
رز;أرز;aruzz;
دياي;دجاج;dajaaj;ج said as y
ماي;ماء;maaʾ;
موية;ماء;maaʾ;
شنو عندكم؟;ماذا لديكم؟;maadhaa ladaikum?;
وش عندكم؟;ماذا لديكم؟;maadhaa ladaikum?;
شنو تنصحني؟;بماذا تنصحني؟;bimaadhaa tanṣaḥunee?;
وش تنصحني؟;بماذا تنصحني؟;bimaadhaa tanṣaḥunee?;
سفري;سفري;safaree;
الحساب علي;الحساب علي;al-ḥisaab ʿalayya;
شبعت;شبعت;shabiʿtu;
فلوس;نقود، مال;nuqood, maal;from the old fulus, copper coins
مية;مئة;miʾa;
ميتين;مئتان;miʾataan;
آخر سعر؟;ما آخر سعر؟;maa aakhir siʿr?;
نزل شوي;أنزل السعر قليلاً;anzil is-siʿr qaleelan;
ماشي اتفقنا;حسناً اتفقنا;ḥasanan ittafaqnaa;
بشوف محل ثاني;سأرى محلاً آخر;saʾaraa maḥallan aakhar;b- in front of a verb is the future, like sa-
لون ثاني;لون آخر;lawn aakhar;thaani means “second”
قدام;أمام;amaama;from quddaam, “in front”, which is also MSA
ورا;وراء;waraaʾ;
جنب;بجانب;bijaanib;
ودني المطار;خذني إلى المطار;khudhnee ilaa il-maṭaar;from waddaa, “to take, to deliver”
لف يمين عند الإشارة;انعطف يميناً عند الإشارة;inʿaṭif yameenan ʿind il-ishaara;
سيدا بعد الدوار;مباشرة بعد الدوار;mubaasharatan baʿd id-duwwaar;
على طول بعد الدوار;مباشرة بعد الدوار;mubaasharatan baʿd id-duwwaar;
على طول;مباشرة;mubaasharatan;
نزلني هني;أنزلني هنا;anzilnee huna;
نزلني هنا;أنزلني هنا;anzilnee huna;
على مهلك;على مهلك;ʿalaa mahlik;
قريب وايد;قريب جداً;qareeb jiddan;
امش سيدا;امشِ مباشرة;imshi mubaasharatan;
ضعت;ضللت الطريق;ḍalaltu iṭ-ṭareeq;
بالسيارة ولا مشي؟;بالسيارة أم مشياً؟;bis-sayyaara am mashyan?;wilaa (or) is from wa-illaa, “and if not”
الشتا;الشتاء;ash-shitaaʾ;
هوا;هواء;hawaaʾ;
مكيف;مكيف الهواء;mukayyif il-hawaaʾ;
كشتة;رحلة تخييم;riḥlat takhyeem;
الرطوبة وايد;الرطوبة عالية جداً;ar-ruṭooba ʿaalya jiddan;
في غبار;يوجد غبار;yoojad ghubaar;
بتمطر؟;هل ستمطر؟;hal satumṭir?;b- in front of a verb is the future, like sa-
شغل المكيف;شغل المكيف;shaghghil il-mukayyif;
دافي;دافئ;daafiʾ;
عرقان;متعرق;mutaʿarriq;
بردان;أشعر بالبرد;ashʿuru bil-bard;
أنا صايم;أنا صائم;ana ṣaaʾim;
حلاو;حلوى;ḥalwaa;
العيال;الأطفال;al-aṭfaal;ʿiyaal means “dependants, family” in MSA
نص;نصف;niṣf;
لولو;لؤلؤ;luʾluʾ;
النوخذة;القبطان;al-qubṭaan;from Persian naakhodaa, “ship master”
عشان;لكي، لأن;likay, liʾanna;from ʿalaa shaʾn, “for the sake of”
عشان چذي;لذلك;lidhaalik;chidhi is kadhaa with ك said as ch
عشان كذا;لذلك;lidhaalik;
رحت;ذهبت;dhahabtu;raaḥa, “to go off”, is MSA too
رحنا;ذهبنا;dhahabnaa;
راحوا;ذهبوا;dhahaboo;
راح;ذهب;dhahaba;
راحت;ذهبت;dhahabat;
رحتي;ذهبتِ;dhahabti;
شفت;رأيت;raʾaitu;from shaafa, “to look at”
كليت;أكلت;akaltu;
سويت;فعلت;faʿaltu;from sawwaa, “to make, to set right”
شسويت أمس؟;ماذا فعلت أمس؟;maadhaa faʿalta ams?;
وش سويت أمس؟;ماذا فعلت أمس؟;maadhaa faʿalta ams?;
طلعنا مع الأهل;خرجنا مع الأهل;kharajnaa maʿa il-ahl;ṭalaʿa means “to go up, to come out”
نمت بدري;نمت مبكراً;nimtu mubakkiran;badri is from badr, “early”
ما سويت شي;لم أفعل شيئاً;lam afʿal shayʾan;
كان زحمة;كان مزدحماً;kaana muzdaḥiman;
تلفون;هاتف;haatif;from English “telephone”
رد;أجاب;ajaaba;radd means “to return, to answer back”
السايق;السائق;as-saaʾiq;
راجع;عائد;ʿaaʾid;
الويكند;عطلة نهاية الأسبوع;ʿuṭlat nihaayat il-usbooʿ;from English “weekend”
الساعة كم؟;كم الساعة؟;kam is-saaʿa?;
ثلاث ونص;الثالثة والنصف;ath-thaalitha wan-niṣf;
أربع إلا ربع;الرابعة إلا ربعاً;ar-raabiʿa illaa rubʿan;
الصبح;في الصباح;fiṣ-ṣabaaḥ;
العصر;بعد الظهر;baʿd aẓ-ẓuhr;ʿaṣr is the afternoon prayer time
بروح;سأذهب;saʾadhhab;b- in front of a verb is the future, like sa-
بشوفك;سأراك;saʾaraak;b- (future) + shoof (see)
بيجي;سيأتي;sayaʾtee;yiji is from yajeeʾ, “he comes”
بنسافر;سنسافر;sanusaafir;b- in front of a verb is the future, like sa-
باچر;غداً;ghadan;from baakir, “early”
باكر;غداً;ghadan;from baakir, “early”
بكرة;غداً;ghadan;bukra means “early morning” in MSA
الأسبوع الياي;الأسبوع القادم;al-usbooʿ al-qaadim;yaay is jaay, “coming”, with ج said as y
الأسبوع الجاي;الأسبوع القادم;al-usbooʿ al-qaadim;jaay means “coming”
شرايك؟;ما رأيك؟;maa raʾyuk?;sh (what) + raayak
وش رايك؟;ما رأيك؟;maa raʾyuk?;
نتلاقى;نلتقي;naltaqee;
لين;حتى;ḥattaa;from ilaa an, “until”
اللي;الذي، التي;alladhee, allatee;one word for all of them
مو متأكد;لست متأكداً;lastu mutaʾakkidan;mu is from maa hu, “it is not”
موب متأكد;لست متأكداً;lastu mutaʾakkidan;
ما متأكد;لست متأكداً;lastu mutaʾakkidan;
صح كلامك;كلامك صحيح;kalaamuk ṣaḥeeḥ;
معاك حق;معك حق;maʿak ḥaqq;
لا والله;لا، حقاً;laa, ḥaqqan;
على كيفك;كما تشاء;kamaa tashaaʾ;kaif means “mood, liking”
أبي دوا;أريد دواء;ureed dawaaʾ;
بطني يعورني;بطني يؤلمني;baṭnee yuʾlimunee;from ʿawwar, “to injure”
عندي كحة;عندي سعال;ʿindee suʿaal;
المكيف خربان;المكيف معطل;al-mukayyif muʿaṭṭal;kharbaan is from kharib, “ruined”
الماي ما ينزل;لا يوجد ماء;laa yoojad maaʾ;
الموية ما تنزل;لا يوجد ماء;laa yoojad maaʾ;
الكهربا مقطوعة;الكهرباء مقطوعة;al-kahrabaaʾ maqṭooʿa;
النت ضعيف;الإنترنت ضعيف;al-internet ḍaʿeef;
تعال صلحه;تعال وأصلحه;taʿaal wa aṣliḥhu;
متى تقدر تجي؟;متى تستطيع أن تأتي؟;mataa tastaṭeeʿ an taʾtee?;
خربت;تعطلت;taʿaṭṭalat;
ما تشتغل;لا تعمل;laa taʿmal;
لا تحاتي;لا تقلق;laa taqlaq;
لا تحاتين;لا تقلقي;laa taqlaqee;
الونش;سيارة السحب;sayyaarat as-saḥb;
السطحة;سيارة السحب;sayyaarat as-saḥb;
محطة بترول;محطة وقود;maḥaṭṭat waqood;
أبي أكلم المدير;أريد أن أكلم المدير;ureed an ukallim al-mudeer;
أبي أرجع هذا;أريد أن أرجع هذا;ureed an urjiʿ haadhaa;
ممكن تساعدني؟;هل يمكنك مساعدتي؟;hal yumkinuk musaaʿadatee?;
ماكو مشكلة;لا مشكلة;laa mushkila;
ما فيه مشكلة;لا مشكلة;laa mushkila;
ما في مشكلة;لا مشكلة;laa mushkila;
الدوام;العمل;al-ʿamal;dawaam means “lasting”: the hours you stay
عندي اجتماع الحين;عندي اجتماع الآن;ʿindee ijtimaaʿ al-aan;il-ḥeen is from haadha l-ḥeen, “this time”
الحين;الآن;al-aan;from haadha l-ḥeen, “this time”
بخلص الشغل وأجي;سأنهي العمل وآتي;saʾunhee il-ʿamal wa aatee;
أبي إجازة يوم الأحد;أريد إجازة يوم الأحد;ureed ijaaza yawm il-aḥad;
المدير مو موجود;المدير غير موجود;al-mudeer ghair mawjood;
المدير موب موجود;المدير غير موجود;al-mudeer ghair mawjood;
كنت تعبان;كنت مريضاً;kuntu mareeḍan;taʿbaan means “tired”
اللي طاف;الماضي;al-maaḍee;ṭaaf means “went past”
اللي فات;الماضي;al-maaḍee;faat means “went past”
عندك دقيقة؟;هل لديك دقيقة؟;hal ladaik daqeeqa?;
بتعرس;ستتزوج;satatazawwaj;from ʿurs, “wedding”
بس;لكن، فقط;laakin, faqaṭ;from Persian bas, “enough”
عقبالك;عقبى لك;ʿuqbaa lak;ʿuqbaa means “what comes after”
الله يخليه لكم;حفظه الله لكم;ḥafiẓahu allaah lakum;
تستاهل;تستحق;tastaḥiqq;
سلامتك;سلامتك;salaamatuk;
شد حيلك;كن قوياً;kun qawiyyan;literally “tighten your strength”
توفى;توفي;tuwuffiya;
أحسن وايد;أحسن بكثير;aḥsan bikatheer;
أحسن واجد;أحسن بكثير;aḥsan bikatheer;
جبت;أحضرت;aḥḍartu;from jaa bi, “came with”
ما قصرت;شكراً لك;shukran lak;literally “you didn’t fall short”
تفضلي;تفضلي;tafaḍḍalee;
توصل بالسلامة;تصل بالسلامة;taṣil bis-salaama;
ياهل;طفل;ṭifl;from jaahil, “one who doesn’t know yet”, with ج said as y
بزر;طفل;ṭifl;bizir means “seed”
الفريج;الحي;al-ḥayy;from fareeq, “group, camp”
الحارة;الحي;al-ḥayy;
القايلة;القيلولة;al-qailoola;
زمان;في الماضي;fil-maaḍee;zamaan means “time, an age”
يخوفون;يخيفون;yukheefoon;
تكفى;أرجوك;arjook;literally “may you be enough (for me)”
حزاية;حكاية;ḥikaaya;
تبون;تريدون;tureedoon;
تخوف;مخيفة;mukheefa;
يمي;بجانبي;bijaanibee;
رجول;أرجل;arjul;
`).forEach(([g,ar,tr,note])=>{if(g&&ar&&ar!==g)MSA.set(g,{ar,tr,note:note||''})});

/* the MSA for a word as the learner sees it; for a dialect's word without a line, the course word's MSA, without its note */
function msaOf(it){
  if(!it)return null;
  const e=MSA.get(it.ar);if(e)return e;
  const b=it.o&&it.o!==it.ar&&MSA.get(it.o);return b&&b.ar!==it.ar?{...b,note:''}:null;
}

/* the line under the answer (src/lessons/runtime.js, and the preview page msa.html) */
const msaLine=q=>q.msa?`<span class="msa">In MSA: <span class="ar" lang="ar" dir="rtl">${q.msa.ar}</span> ${q.msa.tr}${q.msa.note?`<small>${q.msa.note}</small>`:''}</span>`:'';

export {MSA,msaLine,msaOf};
