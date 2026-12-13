import React from 'react';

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

const configurations = {
  hammer: { body: '#a98f56', bright: '#f4ce78', metal: '#504331', trim: '#ffe0a2', light: '#a6f0dc', socket: '#324b46' },
  relay: { body: '#4f9694', bright: '#a9e4cf', metal: '#305152', trim: '#d8f7d8', light: '#ddffd5', socket: '#243747' },
  gun: { body: '#815647', bright: '#dc9571', metal: '#59372d', trim: '#ffb48c', light: '#ffd2a6', socket: '#462525' },
  arc: { body: '#865c66', bright: '#df94a8', metal: '#563947', trim: '#ffc5ca', light: '#ffd0a3', socket: '#4b2443' },
  ram: { body: '#9b6850', bright: '#df9c69', metal: '#583c37', trim: '#ffc391', light: '#ffcca0', socket: '#57342f' },
  boss: { body: '#a36046', bright: '#eeaf70', metal: '#553238', trim: '#ffe0a1', light: '#ffeeaf', socket: '#6b292a' },
  core: { body: '#58879c', bright: '#abdff0', metal: '#35576a', trim: '#e6f5ff', light: '#caffe6', socket: '#245d71' },
};

export function UnitArt({ type }) {
  const c = configurations[type];
  if (!c) return null;
  return <svg className={'br-unit-art br-figure-' + type} viewBox="0 0 76 74" aria-hidden="true">
    <ellipse cx="38" cy="65" rx="27" ry="6" fill="#050706" opacity=".43"/>
    {type === 'core' ? <>
      <path d="m16 56 11-8h22l11 8v9H16z" fill={c.metal} stroke="#141d1e" strokeWidth="2"/>
      <path d="m20 54 6-26 6-8h12l6 8 6 26-9 5H29z" fill={c.body} stroke="#182629" strokeWidth="2"/>
      <path d="M37.5 13 49 31 38 51 27 31z" fill={c.bright} stroke="#203840" strokeWidth="2"/>
      <path d="m37.5 16 5.5 15-5 16-5-16z" fill={c.trim}/>
      <path d="M21 35v13m33-13v13M26 61h5m14 0h5" stroke={c.trim} strokeWidth="2"/>
      <path d="M38 7v5M24 15l4 5m23-5-4 5" stroke={c.bright} strokeWidth="2" opacity=".8"/>
    </> : type === 'gun' ? <>
      <path d="M10 64h15l8-7h10l7 7h16l-7-9-11-8H28l-11 7z" fill={c.metal} stroke="#221a17" strokeWidth="2"/>
      <path d="m17 32 11-13h21l10 13-4 23H21z" fill={c.body} stroke="#221a17" strokeWidth="2"/>
      <path d="m21 31 9-10h19l7 9-11 12H32z" fill={c.bright}/>
      <circle cx="38" cy="39" r="11" fill={c.socket} stroke={c.trim} strokeWidth="2"/>
      <path d="M33 39h10M38 34v10" stroke={c.trim} strokeWidth="1.8"/>
      <path d="m43 29 13-17h13v8L51 36z" fill={c.metal} stroke="#221a17" strokeWidth="2"/>
      <path d="M56 13h11v4H55z" fill={c.trim}/>
    </> : <>
      {type === 'boss' && <path d="m18 27-8 28 8 9 20-8 22 8 7-9-9-28z" fill="#7c3132" stroke="#201919" strokeWidth="2"/>}
      <path d="m27 49-5 13-8 3h18l6-8 6 8h18l-8-4-5-12z" fill={c.metal} stroke="#25201c" strokeWidth="2.5" strokeLinejoin="round"/>
      <path d="m20 29-4 6-4 15 6 5 8-5 3-17m18 0 3 17 8 5 6-5-4-15-5-6" fill={c.metal} stroke="#25201c" strokeWidth="2.5"/>
      <path d="m22 31 9-7h14l10 7-4 21-6 5H31l-6-5z" fill={c.body} stroke="#26221e" strokeWidth="2.5"/>
      <path d="M22 32h32l-5 10H27z" fill={c.bright}/>
      <path d="M29 13h18l5 7-3 15H27l-3-15z" fill={c.body} stroke="#28231d" strokeWidth="2.5"/>
      <path d="M28 20h20l-3 7H31z" fill={c.socket}/>
      <path d="M32 24h12" stroke={c.light} strokeWidth="3" strokeLinecap="round"/>
      <path d="M30 13h16m-14 36h12" stroke={c.trim} strokeWidth="2" strokeLinecap="round"/>
      <circle cx="38" cy="43" r="4" fill={c.socket} stroke={c.trim} strokeWidth="1.3"/>
      {[22, 54].map(x => <circle key={x} cx={x} cy="37" r="2" fill={c.trim}/>)}
      {type === 'hammer' && <><path d="M15 57 6 22" stroke="#2d2421" strokeWidth="6" strokeLinecap="round"/><path d="m4 16 12-8 12 13-11 12-12-3z" fill={c.bright} stroke="#29241b" strokeWidth="2.5"/><path d="m5 17 8-6 7 7-8 7z" fill={c.trim}/></>}
      {type === 'relay' && <><path d="M61 58V23" stroke="#222a29" strokeWidth="5"/><path d="m61 14 8 10-8 12-8-12z" fill={c.light} stroke={c.metal} strokeWidth="2"/><path d="m65 8-2 4m8 3-3 2" stroke={c.trim} strokeWidth="2"/></>}
      {type === 'ram' && <><path d="M13 35 1 38l2 16 11 6 10-6 2-16z" fill={c.bright} stroke="#392b25" strokeWidth="2"/><path d="M14 40v15m-7-9h14" stroke={c.metal} strokeWidth="2"/></>}
      {type === 'arc' && <><path d="m19 30-6-12m43 12 5-12" stroke={c.trim} strokeWidth="2"/><path d="M6 17h9l-5-6h8m40 4h8l-5-7h8" fill="none" stroke={c.bright} strokeWidth="2" strokeLinejoin="round"/></>}
      {type === 'boss' && <><path d="M26 15 21 4l11 4 6-7 6 7 11-4-5 11z" fill={c.trim} stroke="#4d2a27" strokeWidth="2"/><path d="m11 61 4-26m52 27-3-33" stroke={c.trim} strokeWidth="2"/><path d="m62 24 6-11 6 11-6 8z" fill={c.bright} stroke="#4d2a27" strokeWidth="2"/></>}
    </>}
  </svg>;
}
