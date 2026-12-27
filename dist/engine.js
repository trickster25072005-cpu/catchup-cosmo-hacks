(function(g){
'use strict';
const day=(s,n)=>{let d=new Date(s+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
const diff=(a,b)=>Math.round((new Date(b+'T12:00:00Z')-new Date(a+'T12:00:00Z'))/86400000);
function plan(tasks,start,capacity,horizon=14) {
 const work=tasks.filter(t=>!t.done&&Number(t.minutes)>0).map(t=>({...t,left:Math.ceil(t.minutes)}));
 const days=[];const limit=Math.min(60,Math.max(1,horizon));const cap=Math.max(0,Math.floor(capacity));
 const overdue=work.filter(t=>t.due<start).map(t=>({id:t.id,title:t.title,minutes:t.left,reason:'overdue'}));
 for(let i=0;i<limit;i++){
  const date=day(start,i);let available=cap;const blocks=[];
  while(available>0){
   const candidates=work.filter(t=>t.left>0&&t.due>=date);
   candidates.sort((a,b)=>a.due.localeCompare(b.due)||Number(b.priority)-Number(a.priority)||String(a.id).localeCompare(String(b.id)));
   if(!candidates.length)break;
   let t=candidates[0],minutes=Math.min(available,t.left,50);
   blocks.push({id:t.id,title:t.title,course:t.course,minutes,priority:t.priority,due:t.due});t.left-=minutes;available-=minutes;
  }
  days.push({date,blocks,used:cap-available,capacity:cap});
 }
 const short=work.filter(t=>t.left>0&&t.due>=start).map(t=>({id:t.id,title:t.title,minutes:t.left,reason:t.due<day(start,limit)?'deadline':'horizon'}));
 return {days,risks:[...overdue,...short],scheduled:days.reduce((s,d)=>s+d.used,0),total:work.reduce((s,t)=>s+Math.ceil(t.minutes),0)};
}
g.CatchUp={plan,day,diff};if(typeof module!=='undefined')module.exports=g.CatchUp;
})(typeof window==='undefined'?globalThis:window);
