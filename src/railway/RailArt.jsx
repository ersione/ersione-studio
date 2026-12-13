import React,{useId} from 'react';
import {STATIONS,TRACKS,ROUTE_COLORS,coordinate,edgeId,geometry,routeLinks} from './engine.js';

const palettes={
 dawn:{sky:['#26355b','#436d8a','#edaa8f'],light:'#ffe0a7',mist:'#e0eef2',ground:'#7d9e80',side:'#395777',deep:'#242a50',seam:'#91c7be'},
 rain:{sky:['#172844','#315c71','#8cb1b2'],light:'#d7fff3',mist:'#c6e8e8',ground:'#588c7e',side:'#3a5577',deep:'#182942',seam:'#99ded1'},
 dusk:{sky:['#171830','#443969','#a26281'],light:'#ffe0a5',mist:'#ead7fd',ground:'#6d789d',side:'#424568',deep:'#24243c',seam:'#b4b4ee'},
};
const cloth={
 jade:['#b5d99c','#477f71','#e9f7bf'],wheat:['#f0be83','#9b725f','#fff2b7'],
 violet:['#b5acec','#68608e','#f1dbff'],coral:['#e3a48d','#945c69','#ffdbab'],
};
const islandSizes={A:[1.02,.93],B:[1.1,1.08],C:[1.36,1.15],D:[1.26,.98],E:[1.36,1.22],F:[1.19,1.03],G:[.84,.76],H:[1.12,.91],I:[1.04,1.07],J:[.89,.99]};
const coverLines=[{stops:['A','B','C','D']},{stops:['C','E','F']},{stops:['G','D','F','I']}];
const allEdges=Object.keys(TRACKS);
const pseudo=n=>{const v=Math.sin(n*199.93+88.31)*43758.5491;return v-Math.floor(v);};
const focusIsles=Object.keys(STATIONS).sort((a,b)=>STATIONS[a].y-STATIONS[b].y);
const windowFill='#ffdd94';
function Pine({x,y,scale=1,color='#39695f',shade='#a9d098'}){
 return <g transform={`translate(${x} ${y}) scale(${scale})`}>
  <path d="M-1 5H2V-13H-1Z" fill="#343c52"/>
  <path d="M0-25 7-9 4-9 9 0 2 3-8 1-4-7-7-7Z" fill={color}/>
  <path d="M0-24 1-5-4 0-7 0-4-7-7-7Z" fill={shade} opacity=".67"/>
 </g>;
}
function Ground({id,p,sideId,faint}){
 const {x,y,tone}=STATIONS[id],[sx,sy]=islandSizes[id],c=cloth[tone],alternate=id.charCodeAt(0)%3;
 return <g transform={`translate(${x} ${y}) scale(${sx} ${sy})`} opacity={faint?.39:1}>
  <ellipse cy="55" rx="75" ry="16" opacity=".16" fill={p.deep}/>
  <path d="M-94-18 -72-33 -39-45 -4-40 27-49 78-35 95-19 79 12 61 22 37 45 19 80 4 61-9 91-30 64-47 41-73 28-89 5Z" fill={`url(#${sideId})`} stroke={p.deep} strokeWidth="1.8"/>
  <path d="M-87-9-67 12-47 41-43 11-27 0-8 13-10 90-28 62-48 40-70 26Z" fill={p.deep} opacity=".45"/>
  <path d="M-9 20 9 6 28 7 37 45 19 78 3 59-9 91Z" fill={p.seam} opacity=".18"/>
  <path d="M43 1 55 14 41 42 66 22 78 10 91-14Z" fill={p.deep} opacity=".40"/>
  <path d="m-70 12 13 17 16 6m7-20 5 23 12 16m31-35 3 23-11 13m36-42-6 17 11-2m-60 33 5 10m39-19-8 13" fill="none" stroke={p.seam} strokeWidth="1.8" strokeLinecap="round" opacity=".34"/>
  <path d="M-94-18-72-33-39-45-4-40 27-49 78-35 95-19 76 9 49 15 21 12-8 23-38 17-68 9Z" fill={p.ground} stroke={p.deep} strokeWidth="2"/>
  <path d="M-91-18-71-30-40-43-6-38 28-46 77-33 92-18 73 5 47 11 20 8-8 20-39 13-65 5Z" fill={c[0]} opacity=".54"/>
  <path d="M-92-19-70-30-39-43-6-38M26-46 76-33 91-18M-64 7-39 15-9 19 15 10" fill="none" stroke={c[2]} opacity=".7" strokeWidth="1.2"/>
  <path d="M-67-14Q-8-35 66-13M-51 5Q1-22 68-7M-37 10Q0-13 48 4" fill="none" stroke={c[1]} strokeWidth="1" opacity=".25"/>
  {Array.from({length:16},(_,i)=>{
   const s=id.charCodeAt(0)*321+i*8,px=(pseudo(s)-.5)*150,py=pseudo(s+1)*24-18;
   return <path key={i} d={`M${px} ${py}l3 -2 2 0m2 3 4 -2`} stroke={i%2?c[1]:c[2]} opacity=".46" strokeLinecap="round"/>;
  })}
  {[[ -67,-24,.63],[-61,-17,.84],[-45,-26,.7],[-51,-9,.47],[61,-20,.61],[68,-15,.73],[54,-12,.47],[74,-19,.43]]
   .filter((_,i)=>((i+alternate)%4)!==0).map(([x,y,scale],i)=><Pine key={i} x={x} y={y} scale={scale} color={c[1]} shade={c[0]}/>)}
  {id==='E'&&<g fill="none" strokeLinecap="round">
    <path d="M33-19Q51-18 44 0L37 12 37 43 30 62 32 92" stroke="#77e8e2" strokeWidth="10" opacity=".48"/>
    <path d="M31-20Q49-18 42 0L34 12 34 42 28 62 30 92" stroke="#d1fff6" strokeWidth="2.8"/>
    <path d="m39 22-1 24-7 18 3 19" stroke="#f0fff6" strokeWidth="1.25" opacity=".7"/>
   </g>}
 </g>;
}
function Depot({id,p,faint}){
 const {x,y,tone}=STATIONS[id],c=cloth[tone],light=p.light;
 return <g transform={`translate(${x} ${y})`} opacity={faint?.4:1}>
  <ellipse cx="1" cy="-1" rx="45" ry="11" fill={p.deep} opacity=".24"/>
  <path d="M-34-4-31-14 30-14 38-3 27 3-30 3Z" fill={p.deep} stroke={c[0]} strokeWidth="1.7"/>
  <path d="M-29-6 30-6" stroke={c[2]} strokeWidth="1.1" opacity=".85"/>
  {id==='F'?<g>
    <path d="M-24-12h23v-10h-23Z" fill={c[1]}/><path d="m-28-22 15-11 15 11Z" fill={c[0]}/>
    <path d="M3-12 6-44h12l4 32Z" fill={c[2]} stroke={c[1]}/>
    <path d="M5-28h15l1 5H4zm1-9h13v5H5Z" fill="#c9727b"/>
    <circle cx="12" cy="-46" r="5" fill={windowFill}/><path d="m2-47 10-10 10 10Z" fill={c[1]}/>
    <path d="M12-46 59-57 59-48Z" fill={light} opacity=".31"/>
   </g>:id==='G'||id==='J'?<g>
    <path d="M-17-12v-15l9-7h17l9 7v15Z" fill={c[1]}/><path d="M-15-29a15 15 0 0 1 30 0Z" fill={c[2]}/>
    <path d="M-2-28 13-49l5 3-17 18Z" fill={c[1]} stroke={c[0]}/><path d="m13-49 4-4 4 4-3 3Z" fill={windowFill}/><path d="M-4-13v-8h8v8Z" fill={windowFill}/>
   </g>:id==='I'?<g>
    <path d="M-25-12-23-28h46l2 16Z" fill={c[1]}/><path d="m-28-28 8-13h40l7 13Z" fill={c[0]}/>
    <path d="M-9-12v-7a9 9 0 0 1 18 0v7Z" fill={p.deep}/><path d="M-23-29 22-29m-42-10h34" stroke={c[2]} opacity=".65"/>
    <path d="m15-12 7-7 6 5 12-2-4 7Z" fill={windowFill}/>
   </g>:<g>
    <path d="M-27-12v-18h52v18Z" fill={c[1]}/>
    <path d="m-32-29 13-16h33l16 16Z" fill={c[0]} stroke={c[1]}/>
    <path d="m-19-44 18 15m-9-16 18 15m-10-15 19 15m-42-2h51" stroke={c[2]} strokeWidth=".7" opacity=".7"/>
    <path d="m11-40 4-12 4 1 1 13" fill={c[1]} stroke={c[0]} strokeWidth="1"/>
    <path d="M-22-26h8v8h-8zm10 0h7v8h-7zm23 0h8v8h-8z" fill={windowFill}/>
    <path d="M1-12v-8a4 4 0 0 1 8 0v8Z" fill={p.deep}/>
   </g>}
   <path d="M-34-5v-12m68 12v-12" stroke={p.deep} strokeWidth="2"/>
   <circle cx="-34" cy="-17" r="2.6" fill={light}/><circle cx="34" cy="-17" r="2.6" fill={light}/>
 </g>;
}
function Clouds({p,front=false}){
 const clouds=front?[[-42,533,1.78,.26],[321,625,1.84,.19],[665,596,1.5,.22],[1021,551,1.85,.30],[1004,663,1.46,.33]]
 :[[70,225,.96,.19],[490,85,.7,.18],[875,160,1.17,.23],[95,451,1.55,.25],[445,472,1.12,.27],[833,466,1.35,.21],[386,315,1.25,.12],[980,308,.84,.23],[693,310,1.08,.21]];
 return <g fill={p.mist}>{clouds.map(([x,y,s,o],i)=><path key={i} transform={`translate(${x} ${y}) scale(${s})`} opacity={o}
  d="M-126 16c6-6 26-9 38-9 2-10 15-15 24-13 6-13 25-18 39-10 11-13 28-16 42-7 17-5 32 2 37 15 14-3 22 2 25 8 21-3 45 1 55 12-24 8-68 8-96 9-53 5-116 3-164-5Z"/>)}</g>;
}
function RailTrain({x,y,i,motion,load=0,waiting=false,reverse=false}){
 const color=ROUTE_COLORS[i];
 return <g transform={motion?undefined:`translate(${x} ${y})`} key={motion?.key}>
  {motion&&<animateMotion path={motion.path} dur={motion.duration+'ms'} fill="freeze" calcMode="linear"/>}
  <g transform={reverse?"translate(0 -6) scale(-1 1)":"translate(0 -6)"}>
   <ellipse cy="8" rx="23" ry="7" opacity=".3" fill={color}/>
   <path d="M-25-5h11v10h-11zm14-3h18l7 5v7h-25Z" fill="#172941" stroke={color} strokeWidth="2.1"/>
   <path d="M-24-5h9v4h-9zm14-2H5l5 4h-20Z" fill={color}/>
   <path d="M-26 3h39" stroke="#fff6d7" strokeWidth="1.5"/>
   <circle cx="-22" cy="6" r="2.4" fill="#172941"/><circle cx="-8" cy="6" r="2.4" fill="#172941"/><circle cx="8" cy="6" r="2.4" fill="#172941"/>
   <path d="m14-3 18-7 2 6-20 5Z" fill={color} opacity=".44"/><circle cx="13" cy="-1" r="2" fill="#fff6d7"/>
   {Array.from({length:load},(_,n)=><circle key={n} cx={-12+n*8} cy={-17} r="2.8" fill={color} stroke="#172941"/>)}
   {waiting&&<path d="M-12-21H9" stroke="#ffac88" strokeWidth="2.6" strokeDasharray="2 4" strokeLinecap="round"/>}
  </g>
 </g>;
}

export function RailArt({sky='dawn',level,plan=coverLines,run,cover=!level,duration=550,motion=true,className}){
 const prefix='rail-'+useId().replace(/[^a-z0-9]/gi,''),p=palettes[sky]||palettes.dawn;
 const edges=level?.edges||allEdges,lit=new Map();
 plan.forEach((line,i)=>routeLinks(line).forEach(id=>{const arr=lit.get(id)||[];arr.push(i);lit.set(id,arr);}));
 const gradient=prefix+'sky',horizon=prefix+'horizon',stone=prefix+'stone';
 const sunset=sky==='dawn',visible=s=>cover||level.stations.includes(s);
 const lines=edges.map(id=>{
  const track=TRACKS[id],{a,b,c}=geometry(track),open=lit.get(id),used=open?.length;
  const closed=level?.closed[id],active=closed?.includes(run?.elapsed||1);
  const path=`M${a.x} ${a.y}Q${c.x} ${c.y} ${b.x} ${b.y}`;
  return {id,track,path,open,used,closed,active};
 });
 return <svg className={className} preserveAspectRatio={cover?"xMidYMid slice":"xMidYMid meet"} viewBox="0 0 1040 650" aria-hidden="true" focusable="false">
  <defs>
   <linearGradient id={gradient} x2="0" y2="1"><stop stopColor={p.sky[0]}/><stop offset=".62" stopColor={p.sky[1]}/><stop offset="1" stopColor={p.sky[2]}/></linearGradient>
   <radialGradient id={horizon}><stop stopColor={p.light} stopOpacity=".55"/><stop offset="1" stopColor={p.light} stopOpacity="0"/></radialGradient>
   <linearGradient id={stone} x2=".3" y2="1"><stop stopColor={p.side}/><stop offset="1" stopColor={p.deep}/></linearGradient>
   <pattern id={prefix+'grid'} width="38" height="38" patternUnits="userSpaceOnUse"><path d="M38 0H0V38" stroke={p.mist} fill="none" strokeWidth=".7" opacity=".12"/><circle r="1.4" fill={p.mist} opacity=".2"/></pattern>
  </defs>
  <path d="M0 0h1040v650H0Z" fill={`url(#${gradient})`}/>
  <ellipse cx="773" cy="189" rx="310" ry="272" fill={`url(#${horizon})`}/>
  <path d="M0 0h1040v650H0Z" fill={`url(#${prefix}grid)`}/>
  <circle cx="809" cy="111" r={sunset?49:35} fill={p.light} opacity=".79"/>
  {!sunset&&<circle cx="823" cy="100" r="32" fill={p.sky[0]} opacity=".87"/>}
  {Array.from({length:64},(_,i)=><circle key={i} cx={30+pseudo(i*7)*980} cy={24+pseudo(i*7+2)*598} r={i%9===0?2:1} fill={p.mist} opacity={.17+.42*pseudo(i+3)}/>)}
  <Clouds p={p}/>
  <path d="M-20 415 80 370l76 35 112-69 73 46 126-65 80 46 57-31 149 86 64-29 83 45 144-23V640H-20Z" fill={p.deep} opacity=".22"/>
  <path d="M-20 473 110 436l56 22 149-60 95 61 88-33 47 29 91-14 80 32 82-59 83 60 159-13v180H-20Z" fill={p.mist} opacity=".10"/>
  <g fill="none" stroke={p.mist} strokeWidth="1" strokeLinecap="round" opacity=".35">
   <path d="M13 608c110 32 253-27 349-24m314 0c130-20 224 30 335 9M74 259l132-31m728 13 72-14M62 68h110m-91 13h49"/>
   <path d="M17 26v18m-6-9h12m974 24v16m-8-8h16" strokeWidth="1.4"/>
  </g>
  {focusIsles.map(id=><Ground key={id} id={id} p={p} sideId={stone} faint={!visible(id)}/>)}
  <g fill="none">
  {lines.map(({id,track,path,open,used,active})=>{
   const color=used?ROUTE_COLORS[open[0]]:p.mist;
   const ticks=cover?0:Math.floor(Math.hypot(STATIONS[track.a].x-STATIONS[track.b].x,STATIONS[track.a].y-STATIONS[track.b].y)/10);
   return <g key={id} opacity={!used&&cover?.22:1}>
    {used&&<path d={path} stroke={color} opacity=".19" strokeWidth="15" strokeLinecap="round"/>}
    <path d={path} stroke={p.deep} strokeWidth={used?'7':'4'} opacity={used?.94:.46}/>
    <path d={path} stroke={active?'#ffab8c':color} strokeLinecap="round" opacity={used||active?.95:.47} strokeWidth={used?'2.5':'1.65'} strokeDasharray={active?'4 6':used?undefined:'3 8'}/>
    {!!(used&&ticks)&&Array.from({length:ticks-1},(_,i)=>{
     const point=coordinate(track,(i+1)/ticks),next=coordinate(track,(i+1.1)/ticks);
     const angle=Math.atan2(next.y-point.y,next.x-point.x)*180/Math.PI+90;
     return <path key={i} d="M-4 0H4" transform={`translate(${point.x} ${point.y}) rotate(${angle})`} stroke={color} strokeWidth="1.2" opacity=".61"/>;
    })}
    {used>1&&<path d={path} stroke={ROUTE_COLORS[open[1]]} strokeWidth="2.7" strokeDasharray="6 11"/>}
   </g>;
  })}
  </g>
  {focusIsles.map(id=><Depot key={id} id={id} p={p} faint={!visible(id)}/>)}
  <Clouds p={p} front/>
  {cover ? [['AB',.54,0],['CE',.54,1],['DF',.63,2]].map(([id,t,i])=><RailTrain key={id} {...coordinate(TRACKS[id],t)} i={i} load={i===0?2:1}/>) :
  run?.trains.map(train=>{
   if(!train)return null;
   const {i,from,to,load,status}=train;
   const a=STATIONS[from],b=STATIONS[to],track=from!==to&&TRACKS[edgeId(from,to)],c=track&&geometry(track).c;
   const animate=motion&&c?{path:`M${a.x} ${a.y}Q${c.x} ${c.y} ${b.x} ${b.y}`,key:run.elapsed,duration}:null;
   return <RailTrain key={i+':'+run.elapsed} x={b.x} y={b.y} i={i} load={load} motion={animate} reverse={from!==to&&b.x<a.x} waiting={status==='weather'||status==='yield'}/>;
  })}
  <g transform="translate(966 598)" opacity=".61" fill="none" stroke={p.light} strokeWidth="1">
   <circle r="22" strokeDasharray="1 5"/><circle r="16" opacity=".34"/><path d="M0-20 4-4 19 0 4 4 0 20-4 4-19 0-4-4Z"/>
   <path d="M0-19 4-4 0 0-4-4Z" fill={p.light}/><circle r="2" fill={p.light}/>
   <text x="0" y="-27" fill={p.light} textAnchor="middle" stroke="none" fontSize="8" fontFamily="monospace">N</text>
  </g>
  {cover&&<g fill={p.mist} opacity=".68" fontSize="9" fontFamily="monospace" letterSpacing="3"><text x="40" y="615">SKY ISLES POSTAL SERVICE</text><text x="40" y="633">37° 28′ · 126° 58′</text></g>}
 </svg>;
}
