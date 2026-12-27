(function(g){
'use strict';
const day=(s,n)=>{let d=new Date(s+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
const diff=(a,b)=>Math.round((new Date(b+'T12:00:00Z')-new Date(a+'T12:00:00Z'))/86400000);
function plan(tasks,start,capacity,horizon=14,overrides={},mode="balanced") {
 const byCourse=new Map(), totals=new Map();const work=tasks.filter(t=>!t.done&&Number(t.minutes)>0).map(t=>({...t,left:Math.ceil(t.minutes)}));
 for(const t of work){totals.set(t.course,(totals.get(t.course)||0)+t.left)}
 const days=[];const limit=Math.min(60,Math.max(1,horizon));const cap=Math.max(0,Math.floor(capacity));
 const overdue=work.filter(t=>t.due<start).map(t=>({id:t.id,title:t.title,minutes:t.left,reason:'overdue'}));
 for(let i=0;i<limit;i++){
  const date=day(start,i);const daily=Object.prototype.hasOwnProperty.call(overrides,date)?Math.max(0,Math.floor(Number(overrides[date])||0)):cap;let available=daily;const blocks=[];
  while(available>0){
   const candidates=work.filter(t=>t.left>0&&t.due>=date);
   candidates.sort((a,b)=>a.due.localeCompare(b.due)||Number(b.priority)-Number(a.priority)||String(a.id).localeCompare(String(b.id)));
   if(!candidates.length)break;
   let t=candidates[0];
   if(mode==='balanced'&&candidates.length>1){
    const ranked=[...candidates].sort((a,b)=>(byCourse.get(a.course)||0)/totals.get(a.course)-(byCourse.get(b.course)||0)/totals.get(b.course)||a.due.localeCompare(b.due)||b.priority-a.priority);
    const end=day(start,limit-1), allDeadlines=[...new Set(candidates.filter(x=>x.due<=end).map(x=>x.due))].sort();
    const fits=c=>{const amount=Math.min(available,c.left,50);for(const deadline of allDeadlines){let time=available-amount;for(let k=i+1;k<=diff(start,deadline);k++){const d=day(start,k);time+=Object.prototype.hasOwnProperty.call(overrides,d)?Math.max(0,Math.floor(Number(overrides[d])||0)):cap}
      const required=candidates.filter(x=>x.due<=deadline).reduce((sum,x)=>sum+x.left-(x.id===c.id?amount:0),0);if(required>time)return false;}return true;};t=ranked.find(fits)||t;
   }
   let minutes=Math.min(available,t.left,50);byCourse.set(t.course,(byCourse.get(t.course)||0)+minutes);
   blocks.push({id:t.id,title:t.title,course:t.course,minutes,priority:t.priority,due:t.due});t.left-=minutes;available-=minutes;
  }
  days.push({date,blocks,used:daily-available,capacity:daily});
 }
 const short=work.filter(t=>t.left>0&&t.due>=start).map(t=>({id:t.id,title:t.title,minutes:t.left,reason:t.due<day(start,limit)?'deadline':'horizon'}));
 return {days,risks:[...overdue,...short],scheduled:days.reduce((s,d)=>s+d.used,0),total:work.reduce((s,t)=>s+Math.ceil(t.minutes),0)};
}
function diagnose(tasks,start,capacity,horizon=14,overrides={}) {
 const end=day(start,horizon-1), relevant=tasks.filter(t=>!t.done&&Number(t.minutes)>0&&t.due>=start&&t.due<=end);
 const deadlines=[...new Set(relevant.map(t=>t.due))].sort();
 let cum=0,min=0,shortMax=0,bottleneck=null;
 const pressure=deadlines.map(d=>{cum+=relevant.filter(t=>t.due===d).reduce((s,t)=>s+Math.ceil(t.minutes),0);const days=diff(start,d)+1;let available=0;for(let i=0;i<days;i++){let date=day(start,i);available+=Object.prototype.hasOwnProperty.call(overrides,date)?Math.max(0,Math.floor(Number(overrides[date])||0)):capacity}
 const need=Math.ceil(cum/days);if(need>min){min=need;bottleneck=d}const shortage=Math.max(0,cum-available);shortMax=Math.max(shortMax,shortage);return {date:d,required:cum,available,shortage,days};});
 return {min,rounded:Math.ceil(min/15)*15,bottleneck,shortMax,pressure,overdue:tasks.filter(t=>!t.done&&t.due<start).length};
}
function estimate(topics,difficulty,familiarity){
 const base=[20,35,50][Math.min(2,Math.max(0,Number(difficulty)||0))];
 const factor=[1.5,1,0.65][Math.min(2,Math.max(0,Number(familiarity)||0))];
 const total=Math.max(15,Math.ceil(Math.max(1,Number(topics)||1)*base*factor/15)*15);
 const review=Math.round(total*(difficulty==2?0.2:0.3)),practice=Math.round(total*(difficulty==2?0.55:0.45));
 return {total,review,practice,recall:total-review-practice};
}
function logBlock(remaining,minutes,confidence){
 let left=Math.max(0,Math.ceil(remaining)-Math.ceil(minutes));
 if(confidence==='struggled')left+=Math.max(15,Math.round(left*.25/15)*15);
 if(confidence==='confident'&&left>0)left=Math.max(0,Math.ceil(left*.8/5)*5);
 return left;
}
g.CatchUp={plan,day,diff,diagnose,estimate,logBlock};if(typeof module!=='undefined')module.exports=g.CatchUp;
})(typeof window==='undefined'?globalThis:window);
