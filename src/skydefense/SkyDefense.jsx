import React,{useEffect,useRef,useState} from 'react'
import {W,H,PATH,PADS,TOWERS,WAVES,atDistance,fresh,act,tick,upgradeCost,sellValue} from './engine.mjs'
import './sky.css'

const route=PATH.map(p=>p.join(',')).join(' ')
const list=Object.entries(TOWERS)
function Tower({kind,level=1}){
  const {color}=TOWERS[kind]
  return <g stroke={color} strokeWidth="2" strokeLinejoin="round">
    <path d="M-15 11L0 4 15 11 0 20Z" fill="#142738"/>
    {kind==='bolt'?<><path d="M-7 10V-8H7V10L0 14Z" fill="#7d574e"/><path d="M-14 -7Q0 -25 14 -7M-14 -7H14M0 -5V-20" fill="none"/><circle cy="-7" r="3" fill={color}/></>:kind==='frost'?<><path d="M-8 11L-4 -9H4L8 11Z" fill="#336777"/><path d="M0 -11L-3 -24 3 -24ZM0 -11L13 -14 13 -8ZM0 -11L3 2 -3 2ZM0 -11L-13 -8 -13 -14Z" fill={color}/><circle cy="-11" r="3" fill="#edf9ff"/></>:<><path d="M-9 8L-11 -10 0 -26 12 -10 8 7 0 13Z" fill="#714b9e"/><path d="M0 -26L0 13M-11 -10L0 -5 12 -10" fill="none"/><circle cy="-7" r="2" fill="#fff"/></>}
    {Array.from({length:level},(_,i)=><circle key={i} cx={i*6-(level-1)*3} cy="23" r="1.7" fill={color}/>)}
  </g>
}
function Aircraft({e}){
 const [x,y,angle]=atDistance(e.d)
 const size=e.kind==='flagship'?1.7:e.kind==='hull'?1.2:.9
 return <g transform={`translate(${x},${y}) scale(${size})`}>
   <g transform={`rotate(${angle})`} stroke={e.slow?'#acfcff':e.color} strokeWidth="1.6">
    <path d="M-18 1L-25 -4M-17 5L-24 9" stroke="#fff0ad" opacity=".67"/>
    <path d={e.kind==='swarm'?'M-13 0Q-12 -14 1 -10L16 0 1 10Q-12 14 -13 0Z':e.kind==='scout'?'M-16 -8L1 -3 17 0 1 3 -16 8 -8 0Z':'M-18 -7L-3 -11 12 -7 18 0 12 7 -3 11 -18 7Z'} fill={e.kind==='swarm'?'#4e4c86':'#733d50'}/>
    <path d="M-6 0L4 -2 10 0 4 2Z" fill={e.color}/>
   </g>
   <rect x="-13" y="-17" width="26" height="3" rx="1.5" fill="#142132"/>
   <rect x="-13" y="-17" width={26*e.hp/e.max} height="3" rx="1.5" fill={e.slow?'#acfcff':e.color}/>
 </g>
}
export default function SkyDefense({onExit,onComplete}){
 const [s,set]=useState(fresh), [kind,choose]=useState('bolt'),[selected,select]=useState(null), [paused,pause]=useState(false),[speed,setSpeed]=useState(1),[tip,setTip]=useState('')
 const won=useRef(false)
 useEffect(()=>{
   if(s.phase!=='battle'||paused) return
   const id=setInterval(()=>set(tick),125/speed)
   return ()=>clearInterval(id)
 },[s.phase,paused,speed])
 useEffect(()=>{if(s.phase==='won'&&!won.current){won.current=true;onComplete?.()}},[s.phase,onComplete])
 const run=(action)=>set(state=>act(state,action))
 const restart=()=>{set(fresh());choose('bolt');select(null);pause(false);setSpeed(1);setTip('')}
 const padClick=(pad)=>{
   if(!['ready','battle'].includes(s.phase))return
   select(pad)
   if(!s.towers[pad]&&s.coins>=TOWERS[kind].cost){run({type:'build',pad,kind});setTip(`${pad+1}번 발판에 ${TOWERS[kind].name} 설치`)}
   else if(!s.towers[pad])setTip('건설에 필요한 구름석이 부족합니다.')
   else setTip(`${pad+1}번 발판 선택`)
 }
 const active=s.towers[selected], phase=s.phase, def=TOWERS[kind], current=WAVES[s.wave]
 const onKeyDown=e=>{
   if(e.altKey||e.ctrlKey||e.metaKey||e.repeat) return
   if(['1','2','3'].includes(e.key)){choose(list[Number(e.key)-1][0]);e.preventDefault()}
   if(e.key.toLowerCase()==='p'&&phase==='battle'){pause(p=>!p);e.preventDefault()}
 }
 return <section className="skyd-game" aria-label="구름 방벽" onKeyDown={onKeyDown} tabIndex={-1}>
   <header className="skyd-head"><div><div className="skyd-eyebrow">SKY ISLES · LIGHTHOUSE WATCH</div><h1>구름 방벽</h1><p>구름 바다를 가로지르는 비행선에게서 등대를 지키세요.</p></div><button type="button" className="skyd-ghost" onClick={onExit}>← 구름섬 지도</button></header>
   <div className="skyd-hud" aria-label="전황">
    <div><small>등대 내구도</small><b><span aria-hidden="true">✦</span> {s.life}/12</b></div><div><small>구름석</small><b><span aria-hidden="true">◆</span> {s.coins}</b></div><div><small>격추</small><b>{s.kills}</b></div><div><small>방어 완료</small><b>{s.cleared}/{WAVES.length}</b></div>
   </div>
   <div className="skyd-grid">
   <div className="skyd-play">
   <figure className="skyd-stage" aria-label="왼쪽 입구에서 오른쪽 등대로 이어지는 항로와 설치 발판 10개">
   <svg viewBox={`0 0 ${W} ${H}`} role="presentation" aria-hidden="true" className="skyd-svg">
      <defs>
       <linearGradient id="skyd-sky" x2="0" y2="1"><stop stopColor="#191d3d"/><stop offset=".62" stopColor="#35436c"/><stop offset="1" stopColor="#736687"/></linearGradient>
       <linearGradient id="skyd-stone" x2="0" y2="1"><stop stopColor="#344664"/><stop offset="1" stopColor="#161e3e"/></linearGradient>
       <linearGradient id="skyd-grass" x2="0" y2="1"><stop stopColor="#6aa1a3"/><stop offset="1" stopColor="#355374"/></linearGradient>
       <radialGradient id="skyd-light"><stop stopColor="#fff7b9" stopOpacity=".65"/><stop offset="1" stopColor="#fff7b9" stopOpacity="0"/></radialGradient>
       <pattern id="skyd-stars" width="103" height="89" patternUnits="userSpaceOnUse"><circle cx="15" cy="21" r="1" fill="#bbcce8"/><circle cx="78" cy="56" r=".8" fill="#f4d6a3"/><path d="M48 73v6m-3-3h6" stroke="#9aaedb" opacity=".7"/></pattern>
      </defs>
      <rect width={W} height={H} fill="url(#skyd-sky)"/><rect width={W} height={H} fill="url(#skyd-stars)" opacity=".53"/>
      <circle cx="765" cy="94" r="96" fill="url(#skyd-light)" opacity=".53"/><circle cx="765" cy="94" r="53" fill="#eed3ad" opacity=".65"/>
      <path d="M817 109Q756 145 723 73a53 53 0 0 0 94 36" fill="#e9b5ad" opacity=".59"/>
      {[[-80,75,.9],[210,51,.62],[480,29,.75],[707,157,1.14],[52,407,1],[409,471,1.45],[784,447,1]].map(([x,y,q],i)=><g key={i} transform={`translate(${x} ${y}) scale(${q})`} fill={i<4?'#8995b5':'#ccb3cb'} opacity={i<4?.33:.26}><path d="M0 38Q11 19 34 27 51 3 75 16 105 -4 124 25 158 15 179 34 213 31 224 44H0Z"/><path d="M38 48H193M77 54H144" fill="none" stroke="#d9c7e2" strokeWidth="2" opacity=".45"/></g>)}
      {[[97,190,.95],[236,365,1.17],[474,162,1.13],[670,326,.93],[821,273,1.05]].map(([x,y,q],i)=><g key={i} transform={`translate(${x} ${y}) scale(${q})`}>
       <path d="M-82 3L-52 45 -20 55 9 109 29 73 63 59 114 9Z" fill="url(#skyd-stone)" stroke="#8190ab" strokeWidth="2"/>
       <path d="M-52 44L-22 17 -20 55 9 109M9 109L21 24 29 73M63 58L59 8" fill="none" stroke="#697a9c" strokeWidth="2" opacity=".6"/>
       <path d="M-81 4L-50 -20 10 -30 72 -15 115 9 71 36 14 43 -44 31Z" fill="url(#skyd-grass)" stroke="#a3d6c3" strokeWidth="2"/>
       <path d="M-53 7L-11 -8 27 -9M46 23L72 14M-12 26L14 30" fill="none" stroke="#c5dbba" opacity=".4"/>
       {[[-44,-11],[58,-16],[-25,15]].map(([a,b],j)=><g key={j} transform={`translate(${a},${b})`}><path d="M0 5v-12" stroke="#c0bb9e" strokeWidth="2"/><path d="M-7 -4L0 -20 7 -4 0 0Z" fill="#234662" stroke="#91c7bf"/></g>)}
      </g>)}
      <polyline points={route} fill="none" stroke="#15263e" strokeWidth="31" strokeLinejoin="round" opacity=".77"/>
      <polyline points={route} fill="none" stroke="#86bfd1" strokeWidth="26" strokeLinejoin="round" opacity=".23"/>
      <polyline points={route} fill="none" stroke="#e4edc9" strokeWidth="2" strokeDasharray="5 12" strokeLinejoin="round" opacity=".72"/>
      <g transform="translate(888,247)"><circle cy="-51" r="95" fill="url(#skyd-light)"/><path d="M-31 12L0 -2 31 12 0 26Z" fill="#32566e" stroke="#bfd4cf" strokeWidth="2"/><path d="M-15 10L-10 -50H10L15 10 0 18Z" fill="#e8d3ad" stroke="#5a5c77" strokeWidth="2"/><path d="M-12 -17L13 -7V2L-14 -8Z" fill="#9e6070"/><path d="M-14 -53L0 -71 14 -53Z" fill="#a36f80" stroke="#e9cba7" strokeWidth="2"/><path d="M-11 -55H11V-42H-11Z" fill="#f6d888" stroke="#f9efbd" strokeWidth="2"/><path d="M-3 11V0Q0 -5 3 0V13" fill="#26334e"/></g>
      {PADS.map(([x,y],i)=><g key={i} transform={`translate(${x} ${y})`}><path d="M-24 6L0 -8 24 6 0 23Z" fill="#273e56" stroke={selected===i?'#ffe7a6':'#88bdc3'} strokeWidth={selected===i?3:1.5}/>{s.towers[i]?<Tower {...s.towers[i]}/>:<path d="M-6 7H6M0 1V13" stroke="#c6e4df" strokeWidth="2"/>}</g>)}
      {selected!==null&&<circle cx={PADS[selected][0]} cy={PADS[selected][1]} r={active?TOWERS[active.kind].range+(active.level-1)*15:def.range} stroke="#f9e9b5" strokeWidth="2" strokeDasharray="4 8" fill="none" opacity=".43"/>}
      {s.enemies.filter(e=>e.hp>0).map(e=><Aircraft key={e.id} e={e}/>)}
      {s.fx.map((f,i)=>f.kind==='pulse'?<rect key={i} width={W} height={H} fill="#bcfaff" opacity={f.ttl*.026}/>:f.kind==='pop'?<circle key={i} cx={f.x} cy={f.y} r={21-f.ttl*2} fill="none" stroke={f.color} opacity={f.ttl/6} strokeWidth="2"/>:<g key={i}><path d={`M${f.x} ${f.y-10}L${f.a} ${f.b}`} stroke={f.color} strokeWidth={f.kind==='bolt'?3:2} opacity={Math.min(1,f.ttl*.22)}/>{f.kind==='prism'&&<circle cx={f.a} cy={f.b} r={47-f.ttl*4} stroke={f.color} opacity={f.ttl/8} fill="none" strokeWidth="3"/>}</g>)}
   </svg>
   {PADS.map(([x,y],i)=><button key={i} type="button" className="skyd-pad" style={{left:`${x/W*100}%`,top:`${y/H*100}%`}} aria-label={`${i+1}번 발판: ${s.towers[i]?`${TOWERS[s.towers[i].kind].name} ${s.towers[i].level}단계`:'비어 있음'}`} aria-pressed={selected===i} disabled={phase==='won'||phase==='lost'} onClick={()=>padClick(i)}/>)}
   {paused&&<div className="skyd-overlay"><b>일시정지</b><button onClick={()=>pause(false)}>계속하기</button></div>}
   {(phase==='won'||phase==='lost')&&<div className="skyd-overlay"><b>{phase==='won'?'등대를 지켰습니다!':'등대가 무너졌습니다'}</b><p>{s.cleared}개 공세 방어 · 비행선 {s.kills}대 격추</p><button onClick={restart}>새로 시작</button></div>}
   </figure>
   <div className="skyd-controls">
    {phase==='ready'&&<button type="button" className="skyd-primary" onClick={()=>{pause(false);run({type:'start'});setTip('')}}>공세 {s.wave+1} 시작</button>}
    <button type="button" aria-pressed={paused} disabled={phase!=='battle'} onClick={()=>pause(p=>!p)}>{paused?'계속':'일시정지'}</button>
    <button type="button" aria-pressed={speed===2} onClick={()=>setSpeed(v=>v===1?2:1)}>속도 ×{speed}</button>
    <button type="button" disabled={phase!=='battle'||!s.pulse||!s.enemies.length||paused} onClick={()=>run({type:'pulse'})}>{s.pulse?'⚡ 비상 폭풍':'폭풍 사용 완료'}</button>
   </div></div>
   <aside className="skyd-side">
    <div className="skyd-wave"><small>공세 {s.wave+1} / {WAVES.length}</small><strong>{current.title}</strong><p>{current.note}</p></div>
    <div role="group" aria-label="포탑 선택" className="skyd-choices">{list.map(([k,t],i)=><button type="button" key={k} aria-pressed={kind===k} onClick={()=>{choose(k);setTip('')}}><span className="skyd-icon" style={{color:t.color}} aria-hidden="true">{['➵','✳','◆'][i]}</span><span><b>{t.name}</b><small>{t.help}</small></span><strong>{t.cost} ◆</strong></button>)}</div>
    {active&&<div className="skyd-inspect"><strong>{selected+1}번 · {TOWERS[active.kind].name} Lv.{active.level}</strong><div><button onClick={()=>run({type:'upgrade',pad:selected})} disabled={active.level>=3||s.coins<upgradeCost(active)||!['ready','battle'].includes(phase)}>{active.level>=3?'최대 레벨':`강화 ${upgradeCost(active)} ◆`}</button><button disabled={phase!=='ready'} onClick={()=>{run({type:'sell',pad:selected});setTip('포탑을 철거했습니다.')}}>철거 +{sellValue(active)}</button></div></div>}
   </aside></div>
   <footer className="skyd-help"><p><b>작전 팁</b> 포탑을 고른 뒤 + 발판에 설치하세요. 굽은 길에는 서리 풍차와 폭풍 수정을 함께 놓으면 좋습니다. 비상 폭풍은 공세마다 한 번, 맵 전체의 적을 둔화시키고 피해를 줍니다.</p><p>키보드: Tab과 Enter로 조작 · 1/2/3 포탑 선택 · P 일시정지</p><div className="skyd-tail"><span role="status">{tip}</span> <button type="button" className="skyd-ghost" onClick={restart}>처음부터</button></div></footer>
 </section>
}
