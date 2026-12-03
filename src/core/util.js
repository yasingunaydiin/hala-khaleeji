/* Shuffling and calendar-day helpers. */

const sh=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const dv=x=>{if(!x)return 0;const[y,m,d]=String(x).split('-').map(Number);return new Date(y,m-1,d).getTime()||0};
const ds=d=>d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();
const today=()=>ds(new Date());
const dayPlus=n=>{const d=new Date();return ds(new Date(d.getFullYear(),d.getMonth(),d.getDate()+n))};
const yday=()=>dayPlus(-1);
/* whole days from day a to day b (both "y-m-d") */
const daysBetween=(a,b)=>Math.round((dv(b)-dv(a))/864e5);

export {dayPlus,daysBetween,dv,sh,today,yday};
