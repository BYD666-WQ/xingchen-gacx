import {games,parse,animals,attrs,pad} from './data5.js?v=2'
import {configure,countdown,taiIssue,windowFor} from './clock5.js'
import {XG26} from './xg5.js'
import {formulas} from './rules.js?v=au25'
import {coast,doors} from './poster.js?v=au25'
const $=sel=>document.querySelector(sel), all=sel=>Array.from(document.querySelectorAll(sel))
// Feed indexes are stable. Macau stays in the overview and record viewer.
const XG=4, tabs=[0,XG,1,2], overview=[...tabs,3]
const keys=['tw','xa','hk','mo','xg'],rows=games.map(()=>[]),source=games.map(()=>''),params=new URLSearchParams(location.search)
let busy=false,tab=tabs.find(i=>keys[i]===params.get('game'))??0,showAll=false,stop=false,toastId,bookKey='',lastY=0
const dialog=$('#records')
$('#coast').innerHTML=coast
$('#doors').innerHTML=doors
$('#gamebar').innerHTML=tabs.map(i=>`<button data-i="${i}">${emblem(i).replace('crest',i%2?'crest lotus':'crest')}${games[i].name}</button>`).join('')
const issue=r=>r?'第'+r.issue.slice(-3).padStart(3,'0')+'期':''
function balls(r,mini=false){
 return '<div class="balls">'+r.nums.map((n,i)=>(i===6?(mini?'<button data-reload class="divider" aria-label="刷新开奖号码">刷新</button>':'<strong>+</strong>'):'')+`<span class="ball ${n.color}"><b>${n.c}</b><em>${n.z}</em></span>`).join('')+'</div>'
}
function revealed(){
 const r=rows[XG][0]
 return r?XG26.count(r.issue,r.time):7
}
// No statistics or records for a still-revealing draw.
function completed(i){
 return i===XG&&revealed()<7?rows[i].slice(1):rows[i]
}
// The issue follows Beijing time even when the editor has not submitted a draw.
// Never insert the pending display into history, statistics or material inputs.
let dueIssue=''
function current(i){
 return i===0 ? rows[0].find(r=>r.issue===dueIssue) : rows[i][0]
}
function boardIssue(i){
 return i===0?'第'+dueIssue.slice(-3)+'期':issue(current(i))
}
function strip(i,mini=false){
 const r=current(i)
 if(i===0&&!r){
  const cells=Array.from({length:7},()=>({color:'waiting',c:'?',z:'—'}))
  return balls({nums:cells},mini)
 }
 if(r)return balls(i===XG?{nums:XG26.view(r.nums,revealed())}:r,mini)
 return '<div class="pending">'+(source[i]||'正在读取…')+'</div>'+(mini?'<button class="divider" data-reload>刷新</button>':'')
}
function tick(){
 const now=Date.now()
 if(dueIssue!==taiIssue(windowFor(0,now).prev)){
  render()
  if(!document.hidden)refresh()
  return
 }
 if(boundary&&now>=boundary)paintAnalysis()
 games.forEach(({name},i)=>{
  const r=rows[i][0],time=r&&Periods.published(r,keys[i])
  const c=countdown(i,r?[{...r,time}]:[],now)
  const value=c?(c.pending?'待公布':c.parts.join(':')):'待公布'
  if(i===tab){
   $('#label').textContent=i===0?name+' '+c.label+(c.pending?' 待公布':' 开奖'):name+(c?'开奖倒计时':'开奖')
   $('#count').textContent=value
   $('#slot').textContent=c?(i===0?'每天 17:30 / 22:30':c.label)+'（北京时间）':(r?issue(r)+' 已公布':'首期时间待定')
  }
  $('#t'+i).textContent=i===0&&!current(0)?'待公布':value
  const date=c&&new Date((c.pending?c.prev:c.next)+28800000)
  const next=i===0?taiIssue(c.pending?c.prev:c.next).slice(-3):r&&date?((r.issue.length===7?+r.issue.slice(0,4):r.time?new Date(r.time+28800000).getUTCFullYear():0)<date.getUTCFullYear()&&!!(r.time||r.issue.length===7)?1:+r.issue.slice(-3)+1):null
  $('#when'+i).textContent=c?(next?'第'+String(next).padStart(3,'0')+'期 · ':'下期 ')+(date.getUTCMonth()+1)+'月'+date.getUTCDate()+'日 星期'+'日一二三四五六'[date.getUTCDay()]+' '+c.label.slice(-5):'下期开奖时间待定'
 })
}
function render(){
 dueIssue=taiIssue(windowFor(0,Date.now()).prev)
 all('#gamebar button').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.i)===tab))
 $('#draw').innerHTML=`<a href="#history">${boardIssue(tab)||games[tab].name}<b>往期记录 ›</b></a>`+strip(tab,true)
 $('#overview').innerHTML=overview.map(i=>`<article><div class="line9"><span>${games[i].name}${boardIssue(i)}</span><time id="t${i}"></time><a data-history="${i}" href="#history">历史记录 ›</a></div>${strip(i)}<div class="line9"><span id="when${i}"></span><button data-reload aria-label="刷新${games[i].name}">刷新</button></div>${source[i]&&rows[i].length&&current(i)?'<small>'+source[i]+'</small>':''}</article>`).join('')
 paintAtlas();tick()
 if(dialog.open)listRecords()
}
// 澳彩资料。计算候选只读取上期及更早的已放行记录，判定另取目标期。

function taiPairs(id,pairs,period,r){
 const s=r?.s,large=id==='tw-ladder'
 const index=s?pairs.findIndex(v=>v.slice(1)===s.c):-1
 const z=s?pairs.findIndex(v=>v[0]===s.z):-1
 const hit=large?index>=0:z>=0
 if(r&&!hit&&!showAll)return ''
 const mark=(text,yes)=>yes?'<mark>'+text+'</mark>':text
 const status=!r?'pending':hit?'hit':'miss'
 const row='<div class="tw-pairs" data-state="'+status+'">'
 if(large){
  const tiers=[7,5,3].map(n=>{
   const a=pairs.slice(0,n)
   return '<div class="tier"><span>'+({7:'七',5:'五',3:'三'})[n]+'肖:<b>'+a.map((v,i)=>mark(v[0],i===z)).join('')+'</b></span><span>'+('⓪①②③④⑤⑥⑦'[n])+'码:<b>'+a.map((v,i)=>mark(v.slice(1),i===index)).join('.')+'</b></span></div>'
  }).join('')
  const verdict=!r?pairs[0][0]+'–'+pairs[0].slice(1):hit?mark('中'+'①②③④⑤⑥⑦'[index]+'码',true):'未中'
  return row+tiers+'<div class="choice">'+period+' 精选一肖一码<b>【'+verdict+'】</b>'+(s?'开:'+s.z+s.c:'待开')+'</div></div>'
 }
 const a=pairs.map((v,i)=>i===index?mark(v,true):mark(v[0],i===z)+v.slice(1))
 return row+'<span>'+period+'</span><b>'+a.slice(0,3).join('.')+'<br>'+a.slice(3).join('.')+'</b><span>'+(s?'开:<b>'+s.z+s.c+(hit?'中':'错')+'</b>':'待开')+'</span></div>'
}

const taiSections=[
 ['tw-ladder','精选一肖一码',''],['tw-six','六肖对照','中'],
 ['tw-home','家野','准'],['b5','平特一肖（一）','准'],
 ['tw-five','五肖五码','对'],['tw-tail','平特一尾',''],
 ['tw-sign','平特一肖（二）','准'],['tw-odd','单双','中'],
 ['tw-seven','七尾中特','准'],['b2','三头中特','准']
]
function taiPicks(prior,year){
 const nums=prior[0],last=nums[6],history=prior.flat()
 const unique=xs=>[...new Set(xs)]
 const domestic='牛马羊鸡狗猪',wild='鼠虎兔龙蛇猴'
 const at=n=>animals[((year-4-(n-1))%12+12)%12]
 const codes=Array.from({length:49},(_,i)=>i+1)
 const signs=unique([...history.map(n=>n.z),...animals])
 const group=domestic.includes(last.z)?domestic:wild
 const parity=last.odd
 const extras=test=>signs.filter(test).slice(0,3)
 const sevenPairs=signs.slice(0,7).map(z=>{
  const code=history.find(n=>n.z===z&&at(+n.c)===z)?.c || pad(codes.find(n=>at(n)===z))
  return z+code
 })
 const tails=unique([...history.map(n=>n.tail),0,1,2,3,4,5,6,7,8,9]).slice(0,7).sort()
 const heads=formulas.find(f=>f[0]==='三头中特')[1](prior).t.split(' ')
 const headList=unique([...heads,'0头','1头','2头','3头','4头']).slice(0,3).sort()
 return {
  'tw-home':[group===domestic?'家禽':'野兽',...extras(z=>!group.includes(z))],
  b5:[last.z.repeat(3)],
  'tw-five':sevenPairs.slice(0,5),'tw-ladder':sevenPairs,'tw-six':sevenPairs.slice(0,6),
  'tw-tail':[last.tail+'尾'],
  'tw-sign':[nums[0].z.repeat(2)+'肖'],
  'tw-odd':[parity+'数',...extras(z=>codes.some(n=>at(n)===z&&n%2!==+last.c%2))],
  'tw-seven':tails.map(String),
  b2:headList
 }
}
function taiLine(section,values,period,r){
 const [id,title,verdict]=section
 if(id==='tw-ladder'||id==='tw-six')return taiPairs(id,values,period,r)
 const five=id==='tw-five',tail=id==='tw-tail',triple=id==='b5',second=id==='tw-sign'
 const combo=id==='tw-home'||id==='tw-odd',seven=id==='tw-seven'
 const special=r?.s
 let match=special,index=-1
 if(r){
  if(tail||triple||second){
   match=r.nums.find(n=>tail?n.tail+'尾'===values[0]:n.z===values[0][0])
   if(match)index=0
  }else if(combo){
   const group=id==='tw-home'?('牛马羊鸡狗猪'.includes(special.z)?'家禽':'野兽'):special.odd+'数'
   index=group===values[0]?0:values.indexOf(special.z)
  }else if(five)index=values.findIndex(pair=>pair[0]===special.z)
  else index=values.indexOf(seven?String(special.tail):special.head+'头')
 }
 const hit=index>=0,miss=r&&!hit
 if(miss&&!showAll)return ''
 const text=values.map((v,i)=>{
  const marked=i===index?'<mark>'+v+'</mark>':v
  return combo&&i===0?marked+'+':marked
 }).join(five?' ':'')
 const body=miss&&(tail||five)?'<s>'+text+'</s>':text
 const pick='<b class="tw-pick">'+(seven?'{':'【')+body+(seven?'}':'】')+'</b>'
 let result='待开'
 if(r){
  const n=match||special
  const label=tail||second?(match===special?'特开':'平开'):(five||seven?'特开':'开')
  result=tail&&miss?'未中':second&&miss?'未中':
   label+(tail?'':':')+'<strong>'+n.z+n.c+'</strong>'+(hit?verdict:'错')
 }
 const out='<span class="tw-result">'+result+'</span>'
 const name=triple||second?'平特一肖':title
 const left='<span>'+period+':'+name+'</span>'
 return '<div class="tw-line" data-state="'+(!r?'pending':hit?'hit':'miss')+'">'+left+
  (five?'<i aria-hidden="true">中</i>'+out+pick:pick+out)+'</div>'
}
function taiBooks(ready){
 const lines=taiSections.map(()=>[])
 for(let k=0;k<Math.min(ready.length,15);k++){
  const r=ready[k-1],next=taiIssue(windowFor(0,ready[k].scheduledAt).next)
  if(r?r.issue!==next:next<dueIssue)continue
  const prior=ready.slice(k,k+5).map(q=>q.nums)
  const picks=taiPicks(prior,+next.slice(0,4))
  taiSections.forEach((section,i)=>lines[i].push(taiLine(section,picks[section[0]],next.slice(-3)+'期',r)))
 }
 const legend='<div class="tw-key">家禽:牛.马.羊.鸡.狗.猪<br>野兽:鼠.虎.兔.龙.蛇.猴</div>'
 return taiSections.map(([id,title],i)=>'<section class="box tw-book" id="'+id+'"><h2>'+title+
  '<small>澳洲六合彩 · '+games[0].name+'</small></h2>'+lines[i].join('')+(id==='tw-home'?legend:'')+'</section>').join('')
}

function paintBooks(ready){
 const key=[tab,showAll,dueIssue,ready.map(q=>q.issue+q.nums.map(n=>n.c).join('')).join('|')].join('/')
 if(key===bookKey)return
 bookKey=key
 $('#bookTitle').textContent=games[tab].name+' '+issue(ready[0])
 $('#filters').style.display=ready.length?'grid':'none'
 all('[data-view]').forEach(b=>b.setAttribute('aria-pressed',showAll===(b.dataset.view==='all')))
 const catalog=$('#catalog'),books=$('#books')
 if(!ready.length){catalog.innerHTML='<p class="empty" style="grid-column:1/-1">暂无已公布资料</p>';books.innerHTML='';return}
 const set=ready.map(q=>q.nums)
 const priority=['单数双数','波色双选','三头中特','七肖一码','成语平特','平特一肖','二尾定胆','生肖接力','精准大小','六肖六码','七码围城','九肖精选','特尾双杀','波色反打','头尾卡位','合数定位','正码围猎','生肖移位','五肖中特','单双二肖','大小二肖','生肖对冲','绝杀二肖','平特二肖','头数精选','绝杀尾数']
 const list=priority.map(name=>formulas.find(f=>f[0]===name)).filter(Boolean)
 const extra=tab===0?taiSections:[]
 const retained=list.map(([name,calc],i)=>['b'+i,name,calc]).filter(([id])=>!extra.some(x=>x[0]===id))
 catalog.replaceChildren()
 books.innerHTML=(tab===0?taiBooks(ready):'')+retained.map(([id,name,calc])=>{
  const lines=[]
  for(let k=0;k<Math.min(ready.length,15);k++){
   if(tab===0){
    const target=taiIssue(windowFor(0,ready[k].scheduledAt).next)
    if(k?target!==ready[k-1].issue:target<dueIssue)continue
   }
   const pick=calc(set.slice(k)),r=ready[k-1]
   const ok=r&&pick.hit(r.s,r.nums)
   if(r&&!ok&&!showAll)continue
   const found=ok&&/平特|尾定胆/.test(name)?r.nums.find(n=>pick.hit(n,[n])):null
   const n=found||r?.s
   const period=r?issue(r):tab===0&&ready[0].scheduledAt?'第'+taiIssue(windowFor(0,ready[0].scheduledAt).next).slice(-3)+'期':'第'+String(new Date((ready[0].time||0)+28800000+86400000).toISOString().slice(5,10)==='01-01'?1:+ready[0].issue.slice(-3)+1).padStart(3,'0')+'期'
   lines.push(`<div class="bookrow"><span>${period.slice(1)}</span><b>${ok?'<mark>'+pick.t+'</mark>':pick.t}</b><strong>${n? n.z+n.c:'待开'}</strong><i>${r?ok?'准':'错':''}</i></div>`)
  }
  return `<section class="box" id="${id}"><h2>${name}<small>澳洲六合彩 · ${games[tab].name}</small></h2>${lines.join('')}</section>`
 }).join('')
}
let shown=tab,view='history'
function stamp(r){
 const pretty=t=>new Date(t+28800000).toISOString().slice(5,16).replace('T',' ')
 return '<small class="slotInfo">'+pretty(r.time)+'</small>'
}
function listRecords(){
 const data=completed(shown)
 $('#records h2 span').textContent=games[shown].name+' · '+({history:'历史开奖',trend:'走势统计',stats:'号码统计'})[view]
 all('#records nav a').forEach(a=>a.classList.toggle('on',a.hash==='#'+view))
 let t=''
 if(view==='history')t=data.map(r=>'<article>'+issue(r)+(shown===0?stamp(r):'')+balls(r)+'</article>').join('')
 if(view==='trend'){
  const counts=['红','蓝','绿'].map(c=>c+'波 '+data.filter(r=>r.s.color===c).length)
  t='<p class="empty">近 '+data.length+' 期 · '+counts.join('　')+'</p>'+data.map(r=>`<div class="trend"><span>${issue(r)}</span><b class="${r.s.color}">${r.s.z}${r.s.c}</b><span>${r.s.size}${r.s.odd}</span><span>${r.s.tail}尾</span></div>`).join('')
 }
 if(view==='stats') t='<p class="empty">全部 '+data.length+' 期 · 七码出现次数</p>'+Array.from({length:49},(_,i)=>{const a=attrs(i+1);return `<div class="trend"><b class="${a.color}">${a.c}</b><span>${a.color}波</span><span>${a.size}${a.odd}</span><strong>${data.filter(r=>r.nums.some(n=>n.c===a.c)).length} 次</strong></div>`}).join('')
 const body=$('#listing'),html=data.length?t:'<p class="empty">暂无已公布记录</p>'
 if(body.innerHTML!==html)body.innerHTML=html
}
function openRecords(mode,i){
 shown=i;view=mode;listRecords()
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
}
function message(t){clearTimeout(toastId);$('#msg').textContent=t;toastId=setTimeout(()=>$('#msg').textContent='',2800)}
async function get(url){
 try{return await fetchData(url)}
 catch(e){
  if(document.hidden||!url.startsWith('https://hcf.11666611.com/au-data/'))throw e
  await new Promise(resolve=>setTimeout(resolve,350))
  return fetchData(url)
 }
}
async function fetchData(url){
 const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),8500)
 try{
  const r=await fetch(url,{cache:'no-store',signal:ctrl.signal})
  if(!r.ok)throw Error(String(r.status))
  return await r.json()
 }finally{clearTimeout(timer)}
}
const root='https://789012.com'
async function refresh(manual=false){
 manualBooks.load(manual)
 if(busy)return
 busy=true
 if(manual)message('刷新中…')
 const request=get(root+games[1].url)
 const config=get(root+'/data/site-config.json').then(s=>{configure(s);XG26.apply(s)}).catch(()=>{})
 const xg=Promise.all([get(root+games[XG].url),config]).then(([feed])=>feed)
 const reads=[get(games[0].url),request,request,get(games[3].url),xg]
 const time=Periods.sync()
 await Promise.all([...reads.map(async(p,i)=>{
  try{
   const data=await p,a=parse(i,data)
   if(i===0&&data.game&&data.game!=='tw')throw Error('game')
   if(!a.length&&i!==XG&&(i!==0||!Array.isArray(data.history)||data.history.length>0&&rows[i].length))throw Error('invalid')
   rows[i]=a;source[i]=a.length?'':'待公布'
  }catch(e){
   if(i===3){
    try{const backup=parse(3,await get(root+'/data/omlhc9.json'));if(backup.length){rows[i]=backup;source[i]='';render();return}}catch{}
   }
   if(i===3&&!rows[i].length){
    try{rows[i]=parse(3,await get('./mo-snapshot.json'))}catch{}
   }
   source[i]=rows[i].length?'更新暂不可用，显示上次记录':i===0&&e.message==='404'?games[0].name+'待公布':'暂时无法更新'
  }
  render()
 }),config,time])
 busy=false;render()
 if(manual)message(source[tab]||'已刷新')
}
$('#gamebar').onclick=e=>{
 const b=e.target.closest('button');if(!b)return
 tab=Number(b.dataset.i);if(tab===0)manualBooks.load();try{history.replaceState(null,'','?game='+keys[tab])}catch{}render()
 window.scrollTo({top:0,behavior:'instant'})
}
$('#records h2 button').onclick=()=>dialog.close()
document.addEventListener('click',e=>{
 const btn=e.target.closest('a,button');if(!btn)return
 if(btn.hasAttribute('data-reload'))refresh(true)
 if(btn.hasAttribute('data-view')){showAll=btn.dataset.view==='all';paintAnalysis()}
 if(['#history','#trend','#stats'].includes(btn.hash)){
  e.preventDefault();openRecords(btn.hash.slice(1),btn.closest('dialog')?shown:Number(btn.dataset.history??tab))
 }
})
function scrollState(){
 const y=Math.max(0,scrollY)
 if(Math.abs(y-lastY)>6||y<25){document.body.classList.toggle('away',y>lastY&&y>50);lastY=y}
 document.body.classList.toggle('start',y<120)
 const target=['atlas','directory'].find(k=>$('#'+k).getBoundingClientRect().top<innerHeight*.4)||'top'
 all('#dock a').forEach(a=>a.classList.toggle('on',a.hash==='#'+target))
}
const atlasZone=new IntersectionObserver(entries=>{
 for(const e of entries)e.target.classList.toggle('onscreen',e.isIntersecting)
 document.body.classList.toggle('reading',!!document.querySelector('#signs.onscreen,#numbers.onscreen'))
})
;['#signs','#numbers'].forEach(s=>atlasZone.observe($(s)))
window.addEventListener('scroll',scrollState,{passive:true})
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
function motion(){all('.art').forEach(a=>a.classList.toggle('playing',!stop&&!document.hidden&&!reduced.matches&&a.dataset.visible==='1'))}
const observer=new IntersectionObserver(entries=>{entries.forEach(e=>e.target.dataset.visible=e.isIntersecting?'1':'0');motion()})
all('.art').forEach(a=>observer.observe(a))
reduced.addEventListener('change',motion)
$('#motion').onclick=()=>{stop=!stop;motion();$('#motion').textContent=stop?'▶':'Ⅱ';$('#motion').setAttribute('aria-label',stop?'播放动画':'暂停动画')}
document.addEventListener('visibilitychange',()=>{motion();if(!document.hidden)refresh()})


export function emblem(i){
 const petals=Array.from({length:5},(_,k)=>'<path transform="rotate('+k*72+' 16 16)" d="M16 16 C12 13 9 6 14 5 Q16 4 16 6 Q18 4 20 6 C22 9 18 14 16 16Z"/>').join('')
 const lotus='<path d="M16 21Q8 14 16 5Q24 14 16 21 M14 21Q5 20 5 11Q11 11 14 21 M18 21Q21 11 27 11Q27 20 18 21 M7 22Q16 24 25 22Q16 29 7 22"/>'
 return '<svg class="crest" aria-hidden="true" viewBox="0 0 32 32"><circle cx="16" cy="16" r="15"/><circle cx="16" cy="16" r="13" fill="none" stroke="#ffe995" stroke-width="1"/><g fill="white">'+(i%2?lotus:petals+'<circle cx="16" cy="16" r="3" fill="#ffe033"/>')+'</g></svg>'
}
const Periods=(function(){
 const delay=5*3600000
 let clock={},busy=null
 function sync(){
  if(busy)return busy
  busy=get('https://789012.com/data/tree-periods.json?t='+Date.now()).then(d=>{
   if(!d||!d.xa||!d.hk)return
   clock=d
  }).catch(()=>{}).finally(()=>{busy=null})
  return busy
 }
 function published(q,key){
  if(key==='xa'||key==='hk')return Number(clock[key]?.[q.issue])||0
  const t=Number(q.time)||Date.parse(q.publishedAt||'')
  return Math.max(t||0,Date.parse(q.visibleFrom||'')||0)
 }
 function split(source,mode,now=Date.now()){
  const key=typeof mode==='number'?keys[mode]:mode
  const rows=source.filter(q=>q&&/^\d{1,10}$/.test(q.issue)&&q.nums?.length===7)
  const ready=[],held=[]
  for(const q of rows){
   const start=published(q,key)
   if(start>0&&now>=start+delay)ready.push(q)
   else held.push(q)
  }
  const last=rows[0],start=last&&published(last,key)
  const waiting=!!last&&(!start||now<start+delay)
  const next=last?(waiting?+last.issue:key==='tw'&&last.scheduledAt?+taiIssue(windowFor(0,last.scheduledAt).next):(/^(xg|xa|hk|mo)$/.test(key)&&new Date((last.time||start||0)+28800000+86400000).toISOString().slice(5,10)==='01-01'?1:+last.issue+1)):0
  const label=next?String(next).slice(-3).padStart(3,'0')+'期':'下期'
  const until=start?new Date(start+delay+28800000).toISOString():''
  const status=waiting?(until?until.slice(5,10)+' '+until.slice(11,16)+' 公布':'等待核对时间'):'待开'
  return {ready,waiting,next,label,status,when:start?start+delay:0}
 }
 function pending(p,caption){
  const el=document.createElement('div')
  el.className='period-next'
  el.innerHTML='<b>'+p.label+'</b><span>'+caption+'</span><strong>'+p.status+'</strong>'
  return el.outerHTML
 }
 return {sync,split,published}
})()

const zodiac2026='马蛇龙兔虎牛鼠猪狗鸡猴羊'
const fiveElements=[[4,5,12,13,26,27,34,35,42,43],[8,9,16,17,24,25,38,39,46,47],[1,14,15,22,23,30,31,44,45],[2,3,10,11,18,19,32,33,40,41,48,49],[6,7,20,21,28,29,36,37]]
import {portrait as face} from './portraits.js?v=au25'
const blocks=list=>'<div class="tiles">'+list.map(n=>'<b class="'+attrs(n).color+'">'+attrs(n).c+'</b>').join('')+'</div>'
const table=[...zodiac2026].map((z,i)=>`<div><div class="kin">${z}${face(z)}<span>[冲${animals[(animals.indexOf(z)+6)%12]}]</span></div>${blocks([1,13,25,37,49].map(n=>n+i).filter(n=>n<=49))}</div>`).join('')
$('#chart').innerHTML=table
$('#elements').innerHTML=fiveElements.map((ns,i)=>`<div><strong>${'金木水火土'[i]}</strong>${blocks(ns)}</div>`).join('')
$('#signs').innerHTML=[...animals].map(z=>`<button type="button" data-sign="${z}">${face(z)}<span>${z} <b></b></span></button>`).join('')
$('#numbers').innerHTML=Array.from({length:49},(_,i)=>`<button type="button" class="${attrs(i+1).color}" data-num="${i+1}">${attrs(i+1).c}</button>`).join('')
const choices=games.map(()=>({z:null,n:1}))
let boundary=0
function paintAnalysis(){
 const p=Periods.split(rows[tab],tab),r=p.ready[0]
 boundary=p.waiting?p.when:0
 manualBooks.paint()
 if(tab!==0)paintBooks(p.ready)
 $('#stage').textContent=tab===0&&!current(0)?boardIssue(0)+' · 待公布':rows[tab].length?'第'+p.label+' · '+p.status:games[tab].name+' · 待公布'
 if(!r){$('#analysis').innerHTML='<p>'+(rows[tab].length?'等待首期资料公布':busy?'正在读取开奖…':'暂无已公布资料')+'</p>';return}
 const ratio=(k,v)=>{const count=r.nums.filter(n=>n[k]===v).length;return count+' : '+(7-count)}
 const a=r.s, stats=[['七码和值',r.nums.reduce((t,n)=>t+Number(n.c),0)],['大小比',ratio('size','大')],['单双比',ratio('odd','单')],['特码合数',a.sum]]
 $('#analysis').innerHTML=`<div class="reveal">${face(a.z)}<div><strong>${games[tab].name} · ${issue(r)} 特码</strong><div><b>${a.c}</b> ${a.z} / ${a.color}波</div></div><div class="badge"><strong>${a.size}${a.odd}</strong>${a.head}头 · ${a.tail}尾</div></div><div class="metrics">${stats.map(([name,v])=>'<div>'+name+'<b>'+v+'</b></div>').join('')}</div>`
}
function paintSigns(){
 const recent=completed(tab).slice(0,30).filter(r=>r.s.z!=='—')
 const z=choices[tab].z||recent[0]?.s.z
 $('#signCount').textContent=recent.length?'近 '+recent.length+' 期 · 特码出现次数':'暂无生肖记录'
 for(const b of document.querySelectorAll('#signs button')){
  b.setAttribute('aria-pressed',b.dataset.sign===z)
  b.querySelector('b').textContent=recent.length?recent.filter(r=>r.s.z===b.dataset.sign).length:'—'
 }
 const hits=recent.filter(r=>r.s.z===z)
 $('#hits').innerHTML=z?'<strong>'+z+'肖</strong>'+(hits.map(r=>`<span>${issue(r)} <b class="${r.s.color}">${r.s.c}</b></span>`).join('')||(recent.length?'所列期次中未出现':'暂无记录')):'暂无记录'
}
function paintNumber(){
 const n=attrs(choices[tab].n),list=completed(tab)
 const count=list.filter(r=>r.nums.some(q=>q.c===n.c)).length
 for(const b of document.querySelectorAll('#numbers button')) b.setAttribute('aria-pressed',Number(b.dataset.num)===choices[tab].n)
 $('#detail').innerHTML=`<b class="${n.color}">${n.c} · ${n.color}波</b>　${n.size}${n.odd}　${n.head}头${n.tail}尾　合数 ${n.sum}<small>点选号码查阅 · ${list.length?'在现有 '+list.length+' 期中出现 '+count+' 次':'暂无开奖记录'}</small>`
}
function paintAtlas(){paintAnalysis();paintSigns();paintNumber()}
$('#signs').onclick=e=>{const b=e.target.closest('button');if(b){choices[tab].z=b.dataset.sign;paintSigns()}}
$('#numbers').onclick=e=>{const b=e.target.closest('button');if(b){choices[tab].n=Number(b.dataset.num);paintNumber()}}


const isAU=true
const Layout=(()=>{
 const samples={
  line:['经典横排','单数双数','双数 + 鸡兔'],
  seal:['红字黄标','平特一肖','【虎虎虎】'],
  gold:['金底大字','七尾中特','0 1 2 4 5 6 8'],
  duo:['左右对照','家野对照','家禽 牛马羊鸡狗猪\n野兽 鼠虎兔龙蛇猴'],
  six:['六肖双行','六肖对照','羊36 鼠43 狗21 猴23 鸡22 龙15'],
  ladder:['分层对照','精选一肖一码','七肖 羊猴马蛇鸡龙虎\n五肖 羊猴马蛇鸡\n三肖 羊猴马'],
  chips:['彩色圆签','五肖五码','猴11 虎17 鸡10 牛18 猪08'],
  grid:['蓝框宫格','头尾对照','一头 二头 三头 四头'],
  verse:['诗句居中','生肖诗','月上柳梢头\n人约黄昏后'],
  note:['自由段落','本期资料','可自由填写多行文字\n保留换行和段落']
 }
 function el(tag,cls,str){
  const e=document.createElement(tag)
  if(cls)e.className=cls
  if(str!=null)e.textContent=str
  return e
 }
 function row(style,r){
  const item=el('div','manualRow mr-'+style)
  const meta=el('div','mr-meta')
  if(r.issue)meta.append(el('span','mr-period',r.issue))
  const body=el('div','mr-text')
  const out=el('div','mr-out',r.result)
  if(r.state)out.append(el('span','mr-status',r.state))
  const parts=['six','chips','grid'].includes(style)?r.body.trim().split(/[\s、,，.。]+/u):['duo','ladder'].includes(style)?r.body.split('\n'):null
  if(parts)for(const s of parts.filter(Boolean))body.append(el('span','mr-unit',s))
  else for(const s of r.body.split(/(【[^【】\n]+】)/u))body.append(s.startsWith('【')&&s.endsWith('】')?el('mark','',s):document.createTextNode(s))
  if(['line','gold','seal'].includes(style)){
   if(r.issue)item.append(meta)
   item.append(body)
   if(out.textContent)item.append(out)
  }else{
   if(out.textContent)meta.append(out)
   if(meta.childElementCount)item.append(meta)
   item.append(body)
  }
  return item
 }
 return {samples,row,el}
})()

// Manual Taiwan materials are independent of the draw refresh and other games.
// Archived rows retain the imported markup. New manual entries use the same
// section structure without deriving any result from the drawing feed.
function auRow(b,r){
 const {el}=Layout
 const id=b.id,period=r.issue||'',state=r.state||'',result=r.result||''
 const hit=['准','中','对'].includes(state),miss=['错','未中'].includes(state)
 const fallback=()=>Layout.row(b.style,r)
 if(!b.original||b.style!==b.original)return fallback()
 const names={'tw-home':'家野',b5:'平特一肖','tw-five':'五肖五码','tw-tail':'平特一尾','tw-sign':'平特一肖','tw-odd':'单双','tw-seven':'七尾中特',b2:'三头中特'}
 const body=r.body.trim()
 const block=el('div','tw-line')
 block.dataset.state=hit?'hit':miss?'miss':'pending'
 const text=body.replace(/^(?:【([\s\S]*)】|\{([\s\S]*)\})$/,(_,x,y)=>x??y)
 const bits=text.split(/[\s、,，.。]+/u).filter(Boolean)
 const match=result.match(/([鼠牛虎兔龙蛇马羊猴鸡狗猪])(\d{2})/)
 const add=(parent,v,marked)=>parent.append(marked?el('mark','',v):document.createTextNode(v))
 const out=el('span','tw-result')
 if(match){
  out.append(result.slice(0,match.index),el('strong','',match[0]),result.slice(match.index+match[0].length))
 }else out.append(result)
 if(state&&result!==state)out.append(state)
 if(id==='tw-six'){
  block.className='tw-pairs'
  const center=el('b','')
  bits.forEach((v,i)=>{
   if(i)center.append(i===3?el('br',''):'.')
   if(hit&&match&&v[0]===match[1]){
    add(center,v[0],true);add(center,v.slice(1),v===match[0])
   }else center.append(v)
  })
  out.className=''
  block.append(el('span','',period),center,out)
 }else if(id==='tw-ladder'){
  const lines=body.split('\n')
  const tiers=lines.slice(0,3).map(s=>s.match(/^([七五三]肖[:：]?)\s*(\S+)\s+([⑦⑤③]码[:：]?)\s*(\S+)$/))
  if(lines.length!==4||tiers.some(v=>!v))return fallback()
  block.className='tw-pairs'
  for(const [,z,a,m,c] of tiers){
   const row=el('div','tier'),left=el('span','',z),right=el('span','',m)
   left.append(el('b','',a));right.append(el('b','',c));row.append(left,right);block.append(row)
  }
  const end=el('div','choice',period+' 精选一肖一码')
  end.append(el('b','',lines[3]),out.textContent);block.append(end)
 }else if(Object.hasOwn(names,id)){
  const pick=el('b','tw-pick'),seven=id==='tw-seven',five=id==='tw-five'
  block.append(el('span','',(period?period+':':'')+names[id]))
  pick.append(seven?'{':'【')
  const inner=miss&&(five||id==='tw-tail')?el('s',''):pick
  if(five){
   bits.forEach((v,i)=>{if(i)inner.append(' ');add(inner,v,hit&&match&&v[0]===match[1])})
  }else if(hit&&match&&(seven||id==='b2')){
   const value=seven?match[2][1]:match[2][0]+'头'
   for(const v of text.split(seven?/(\d)/:/(\d头)/))add(inner,v,v===value)
  }else add(inner,text,hit&&['b5','tw-sign','tw-tail'].includes(id))
  if(inner!==pick)pick.append(inner)
  pick.append(seven?'}':'】')
  if(five){
   const seal=el('i','','中');seal.setAttribute('aria-hidden','true')
   block.append(seal,out,pick)
  }else block.append(pick,out)
 }else if(/^b\d+$/.test(id)){
  block.className='bookrow'
  const center=el('b','')
  add(center,body,hit)
  block.append(el('span','',period),center,el('strong','',result||(state==='待开'?state:'')),el('i','',state==='待开'?'':state))
 }else return fallback()
 return block
}

const manualBooks=(()=>{
 const {el}=Layout
 let data=null,error=false,key='',loading=false,stamp=0
 function original([tag,cls,children]){
  const n=el(['div','span','i','b','mark','s','strong','br'].includes(tag)?tag:'span',cls)
  for(const child of children)n.append(typeof child==='string'?document.createTextNode(child):original(child))
  return n
 }
 function paint(){
  const shown=tab===0,version=[shown,data?.version,error,showAll].join('/')
  if(version===key)return
  key=version
  const catalog=$('#catalog'),books=$('#books'),filters=$('#filters')
  if(!shown){
   if(isAU){bookKey='';return}
   filters.style.display='none';catalog.replaceChildren(el('p','empty','资料待公布'));books.replaceChildren()
   return
  }
  const blocks=(data?.blocks||[]).filter(b=>!['六肖六码','二尾定胆','生肖接力','头尾卡位','合数定位','正码围猎','生肖移位','五肖中特'].includes(b.title.trim()))
  $('#bookTitle').textContent=games[0].name
  filters.style.display=blocks.some(b=>b.rows.some(r=>['准','中','对','错','未中'].includes(r.state)))?'grid':'none'
  all('#filters button').forEach(b=>b.setAttribute('aria-pressed',showAll===(b.dataset.view==='all')))
  catalog.replaceChildren();books.replaceChildren()
  if(!blocks.length)catalog.append(el('p','empty',data?'资料待公布':error?'资料暂时无法读取':'正在读取资料…'))
  for(const b of blocks){
   const section=el('section','box manualBook'+(isAU&&/^(tw-|b5$|b2$)/.test(b.id)?' tw-book':''))
   section.id=b.id
   const title=el('h2','')
   title.append(el('span','',b.title),el('small','',(isAU?'澳洲六合彩':'王中王')+' · '+games[0].name))
   section.append(title)
   for(const r of b.rows){
    if(!showAll&&['错','未中'].includes(r.state))continue
    if(isAU&&r.legacy&&b.style===b.original){
     const old=original(r.legacy)
     old.dataset.state=['未中','错'].includes(r.state)?'miss':r.state==='待开'?'pending':'hit'
     section.append(old)
    }else section.append(auRow(b,r))
   }
   if(section.children.length===1)section.append(el('p','empty','本栏暂无命中记录'))
   if(b.id==='tw-home')section.append(el('div','tw-key','家禽 牛马羊鸡狗猪　野兽 鼠虎兔龙蛇猴'))
   books.append(section)
  }
 }
 async function load(force=false){
  if(loading||document.hidden||(!force&&(tab!==0||Date.now()-stamp<25000)))return
  loading=true;stamp=Date.now()
  try{
   const d=await get('https://hcf.11666611.com/au-data/tw-books.json?t='+stamp)
   if(!Array.isArray(d.blocks)||!Number.isInteger(d.version))throw Error()
   if(!data||d.version>=data.version)data=d
   error=false
  }catch{error=true}
  finally{loading=false;if(tab===0)paint()}
 }
 return {load,paint}
})()


XG26.watch(render,refresh)
render();scrollState();refresh();setInterval(tick,1000);setInterval(()=>{if(!document.hidden)refresh()},30000);if(location.hash==='#history')openRecords('history',params.get('game')==='mo'?3:tab);

