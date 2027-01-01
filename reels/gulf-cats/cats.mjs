// Prints the six Gulf cats as SVG (JSON), drawn by the app itself (src/data/cats.js), for make_reel.py:
// each cat without its rug, and each rug alone (the part the cat sits on filled in), on the same 66 x 66 grid,
// drawn as two layers.
// usage: node cats.mjs  ->  {"talk":{kw:svg,...},"sit":{...},"rug":{...}}
const {catSvg,CAT_IDS,RUGS,RUG_OF}=await import(new URL('../../src/data/cats.js',import.meta.url));
const {CALICO}=await import(new URL('../../src/data/catDrawing.js',import.meta.url));
const grid=o=>s=>s.replace(/viewBox="[^"]*"/,'viewBox="0 0 66 66"');
const of=o=>Object.fromEntries(CAT_IDS.map(id=>[id,grid()(catSvg(id,'sit',{...o,rug:'none'}))]));

/* the rug: its pixels in the drawing; under the cat (rows 46-52) its top border, band and field go on straight */
const rows=CALICO.rows.map(r=>r.split(''));
const under={48:'k',49:'w',50:'w',51:'k',52:'r'};
for(let y=46;y<=52;y++)rows[y].forEach((c,x)=>{if('kwrmy.'.includes(c))return;
  rows[y][x]=under[y]?(y===50&&x%6===3?'y':under[y]):'.'});
const rug=id=>{const col=(RUGS.find(r=>r[0]===RUG_OF[id])||RUGS[0])[2];let r='';
  rows.forEach((row,y)=>{let x0=0;while(x0<row.length){const ch='kwrmy'.includes(row[x0])?row[x0]:'.';let x1=x0+1;
    while(x1<row.length&&('kwrmy'.includes(row[x1])?row[x1]:'.')===ch)x1++;
    if(ch!=='.')r+=`<rect x="${x0}" y="${y}" width="${x1-x0}" height="1" fill="${col[ch]}"/>`;x0=x1}});
  return`<svg viewBox="0 0 66 66" aria-hidden="true"><g shape-rendering="crispEdges">${r}</g></svg>`};
console.log(JSON.stringify({talk:of({tail:true,blink:true,meow:true,lick:true}),sit:of({tail:true,blink:true,lick:true}),
  rug:Object.fromEntries(CAT_IDS.map(id=>[id,rug(id)]))}));
