export const games=[
 {name:'澳彩',url:'https://hcf.11666611.com/au-data/tw-draw.json'},
 {name:'新澳',url:'/data/draw.json',rule:'Macau'},
 {name:'香港',url:'/data/draw.json',rule:'HongKong'},
 {name:'澳门',url:'https://hcf.11666611.com/au-data/omlhc9.json'},
 {name:'新港',url:'/data/manual-draw.json'}
]
export const animals='鼠牛虎兔龙蛇马羊猴鸡狗猪'
export const pad=n=>String(n).padStart(2,'0')
const red=new Set([1,2,7,8,12,13,18,19,23,24,29,30,34,35,40,45,46])
const blue=new Set([3,4,9,10,14,15,20,25,26,31,36,37,41,42,47,48])
export function attrs(n){
 const sum=Math.floor(n/10)+n%10
 return {c:pad(n),color:red.has(n)?'红':blue.has(n)?'蓝':'绿',size:n>=25?'大':'小',odd:n%2?'单':'双',tail:n%10,sum,head:Math.floor(n/10)}
}
function clean(x){
 const z=String(x||'').replace(/[龍馬雞豬]/g,a=>({龍:'龙',馬:'马',雞:'鸡',豬:'猪'})[a])
 return z.length===1&&animals.includes(z)?z:'—'
}
function date(v){
 if(!v)return 0
 const t=String(v).replace(' ','T')
 return Date.parse(t+(/Z$|[+-]\d\d:\d\d$/.test(t)?'':'+08:00'))
}
// Public feeds may send a full YYYYNNN or separate year and issue fields.
function taiSlot(h){
 const raw=String(h.issue)
 if(!/^(?:\d{1,3}|\d{7})$/.test(raw))return null
 const year=String(h.year??raw.slice(0,-3))
 if(!/^[1-9]\d{3}$/.test(year)||raw.length===7&&!raw.startsWith(year))return null
 const n=Number(raw.slice(-3))
 const scheduledAt=Date.UTC(+year,0,Math.ceil(n/2),n%2?9:14,30)
 if(!n||scheduledAt>=Date.UTC(+year+1,0,1))return null
 return {issue:year+String(n).padStart(3,'0'),scheduledAt}
}
function taiInstant(v){
 if(/^\d{10}$/.test(String(v)))return Number(v)*1000
 if(/^\d{13}$/.test(String(v)))return Number(v)
 return date(v)
}
export function parse(i,json,now=Date.now()){
 const list=i===0||i===4?json.history:i===3?json:json.games?.find(g=>g.rule===games[i].rule)?.history
 if(!Array.isArray(list))throw Error('数据格式错误')
 const out=new Map()
 for(const h of list){
  if(!h||h.status==='pending'||h.published===false||i===3&&h.series!=='omlhc')continue
  const slot=i===0?taiSlot(h):null
  if(i===0&&(!slot||slot.scheduledAt>now))continue
  const time=slot?taiInstant(h.publishedAt):date(i===3?h.openTime:h.publishedAt)
  const visible=slot?taiInstant(h.visibleFrom):date(h.visibleFrom)
  if((i===0||i===4)&&(!time||!visible)||i===3&&!time||time>now||visible>now||Number.isNaN(time)||Number.isNaN(visible))continue
  const issue=slot?.issue??String(i===3?h.expect:h.issue)
  if(!/^\d{1,10}$/.test(issue)||!Number(issue))continue
  const code=i===3?String(h.openCode).split(','):h.nums?.map?.(v=>v?.c)
  const signs=i===3?String(h.zodiac||'').split(','):h.nums?.map?.(v=>v?.z)
  if(!Array.isArray(code)||code.length!==7||code.some(c=>!/^\d{1,2}$/.test(c)||+c<1||+c>49)||new Set(code.map(Number)).size!==7)continue
  const nums=code.map((n,k)=>({...attrs(+n),z:clean(signs?.[k])==='—'?'马蛇龙兔虎牛鼠猪狗鸡猴羊'[(+n-1)%12]:clean(signs[k])}))
  if(!out.has(issue))out.set(issue,{issue,scheduledAt:slot?.scheduledAt??date(h.scheduledAt),source:h.source,time:Math.max(time,visible),nums,s:nums[6]})
 }
 return [...out.values()].sort((a,b)=>i===0?Number(b.issue)-Number(a.issue):b.time&&a.time?b.time-a.time:b.issue-a.issue)
}
export function summarize(rows){
 const n=rows.map(r=>r.s),counts=(key,arr)=>arr.map(v=>[v,n.filter(x=>x[key]===v).length])
 return {wave:counts('color',['红','蓝','绿']),tails:counts('tail',Array.from({length:10},(_,k)=>k)),size:counts('size',['大','小']),odd:counts('odd',['单','双'])}
}

