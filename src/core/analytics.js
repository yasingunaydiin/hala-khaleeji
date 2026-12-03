/* Google Analytics events (only sent when analytics is configured). */

let GA=null;
const setGA=g=>{GA=g};
function track(n,p){try{if(GA)GA.logEvent(n,p||{})}catch(e){}}
const lvl=st=>({level_name:st.n,unit:st.u&&st.u.t||'',stage_id:st.id});

export {lvl,setGA,track};
