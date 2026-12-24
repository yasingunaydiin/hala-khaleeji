/* The Gulf cats: one per country, Hala's mascots. Each learner's cat is their dialect's for now (ui/cat.js, myCat),
   so a cat of their own choosing can be added later in one place.
   The look is the learner-facing pixel cat the site's owner drew (catDrawing.js), pixel for pixel, sitting on a pixel sadu rug.
   Kuwait's cat is their orange cat and Bahrain's their calico as drawn; the others are the calico with its orange patch recoloured.
   Poses only change the face: sit (as drawn), happy (sparkles), oops (open eyes, a sweat drop), sleep (closed eyes),
   pet (happy, while being petted), calm (eyes closed, content, awake); lie, nap and purr are the same cat sitting on its rug, awake, asleep and petted.
   Options: rug, one of RUGS or 'none' (each country has its own, RUG_OF); crop 'peek', only its head and front paws, to peek over the edge of a rug; crop 'head', only its head.
   ui/pet.js swaps a cat to pet or purr while it is petted. The preview page cats.html (dev server only) shows every place a cat appears. */
import {CALICO,ORANGE} from './catDrawing.js';

const CATS={
 kw:{nm:'Gattu',ar:'قطو',about:'a ginger street cat from Kuwait City',fur:'#f28c28',sh:'#d96f12',bel:'#ffe2bf',mark:'#c45f0c',col:'#007a3d',tag:'#ffc93c',kind:'tabby'},
 bh:{nm:'Lulu',ar:'لولو',about:'a white cat who wears a pearl from Bahrain',fur:'#fbf5ec',sh:'#e6dbcc',bel:'#ffffff',mark:'#a99d93',col:'#ce1126',tag:'#ffffff',kind:'patch'},
 qa:{nm:'Dana',ar:'دانة',about:'a grey tabby from Doha',fur:'#a3a7b0',sh:'#878b95',bel:'#e4e6ea',mark:'#6c7079',col:'#8a1538',tag:'#ffc93c',kind:'tabby'},
 ae:{nm:'Saqr',ar:'صقر',about:'a tuxedo cat from the Dubai Creek',fur:'#3d3734',sh:'#2a2523',bel:'#fbf5ec',mark:'#fbf5ec',col:'#00843d',tag:'#ffc93c',kind:'tux'},
 om:{nm:'Luban',ar:'لبان',about:'a cream cat named after Omani frankincense',fur:'#f3d9a8',sh:'#e0bf86',bel:'#fff3dc',mark:'#d4a865',col:'#db161b',tag:'#ffc93c',kind:'tabby'},
 sa:{nm:'Ramla',ar:'رملة',about:'a spotted Arabian Mau from Najd',fur:'#dcaa5e',sh:'#c38f42',bel:'#fbe7c4',mark:'#94642a',col:'#006c35',tag:'#ffc93c',kind:'spots'},
};
const CAT_IDS=Object.keys(CATS);

/* the face for a pose: lying cats look as they would sitting; a petted cat is happy */
const faceOf=p=>p==='nap'||p==='calm'?'sleep':p==='lie'?'sit':p==='pet'||p==='purr'?'happy':p;
const PATCH={qa:{O:'#a3a7b0',P:'#878b95',Q:'#6c7079'},ae:{O:'#4a3f3d',P:'#3a302e',Q:'#2b2321'},om:{O:'#efd3a0',P:'#d6b47c',Q:'#b38f5a'},sa:{O:'#d9a85e',P:'#b8873f',Q:'#8f6430'}};
/* the face, in art pixels [x,y] */
const EYE_L=[[20,22],[21,22],[20,23],[21,23],[22,23],[21,24],[22,24],[22,25]],EYE_R=[[32,26],[33,26],[34,26],[31,27],[32,27],[33,27],[34,27]];
const MOUTH=[[24,26],[26,26],[24,27],[25,27],[26,27],[28,27],[26,28],[27,28]];
const cross=(x,y)=>[[x,y-1],[x-1,y],[x,y],[x+1,y],[x,y+1]];
/* rug colourings: k border, w light band, r field, m field shade, y flecks */
const RUGS=[
 ['red','Madder red',{k:'#1d1512',w:'#f6efe3',r:'#b3261e',m:'#8e1d17',y:'#e9a21b'}],
 ['indigo','Indigo',{k:'#1d1512',w:'#f6efe3',r:'#2f4d7a',m:'#22395c',y:'#e9a21b'}],
 ['green','Palm green',{k:'#1d1512',w:'#f6efe3',r:'#3f6b4a',m:'#2e5137',y:'#e9a21b'}],
 ['gold','Saffron',{k:'#1d1512',w:'#f6efe3',r:'#d9961c',m:'#b37712',y:'#b3261e'}],
 ['black','Tent black',{k:'#b3261e',w:'#f6efe3',r:'#2a2220',m:'#1b1513',y:'#e9a21b'}],
 ['maroon','Maroon',{k:'#1d1512',w:'#f6efe3',r:'#7a1f33',m:'#5c1626',y:'#e9a21b'}],
 ['rose','Rose',{k:'#1d1512',w:'#f6efe3',r:'#c2577a',m:'#9c4060',y:'#f6efe3'}],
 ['sand','Undyed wool',{k:'#5a3b26',w:'#f6efe3',r:'#c79a63',m:'#a87d4a',y:'#7a4e2c'}],
];
/* two front paws hooked over an edge, below the chin, for crop 'peek' */
const PAWS=[19,31].map(x=>`<rect x="${x+1}" y="30" width="7" height="1" fill="#211d1c"/><rect x="${x}" y="31" width="9" height="4" fill="#211d1c"/><rect x="${x+1}" y="31" width="7" height="2" fill="#ebcfce"/><rect x="${x+1}" y="33" width="7" height="1" fill="#c4afae"/><rect x="${x+3}" y="32" width="1" height="2" fill="#211d1c"/><rect x="${x+5}" y="32" width="1" height="2" fill="#211d1c"/>`).join('');

/* each country's rug: Kuwait the Gulf's blue, Bahrain and Qatar their flags' red and maroon, the Emirates the black of its flag,
   Oman undyed wool for frankincense (Luban), Saudi its flag's green */
const RUG_OF={kw:'indigo',bh:'red',qa:'maroon',ae:'black',om:'sand',sa:'green'};

/* the tail: right of the head's outline in each row from 14 to 30 (the outline's x per row); it swings around its base */
const TAIL_EDGE={14:43,15:43,16:44,17:45,18:45,19:45,20:45,21:45,22:45,23:45,24:45,25:45,26:45,27:44,28:44,29:43,30:42};
const inTail=(x,y)=>TAIL_EDGE[y]!==undefined&&x>TAIL_EDGE[y];
const CLOSED=[[18,23],[19,24],[20,24],[21,24],[22,23],[30,26],[31,27],[32,27],[33,27],[34,26]];
/* licking: the left front leg (x18-25, rows 41-51) is lifted to the mouth; its place is filled with chest fur, and the arm
   and paw are drawn rising in front of the chest, eyes shut, the tongue (TONGUE) flicking against the paw */
const ARM={30:[23,28],31:[22,28],32:[22,28],33:[22,27],34:[21,26],35:[20,26],36:[20,25],37:[20,25],38:[20,25],39:[20,25],40:[20,25]};
const TONGUE=[[26,29],[27,29]];
/* an open mouth, for meowing: outlined, pink inside */
const OPEN_E=[[25,26],[26,26],[27,26],[24,27],[28,27],[24,28],[28,28],[25,29],[26,29],[27,29]],OPEN_N=[[25,27],[26,27],[27,27],[25,28],[26,28],[27,28]];

/* one cat as an SVG. label: what a screen reader says; leave it out where the cat only decorates.
   tail: the tail in its own group (.cat-tail), to swing; blink: closed eyes in their own group (.cat-blink), and meow: an open
   mouth in its own (.cat-meow), lick: the paw raised to the mouth (.cat-lick, its tongue .cat-tongue), each to show for a moment */
function catSvg(id,pose='sit',{cls='',label,rug,crop,tail,blink,meow,lick}={}){
  const rk=crop?'none':rug||RUG_OF[id]||'red',bare=rk==='none';   /* rug 'none': the cat alone, without its rug */
  const src=id==='kw'||!CATS[id]?ORANGE:CALICO,x=faceOf(pose);
  const g=src.rows.map(r=>r.split(''));
  const col=Object.assign({},src.colours,PATCH[id]||{},{W:'#ffffff',Y:'#e9a21b',L:'#7cc8f2',N:'#e8768a'},(RUGS.find(x=>x[0]===rk)||RUGS[0])[2]);
  /* rub out pixels, filling each with the fur around it */
  const rub=pts=>{const was=src.rows;pts.forEach(([px,py])=>{const n={};for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const ch=(was[py+dy]||'')[px+dx];if(ch&&!'EK.'.includes(ch))n[ch]=(n[ch]||0)+1}
    g[py][px]=Object.keys(n).sort((a,b)=>n[b]-n[a])[0]||g[py][px]})};
  const put=(pts,ch)=>pts.forEach(([px,py])=>{if(g[py]&&g[py][px]!==undefined)g[py][px]=ch});
  if(x==='happy')put([...cross(10,8),...cross(51,5),...cross(55,12)],'Y');
  if(x==='oops'){rub([...EYE_L,...EYE_R,...MOUTH]);
    put([[20,22],[21,22],[20,23],[21,23],[20,24],[21,24],[32,25],[33,25],[32,26],[33,26],[32,27],[33,27],[25,28],[26,28],[27,28]],'E');put([[20,22],[32,25]],'W');
    put([[46,6],[46,7],[45,8],[46,8],[47,8],[45,9],[46,9],[47,9],[46,10]],'L')}
  if(x==='sleep'){rub([...EYE_L,...EYE_R]);put([[18,23],[19,24],[20,24],[21,24],[22,23],[30,26],[31,27],[32,27],[33,27],[34,26]],'E')}
  /* paint a grid as merged runs of one colour; keep(x,y) picks which pixels */
  const paint=(grid,keep)=>{let r='';grid.forEach((row,y)=>{let x0=0;while(x0<row.length){const k=keep(x0,y),ch=k?row[x0]:'.';let x1=x0+1;
    while(x1<row.length&&(keep(x1,y)?row[x1]:'.')===ch)x1++;
    if(ch!=='.'&&!(bare&&'kwrmy'.includes(ch)))r+=`<rect x="${x0}" y="${y}" width="${x1-x0}" height="1" fill="${col[ch]}"/>`;x0=x1}});return r};
  let r=paint(g,tail?(x,y)=>!inTail(x,y):()=>true);
  if(tail)r+=`<g class="cat-tail" style="transform-origin:45.5px 31px">${paint(g,inTail)}</g>`;
  if(blink&&x!=='sleep'){const b=src.rows.map(row=>row.split(''));const was=src.rows;
    [...EYE_L,...EYE_R].forEach(([px,py])=>{const n={};for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const ch=(was[py+dy]||'')[px+dx];if(ch&&!'EK.'.includes(ch))n[ch]=(n[ch]||0)+1}b[py][px]=Object.keys(n).sort((p,q)=>n[q]-n[p])[0]||b[py][px]});
    CLOSED.forEach(([px,py])=>{b[py][px]='E'});
    const lid=new Set([...EYE_L,...EYE_R,...CLOSED].map(([px,py])=>py*100+px));
    r+=`<g class="cat-blink">${paint(b,(px,py)=>lid.has(py*100+px))}</g>`}
  if(meow){const b=src.rows.map(row=>row.split(''));const was=src.rows;
    MOUTH.forEach(([px,py])=>{const n={};for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const ch=(was[py+dy]||'')[px+dx];if(ch&&!'EK.'.includes(ch))n[ch]=(n[ch]||0)+1}b[py][px]=Object.keys(n).sort((p,q)=>n[q]-n[p])[0]||b[py][px]});
    OPEN_E.forEach(([px,py])=>{b[py][px]='E'});OPEN_N.forEach(([px,py])=>{b[py][px]='N'});
    const m=new Set([...MOUTH,...OPEN_E,...OPEN_N].map(([px,py])=>py*100+px));
    r+=`<g class="cat-meow">${paint(b,(px,py)=>m.has(py*100+px))}</g>`}
  if(lick){const b=src.rows.map(row=>row.split(''));const was=src.rows,ch=new Set(),set=(px,py,c)=>{b[py][px]=c;ch.add(py*100+px)};
    /* the leg's place: chest fur, the haunch's shade at its edge */
    for(let py=41;py<=51;py++)for(let px=18;px<=25;px++)set(px,py,px===18||py===51?'C':'B');
    /* eyes shut */
    [...EYE_L,...EYE_R].forEach(([px,py])=>{const n={};for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const c=(was[py+dy]||'')[px+dx];if(c&&!'EK.'.includes(c))n[c]=(n[c]||0)+1}set(px,py,Object.keys(n).sort((p,q)=>n[q]-n[p])[0]||b[py][px])});
    CLOSED.forEach(([px,py])=>set(px,py,'E'));
    /* the arm and paw, outlined, shaded on the right, toe lines at the top */
    const inArm=(px,py)=>ARM[py]&&px>=ARM[py][0]&&px<=ARM[py][1];
    Object.entries(ARM).forEach(([py,[a,z]])=>{py=+py;for(let px=a;px<=z;px++)set(px,py,px===z?'C':'B')});
    Object.keys(ARM).forEach(py=>{py=+py;for(let px=17;px<=30;px++){if(inArm(px,py))continue;
      if([[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>inArm(px+dx,py+dy))&&!(py>=40))set(px,py,'K')}});
    for(let px=22;px<=29;px++)if(inArm(px,30)||inArm(px-1,30)||inArm(px+1,30))set(px,29,'K');
    [[24,30],[24,31],[26,30],[26,31]].forEach(([px,py])=>set(px,py,'K'));
    const tg=new Set(TONGUE.map(([px,py])=>py*100+px));
    r+=`<g class="cat-lick">${paint(b,(px,py)=>ch.has(py*100+px)&&!tg.has(py*100+px))}<g class="cat-tongue">${paint(TONGUE.reduce((g,[px,py])=>{g[py][px]='N';return g},src.rows.map(row=>row.split(''))),(px,py)=>tg.has(py*100+px))}</g></g>`}
  if(crop==='peek')r+=PAWS;
  const z=x==='sleep'&&crop!=='peek'&&pose!=='calm'?`<g fill="currentColor" font-family="Readex Pro,sans-serif" font-weight="700" opacity=".6"><text x="44" y="12" font-size="9">z</text><text x="51" y="5" font-size="6">z</text></g>`:'';
  const vb=crop==='peek'?'15 -1 41 36':crop==='head'?'15 -1 41 31':bare?'15 -1 41 55':'0 0 66 66';
  const a=label?`role="img" aria-label="${label}"`:'aria-hidden="true"';
  return`<svg class="cat cat-${pose}${cls?' '+cls:''}" viewBox="${vb}" data-cat="${CATS[id]?id:'kw'}" data-pose="${pose}" data-rug="${rk}"${crop?` data-crop="${crop}"`:''} ${a}><g shape-rendering="crispEdges">${r}</g>${z}</svg>`;
}

export {CATS,CAT_IDS,RUGS,RUG_OF,catSvg};
