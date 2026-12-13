import React,{useId} from 'react';

const colors={
 owl:['#100c16','#342022','#f49855','#ffd493','#ae5a46','#604050'],
 mirror:['#1a0e25','#3b1946','#ed83db','#ffd0ed','#9545aa','#644078'],
 storm:['#080f23','#202249','#6fafff','#d7dcff','#805fe9','#39499b'],
};
const dust=Array.from({length:44},(_,i)=>[28+(i*157)%548,22+(i*197)%348,(i%5+1)*.52]);

export default function StageArt({scene='owl',phase='idle',beat=0}){
 const id=useId();
 const kind=colors[scene]?scene:'owl';
 const [edge,depth,accent,bright,medium,lilac]=colors[kind];
 const url=name=>`url(#${id}-${name})`;
 return <svg className={`tb-art tb-art-${kind}`} data-phrase={phase} data-pulse={beat%2} viewBox="0 0 600 420" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs>
   <radialGradient id={id+'-sky'} cy="38%" r="68%"><stop stopColor={depth}/><stop offset="1" stopColor={edge}/></radialGradient>
   <radialGradient id={id+'-halo'}><stop stopColor={bright} stopOpacity=".31"/><stop offset=".55" stopColor={accent} stopOpacity=".14"/><stop offset="1" stopColor={accent} stopOpacity="0"/></radialGradient>
   <linearGradient id={id+'-metal'} x2=".8" y2="1"><stop stopColor={bright}/><stop offset=".34" stopColor={accent}/><stop offset=".63" stopColor={medium}/><stop offset="1" stopColor={edge}/></linearGradient>
   <linearGradient id={id+'-wings'} x1="0" y1="1" x2="1" y2="0"><stop stopColor={edge}/><stop offset=".67" stopColor={depth}/><stop offset="1" stopColor={medium}/></linearGradient>
   <linearGradient id={id+'-spot'} x2="0" y2="1"><stop stopColor={bright} stopOpacity="0"/><stop offset="1" stopColor={accent} stopOpacity=".24"/></linearGradient>
   <linearGradient id={id+'-floor'} x2="0" y2="1"><stop stopColor={depth}/><stop offset="1" stopColor={edge}/></linearGradient>
   <pattern id={id+'-grid'} width="20" height="20" patternUnits="userSpaceOnUse"><path d="M0 20V0h20" fill="none" stroke={accent} strokeOpacity=".10" strokeWidth=".5"/></pattern>
  </defs>
  <path fill={url('sky')} d="M0 0h600v420H0z"/>
  <path fill={url('grid')} d="M0 0h600v420H0z"/>
  <ellipse className="tb-art-halo" cx="300" cy="172" rx="258" ry="200" fill={url('halo')}/>
  <g fill="none" stroke={accent} opacity=".31">
   {[126,145,174,195].map((r,i)=><circle key={r} cx="300" cy="162" r={r} strokeWidth={i%2?.6:1.3} strokeDasharray={i===2?'2 5':undefined}/>)}
   <path d="M300 0v390M40 162h520M70 366L534 35M66 36l468 328" strokeWidth=".55"/>
   {Array.from({length:16},(_,i)=><path key={i} d="M300 13v9" transform={`rotate(${i*22.5},300,162)`}/>)}
  </g>
  <g fill={bright}>{dust.map(([x,y,r],i)=><circle key={i} cx={x} cy={y} r={r} opacity={(i%5+1)*.092}/>)}</g>
  <path d="M0 322h600v98H0z" fill={url('floor')}/>
  <g fill="none" stroke={accent} opacity=".30">{[3,10,22,40,68,100].map(h=><path key={h} d={`M0 ${322+h}h600`}/>)}{[-110,0,100,200,300,400,500,600,710].map(x=><path key={x} d={`M${x} 420L300 294`}/>)}</g>
  <path fill={url('spot')} d="M50 15L188 365h178L79 4zM550 15L412 365H234L521 4z"/>
  <g stroke={accent} fill="none" opacity=".46">
   <path d="M8 310V139q25-24 28-102q14 70 34 102v191M16 325V143q15-18 19-57q7 38 24 55v184M592 310V139q-25-24-28-102q-14 70-34 102v191M584 325V143q-15-18-19-57q-7 38-24 55v184"/>
   <path d="M0 313h117m366 0h117M0 329h102m396 0h102" strokeWidth="2"/>
  </g>
  {kind==='owl'&&<g>
   {[0,1].map(side=><g key={side} transform={side?'translate(600 0) scale(-1 1)':undefined}>
    {Array.from({length:8},(_,i)=><g key={i} transform={`translate(${45+i*16},${86+i*12-(i%3)*6})`}>
     <path d="M0 224V10L6 0l6 10v214z" fill={url('metal')} opacity={.32+i*.065}/>
     <path d="M2 20h8M2 24h8m-8 152h8m-8 13h8m-8 13h8" stroke={edge} strokeWidth="1.5"/>
    </g>)}
    <path d="M84 292Q168 113 295 155l-16 104-56-21-33 45-18-19-64 39z" stroke={accent} strokeWidth="2" fill={url('wings')}/>
    {[0,1,2,3,4].map(i=><path key={i} d={`M${102+i*30} ${282-i*4}q-1 ${-58-i*8} ${73+i*4} ${-93+i*6}`} stroke={accent} opacity=".68" fill="none"/>)}
    <path d="M281 252l-67 29q-10 16-46 18l-40 28 70-7 50-27 24 26 28-22z" fill={url('metal')} stroke={accent}/>
   </g>)}
   <path d="M246 146 224 73q32 3 76 58 44-55 76-58l-22 73 26 76-30 55-50 43-50-43-30-55z" fill={url('metal')} stroke={bright} strokeWidth="2"/>
   <path d="M243 146l-6-50 48 46 15 32 15-32 48-46-6 50 7 55-25 49-39 21-39-21-25-49z" fill={edge} stroke={accent} strokeWidth="2"/>
   <path d="M239 163q38-15 55 30-32 33-55-30zM361 163q-38-15-55 30 32 33 55-30z" fill={url('metal')} stroke={bright}/>
   <g className="tb-art-eyes" fill={bright}><circle cx="270" cy="182" r="7"/><circle cx="330" cy="182" r="7"/>
    <path d="M300 184l13 27-13 33-13-33zM300 276l9 12-9 15-9-15z"/></g>
   <path d="M257 226l15 29m71-29-15 29M265 269l35 37 35-37" fill="none" stroke={bright} opacity=".65"/>
  </g>}
  {kind==='mirror'&&<g>
   <path d="M300 21Q451 115 451 203q0 94-151 153Q149 297 149 203q0-88 151-182z" fill={url('halo')} stroke={accent} strokeWidth="2.3"/>
   <path d="M300 30q142 89 142 173 0 86-142 143-142-57-142-143 0-84 142-173z" fill="none" stroke={bright} opacity=".63"/>
   {[0,1].map(side=><g key={side} transform={side?'translate(600 0) scale(-1 1)':undefined}>
    <path d="M55 25Q158 65 148 154 107 208 76 308l-36 37 11-105 22-54Q111 122 55 25z" fill={url('wings')} stroke={medium} strokeWidth="2"/>
    <path d="M161 115q104 8 128 104l-8 88q-24-34-58-57-33-26-41-50z" fill={url('metal')} stroke={bright} strokeWidth="1.5"/>
    <path d="M206 169q28 3 56 34-36 14-56-34z" fill={edge} stroke={bright} strokeWidth="1.25"/>
    <path d="M241 240q30 19 38 12-14 24-38-12z" fill={edge}/>
    <path d="M163 115l57 36-16-43 34 32" fill="none" stroke={bright} strokeWidth="2"/>
    <circle className="tb-art-eyes" cx="236" cy="190" r="5.6" fill={bright}/>
    {[0,1,2,3].map(i=><path key={i} d={`M${102+i*12} ${170+i*26}l6-12 6 12-6 12z`} stroke={bright} fill={url('halo')}/>)}
   </g>)}
   <path d="M300 37v319m-57-241 57 35 65-24m-63 74-13 34 11 31 12 19m-12-14 23-15" stroke={bright} strokeWidth="1.4" fill="none" opacity=".77"/>
   <path d="M300 67l10 14-10 19-10-19zm0 228 13 15-13 20-13-20z" fill={bright}/>
  </g>}
  {kind==='storm'&&<g>
   <path d="M60 108l47 21-10 12 65 27-42 2 16 17-78-35 14-15-36-25zm479-17-66 33 17 16-68 29 55-2-15 19 79-39-24-12 43-30z" fill={accent} opacity=".6"/>
   {[0,1].map(side=><g key={side} transform={side?'translate(600 0) scale(-1 1)':undefined}>
    {[0,1,2].map((i)=><g key={i} transform={`rotate(${i*21-26},300,213)`}>
     <path d="M302 159q-81 7-138 31l-49-63-18 11 43 95q5 12 21 11l143-28z" fill={url('wings')} stroke={accent} strokeWidth="2"/>
     <circle cx="149" cy="221" r="12" fill={url('metal')} stroke={bright}/>
     <path d="M87 139l-14-18 10-8 15 14m-18 23-17-13 9-9 14 9" stroke={accent} strokeWidth="5" fill="none"/>
     <path d="M84 123 54 59l9-6 33 65z" fill={bright}/>
    </g>)}
   </g>)}
   <path d="M278 107l-25-36 31 12 16-52 16 52 31-12-25 36 28 25 11 120-61 69-61-69 11-120z" fill={url('metal')} stroke={bright} strokeWidth="2"/>
   <path d="M300 104l41 42-8 95-33 51-33-51-8-95z" fill={edge} stroke={accent} strokeWidth="2"/>
   <path d="M300 60v34m-37 57 37 19 37-19m-67 31 30 15 30-15m-52 49 22 12 22-12" stroke={bright} fill="none" strokeWidth="2"/>
   <g className="tb-art-eyes" fill={bright}><path d="M300 170l8 11-8 13-8-13zM268 157l22 10-8 9-15-8zm64 0-22 10 8 9 15-8z"/><circle cx="300" cy="227" r="10"/></g>
   <path d="M300 214l17 13-17 22-17-22z" fill="none" stroke={accent} strokeWidth="2"/>
  </g>}
  <ellipse cx="300" cy="351" rx="170" ry="24" fill={edge} stroke={medium} strokeWidth="2"/>
  <ellipse cx="300" cy="344" rx="166" ry="18" fill={depth} stroke={accent} strokeWidth="1.5"/>
  <ellipse cx="300" cy="344" rx="134" ry="13" fill={url('halo')} stroke={accent} strokeOpacity=".4"/>
  <path d="M300 338l12 6-12 6-12-6zM168 343h104m56 0h104" stroke={bright} strokeWidth="1" fill="none" opacity=".8"/>
 </svg>;
}
