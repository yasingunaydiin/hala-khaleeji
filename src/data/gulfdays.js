/* Special days in the Gulf, for the "Coming up" list in the admin tab (src/ui/gulfdays.js): a reminder of
   when a post or reel would fit. Only the admin sees it. Countries are dialect keys (src/data/dialects.js);
   'all' is the whole Gulf. The idea is a short note for the post, often a greeting to teach.
   Three kinds:
   YEARLY  the same date every year: [month, day, days it lasts, name, countries, idea]
   HIJRI   the same Islamic date every year: [Islamic month, day, name, countries, idea]. Worked out with the
           Umm al-Qura calendar; where the date is set by sighting the moon, it can move by a day.
   EVENTS  one-off dates, like the Grand Prix: [first day, last day, name, countries, idea].
           Add next year's when they are announced (the F1 calendar comes out around September). */

const YEARLY = [
  [2, 22, 1, 'Saudi Founding Day', ['sa'], 'يوم التأسيس, the founding of the first Saudi state in 1727'],
  [2, 25, 1, 'Kuwait National Day', ['kw'], 'عيد وطني سعيد: happy national day'],
  [2, 26, 1, 'Kuwait Liberation Day', ['kw'], 'The day after National Day: both are celebrated together'],
  [3, 21, 1, 'Mother’s Day in the Arab world', ['all'], 'Teach يمه (yumma), mum, and كل عام وانتِ بخير'],
  [9, 23, 1, 'Saudi National Day', ['sa'], 'اليوم الوطني: green everywhere'],
  [11, 20, 1, 'Oman National Day', ['om'], 'عيد وطني سعيد: 20 November since 2024'],
  [11, 30, 1, 'UAE Commemoration Day', ['ae'], 'A day of remembrance: not for a light-hearted post'],
  [12, 2, 2, 'UAE National Day (Eid Al Etihad)', ['ae'], 'عيد الاتحاد: happy national day'],
  [12, 16, 2, 'Bahrain National Day', ['bh'], 'عيد وطني سعيد: red and white everywhere'],
  [12, 18, 1, 'Qatar National Day', ['qa'], 'اليوم الوطني: maroon and white'],
  [12, 18, 1, 'World Arabic Language Day', ['all'], 'UNESCO’s day for Arabic: a perfect day to post about learning it'],
];

const HIJRI = [
  [1, 1, 'Islamic New Year', ['all'], 'كل عام وانتم بخير: happy new year'],
  [1, 10, 'Ashura', ['bh'], 'A public holiday in Bahrain and a day of mourning for many: not for a light-hearted post'],
  [3, 12, 'The Prophet’s Birthday (Mawlid)', ['all'], 'A quiet religious day: a respectful post, or none'],
  [7, 27, 'Isra and Mi’raj', ['all'], 'A quiet religious day: a respectful post, or none'],
  [8, 15, 'Haq Al Laila', ['ae'], 'The Emirati children’s night of sweets, like Gergean'],
  [9, 1, 'Ramadan begins', ['all'], 'رمضان كريم (ramadhaan kareem), answered with الله أكرم'],
  [9, 15, 'Gergean night', ['bh', 'kw', 'qa'], 'قرقاعون: children go door to door for sweets (the Gergean post)'],
  [9, 27, 'Laylat al-Qadr (most likely night)', ['all'], 'A quiet religious night: a respectful post, or none'],
  [10, 1, 'Eid al-Fitr', ['all'], 'عيدكم مبارك and the Gulf reply عساكم من عواده'],
  [12, 9, 'Day of Arafah', ['all'], 'The day before Eid al-Adha'],
  [12, 10, 'Eid al-Adha', ['all'], 'عيد أضحى مبارك: Eid holidays, family and food'],
];

const EVENTS = [
  ['2027-02-24', '2027-02-27', 'F1 pre-season testing', ['bh'], 'Teams test at Sakhir: a warm-up for the Grand Prix'],
  ['2027-03-12', '2027-03-14', 'Bahrain Grand Prix', ['bh'], 'The season opener at Sakhir, with a Sprint: words for the race'],
  ['2027-03-19', '2027-03-21', 'Saudi Arabian Grand Prix', ['sa'], 'Jeddah, one week after Bahrain'],
  ['2027-12-03', '2027-12-05', 'Qatar Grand Prix', ['qa'], 'Lusail, with a Sprint'],
  ['2027-12-10', '2027-12-12', 'Abu Dhabi Grand Prix', ['ae'], 'The season finale at Yas Marina'],
];

export {EVENTS, HIJRI, YEARLY};
