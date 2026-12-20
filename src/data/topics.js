/* The Topics tab (src/ui/topics.js): the topic pages (/gulf-arabic-food/ and so on, made by tools/topics.js), grouped,
   so signed-in learners can open them to read and listen. Each one is [the page's address, the course unit it is made from].
   The build checks that every page here exists (tools/topics.js). */
const TOPICS=[
  {g:'Start here',ts:[['arabic-alphabet','0'],['gulf-arabic-numbers','4'],['gulf-arabic-greetings','2'],['gulf-arabic-words','3'],['gulf-arabic-phrases','5']]},
  {g:'Out and about',ts:[['gulf-arabic-food','A1.2'],['gulf-arabic-shopping','A1.3'],['gulf-arabic-directions','A1.4'],['gulf-arabic-weather','A1.5']]},
  {g:'With people',ts:[['gulf-arabic-expressions','A1.0'],['majlis-and-gahwa','A1.1'],['gulf-arabic-small-talk','A1.6'],['congratulations-and-condolences-in-arabic','B1.5'],['gulf-arabic-for-work','B1.4']]},
  {g:'Gulf culture',ts:[['gulf-arabic-words-by-country','6'],['ramadan-eid-greetings','A2.0'],['arabizi','A2.1']]},
];

export {TOPICS};
