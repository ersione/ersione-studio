import React from 'react';
import {LIGHT, WATER, REGIONS} from './engine.js';

export const NODES=[[103,401],[175,366],[245,404],[330,312],[398,271],[469,310],[545,219],[619,179],[691,215],[758,135],[830,96],[903,134]];
const ISLES=[[175,407,1.12,0],[400,312,1.15,1],[619,216,1.12,2],[830,137,1.14,3],[151,162,.31,0],[877,389,.43,2],[314,475,.3,1],[735,375,.38,3]];
const CONTOUR="M-111 -10 -78 -42 -42 -51 47 -52 74 -41 103 -17 111 3 83 32 44 41 23 82 2 106 -15 73 -49 64 -60 39 -94 26 -119 4Z";
function Island({x,y,s,i}) {
  const {tint,terrain}=REGIONS[i];
  return <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d={CONTOUR} fill="#030e22" opacity=".7" transform="translate(3 7)"/>
    <path d={CONTOUR} fill={terrain}/>
    <path d="M-113 4 -79 22 -63 31 -52 60 -40 60 -40 25 -68 0Z M-23 31 2 104 18 75 17 27Z M61 24 48 40 58 33 81 30 105 8Z" fill="#131e34" opacity=".76"/>
    <path d="M-111 -11 -76 -42 -39 -53 46 -53 73 -42 103 -17 112 1 83 23 49 28 20 37 -22 29 -55 30 -95 18 -119 4Z" fill={tint} fillOpacity=".22" stroke={tint} strokeOpacity=".43"/>
    <path d="M-98 4 -74 -30 -31 -43 24 -42 70 -34 99 0 73 14 35 24 -9 27 -44 17 -82 16Z" fill={tint} fillOpacity=".15"/>
    <path d="M-82 9c28 -9 36 -35 68 -35 42 0 47 38 89 25M-70 16c24 -9 38 -29 55 -29 33 0 42 35 78 19M-39 35q17 14 34 9m54 -11 13-6m-34 26 6-8" fill="none" stroke={tint} strokeOpacity=".34" strokeWidth="1.5"/>
    {i===0&&<g fill={tint} fillOpacity=".21" stroke={tint} strokeOpacity=".67" strokeWidth="1.6"><path d="M-43 -6v-48m0 -4q-24 -25 -35 10 15 4 35 -10m1 -9q14 -26 34 -12 3 10 -22 16m28 64v-32m0 4q20 -19 27 -5 -11 12 -27 9m-2 -4q-8 -20 -24 -8 7 12 24 8"/><circle cx="-44" cy="-60" r="5" fill="#d8f5d7"/><circle cx="-4" cy="-33" r="3.5" fill="#c4ffdf"/></g>}
    {i===1&&<><path d="M48 -7q-2 21 14 38 13 15 3 38l-8 18 6 -21q5 -19 -8 -32Q34 17 35 -5Z" fill="#81c7f9" opacity=".62"/><path d="M43 -5Q29 -17 -1 -16t-29 14q9 10 35 8t38 -11Z" fill="#78d4ff" fillOpacity=".55" stroke="#b5f8ff" strokeOpacity=".76"/><path d="M-48 -8v-32m-12 40v-38m21 27v-37m20 29v-25m61 30v-27m10 33v-24m2 111-3 9m10 -2-3 6" fill="none" stroke="#b5e8ff" opacity=".55" strokeWidth="2"/></>}
    {i===2&&<><path d="M-39 -4v-27c0 -35 48 -49 64 -19 4 8 6 14 6 24v20Zm4 -17 62 1m-49 -38v53M8 -67v61m-48 -25h72M38 -2v-22q0-16 15-27l13 20v28M43 -25h22m-11 -24v47" fill="#b3aaff" fillOpacity=".15" stroke="#ddc5ff" strokeOpacity=".68" strokeWidth="1.5"/><circle cx="-5" cy="-48" r="8" fill="#d7b9ff" opacity=".31"/></>}
    {i===3&&<><path d="M-28 2q38 -15 26 -60m-4 42q-10 -16 -25 -16m25 19q21 -15 52 -10" fill="none" stroke="#ffd9a5" strokeWidth="2.3" opacity=".61"/><path d="M0 -92Q-20 -72 -4 -56q-28 -20 -43 -15 8 32 43 17-28 12-28 29 26 5 34 -23 9 26 30 23 1 -22 -24 -29 29 12 45 -9 -18 -14 -44 7Q23 -77 0 -92Z" fill="#ffd0a2" fillOpacity=".38" stroke="#ffd9a2" strokeOpacity=".75"/><circle cx="0" cy="-57" r="7" fill="#ffdfab"/></>}
    <circle cx="-82" cy="-9" r="3" fill={tint} opacity=".72"/><circle cx="82" cy="-8" r="2" fill={tint} opacity=".86"/>
    <circle cx="-69" cy="-17" r="1.5" fill="#efffff"/><circle cx="74" cy="0" r="1.7" fill="#efffff"/>
  </g>;
}
export function MapArt({frontier=1}) {
  const points=NODES.map(([x,y])=>`${x},${y}`).join(' ');
  const active=NODES.slice(0,frontier).map(p=>p.join(',')).join(' ');
  return <svg className="sg-map-art" viewBox="0 0 1000 558" preserveAspectRatio="none" aria-hidden="true">
    <defs><linearGradient id="sg-map-sky" x2="0" y2="1"><stop stopColor="#171c37"/><stop offset="1" stopColor="#0b2a39"/></linearGradient>
    <radialGradient id="sg-map-nebula"><stop stopColor="#ae6ede" stopOpacity=".42"/><stop offset="1" stopColor="#31476d" stopOpacity="0"/></radialGradient>
    <radialGradient id="sg-map-low"><stop stopColor="#389f9a" stopOpacity=".41"/><stop offset="1" stopColor="#345386" stopOpacity="0"/></radialGradient>
    <linearGradient id="sg-map-route"><stop stopColor="#95efc5"/><stop offset=".65" stopColor="#b6bbfc"/><stop offset="1" stopColor="#ffdcad"/></linearGradient></defs>
    <path d="M0 0h1000v558H0Z" fill="url(#sg-map-sky)"/>
    <ellipse cx="729" cy="175" rx="476" ry="220" fill="url(#sg-map-nebula)"/><ellipse cx="230" cy="365" rx="425" ry="193" fill="url(#sg-map-low)"/>
    <path d="M-20 300c224 -5 200 -92 392 -120s284 42 657 -82 M-40 456c208 -15 232 -107 384 -125 194 -25 250 53 379 51s203 -44 313 -114 M-9 477c210 -22 326 -49 434 -18 157 44 404 -1 595 -106" fill="none" stroke="#719cab" strokeOpacity=".14" strokeWidth="2"/>
    {Array.from({length:124},(_,i)=><circle key={i} cx={(i*137.32+13)%1000} cy={(i*i*3.17+21*i)%558} r={i%11===0?1.85:i%3===0?1.2:.68} fill="#d8e9e4" opacity={.17+(i%9)*.076} className={i%11===0?'sg-star':''} style={{animationDelay:`${(i%7)*-.6}s`}}/>)}
    <path d="M105 114c3 22 7 26 28 29-22 3-27 8-28 30-3-23-7-27-29-30 22-3 27-8 29-29Zm357 357c1 11 4 14 14 16-11 1-13 4-14 15-1-11-4-14-15-15 11-2 14-5 15-16ZM941 294c2 12 4 14 16 17-12 2-14 6-16 18-2-12-5-16-17-18 12-3 15-5 17-17Z" fill="#c4f4de" opacity=".46"/>
    {[74,90,107].map((r,i)=><circle key={r} cx="890" cy="61" r={r} fill="none" stroke="#c3acd1" strokeOpacity=".18" strokeDasharray={i===2?'2 5':undefined}/>)}
    {[...ISLES].reverse().map(([x,y,s,i],idx)=><Island key={idx} x={x} y={y} s={s} i={i}/>)}
    <polyline points={points} stroke="#101f35" strokeWidth="7" opacity=".68" fill="none" strokeLinejoin="round"/>
    <polyline points={points} stroke="url(#sg-map-route)" strokeWidth="2" strokeDasharray="3 7" strokeLinecap="round" fill="none" opacity=".8"/>
    {frontier>1&&<polyline points={active} stroke="url(#sg-map-route)" strokeWidth="2.3" strokeLinecap="round" fill="none"/>}
  </svg>;
}
const EDGE=[[32,0],[64,32],[32,64],[0,32]], INNER=[[32,16],[48,32],[32,48],[16,32]];
const COLORS={0:'#71899d',1:'#ffdb94',2:'#8ae7ff',3:'#ffabc5'};
function branches(mask) {
  const dirs=[0,1,2,3].filter(dir=>mask&(1<<dir));
  if(dirs.length!==2) return dirs.map(dir=>`M${EDGE[dir]}L32 32`).join(' ');
  const [a,b]=dirs; return `M${EDGE[a]}L${INNER[a]}Q32 32 ${INNER[b]}L${EDGE[b]}`;
}
const diamond="m32 23 9 9-9 9-9-9Z", star="M32 23q1 8 9 9-8 1-9 9-1-8-9-9 8-1 9-9Z";
function Bloom({color,open,twin}) {
  return <g className={open?'sg-bloom-open':'sg-bloom-closed'} transform="translate(32 32)">
    {open&&<circle r="23" fill={color} opacity=".23" className="sg-bloom-halo"/>}
    <circle r="8" fill="#14283b" stroke={color} strokeOpacity=".62" strokeWidth="1.1"/>
    {Array.from({length:twin?8:6},(_,i)=><path key={i} transform={`rotate(${360*i/(twin?8:6)})`}
      d={open?'M0 -1Q-8 -8 0 -17 8 -8 0 -1Z':'M0 2Q-6 -4 0 -11 6 -4 0 2Z'}
      fill={twin&&i%2===0?'#8de5ff':color} fillOpacity={open?.93:.5}
      stroke={twin&&i%2===0?'#9fe9ff':color} strokeWidth=".75"/>)}
    <circle r={open?4:2.2} fill={open?'#fff7d8':color}/>
    {open&&<path d="M-21 -9l2 4 4 2-4 1-2 4-1-4-4-1 4-2Zm39 15 1 3 3 1-3 1-1 3-1-3-3-1 3-1Z" fill={color} className="sg-petal-spark"/>}
  </g>;
}
export function TileArt({tile,flow,hint}) {
  const rock=tile.kind==='rock', grass=tile.kind==='grass'||tile.kind==='moss';
  return <svg viewBox="0 0 64 64" aria-hidden="true" className={`sg-tile-art sg-kind-${tile.kind}`} style={{'--pulse-color':COLORS[flow.lit]}}>
    {rock&&<g transform={tile.variant%2?'rotate(-15 32 32)':undefined}><path d="M13 48 8 41 16 25 24 16 42 13 51 23 53 43 47 52 23 56Z" fill="#0b1929"/><path d="M11 38 17 23 27 16 41 15 50 23 52 41 45 48 20 50Z" fill="#334351" stroke="#526978" strokeOpacity=".6"/><path d="m18 24 12 -7 13 -1 7 9-18-3-8 14-12 3Z" fill="#657987" opacity=".35"/><path d="M42 49q5 -11 12 -10-2 10-12 10Zm0 0-2-14q9 3 2 14Z" fill="#79c9aa" opacity=".6"/></g>}
    {grass&&<g opacity={tile.kind==='moss'?'.85':'.49'}><path d={tile.variant%2?'M13 49q-8 -6 -5 -13 8 2 5 13m0 0q4 -10 10 -8-1 8-10 8M41 22q4 -9 10 -7-2 8-10 7':'M43 44q-8 -13 -2 -18 6 7 2 18m0 0q7 -12 12 -9-3 8-12 9M21 25q-7 -9 -14 -4 6 7 14 4'} fill="#6bb7a5"/><path d="M6 52q22-5 47-4" fill="none" stroke="#406977" strokeDasharray="2 5"/><circle cx={12+tile.variant*7} cy={40-tile.variant*5} r={tile.kind==='moss'?2:1} fill="#b3e0bb"/></g>}
    {flow.channels.map((c,j)=>{
      const d=branches(c.mask), on=c.energized&&(!tile.gate||flow.open);
      return <g key={j}><path d={d} fill="none" stroke={tile.kind==='bridge'&&j===1?'#22344c':'#0c2031'} strokeWidth={tile.kind==='bridge'&&j===1?17:13} strokeLinecap="round" strokeLinejoin="round"/>
      <path d={d} fill="none" stroke={on?COLORS[c.energized]:tile.gate?'#9691b5':COLORS[0]} strokeWidth={on?5.7:4.3} opacity={on?1:.78} strokeLinecap="round" strokeLinejoin="round" className={on?'sg-active-track':undefined}/>
      {tile.bloom&&!flow.bloom?<path d={d} fill="none" stroke={COLORS[c.allow]} opacity=".65" strokeWidth="2" strokeDasharray="2 3"/>:null}
      {on?<path d={d} className="sg-energy" fill="none" stroke="#fffdf6" strokeWidth="1.7" strokeDasharray="2 13" opacity=".74"/>:null}</g>;
    })}
    {tile.source!==0&&<g><circle cx="32" cy="32" r="17" fill={COLORS[tile.source]} opacity=".14"/><circle cx="32" cy="32" r="12" fill="#182b3d" stroke={COLORS[tile.source]} strokeWidth="1.4"/>
      {tile.source===LIGHT?<><path d={star} fill="#ffebba"/><circle cx="32" cy="32" r="2.5" fill="#fffdf0"/></>:<><path d="M32 22q-8 9-8 14a8 8 0 0 0 16 0q0-4-8-14Z" fill="#94e7ff"/><path d="M28 35q-1 4 3 4" fill="none" stroke="#f0fcff" strokeLinecap="round"/></>}</g>}
    {tile.bloom!==0&&<Bloom color={tile.bloom===WATER?'#8ae7ff':'#ffdb94'} twin={tile.bloom===3} open={flow.bloom}/>}
    {tile.beacon&&<g stroke={flow.lit?'#ffedcf':'#a59dc8'} strokeWidth="1"><path d="m32 18 14 14-14 14-14-14Z" fill="#1b2239"/><path d={tile.beacon==='sun'?diamond:star} fill={flow.lit?'#ffe4af':'#7678a5'}/></g>}
    {tile.gate&&<g stroke={flow.open?'#a5e1d8':'#b2a5d9'} strokeWidth="1.2" fill="#14283d" opacity={flow.open?.67:1}><rect x="22" y="21" width="20" height="22" rx="6"/><path d={tile.gate==='sun'?diamond:star} transform="translate(11 11) scale(.66)" fill={flow.open?'#93e6f4':'#897eac'}/></g>}
    {flow.mix&&<g fill="#ffabc5"><circle cx="32" cy="32" r="9" fill="#562d4f" stroke="#ffabc5"/><path d="M31 25h2v9h-2zM31 36h2v2h-2z"/></g>}
    {tile.anchored&&tile.kind==='pipe'&&<path d="M8 11h7m-3.5-3.5v7" fill="none" stroke="#94aeaf" strokeWidth="1.5" opacity=".78"/>}
    {hint&&<path d="M4 16V5h12M48 5h12v11M60 48v11H48M16 59H4V48" fill="none" stroke="#fff1be" strokeWidth="1.45" strokeLinecap="round"/>}
  </svg>;
}
export function HerbArt() {
  return <svg className="sg-herb-art" viewBox="0 0 180 130" aria-hidden="true">
    <g fill="none" stroke="#80d9bf" strokeOpacity=".26"><ellipse cx="90" cy="65" rx="65" ry="41" transform="rotate(-21 90 65)"/><ellipse cx="90" cy="65" rx="70" ry="45" transform="rotate(23 90 65)" strokeDasharray="2 5"/><circle cx="90" cy="66" r="54"/></g>
    <path d="M89 114q1-23 6-57m-9 43q-4-21-23-23m29 14q10-18 28-19" fill="none" stroke="#82dabe" strokeWidth="2.5" strokeLinecap="round"/>
    <path d="M84 102Q59 98 49 69q29 4 35 33m10-8q14-27 37-24-9 22-37 24" fill="#8adbc1" fillOpacity=".33" stroke="#90e3c6" strokeOpacity=".7"/>
    <g transform="translate(95 54)">{Array.from({length:8},(_,i)=><path key={i} transform={`rotate(${i*45})`} d="M0 0Q-15 -12 0 -32 16 -13 0 0Z" fill={i%2?'#c7b7ff':'#f2d2a7'} fillOpacity={i%2?.59:.75} stroke={i%2?'#cfc5ff':'#ffe2a6'} strokeWidth=".8"/>)}<circle r="8" fill="#ffe0a4" fillOpacity=".51"/><circle r="4.4" fill="#fff1d1"/></g>
    <path d="M40 42q2 6 7 7-6 1-7 7-1-6-7-7 6-1 7-7Zm99-15q1 6 7 7-6 1-7 7-1-6-7-7 6-1 7-7Zm8 72q1 4 5 5-4 1-5 5-1-4-5-5 4-1 5-5Z" fill="#d2edda" opacity=".78"/><circle cx="56" cy="26" r="2" fill="#dfbfef"/><circle cx="37" cy="96" r="1.4" fill="#86edca"/><circle cx="146" cy="64" r="1.5" fill="#ffe2a6"/>
  </svg>;
}
