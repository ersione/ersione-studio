import React from 'react'
import {BUILD,FOES,MISSIONS,WIDTH,HEIGHT,location,towerStats} from './campaign.mjs'
import {FieldMotion,TowerArt,PadArt,CraftArt} from './BastionArt.jsx'
const plates=import.meta.glob('./plates/*.webp',{eager:true,query:'?url',import:'default'})
const backdrops=['ember','reef','crown'].map(id=>plates['./plates/'+id+'.webp'])

function Aircraft({enemy:e,mission}){
 const spec=FOES[e.kind],[x,y,a]=location(mission,e.lane,e.d)
 const boss=!!spec.gimmick, scale=boss?1.54:e.kind==='shell'||e.kind==='veil'?1.02:.91
 return <g className="sd-aircraft" style={{transform:`translate(${x}px, ${y}px)`}}>
  {e.wind>0&&<><circle r={48+(40-e.wind)*2} fill="#ff6479" fillOpacity=".14" stroke="#ffe7ce" strokeWidth="2" strokeDasharray="6 8"/><circle r="41" className="sd-pulse-ring" fill="none" stroke="#ff997b" strokeWidth="2"/></>}
  <g transform={`rotate(${a*180/Math.PI}) scale(${scale})`}>
   <CraftArt enemy={e} boss={boss}/>
  </g>
  {(boss||e.hp<e.max)&&<g transform={`translate(0 ${boss?-43:-22})`}><rect x={boss?-36:-13} width={boss?72:26} height={boss?5:3} fill="#142036" rx="1.5"/><rect x={boss?-36:-13} width={(boss?72:26)*Math.max(0,e.hp/e.max)} height={boss?5:3} fill={spec.ink} rx="1.5"/></g>}
 </g>
}
function Impact({f}){
 const life={strike:18,hazard:20,pop:12,leak:17,prism:9}[f.type]??5
 const q=Math.max(0,Math.min(1,1-f.ttl/life)), fade=1-q
 if(f.type==='gate')return null
 const sparks=(x,y,radius,n=9)=>Array.from({length:n},(_,i)=>{
  const a=i*Math.PI*2/n+(i%2?.17:-.13),r=5+(i*.27%1)*radius*.48+radius*q, end=r+7+10*fade
  return <path key={i} d={`M${x+Math.cos(a)*r} ${y+Math.sin(a)*r}l${Math.cos(a)*(end-r)} ${Math.sin(a)*(end-r)}`} stroke={i%3===0?'#fff1bc':f.ink} strokeWidth={i%3===0?2.8:1.55} strokeLinecap="round"/>
 })
 const blast=(x,y,size)=><g opacity={fade}>
   <ellipse cx={x} cy={y+4} rx={size*(.36+q*.54)} ry={size*(.25+q*.34)} fill="#3d243c" opacity=".32"/>
   <circle cx={x} cy={y} r={size*(.2+q*.77)} fill={f.ink} fillOpacity={fade*.29} stroke={f.ink} strokeWidth={fade*2.9}/>
   <circle cx={x} cy={y} r={size*(.24+q*.17)} fill="#fff1bd" opacity={fade*.74}/>
   {sparks(x,y,size)}
  </g>
 if(f.type==='strike'){
  const d=`M${f.x-72} -35L${f.x-20} ${f.y*.43}l-17 13 43 12-22 17L${f.x} ${f.y}`
  return <g><g opacity={fade*fade}><path d={d} stroke="#b99be4" strokeWidth={19*fade+2} fill="none" opacity=".57"/><path d={d} stroke="#fff3ca" strokeWidth={6*fade+1} fill="none"/><path d={`M${f.x-38} ${f.y*.43+12}l-35 4 9 20-22 16M${f.x+6} ${f.y*.43+24}l24 17-3 16 19 8`} stroke="#f8ddff" strokeWidth="2.4" fill="none"/></g>{blast(f.x,f.y,102)}</g>
 }
 if(f.type==='pop'||f.type==='leak')return blast(f.x,f.y,f.big?52:27)
 if(f.type==='hazard')return <g opacity={fade}><circle cx={f.x} cy={f.y} r={178*q+14} fill="none" stroke={f.ink} strokeWidth={6*fade}/><circle cx={f.x} cy={f.y} r={153*q+17} fill="none" stroke="#f6c2ef" strokeWidth="2" strokeDasharray="2 5"/>{sparks(f.x,f.y,49,12)}</g>
 const x=f.x,y=f.y-17,a=f.a,b=f.b
 const pr=f.type==='prism',flight=Math.min(1,q*(pr?2.3:1.6)), cx=(x+a)/2,cy=Math.min(y,b)-59
 const px=pr?(1-flight)**2*x+2*(1-flight)*flight*cx+flight**2*a:x+(a-x)*flight
 const py=pr?(1-flight)**2*y+2*(1-flight)*flight*cy+flight**2*b:y+(b-y)*flight
 if(pr)return <g>
   {flight<1&&<g opacity={fade+.2}><path d={`M${x} ${y}Q${cx} ${cy} ${a} ${b}`} fill="none" stroke={f.ink} strokeOpacity=".28" strokeWidth="2.5" strokeDasharray="4 6"/><circle cx={px} cy={py} r="8" fill={f.ink} opacity=".28"/><circle cx={px} cy={py} r="4" fill="#ffdfaa"/></g>}
   {q>.18&&blast(a,b,49)}
  </g>
 if(f.type==='arc'){
   const d=`M${x} ${y}L${cx-7} ${(y+b)/2-13}l11 15 9-11L${a} ${b}`
   return <g opacity={fade}><path d={d} strokeWidth="7" stroke={f.ink} opacity=".38" fill="none"/><path d={d} stroke="#eedcff" strokeWidth="2.1" fill="none"/>{sparks(a,b,13,5)}</g>
 }
 if(f.type==='frost')return <g opacity={fade}>{Array.from({length:7},(_,i)=><path key={i} d={`M${px+(i%3-1)*8} ${py+(i%4-2)*6}l-4-5 6-2 4 5-6 2Z`} fill={i%2?f.ink:'#e8f7ff'} opacity={.34+i*.08}/>)}<circle cx={a} cy={b} r={22*q+4} stroke={f.ink} fill="none" strokeWidth="2" opacity=".67"/></g>
 const theta=Math.atan2(b-y,a-x)*180/Math.PI
 return <g opacity={fade}><g transform={`translate(${px} ${py}) rotate(${theta})`}><path d="M-26 0H6M-22-2H0" stroke={f.ink} strokeWidth="2.4" strokeLinecap="round"/><path d="M4-4 13 0 4 4Z" fill="#fff4ca"/></g>{q>.45&&sparks(a,b,15,5)}</g>
}
export default function Board({state:s,select,padClick,kind,padsEnabled}){
 const m=MISSIONS[s.mission], c=m.colors
 const range=select!==null?towerStats(s.towers[select]??{kind,level:1}).range:0
 const boss=s.enemies.find(e=>FOES[e.kind].gimmick)
 return <figure className="sd-board" aria-label={m.name+' 작전도'}>
  <img className="sd-map" src={backdrops[s.mission]} width={WIDTH} height={HEIGHT} alt="" draggable={false}/>
  <svg aria-hidden="true" className="sd-map sd-map--pieces" viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
  <FieldMotion mission={s.mission} gate={s.gate}/>
  {range>0&&<g fill={BUILD[s.towers[select]?.kind??kind].ink}><circle cx={m.pads[select][0]} cy={m.pads[select][1]} r={range} fillOpacity=".08"/><circle cx={m.pads[select][0]} cy={m.pads[select][1]} r={range} fill="none" stroke={c.light} strokeWidth="1.5" strokeDasharray="4 7" opacity=".6"/></g>}
  {m.pads.map(([x,y],i)=><g key={i} transform={`translate(${x} ${y})`}>
    <PadArt selected={select===i} empty={!s.towers[i]} number={i+1}/>
    {s.towers[i]&&<TowerArt {...s.towers[i]}/>}
  </g>)}
  {s.enemies.map(e=><Aircraft key={e.id} enemy={e} mission={s.mission}/>)}
  {s.fx.map((f,i)=><Impact key={i} f={f}/>)}
  </svg>
  {padsEnabled&&m.pads.map(([x,y],i)=><button key={i} type="button" className="sd-pad" aria-pressed={select===i} style={{left:`${x/WIDTH*100}%`,top:`${y/HEIGHT*100}%`}} onClick={()=>padClick(i)} aria-label={`${i+1}번 발판 · ${s.towers[i]?BUILD[s.towers[i].kind].name+' '+s.towers[i].level+'단계':'비어 있음'}`} />)}
  <div className="sd-map-caption"><span>0{s.mission+1} / {m.name}</span><span>{m.label}</span></div>
  {boss&&<div className={`sd-boss ${boss.wind?'sd-boss--warning':''}`} aria-live={boss.wind?'polite':'off'}><div><span>기함 · {FOES[boss.kind].name}</span><span>{boss.wind?FOES[boss.kind].gimmick+' 준비 중':boss.ward?'차폐막 활성':boss.rush?'가속 중':'교전 중'}</span></div><progress aria-label="기함 내구도" max={boss.max} value={Math.max(0,boss.hp)}/></div>}
 </figure>
}
