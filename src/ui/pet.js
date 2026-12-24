/* An easter egg: stroke a cat (move the pointer back and forth over it, or rub it with a finger) and it closes its eyes
   happily while hearts float up. When the petting stops, the cat goes back to how it was.
   Works on any drawing from catSvg (data/cats.js), which carries data-cat and data-pose. draw(cat, pose, drawing) redraws
   a cat in a pose; the preview page (cats.html) passes one that keeps each drawing in its own design. */

const STROKE=70;    /* how far the pointer moves over a cat, in pixels, before it counts as petting */
const TURNS=2;      /* and how many times it turns back: a real back-and-forth stroke, not passing over the cat */
const HEART=260;    /* the pointer travel between two hearts while petting goes on */
const REST=1100;    /* how long after the last stroke the cat goes back to its pose */
const petPose=p=>p==='lie'||p==='nap'||p==='purr'?'purr':'pet';

let draw=null,cur=null;   /* cur: the cat being stroked {el, pose, run, beat, on, timer, dir, turns} */

const HEART_SVG='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21C5 15.5 2 12.3 2 8.4 2 5.4 4.4 3 7.3 3c1.9 0 3.6 1 4.7 2.5C13.1 4 14.8 3 16.7 3 19.6 3 22 5.4 22 8.4c0 3.9-3 7.1-10 12.6Z"/></svg>';
function heart(el){
  const r=el.getBoundingClientRect(),h=document.createElement('span');
  h.className='pet-heart';h.innerHTML=HEART_SVG;
  const sz=12+Math.random()*10;
  h.style.cssText=`left:${r.left+r.width*(.25+Math.random()*.5)}px;top:${r.top+r.height*.25}px;width:${sz}px;height:${sz}px;--dx:${(Math.random()-.5)*50}px;--rot:${(Math.random()-.5)*40}deg`;
  document.body.appendChild(h);
  h.addEventListener('animationend',()=>h.remove());
  setTimeout(()=>h.remove(),1600);
}

/* swap a drawing for the same cat in another pose, keeping the classes it was placed with */
function redraw(el,pose){
  const t=document.createElement('template');t.innerHTML=draw(el.dataset.cat,pose,el).trim();
  const n=t.content.firstElementChild;if(!n)return el;
  el.classList.forEach(c=>{if(!/^cat(-|$)/.test(c))n.classList.add(c)});
  n.classList.add('petting');
  el.replaceWith(n);return n;
}
function stop(){
  if(!cur)return;
  const{el,pose}=cur;cur=null;
  if(el.isConnected){const n=redraw(el,pose);n.classList.remove('petting');n.classList.add('petted')}   /* petted: back in its pose without replaying how it first appeared (a happy cat's hop) */
}
function move(e){
  const el=e.target.closest&&e.target.closest('svg.cat[data-cat]');
  if(!el){return}
  if(e.pointerType==='touch'&&!e.isPrimary)return;
  if(!cur||(cur.el!==el&&!el.classList.contains('petting'))){stop();cur={el,pose:el.dataset.pose,run:0,beat:0,on:false,timer:0,dir:0,turns:0}}
  const d=Math.abs(e.movementX||0)+Math.abs(e.movementY||0);
  cur.run+=d;
  const mx=e.movementX||0,dir=Math.abs(mx)>1?Math.sign(mx):0;
  if(dir&&cur.dir&&dir!==cur.dir)cur.turns++;if(dir)cur.dir=dir;
  if(!cur.on&&cur.run>STROKE&&cur.turns>=TURNS){cur.on=true;cur.el=redraw(cur.el,petPose(cur.pose));heart(cur.el);heart(cur.el)}
  if(cur.on){cur.beat+=d;if(cur.beat>HEART){cur.beat=0;heart(cur.el)}}
  clearTimeout(cur.timer);cur.timer=setTimeout(stop,REST);
}

/* start the easter egg once; later calls only change how cats are drawn */
function petCats(fn){
  const first=!draw;draw=fn;
  if(!first)return;
  document.addEventListener('pointermove',move,{passive:true});
}

export {petCats};
