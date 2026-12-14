import React,{memo} from 'react'
import {BUILD,FOES,MISSIONS,WIDTH,HEIGHT} from './campaign.mjs'

const palette=[
 {sky:'#172944',mid:'#975f54',horizon:'#f5be80',cloud:'#f5b689',cloudDark:'#815761',rim:'#a59e5d',meadow:'#687a4c',soil:'#394d43',rock:'#354252',back:'#172632',stone:'#a89573',lit:'#e3c79a',road:'#8f765b',water:'#8adbc6',roof:'#924e42',lamp:'#ffe5a4',leaf:'#325443',leafLit:'#94a166'},
 {sky:'#102b46',mid:'#366681',horizon:'#a5dbd4',cloud:'#badfe1',cloudDark:'#486984',rim:'#b0daf0',meadow:'#7197ad',soil:'#4a697f',rock:'#3c5e7a',back:'#152d46',stone:'#86a5b7',lit:'#dfeef4',road:'#63849b',water:'#8ce9f2',roof:'#3d687f',lamp:'#bbeef8',leaf:'#315d70',leafLit:'#a7dbe1'},
 {sky:'#21182e',mid:'#705070',horizon:'#e29994',cloud:'#e3a6a9',cloudDark:'#614964',rim:'#9a818f',meadow:'#65596d',soil:'#3c364e',rock:'#514359',back:'#211c36',stone:'#948091',lit:'#dcb5a8',road:'#795f77',water:'#ceb4ff',roof:'#733f65',lamp:'#ffdbad',leaf:'#47385d',leafLit:'#b397ac'}
]
const plates=[
 [[120,265,126,75],[259,210,126,67],[368,143,86,45],[423,342,130,69],[530,417,126,75],[641,340,119,65],[782,251,145,77],[900,204,119,67]],
 [[109,283,136,62],[263,165,128,73],[399,115,120,67],[369,426,153,77],[541,391,112,68],[599,232,124,72],[741,326,118,67],[906,213,129,65]],
 [[106,273,130,73],[238,167,115,66],[342,422,151,75],[440,296,111,85],[551,119,117,65],[594,418,135,71],[689,224,138,79],[908,272,135,81]]
]
const rand=n=>((Math.sin(n*78.233+17.37)*43758.5453)%1+1)%1
const vertices=(rx,ry,seed)=>Array.from({length:24},(_,i)=>{
 const a=i*Math.PI/12, r=.88+rand(i+seed)*.16
 return [Math.round(Math.cos(a)*rx*r),Math.round(Math.sin(a)*ry*r)]
})
const ps=points=>points.map(p=>p.join(',')).join(' ')
const pos=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]
const tint=(a,b,i)=>i%2?a:b

function Tree({x,y,size,colors:c,snow=false}){
 return <g transform={`translate(${x} ${y}) scale(${size})`}>
  <ellipse cx="7" cy="2" rx="18" ry="4.4" fill={c.back} opacity=".46" transform="rotate(-12)"/>
  <path d="M-2 3 0-23l3 24-2 3Z" fill="#624938"/>
  <path d="M0-54C4-40 8-34 13-30l-5-1c4 8 9 13 15 16l-9-1c6 7 9 9 14 12C14 0 8-3 1 1c-9-1-16 1-25-5 6-2 9-8 13-13l-8 2c6-6 8-12 12-17l-6 2C-7-37-3-45 0-54Z" fill={c.leaf} stroke={c.soil} strokeWidth="1.2"/>
  <path d="M0-50-10-31l9-6-14 18 14-6-17 19L0-10 7-5 3-16l11 2L2-29l6 2Z" fill={c.leafLit} opacity={snow?.79:.73}/>
  <path d="M-14-8-4-10m10-15 6 4m-13-9-4 3m1 12-4 3" stroke={c.lit} opacity=".37" fill="none"/>
 </g>
}
function Chalet({x,y,s=1,colors:c,flip=false,roof=c.roof}){
 return <g transform={`translate(${x} ${y}) scale(${flip?-s:s} ${s})`}>
  <ellipse cx="12" cy="6" rx="39" ry="11" fill={c.back} opacity=".55"/>
  <path d="M-30 1-30-25 4-15 4 15Zm34 14v-30l30-15V1Z" fill={c.stone} stroke={c.back} strokeWidth="1.3"/>
  <path d="M4 15v-30l30-15V1Z" fill={c.rock} opacity=".67"/>
  <path d="M-37-22-25-52 12-42 9-10Zm46 12 3-32 35-8-7 23Z" fill={roof} stroke={c.back} strokeWidth="1.7"/>
  <path d="m-25-52 35 10 36-8-36-11Z" fill={c.lit} opacity=".66"/>
  <path d="m-31-34 36 11m-32-21 36 10m10 12 23-9m-22 2 25-9" stroke={c.lit} opacity=".31" fill="none"/>
  <path d="M-24-14v10l7 2v-10Zm12 4V0l7 2V-8Zm24 0v9l6-3v-9Zm9-4v9l6-3v-9Z" fill={c.lamp} stroke={c.back} strokeWidth="1.2"/>
  <path d="M19-49v-16l7 2v12Z" fill={c.stone} stroke={c.back}/>
  <path className="sd-chimney" d="M23-65q-10-11 3-16t7-15" fill="none" stroke={c.cloud} strokeWidth="4" strokeLinecap="round" opacity=".45"/>
 </g>
}
function Terrain({x,y,rx,ry,seed,mission,far=false,pin=false}){
 const c=palette[mission],points=vertices(rx,ry,seed),d='M'+points.map(p=>p.join(' ')).join('L')+'Z'
 const front=points.slice(0,13),depth=far?rx*.40:pin?12:rx*.67
 const lip=front.map(([a,b],i)=>[a*(.83+rand(i+seed)*.09),b+depth*(.48+Math.sin(i*Math.PI/12)*.66+rand(seed+i*2)*.2)])
 const bottom=front.map(([a,b],i)=>[a*.63+(rand(i+seed)-.5)*12,b+depth*(.85+Math.sin(i*Math.PI/12)*.58+rand(i+seed+13)*.35)])
 const groundMarks=Array.from({length:pin?11:far?8:56},(_,i)=>{
  const a=rand(i*5+seed)*Math.PI*2,r=Math.sqrt(rand(i*5+seed+1))*.82
  return [Math.cos(a)*rx*r,Math.sin(a)*ry*r,.7+rand(i*5+seed+2)*3,rand(i*5+seed+3)]
 })
 return <g transform={`translate(${x} ${y})`}>
  <path d={'M'+[...front,...[...bottom].reverse()].map(p=>p.join(' ')).join('L')+'Z'} fill="url(#sd-cliff)" stroke={c.back} strokeWidth={far?1:2}/>
  {[0,1].flatMap(layer=>front.slice(1).map((p,i)=>{
   const above=layer?lip:front,below=layer?bottom:lip, a=above[i],b=above[i+1],e=below[i],f=below[i+1]
   return <g key={layer*20+i}><polygon points={ps([a,b,f,e])} fill={tint(c.back,c.rock,i+layer)} opacity={.18+rand(i*19+seed)*.38}/><path d={`M${a.join(' ')}Q${pos(a,e,.52).map((v,j)=>v+(j===0?7:-4)).join(' ')} ${e.join(' ')}`} fill="none" stroke={c.back} opacity=".61" strokeWidth="1.5"/><path d={`M${pos(a,e,.28).join(' ')}Q${pos(b,e,.49).join(' ')} ${pos(b,f,.58).join(' ')}`} fill="none" stroke={c.rim} opacity={.15+rand(i+seed)*.24} strokeWidth={.9+rand(i+4)*1.3}/></g>
  }))}
  <path d={d} fill="url(#sd-floor)" stroke={c.soil} strokeWidth="2"/>
  <path d={d} fill="url(#sd-dust)" opacity=".28"/>
  <path d={'M'+front.map(p=>p.join(' ')).join('L')} fill="none" stroke={c.rim} strokeWidth={pin?1.5:4} opacity=".79"/>
  {groundMarks.map(([a,b,r,v],i)=>v>.71?<path key={i} d={`M${a} ${b}q-1-${r} -${r} -${2*r}m${r} ${2*r}q1-${r} ${r+2} -${r+1}`} fill="none" stroke={mission===1?c.lit:c.leafLit} strokeWidth="1.25" opacity={.4+v*.35}/>:<ellipse key={i} cx={a} cy={b} rx={r+1} ry={r*.44} fill={v>.4?c.rim:c.back} opacity=".43"/>)}
 </g>
}

function Fortress({mission}){
 const c=palette[mission],[x,y]=MISSIONS[mission].paths[0].at(-1)
 const style=mission===0?{h:128,w:22,y:-13,spire:22}:mission===1?{h:108,w:28,y:-11,spire:44}:{h:131,w:25,y:-8,spire:53}
 const TowerWall=({x=0,y=0,w=20,h=58,roof=20,hub=false})=><g transform={`translate(${x} ${y})`}>
  <path d={`M${-w} 0 ${-w} ${-h} 0 ${-h-9} ${w} ${-h} ${w} 0 0 11Z`} fill="url(#sd-wall)" stroke={c.back} strokeWidth="2"/>
  <path d={`M0 11V${-h-9}L${w} ${-h}V0Z`} fill={c.back} opacity=".37"/>
  {[.15,.28,.42,.56,.70,.83].map((f,i)=><path key={f} d={`M${-w+2} ${-f*h-2}L0 ${-f*h+6} ${w-2} ${-f*h-2}m${-w*(.35+i%2*.24)} 4v${-h*.12}`} fill="none" stroke={c.back} strokeWidth="1.2" opacity=".43"/>)}
  <path d={`M${-w-4} ${-h+2} 0 ${-h-roof} ${w+4} ${-h+2} 0 ${-h+12}Z`} fill={c.roof} stroke={c.back} strokeWidth="1.7"/>
  <path d={`M0 ${-h-roof} 0 ${-h+12} ${-w-4} ${-h+2}Z`} fill={c.lit} opacity=".29"/>
  <path d={`M${-w+5} ${-h+27}v-8q4-5 8 3v8Zm${w+3} 4v-8q4-7 7-4v8Z`} fill={c.lamp} stroke={c.back} strokeWidth="1.1"/>
  {hub&&<><path d={`M${-w} ${-h+14} 0 ${-h+24} ${w} ${-h+14}`} stroke={c.water} strokeWidth="4" opacity=".7" fill="none"/><circle cy={-h+12} r="10" fill={c.lamp} opacity=".2"/><circle cy={-h+12} r="4" fill={c.lamp}/></>}
 </g>
 return <g transform={`translate(${x-5} ${y+8})`}>
  <ellipse cx="-4" cy="27" rx="90" ry="23" fill={c.back} opacity=".57"/>
  <path d="M-82 14-11-22 73 3 64 34-10 57-83 36Z" fill={c.rock} stroke={c.back} strokeWidth="3"/>
  <path d="M-82 14-11-22 73 3 64 20-10 45-83 24Z" fill={c.stone} stroke={c.lit} strokeWidth="1.4"/>
  <TowerWall x={-48} y={6} w={19} h={mission===0?57:76} roof={17}/>
  <TowerWall x={28} y={-5} w={20} h={mission===2?87:61} roof={mission===2?28:16}/>
  <TowerWall x={-12} y={style.y} w={style.w} h={style.h} roof={style.spire} hub/>
  <path d="M-59 18V-4l13 7v-7l13 6v7l16 7v-9l12 5v7l20-5V6l12-4v10l12-4V0l13-4v25L-2 41Z" fill="url(#sd-wall)" stroke={c.back} strokeWidth="2"/>
  <path d="M-16 36V21q1-14 12-13 12 1 12 14v15l-11 4Z" fill={c.back} stroke={c.stone} strokeWidth="2"/>
  <path d="M-7 37V21q4-6 7-2v18" fill={c.lamp} opacity=".62"/>
  <path d="M-62 24-40 31m64-7 19-6m-82 13v7m65-15v9" stroke={c.back} strokeWidth="2" fill="none"/>
  {[-32,21].map((i)=><g key={i} transform={`translate(${i} 16)`}><path d="M0 10V-36" stroke={c.lit} strokeWidth="2"/><path className="sd-banner" d="M0-34q11 5 19 0l-3 7 3 7q-11 5-19 0Z" fill={c.roof} stroke={c.lit} strokeWidth=".7"/><circle cy="-36" r="2" fill={c.lamp}/></g>)}
 </g>
}

function edges(path){
 return path.slice(1).map(([x,y],i)=>{
  const a=path[i], b=[x,y], l=Math.hypot(x-a[0],y-a[1])
  return {a,b,l,n:[-(y-a[1])/l,(x-a[0])/l]}
 })
}
const onEdge=(a,b,n,t,d)=>[a[0]+(b[0]-a[0])*t+n[0]*d,a[1]+(b[1]-a[1])*t+n[1]*d]
const roads=MISSIONS.map(m=>m.paths.map(path=>({
 d:path.reduce((v,p,i)=>{
   if(i===0)return 'M'+p.join(' ')
   if(i===path.length-1)return v+'L'+p.join(' ')
   return v+'L'+pos(p,path[i-1],Math.min(.12,12/Math.hypot(p[0]-path[i-1][0],p[1]-path[i-1][1]))).join(' ')+'Q'+p.join(' ')+' '+pos(p,path[i+1],Math.min(.12,12/Math.hypot(p[0]-path[i+1][0],p[1]-path[i+1][1]))).join(' ')
 },''), segments:edges(path)
})))
const Traverse=memo(function Traverse({mission,gate}){
 const c=palette[mission],paths=roads[mission]
 return <>
  {/* The road's curve only rounds corners visually; towers and actors share the existing route coordinates. */}
  {paths.map(({d},i)=><g key={i} fill="none" strokeLinecap="round" strokeLinejoin="round">
   <path d={d} transform="translate(0 11)" stroke={c.back} strokeWidth="45" opacity=".65"/>
   <path d={d} transform="translate(0 8)" stroke={c.rock} strokeWidth="39"/>
   <path d={d} stroke={c.back} strokeWidth="42"/>
   <path d={d} stroke={c.lit} strokeWidth="37"/>
   <path d={d} stroke={c.stone} strokeWidth="34"/>
   <path d={d} stroke={c.road} strokeWidth="27"/>
  </g>)}
  {paths.map(({segments},i)=><g key={i}>{segments.map(({a,b,l,n},k)=>{
   const same=i&&paths[0].segments.some(e=>e.a.join()===a.join()&&e.b.join()===b.join())
   if(same)return null
   const lit=gate==='split'||(i===0?gate==='north':gate==='south')
   return <g key={k}>
    {Array.from({length:Math.max(0,Math.floor((l-26)/13))},(_,j)=>{
     const t=(17+j*13)/l, v=rand(i*300+k*36+j), ctr=onEdge(a,b,n,t,0)
     const q=onEdge(a,b,n,t,-12), p=onEdge(a,b,n,t+.012,12)
     return <g key={j} opacity={.47+v*.38}>
      <path d={`M${q.join(' ')}Q${ctr[0]+6} ${ctr[1]-4} ${p.join(' ')}`} fill="none" stroke={c.soil} strokeWidth="1.3"/>
      <circle cx={q[0]+2} cy={q[1]+2} r="1.2" fill={c.lit}/>
      <circle cx={p[0]-2} cy={p[1]+2} r="1.2" fill={c.lit}/>
     </g>
    })}
    {l>70&&[.24,.67].map((t,j)=>{
     const [x,y]=onEdge(a,b,n,t,18),[xx,yy]=onEdge(a,b,n,t,-18)
     return <g key={j}>
      <path d={`M${x} ${y+1}v16l5-2V${y-3}m${xx-x} ${yy-y}v14l5-2V${yy-3}`} stroke={c.back} strokeWidth="2.6" fill={c.stone}/>
      <path d={`M${x} ${y-2}v-9m${xx-x} ${yy-y+9}v-7`} stroke={c.rock} strokeWidth="4"/>
      <circle cx={x} cy={y-11} r="5" fill={lit?c.lamp:c.back} opacity=".43"/>
      <circle cx={x} cy={y-11} r="2.8" fill={lit?c.lamp:c.rock}/>
     </g>
    })}
   </g>
  })}</g>)}
  {gate!=='split'&&paths.length>1&&<g transform={`translate(${paths[0].segments[1].a})`}>
   <ellipse ry="14" rx="23" fill={c.back}/><path d={gate==='north'?'M-12-1q12-15 25-10':'M-12-1q12 0 24 11'} fill="none" stroke={c.water} strokeWidth="4" strokeLinecap="round"/>
  </g>}
 </>
})

function Landmark({mission}){
 const c=palette[mission]
 if(mission===1)return <g transform="translate(654 327)">
  <ellipse rx="62" ry="19" fill={c.back} opacity=".57"/>
  <path d="M-56-8l22-26 72-2L57-8v11L5 21-55 4Z" fill={c.rock} stroke={c.back} strokeWidth="2"/>
  <path d="M-53-10l26-27h58l22 26L8 6Z" fill={c.stone} stroke={c.lit} strokeWidth="2"/>
  <path d="M-36-12-13-31q19 8 42 0L39-12 7 1Z" fill={c.water} opacity=".71"/>
  <path d="M-43-12v-26l9-4v31m68-28 8 4v24M-38-39l43-15 36 16m-58-9v20m22-27v22m22-15v20" fill="none" stroke={c.back} strokeWidth="4" strokeLinejoin="round"/>
  <path d="M-41-39 5-55l36 16m-78 0v27m76-27v27" fill="none" stroke={c.lit} strokeWidth="2"/>
  <path d="M-4-3Q2 9 1 21l-1 24m17-49c8 17 11 21 10 47" className="sd-cascade" stroke={c.water} strokeWidth="3.4" strokeDasharray="8 6" fill="none"/>
 </g>
 if(mission===2)return <g transform="translate(472 117)">
  <ellipse cy="10" rx="58" ry="14" fill={c.back} opacity=".69"/>
  <path d="M-50 2-23-9 25-9 50 2v8l-25 11h-50L-50 10Z" fill={c.rock} stroke={c.back} strokeWidth="2"/>
  <ellipse rx="45" ry="10" fill={c.stone} stroke={c.lit}/>
  <ellipse cy="-21" rx="33" ry="31" fill="none" stroke={c.stone} strokeWidth="5" transform="rotate(-20)"/>
  <ellipse cy="-21" rx="33" ry="31" fill="none" stroke={c.lit} strokeWidth="1.9" transform="rotate(-20)"/>
  <ellipse cy="-23" rx="35" ry="11" fill="none" stroke={c.water} strokeWidth="2.5" transform="rotate(-23)" opacity=".88"/>
  <path d="M-12 1v-18l11-10 10 10v18Z" fill={c.rock} stroke={c.lit} strokeWidth="1.2"/>
  <circle cx="0" cy="-34" r="5" fill={c.lamp}/><path d="M-50 0-46-27l6-9 5 10-2 25Zm91-3 4-21 7-5 3 11-6 15Z" fill={c.roof} stroke={c.lit} opacity=".84"/>
 </g>
 return <g transform="translate(384 325)">
  <ellipse cy="4" rx="50" ry="17" fill={c.back} opacity=".48"/>
  <Chalet x={-18} y={0} s={.82} colors={c}/>
  <Chalet x={19} y={7} s={.57} colors={c} flip/>
  <path d="M-44 11l8-4v-13m5 19 7-2M26 14l13-5V-4" fill="none" stroke={c.lit} strokeWidth="1.8" opacity=".75"/>
 </g>
}

export const Battlefield=memo(function Battlefield({mission,gate}){
 const c=palette[mission], m=MISSIONS[mission], layout=plates[mission]
 const terraces=[[60,112,70,26],[246,69,85,31],[533,194,62,26],[872,128,77,25],[217,510,110,36],[748,522,80,39]]
 const trees=layout.flatMap(([x,y,rx,ry],idx)=>Array.from({length:13},(_,j)=>{
  const i=idx*13+j+mission*97,a=rand(i*3)*Math.PI*2,f=.52+rand(i*3+1)*.35
  return [x+Math.cos(a)*rx*f,y+Math.sin(a)*ry*f,.32+rand(i*3+2)*.54]
 })).filter(([x,y])=>m.pads.every(([px,py])=>Math.hypot(px-x,py-y)>42)&&Math.hypot(m.paths[0].at(-1)[0]-x,m.paths[0].at(-1)[1]-y)>100&&m.paths.every(path=>edges(path).every(({a,b,l})=>{
  const t=Math.max(0,Math.min(1,((x-a[0])*(b[0]-a[0])+(y-a[1])*(b[1]-a[1]))/l**2))
  return Math.hypot(x-a[0]-(b[0]-a[0])*t,y-a[1]-(b[1]-a[1])*t)>32
 }))).sort((a,b)=>a[1]-b[1])
 return <>
 <defs>
  <linearGradient id="sd-atmo" x2="0%" y2="100%"><stop stopColor={c.sky}/><stop offset=".56" stopColor={c.mid}/><stop offset="1" stopColor={c.horizon}/></linearGradient>
  <linearGradient id="sd-floor" x1="15%" y1="0%" x2="60%" y2="100%"><stop stopColor={c.rim}/><stop offset=".46" stopColor={c.meadow}/><stop offset="1" stopColor={c.soil}/></linearGradient>
  <linearGradient id="sd-cliff" x2="25%" y2="100%"><stop stopColor={c.rock}/><stop offset="1" stopColor={c.back}/></linearGradient>
  <linearGradient id="sd-wall" x1="15%" y1="0%" x2="100%" y2="90%"><stop stopColor={c.lit}/><stop offset=".51" stopColor={c.stone}/><stop offset="1" stopColor={c.rock}/></linearGradient>
  <linearGradient id="sd-foam" x2="0%" y2="100%"><stop stopColor={c.lit}/><stop offset=".5" stopColor={c.water}/><stop offset="1" stopColor={c.water} stopOpacity="0"/></linearGradient>
  <radialGradient id="sd-skyglow"><stop stopColor={c.lamp} stopOpacity=".8"/><stop offset="1" stopColor={c.cloud} stopOpacity="0"/></radialGradient>
  <radialGradient id="sd-vignette" r=".66"><stop offset=".37" stopColor={c.back} stopOpacity="0"/><stop offset="1" stopColor={c.back} stopOpacity=".52"/></radialGradient>
  <pattern id="sd-dust" width="46" height="38" patternUnits="userSpaceOnUse"><path d="M4 9l2-1m17 4 2 1m-9 15 5-1m14-3 4 1M2 32l2 1m34-26 4-1" fill="none" stroke={c.back} strokeWidth="1.15"/><path d="M11 6v1m12 12h3m10 15h3M6 22h1" stroke={c.lit} strokeWidth="1.2"/></pattern>
 </defs>
 <rect width={WIDTH} height={HEIGHT} fill="url(#sd-atmo)"/>
 {mission!==0&&Array.from({length:67},(_,i)=><circle key={i} cx={rand(i*5+21)*WIDTH} cy={rand(i*5+22)*198} r={.35+rand(i*5+23)*1.55} fill={c.lamp} opacity={.29+rand(i*5+24)*.65}/>)}
 <ellipse cx="771" cy="83" rx={mission===1?237:171} ry="123" fill="url(#sd-skyglow)"/>
 {mission===0?<><circle cx="771" cy="84" r="39" fill="#ffdc96"/><path d="M723 98h96m-82 13h70" stroke={c.cloud} strokeWidth="4" opacity=".53"/></>:mission===1?<><path d="M137 146C317 35 360 119 564 75S882 68 1030 116C842 93 774 63 543 103S246 79 137 151Z" fill={c.water} opacity=".28"/><circle cx="771" cy="79" r="28" fill="#d8eee5" opacity=".89"/></>:<><circle cx="771" cy="86" r="48" fill="none" stroke={c.lamp} strokeWidth="4"/><circle cx="771" cy="86" r="46" fill="#231c2c"/><path d="M671 106Q765 88 874 64M695 113Q780 91 847 82" fill="none" stroke={c.lit} opacity=".35"/></>}
 {[0,1,2].map(layer=><path key={layer} d={`M-60 ${210+layer*44} ${Array.from({length:26},(_,i)=>'L'+(i*44-35)+' '+(176+layer*42-rand(i*6+layer)*73)).join(' ')}L1060 510H-60Z`} fill={layer===1?c.cloudDark:c.back} opacity={.23+layer*.03}/>)}
 <g className="sd-highclouds">{Array.from({length:11},(_,i)=><path key={i} transform={`translate(${i*116-120} ${93+rand(i+91)*435}) scale(${.65+rand(i+60)*1.2})`} fill={i%3?c.cloud:c.cloudDark} opacity={.15+rand(i+4)*.22} d="M-30 22Q-10 10 13 12Q31-7 60 2Q94-23 127 1Q159 0 179 14Q211 8 248 26Q203 32 160 29T53 32Q13 33-30 22Z"/>)}</g>
 {terraces.map(([x,y,rx,ry],i)=><g key={i} opacity={i>3?.51:.46}><Terrain {...{x,y,rx,ry,mission}} seed={33+i*37} far/>{i<4&&<Chalet x={x+12} y={y-9} s={.62} colors={c}/>}</g>)}
 {[...layout].sort((a,b)=>a[1]-b[1]).map(([x,y,rx,ry],i)=><Terrain key={i} {...{x,y,rx,ry,mission}} seed={21+i*39+mission*73}/>)}
 {m.pads.map(([x,y],i)=><Terrain key={i} x={x} y={y+8} rx={36} ry={22} mission={mission} seed={321+i} pin/>)}
 {[layout[4],layout[7]].map(([x,y],i)=><g key={i} transform={`translate(${x+25} ${y+31})`}>
  <path d="M-23-18q10-9 27-8l22 14-7 28-23 1-15-13Z" fill={c.water} opacity=".58" stroke={c.lit} strokeWidth="2"/>
  <path d="M-4 1C13 22 2 44 9 69S3 119 3 147m17-138c6 23-6 42 3 85" fill="none" stroke="url(#sd-foam)" strokeWidth="11" opacity=".72" strokeLinecap="round"/>
  <path className="sd-cascade" d="M-4 1C13 22 2 44 9 69S3 119 3 147m17-138c6 23-6 42 3 85" fill="none" stroke="url(#sd-foam)" strokeWidth="3" strokeDasharray="13 9"/>
 </g>)}
 <Traverse mission={mission} gate={gate}/>
 {trees.map(([x,y,size],i)=><Tree key={i} {...{x,y,size}} colors={c} snow={mission===1}/>)}
 {[[74,223],[320,102],[697,411]].map(([x,y],i)=><Chalet key={i} x={x+(mission===2&&i===1?75:0)} y={y+(mission===1&&i===2?19:0)} s={i===1?.54:.72} colors={c} flip={i%2!==0}/>)}
 <Landmark mission={mission}/>
 <Fortress mission={mission}/>
 <rect width={WIDTH} height={HEIGHT} fill="url(#sd-vignette)" pointerEvents="none"/>
 </>
})

export const FieldMotion=memo(function FieldMotion({mission,gate}){
 const {paths}=MISSIONS[mission], c=palette[mission]
 return <>
  {[plates[mission][4],plates[mission][7]].map(([x,y],i)=><g key={i} transform={`translate(${x+25} ${y+31})`}>
   <path className="sd-cascade" d="M-4 1C13 22 2 44 9 69S3 119 3 137m17-128c6 23-6 42 3 85" fill="none" stroke={c.water} strokeWidth="2.5" strokeOpacity=".83" strokeDasharray="4 18"/>
  </g>)}
  <path className="sd-highclouds" d="M-24 509q49-12 101-8t96-1q54-11 98-2t111 7q61-1 101-9t98 2q68 7 113 1t115-5q72 22 239 6v62H-24Z" fill={c.cloud} opacity=".085"/>
  {paths.length>1&&gate!=='split'&&<g transform={`translate(${paths[0][1]})`}>
   <ellipse rx="19" ry="10" fill={c.back} stroke={c.lit} strokeWidth="1.25"/>
   <path d={gate==='north'?'M-11 1q6-3 13-10m-4 0h5v5':'M-11 0q6 3 13 10m-4 0h5v-5'} fill="none" stroke={c.water} strokeWidth="2.5" strokeLinecap="round"/>
  </g>}
 </>
})

export const TowerArt=memo(function TowerArt({kind,level=1,branch,jam}){
 const {ink}=BUILD[kind],lv=level-1
 return <g opacity={jam?.6:1} strokeLinejoin="round">
 <ellipse cx="2" cy="14" rx="26" ry="9" fill="#171221" opacity=".66"/>
 <path d="M-25 5-13-5h26L25 5v8l-11 8h-28l-11-8Z" fill="#5e5452" stroke="#2b2732" strokeWidth="2"/>
 <path d="M-25 5-13-5h26L25 5l-11 8h-28Z" fill="#aaa18b" stroke="#dac291" strokeWidth="1.2"/>
 <path d="M-20 9-15 12m30 0 5-3m-34 9h27" fill="none" stroke="#292b40" strokeWidth="1.5"/>
 <g transform={`translate(0 -${lv*2}) scale(${1+lv*.07})`} stroke="#24293a" strokeWidth="1.7">
 {kind==='bolt'?<>
  <path d="M-14 10v-18l6-14h14L14-8v18L0 15Z" fill="#b17a4d"/><path d="M-14 0 0 4l14-4v5L0 10-14 5Zm5-15 9 3 9-3v4l-9 5-9-5Z" fill="#d6ad70"/>
  <path d="M-8-24v9h16v-9l-5-5H-3Z" fill="#6f594b"/>
  <path d="M-22-19q-6-16 7-15l23 1q13 0 17 13l-7-2q-4-7-11-7l-18-1q-9 1-6 8Z" fill="#ac7549"/>
  <path d="M-22-19 3-14 23-19M-3-15 7-32" fill="none" stroke="#ffe6b2" strokeWidth="1.5"/><path d="M4-35l12-6-4 11Z" fill={ink}/>
 </>:kind==='frost'?<>
  <path d="M-15 11-8-22l7-8 9 8 8 33L0 17Z" fill="#426a7c"/><path d="M-10-4 0 0 11-4m-14-6v-9m7 9v-9" stroke={ink} strokeWidth="2" fill="none"/>
  <path d="M-13-22-7-35 2-39 11-34 13-21 1-16Z" fill="#53788b"/>
  <g transform="translate(0 -29)"><g className={jam?'':'sd-machinery'}><path d="M0 0q-8-13-9-24l8-2 5 11Zm0 0q13-8 24-9l2 8-11 5Zm0 0q8 13 9 24l-8 2-5-11Zm0 0q-13 8-24 9l-2-8 11-5Z" fill="#95d6e4"/><circle r="5" fill={ink}/></g></g>
 </>:kind==='prism'?<>
  <path d="M-17 8-14-7 7-14 18 4v7L0 15Z" fill="#815e58"/><path d="M-16 0 3-7l14 7L0 8Z" fill="#a58572"/>
  <path d="M-14-15 12-38l7-1 10 9-3 8L3-6-9-5Z" fill="#774a55"/><path d="M-12-14 13-35l3 4-24 21Z" fill="#d48387"/>
  <path d="M11-38l7-4 11 9 2 6-7 4-13-10Z" fill="#e69d99"/><path d="M15-37l5-2 8 7-3 5-9-7Z" fill="#291c32"/>
  <path d="M-9-9-4-6 3-11m2-15 4 5m3-11 4 6" stroke={ink} fill="none"/>
 </>:<>
  <path d="M-16 10-10-10-10-21-5-30h10l4 10 3 11 5 19L0 16Z" fill="#625a86"/><path d="M-12 2 0 7 13 1M-7-17 0-12l6-5" fill="none" stroke={ink}/>
  <path d="M-14-33q-9 17 11 18 22 0 17-18m-22 8 2-15m16 13 3-13" fill="none" stroke="#9b7fbd" strokeWidth="3.2"/>
  <path d="M0-48l9 12-4 14-8 1-7-13Z" fill="#9f77cc"/><path d="M0-48-3-21l-7-13Zm0 0 9 12-5 2Z" fill="#efdbff" stroke="none"/>
  <circle cx="0" cy="-33" r="14" fill={ink} opacity=".19" stroke="none"/>
 </>}
 </g>
 {Array.from({length:level},(_,i)=><rect key={i} x={i*8-level*4+1} y="16" width="6" height="2.7" rx="1" fill={ink}/>)}
 {branch&&<path d="M21-1l5 4-4 5-6-4Z" fill={branch==='reach'?'#b4f7ee':'#ffdf85'} stroke="#2c2b31"/>}
 </g>
})

export function PadArt({selected,empty,number}){
 return <g>
 <ellipse cy="6" rx="29" ry="17" fill="#17222c" opacity=".66"/>
 <path d="M-27 2-14-9h28L27 2v8l-12 8h-30l-12-8Z" fill="#47505b" stroke="#25323d" strokeWidth="1.8"/>
 <path d="M-27 2-14-9h28L27 2l-12 10h-30Z" fill={selected?'#c1a575':'#999080'} stroke={selected?'#ffe4a7':'#c1b293'} strokeWidth="1.4"/>
 <path d="M-20 1-10-6h21l10 7-10 7h-21Z" fill="#4f565a" stroke="#beb098" strokeWidth="1.15"/>
 {empty&&<><path d="M-6 0H6M0-5v10" stroke="#ffedbb" strokeWidth="2.2"/><circle cx="-17" cy="3" r="2" fill="#ffe69a"/><circle cx="17" cy="3" r="2" fill="#ffe69a"/><text y="16" textAnchor="middle" fontSize="8.5" fontWeight="800" fontFamily="monospace" fill="#ffedce">{number}</text></>}
 </g>
}

const hulls={
 scout:['M-24-8Q-9-13 4-9l23 9-23 9q-17 5-28-1L-17 0Z','M-21-3-25-18l13 4 9 10m-18 7-4 15 13-4 9-10','#8e4d44'],
 swarm:['M-17-6Q0-15 22 0 0 15-17 6L-22 0Z','M-7-2Q-27-18-15-27q16 6 20 22M-7 2Q-27 18-15 27q16-6 20-22','#985674'],
 shell:['M-31-10l12-8 28 2L31-3v6L9 16l-28 2-12-8Z','M-22-10v-10l26 2 12 8m-38 20v10l26-2 12-8','#986851'],
 veil:['M-28-9Q-2-16 12-10L31 0 12 10Q-2 16-28 9L-18 0Z','M-22-4Q-24-23-4-26L-8-11 10-9m-32 13Q-24 23-4 26l-4-15 18-2','#716394'],
 anvil:['M-33-12l14-7h26l29 13 1 7-12 12-26 7-21-2-12-8Z','M-26-8-29-25l25-1 28 16m-50 18-3 17 25 1 28-16','#965b48'],
 manta:['M-31-10Q-10-19 9-11L36 0 9 11Q-10 19-31 10L-23 0Z','M-23-4Q-36-28-16-33L5-19l23 12m-51 11Q-36 28-16 33L5 19 28 7','#497e9b'],
 eclipse:['M-36-7l14-13 30 1 30 19-30 19-30 1-14-13 10-7Z','M-22-8-43-35l21 3L4-18 24-9m-46 17-21 27 21-3L4 18l20-9','#724e82']
}
export function CraftArt({enemy:e,boss}){
 const spec=FOES[e.kind],[hull,wing,paint]=hulls[e.kind],big=boss?1.2:1
 return <g strokeLinejoin="round">
 <path d={`M-16-3Q-27-8 -${e.rush?71:50} -1Q-38 5-17 3Z`} fill={spec.ink} opacity={e.rush?.73:.29}/>
 <path d={wing} fill={paint} stroke="#251b33" strokeWidth="2.8"/>
 <path d={wing} fill="none" stroke={spec.ink} strokeWidth=".8" opacity=".72"/>
 <path d={hull} fill={paint} stroke="#231c2c" strokeWidth="2.5"/>
 <path d={hull} fill="none" stroke={e.slow?'#c8f9ff':spec.ink} strokeWidth="1.1"/>
 <path d="M-19-7Q-2-13 13-5l8 4-11-1q-18-7-31 0Z" fill="#fff4d0" opacity=".41"/>
 <path d="M-17 3Q1 10 17 3m-34-11v4m7-7v4m7-6v4" stroke="#231d37" opacity=".81" strokeWidth="1.5" fill="none"/>
 <path d="M3-2q8-7 16 1-9 8-16-1Z" fill="#222b3d" stroke={spec.ink} strokeWidth="1.2"/>
 <path d="M8-4l6 2m-29 7 1 2m3-1 1 2m3-1 1 2" stroke={spec.ink} strokeWidth="1.4"/>
 {[-6,6].map(y=><circle key={y} cx="-19" cy={y} r={2.4*big} fill={spec.ink}/>)}
 {e.ward>0&&<ellipse rx={boss?43:35} ry={boss?33:23} fill="#b9b1ff" fillOpacity=".11" stroke="#ece0ff" strokeOpacity=".82" strokeWidth="1.8" strokeDasharray="9 4 2 3"/>}
 </g>
}
