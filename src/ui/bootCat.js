/* The loading screen's cat (#boot in index.html): the learner's own cat sits on its rug above the five sadu diamonds,
   swishing its tail, blinking, meowing and licking its paw now and then, with "Loading…" and a short Khaleeji tip below (styles in base.css).
   main.js adds it once the saved state is read, so it is their country's cat; before that only the diamonds show. */

const TIPS=[
 'Five minutes a day is enough to weave a new band into your rug.',
 '<span lang="ar" dir="rtl">يلا</span> (yalla) means “let’s go” all over the Gulf.',
 '<span lang="ar" dir="rtl">زين</span> (zain) means “good”. You’ll hear it all day in the Gulf.',
 '<span lang="ar" dir="rtl">شلونك؟</span> (shlonak?) is how Kuwaitis ask “How are you?”',
 'A short lesson every day beats a long one once a week.'
];

const bootCatHtml=svg=>`<span class="boot-cat" aria-hidden="true">${svg}<span class="bc-meow" lang="ar" dir="rtl">مياو!</span></span>`;
const bootTip=()=>TIPS[Math.floor(Math.random()*TIPS.length)];

/* svg: the cat sitting, drawn with its tail, blink, meow and lick apart (catSvg's options of those names) */
function bootCat(svg,el=document.getElementById('boot')){
  if(!el||el.querySelector('.boot-cat'))return;
  el.insertAdjacentHTML('afterbegin',bootCatHtml(svg));
  el.insertAdjacentHTML('beforeend',`<p class="boot-tip">${bootTip()}</p>`);
  el.classList.add('has-cat');
}

export {bootCat,bootCatHtml,bootTip};
