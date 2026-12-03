/* Confetti in rug colours. */

/* confetti in rug colours */
function confetti(big){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const cv=document.createElement('canvas');cv.id='confetti';document.body.append(cv);
  const dpr=Math.min(2,devicePixelRatio||1),W=innerWidth,Hh=innerHeight;cv.width=W*dpr;cv.height=Hh*dpr;
  const x=cv.getContext('2d');x.scale(dpr,dpr);
  const col=['#c0352b','#e9a21b','#f6efe3','#0f6f78','#8a1a14','#f0a81c'],n=big?220:120,P=[];
  for(let i=0;i<n;i++){const side=i%2;
    const sp=8+Math.random()*(big?11:8),ang=-Math.PI/2+(side?-1:1)*(0.25+Math.random()*0.55);
    P.push({x:side?W:0,y:Hh*0.72,vx:Math.cos(ang)*sp,vy:Math.sin(ang)*sp,r:Math.random()*6.28,vr:(Math.random()-.5)*.3,s:5+Math.random()*6,c:col[Math.floor(Math.random()*col.length)],d:Math.random()<.35})}
  P.forEach(p=>{p.vx=Math.abs(p.vx)*(p.x===0?1:-1)});
  const t0=performance.now(),dur=big?3600:2600;
  (function f(t){const k=t-t0;x.clearRect(0,0,W,Hh);
    for(const p of P){p.vy+=.22;p.vx*=.99;p.vy*=.99;p.x+=p.vx;p.y+=p.vy;p.r+=p.vr;
      x.save();x.globalAlpha=Math.max(0,1-Math.max(0,k-dur+800)/800);x.translate(p.x,p.y);x.rotate(p.r);x.fillStyle=p.c;
      if(p.d){x.beginPath();x.moveTo(0,-p.s*.7);x.lineTo(p.s*.7,0);x.lineTo(0,p.s*.7);x.lineTo(-p.s*.7,0);x.fill()}else x.fillRect(-p.s/2,-p.s/4,p.s,p.s/2);
      x.restore()}
    if(k<dur)requestAnimationFrame(f);else cv.remove()})(t0);
}

export {confetti};
