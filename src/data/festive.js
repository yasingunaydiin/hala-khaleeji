/* The Gulf's big celebrations, for the special-day banner (src/ui/festive.js). Only days people celebrate:
   no religious days of mourning or quiet prayer (Ashura, Mawlid, Isra and Mi'raj, Laylat al-Qadr), and no
   Commemoration Day. Learners of every dialect see every day: it teaches a little about the whole Gulf.
   when   date:[month, day, days it lasts]  or  hijri:[Islamic month, day, days it lasts, days early]
          Islamic dates come from the Umm al-Qura calendar; the moon can move them a day, so they start early.
   bg fg acc  the banner's colours; the sadu stripe under the top bar is woven in them too
   edge   the art along the banner's left edge: serr (the white points of Qatar's and Bahrain's flags, with
          points: how many), kw ae om (their flags' hoist), plain, crescent, sadu (a woven band)
   cf     confetti colours; none for calm days
   kick, ar tr en (the greeting), word [Arabic, transliteration, meaning] with wl its label if not the usual,
   also (an extra line)
   When two fall on the same day, the first one here shows. */

const DAYS={
  /* first: in 2027 it falls on 22 February, Saudi Founding Day, and only one banner shows */
  gergean:{hijri:[9,15,1,1],bg:'#0f6f78',fg:'#ffffff',acc:'#ffd166',edge:'sadu',cf:['#ffd166','#ff7b54','#ffffff','#e84a8a','#7bd389'],
    kick:'Mid-Ramadan · Gergean night',ar:'قرقاعون',tr:'gargaʿoon',en:'Happy Gergean night!',
    wl:'In Kuwait',word:['قرقيعان','girgeeʿaan',''],also:'Sweets for the children, door to door'},
  'sa-founding':{date:[2,22,1],bg:'#5b3a1e',fg:'#f2e3c6',acc:'#e0aa45',edge:'sadu',cf:['#e0aa45','#f2e3c6','#8a5a2b'],
    kick:'22 February · Saudi Founding Day',ar:'يوم بدينا',tr:'yoom bideena',en:'The day we began',
    word:['تأسيس','taʾsees','founding'],also:'The first Saudi state, 1727'},
  kw:{date:[2,25,2],bg:'#007a3d',fg:'#ffffff',acc:'#ffd166',edge:'kw',cf:['#007a3d','#ffffff','#ce1126','#1d1512'],
    kick:'25–26 February · Kuwait National Day',ar:'كل عام والكويت بخير',tr:'kil ʿaam w-il-kuwait b-khair',en:'Happy National Day, Kuwait!',
    word:['علم','ʿalam','flag'],also:'26 February is Liberation Day'},
  'sa-national':{date:[9,23,1],bg:'#006c35',fg:'#ffffff',acc:'#ffd166',edge:'plain',cf:['#006c35','#ffffff','#0b8f4a'],
    kick:'23 September · Saudi National Day',ar:'كل عام والسعودية بخير',tr:'kil ʿaam w-is-saʿoodiyya b-khair',en:'Happy Saudi National Day!',
    word:['أخضر','akhḍar','green']},
  om:{date:[11,20,1],bg:'#c8102e',fg:'#ffffff',acc:'#ffd166',edge:'om',cf:['#c8102e','#ffffff','#008000'],
    kick:'20 November · Oman National Day',ar:'كل عام وعمان بخير',tr:'kil ʿaam w-ʿumaan b-khair',en:'Happy National Day, Oman!',
    word:['خنجر','khanjar','the dagger on Oman’s flag']},
  ae:{date:[12,2,2],bg:'#00732f',fg:'#ffffff',acc:'#ffd166',edge:'ae',cf:['#00732f','#ffffff','#ef3340','#1d1512'],
    kick:'2–3 December · UAE National Day',ar:'كل عام والإمارات بخير',tr:'kil ʿaam w-il-imaaraat b-khair',en:'Happy National Day, UAE!',
    word:['اتحاد','ittiḥaad','union'],also:'Seven emirates, one country since 1971'},
  bh:{date:[12,16,2],bg:'#ce1126',fg:'#ffffff',acc:'#ffd166',edge:'serr',points:5,cf:['#ce1126','#ffffff','#ffd166'],
    kick:'16–17 December · Bahrain National Day',ar:'كل عام والبحرين بخير',tr:'kil ʿaam w-il-baḥrain b-khair',en:'Happy National Day, Bahrain!',
    word:['أحمر وبيض','aḥmar w-bayḍ','red and white']},
  qa:{date:[12,18,1],bg:'#8a1538',fg:'#ffffff',acc:'#f4c86a',edge:'serr',points:9,cf:['#8a1538','#ffffff','#8a1538','#f4c86a'],
    kick:'18 December · Qatar National Day',ar:'كل عام وقطر بخير',tr:'kil ʿaam w-giṭar b-khair',en:'Happy National Day, Qatar!',
    word:['عنابي','ʿannaabi','maroon'],also:'It’s World Arabic Language Day too 🎉'},
  ramadan:{hijri:[9,1,3,1],bg:'#14213d',fg:'#f6e7c1',acc:'#f4c86a',edge:'crescent',cf:null,
    kick:'Ramadan',ar:'رمضان كريم',tr:'ramaḍaan kareem',en:'Ramadan Kareem!',
    word:['الله أكرم','allaah akram','“God is more generous”'],also:'فطور (fṭoor): the meal that breaks the fast'},
  'eid-fitr':{hijri:[10,1,3,1],bg:'#0b5f67',fg:'#ffffff',acc:'#f4c86a',edge:'sadu',cf:['#f4c86a','#ffffff','#0f9d8a','#e84a5f'],
    kick:'Eid al-Fitr',ar:'عيدكم مبارك',tr:'ʿeedkum mbaarak',en:'Eid Mubarak!',
    word:['عساكم من عواده','ʿasaakum min ʿwaadah','“may you see it again”'],also:'عيدية (ʿeediyya): Eid money for children'},
  'eid-adha':{hijri:[12,10,4,1],bg:'#3d2b6b',fg:'#ffffff',acc:'#f4c86a',edge:'sadu',cf:['#f4c86a','#ffffff','#a58be0','#e84a5f'],
    kick:'Eid al-Adha',ar:'عيدكم مبارك',tr:'ʿeedkum mbaarak',en:'Eid Mubarak!',
    word:['عساكم من عواده','ʿasaakum min ʿwaadah','“may you see it again”'],also:'The day after Arafah, during the Hajj'},
};

export {DAYS};
