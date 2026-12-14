import React,{useId} from 'react';

const skyDots=Array.from({length:146},(_,i)=>({x:(i*237.683)%1000,y:(i*31.917)%283,r:i%17===0?1.65:i%8===0?1:.48,a:.23+(i%11)*.057}));
const verticalWindows=[82,117,152,187,222,257,292];
const shadeRows=Array.from({length:22},(_,i)=>i);
const cloud='M-80 44c64-10 121-13 179-13 56 0 88-22 159-26 58-4 81 23 129 20 58-4 88-27 160-24s131 42 200 43 100-20 156-21 104 27 169 27l-3 42H-80Z';
const moonCrater=[[0,-25,12],[-16,-7,14],[25,-13,9],[10,10,17],[21,31,9],[-23,21,10],[-12,33,4],[34,5,5],[-32,-22,3],[4,-43,2],[17,-28,4]];

function Moon({x=760,y=116,r=53, fill, glow}) {
  return <g transform={`translate(${x} ${y}) scale(${r/53})`}>
    <circle r="106" fill={glow}/>
    <circle r="52.6" fill={fill}/>
    {moonCrater.map(([cx,cy,r],i)=><circle key={i} cx={cx} cy={cy} r={r} fill={i%2?'#c58f7c':'#93819a'} opacity={i%2?.14:.15}/>)}
    <path d="M-39 11q24-11 30-22 8-11 29-9M-17 35Q1 22 14 24m-35-48Q-7-23 0-27" fill="none" stroke="#fff2d8" opacity=".25" strokeWidth="3"/>
    <circle r="52.6" fill="none" stroke="#fcebc7" strokeWidth="1.4" opacity=".7"/>
  </g>;
}
function Pier({x,top=290,depth=110,w=28,color='#35263d'}) {
  return <g opacity=".9"><path d={`M${x} ${top}h${w}l-4 ${depth}h-${w-8}z`} fill={color}/><path d={`M${x+5} ${top+3}v${depth-6}`} stroke="#a58896" opacity=".3"/><path d={`M${x-4} ${top+20}h${w+8}`} stroke="#75637b" strokeWidth="3"/></g>;
}
function StreetLight({x,y, size=1}) {
  return <g transform={`translate(${x} ${y}) scale(${size})`}>
    <circle className="mp-breathe" cx="0" cy="-24" r="26" fill="#e9a96c" opacity=".11"/>
    <circle cx="0" cy="-24" r="13" fill="#f4b878" opacity=".19"/>
    <path d="M0-20v69m-8 0h16M-5-38h10l4 6-2 15H-7l-2-15z" stroke="#392b39" strokeWidth="3.2" fill="#6e4d49"/>
    <path d="M-5-31h10l-2 11h-6z" fill="#ffdb92"/>
    <path d="M-8-33H8M0-38v-4" stroke="#c78366" strokeWidth="1.6"/>
  </g>;
}
function Clock({x,y,r=20,minute=59,hour=11,night=false}) {
  const hand=(degrees,length)=>[Math.sin(degrees*Math.PI/180)*length,-Math.cos(degrees*Math.PI/180)*length];
  const m=hand(minute*6,r*.66),h=hand((hour+minute/60)*30,r*.45);
  return <g transform={`translate(${x} ${y})`}>
    <circle r={r+3} fill={night?'#34364d':'#53383c'} stroke="#a27e71" strokeWidth="1.3"/>
    <circle r={r} fill={night?'#e8ccb6':'#f0d7a9'}/>
    {Array.from({length:12},(_,i)=><path key={i} d={`M0 ${-r+2}V${-r+5}`} transform={`rotate(${i*30})`} stroke="#7d6b6f" strokeWidth={i%3===0?1.5:.75}/>)}
    <path d={`M${h[0]} ${h[1]}L0 0 ${m[0]} ${m[1]}`} stroke="#514353" strokeWidth={r/10} fill="none" strokeLinecap="round"/>
    <circle r="2" fill="#872b44"/>
  </g>;
}

export function CoverArt({variant='missing',ending=false}) {
  const id=useId(), uid=k=>id+k, url=k=>`url(#${uid(k)})`;
  const fog=variant==='signal'?'#393559':'#49415c';
  const win=ending?'#e1ebae':'#ffd18d';
  const rock='M155 342l53-37 30-11 380 3 92 26 76 47-68 18-40 49-35 6-32 29-49-5-22 30-56-28-50 17-70-23-25-31-63-14-40-46-71-14Z';
  return <svg viewBox="0 0 1000 520" preserveAspectRatio="xMidYMid slice" className="mp-cover-art" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id={uid('coverSky')} x2=".38" y2="1" gradientUnits="objectBoundingBox"><stop stopColor="#16152a"/><stop offset=".59" stopColor={variant==='signal'?'#343d5e':'#44314c'}/><stop offset=".84" stopColor="#765365"/><stop offset="1" stopColor="#b97a73"/></linearGradient>
      <radialGradient id={uid('aurora')} cx=".7" cy=".68" r=".58"><stop stopColor="#db9c82" stopOpacity=".26"/><stop offset="1" stopColor="#876482" stopOpacity="0"/></radialGradient>
      <linearGradient id={uid('rock')} x1=".5" x2=".5" y2="1"><stop stopColor="#584250"/><stop offset=".6" stopColor="#322b47"/><stop offset="1" stopColor="#1a192e"/></linearGradient>
      <linearGradient id={uid('window')} x2="0" y2="1"><stop stopColor="#e78c69"/><stop offset=".62" stopColor={win}/><stop offset="1" stopColor="#a95f57"/></linearGradient>
      <linearGradient id={uid('roof')} x2=".66" y2="1"><stop stopColor="#82728d"/><stop offset=".75" stopColor="#49384e"/><stop offset="1" stopColor="#32273d"/></linearGradient>
      <linearGradient id={uid('moon')} x1=".76" x2=".23" y2=".9"><stop stopColor="#fff4cf"/><stop offset="1" stopColor="#d2abc0"/></linearGradient>
      <radialGradient id={uid('glow')}><stop offset=".38" stopColor="#fce8b4" stopOpacity=".26"/><stop offset="1" stopColor="#fce8b4" stopOpacity="0"/></radialGradient>
      <pattern id={uid('tiles')} width="19" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(-8)"><path d="M0 0h19M5 0v9" fill="none" stroke="#d7b0bd" strokeWidth=".6" opacity=".26"/></pattern>
      <clipPath id={uid('rockClip')}><path d={rock}/></clipPath>
    </defs>
    <rect width="1000" height="520" fill={url('coverSky')}/>
    <rect width="1000" height="520" fill={url('aurora')}/>
    <g transform="translate(58 -10)">
      {skyDots.map(({x,y,r,a},i)=><circle key={i} cx={x} cy={y} r={r} opacity={a} fill={i%4===0?'#ffd9a9':'#ddcbe6'}/>)}
      <path opacity=".52" d="M244 103l27-38 55 28 46-30m304 111 39 10 34-20m83-99 27-17 32 26 37-5" stroke="#d1bacd" strokeWidth=".7" strokeDasharray="2 5" fill="none"/>
      {[[244,103],[271,65],[326,93],[372,63],[832,65],[859,48],[891,74],[928,69]].map(([x,y],i)=><path key={i} opacity=".75" d={`M${x-4} ${y}h8m-4-4v8`} stroke="#ffe6ca" strokeWidth="1"/>)}
    </g>
    <Moon x={758} y={120} r={55} fill={url('moon')} glow={url('glow')}/>
    <path d="M654 133q106-13 197-60M676 162q115-17 167-51" stroke="#e8b3aa" opacity=".16" strokeWidth="2" fill="none"/>
    <g className="mp-cloud-back">
      <path d={cloud} transform="translate(-60 209) scale(1.34 .86)" fill="#9a738b" opacity=".26"/>
      <path d={cloud} transform="translate(60 225) scale(1 .66)" fill="#7f627f" opacity=".66"/>
      <path d={cloud} transform="translate(-120 263) scale(1.38 .97)" fill={fog} opacity=".7"/>
    </g>
    <g opacity=".9">
      <path d="M798 286l25-13 16-42 23 36 23 6 33 16-54 12-27 16z" fill="#62506a"/>
      <path d="M839 275v-28h17v32m-21-26 12-14 13 14m-12-14v-9" stroke="#44354f" fill="#44354f"/>
      <path d="M843 262v-6h5v6z" fill="#e6ab76"/>
      <path d="M44 281l33-14 19-19 35 13 28 20-41 25-25-13-31-4z" fill="#66536e"/>
      <path d="M102 263v-19m-6 7h12" stroke="#a48d96" fill="none"/>
    </g>
    <path d={rock} fill={url('rock')} stroke="#a08089" strokeWidth="1.2"/>
    <g clipPath={url('rockClip')}>
      <path d="M155 342l149 11 39 20 59-9 68 20 27-11 85 22 29-21 87-2 29-24 59 22 8-66H162Z" fill="#77606e"/>
      <path d="M326 325l79 94 23 72 34-70-22-40 33 14 44 110 35-27-39-116zm254-4 11 42-16 49 13 75 37-41-13-42 41-52zm97-3-32 45 53 4-9 58 22 1 53-62-13-30zM235 327l65 71 26 46 18-12-11-54-49-62z" fill="#2d263f" opacity=".6"/>
      {shadeRows.map((i)=><path key={i} d={`M${253+i*19} ${351+i%5*3}l${i%3*12-7} ${24+i%6*7} -${i%4*6+5} ${7+i%5*3}`} stroke={i%3===0?'#d0a1a3':'#201e35'} opacity={i%2?.27:.17} fill="none"/>)}
      <path d="M608 368q-45 16-39 51t-31 76" stroke="#83748e" strokeWidth="15" opacity=".46" fill="none"/>
      <path d="M609 367q-45 22-38 51t-31 80" stroke="#c7a6a8" strokeWidth="3" opacity=".65" fill="none"/>
    </g>
    <g transform="translate(509 333)">
      {[0,75,144,218,302,379,453].map((x,i)=><Pier key={x} x={x} top={i*-6} depth={88-i*4} w={26-i*.5}/>)}
      <path d="M-216 1L-40 -6Q125-7 275-38l242-28v10l-233 31Q129 6-37 12l-160 4z" fill="#3b2a40" stroke="#a78389"/>
      <path d="M-212-3l178-5q162-6 312-32l239-27M-212 4l178-5q162-6 312-32l239-27" stroke="#e7abaa" strokeWidth="1.6" fill="none"/>
      {Array.from({length:20},(_,i)=><path key={i} d={`M${-182+i*34} ${i<6?7:-1-(i-6)*4.5}v-12`} stroke="#977e86" strokeWidth="1.4"/>)}
    </g>
    <g transform="translate(403 205)">
      <path d="M-60 78l21-46 188-9 87 51v43H-60Z" fill="#684953"/>
      <path d="M162 57l74 18v42l-74 11z" fill="#47384e"/>
      <path d="M-83 76l39-47 194-18 110 63-101-18-203 23z" fill={url('roof')} stroke="#bc919e" strokeWidth="1.2"/>
      <path d="M-83 76l39-47 194-18 110 63-101-18-203 23z" fill={url('tiles')}/>
      <path d="M-61 82l220-21 79 19M-58 86l215-19 82 19" stroke="#957080" strokeWidth="1.5" fill="none"/>
      <path d="M-62 121l219-5 82-2m-304 13 222-4 84-5" stroke="#b78d84" fill="none" opacity=".63"/>
      {verticalWindows.map((x,i)=><g key={x} transform={`translate(${-42+(x-82)*.93},${i*.04*x/6+86-i*1.2})`}>
        <path d="M-7 23v-16q6-12 15-2v17z" fill={url('window')} stroke="#3d2a3d" strokeWidth="2"/>
        <path d="M0 0v23m-8-12H9" stroke="#754953" strokeWidth="1.1" opacity=".94"/>
      </g>)}
      {[173,193,213].map((x,i)=><path key={x} d={`M${x} ${98+i*3}v-9l9 2v15l-9-1z`} fill={url('window')} opacity=".69"/>)}
      <path d="M16 17L17-38 35-46l29 6v59l-24 14z" fill="#74515d" stroke="#987186" strokeWidth="1.2"/>
      <path d="M40-44l24 4v59L40 33" fill="#594056"/>
      <path d="M12-38L37-79 67-40 39-45z" fill={url('roof')} stroke="#c4919b"/>
      <path d="M37-79v-15m-4 7h8M24 14V-3M56 15V-2" stroke="#caa8a2" fill="none"/>
      <Clock x={37} y={-24} r={11} hour={ending?0:23} minute={ending?8:58}/>
      <path d="M16 45v73l61-2V38" fill="#8d676a" stroke="#dbc0b0"/>
      <path d="M9 41 40 12l43 28-41 10z" fill={url('roof')} stroke="#b68a93"/>
      <path d="M9 41 40 12l43 28-41 10z" fill={url('tiles')}/>
      <path d="M35 116v-29c0-11 26-14 26-4v34" fill={url('window')} stroke="#352c40" strokeWidth="3"/>
      <path d="M48 80v37m-13-19h26" fill="none" stroke="#5c3f4a"/>
      <path d="M21 65l50-5v12l-50 6z" fill="#3c2b42" stroke="#b8a099"/>
      <path d="M28 69l37-4" stroke="#f5cf9b" strokeWidth="1.3" strokeDasharray="3 2 5 3"/>
    </g>
    <g className={ending?'mp-delivery-train':undefined}>
    <g transform="translate(685 293)">
      <path d="M-41 26h86l27-14-1-13-24-4-65 14-23 4z" fill="#3b263f" stroke="#785667"/>
      <path d="M-38 16l30-13 56-12 18 5-25 9-64 14z" fill="#a57883" opacity=".85"/>
      {[0,15,30,45].map((x,i)=><path key={x} d={`M${x} ${9-i*1.5}v6l9-1.8v-6z`} fill="#ffca7e"/>)}
      <circle cx="69" cy="5" r="3.1" fill="#ffecae"/>
      <path d="M69 4l59-14 5 1-62 20" fill="#ffc992" opacity=".18"/>
    </g>
    </g>
    {ending&&<g>
      <g className="mp-two-pulses">
        <circle cx="463" cy="281" r="32" fill="#9bddff" opacity=".16"/>
        <path d="M463 271v20m-10-10h20m-15-5 10 10m0-10-10 10" stroke="#c7f5ff" fill="none" strokeWidth="2"/>
        <circle cx="463" cy="281" r="3.4" fill="#ecffff"/>
      </g>
      <g className="mp-confirm-light">
        <path d="M859 260l65-42m-65 42 77 4" stroke="#ffeab5" strokeWidth="4" opacity=".55"/>
        <circle cx="859" cy="260" r="13" fill="#ffecb3" opacity=".3"/>
        <circle cx="859" cy="260" r="3" fill="#fff4c8"/>
      </g>
    </g>}
    <StreetLight x={342} y={319} size={.76}/>
    <StreetLight x={549} y={321} size={.64}/>
    <StreetLight x={791} y={298} size={.43}/>
    <StreetLight x={628} y={314} size={.57}/>
    <g className="mp-cloud-front">
      <path d={cloud} transform="translate(-114 390) scale(1.2 1.16)" fill="#84627e" opacity=".44"/>
      <path d={cloud} transform="translate(-40 421) scale(1.09 1.17)" fill="#3e3455" opacity=".77"/>
      <path d={cloud} transform="translate(70 456) scale(1.06 1.1)" fill="#24243e" opacity=".82"/>
    </g>
    <g transform="translate(883 219) rotate(-14)" opacity=".7">
      <path d="M-19-6h38v18h-38zM-19-5 0 6l19-11" fill="#c39a91" stroke="#e7c4aa" strokeWidth=".85"/>
      <path d="M-34-2h9m-18 5h15m-24 5h22" fill="none" stroke="#e7c4aa" strokeWidth=".7"/>
    </g>
  </svg>;
}

function Book({x,y,s=1,kind='note',hue='#ecd6b7',turn=0}) {
  return <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${s})`}>
    <path d="M-29-17h65l-4 43h-66z" fill="#241c27" opacity=".7"/>
    <path d="M-33-20h66l-4 41h-65z" fill={hue} stroke="#855f50"/>
    <path d="M-27-15v31m4-26h42m-42 5h37m-37 5h40m-40 5h26m-26 5h33" fill="none" stroke="#8a726b" opacity=".53"/>
    {kind==='ticket'&&<><path d="M14-20V21" stroke="#795d60" strokeDasharray="2 2"/><circle cx="23" cy="5" r="4" fill="#9d4f4c"/></>}
    {kind==='map'&&<path d="M-20 9-10-3-3 12 11-5 20-1" stroke="#713d6a" strokeWidth="1.5" fill="none"/>}
  </g>;
}
function Poster({x,y,w=115,h=107,title,rows=7,variant='timetable'}) {
  return <g transform={`translate(${x} ${y})`}>
    <path d={`M-4-4h${w+8}v${h+8}h-${w+8}z`} fill="#25202f" stroke="#a58273" strokeWidth="2"/>
    <rect width={w} height={h} fill={variant==='map'?'#6e7d84':'#d9b38c'}/>
    <path d={`M5 5h${w-10}v${h-10}H5Z`} fill="none" stroke={variant==='map'?'#cfc6af':'#87635f'} strokeWidth=".75"/>
    <text x={w/2} y="19" textAnchor="middle" fontSize="10" fill={variant==='map'?'#fff1d4':'#60404d'} fontFamily="serif" letterSpacing="2">{title}</text>
    {variant==='map'?<>
      <path d={`M16 ${h-23}H${w-16}M29 ${h-40}H${w-29}M16 ${h-55}q42 3 ${w-33} -7`} fill="none" stroke="#cbbdb2" opacity=".3" strokeWidth=".6" strokeDasharray="2 4"/>
      <path d={`M14 ${h-17}q37-36 ${w-40} -36l12-17M14 ${h-17}q42-8 ${w-43} -19l20-3M14 ${h-17}q58 10 ${w-31} -2`} fill="none" stroke="#f5c89e" strokeWidth="2"/>
      <circle cx="14" cy={h-17} r="3" fill="#f9e9c6"/>
    </>:Array.from({length:rows},(_,i)=><g key={i} opacity={i===3?.83:.56} stroke={i===3?'#914858':'#815f62'} strokeWidth=".78">
      <path d={`M11 ${31+i*(h-35)/rows}h${w-22}`}/>
      <path d={`M20 ${27+i*(h-35)/rows}h${22+i%3*4}m13 0h${w/4+i%4*3}`} strokeWidth="1.25" strokeDasharray="2 2 4 2"/>
    </g>)}
  </g>;
}
function Lamp({x,y,h=75}) {
  return <g transform={`translate(${x} ${y})`}>
    <path d={`M0-${h}v18`} stroke="#c09a83" strokeWidth="2" fill="none"/>
    <circle className="mp-breathe" r="46" fill="#edb67b" opacity=".14"/>
    <circle r="26" fill="#fcbd8d" opacity=".17"/>
    <path d="M-24-8l12-14h25L25-8z" fill="#997063" stroke="#ddae81"/>
    <path d="M-18-8h37l-5 13h-27z" fill="#ffdb9e"/>
    <path d="M-23-8h47" stroke="#e9b695" strokeWidth="2"/>
    <path d="M-15-9l-8 44h46L15-9" fill="#f5ba84" opacity=".09"/>
  </g>;
}
function Crate({x,y,s=1,hue='#72505b',mark='POST'}) {
  return <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-37 39h81l14-10v-48l-54-9-40 9z" fill="#2b2336" opacity=".55"/>
    <path d="M-38 29h66v-48h-66z" fill={hue} stroke="#a88475"/>
    <path d="M28 29l21-10v-47l-21 9zM-38-19l23-10 64 1-21 9z" fill="#694553" stroke="#a88475"/>
    <path d="M-33-14l56 38m-56 0 56-38m-61 12h66m-66 14h66" fill="none" stroke="#b48977" opacity=".4"/>
    <rect x="-23" y="-4" width="38" height="14" rx="1" fill="#bc967d"/>
    <text x="-4" y="5.5" fill="#684854" textAnchor="middle" letterSpacing="1.2" fontSize="7.4" fontFamily="monospace">{mark}</text>
  </g>;
}
function Person({x,y,s=1,who='clerk'}) {
  const jacket=who==='guard'?'#575f74':'#785260';
  return <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cy="53" rx="30" ry="8" fill="#1b1a2a" opacity=".55"/>
    <path d="M-14 17h27l3 36-13 1-4-20-3 20h-13z" fill="#372940"/>
    <path d="M-23 55q0-4 12-4l8 2v5h-19zm26-2 11-2q9 0 11 6H4Z" fill="#221f31"/>
    <path d="M-21-9q7-10 21-10 17 0 23 10L28 17l-9 4-6-13v19l-29-1v-18l-6 12-9-2z" fill={jacket} stroke="#b58783" strokeWidth="1.15"/>
    <path d="M-7-15L0-4l9-11M0-4v30M-12 7h7" fill="none" stroke="#d0a192" strokeWidth="1.1"/>
    <path d="M-10-38q20-10 23 7v10Q11-13 0-13T-12-24z" fill="#cc9c89" stroke="#4d384b"/>
    <path d="M-14-30q1-8 14-7l11 4 7 2-3-10q-8-9-24-3l-9 8 2 8z" fill="#443149" stroke="#947380"/>
    <path d="M-10-39q16-2 26 6l-21 2" fill="#624658"/>
    <path d="M-7-28h2m9 0h2m-7 7h4" fill="none" stroke="#5f3e4b" strokeWidth="1.35" strokeLinecap="round"/>
    <path d="M-28 17l1 7 5-3m41 0 5 4 2-7" fill="#ca9e88"/>
    <circle cx="7" cy="7" r="2.4" fill="#d4ad78"/>
  </g>;
}

const roomPalettes={
  hall:['#2b243c','#5b4156','#694d5b','#453343','#a88478'],
  lost:['#282638','#513947','#5f4953','#3b3443','#a07a76'],
  platform:['#242338','#50435b','#6b5360','#453644','#ab8582'],
  freight:['#2e2637','#5c414c','#6b5256','#403345','#bc937a'],
  signal:['#24213d','#45506f','#5b526d','#352e49','#9c8a9f'],
  bridge:['#242237','#444766','#666079','#39344d','#b08d9a'],
};
const windowRibs=[-72,-46,-20,8,34,60];
function Arch({x,y,scale=1,fill,night,cut}) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <path d="M-87 84v-97a87 87 0 0 1 174 0v97z" fill="#33263b" stroke="#987789" strokeWidth="4"/>
    <path d="M-77 78v-90a77 77 0 0 1 154 0v90z" fill={fill}/>
    <g clipPath={cut}>
      {Array.from({length:29},(_,i)=><circle key={i} cx={(i*46.67)%140-70} cy={(i*13.217)%110-82} r={i%6===0?1.4:.7} fill="#e7d6ef" opacity={.26+i%7*.075}/>)}
      <circle cx="33" cy="-33" r="22" fill={night?'#e5c4c6':'#eccdb0'}/>
      <path d="M-101 34q55-35 89-16t89-12l32 90h-211Z" fill="#6d6585" opacity=".76"/>
      <path d="M-88 61q32-26 63-22l19-28 20 31 26-42 21 46 22-4v39H-88Z" fill="#574962"/>
      <path d="M-94 63q80-42 187-29m-183 36q80-42 187-29" fill="none" stroke="#caa5ab" strokeWidth="1.4" opacity=".45"/>
    </g>
    <path d="M0-89V78m-78-19H78m-78-33H78m-78-38H78M-52-63 0-10l52-53" stroke="#382c47" strokeWidth="3" fill="none"/>
    {windowRibs.map((n,i)=><path key={n} d={`M${n} 62v14`} stroke={i%2?'#c19e94':'#6b5261'} opacity={i%2?.3:.8}/>)}
    <path d="M-91 83H91v9H-91z" fill="#89616c" stroke="#b28a84" strokeWidth="1.5"/>
  </g>;
}
function Desk({x,y,width=370,hue='#77535b',top='#ac7b73'}) {
  return <g transform={`translate(${x} ${y})`}>
    <path d={`M-${width/2+8} 6h${width+16}v78h-${width+16}Z`} fill="rgba(28,19,37,.46)"/>
    <path d={`M-${width/2} 0h${width}v66h-${width}Z`} fill={hue} stroke="#b88a7c" strokeWidth="1.04"/>
    <path d={`M-${width/2+13} 2l14-25h${width-2}l18 25z`} fill={top} stroke="#bc8f7b"/>
    {Array.from({length:4},(_,i)=><rect key={i} x={-width/2+8+i*width/4} y="12" width={width/4-16} height="44" rx="2" fill="#493649" fillOpacity=".24" stroke="#c09688" strokeOpacity=".53"/>)}
    <path d={`M-${width/2-2} 5h${width-4}`} stroke="#d9a080" strokeOpacity=".6"/>
  </g>;
}
function Telegraph({x,y,on=false}) {
  return <g transform={`translate(${x} ${y})`}>
    <path d="M-60 12v-54h118v54z" fill="#48364d" stroke="#ab8888" strokeWidth="2"/>
    <path d="M-65 12H61l13 17H-77Z" fill="#7f5968" stroke="#b38a82"/>
    <path d="M-54-36H53V5H-54Z" fill="#231f35" stroke="#79596c"/>
    {[0,1,2,3,4].map(i=><g key={i} transform={`translate(${-42+i*21} -18)`}>
      <circle r="8" fill={i===1?(on?'#9ad3e3':'#8fa6d7'):'#9a6474'} opacity={i===1?.8:.4} className={i===1?'mp-signal-blink':undefined}/>
      <circle r="3" fill={i===1?'#e4f9f1':'#b18997'}/>
      <path d="M-3 11h7" stroke="#d2adad" opacity=".7"/>
    </g>)}
    <path d="M-40 17v7m13-7v7m13-7v7m13-7v7m13-7v7m13-7v7m13-7v7" stroke="#f0c9ac" opacity=".62"/>
  </g>;
}

export function SceneArt({scene,ending=false,focus=null}) {
  const id=useId(), uid=k=>id+k, url=k=>`url(#${uid(k)})`;
  const [dark,wall,floor,lower,trim]=roomPalettes[scene] || roomPalettes.hall;
  const outdoors=scene==='platform'||scene==='bridge', nice=scene==='signal'||scene==='bridge';
  return <svg viewBox="0 0 1000 525" className="mp-scene-art" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id={uid('wall')} x2="0" y2="1"><stop stopColor={dark}/><stop offset="1" stopColor={wall}/></linearGradient>
      <linearGradient id={uid('floor')} x2="0" y2="1"><stop stopColor={floor}/><stop offset="1" stopColor={dark}/></linearGradient>
      <linearGradient id={uid('glass')} x2=".45" y2="1"><stop stopColor="#343653"/><stop offset="1" stopColor="#987b91"/></linearGradient>
      <radialGradient id={uid('vignette')} cx=".53" cy=".49" r=".72"><stop offset=".47" stopColor="#1b142a" stopOpacity="0"/><stop offset="1" stopColor="#1b142a" stopOpacity=".85"/></radialGradient>
      <radialGradient id={uid('lamp')}><stop stopColor="#f8b274" stopOpacity=".29"/><stop offset="1" stopColor="#e8ac8b" stopOpacity="0"/></radialGradient>
      <radialGradient id={uid('moonGlow')}><stop offset=".4" stopColor="#e1baca" stopOpacity=".23"/><stop offset="1" stopColor="#e1baca" stopOpacity="0"/></radialGradient>
      <clipPath id={uid('arch')}><path d="M-77 78v-90a77 77 0 0 1 154 0v90z"/></clipPath>
      <pattern id={uid('panel')} width="78" height="100" patternUnits="userSpaceOnUse"><path d="M0 0v100m3-100v100M8 7h61v86H8z" fill="none" stroke={trim} strokeOpacity=".26"/></pattern>
      <radialGradient id={uid('spotlight')} gradientUnits="userSpaceOnUse" cx={focus?.[0]??480} cy={focus?.[1]??280} r="113"><stop stopColor="#fff2cf" stopOpacity=".27"/><stop offset=".54" stopColor="#ffe0ad" stopOpacity=".12"/><stop offset="1" stopColor="#ffcd8a" stopOpacity="0"/></radialGradient>
      <linearGradient id={uid('shafts')} x2="0" y2="1"><stop stopColor="#fff1d7" stopOpacity=".24"/><stop offset="1" stopColor="#ffaa7e" stopOpacity="0"/></linearGradient>
      <pattern id={uid('brick')} width="82" height="24" patternUnits="userSpaceOnUse"><path d="M0 0h82m-82 12h82M17 0v12m32 0v12" fill="none" stroke={trim} strokeOpacity=".19"/></pattern>
    </defs>
    <rect width="1000" height="525" fill={url('wall')}/>
    {!outdoors&&<>
      <path d="M0 0h1000v365H0z" fill={url('brick')}/>
      <path d="M0 284h1000v89H0z" fill={lower}/>
      <path d="M0 284h1000v89H0z" fill={url('panel')}/>
      <path d="M0 282h1000m0 7H0m0 77h1000" fill="none" stroke={trim} strokeWidth="2.5" opacity=".57"/>
      {[31,154,413,651,914,987].map((x,i)=><g key={x} opacity={i%2===0?.82:.48}>
        <path d={`M${x} 48h17v320h-17z`} fill={lower} stroke={trim} strokeWidth="1.1"/>
        <path d={`M${x-5} 54h27v8h-27zM${x-4} 357h25v13h-25z`} fill={lower} stroke={trim} strokeWidth="1"/>
      </g>)}
      <path d="M0 34h1000v30H0zM0 67h1000v7H0z" fill={dark} stroke={trim} strokeWidth="1.2"/>
    </>}
    {outdoors&&<>
      {skyDots.map(({x,y,r,a},i)=><circle key={i} cx={x} cy={y} r={r} opacity={a} fill={i%4===0?'#ffd9a9':'#ddcbe6'}/>)}
      <Moon x={620} y={137} r={57} fill={nice?'#ecd0d6':'#eec8ae'} glow={url('moonGlow')}/>
      <g className="mp-cloud-back"><path d={cloud} transform="translate(-90 249) scale(1.2 1.25)" fill="#7f6789" opacity=".55"/><path d={cloud} transform="translate(-110 285) scale(1.28 1.3)" fill="#4f4b6d" opacity=".9"/></g>
      <path d="M34 306l77-13 46-42 61 17 21-18 38 34 30 6-65 36-73-15-78 14zM796 289l52-18 16-29 26 22 28-8 51 37-77 39-39-17z" fill="#514664" stroke="#8b6f84"/>
      <path d="M46 327q213-61 509-48t458-81m-968 140q226-61 512-49t464-82" fill="none" stroke="#b38791" strokeWidth="2" opacity=".54"/>
      <path d="M62 325q251-17 506-9t454-16" fill="none" stroke="#44354c" strokeWidth="7"/>
      <path d="M-15 329h1034m-1034 27h1034m-1034-7h1034" fill="none" stroke="#937486" strokeWidth="2" opacity=".86"/>
      {Array.from({length:17},(_,i)=><path key={i} d={`M${14+i*61} 321v48`} stroke="#70596e" strokeWidth="5"/>)}
    </>}
    <path d="M0 371h1000v155H0z" fill={url('floor')}/>
    <path d="M0 371h1000v155H0z" fill={url('brick')} opacity=".54"/>
    {[0,1,2,3,4].map(i=><path key={i} d={`M0 ${393+i*22}h1000M${476+i*12} 373L${i*272-78} 525`} fill="none" stroke={trim} strokeOpacity=".23" strokeWidth="1.7"/>)}
    <path d="M0 373h1000" stroke={trim} strokeWidth="3"/>
    <ellipse cx="460" cy="429" rx="311" ry="117" fill={url('lamp')}/>
    {!outdoors&&<><ellipse cx="456" cy="221" rx="425" ry="255" fill={url('lamp')}/><ellipse cx="701" cy="269" rx="251" ry="186" fill={url('lamp')}/></>}
    {scene==='hall'&&<>
      <Arch x={520} y={192} fill={url('glass')} cut={url('arch')}/>
      <Arch x={288} y={196} scale={.78} fill={url('glass')} cut={url('arch')}/>
      <Clock x={518} y={96} r={25} hour={23} minute={58}/>
      <Poster x={685} y={157} w={144} h={145} title="D E P A R T U R E S"/>
      {[[84,310,.75],[100,361,.96],[865,322,.82],[918,376,1.04]].map(([x,y,s],i)=><Crate key={x} x={x} y={y} s={s} mark={i%2?'MAIL':'AIR'}/>)}
      <Person x={267} y={303} s={1.16}/>
      <Desk x={481} y={342} width={300}/>
      <Book x={490} y={321} s={1.37} turn={-5}/>
      <Book x={553} y={325} s={.7} hue="#c1a8a2" turn={6}/>
      <Lamp x={414} y={134} h={81}/><Lamp x={584} y={135} h={81}/>
    </>}
    {scene==='lost'&&<>
      <Arch x={208} y={194} scale={.72} fill={url('glass')} cut={url('arch')}/>
      <Poster x={412} y={147} w={145} h={119} title="L O S T  &  F O U N D"/>
      <path d="M562 122h346v278H562Z" fill="#64434e" stroke="#b18877" strokeWidth="2"/>
      <path d="M554 130h365v-18H554Zm0 268h365v-7H554Z" fill="#a67a6c" stroke="#c39881"/>
      {Array.from({length:24},(_,i)=>{const x=573+i%4*81,y=139+Math.floor(i/4)*41,a=i===16;return <g key={i} transform={`translate(${x} ${y})`}><rect width="76" height="37" rx="1" fill={a?'#3d2e44':'#7d545b'} stroke="#ad8175"/><path d="M4 6h65v25H4z" fill="none" stroke="#d3a299" opacity=".35"/><rect x="28" y="8" width="20" height="10" fill="#bca18c"/><path d="M32 23q6 9 13 0" stroke="#c6a88e" fill="none"/><path d="M33 12h11" stroke="#765b61" strokeDasharray="2 1"/></g>;})}
      <Desk x={382} y={363} width={275} hue="#76535b"/>
      <path d="M226 344q4-7 27-10l14-22 26 2 34 30-13 15h-83z" fill="#ab8b7d" stroke="#d1a998"/>
      <path d="M258 336l11-16 23-2 11 17m-68 12h79m-43-29 21 2" fill="none" stroke="#675668"/>
      <Book x={695} y={315} s={.71} kind="ticket" turn={-20}/>
      <Crate x={104} y={366} s={1.18} mark="RETURN"/>
      <Lamp x={320} y={164} h={105}/><Lamp x={678} y={149} h={102}/>
    </>}
    {scene==='platform'&&<>
      <path d="M-6 83 263 53l816 21v49l-822-3L-5 146z" fill="#523e55" stroke="#b18790" strokeWidth="2"/>
      <path d="M-6 99 263 67l816 21m-1085 24 269-32 816 21" fill="none" stroke="#a98491" opacity=".52"/>
      {[62,199,806,938].map(x=><g key={x}><path d={`M${x} 109h18v271h-18z`} fill="#5e4056" stroke="#ac8491" strokeWidth="1.5"/><path d={`M${x-4} 131h26m-26 221h26`} stroke="#d0a299" strokeWidth="5"/></g>)}
      <path d="M262 106v32m224-27v27" stroke="#ab8193" strokeWidth="2"/>
      <path d="M238 137h268v49H238Z" fill="#46354e" stroke="#d0a48f" strokeWidth="2"/>
      <text x="372" y="167" textAnchor="middle" letterSpacing="5" fontSize="17" fill="#f0cbb5" fontFamily="serif">04 / PLATFORM</text>
      <Desk x={471} y={343} width={292} hue="#745057"/>
      <Book x={473} y={319} s={1.29} kind="ticket" turn={5}/>
      <Crate x={677} y={342} s={1.03} mark="L-17"/>
      <path d="M641 327l-2-98 83-8v102z" fill="#553f57" stroke="#9c7c84" strokeWidth="2"/>
      <Book x={703} y={267} s={.82} kind="ticket" turn={-12}/>
      <Person x={265} y={317} s={1.11} who="guard"/>
      <StreetLight x={554} y={248} size={1.08}/>
      <StreetLight x={746} y={258} size={.84}/>
      <g className="mp-cloud-front"><path d={cloud} transform="translate(46 448) scale(1.19 .69)" fill="#9c7f99" opacity=".16"/></g>
    </>}
    {scene==='freight'&&<>
      <Arch x={341} y={190} scale={.81} fill={url('glass')} cut={url('arch')}/>
      <Poster x={174} y={143} w={120} h={117} title="R E L A B E L"/>
      <Poster x={650} y={143} w={156} h={139} title="S T A M P S" rows={4}/>
      {[0,1,2].map((i)=><g key={i} transform={`translate(${678+45*i} 246)`} fill="none" stroke="#884e61" strokeWidth="1.7">
        {i===0?<circle r="7"/>:i===1?<path d="M-7 6 0-7 7 6Z"/>:<rect x="-6" y="-6" width="12" height="12"/>}
      </g>)}
      <Crate x={840} y={315} s={1.3}/><Crate x={892} y={363} s={1.2} mark="TOOLS"/><Crate x={113} y={339} s={1.03}/>
      <Desk x={493} y={355} width={446} hue="#76515a"/>
      <Book x={445} y={327} s={1.38} turn={-3}/>
      <Book x={557} y={337} s={.79} hue="#b28d88" kind="ticket" turn={11}/>
      <path d="M628 337v-12h27v13zm-2-13 4-26h19l8 26m-28-14h20" fill="#6d4759" stroke="#b17b77"/>
      <Lamp x={478} y={156} h={100}/><Lamp x={582} y={153} h={97}/>
    </>}
    {scene==='signal'&&<>
      <Arch x={503} y={188} fill={url('glass')} cut={url('arch')} night/>
      <Clock x={504} y={103} r={25} hour={0} minute={8} night/>
      <Poster x={202} y={151} w={143} h={138} title="B E A C O N  R U L E S"/>
      <Desk x={574} y={358} width={406} hue="#68596e" top="#9f8191"/>
      <Telegraph x={698} y={294} on={ending}/>
      <Book x={490} y={330} s={1.3} hue="#d4b3ad" turn={-12}/>
      <path d="M594 329v-15h31v14m-24-13 15-20m-1 0h10" stroke="#e6b88d" strokeWidth="2" fill="none"/>
      <Lamp x={374} y={149} h={93}/><Lamp x={794} y={136} h={94}/>
      <Crate x={98} y={351} s={1.02} hue="#67536e" mark="SIGNAL"/>
      <g opacity=".46"><path d="M814 321q71 34 87 7t0-120V69" stroke="#caa6a6" fill="none" strokeWidth="3"/><path d="M819 323q71 34 89 8t0-115V64" stroke="#a58faa" fill="none" strokeWidth="1.4"/></g>
    </>}
    {scene==='bridge'&&<>
      <path d="M32 382Q302 333 436 342t556-85M32 393q270-49 404-40t556-85" stroke="#c5a3ae" fill="none" strokeWidth="2.8"/>
      <path d="M31 400Q301 351 437 360t556-86" stroke="#a98991" fill="none" strokeWidth="1.4" strokeDasharray="6 7"/>
      <path d="M28 383q270-50 405-41t559-85" stroke="#7b637c" fill="none" strokeWidth="10" opacity=".62"/>
      <Poster x={200} y={258} w={154} h={122} title="B R I D G E" variant="map"/>
      <path d="M213 380v23m126-23v23" stroke="#b78b9a" strokeWidth="5"/>
      <path d="M744 186v194m-14-181h49m-20-13 33-12-34-10z" stroke="#bd929f" fill="#a67797" strokeWidth="3"/>
      <path className="mp-flag" d="M754 164q31-11 63 5l-14 14-48-7z" fill="#bc7583" stroke="#df9f9f" strokeWidth="1.2"/>
      <Poster x={702} y={222} w={104} h={96} title="W I N D" rows={3}/>
      <Desk x={516} y={374} width={196} hue="#645467" top="#987786"/>
      <Book x={523} y={349} s={1.4} kind="map" hue="#c3a3ac" turn={-5}/>
      <StreetLight x={132} y={338} size={1.1}/><StreetLight x={881} y={300} size={.94}/>
      <g className="mp-cloud-front"><path d={cloud} transform="translate(-140 442) scale(1.3 .78)" fill="#ae899c" opacity=".22"/></g>
    </>}
    {!outdoors&&<path d="M399 138l-89 298h342L426 135zM578 139l-112 306h309L593 137z" fill={url('shafts')} opacity=".38"/>}
    <rect width="1000" height="525" fill={url('vignette')} pointerEvents="none"/>
    {focus&&<circle cx={focus[0]} cy={focus[1]} r="113" fill={url('spotlight')} style={{mixBlendMode:'screen'}}/>}
    <g transform="translate(499 426)" opacity=".17">
      <path d="M-33 18 0-1 33 18 0 37zm3 0 30 17 30-17M-15 16 0 23l15-7" fill="none" stroke="#e9c4b2" strokeWidth="1.15"/>
      <path d="M-51 18h-37m139 0h37" stroke="#e9c4b2" strokeWidth="1.4" strokeDasharray="2 4"/>
    </g>
  </svg>;
}

const evidenceLabels={dispatch:'DISPATCH',schedule:'TIMETABLE',tag:'L-17',index:'INDEX / B',seal:'G-06',receipt:'RECEIPT',label:'L-17',stamp:'IMPRINTS',ledger:'SHIFT LOG',tape:'REISSUE',meter:'00:08',manual:'SIGNAL',note:'TELEGRAPH',topology:'ROUTES',wind:'WIND LOG',old:'17:40'};
export function EvidenceArt({clue}) {
 const id=useId(),uid=k=>id+k,url=k=>`url(#${uid(k)})`;
 const witness=clue.type==='증언', map=['topology','old'].includes(clue.id), stamp=clue.id==='stamp';
 const tag=['tag','label'].includes(clue.id), machine=clue.id==='meter', pouch=clue.id==='seal', notice=clue.type==='안내'||clue.type==='시간표';
 const caption=evidenceLabels[clue.id] || 'WITNESS';
 return <svg viewBox="0 0 412 146" className="mp-evidence-art" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
  <defs>
   <linearGradient id={uid('desk')} x2=".6" y2="1"><stop stopColor="#4d2f37"/><stop offset=".51" stopColor="#583838"/><stop offset="1" stopColor="#241e2a"/></linearGradient>
   <linearGradient id={uid('paper')} x2=".5" y2="1"><stop stopColor="#ffdfad"/><stop offset=".55" stopColor="#e6bc91"/><stop offset="1" stopColor="#ac7d75"/></linearGradient>
   <linearGradient id={uid('metal')} x2=".4" y2="1"><stop stopColor="#aa8f8a"/><stop offset=".28" stopColor="#917579"/><stop offset="1" stopColor="#4a3947"/></linearGradient>
   <radialGradient id={uid('glow')}><stop stopColor="#f2b675" stopOpacity=".54"/><stop offset="1" stopColor="#f2b675" stopOpacity="0"/></radialGradient>
   <pattern id={uid('rings')} width="91" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(-7)"><path d="M0 4q46 15 91 0M0 10q53 14 91 1M0 20q50-10 91 0" fill="none" stroke="#dd9b77" strokeOpacity=".14" strokeWidth=".8"/></pattern>
  </defs>
  <path d="M0 0h412v146H0z" fill={url('desk')}/><path d="M0 0h412v146H0z" fill={url('rings')}/>
  <path d="M0 37l412-7M0 77l412-7M0 121l412-8" stroke="#231827" strokeWidth="2" opacity=".44"/>
  <ellipse cx="160" cy="52" rx="255" ry="145" fill={url('glow')}/>
  <path d="M0 12h71L55 18H0z" fill="#241921"/>
  <path d="M-9 2h53l43 19H-9Z" fill="#64505a" stroke="#aa7b73"/>
  <path d="M21 19H68l112 126h-95z" fill="#ffca75" opacity=".09"/>
  <path d="M336 108q10-35 49-71l6 7q-38 36-47 71l-8 12z" fill="#2d2431" stroke="#aa8180" strokeWidth="1.3"/>
  <path d="m384 39 9-8 7 7-9 8zM336 106l7 5-8 12z" fill="#dcb286"/>
  {witness ? <g transform="translate(199 65) rotate(-9)">
    <path d="M-77-54h154v118H-77z" fill="#271e2a" opacity=".7" transform="translate(4 6)"/>
    <path d="M-77-54h154v118H-77z" fill={url('paper')} stroke="#e6bd9c"/>
    <path d="M-69-46h138v93H-69z" fill="#72565f"/>
    <path d="M8 47v-59a30 30 0 0 1 60 0v59z" fill="#463d57" stroke="#c99a89" opacity=".71"/><path d="M38-40v88M8 9h60" stroke="#e2b18e" opacity=".49"/>
    <Person x={-18} y={30} s={.72} who={clue.id==='guard'?'guard':'clerk'}/>
    <path d="M-66 53h70m-70 5h104" stroke="#795e65" strokeWidth="1" opacity=".52"/>
   </g> : machine ? <g transform="translate(198 70) rotate(-5)">
    <path d="M-97-33h194l13 17v55l-20 12h-173L-106 41V-9z" fill="#34242e" stroke="#211726" strokeWidth="3"/>
    <path d="M-89-39h175l16 15v49l-20 12H-86l-14-11v-50z" fill={url('metal')} stroke="#ddb896" strokeWidth="2"/>
    {[-57,0,57].map((x,i)=><g key={x}><circle cx={x} cy="-2" r="19" fill="#312733" stroke="#cab094" strokeWidth="2"/><circle cx={x} cy="-2" r="11" fill={i===1?'#91cde8':'#715864'}/><circle cx={x-4} cy="-6" r="3" fill="#f5e5cc" opacity=".52"/><path d={`M${x-13} 22h26`} stroke="#d4af97" strokeWidth="1.2"/></g>)}
    <path d="M-73 47q20 28 52 15t45 7m54-24q-1 26 42 26" fill="none" stroke="#974b55" strokeWidth="4"/>
   </g> : pouch ? <g transform="translate(203 67) rotate(-12)">
    <path d="M-119 42q2-30 35-41l43-41h47l42 22 43-7 18 17-19 9-6 38-26 12-64 5-38-8-50 4z" fill="#261d27" transform="translate(3 8)"/>
    <path d="M-119 42q2-30 35-41l43-41h47l42 22 43-7 18 17-19 9-6 38-26 12-64 5-38-8-50 4z" fill="#9d736a" stroke="#d6a17e" strokeWidth="2"/>
    <path d="M-111 39q62 3 79-34t44-32m-67 60Q2 14 49-6m-28 43 61-24m-46-26q12 8 32 7" fill="none" stroke="#674c53" strokeWidth="2" opacity=".78"/>
    <path d="m73-17 15 17m-21-18 15 20m-18-22 12 25" stroke="#edcc9a" strokeWidth="2"/>
    <path d="m-25 5 47-7 9 24-50 10z" fill={url('paper')} stroke="#b9917c"/><text x="1" y="18" textAnchor="middle" fill="#75434f" fontSize="12" fontFamily="serif">G-06</text>
   </g> : <g transform={`translate(205 69) rotate(${tag?-12:clue.id==='note'?6:-5})`}>
    {notice||map?<path d="M-113-55l223 5 3 106-226 3z" fill="#765766" stroke="#c6967c" strokeWidth="2" transform="translate(7 4)"/>:<path d="M-111-51 120-42 115 49-113 57z" fill="#513447" stroke="#a67568" strokeWidth="2" transform="translate(6 4)"/>}
    {tag?<><path d="M-110 4c-78 8-70-76-20-71 28 4 40 34 15 42" fill="none" stroke="#d1aa8a" strokeWidth="2"/>
    <path d="M-103-36 112-39l7 76-222 9-19-15-1-48z" fill={url('paper')} stroke="#f3c59b" strokeWidth="2"/><circle cx="-106" cy="1" r="7" fill="#654c5a" stroke="#a47f6c" strokeWidth="2"/><path d="M-110 3q-14 9-27-8" fill="none" stroke="#eac39a"/> </>:
      <path d="M-108-50 112-48 120 50-108 55-113 17z" fill={url('paper')} stroke="#deb992" strokeWidth="2"/>}
    {!tag&&<path d="M-105-45 104-42l7 87-211 4z" fill="none" stroke="#98696a" opacity=".48"/>}
    <text x={tag?-20:-66} y={tag?-11:-23} textAnchor={tag?'middle':'start'} fill="#613844" fontSize={tag?'22':'15'} fontWeight="700" letterSpacing="3" fontFamily="Georgia,serif">{caption}</text>
    {map?<><path d="M-65 35-36 19-18 22 12 8 51-17M-36 19l-10-24m28 27-2 16 25 4m7-34 43 22 26-14" fill="none" stroke="#715971" strokeWidth="2.6"/><path d="M-36 19 12 8 55 30" fill="none" stroke="#af615f" strokeWidth="1.4" strokeDasharray="4 4"/>{[[-46,-5],[12,8],[55,30],[51,-17]].map(([x,y])=><circle key={x} cx={x} cy={y} r="4" fill="#88535f" stroke="#f4c894"/>)}</>:stamp?
     <g fill="none" stroke="#8b465d" strokeWidth="2.2"><circle cx="-54" cy="13" r="13"/><path d="M-13 26 2 1l15 25zm57-25h25v25H44z"/></g>:
     <>{[-5,5,15,25,35].map((y,i)=><path key={y} d={`M${tag?-59:-84} ${y}h${i%3===0?86:115}m5 0h${22-i*2}`} stroke="#744953" strokeWidth={i===1?1.8:.78} opacity={.48+i%2*.13}/>)}{(tag||clue.id==='schedule')&&<g transform={`translate(${tag?79:77},${tag?18:7}) rotate(11)`} opacity=".72"><rect x="-15" y="-14" width="30" height="28" rx="2" fill="none" stroke="#934651" strokeWidth="2"/><path d="M-9 7V-7H9V7z" fill="none" stroke="#934651" strokeWidth="1.6"/></g>}</>}
   </g>}
  <path d="M7 16V7h19m379 9V7h-19M7 130v9h19m379-9v9h-19" stroke="#efd5b5" strokeOpacity=".48" fill="none"/>
 </svg>;
}
