/* Achievement-style cards that slide in at the top right, under the top bar, stacked if there are several
   (learner milestones in milestone.js, "fixed, thank you" notes in thanks.js). Styles in styles/milestone.css. */
const TROPHY='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4h10v4a5 5 0 0 1-10 0z" fill="#fff"/><path d="M7 6H4.5a2.5 2.5 0 0 0 2.6 3.3M17 6h2.5a2.5 2.5 0 0 1-2.6 3.3" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/><path d="M12 13v4M8.5 20h7" stroke="#fff" stroke-width="2" stroke-linecap="round"/><path d="M12 5.6l.8 1.6 1.7.2-1.2 1.2.3 1.7-1.6-.8-1.6.8.3-1.7-1.2-1.2 1.7-.2z" fill="var(--gold)"/></svg>';
const WRENCH='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.7 6.3a4 4 0 0 0-5.2 5.2l-5.3 5.3a1.6 1.6 0 0 0 2.3 2.3l5.3-5.3a4 4 0 0 0 5.2-5.2l-2.4 2.4-2.2-.6-.6-2.2z" fill="#fff"/><path d="M15.5 15.5l2 2 3.5-4" fill="none" stroke="var(--gold)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const ICONS={trophy:TROPHY,wrench:WRENCH};

let box=null;
const stack=()=>{if(!box){box=document.createElement('div');box.className='achs';document.body.appendChild(box)}return box};

/* a card: icon (trophy or wrench), title, one line of text; onClose runs when × is tapped. Returns the element. */
function toast(icon,title,text,onClose){
  const el=document.createElement('div');el.className='ach';el.setAttribute('role','status');
  el.innerHTML=`<span class="ach-ic">${ICONS[icon]}</span><span class="ach-tx"><b></b><small></small></span><button type="button" class="ach-x" aria-label="Close">×</button>`;
  el.querySelector('b').textContent=title;el.querySelector('small').textContent=text;
  el.querySelector('.ach-x').addEventListener('click',()=>{onClose&&onClose();el.classList.add('out');setTimeout(()=>el.remove(),250)});
  stack().appendChild(el);
  return el;
}

export {toast};
