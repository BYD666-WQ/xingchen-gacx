// Same public clock and per-issue reveal timeline on every New HK board.
export const XG26=(()=>{
 const day=86400000,offset=28800000,all=[0,1,2,3,4,5,6]
 let config={},rule={time:'21:33',days:all},active=null,latest=0,refreshAt=0
 const int=(v,d,min=1)=>Number.isInteger(+v)&&+v>=min&&+v<=120?+v:d
 function timeline(issue,start,settings=config){
  const r=(start<Date.parse(settings.revealUpdatedAt)&&settings.previousReveal)||settings.reveal||{}
  const lo=int(r.min,8),hi=int(r.max,15),extra=int(r.specialExtra,5,0)
  let seed=1
  for(const c of String(Math.floor((start+offset)/day))+'/'+String(+String(issue).slice(-3)))seed=(Math.imul(seed,31)+c.charCodeAt(0))>>>0
  const out=[0]
  for(let i=1;i<7;i++){
   seed=(Math.imul(seed,1664525)+1013904223)>>>0
   const gap=r.mode==='random'?Math.min(lo,hi)+Math.floor(seed/4294967296*(Math.abs(hi-lo)+1)):int(r.seconds,10)
   out.push(out[i-1]+1000*(gap+(i===6?extra:0)))
  }
  return out
 }
 function apply(cfg){
  const r=cfg?.drawTimes?.newhk
  if(!r||!/^([01]\d|2[0-3]):[0-5]\d$/.test(r.time)||!Array.isArray(r.days)||!r.days.length||!r.days.every(d=>Number.isInteger(d)&&d>=0&&d<7))return
  config=cfg;rule=r
 }
 function windowAt(t=Date.now()){
  const [h,m]=rule.time.split(':').map(Number)
  const today=Math.floor((t+offset)/day)*day-offset+(60*h+m)*60000
  let prev=0,next=0
  for(let i=-7;i<=7;i++){
   const at=today+i*day
   if(!rule.days.includes(new Date(at+offset).getUTCDay()))continue
   if(at<=t)prev=at
   else {next=at;break}
  }
  return {prev,next}
 }
 function count(issue,at){
  if(!Number.isFinite(at)||at<=0)return 7
  const now=Date.now()
  if(now<at)return 0
  latest=Math.max(latest,at)
  if(now-at>840000)return 7
  if(!active||active.at!==at){
   if(active&&active.at>at)return 7
   active={at,tl:timeline(issue,at),seen:0}
  }
  active.seen=active.tl.filter(x=>now>=at+x).length
  return active.seen
 }
 function view(nums,n){
  return n===7?nums:nums.map((x,i)=>i<n?x:{c:'?',z:'?',color:'waiting'})
 }
 function watch(paint,load){
  function tick(){
   if(document.hidden)return
   const t=Date.now(),{prev}=windowAt(t)
   if(active&&active.seen<7&&t>=active.at+active.tl[active.seen]){
    active.seen=active.tl.filter(x=>t>=active.at+x).length
    paint()
   }
   if(t>=refreshAt&&latest<prev&&t-prev<180000){
    refreshAt=t+(t-prev<60000?1800:6000)
    Promise.resolve(load()).catch(()=>{})
   }
  }
  setInterval(tick,250)
  document.addEventListener('visibilitychange',tick)
 }
 return {apply,count,view,watch}
})()
