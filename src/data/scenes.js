/* The landmark scenery for each dialect: six landmarks per country, the first being the one in art.js.
   The Learn page shows the chosen dialect's landmarks behind its units, and the profile collects them.
   Drawn like art.js: 200×110, ground at y=110, the main landmark around x=140,
   white shapes, #000 for shade, currentColor for openings (the scene's background shows through). */
import {LM} from './art.js';
import {LEVELS} from './levels.js';
import {UNITS} from './units.js';
import {S} from '../core/store.js';

const SEA='<path d="M0 107q10-4 20 0t20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0" stroke="#fff" stroke-width="2" fill="none" opacity=".35"/>';
const GND='<rect x="0" y="106" width="200" height="4" fill="#fff" opacity=".3"/>';
const DUNE='<path d="M0 110Q40 96 80 104T160 102T200 106V110Z" fill="#fff" opacity=".25"/>';
/* a palm: trunk from (x,110) to (x+lean,top), fronds there */
const palm=(x,top,lean,o)=>{const tx=x+lean;return`<g opacity="${o}"><path d="M${x} 110Q${x+lean*.2} ${(110+top)/2} ${tx} ${top}" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round"/><g fill="#fff">${[-165,-125,-55,-15,25,155].map(a=>`<ellipse cx="${tx+10}" cy="${top}" rx="10" ry="2.6" transform="rotate(${a} ${tx} ${top})"/>`).join('')}</g></g>`};
/* a row of arches cut into a wall: n arches of width w from x, standing on y, h tall */
const arches=(x,n,w,y,h,gap)=>{let s='';for(let i=0;i<n;i++){const a=x+i*(w+gap);s+=`M${a} ${y}V${y-h+w/2}Q${a+w/2} ${y-h-w/4} ${a+w} ${y-h+w/2}V${y}Z`}return`<path d="${s}" fill="currentColor"/>`};
/* crenellations: n square teeth of width w from x on top of y */
const teeth=(x,n,w,y,gap)=>{let s='';for(let i=0;i<n;i++)s+=`<rect x="${x+i*(w+gap)}" y="${y-w}" width="${w}" height="${w}"/>`;return s};
/* Najdi triangle openings: n small triangles from x along y */
const tris=(x,n,y,gap)=>{let s='';for(let i=0;i<n;i++){const a=x+i*gap;s+=`M${a} ${y}L${a+2.5} ${y-4}L${a+5} ${y}Z`}return`<path d="${s}" fill="currentColor"/>`};
/* a minaret centred on x, from y to the ground, w wide */
const minaret=(x,y,w,o=1)=>`<g opacity="${o}"><rect x="${x-w/2}" y="${y}" width="${w}" height="${110-y}" fill="#fff"/><rect x="${x-w/2-1.5}" y="${y+12}" width="${w+3}" height="2.5" fill="#fff"/><rect x="${x-w/2-1.5}" y="${y+34}" width="${w+3}" height="2.5" fill="#fff"/><path d="M${x-w/2} ${y}Q${x} ${y-12} ${x+w/2} ${y}Z" fill="#fff"/><path d="M${x} ${y-9}V${y-15}" stroke="#fff" stroke-width="1"/></g>`;

const N={
 kw:[
  ['Kuwait Towers','Kuwait Towers',LM.kw],
  ['the Liberation Tower','Liberation Tower',`${GND}<g fill="#fff" opacity=".4"><rect x="56" y="86" width="12" height="24"/><rect x="70" y="76" width="16" height="34"/><rect x="88" y="92" width="12" height="18"/><rect x="170" y="84" width="14" height="26"/><rect x="186" y="94" width="12" height="16"/></g>
<path d="M124 110Q132 104 134 84L136 46H144L146 84Q148 104 156 110Z" fill="#fff"/><path d="M140 46H144L146 84Q148 104 156 110H140Z" fill="#000" opacity=".1"/>
<path d="M130 46Q130 34 134 28H146Q150 34 150 46Z" fill="#fff"/><rect x="130" y="36" width="20" height="3" fill="currentColor" opacity=".55"/><rect x="132" y="26" width="16" height="3" fill="#fff"/>
<path d="M138.5 26V6L140 0L141.5 6V26Z" fill="#fff"/><g fill="currentColor" opacity=".45"><rect x="138.6" y="52" width="2.8" height="26"/></g><path d="M134 110V102Q140 94 146 102V110Z" fill="currentColor"/>`],
  ['the Seif Palace clock tower','Seif Palace',`${SEA}<g fill="#fff" opacity=".8"><rect x="58" y="80" width="72" height="28"/>${teeth(58,9,4,80,4.5)}</g>${arches(64,5,8,108,18,5)}
<g fill="#fff"><rect x="128" y="42" width="30" height="66"/>${teeth(126,5,4,42,4.5)}<rect x="132" y="34" width="22" height="4"/></g><path d="M132 34Q143 6 154 34Z" fill="#fff"/><path d="M143 34V8Q148 20 154 34Z" fill="#000" opacity=".1"/><path d="M143 12V2" stroke="#fff" stroke-width="1.4"/><circle cx="143" cy="1.5" r="1.5" fill="#fff"/>
<rect x="143" y="42" width="15" height="66" fill="#000" opacity=".1"/><circle cx="143" cy="58" r="8" fill="currentColor"/><path d="M143 58V52M143 58L147 60" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/><path d="M137 108V90Q143 82 149 90V108Z" fill="currentColor"/>`],
  ['Al Hamra Tower','Al Hamra Tower',`${GND}<g fill="#fff" opacity=".4"><rect x="60" y="72" width="14" height="38"/><rect x="78" y="60" width="12" height="50"/><rect x="94" y="84" width="16" height="26"/><rect x="176" y="78" width="12" height="32"/></g>
<path d="M120 110V22Q122 8 136 4L162 0V110Z" fill="#fff"/><path d="M162 0Q144 40 148 110H162Z" fill="#000" opacity=".12"/><path d="M162 0Q148 34 150 110" stroke="currentColor" stroke-width="1.5" fill="none" opacity=".5"/>
<g fill="currentColor" opacity=".3"><rect x="126" y="24" width="2" height="84"/><rect x="133" y="14" width="2" height="94"/><rect x="140" y="10" width="2" height="98"/></g>`],
  ['a dhow on the Gulf','A dhow',`${SEA}<path d="M0 102q14-3 28 0t28 0" stroke="#fff" stroke-width="1.5" fill="none" opacity=".3"/>
<g opacity=".55"><path d="M40 96H76L70 102H46Z" fill="#fff"/><path d="M58 96V70" stroke="#fff" stroke-width="1.2"/><path d="M50 64L72 92H52Z" fill="#fff"/></g>
<path d="M92 82H190L178 102H110Q98 96 92 82Z" fill="#fff"/><path d="M92 82L86 74L96 80Z" fill="#fff"/><path d="M140 102H178L190 82H170Z" fill="#000" opacity=".1"/><rect x="106" y="86" width="76" height="2.5" fill="currentColor" opacity=".45"/>
<path d="M146 82V20" stroke="#fff" stroke-width="2.5"/><path d="M164 78V42" stroke="#fff" stroke-width="2"/><path d="M110 14L162 76H120Z" fill="#fff" opacity=".9"/><path d="M106 10L170 84" stroke="#fff" stroke-width="1.6"/><path d="M160 38L184 74H166Z" fill="#fff" opacity=".75"/>`],
  ['the Grand Mosque in Kuwait City','Grand Mosque',`${GND}<g fill="#fff" opacity=".45"><rect x="54" y="88" width="38" height="22"/><path d="M60 88Q73 70 86 88Z"/></g>
<rect x="100" y="74" width="82" height="34" fill="#fff"/>${teeth(100,10,3,74,5.2)}<path d="M114 74Q114 44 140 40Q166 44 166 74Z" fill="#fff"/><path d="M140 40Q166 44 166 74H140Z" fill="#000" opacity=".1"/><rect x="112" y="72" width="56" height="3" fill="#fff"/><path d="M140 40V30" stroke="#fff" stroke-width="1.4"/><circle cx="140" cy="29" r="1.6" fill="#fff"/>
${arches(108,3,7,108,16,6)}${arches(148,3,7,108,16,6)}<path d="M134 108V90Q140 82 146 90V108Z" fill="currentColor"/>${minaret(190,22,6)}`]],
 bh:[
  ['the Bahrain World Trade Center','World Trade Center',LM.bh],
  ['Bab Al Bahrain','Bab Al Bahrain',`${GND}${palm(40,70,-6,.6)}${palm(62,80,5,.45)}
<g fill="#fff"><rect x="90" y="64" width="34" height="44"/><rect x="156" y="64" width="34" height="44"/><rect x="118" y="46" width="44" height="62"/>${teeth(90,5,3,64,4.5)}${teeth(157,5,3,64,4.5)}</g><path d="M122 46H158L152 36H128Z" fill="#fff"/><rect x="136" y="30" width="8" height="6" fill="#fff"/>
<path d="M140 46H162V64H190V108H140Z" fill="#000" opacity=".08"/><path d="M128 108V78Q140 62 152 78V108Z" fill="currentColor"/>${arches(96,2,7,100,14,8)}${arches(162,2,7,100,14,8)}<g fill="currentColor" opacity=".7"><rect x="124" y="52" width="4" height="7"/><rect x="138" y="52" width="4" height="7"/><rect x="152" y="52" width="4" height="7"/></g>`],
  ['Qal’at al-Bahrain, the Bahrain Fort','Bahrain Fort',`${SEA}<path d="M30 110Q60 92 110 90H180Q196 96 200 110Z" fill="#fff" opacity=".3"/>${palm(30,74,4,.55)}
<g fill="#fff"><rect x="96" y="66" width="86" height="34"/><rect x="88" y="58" width="18" height="42" rx="3"/><rect x="172" y="58" width="18" height="42" rx="3"/><rect x="128" y="50" width="22" height="16"/>${teeth(96,10,3,66,5.3)}${teeth(88,3,3,58,4.5)}${teeth(172,3,3,58,4.5)}</g>
<path d="M139 50H150V66H172V58H190V100H139Z" fill="#000" opacity=".09"/><path d="M134 100V86Q139 80 144 86V100Z" fill="currentColor"/><g fill="currentColor" opacity=".6"><rect x="95" y="70" width="3" height="8"/><rect x="179" y="70" width="3" height="8"/><rect x="137" y="56" width="4" height="5"/></g>`],
  ['the Tree of Life in the desert','Tree of Life',`${DUNE}<path d="M0 110Q60 100 120 104T200 108V110Z" fill="#fff" opacity=".2"/>
<path d="M134 110Q138 92 132 78Q128 70 120 66M140 110Q144 90 150 80Q156 72 166 70M138 96Q140 80 140 66" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M128 110Q138 106 148 110Z" fill="#fff"/>
<g fill="#fff"><ellipse cx="140" cy="54" rx="44" ry="18"/><ellipse cx="112" cy="62" rx="22" ry="10"/><ellipse cx="168" cy="62" rx="24" ry="10"/><ellipse cx="142" cy="38" rx="28" ry="12"/></g><path d="M100 64Q140 80 188 62Q170 70 140 70Q114 70 100 64Z" fill="#000" opacity=".1"/><g fill="currentColor" opacity=".35"><circle cx="124" cy="48" r="2"/><circle cx="152" cy="40" r="2"/><circle cx="166" cy="56" r="2"/><circle cx="134" cy="60" r="1.6"/></g>`],
  ['the Al Fateh Grand Mosque','Al Fateh Mosque',`${GND}${palm(48,76,-4,.5)}
<rect x="102" y="76" width="78" height="32" fill="#fff"/><path d="M110 76Q110 36 141 32Q172 36 172 76Z" fill="#fff"/><path d="M141 32Q172 36 172 76H141Z" fill="#000" opacity=".1"/><rect x="108" y="74" width="66" height="3.5" fill="#fff"/><path d="M141 32V22" stroke="#fff" stroke-width="1.4"/><path d="M138 21Q141 16 144 21" stroke="#fff" stroke-width="1.2" fill="none"/>
${arches(108,4,7,108,16,5)}${arches(150,3,7,108,16,5)}${minaret(92,28,6)}${minaret(190,28,6)}`],
  ['the Bahrain Financial Harbour towers','Financial Harbour',`${SEA}<g fill="#fff" opacity=".4"><rect x="52" y="82" width="12" height="26"/><rect x="66" y="74" width="10" height="34"/><rect x="186" y="80" width="12" height="28"/></g>
<path d="M104 108V38Q110 10 132 2V108Z" fill="#fff"/><path d="M176 108V38Q170 10 148 2V108Z" fill="#fff"/><path d="M176 108V38Q170 10 148 2Q162 30 160 108Z" fill="#000" opacity=".1"/>
<g fill="currentColor" opacity=".3"><rect x="110" y="40" width="2" height="66"/><rect x="118" y="26" width="2" height="80"/><rect x="125" y="14" width="2" height="92"/><rect x="153" y="14" width="2" height="92"/><rect x="160" y="26" width="2" height="80"/><rect x="168" y="40" width="2" height="66"/></g><rect x="96" y="104" width="88" height="4" fill="#fff"/>`]],
 qa:[
  ['the Museum of Islamic Art in Doha','Museum of Islamic Art',LM.qa],
  ['the National Museum of Qatar','National Museum',`${DUNE}${GND}
<g fill="#fff"><ellipse cx="118" cy="96" rx="30" ry="6" transform="rotate(-8 118 96)"/><ellipse cx="160" cy="90" rx="32" ry="6.5" transform="rotate(10 160 90)"/><ellipse cx="136" cy="74" rx="34" ry="7" transform="rotate(-14 136 74)"/><ellipse cx="166" cy="60" rx="26" ry="5.5" transform="rotate(22 166 60)"/><ellipse cx="128" cy="50" rx="24" ry="5" transform="rotate(-28 128 50)"/><ellipse cx="148" cy="36" rx="20" ry="4.5" transform="rotate(12 148 36)"/></g>
<g fill="#000" opacity=".12"><ellipse cx="118" cy="98" rx="28" ry="2.5" transform="rotate(-8 118 98)"/><ellipse cx="160" cy="92" rx="30" ry="2.6" transform="rotate(10 160 92)"/><ellipse cx="136" cy="76.5" rx="32" ry="2.8" transform="rotate(-14 136 76)"/><ellipse cx="166" cy="62" rx="24" ry="2.2" transform="rotate(22 166 60)"/><ellipse cx="128" cy="52" rx="22" ry="2" transform="rotate(-28 128 50)"/></g>
<g fill="#fff"><rect x="114" y="98" width="4" height="10"/><rect x="156" y="94" width="4" height="14"/><rect x="134" y="78" width="3" height="20"/><rect x="164" y="62" width="3" height="26"/><rect x="128" y="52" width="3" height="20"/><rect x="146" y="38" width="3" height="20"/></g>`],
  ['the towers of West Bay','West Bay',`${SEA}<g fill="#fff" opacity=".45"><rect x="60" y="62" width="12" height="46"/><rect x="76" y="76" width="14" height="32"/><path d="M178 108V40L186 30L194 40V108Z"/></g>
<path d="M96 108Q104 76 100 50Q98 30 104 12H126Q132 30 130 50Q126 76 134 108Z" fill="#fff" opacity=".85"/><g stroke="currentColor" stroke-width="1" opacity=".35"><path d="M102 30H128M100 50H130M101 70H129M104 90H130"/></g>
<path d="M140 108V24Q140 8 156 4Q172 8 172 24V108Z" fill="#fff"/><path d="M156 4Q172 8 172 24V108H156Z" fill="#000" opacity=".1"/><path d="M156 4V-6" stroke="#fff" stroke-width="1.5"/>
<g fill="currentColor" opacity=".35"><path d="M146 30l4 6-4 6-4-6zM156 30l4 6-4 6-4-6zM166 30l4 6-4 6-4-6zM151 46l4 6-4 6-4-6zM161 46l4 6-4 6-4-6zM146 62l4 6-4 6-4-6zM156 62l4 6-4 6-4-6zM166 62l4 6-4 6-4-6zM151 78l4 6-4 6-4-6zM161 78l4 6-4 6-4-6z"/></g>`],
  ['Souq Waqif','Souq Waqif',`${GND}<g fill="#fff" opacity=".5"><rect x="46" y="80" width="40" height="30"/>${teeth(46,6,3,80,4.4)}</g>
<g fill="#fff"><rect x="94" y="62" width="62" height="46"/><rect x="152" y="40" width="22" height="68"/>${teeth(94,8,3,62,5)}${teeth(152,3,3,40,6.5)}<rect x="174" y="76" width="22" height="32"/></g>
<rect x="163" y="40" width="11" height="68" fill="#000" opacity=".1"/><g stroke="#fff" stroke-width="2"><path d="M90 70H160M90 88H160M148 50H178"/></g>${arches(102,3,9,108,20,8)}<path d="M158 108V92Q163 86 168 92V108Z" fill="currentColor"/><g fill="currentColor" opacity=".6"><rect x="160" y="56" width="5" height="9"/><rect x="180" y="84" width="5" height="8"/></g>
<g stroke="currentColor" stroke-width="1" opacity=".5"><path d="M128 66V74M136 66V74"/></g><g fill="#fff"><circle cx="128" cy="76" r="2.5"/><circle cx="136" cy="76" r="2.5"/></g>`],
  ['Al Zubarah Fort','Al Zubarah Fort',`${DUNE}
<g fill="#fff"><rect x="102" y="58" width="76" height="50"/><rect x="92" y="50" width="20" height="58" rx="9"/><rect x="168" y="50" width="20" height="58" rx="9"/><rect x="128" y="44" width="24" height="64"/>${teeth(102,10,3,58,4.5)}${teeth(128,4,3,44,4)}</g>
<path d="M92 52h20v-4h-20z" fill="#fff"/><path d="M168 52h20v-4h-20z" fill="#fff"/><path d="M140 44H152V58H168V50H188V108H140Z" fill="#000" opacity=".09"/>
<path d="M134 108V88Q140 80 146 88V108Z" fill="currentColor"/><g fill="currentColor" opacity=".6"><rect x="100" y="64" width="3" height="10"/><rect x="177" y="64" width="3" height="10"/><rect x="138" y="54" width="4" height="7"/><rect x="116" y="74" width="3" height="7"/><rect x="161" y="74" width="3" height="7"/></g>`],
  ['Lusail Stadium','Lusail Stadium',`${GND}${palm(44,72,-5,.55)}${palm(64,82,4,.4)}
<path d="M90 108Q86 64 140 56Q194 64 190 108Z" fill="#fff"/><ellipse cx="140" cy="60" rx="46" ry="6" fill="#fff"/><ellipse cx="140" cy="60" rx="34" ry="3" fill="currentColor" opacity=".55"/><path d="M140 56Q194 64 190 108H150Q164 80 140 56Z" fill="#000" opacity=".1"/>
<g stroke="currentColor" stroke-width="1.2" fill="none" opacity=".35"><path d="M96 80L108 98L120 76L132 98L144 74L156 98L168 76L180 98L186 82"/><path d="M92 100H188"/></g>`]],
 ae:[
  ['Burj Khalifa and Burj Al Arab','Burj Khalifa',LM.ae],
  ['the Sheikh Zayed Grand Mosque','Sheikh Zayed Mosque',`${GND}${SEA}
<rect x="94" y="76" width="92" height="30" fill="#fff"/><path d="M120 76Q120 44 140 40Q160 44 160 76Z" fill="#fff"/><path d="M140 40Q160 44 160 76H140Z" fill="#000" opacity=".1"/><path d="M140 40V30" stroke="#fff" stroke-width="1.4"/><circle cx="140" cy="28.5" r="1.6" fill="#fff"/>
<g fill="#fff"><path d="M100 76Q100 62 108 60Q116 62 116 76Z"/><path d="M164 76Q164 62 172 60Q180 62 180 76Z"/><path d="M78 86Q78 76 84 74Q90 76 90 86Z" opacity=".8"/><path d="M190 86Q190 76 196 74Q202 76 202 86Z" opacity=".8"/></g><rect x="76" y="86" width="16" height="20" fill="#fff" opacity=".8"/>
${arches(100,7,7,106,14,5.3)}${minaret(88,30,6)}${minaret(192,30,6)}`],
  ['the Museum of the Future','Museum of the Future',`${GND}<g fill="#fff" opacity=".4"><rect x="52" y="54" width="12" height="54"/><rect x="68" y="70" width="12" height="38"/><rect x="184" y="62" width="12" height="46"/></g><path d="M86 110Q140 94 194 110Z" fill="#fff" opacity=".5"/>
<path fill-rule="evenodd" d="M140 14C176 14 192 46 186 74C180 98 160 104 140 104C110 104 92 90 92 60C92 32 112 14 140 14ZM142 42C128 42 120 52 120 62C120 74 130 80 142 78C154 76 160 68 160 58C160 48 154 42 142 42Z" fill="#fff"/>
<path d="M140 14C176 14 192 46 186 74C180 98 160 104 140 104C162 96 176 70 160 58C160 48 156 30 140 14Z" fill="#000" opacity=".1"/>
<g stroke="currentColor" stroke-width="1.6" fill="none" opacity=".45" stroke-linecap="round"><path d="M110 30q4-4 8 0t8 0M100 52q3 4 6 0M104 72q5-5 10 0M118 92q4-3 8 0t6-2M166 28q4 4 8 0M174 50q3-4 6 0t4 2M170 80q-4 4-8 0"/></g>`],
  ['the Dubai Frame','Dubai Frame',`${GND}<g fill="#fff" opacity=".4"><rect x="48" y="78" width="14" height="30"/><rect x="64" y="64" width="10" height="44"/><rect x="76" y="86" width="14" height="22"/><path d="M186 108V30L190 20L194 30V108Z"/></g>
<path fill-rule="evenodd" d="M110 108V6H170V108H160V20H120V108Z" fill="#fff"/><path d="M160 20H170V108H160Z" fill="#000" opacity=".1"/><rect x="110" y="6" width="60" height="14" fill="#fff"/>
<g fill="currentColor" opacity=".35"><rect x="112" y="24" width="6" height="2"/><rect x="112" y="36" width="6" height="2"/><rect x="112" y="48" width="6" height="2"/><rect x="112" y="60" width="6" height="2"/><rect x="112" y="72" width="6" height="2"/><rect x="112" y="84" width="6" height="2"/><rect x="112" y="96" width="6" height="2"/><rect x="114" y="10" width="52" height="2"/></g>`],
  ['the Louvre Abu Dhabi','Louvre Abu Dhabi',`${SEA}${palm(46,74,-4,.5)}
<g fill="#fff" opacity=".85"><rect x="104" y="80" width="18" height="26"/><rect x="124" y="86" width="14" height="20"/><rect x="148" y="78" width="22" height="28"/><rect x="172" y="88" width="12" height="18"/></g><g fill="#fff"><rect x="106" y="60" width="3" height="46"/><rect x="176" y="60" width="3" height="46"/></g>
<path d="M88 64Q140 34 196 64Q140 56 88 64Z" fill="#fff"/><path d="M88 64Q140 56 196 64V67Q140 60 88 67Z" fill="#fff"/><g fill="currentColor" opacity=".45"><circle cx="112" cy="56" r="1.4"/><circle cx="122" cy="52" r="1.4"/><circle cx="132" cy="50" r="1.4"/><circle cx="142" cy="49" r="1.4"/><circle cx="152" cy="50" r="1.4"/><circle cx="162" cy="52" r="1.4"/><circle cx="172" cy="55" r="1.4"/><circle cx="127" cy="56" r="1.2"/><circle cx="137" cy="55" r="1.2"/><circle cx="147" cy="55" r="1.2"/><circle cx="157" cy="56" r="1.2"/></g>
<g stroke="#fff" stroke-width="1" opacity=".5"><path d="M110 74V68M140 74V68M170 74V68"/></g><g fill="#fff" opacity=".35"><path d="M110 74l3 4 3-4zM140 74l3 4 3-4zM160 74l3 4 3-4z"/></g>`],
  ['the wind towers of Al Fahidi','Al Fahidi',`${GND}<g fill="#fff" opacity=".5"><rect x="44" y="82" width="44" height="28"/><rect x="58" y="62" width="14" height="20"/>${teeth(44,7,3,82,3.8)}</g>${arches(62,1,6,80,14,0)}
<g fill="#fff"><rect x="96" y="70" width="94" height="38"/><rect x="108" y="30" width="20" height="40"/><rect x="156" y="44" width="18" height="26"/>${teeth(96,12,3,70,4.9)}</g>
<path d="M106 30H130V26H106Z" fill="#fff"/><path d="M154 44H176V40H154Z" fill="#fff"/><g fill="currentColor"><rect x="111" y="34" width="3" height="24"/><rect x="116.5" y="34" width="3" height="24"/><rect x="122" y="34" width="3" height="24"/><rect x="159" y="48" width="3" height="16"/><rect x="164" y="48" width="3" height="16"/><rect x="169" y="48" width="2.5" height="16"/></g>
<rect x="143" y="70" width="47" height="38" fill="#000" opacity=".08"/><path d="M138 108V90Q143 84 148 90V108Z" fill="currentColor"/><g fill="currentColor" opacity=".6"><rect x="108" y="82" width="5" height="8"/><rect x="170" y="82" width="5" height="8"/></g>`]],
 om:[
  ['an Omani fort below the Hajar mountains','Fort and Hajar mountains',LM.om],
  ['the Sultan Qaboos Grand Mosque','Sultan Qaboos Mosque',`<path d="M0 110L36 80L58 92L90 66L120 100V110Z" fill="#fff" opacity=".22"/>${GND}
<rect x="100" y="76" width="86" height="32" fill="#fff"/><path d="M118 76Q118 42 142 38Q166 42 166 76Z" fill="#fff"/><path d="M142 38Q166 42 166 76H142Z" fill="#000" opacity=".1"/><rect x="116" y="73" width="52" height="4" fill="#fff"/><path d="M142 38V28" stroke="#fff" stroke-width="1.4"/><circle cx="142" cy="26.5" r="1.6" fill="#fff"/>
${arches(106,3,7,108,15,5)}${arches(150,3,7,108,15,5)}<path d="M136 108V90Q142 82 148 90V108Z" fill="currentColor"/>${minaret(88,8,7)}${minaret(194,46,5,.8)}`],
  ['the incense burner monument in Muscat','Incense burner',`<path d="M0 110L28 76L56 90L84 60L100 70V110Z" fill="#fff" opacity=".22"/><path d="M80 110Q120 88 200 96V110Z" fill="#fff" opacity=".35"/>
<g fill="#fff"><path d="M116 92H164L160 70H120Z"/><path d="M122 70H158L152 50H128Z"/><path d="M130 50Q130 28 140 24Q150 28 150 50Z"/><rect x="138" y="14" width="4" height="10"/><path d="M134 14H146L140 8Z"/></g><path d="M140 24Q150 28 150 50H152L158 70H160L164 92H140Z" fill="#000" opacity=".1"/>
${tris(124,6,86,6)}${tris(129,4,66,6.5)}<path d="M136 44V36Q140 30 144 36V44Z" fill="currentColor" opacity=".6"/><rect x="114" y="92" width="52" height="4" fill="#fff"/>`],
  ['Al Alam Palace','Al Alam Palace',`<path d="M0 110L20 80L44 94L72 64L92 82V110Z" fill="#fff" opacity=".22"/>${GND}
<rect x="96" y="96" width="94" height="12" fill="#fff"/><g fill="#fff"><path d="M104 96V58H122L114 70V96Z"/><path d="M182 96V58H164L172 70V96Z"/><path d="M126 96L134 58H152L160 96Z"/><rect x="100" y="48" width="86" height="10"/><rect x="128" y="40" width="30" height="8"/></g>
<path d="M143 58H152L160 96H143Z" fill="#000" opacity=".1"/><g fill="currentColor" opacity=".5"><rect x="128" y="51" width="30" height="3"/><path d="M137 96L141 64H145L149 96Z"/></g><path d="M115 96V74M171 96V74" stroke="currentColor" stroke-width="2" opacity=".4"/>`],
  ['Nizwa Fort','Nizwa Fort',`${palm(36,70,-4,.55)}${palm(56,80,4,.45)}${palm(72,76,-2,.5)}<path d="M0 110L44 92L80 100V110Z" fill="#fff" opacity=".2"/>
<g fill="#fff"><rect x="84" y="78" width="40" height="30"/>${teeth(84,6,3,78,4.4)}<rect x="116" y="46" width="52" height="62" rx="4"/>${teeth(116,8,3.5,46,3.3)}<rect x="164" y="70" width="28" height="38"/>${teeth(164,4,3,70,5.3)}</g>
<path d="M142 46H168V108H142Z" fill="#000" opacity=".1"/><g fill="currentColor" opacity=".6"><rect x="126" y="56" width="3" height="8"/><rect x="141" y="56" width="3" height="8"/><rect x="156" y="56" width="3" height="8"/><rect x="133" y="76" width="3" height="6"/><rect x="149" y="76" width="3" height="6"/></g><path d="M98 108V94Q103 88 108 94V108Z" fill="currentColor"/><path d="M174 108V92Q178 86 182 92V108Z" fill="currentColor"/>`],
  ['the Royal Opera House Muscat','Royal Opera House',`<path d="M0 110L30 74L58 90L86 62L110 86V110Z" fill="#fff" opacity=".22"/>${GND}
<g fill="#fff"><rect x="92" y="74" width="100" height="34"/><rect x="128" y="44" width="28" height="30"/><rect x="124" y="40" width="36" height="4"/><path d="M132 40Q142 24 152 40Z"/><rect x="88" y="70" width="108" height="4"/></g><path d="M142 26V18" stroke="#fff" stroke-width="1.2"/>
<rect x="142" y="44" width="14" height="30" fill="#000" opacity=".1"/>${arches(98,8,7,108,18,5.3)}<g fill="currentColor" opacity=".6"><path d="M134 72V56Q138 50 142 56V72Z"/><path d="M144 72V56Q148 50 152 56V72Z" opacity=".7"/></g>`]],
 sa:[
  ['Kingdom Centre in Riyadh','Kingdom Centre',LM.sa],
  ['Masmak Fort','Masmak Fort',`${DUNE}${palm(40,72,-5,.55)}${palm(60,82,4,.4)}
<g fill="#fff"><path d="M110 108L112 64H168L170 108Z"/><path d="M90 108L94 40H112L114 108Z"/><path d="M166 108L168 40H186L190 108Z"/>${tris(92,4,40,4.5)}${tris(166,4,40,5)}</g>
<path d="M92 40l1-4h1l1 4h1l1-4h1l1 4h1l1-4h1l1 4h1l1-4h1l1 4h1l1-4h1l1 4z" fill="#fff"/><path d="M166 40l1-4h1l1 4h1l1-4h1l1 4h1l1-4h1l1 4h1l1-4h1l1 4h1l1-4h1l1 4z" fill="#fff"/>
<path d="M112 64l2-5 2 5 2-5 2 5 2-5 2 5 2-5 2 5 2-5 2 5 2-5 2 5 2-5 2 5 2-5 2 5 2-5 2 5 2-5 2 5 2-5 2 5 2-5 2 5 2-5 2 5 2-5 2 5z" fill="#fff"/>
<path d="M177 40H186L190 108H177Z" fill="#000" opacity=".1"/>${tris(118,8,72,6.5)}${tris(98,2,56,6)}${tris(172,2,56,6)}<rect x="132" y="84" width="16" height="24" fill="currentColor"/><g stroke="#fff" stroke-width="1" opacity=".6"><path d="M136 86V108M140 86V108M144 86V108"/></g>`],
  ['Al Faisaliah Tower','Al Faisaliah Tower',`${GND}<g fill="#fff" opacity=".4"><rect x="52" y="76" width="14" height="34"/><rect x="70" y="86" width="16" height="24"/><rect x="186" y="84" width="12" height="26"/></g>
<path fill-rule="evenodd" d="M112 108L136 10H144L168 108H154L140 30L126 108Z" fill="#fff"/><path d="M140 30L154 108H168L144 10H140Z" fill="#000" opacity=".1"/>
<g stroke="#fff" stroke-width="1.4"><path d="M122 70H158M118 88H162M127 52H153"/></g><circle cx="140" cy="38" r="9" fill="#fff"/><circle cx="140" cy="38" r="9" fill="none" stroke="currentColor" stroke-width="1" opacity=".35"/><path d="M131 38H149" stroke="currentColor" stroke-width="1" opacity=".35"/>
<path d="M139 10V0H141V10Z" fill="#fff"/><rect x="104" y="104" width="72" height="4" fill="#fff"/>`],
  ['At-Turaif in Diriyah','Diriyah',`${palm(30,70,-4,.55)}${palm(48,78,3,.45)}${palm(186,74,4,.5)}<path d="M0 110Q60 100 120 104T200 108V110Z" fill="#fff" opacity=".22"/>
<g fill="#fff"><rect x="68" y="78" width="30" height="30"/><rect x="96" y="60" width="40" height="48"/><rect x="134" y="36" width="24" height="72"/><rect x="156" y="70" width="28" height="38"/></g>
<path d="M68 78l2-4 2 4 2-4 2 4 2-4 2 4 2-4 2 4 2-4 2 4 2-4 2 4 2-4 2 4zM96 60l2-4 2 4 2-4 2 4 2-4 2 4 2-4 2 4 2-4 2 4 2-4 2 4 2-4 2 4 2-4 2 4 2-4 2 4 2-4 2 4zM134 36l2-5 2 5 2-5 2 5 2-5 2 5 2-5 2 5 2-5 2 5 2-5 2 5zM156 70l2-4 2 4 2-4 2 4 2-4 2 4 2-4 2 4 2-4 2 4 2-4 2 4 2-4 2 4z" fill="#fff"/>
<path d="M146 36H158V108H146Z" fill="#000" opacity=".1"/>${tris(102,5,70,6)}${tris(138,3,46,6)}${tris(138,3,62,6)}${tris(160,3,80,7)}${tris(72,3,88,7)}<path d="M110 108V94Q116 88 122 94V108Z" fill="currentColor"/><g fill="currentColor" opacity=".6"><rect x="142" y="78" width="3" height="10"/><rect x="149" y="78" width="3" height="10"/></g>`],
  ['the Edge of the World near Riyadh','Edge of the World',`<path d="M0 110Q50 104 100 106T200 108V110Z" fill="#fff" opacity=".3"/>
<path d="M80 110L92 96L100 98L110 70L122 66L128 40L140 30L150 32L158 10L200 8V110Z" fill="#fff"/><path d="M200 8L158 10L150 32L140 30L128 40L122 66L110 70L100 98L92 96L80 110H120L130 88L142 60L156 44L170 22L200 20Z" fill="#000" opacity=".07"/>
<g stroke="currentColor" stroke-width="1.2" opacity=".3" fill="none"><path d="M158 18H200M150 38H200M128 50H200M122 72H200M104 88H200"/></g>
<path d="M60 110L72 100L84 104L90 110Z" fill="#fff" opacity=".5"/><g fill="#fff"><circle cx="164" cy="4.5" r="1.4"/><rect x="163.2" y="6" width="1.6" height="3"/></g>`],
  ['the Hegra tombs at AlUla','Hegra',`${DUNE}
<path d="M88 110Q90 60 104 30Q120 8 142 10Q168 8 182 34Q194 64 196 110Z" fill="#fff"/><path d="M142 10Q168 8 182 34Q194 64 196 110H170Q176 60 142 10Z" fill="#000" opacity=".1"/>
<g fill="currentColor" opacity=".55"><path d="M118 44h4v-4h4v-4h4v-4h16v4h4v4h4v4h4v4H118Z" opacity=".5"/><rect x="118" y="50" width="40" height="3"/><rect x="120" y="56" width="4" height="50"/><rect x="152" y="56" width="4" height="50"/></g>
<path d="M130 106V80H146V106Z" fill="currentColor"/><path d="M128 80L138 70L148 80Z" fill="currentColor" opacity=".6"/><g fill="#fff" opacity=".4"><path d="M24 110Q30 90 44 86Q56 90 60 110Z"/></g>`]]};

/* SCN[dialect] = six landmarks, each {n: its name in a sentence, t: its short title, s: the drawing} */
const SCN=Object.fromEntries(Object.entries(N).map(([k,v])=>[k,v.map(([n,t,s])=>({n,t,s}))]));
/* the landmark behind a unit, in the dialect being learned: units with scenery take the six in turn,
   each level starting one further along so the levels don't all open on the same one */
function lmOf(u,d=S.dial){
  const set=SCN[d]||SCN.kw,lu=UNITS.filter(x=>x.lv===u.lv&&x.sc),li=LEVELS.findIndex(l=>l.id===u.lv);
  return set[(lu.indexOf(u)+Math.max(li,0))%set.length];
}
export {SCN,lmOf};
