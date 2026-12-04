/* The 28 letters: name, sound, hint and an example word, plus their four written shapes. */

const LET=`ا;alif;aa;a long “a”, as in father;أسد;asad;lion
ب;baa;b;“b” as in bed;باب;baab;door
ت;taa;t;a light “t”, as in tea;تمر;tamr;dates
ث;thaa;th;“th” as in think;ثوب;thoob;thobe, the long robe
ج;jeem;j;“j” as in jam, though parts of the Gulf say “y”;جمل;jamal (yamal);camel
ح;ḥaa;ḥ;a breathy “h” pushed from the throat;حليب;ḥaleeb;milk
خ;khaa;kh;a rough “kh”, as in Scottish loch;خبز;khubz;bread
د;daal;d;“d” as in door;دلة;dalla;coffee pot
ذ;dhaal;dh;“th” as in this;ذهب;dhahab;gold
ر;raa;r;a rolled “r”;رمل;raml;sand
ز;zaay;z;“z” as in zoo;زين;zain;good
س;seen;s;“s” as in sun;سمك;samak (samach);fish
ش;sheen;sh;“sh” as in shoe;شمس;shams;sun
ص;ṣaad;ṣ;a heavy “s”, mouth rounded;صقر;ṣagr;falcon
ض;ḍaad;ḍ;a heavy “d”, which Gulf speakers often say as a heavy “dh”;ضيف;ḍhaif;guest
ط;ṭaa;ṭ;a heavy “t”, tongue pressed flat;طيارة;ṭayyaara;aeroplane
ظ;ẓaa;ẓ;a heavy “th” as in this;ظهر;ẓuhur;noon
ع;ʿain;ʿ;a squeeze deep in the throat, no English match;عين;ʿain;eye
غ;ghain;gh;a gargled “g”, like the French “r”;غزال;ghazaal;gazelle
ف;faa;f;“f” as in fan;فنجان;finjaan;coffee cup
ق;qaaf;q / g;a deep “q”, in the Gulf usually a hard “g”;قهوة;gahwa;coffee
ك;kaaf;k;“k” as in kite, sometimes “ch” in the Gulf;كتاب;kitaab;book
ل;laam;l;“l” as in lemon;ليل;lail;night
م;meem;m;“m” as in moon;ماي;maay;water
ن;noon;n;“n” as in noon;نخلة;nakhla;palm tree
ه;haa;h;a soft “h”, as in hat;هلا;hala;hi
و;waaw;w / oo;“w”, or a long “oo”;ورد;ward;roses
ي;yaa;y / ee;“y”, or a long “ee”;يد;yad;hand`.split('\n').map(r=>{const[ar,nm,tr,hint,w,wt,we]=r.split(';');return{ar,nm,tr,hint,w,wt,we}});
const LBY=Object.fromEntries(LET.map(l=>[l.ar,l]));
/* how to show a letter's sound: “b” in quotes. ʿ (ain) alone has no Latin letter and is too small to see
   inside quotes, so it is shown by the letter's own name: “ʿain” */
const hasLatin=l=>/[a-z]/i.test(l.tr);
const sndLabel=l=>`“${hasLatin(l)?l.tr:l.nm}”`;
const NJ='اأدذرزو';
const forms=c=>{const nj=NJ.includes(c);return[['Alone',c],['Start',nj?c:c+'ـ'],['Middle','ـ'+c+(nj?'':'ـ')],['End','ـ'+c]]};

export {LBY,LET,NJ,forms,hasLatin,sndLabel};
