/* Short vowels (fatha, damma, kasra) and the syllables and words used to practise them. */

const HAR=[
  {k:'fatha',nm:'fatha',mk:'َ',ar:'بَ',tr:'a',where:'a small slanted dash above the letter',say:'a short “a”, as in “cat”'},
  {k:'damma',nm:'damma',mk:'ُ',ar:'بُ',tr:'u',where:'a small curl, like a tiny و, above the letter',say:'a short “u”, as in “put”'},
  {k:'kasra',nm:'kasra',mk:'ِ',ar:'بِ',tr:'i',where:'a small slanted dash below the letter',say:'a short “i”, as in “sit”'}];
const HBY=Object.fromEntries(HAR.map(v=>[v.k,v]));
const HC=[['ب','b'],['ت','t'],['د','d'],['ر','r'],['س','s'],['ك','k'],['م','m'],['ن','n'],['ل','l'],['ف','f']];
const HW=[['وَلَد','walad','boy'],['بِنْت','bint','girl'],['كُتُب','kutub','books'],['سَمَك','samak','fish'],['جَمَل','jamal','camel'],['عِنَب','inab','grapes'],['مِلْح','milh','salt'],['رُطَب','rutab','fresh dates']];
const HEX={fatha:[['بَ','ba'],['سَ','sa'],['وَلَد','walad','boy']],damma:[['بُ','bu'],['سُ','su'],['كُتُب','kutub','books']],kasra:[['بِ','bi'],['سِ','si'],['بِنْت','bint','girl']]};

export {HAR,HBY,HC,HEX,HW};
