// 岛屿生肖徽章
const beasts='鼠牛虎兔龙蛇马羊猴鸡狗猪'
const ink='#482638',white='#fff0cf'
const pigments=['#98bbcb','#d58a4a','#ffad2f','#fff5df','#31b6a1','#93c949','#bb6946','#fff1ca','#bd6c3d','#fff0be','#e9a351','#f59a97']
const ears=[
 '<circle cx="20" cy="27" r="14"/><circle cx="20" cy="27" r="8" fill="#f7a79c"/>',
 '<path fill="#ffdd96" d="M37 37Q9 38 12 13Q23 28 34 21Z"/><ellipse cx="19" cy="43" rx="13" ry="8"/>',
 '<circle cx="22" cy="30" r="12"/><circle cx="22" cy="30" r="6" fill="#502738"/>',
 '<ellipse cx="34" cy="30" rx="10" ry="25" transform="rotate(-15 34 30)"/><ellipse cx="34" cy="26" rx="5" ry="16" fill="#f29b94" transform="rotate(-15 34 30)"/>',
 '<path fill="#ffcd54" d="M36 33L22 11L22 23L10 18L24 38Z"/>',
 '<path fill="#ffda62" d="M50 6L42 21L50 32Z"/>',
 '<path d="M35 40Q9 27 26 7L43 27Z"/>',
 '<circle cx="23" cy="33" r="14" fill="#d59349"/><circle cx="21" cy="33" r="6" fill="#ffd584"/>',
 '<circle cx="19" cy="51" r="12"/><circle cx="19" cy="51" r="7" fill="#ffd399"/>',
 '<path fill="#ec4236" d="M50 33Q20 30 33 13Q42 6 50 16Z"/>',
 '<path fill="#743e27" d="M36 29Q2 19 11 64L24 69Z"/>',
 '<path d="M40 34L17 15Q12 47 26 45Z"/>'
]
function pair(path){return path+'<g transform="translate(100 0) scale(-1 1)">'+path+'</g>'}
export function portrait(z){
 const i=beasts.indexOf(z)
 if(i<0)return ''
 const color=pigments[i],y=i===3?61:54
 const muzzle=i===11||i===1?'<ellipse cy="70" cx="50" rx="19" ry="12" fill="#fca499"/><path stroke-width="5" d="M43 68v3M57 68v3"/>':i===9?'<path d="M38 65L51 58L62 65L50 77Z" fill="#f29e29"/>':'<ellipse cx="50" cy="69" rx="18" ry="12" fill="'+white+'" stroke="none"/><path d="M45 64Q50 61 55 64L50 68Z" fill="'+ink+'"/><path fill="none" d="M43 72Q47 76 50 70Q54 76 57 72"/>'
 const extra=[
 '<path d="M46 75v6h8v-6" fill="white"/>','<path d="M28 33Q35 18 58 26L49 40Z" fill="#72422a"/>',
 '<path fill="#5e322d" d="M45 24h10l-5 19M29 30l10 10-13-3M71 30L61 40l13-3M20 53l9 5-8 2M80 53l-9 5 8 2"/>','',
 '<path d="M40 31L50 15L60 31L50 43Z" fill="#ffb834"/>','<path d="M50 74v10l-4 4m4-4 4 4" fill="none" stroke="#e64540" stroke-width="4"/>',
 '<path d="M34 38Q36 8 69 26L46 44L47 35Z" fill="#693732"/>',
 '<path d="M26 39Q19 18 40 22Q50 9 61 22Q82 20 74 39Q65 47 58 40Q48 51 42 40Q34 46 26 39Z"/>',
 '<path d="M50 43C25 20 13 69 41 73H59C87 69 75 20 50 43Z" fill="#ffda91" stroke="none"/>',
 '<ellipse cx="50" cy="19" rx="9" ry="14" fill="#f34d40"/>',
 '<ellipse cx="34" cy="53" rx="11" ry="14" fill="#a05830" stroke="none"/>',''
 ][i]
 return `<svg class="coin" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48" fill="#075063" stroke="#fac463" stroke-width="4"/><circle cx="50" cy="50" r="43" fill="none" stroke="#ffe0a0" stroke-width="3" stroke-dasharray="2 6"/><g stroke="${ink}" stroke-width="2.3" stroke-linejoin="round" stroke-linecap="round" fill="${color}">${pair(ears[i])}<ellipse cx="50" cy="${y}" rx="${i===6?26:32}" ry="${i===3?26:31}"/>${extra}${pair('<ellipse cx="35" cy="54" rx="4" ry="6" fill="'+ink+'"/><circle cx="36" cy="52" r="2" fill="white" stroke="none"/><ellipse cx="29" cy="63" rx="5" ry="3" fill="#f9756c" opacity=".7" stroke="none"/>')}${muzzle}</g></svg>`
}
