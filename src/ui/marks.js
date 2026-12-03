/* Colours short vowel marks red everywhere. */

/* short vowel marks are always red: each marked word is drawn in red, then again without
   its marks in the normal colour on top (browsers cannot colour a mark on its own) */
const HRK=/[\u064B-\u0652]/,HRKG=/[\u064B-\u0652]/g;
function tintMarks(root){
  if(!root||root.nodeType!==1&&root.nodeType!==3)return;
  const base=root.nodeType===3?root.parentNode:root;
  if(!base||!base.isConnected)return;   /* already removed from the page */
  const w=document.createTreeWalker(base,NodeFilter.SHOW_TEXT),list=[];
  while(w.nextNode()){const t=w.currentNode,pe=t.parentNode;if(HRK.test(t.data)&&pe&&!pe.closest('.hk,textarea,script,style,title'))list.push(t)}
  for(const t of list){const f=document.createDocumentFragment();
    for(const part of t.data.split(/(\s+)/)){
      if(HRK.test(part)){const sp=document.createElement('span');sp.className='hk';sp.dataset.b=part.replace(HRKG,'');sp.textContent=part;f.append(sp)}
      else if(part)f.append(part)}
    t.parentNode.replaceChild(f,t)}
}
function startMarks(){if(typeof MutationObserver==='function'&&document.createTreeWalker){new MutationObserver(ms=>{for(const m of ms)m.addedNodes.forEach(tintMarks)}).observe(document.body,{childList:true,subtree:true});tintMarks(document.body)}}

export {startMarks, tintMarks};
