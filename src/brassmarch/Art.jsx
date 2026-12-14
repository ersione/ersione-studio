import React, { useId } from 'react';

export function Gear({ size = 23, className }) {
  return <svg className={className} width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true">
    <path d="M17 3h6l1.4 5.2 4.3 1.8 4.7-2.7 4.3 4.3-2.7 4.7 1.8 4.3 5.2 1.4v6l-5.2 1.4-1.8 4.3 2.7 4.7-4.3 4.3-4.7-2.7-4.3 1.8L23 47h-6l-1.4-5.2-4.3-1.8-4.7 2.7-4.3-4.3 2.7-4.7-1.8-4.3L-4 28v-6l5.2-1.4L3 16.3.3 11.6l4.3-4.3L9.3 10l4.3-1.8z" transform="translate(4 -1) scale(.8)" fill="currentColor"/>
    <circle cx="20" cy="19" r="8" fill="#191a17"/>
    <circle cx="20" cy="19" r="3.5" stroke="currentColor" strokeWidth="1.5"/>
  </svg>;
}

const glyphs = {
  move: <><path d="M4 12h15m-5-5 5 5-5 5"/><path d="M7 8 3 12l4 4" opacity=".5"/></>,
  hammer: <><path d="m4 20 8-8m-3-3 5-5 7 7-5 5z"/><path d="m7 2 1 4m-6 1 4 1m13 12 3 1"/></>,
  relay: <><path d="M13 2 5 13h6l-1 9 9-12h-6z"/><path d="M3 17h3m12-12h3"/></>,
  swap: <><path d="M3 8h16m-4-4 4 4-4 4M21 16H5m4-4-4 4 4 4"/></>,
  brace: <><path d="M12 2 4 5v6c0 5 4 8 8 11 4-3 8-6 8-11V5z"/><path d="M12 7v9m-4-5h8"/></>,
  end: <><path d="m5 5 9 7-9 7zm13 0h2v14h-2z"/></>,
  wall: <><path d="M2 5h20v14H2zM2 12h20M9 5v7m6 0v7"/></>,
  pit: <><path d="m3 5 9 5 9-5M6 11l6 4 6-4m-9 6 3 2 3-2"/></>,
  vent: <><path d="M4 20h16M7 16c-4-3 4-5 0-9m5 9c-4-4 4-7 0-12m5 12c-4-3 4-5 0-9"/></>,
  seal: <><circle cx="12" cy="12" r="8"/><path d="m12 6 6 6-6 6-6-6z"/></>,
  done: <path d="m5 12 5 5L20 7"/>,
  target: <><circle cx="12" cy="12" r="6"/><path d="M12 2v5m0 10v5M2 12h5m10 0h5"/></>,
  flag: <><path d="M5 21V4m0 0c7-5 8 6 15 1v11c-7 5-8-6-15-1"/></>,
  chevron: <path d="m8 4 8 8-8 8"/>,
};
export function Glyph({ name, size = 20, className }) {
  return <svg className={className} width={size} height={size} viewBox="0 0 24 24" stroke="currentColor" fill="none" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{glyphs[name] || glyphs.target}</svg>;
}

const palette = {
  hammer: ['#ffe3ac','#bea067','#786649','#43382d','#c98754'],
  relay: ['#ccf6d7','#8ac5ad','#477d76','#243b41','#a37660'],
  gun: ['#f2c8a0','#b5835a','#685049','#332c2b','#f2af67'],
  arc: ['#ffd3cf','#c894a2','#886585','#463847','#f0b87b'],
  ram: ['#f7ccb0','#d18b6a','#8b5644','#4a302e','#edaa6b'],
  boss: ['#ffedbd','#e2a46f','#a15441','#462d30','#f8b275'],
  core: ['#d9fcff','#97dce8','#477d92','#213f51','#a8d7fd'],
};

export function UnitArt({ type }) {
  const id = useId(), C = palette[type];
  if (!C) return null;
  const [ivory, sun, color, black, detail] = C, key = name => id + name, g = name => 'url(#' + key(name) + ')';
  const coat = type === 'hammer' ? '#947047' : '#315950';
  const crew = type === 'hammer' || type === 'relay';
  return <svg className={'br-unit-art br-figure-' + type} viewBox="0 0 104 106" aria-hidden="true">
    <defs>
      <linearGradient id={key('metal')} x1="0%" x2="78%" y2="100%"><stop stopColor={ivory}/><stop offset=".32" stopColor={sun}/><stop offset=".62" stopColor={color}/><stop offset="1" stopColor={black}/></linearGradient>
      <linearGradient id={key('side')} x1="7%" x2="65%" y2="100%"><stop stopColor={color}/><stop offset=".6" stopColor={black}/><stop offset="1" stopColor="#242623"/></linearGradient>
      <linearGradient id={key('leather')} x2="100%" y2="90%"><stop stopColor={detail}/><stop offset=".52" stopColor={coat}/><stop offset="1" stopColor={black}/></linearGradient>
      <radialGradient id={key('light')}><stop stopColor={ivory} stopOpacity=".95"/><stop offset=".46" stopColor={sun} stopOpacity=".41"/><stop offset="1" stopColor={color} stopOpacity="0"/></radialGradient>
    </defs>
    <ellipse cx="53" cy="97" rx="35" ry="7" fill="#101611" opacity=".47"/>
    {crew && <>
      <path d="m28 65 2-21 13-10 24 2 10 15-6 20 4 18-21-4-29 5z" fill={g('leather')} stroke="#25251e" strokeWidth="2"/>
      <path d="M31 66 27 86l-9 6 1 6 22-2 9-21M52 73l10 18 1 7 19-2-2-6-9-7-3-15" fill={g('side')} stroke="#25251e" strokeWidth="2"/>
      <path d="m32 77 11 4m17-1 10-3M28 91l9 1m33 0 6-1" fill="none" stroke={sun} opacity=".56" strokeWidth="1.5"/>
      <path d="M43 34q-14 1-22 10l2 13 13 5 3-7m23-20q8 0 15 10l6 12-9 12-9-8" fill={g('metal')} stroke="#25251e" strokeWidth="2"/>
      <path d="m37 41 15 4 14-5-4 19-6 10-15-3-4-13z" fill={g('side')} stroke={sun} strokeWidth="1.35"/>
      <path d="m52 44 4 11-4 9m-9-15 7 2m9-2 6-2M29 46l7 2m35-4 5 11" stroke={sun} fill="none" strokeWidth="1.45"/>
      <path d="M42 65q6 5 24 2l-2 6q-17 2-28-4z" fill="#4a3026" stroke="#25251e" strokeWidth="1.5"/>
      <path d="m48 65 8 1 1 6-8-1z" fill={g('metal')} stroke="#342d25"/>
      <path d="M31 68l-7-3 3-7 10 2 4 6-3 9-9-3zM64 68l3-12 8-2 9 5-2 8-4 6z" fill={g('metal')} stroke="#24241d" strokeWidth="2"/>
      <path d="M34 64l4 1m-5 3 5 1m31-7 7 2m-8 2 7 2" stroke={black} fill="none" strokeWidth="1.2"/>
      <path d="m41 19 24-1 6 11-6 10-13 2-7-3-6-10z" fill="#ce9f75" stroke="#2c261e" strokeWidth="2"/>
      <path d="m56 29 7 4-5 3m-9-2 5 1M66 24l-3 4" fill="none" stroke="#634032" strokeWidth="1.3"/>
      <path d="M35 19q1-15 20-16 18 0 20 17l-9 7-16-4-14 1z" fill={g('metal')} stroke="#25251e" strokeWidth="2"/>
      <path d="M38 19q11-3 31 2l4 4-10 4-17-3-7 2z" fill="#192523" stroke={sun} strokeWidth="1.7"/>
      <path d="m46 23 8 1m7 0 6 1" stroke={ivory} strokeWidth="1.8" strokeLinecap="round"/>
      <path d="m51 6 11 1 2 10-11-1zm-8 5-4 8m26-9 3 8" fill={sun} opacity=".7"/>
      {type==='hammer' ? <>
        <path d="m78 65-54-27" stroke="#251d19" strokeWidth="6" strokeLinecap="round"/><path d="m78 64-54-27" stroke={detail} strokeWidth="3" strokeLinecap="round"/>
        <path d="m9 15 14-1 15 10 3 14-11 7-14-1L4 34z" fill={g('metal')} stroke="#26241d" strokeWidth="2"/>
        <path d="m9 16 15 9 13 1m-26-9-4 16 8 8 13 1 1-13m-6 10 10-1" fill="none" stroke={ivory} strokeWidth="1.5"/>
        <path d="m15 24 6 3-2 8-7-4z" fill={black} stroke={sun}/>
      </> : <>
        <path d="M82 77 92 23" stroke="#242521" strokeWidth="6" strokeLinecap="round"/><path d="M82 77 92 23" stroke={sun} strokeWidth="2.5"/>
        <path d="M83 35q-5-10 8-20 13 7 10 17l-8 8z" fill={g('metal')} stroke="#243430" strokeWidth="2"/>
        <path d="m92 17 6 9-5 11-8-10z" fill="#baf8df" stroke="#e4ffe9" strokeWidth="1.05"/>
        <path d="m90 13 2-6m7 9 4-3m-20 6-5-3" stroke={ivory} strokeWidth="1.3"/>
        <path d="M80 69q-13 21-39 14" stroke={sun} fill="none" strokeWidth="1.4" opacity=".65"/>
      </>}
    </>}
    {type==='ram'&&<>
      <path d="m30 68-6 13-9 7-3 9 20 1 13-17m14-8 12 17 2 8 21-1-4-9-11-5-3-20" fill={g('side')} stroke="#342322" strokeWidth="2"/>
      <path d="m45 30-13 12 6 23 17 12 22-10 8-23-15-17z" fill={g('metal')} stroke="#352623" strokeWidth="2.3"/>
      <path d="m71 35 12 6 9 16-3 14-8 3-12-9 1-16-10-6z" fill={g('side')} stroke={detail} strokeWidth="1.45"/>
      <path d="m46 10 20-2 12 10-2 17-15 8-16-5-6-14z" fill={g('metal')} stroke="#382622" strokeWidth="2"/>
      <path d="m45 21 26-4 6 4-9 8-17 1-6-5z" fill="#291e21"/>
      <path d="m50 25 17-4m-12 11 12-2" stroke="#ffd691" strokeWidth="1.8"/>
      <path d="m24 39 16 7 3 22-13 20-21-7-6-19 4-18z" fill={g('metal')} stroke="#38261f" strokeWidth="3"/>
      <path d="m23 47 11 4 3 16-10 15-13-6-5-16 4-12z" fill="none" stroke={ivory} strokeWidth="1.6"/>
      <path d="m23 51 4 26m-12-14 17-2m24-13 13 2-4 14-10 4" stroke={black} fill="none" strokeWidth="2"/>
    </>}
    {type==='boss'&&<>
      <path d="M27 39Q15 52 4 91l20 9 12-13 29-1 13 12 19-9-14-47-28-14z" fill="#762e32" stroke="#381f24" strokeWidth="2.5"/>
      <path d="M13 86q12-42 24-46m-6 50 11-36m25-9 15 43m-6-47 13 46" stroke="#e4a477" opacity=".58" fill="none" strokeWidth="1.5"/>
      <path d="m41 74-5 16-10 3v6h24l6-17m3-4 10 14 4 7h19l-2-6-10-5-7-17" fill={g('side')} stroke="#392325" strokeWidth="2"/>
      <path d="m31 37 22-8 23 9 8 18-10 19-21 8-22-15-7-18z" fill={g('metal')} stroke="#382329" strokeWidth="2.2"/>
      <path d="m37 38 13 10 16 1 9-11m-35 20 13-7 18 8-7 11-11 5-13-6z" fill={g('side')} stroke={ivory} strokeWidth="1.4"/>
      <path d="m53 55 7 8-7 8-6-8z" fill="#ffdf9f" stroke="#f7c56c"/>
      <path d="m40 18 27-5 9 12-4 15-14 7-15-8-5-13z" fill={g('metal')} stroke="#382228" strokeWidth="2.1"/>
      <path d="m41 23 10 4 7-5 7 5 8-5-3 9-12 6-13-5z" fill="#2e2624"/>
      <path d="m46 27 8 4m8 0 8-4" stroke="#ffead6" strokeWidth="2.3" strokeLinecap="round"/>
      <path d="m40 20-8-13 13 4 7-10 7 10 16-7-5 17-14-5z" fill={g('metal')} stroke="#512f29" strokeWidth="2"/>
      <path d="m37 11 9 3 6-7 7 8 12-7" fill="none" stroke={ivory} strokeWidth="1.8"/>
      <path d="m88 86 6-58 4 1-7 58z" fill={g('metal')} stroke="#352124" strokeWidth="2.1"/><path d="m91 32-4-15 10-12 5 13-4 17z" fill={g('metal')} stroke="#382122" strokeWidth="2"/><path d="m96 10-5 9 4 9 4-9z" fill="#ffd59e"/>
    </>}
    {type==='gun'&&<>
      <path d="m17 79 15-15h46l12 13-4 14-12 8H23L9 90z" fill={g('side')} stroke="#2b2925" strokeWidth="2.7"/>
      <path d="m29 78 15-7h29l10 8-6 11H25l-7-7z" fill={g('metal')} stroke="#382c25" strokeWidth="1.5"/>
      {[29,48,68].map(x=><g key={x}><circle cx={x} cy="88" r="7" fill="#2e2c28" stroke={color} strokeWidth="2"/><circle cx={x} cy="88" r="2" fill={detail}/></g>)}
      <path d="M24 70V49l13-12 24-3 14 15-1 26-20 8z" fill={g('metal')} stroke="#382823" strokeWidth="2.2"/>
      <path d="m26 54 25 3 21-13m-24 15v17m-18-16 10 2m15-2 13-5" stroke={black} fill="none" strokeWidth="2.3"/>
      <path d="m42 43 14-12 23-18 15 3 4 10-11 11-22 12-13 8z" fill={g('metal')} stroke="#2d2420" strokeWidth="2.4"/>
      <path d="m71 22 7 14m-15-8 5 14m14-28 9 11-8 10" fill="none" stroke={black} strokeWidth="2"/>
      <ellipse cx="94" cy="20" rx="5.5" ry="8" transform="rotate(-38 94 20)" fill="#211e1d" stroke={sun} strokeWidth="2"/>
      <path d="m41 43 8 6-3 4-13-3z" fill={detail}/><path d="m28 68 8 2m31-8 5-2" stroke={ivory} strokeWidth="1.6"/>
    </>}
    {type==='arc'&&<>
      <path d="M30 59 15 72l-3 26m22-32-5 21-9 10m47-37 19 9 8 19m-27-17 8 13v13" fill="none" stroke="#32282f" strokeWidth="6" strokeLinecap="round"/>
      <path d="M30 59 15 72l-3 26m22-32-5 21-9 10m47-37 19 9 8 19m-27-17 8 13v13" fill="none" stroke={sun} strokeWidth="2.3" strokeLinecap="round"/>
      <path d="m28 49 17-12 24 1 14 17-8 18-23 10-23-11z" fill={g('metal')} stroke="#302435" strokeWidth="2.7"/>
      <path d="m42 48 8 9 21-4-7 16-14 4-10-10z" fill={g('side')} stroke={sun} strokeWidth="1.3"/>
      <path d="M44 41l2-21 10-9 11 10v23l-11 5z" fill={g('metal')} stroke="#302435" strokeWidth="2.4"/>
      <path d="m47 26 17-2-3 7-11 3z" fill="#ffdc94"/><ellipse cx="52" cy="50" rx="12" ry="6" fill={g('light')}/>
      <path d="m27 54-9-26m52 22 12-25" stroke={sun} strokeWidth="3"/>
      <path d="M8 23h20m-17-5h14m-12-5h10m49 7h21m-19-5h17m-14-5h11" stroke={ivory} strokeWidth="2.25" strokeLinecap="round"/>
      <path d="M16 8l11 7-7 1 11 7m62-15-11 4 6 3-10 6" fill="none" stroke="#ffe2b8" strokeWidth="1.3"/>
    </>}
    {type==='core'&&<>
      <path d="m17 80 15-18h43l17 18v11l-19 10H33L17 93z" fill={g('side')} stroke="#24323a" strokeWidth="2.4"/>
      <path d="m23 81 15-16h32l17 16-15 9H36z" fill={g('metal')} stroke={sun} strokeWidth="1.25"/>
      <ellipse cx="53" cy="44" rx="31" ry="35" fill={g('light')} opacity=".61"/>
      <path d="M32 70q-9-25 9-47m30 48q11-25-5-48" fill="none" stroke={sun} strokeWidth="5"/>
      <path d="m54 10 16 30-16 32-17-32z" fill={g('metal')} stroke={ivory} strokeWidth="1.5"/><path d="m54 14 8 26-8 27-8-27z" fill={ivory}/>
      <path d="m54 27 3 13-3 15-5-15z" fill="#fffbe4"/><path d="M40 91v6m12-6v6m14-6v6" stroke={sun} strokeWidth="2"/>
    </>}
  </svg>;
}
