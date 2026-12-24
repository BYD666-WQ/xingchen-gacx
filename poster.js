// 海岸线、山岚、列车与天灯分别绘制。静态帧也是完整的海报。
const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const grad=(k,a,b)=>`<linearGradient id="${k}" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`
const cloud='<path d="M0 0h100m-88-6h59m-25-6h60" stroke="#fff0b4" stroke-width="3" stroke-linecap="round" opacity=".5"/>'
const tower=`<g transform="translate(482,8)"><path stroke="#163453" stroke-width="2" d="M0 36V1"/><circle r="2" fill="gold"/><path fill="#165267" d="M-19 150L-9 103V26H9V103L19 150Z"/>
${many(8,i=>`<g transform="translate(0,${24+i*12})"><path fill="#073e58" d="M-15 0H15L11 12H-11Z"/><path fill="#238389" d="M-14 1H1V11H-10Z"/><path stroke="#ffe88e" d="M-15 0H15M-9 4H-3M4 7H10"/></g>`)}
<path d="M-22 146L-14 119H14L22 146Z" fill="#11455c"/><circle cy="127" r="5" fill="#ffd679"/></g>`
const lantern=`<path d="M0 21V39M-2 26V36M2 26V36" stroke="#ffbc50" stroke-width="1.8"/><path fill="#7c2016" d="M-8-23H8V23H-8Z"/><ellipse rx="17" ry="20" fill="url(#lamp)" stroke="#ffdf7e"/><ellipse rx="9" ry="20" fill="none" stroke="#ffe598"/><path d="M-9-19H9M-9 19H9" stroke="#ffe57f" stroke-width="4"/>`
const carriage=`<path fill="#b41f2b" stroke="#672833" d="M1 22V6Q1 2 4 2H57Q61 3 61 9V22Z"/><rect x="1" y="6" width="60" height="10" fill="#ffedb6"/><path stroke="#fff2af" d="M1 19H61"/>${many(7,i=>`<rect x="${5+i*8}" y="7" width="6" height="7" rx="1" fill="#183547"/>`)}<path d="M6 24H57" stroke="#172738" stroke-width="4"/>`
export const coast=`<svg viewBox="0 0 640 220" aria-hidden="true">
<defs>${grad('sky','#18588a','#f69f7c')}${grad('sea','#50c4ba','#123c66')}${grad('lamp','#dc2520','#ffb331')}
<linearGradient id="mist"><stop stop-color="#052544"/><stop offset=".4" stop-color="#092f50" stop-opacity=".93"/><stop offset=".76" stop-color="#154572" stop-opacity="0"/></linearGradient>
<radialGradient id="halo"><stop stop-color="#ffefa9"/><stop offset=".55" stop-color="#ffb365" stop-opacity=".82"/><stop offset="1" stop-color="#ffa887" stop-opacity="0"/></radialGradient>
</defs><path fill="url(#sky)" d="M0 0H640V220H0Z"/>
<circle cx="506" cy="96" r="164" fill="url(#halo)"/><circle cx="506" cy="96" r="63" fill="#ffdd85"/>
<g class="wind"><g transform="translate(320 61)">${cloud}</g><g transform="translate(541 82)">${cloud}</g></g>
<path d="M170 140L296 77L346 114L389 89L450 137L514 101L539 115L594 75L640 100V170H170" fill="#887483"/>
<path d="M190 125L240 81L332 140L408 112L489 157L578 109L640 61V175H190" fill="#395977"/>
${many(24,i=>{let h=13+i*27%44;return `<g transform="translate(${312+i*14} ${160-h})"><rect width="15" height="${h}" fill="${['#126674','#154461','#227582'][i%3]}"/><path stroke="#ffdb84" stroke-dasharray="2 4" stroke-width="3" d="M5 3v${h}M10 5v${h-5}"/></g>`})}
${tower}<path d="M0 153H640V220H0Z" fill="url(#sea)"/>
<g class="ripples">${many(24,i=>`<path d="M${300+i*43%338} ${155+i*17%53}h${5+i%4*7}" stroke="#ffeeb3" stroke-width="2" opacity=".7"/>`)}</g>
<g transform="translate(340 191)"><path stroke="#17283e" stroke-width="6" d="M0 0H320"/>${many(7,i=>`<path d="M${i*50} 32V0h50v32q-25-47-50 0" fill="#122c43"/>`)}</g>
<g class="train">${many(3,i=>`<g transform="translate(${i*64} 162)">${carriage}</g>`)}<path d="M0 177l-58 10H0" fill="#fffec8" opacity=".5"/><circle cy="179" r="3" fill="#fff9ba"/></g>
<path fill="#043a50" d="M585 220L640 131V220ZM0 220V94L260 111L419 220Z"/>
${many(17,i=>`<path transform="translate(${277+i*8},${108+6*i}) scale(${1-i*.028})" fill="#062e47" d="M0 -43L-12-12H-6L-17 8H-6L-20 22H20L6 8H17L6-12H12Z"/>`)}
<rect width="640" height="220" fill="url(#mist)"/>
<path d="M292 0Q480 71 658-10" stroke="#472e32" stroke-width="2" fill="none"/>
${[356,410,565,614].map((x,i)=>`<g transform="translate(${x} ${[20,29,23,9][i]}) scale(${[.74,.48,.77,1.2][i]})"><g class="sway" style="animation-delay:-${i*.64}s"><path stroke="#613628" stroke-width="2" d="M0 0V24"/><g transform="translate(0 43)">${lantern}</g></g></g>`).join('')}
${many(4,i=>`<g transform="translate(${334+i*73} 136) scale(.3)"><g class="rise" style="animation-delay:-${i*1.8}s">${lantern}</g></g>`)}
<path d="M535 59q6-4 10 3q3-7 10-6m-25 14q5-3 9 2q3-6 7-4" stroke="#6e4131" fill="none" stroke-width="2"/></svg>`
const cards=[
`<rect x="24" y="24" width="84" height="64" rx="8" fill="#512939"/><rect x="21" y="19" width="84" height="64" rx="8" fill="#fff1be"/><path fill="#b83224" d="M21 25H105V40H21Z"/><text x="63" y="72">28</text><g class="flip"><rect x="21" y="40" width="84" height="43" rx="5" fill="#ffdf89"/><text x="63" y="72">27</text></g><path d="M39 15V30M87 15V30" stroke="#ffce6f" stroke-width="8" stroke-linecap="round"/><circle cx="95" cy="72" r="20" fill="#8b251c"/><path class="hand" stroke="white" stroke-width="4" d="M95 58V72L105 77"/>`,
`<path d="M11 29Q37 19 64 36Q91 19 117 29V84Q90 74 64 91Q38 74 11 84Z" fill="#d18034" stroke="#ffdd80" stroke-width="3"/>${[0,1].map(i=>`<g transform="translate(64 0) scale(${i?1:-1} 1)"><path fill="#fff1be" d="M0 29Q28 9 49 18V76Q28 70 0 86Z"/><path stroke="#aa6b3a" stroke-width="3" d="M8 38Q24 28 40 30M8 49Q24 39 40 41M8 60Q24 50 40 52"/></g>`).join('')}<path class="turn" fill="#ffcf6b" d="M64 29Q90 9 113 18V76Q90 70 64 86Z"/><path fill="#e54432" d="M83 18L94 16V53L89 47L83 53Z"/>`,
`<path d="M10 80H118" stroke="#ffdd95" stroke-width="4"/>${many(4,i=>`<rect class="bar" style="animation-delay:${i*.17}s" x="${19+i*24}" y="${64-i*12}" width="15" height="${14+i*12}" fill="#ffcd64" rx="2"/>`)}<path class="trace" d="M13 53L43 28L66 37L105 8M85 10L105 8L102 25" fill="none" stroke="#fff6ca" stroke-width="5"/>`,
`<circle cx="64" cy="51" r="41" fill="#143654" stroke="#ffcf6d" stroke-width="5"/>${many(12,i=>`<path d="M64 14V21" stroke="#ffcf6d" stroke-width="3" transform="rotate(${i*30} 64 51)"/>`)}<g class="needle"><path fill="#ff6346" d="M64 15L75 51H53Z"/><path fill="#fff1c8" d="M64 87L75 51H53Z"/><circle cx="64" cy="51" r="6" fill="#efac43"/></g>`]
export const doors=cards.map((s,i)=>`<a href="#${['history','directory','trend','atlas'][i]}"><svg aria-hidden="true" viewBox="0 0 128 102">${s}</svg>${['历史开奖','资料大全','走势统计','号码图鉴'][i]}</a>`).join('')

