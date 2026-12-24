const daily=[0,1,2,3,4,5,6],day=86400000,offset=28800000
const slots=[{time:'22:30',days:daily},{time:'21:30',days:daily},{time:'21:30',days:[2,4,6]},{time:'21:32',days:daily}]
const pad=n=>String(n).padStart(2,'0')
export function configure(settings){
 for(const [i,key] of ['tw','newmo','hk'].entries()){
  if(i===0)continue
  const rule=settings?.drawTimes?.[key]
  if(rule&&typeof rule.time==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(rule.time)&&Array.isArray(rule.days)&&rule.days.length&&rule.days.every(n=>Number.isInteger(n)&&n>=0&&n<7))slots[i]=rule
 }
}
export function taiIssue(at){
 const d=new Date(at+offset), y=d.getUTCFullYear()
 const ordinal=Math.floor((at+offset-Date.UTC(y,0,1))/day)+1
 return String(y)+String(ordinal*2-(d.getUTCHours()===17?1:0)).padStart(3,'0')
}
export function windowFor(i,now){
 const {time,days}=slots[i], [h,m]=time.split(':').map(Number)
 const today=Math.floor((now+offset)/day)*day-offset
 if(i===0){
  const early=today+17.5*3600000,late=today+22.5*3600000
  const prev=now<early?late-day:now<late?early:late
  const next=now<early?early:now<late?late:early+day
  return {prev,next,today,time:next===late?'22:30':'17:30'}
 }
 let prev,next
 for(let j=-7;j<=7;j++){
  const at=today+j*day+(h*60+m)*60000
  if(!days.includes(new Date(at+offset).getUTCDay()))continue
  if(at<=now)prev=at
  else {next=at;break}
 }
 return {prev,next,time,today}
}
const seen=slots.map(()=>({}))
export function countdown(i,rows,now){
 if(!slots[i].time)return null
 const {prev,next,time,today}=windowFor(i,now)
 const last=rows[0],memo=seen[i]
 if(last){
  if(last.time>=prev&&last.time<next)memo.received=prev
  if(!last.time){
   if(memo.slot!==prev){
    memo.baseline=memo.issue
    memo.slot=prev
   }
   if(memo.baseline&&+last.issue>+memo.baseline)memo.received=prev
   memo.issue=last.issue
  }
 }
 const pending=now-prev<45*60000&&(i===0?!rows.some(r=>r.issue===taiIssue(prev)):memo.received!==prev)
 const t=pending?prev:next,d=new Date(t+offset)
 const label=(t>=today&&t<today+day?'今天':t>=today+day&&t<today+day*2?'明天':(d.getUTCMonth()+1)+'月'+d.getUTCDate()+'日')+' '+(i===0&&pending?(d.getUTCHours()===17?'17:30':'22:30'):time)
 const seconds=Math.ceil((next-now)/1000)
 return {label,pending,parts:[Math.floor(seconds/3600),Math.floor(seconds/60)%60,seconds%60].map(pad),next,prev}
}
