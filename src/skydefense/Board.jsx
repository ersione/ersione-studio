import React,{memo} from 'react'
import {BUILD,FOES,MISSIONS,WIDTH,HEIGHT,location,towerStats} from './campaign.mjs'

const islands=[
 [[139,251,1.05],[253,180,1.05],[371,135,.92],[385,326,.9],[539,409,1.35],[650,331,1.1],[783,225,1.32],[918,201,1.38]],
 [[112,276,.9],[253,154,1.1],[407,128,1.19],[389,425,1.48],[554,388,1.08],[617,228,1.11],[739,308,1.2],[916,214,1.45]],
 [[123,284,.92],[249,170,1.06],[353,415,1.24],[458,286,1.01],[553,119,1.19],[606,401,1.32],[701,218,1.13],[915,266,1.51]]
]
const clouds=[
 [-88,60,1.3,.18],[194,35,.92,.14],[439,90,1.35,.17],[752,47,1.07,.16],[866,142,1.2,.24],
 [-89,390,1.74,.27],[93,458,1.34,.28],[356,483,1.5,.24],[660,452,1.45,.33],[883,388,1.02,.22]
]
const rand=(n)=>Math.abs(Math.sin(n*71.819+97.61)*43758.5453)%1
const marks=(w,h,count,seed)=>Array.from({length:count},(_,i)=>[Math.floor(rand(i*3+seed)*w),Math.floor(rand(i*3+seed+1)*h),rand(i*3+seed+2)])
const worlds=[
 {sun:[769,86,57],distant:[[2,119,.7],[366,112,.45],[562,98,.54],[928,82,.53]],water:[5,7],extra:[[175,69,.67],[937,98,.68]]},
 {sun:[690,133,138],distant:[[13,143,.48],[152,78,.71],[582,113,.52],[899,122,.73]],water:[3,5,7],extra:[[122,89,1.03],[717,127,.81]]},
 {sun:[795,95,70],distant:[[-35,153,.75],[193,83,.49],[613,65,.52],[934,119,.73]],water:[3,5,7],extra:[[167,94,.83],[737,114,.71]]}
]
const names=['붉은 등대 작전도','빙류 수문 작전도','월식 왕관 작전도']
const shape='M-110 0L-78-30 -27-38 11-52 63-33 92-18 114 8 80 30 20 44 -32 34 -80 29Z'
const fall='M-109 0L-80 38 -60 45 -42 89 -21 88 8 145 25 111 57 86 71 51 91 39 114 8 79 30 20 43 -30 33 -80 29Z'
const facets=[
 'M-81 31l-1 9 22 5-7-13', 'M-66 33l8 13 16 43 6-52z','M-36 35l-6 54 22-1 8-49z',
 'M-13 38l-7 50 28 57-3-102z','M6 43l2 102 16-34 1-68z','M26 40v71l31-25 4-52z',
 'M57 35v51l14-35 20-12 8-22z','M73 32l7 7 20-18 14-13z'
]
function Island({x,y,z,seed,mission,distant=false,water=false}){
 const {colors:c}=MISSIONS[mission]
 const p=marks(153,60,40,seed*167)
 const terrain=mission===1?'#b3e0e4':mission===2?'#ad9ccd':'#ccd0aa'
 return <g transform={`translate(${x} ${y}) scale(${z})`} opacity={distant?.34:1}>
  <path d={fall} fill="url(#sd-rock)" stroke={c.face} strokeWidth="1.4"/>
  {facets.map((d,i)=><path key={d} d={d} fill={i%2===0?c.face:'#120f2d'} opacity={.2+rand(i+seed)*.42}/>)}
  {!distant&&<path d="M-83 39l34 12 26 55m-62-69l56 11 12 27 27 14 22 19M-37 64l19 5 8 29m32-43 1 36 41-31m-33 42 24-20 3-16 27-18" stroke={c.grass} strokeWidth=".9" opacity=".38" fill="none"/>}
  <path d={shape} fill="url(#sd-top)" stroke={c.light} strokeWidth="1" strokeOpacity=".57"/>
  <path d="M-100 4l24 19 44 6 52 10 59-13 24-15M-76-25l51-7 34-14 33 13 20 1" fill="none" stroke={c.light} opacity=".39"/>
  {!distant&&p.filter(([a,b])=>a>6&&b>5).map(([a,b,v],i)=><path key={i} d={`M${a-82} ${b-32}l${3+v*8} ${1-v*3}m${-3-v*3} 3 3-1`} stroke={terrain} opacity={.28+v*.22} strokeWidth={.5+v*.7}/>)}
  {water&&<g fill="none" opacity=".8"><path d="M18 24Q28 37 19 45C17 64 32 67 25 84S25 130 18 162M39 30Q45 55 40 78T45 132" stroke={mission===2?'#ca96f5':'#93d5de'} strokeOpacity=".49" strokeWidth="10"/><path className="sd-falls" d="M18 25Q28 37 19 45C17 64 32 67 25 84S25 130 18 163M39 32Q45 55 40 78T45 132" stroke="#e6fcf3" strokeOpacity=".72" strokeWidth="2" strokeDasharray="8 9"/></g>}
  {!distant&&[[-61,-14,1],[-40,-22,.78],[55,-20,.94],[72,-8,.63]].map(([a,b,q],j)=><g key={j} transform={`translate(${a} ${b}) scale(${q})`}>
   {mission===1?<><path d="M-9 5L-4-14 3-29 11-9 8 4 0 11Z" fill="#73a9c5" stroke="#c3edec"/><path d="M3-29 2 7l9-16" fill="#b2dce8" stroke="#e5fafa" strokeWidth=".75"/></>:mission===2?<><path d="M-8 6l3-19 4-10 7 13 4 15-11 6z" fill="#4a3c66" stroke="#c1a9d9"/><path d="M0-23l1 29 8-1-5-9" fill="#896ab2"/><circle cy="-12" cx="1" r="2" fill="#ffdfb1"/></>:<><ellipse cy="6" rx="11" ry="4" fill="#344458"/><path d="M0 7v-15" stroke="#74604e" strokeWidth="2"/><path d="M-9-3l4-8 6-14 6 15 3 7-8 5z" fill="#31595b" stroke="#a3beaa" strokeWidth=".8"/><path d="M-6-6l8-14 1 14z" fill="#7e9a85" opacity=".43"/></>}
  </g>)}
 </g>
}
function Hut({x,y,s=1,mission=0}){
 const c=MISSIONS[mission].colors
 return <g transform={`translate(${x} ${y}) scale(${s})`}>
 <path d="M-21 8l21-11 21 10-21 13z" fill="#1a273a" opacity=".6"/>
 <path d="M-16-15 0-20l14 7v19L0 14-16 6Z" fill={c.face} stroke={c.grass} strokeWidth="1.1"/>
 <path d="M-19-13 0-38 17-14 1-7z" fill={mission===0?'#a87d73':c.stone} stroke={c.light} strokeWidth="1"/>
 <path d="M0-38 1-7l16-7" fill={c.grass} opacity=".59"/>
 <path d="M-10-7v6l5 2v-6zM4-4v6l5-2v-6z" fill={c.light}/>
 </g>
}
function Citadel({mission}){
 const [x,y]=MISSIONS[mission].paths[0].at(-1),c=MISSIONS[mission].colors
 const fortress=mission===2?'M-55 10v-26h18v13h12v-54h16v10h12v-37h24v31h10v-14h15v68L1 41z':mission===1?'M-59 19v-32l15-10 13 8V-49h17v-13h12v-26h18v28h16v14h20v62L0 48z':'M-49 17v-31h22V-34h11l5-65h23l6 69h15v16h18v34L0 43z'
 return <g transform={`translate(${x-5} ${y-6})`}>
 <path d="M-72 16 0-12l68 29-67 36Z" fill="#15263e" stroke={c.grass} strokeWidth="2"/>
 <path d={fortress} fill={c.face} stroke={c.grass} strokeWidth="2"/>
 <path d={fortress} fill="url(#sd-build)" opacity=".62"/>
 <path d="M-25 17V2Q-25-9-14-7-5-4-5 6v25M14 26V4Q16-11 25-11 34-10 34 0v15" fill="#172237" stroke={c.grass}/>
 <path d="M-49 1-32 11M-45 9l11 6m40-1 12-5m15 2 12-8m-52 26 10-4m-55-6 53 24 50-22" stroke={c.light} opacity=".35" fill="none"/>
 {mission===0?<><path d="M-15-101 1-124l16 23-16 7Z" fill="#cd817b" stroke={c.light}/><path d="M-10-98 10-98l3 14-25 1Z" fill={c.light} stroke="#f5df82"/><path d="M-13-65 15-56v12l-29-10z" fill="#ca8979"/></>:mission===1?<><path d="M-4-88 7-121l11 33-11 8z" fill="#a2d3dc" stroke={c.light}/><path d="M-7-52v22m12-24v19m13-11v15" stroke={c.light} strokeWidth="2"/></>:<><path d="M3-83 13-116l14 33-13 10z" fill="#b191c9" stroke={c.light}/><path d="M-21-50v13m12-9v14m15-45v19m15-21v14m22 9v22" stroke={c.light} strokeWidth="2"/></>}
 <ellipse cx={mission===0?1:10} cy="-88" rx="89" ry="64" fill="url(#sd-celestial)" opacity=".58"/>
 <path className="sd-beacon" d="M7-91 -243-164 -272-123Z" fill="url(#sd-ray)" opacity=".48"/>
 <circle cx="4" cy="-89" r="4" fill={c.light}/>
 </g>
}
const Landscape=memo(function Landscape({mission}){
 const m=MISSIONS[mission],c=m.colors,{sun,distant,water,extra}=worlds[mission]
 return <>
 <defs>
  <linearGradient id="sd-sky" x2="0%" y2="100%"><stop stopColor={c.sky}/><stop offset=".62" stopColor={c.haze}/><stop offset="1" stopColor={c.upper}/></linearGradient>
  <linearGradient id="sd-rock" x1="22%" y1="0%" x2="49%" y2="100%"><stop stopColor={c.face}/><stop offset="1" stopColor={c.stone}/></linearGradient>
  <linearGradient id="sd-top" x1="80%" y1="0%" x2="20%" y2="100%"><stop stopColor={c.grass}/><stop offset="1" stopColor={c.face}/></linearGradient>
  <linearGradient id="sd-build" x1="85%" y1="0%" x2="15%" y2="100%"><stop stopColor={c.light} stopOpacity=".75"/><stop offset="1" stopColor={c.stone} stopOpacity=".32"/></linearGradient>
  <linearGradient id="sd-cloud" x2="0%" y2="100%"><stop stopColor={c.light}/><stop offset=".7" stopColor={c.mist}/><stop offset="1" stopColor={c.mist} stopOpacity="0"/></linearGradient>
  <linearGradient id="sd-ray" x2="100%"><stop stopColor={c.light} stopOpacity="0"/><stop offset="1" stopColor={c.light}/></linearGradient>
  <radialGradient id="sd-celestial"><stop stopColor={c.light} stopOpacity=".69"/><stop offset="1" stopColor={c.upper} stopOpacity="0"/></radialGradient>
  <pattern id="sd-grid-lines" width="43" height="43" patternUnits="userSpaceOnUse"><path d="M43 0H0v43" fill="none" stroke={c.light} strokeWidth=".55" opacity=".15"/></pattern>
  <linearGradient id="sd-shade" x2="0%" y2="100%"><stop stopColor="#0a1226" stopOpacity="0"/><stop offset="1" stopColor="#101625" stopOpacity=".40"/></linearGradient>
 </defs>
 <rect width={WIDTH} height={HEIGHT} fill="url(#sd-sky)"/>
 <ellipse cx={sun[0]} cy={sun[1]} rx={sun[2]*2.5} ry={sun[2]*1.65} fill="url(#sd-celestial)"/>
 {mission===2?<><circle cx={sun[0]} cy={sun[1]} r={sun[2]+3} fill="none" stroke="#ffd6bf" strokeWidth="3"/><circle cx={sun[0]} cy={sun[1]} r={sun[2]} fill="#211938"/><ellipse cx={sun[0]} cy={sun[1]} rx="130" ry="19" fill="none" stroke="#f3bfb6" transform={`rotate(-11 ${sun[0]} ${sun[1]})`} opacity=".31"/></>:mission===0?<><circle cx={sun[0]} cy={sun[1]} r={sun[2]} fill="#f9d9a6"/><path d="M701 103h140m-143 7h145m-135 10h128m-111 10h93" fill="none" stroke="#ba7c74" opacity=".46" strokeWidth="3"/></>:<><path className="sd-aurora" d="M380 153Q495 38 595 121T824 81 1034 147L1034 153Q938 117 834 121T589 132Q528 111 380 164Z" fill="#9aeedf" opacity=".33"/><path d="M466 115Q517 47 621 105T847 82 1015 128" stroke="#a4f5e1" fill="none" strokeWidth="4" opacity=".24"/></>}
 {marks(WIDTH,300,88,mission*312).map(([x,y,q],i)=><g key={i} opacity={.15+q*.42}><circle cx={x} cy={y} r={q*1.7+.25} fill={c.light}/>{q>.96&&<path d={`M${x-5} ${y}h10m-5-5v10`} stroke={c.light} strokeWidth=".8"/>}</g>)}
 <path d="M-45 227l130-54 36 18 64-46 44 45 123-64 118 51 75-38 68 57 57-27 99 34 142-76 154 75v118H-45Z" fill={c.stone} opacity=".34"/>
 <path d="M-26 264l120-76 96 72 89-57 58 24 75-57 101 70 52-33 91 40 89-43 35 22 102-52 141 42v110H-26Z" fill={c.face} opacity=".4"/>
 {distant.map(([x,y,z],i)=><Island key={i} {...{x,y,z,mission}} seed={i+20} distant/>)}
 <g className="sd-clouds">{clouds.map(([x,y,z,alpha],i)=><g key={i} transform={`translate(${x} ${y}) scale(${z})`} opacity={alpha}><path d="M-10 35Q14 16 37 22 51-2 83 15 112-12 142 20 174 3 195 20 217 16 238 40L243 49H-10Z" fill="url(#sd-cloud)"/><path d="M7 47h169m-119 7h107m5-4h51m-117 11h63" fill="none" stroke={c.light} opacity=".42" strokeWidth="1.4"/></g>)}</g>
 <rect width={WIDTH} height={HEIGHT} fill="url(#sd-grid-lines)" opacity=".74"/>
 {islands[mission].map(([x,y,z],i)=><Island key={i} {...{x,y,z,mission}} seed={i+mission*12} water={water.includes(i)}/>)}
 {extra.map(([x,y,z],i)=><g key={i} opacity=".79"><path d={`M${x-43} ${y+16}l34 26 55-18-32-18z`} fill={c.stone} stroke={c.grass}/><Hut {...{x,y,mission}} s={z}/><Hut x={x+30} y={y+7} s={z*.66} mission={mission}/></g>)}
 <g fill={c.light} opacity=".43" fontFamily="monospace" fontSize="9" letterSpacing="3"><text x="36" y="457">AERONAUTICAL SURVEY  /  0{mission+1}</text><text x="830" y="520">ERS // WATCH</text></g>
 <path d="M20 119V20h117m728 0h115v99M20 449v91h117m728 0h115v-91" fill="none" stroke={c.light} opacity=".36"/>
 <rect y="352" width={WIDTH} height="208" fill="url(#sd-shade)"/>
 </>
})

function Tower({kind,level,branch,jam}){
 const {ink}=BUILD[kind]
 return <g stroke={ink} strokeWidth="1.55" strokeLinejoin="round" opacity={jam?.54:1}>
 <path d="M-24 4v8L0 24l24-12V4L0-8Z" fill="#21374a"/>
 <path d="M-24 4 0-8 24 4 0 17Z" fill="#53647a"/>
 {kind==='bolt'?<>
 <path d="M-9 8v-19l9-5 9 6V8l-9 5Z" fill="#92705f"/><path d="M-7-9-4-20 3-22 9-9l-8 4z" fill="#ac8a66"/>
 <path d="M-17-18Q-2-35 17-18M-17-18h34m-18 5 3-17" fill="none" strokeWidth="2.5"/><path d="M-8 3h15M-3-28l10-9 1 8" fill="none"/>
 </>:kind==='frost'?<>
 <path d="M-10 9-5-14h10l5 23-10 4z" fill="#417c8b"/><path d="M-6 2h12m-14 5h16" fill="none"/>
 <g className={jam?'':'sd-rotor'}><path d="M0-18-5-42l9 3zm0 0 23-5-3 9zm0 0 5 23-9-4zm0 0-23 5 4-9z" fill="#8cd3e1"/><circle cy="-18" r="4" fill="#defbff"/></g>
 </>:kind==='prism'?<>
 <path d="M-14 4l3-13 22-2 6 16-17 8z" fill="#986475"/><path d="M-15-12 1-26l24-13 6 11L8-10-7-8Z" fill="#b9808c"/><path d="M25-39l8 3 3 9-5-1z" fill="#191d33"/><path d="M-3-18l7 6m5-15 5 6" fill="none"/>
 </>:<>
 <path d="M-15 6l7-23 7-23 8 21 9 24-17 8z" fill="#6f59a0"/><path d="M-9-10 0 1l10-13m-7-27 3-8-6-8-6 8 6 8z" fill="#f4deff"/><path d="M-14-31l9-7-1-5m12 4 6 2 6-4" fill="none"/>
 </>}
 {Array.from({length:level},(_,i)=><rect key={i} x={i*8-level*4+1} y="15" width="6" height="3" rx="1" fill={ink} stroke="none"/>)}
 {branch&&<circle cx="22" cy="1" r="4" fill={branch==='reach'?'#b4f7ee':'#ffdf85'}/>}
 </g>
}
function Aircraft({enemy:e,mission}){
 const spec=FOES[e.kind],[x,y,a]=location(mission,e.lane,e.d)
 const boss=!!spec.gimmick, scale=boss?1.62:e.kind==='shell'||e.kind==='veil'?1.06:.85
 const body=e.kind==='scout'?'M-20-9l21 5 19 4-19 4-21 5 7-9z':e.kind==='swarm'?'M-15 0q0-15 12-11L17 0-3 11Q-15 15-15 0z':e.kind==='manta'?'M-26-14Q-7-24 25 0-7 24-26 14l15-14z':'M-22-9l17-6 18 4 12 11-12 11-18 4-17-6-6-9z'
 return <g className="sd-aircraft" style={{transform:`translate(${x}px, ${y}px)`}}>
  {e.wind>0&&<><circle r={48+(40-e.wind)*2} fill="#ff6479" fillOpacity=".14" stroke="#ffe7ce" strokeWidth="2" strokeDasharray="6 8"/><circle r="41" className="sd-pulse-ring" fill="none" stroke="#ff997b" strokeWidth="2"/></>}
  <g transform={`rotate(${a*180/Math.PI}) scale(${scale})`}>
   <path d="M-17 4Q-25 10-54 8l13-4-13-4q29-2 37 4z" fill={spec.ink} opacity=".24"/>
   <path d="M-16-6h-25m28 12h-19" stroke={spec.ink} opacity=".71" strokeWidth={e.rush?3:1.5}/>
   {boss&&<path d="M-21 0l-11-22 11-7L4-8 15 0 4 8l-25 21-11-7z" fill={e.kind==='eclipse'?'#392c61':'#694d6c'} stroke={spec.ink} strokeWidth="1.4"/>}
   <path d={body} fill={e.kind==='veil'||e.kind==='eclipse'?'#493e79':e.kind==='shell'||e.kind==='anvil'?'#745572':e.kind==='manta'?'#456b87':'#664767'} stroke={e.slow?'#b1efff':spec.ink} strokeWidth="1.6"/>
   <path d="M-15 0-5-5 13-4 20 0 13 3-5 4Z" fill={spec.ink} opacity=".72"/>
   <path d="M4-4l11 4L4 4-3 0z" fill="#ebf1ff" opacity=".81"/>
   {(boss||e.kind==='shell')&&<path d="M-13-5l5-4m-2 14 5 2m-11-5h7" stroke="#ffe5b9" strokeWidth=".8"/>}
   {e.ward>0&&<ellipse rx={boss?33:27} ry={boss?28:15} fill="#b9b1ff" fillOpacity=".17" stroke="#d3c8ff" strokeWidth="1.2" strokeDasharray="3 3"/>}
  </g>
  {(boss||e.hp<e.max)&&<g transform={`translate(0 ${boss?-43:-22})`}><rect x={boss?-36:-13} width={boss?72:26} height={boss?5:3} fill="#142036" rx="1.5"/><rect x={boss?-36:-13} width={(boss?72:26)*Math.max(0,e.hp/e.max)} height={boss?5:3} fill={spec.ink} rx="1.5"/></g>}
 </g>
}
function Impact({f}){
 const p=1-f.ttl/(f.type==='strike'?18:f.type==='hazard'?20:f.type==='pop'?12:f.type==='leak'?17:9)
 if(f.type==='gate')return null
 if(f.type==='strike')return <g opacity={1-p}><path d={`M${f.x-77} -30l79 ${f.y*.48} -21 17 54 22 -35 ${f.y*.52-9}`} stroke={f.ink} strokeWidth={3+15*(1-p)} fill="none"/><circle cx={f.x} cy={f.y} r={24+p*146} fill="#ebcbfe" fillOpacity=".28" stroke={f.ink} strokeWidth="3"/></g>
 if(f.type==='pop'||f.type==='leak'||f.type==='hazard')return <g opacity={1-p}><circle cx={f.x} cy={f.y} r={(f.type==='hazard'?180:f.big?49:23)*(p+.17)} fill="none" stroke={f.ink} strokeWidth={f.big?4:2}/>{[0,1,2,3,4,5].map((n)=><circle key={n} cx={f.x+Math.cos(n*1.05)*(7+p*33)} cy={f.y+Math.sin(n*1.05)*(7+p*33)} r={Math.max(.1,2.7-p*2.1)} fill={f.ink}/>)}</g>
 if(f.type==='prism')return <g opacity={1-p}><path d={`M${f.x} ${f.y-15}Q${(f.x+f.a)/2} ${Math.min(f.y,f.b)-77} ${f.a} ${f.b}`} fill="none" stroke={f.ink} strokeWidth="2" strokeDasharray="3 5"/><circle cx={f.a} cy={f.b} r={9+p*65} fill={f.ink} fillOpacity=".25" stroke={f.ink} strokeWidth="2"/></g>
 const bend=(f.a+f.x)/2,high=(f.b+f.y)/2
 return <path opacity={Math.min(1,f.ttl/5)} d={f.type==='arc'?`M${f.x} ${f.y-12}L${bend-7} ${high-13}l11 15 9-11L${f.a} ${f.b}`:`M${f.x} ${f.y-16}L${f.a} ${f.b}`} fill="none" stroke={f.ink} strokeWidth={f.type==='bolt'?2.5:2.1}/>
}
export default function Board({state:s,select,padClick,kind,padsEnabled}){
 const m=MISSIONS[s.mission], c=m.colors
 const range=select!==null?towerStats(s.towers[select]??{kind,level:1}).range:0
 const boss=s.enemies.find(e=>FOES[e.kind].gimmick)
 return <figure className="sd-board" aria-label={names[s.mission]}>
  <svg aria-hidden="true" className="sd-map" viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
  <Landscape mission={s.mission}/>
  {m.paths.map((path,i)=>{
    const d=path.map(([x,y])=>x+','+y).join(' '), live=s.gate==='split'||(i===0?s.gate==='north':s.gate==='south')
    return <g key={i} opacity={live?1:.52}><polyline points={d} stroke="#16263e" strokeWidth="23" fill="none" strokeLinejoin="round" opacity=".78"/><polyline points={d} stroke={c.route} strokeWidth="18" fill="none" strokeLinejoin="round" opacity=".15"/><polyline points={d} stroke={c.route} strokeWidth="1.9" fill="none" strokeLinejoin="round" strokeDasharray="8 10" className={live?'sd-lane-live':''}/><path d={`M${path[1][0]-33} ${path[1][1]-7}l13 7-13 7 4-7z`} fill={c.route} opacity=".8"/></g>
  })}
  {m.paths.length>1&&<g transform={`translate(${m.paths[0][1].join(',')})`}><circle r="18" fill="#18384c" stroke={c.route}/><path d="M0-11L11 0 0 11-11 0Z" fill={c.route} opacity=".71"/><path d="M0-6v12M-6 0H6" stroke="#20344c" strokeWidth="1.5"/></g>}
  {range>0&&<g fill={BUILD[s.towers[select]?.kind??kind].ink}><circle cx={m.pads[select][0]} cy={m.pads[select][1]} r={range} fillOpacity=".08"/><circle cx={m.pads[select][0]} cy={m.pads[select][1]} r={range} fill="none" stroke={c.light} strokeWidth="1.5" strokeDasharray="4 7" opacity=".6"/></g>}
  <Citadel mission={s.mission}/>
  {m.pads.map(([x,y],i)=><g key={i} transform={`translate(${x} ${y})`}>
    <ellipse cy="8" rx="25" ry="7" fill="#162945" opacity=".7"/>
    <circle r={select===i?27:22} fill={select===i?'#577080':'#23394e'} stroke={select===i?'#fff2c5':c.route} strokeWidth={select===i?2:1.2}/>
    <circle r="18" fill="none" stroke={c.route} strokeWidth="1.15" strokeDasharray="3 4" opacity=".67"/>
    {s.towers[i]?<Tower {...s.towers[i]}/>:<><path d="M-6 0H6M0-6V6" stroke={c.light} strokeWidth="2.3"/><text x="0" y="15" textAnchor="middle" fill={c.light} opacity=".75" fontSize="7" fontFamily="monospace">{i+1}</text></>}
  </g>)}
  {s.enemies.map(e=><Aircraft key={e.id} enemy={e} mission={s.mission}/>)}
  {s.fx.map((f,i)=><Impact key={i} f={f}/>)}
  </svg>
  {padsEnabled&&m.pads.map(([x,y],i)=><button key={i} type="button" className="sd-pad" aria-pressed={select===i} style={{left:`${x/WIDTH*100}%`,top:`${y/HEIGHT*100}%`}} onClick={()=>padClick(i)} aria-label={`${i+1}번 발판 · ${s.towers[i]?BUILD[s.towers[i].kind].name+' '+s.towers[i].level+'단계':'비어 있음'}`} />)}
  <div className="sd-map-caption"><span>0{s.mission+1} / {m.name}</span><span>{m.label}</span></div>
  {boss&&<div className={`sd-boss ${boss.wind?'sd-boss--warning':''}`} aria-live={boss.wind?'polite':'off'}><div><span>기함 · {FOES[boss.kind].name}</span><span>{boss.wind?FOES[boss.kind].gimmick+' 준비 중':boss.ward?'차폐막 활성':boss.rush?'가속 중':'교전 중'}</span></div><progress aria-label="기함 내구도" max={boss.max} value={Math.max(0,boss.hp)}/></div>}
 </figure>
}
