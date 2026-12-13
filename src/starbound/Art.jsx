import React,{useId} from 'react';

export function Sigil({name,className='',size=42,frame=false}){
 const marks={
 slash:<><path d="M14 48 45 17m-19 37 28-27M12 36l22-22"/><path d="m29 23 6-12 2 9m-20 15-7 9 11-4"/></>,
 shield:<><path d="M32 10c6 5 14 7 20 7v12c0 12-7 20-20 28-13-8-20-16-20-28V17c6 0 14-2 20-7Z"/><path d="M32 18c4 3 9 5 13 6v6c0 9-5 15-13 20-8-5-13-11-13-20v-6c4-1 9-3 13-6Z"/><path d="M32 25v18m-9-9h18"/></>,
 eye:<><path d="M7 32c9-10 16-14 25-14s16 4 25 14c-9 10-16 14-25 14s-16-4-25-14Z"/><path d="M32 14v-5m0 46v-5m-14-4-4 5m32-5 4 5M18 18l-4-5m32 5 4-5"/><circle cx="32" cy="32" r="8"/><path d="M32 25v14m-7-7h14"/></>,
 star:<><path d="m32 6 5 19 19 7-19 5-5 21-5-21-21-5 21-7Z"/><path d="m17 17 6 6m18 18 6 6m0-30-6 6M23 41l-6 6"/><circle cx="32" cy="32" r="3" fill="currentColor"/></>,
 comet:<><path d="M47 12c13 3 8 23-5 29-12 6-19-6-17-14 2-9 12-17 22-15Z"/><path d="M16 42 6 52m18-9L10 57m16-9-9 11m4-27-8 8m28-20a8 8 0 0 0-8 9"/></>,
 wave:<><path d="M6 31c12 0 16-13 27-13 7 0 10 4 10 8 0 5-4 8-9 8 2-6-1-8-5-7-7 2-11 10-23 10m0 8c16 0 19-7 26-7s10 9 26 4m-52 8c16 0 19-5 27-5s11 7 25 3"/><path d="m48 16 3-6m2 10 5-3"/></>,
 mirror:<><path d="m32 7 13 9 6 16-6 16-13 9-13-9-6-16 6-16Z"/><path d="m32 15 10 6 3 11-3 11-10 6-10-6-3-11 3-11Zm-9 18 11-12m-9 18 13-13m-9 17 12-12"/></>,
 book:<><path d="M32 19c-8-7-17-7-24-5v34c9-2 18-2 24 4 6-6 15-6 24-4V14c-7-2-16-2-24 5v33m-18-30c5-1 10 1 13 3m-13 6c5-1 10 1 13 3m10-9c4-2 9-4 13-3m-13 12c4-2 9-4 13-3"/></>,
 thread:<><path d="M9 41c19-20 28 11 44-17M9 33c19-20 28 11 44-17M9 49c19-20 28 11 44-17"/><circle cx="51" cy="13" r="3"/></>,
 sun:<><circle cx="32" cy="32" r="14"/><path d="M32 5v10m0 34v10m27-27H49m-34 0H5m46-19-7 7M20 44l-7 7m38 0-7-7M20 20l-7-7"/><path d="m32 21 2.7 8.3 8.3 2.7-8.3 2.7L32 43l-2.7-8.3L21 32l8.3-2.7Z"/></>,
 planet:<><circle cx="32" cy="32" r="16"/><ellipse cx="32" cy="32" rx="27" ry="7.5" transform="rotate(-30 32 32)"/><path d="M35 16 27 31l8 3-7 14"/></>,
 flame:<><path d="M36 7c1 14 15 16 15 33 0 11-8 17-19 17-10 0-19-8-19-18 0-11 8-14 9-23 8 3 7 12 11 12 4-4 7-10 3-21Z"/><path d="M31 37c7 4 9 8 8 14-3 3-11 3-14-1-2-5 1-9 6-13Z"/></>,
 crescent:<><path d="M45 10a23 23 0 1 0 9 33A22 22 0 0 1 45 10Z"/><path d="m48 18 2 7 7 2-7 2-2 7-2-7-7-2 7-2Z"/></>,
 orbit:<><ellipse cx="32" cy="32" rx="27" ry="11" transform="rotate(-35 32 32)"/><ellipse cx="32" cy="32" rx="27" ry="11" transform="rotate(45 32 32)"/><circle cx="32" cy="32" r="5"/><circle cx="47" cy="16" r="3.4" fill="currentColor"/><circle cx="16" cy="42" r="2.4" fill="currentColor"/></>,
 mend:<><path d="M23 11h18v7l-3 3v9l11 12c4 6-1 12-8 12H23c-7 0-12-6-8-12l11-12v-9l-3-3Z"/><path d="M22 42h20m-10-7v14M25 17h14m-19 0h-6m3-3v6m31 7h8m-4-4v8"/></>,
 eclipse:<><circle cx="31" cy="32" r="20"/><path d="M44 17c-10 5-12 20 1 29M8 32H3m57 0h-5M31 9V4m0 56v-5m19-42 4-4m0 46-4-4M8 9l4 4m0 38-4 4"/><path d="M28 19a13 13 0 0 0 0 26"/></>,
 pulse:<><path d="M5 33h14l5-11 8 23 8-24 5 12h14"/><circle cx="32" cy="32" r="25" strokeDasharray="2 5"/></>,
 gem:<><path d="M32 7 52 22l-5 22-15 13-15-13-5-22Z"/><path d="m32 7 8 17-8 33-8-33Zm-20 15 12 2h16l12-2M32 57 15 34h34Z"/></>,
 time:<><path d="M18 11h28m-28 42h28M22 11v9c0 7 10 10 10 12S22 38 22 44v9m20-42v9c0 7-10 10-10 12s10 6 10 12v9m-16-7 6-5 6 5"/></>,
 };
 return <svg className={className} width={size} height={size} viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{frame&&<g opacity=".34"><circle cx="32" cy="32" r="30" strokeWidth=".65"/><circle cx="32" cy="32" r="25" strokeWidth=".45" strokeDasharray="1 3"/><path d="M32 1v5m0 52v5M1 32h5m52 0h5"/></g>}{marks[name]||marks.star}</svg>;
}

const skyPoints=Array.from({length:101},(_,i)=>[(i*1201%997)/997*700,(i*283%661)/661*366,i%7===0?1.5:i%4===0?1:.55,i%3===0?.38:.65]);
const ship=<g transform="translate(151 257) rotate(-11)" stroke="#dfb39a" strokeWidth="1.1">
 <path d="M-70 12h27m-37 7h29m-20 7h34" fill="none" opacity=".65"/>
 <path d="m-42 10 41 5 52-17-12 19-66 11Z" fill="#201c30"/>
 <path d="m-20 9 16-73 34 61-34 13Z" fill="#b96e72"/>
 <path d="m-28 8 6-38 9 40Z" fill="#83566f"/>
 <path d="M-4-64v80m-11-6 12-57M1 23l22-6" fill="none"/>
 <path d="M-4-64c13 1 21-4 28-9l-28 2Z" fill="#efd0a1"/><circle cx="-13" cy="21" r="1.4" fill="#ffe3a9"/><circle cx="11" cy="17" r="1.4" fill="#ffe3a9"/>
</g>;

export function EncounterArt({kind='baleen',color='#e5a285',hitKey,attacking=false}){
 const gid=useId().replaceAll(':',''), ref=(name)=>`url(#${gid}-${name})`;
 const bg=`url(#${gid}-background)`;
 const eye=<><path d="M-116 2c52-63 142-72 231-3C52 67-41 67-116 2Z" fill={ref('creature')}/><path d="M-100 2C-46-47 51-58 100 0 51 54-50 59-100 2Z" fill="none" opacity=".8"/><ellipse rx="33" ry="41" fill={ref('aura')}/><path d="M0-34 10-11 40 0 11 10 0 34-10 11-40 0-11-10Z" fill="#f4c393"/><path d="M-105-18c24-64 36-75 65-59m145 59c-24-64-36-75-65-59m-145 97c24 64 36 75 65 59m145-59c-24 64-36 75-65 59" fill="none"/><circle r="62" fill="none" strokeDasharray="2 5" opacity=".8"/></>;
 const shapes={
  baleen:<><path d="M-141 10c20-65 105-84 163-68 62 15 95 44 112 36 8-4 13-18 15-26 12 8 19 22 18 26 12 0 28 5 40 17-27 9-53 7-76 4C86-6 66-16 36 1c-57 33-104 55-151 40-19-7-28-17-26-31Z" fill={ref('creature')}/><path d="M-9 20c11 33 32 56 72 54C42 55 32 31 20 15" fill={ref('creature')}/><path d="M-138 17C-80 44-19 8 35-8c46-12 72 8 109 9M-131 27c53 22 97 2 156-23m-141 30c49 18 97-1 133-21" fill="none" opacity=".55"/><path d="m-111 3 44-19 41 6L10-42l41 17 26 10 43 9" fill="none" strokeDasharray="2 3"/><g fill="#ffe2ae"><circle cx="-111" cy="3" r="3"/><circle cx="-67" cy="-16" r="3"/><circle cx="-26" cy="-10" r="3"/><circle cx="10" cy="-42" r="2.5"/><circle cx="51" cy="-25" r="3"/><circle cx="77" cy="-15" r="2"/></g></>,
  moth:<><path d="M-7-35c-17-44-62-75-125-52 3 40 8 72 45 92-21 5-44 20-48 45 42 22 87 13 126-21m16-64c17-44 62-75 125-52-3 40-8 72-45 92 21 5 44 20 48 45-42 22-87 13-126-21" fill={ref('creature')}/><path d="M-14-16C-48-48-86-72-122-78m108 69c-41-18-81-19-107-43m106 63c-35 4-59 26-97 38M14-16C48-48 86-72 122-78M14-9c41-18 81-19 107-43M15 11c35 4 59 26 97 38" fill="none" opacity=".72"/><path d="M-8-25q-14-23-24-23m40 23q14-23 24-23" fill="none"/><ellipse cy="7" rx="9" ry="42" fill={ref('creature')}/><path d="m0-40 5 18 20 5-20 4L0 6l-5-19-20-4 20-5Z" fill="#ffe5b6"/><g fill="none" opacity=".8"><ellipse cx="-72" cy="-32" rx="17" ry="12" transform="rotate(18 -72 -32)"/><ellipse cx="72" cy="-32" rx="17" ry="12" transform="rotate(-18 72 -32)"/><circle cx="-89" cy="37" r="9"/><circle cx="89" cy="37" r="9"/></g></>,
  eye,
  viper:<><path d="M-140 32c75 28 76-112 141-114 89-1 21 124 91 111 28-5 41-19 52-39-4 31-17 54-61 59C15 58 33-44 1-45c-35-2-36 112-103 108-16-1-26-12-38-31Z" fill={ref('creature')}/><path d="M-134 34l-17-23-32 1-15 18 30 11-23 11 37 5 20-12" fill={ref('creature')}/><path d="M-179 24h-11m55 15C-58 69-52-62 1-63 62-64 31 48 86 39c23-4 42-22 49-33M-31-28-16-18m-23 14 14 9m-26 18 13 8M23-54l15-8m3 30 22-5m-16 29 21-2m-7 24 14-4" fill="none"/><circle cx="-166" cy="22" r="3" fill="#ffe2a3"/></>,
  emperor:<><path d="M-176 46c26-30 58-50 96-78l19-37 35 19 26-38 26 38 35-19 19 37c38 28 70 48 96 78l-91-17 17 45-52-19-50 44-50-44-52 19 17-45Z" fill={ref('creature')}/><path d="M-160 42 0 1l160 41m-244-72L0 60l84-90m-110-18L0 13l26-61m-26-42V94" fill="none" opacity=".56"/><circle cy="-1" r="46" fill="#181726"/><circle cy="-1" r="40" fill={ref('aura')}/><circle cy="-1" r="36" fill="none" strokeDasharray="2 3"/><path d="M-32-1C-12-22 14-21 33-1 10 24-13 21-32-1Z" fill="none"/><path d="M0-28 6-8 25-1 6 5 0 26-5 5-25-1-5-8Z" fill="#f9c19a"/><path d="m-92-86 15 9-19 6Zm184 0-15 9 19 6Z" fill="none"/></>,
 };
 return <svg className="sb-encounter-art" viewBox="0 0 700 366" preserveAspectRatio="xMidYMid slice" aria-hidden="true" style={{'--sb-enemy':color}}>
 <defs>
  <radialGradient id={gid+'-background'} cx=".61" cy=".43" r=".72"><stop stopColor={color} stopOpacity=".31"/><stop offset=".65" stopColor="#322941"/><stop offset="1" stopColor="#151726"/></radialGradient>
  <radialGradient id={gid+'-aura'}><stop stopColor={color} stopOpacity=".75"/><stop offset="1" stopColor={color} stopOpacity=".08"/></radialGradient>
  <linearGradient id={gid+'-creature'} x2=".74" y2="1"><stop stopColor={color} stopOpacity=".64"/><stop offset=".52" stopColor="#453447"/><stop offset="1" stopColor="#211a31"/></linearGradient>
 </defs>
 <rect width="700" height="366" fill={bg}/>
 <g fill="#ffe7c4">{skyPoints.map(([x,y,r,o],i)=><circle key={i} cx={x} cy={y} r={r} opacity={o}/>)}</g>
 <g stroke={color} fill="none" opacity=".52" strokeWidth=".75">
   <circle cx="438" cy="155" r="104" strokeDasharray="1 6"/><circle cx="438" cy="155" r="117"/><circle cx="438" cy="155" r="122" opacity=".46"/>
   <path d="M438 19v28m0 219v27m-137-138h29m217 0h29m-236-98 20 20m156 154 20 20m-1-194-20 20M360 232l-20 20"/>
   <ellipse cx="431" cy="174" rx="262" ry="46" transform="rotate(-17 431 174)" strokeDasharray="1 7"/>
   <path d="M13 306c100-33 186-20 296-12 146 9 250-50 371-56M24 317c120-27 209-24 319-17 134 8 240-47 321-50"/>
 </g>
 <g stroke={color} strokeWidth="1.3" strokeLinejoin="round" strokeLinecap="round" transform={kind==='baleen'?'translate(412 153) rotate(-7)':'translate(438 153)'}>
  <g className="sb-creature"><g key={attacking?hitKey:'enemy'} className={attacking?'sb-creature-hit':''}>{shapes[kind]||eye}</g></g>
 </g>
 {ship}
 <g stroke="#f7deb1" strokeWidth="1.1" opacity=".7"><path d="M83 118v16m-8-8h16m508-45v17m-8-9h16M299 266v14m-7-7h14m344-96v10m-5-5h10"/></g>
 </svg>;
}
