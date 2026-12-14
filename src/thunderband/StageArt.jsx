import React,{useId} from 'react';

const colors={
 owl:['#100c16','#342022','#f49855','#ffd493','#ae5a46','#604050'],
 mirror:['#1a0e25','#3b1946','#ed83db','#ffd0ed','#9545aa','#644078'],
 storm:['#080f23','#202249','#6fafff','#d7dcff','#805fe9','#39499b'],
};
const dust=Array.from({length:44},(_,i)=>[28+(i*157)%548,22+(i*197)%348,(i%5+1)*.52]);

function Timpani({x,y,size=1,rim='#d9a775',skin='#eed5af',body='#864d3b',floor='#241621',hit=false}){
 return <g transform={`translate(${x} ${y}) scale(${size})`} className={hit?'tb-timpani tb-timpani-pulse':'tb-timpani'}>
  <ellipse cx="0" cy="56" rx="47" ry="9" fill={floor} opacity=".64"/>
  <path d="M-28 21l-7 32 9 3 10-26m35-9 11 22-8 13 9 1 8-12-6-17" fill={rim} stroke={floor} strokeWidth="2.5"/>
  <path d="M-43-4Q-37 24-27 29c13 11 41 11 55 0Q39 18 43-4z" fill={body} stroke={floor} strokeWidth="3"/>
  <path d="M-35 11q34 20 69 0m-60 15q27 16 52 0M-20 9l5 19m15-16v20M22 8l-6 21" stroke={rim} opacity=".42" fill="none" strokeWidth="2"/>
  <path d="M-45-3c0-9 19-15 45-15S45-12 45-3c0 10-19 16-45 16S-45 7-45-3Z" fill={rim} stroke={floor} strokeWidth="2.3"/>
  <ellipse className="tb-drumhead" cy="-5" rx="37" ry="10" fill={skin} stroke="#fff3ce" strokeWidth="1.2"/>
  <path d="M-30-6Q0-16 28-6M-31 1Q-8 9 30-1" stroke="#765b6a" opacity=".28" fill="none"/>
  {[-35,-22,0,22,35].map((k,i)=><path key={k} d={`M${k} ${i===0||i===4?7:i===2?13:11}v6`} stroke={rim} strokeWidth="2.8"/>)}
 </g>;
}

export const PadDrum=React.memo(function PadDrum({lane=0}){
 const isRight=lane===1;
 return <svg className="tb-pad-drum" viewBox="0 0 110 79" aria-hidden="true" focusable="false"><Timpani x={55} y={21} rim={isRight?'#81bce2':'#e4ab72'} body={isRight?'#375683':'#97563d'} skin={isRight?'#d4f0f3':'#ffe2b4'} hit/></svg>;
});

function Proscenium({kind,accent,bright,depth,edge,lit}){
 return <g>
  <path d="M0 0h600v43C504 17 444 37 393 40S230 41 173 36 65 21 0 55z" fill={edge}/>
  <path d="M-14 0h108Q62 48 59 99t-23 81L12 281H-10zM614 0H506q32 48 35 99t23 81l24 101h26z" fill={depth} stroke={accent} strokeOpacity=".48" strokeWidth="1.5"/>
  <path d="M10 0q21 63 13 153l-16 88M34 0q-9 57 2 110l1 40m38-150q-28 67-25 117M590 0q-21 63-13 153l16 88M566 0q9 57-2 110l-1 40m-38-150q28 67 25 117" stroke={bright} strokeOpacity=".22" fill="none" strokeWidth="5"/>
  <path d="M0 145q17 9 45 5m555-5q-17 9-45 5" stroke={bright} opacity=".55" fill="none" strokeWidth="4"/>
  {[[93,34],[148,27],[452,27],[507,34]].map(([x,y],i)=><g key={x} transform={`translate(${x} ${y}) rotate(${i<2?-16:16})`}><path d="M-12-13h24v27h-24z" fill={edge} stroke={accent} strokeWidth="2"/><path d="M-14 9h28v6h-28z" fill={bright}/><path d="M-15 17-62 276H80L15 17z" fill={lit} opacity=".66"/></g>)}
  <path d="M0 366q300-16 600 0v30Q306 371 0 400z" fill={edge} stroke={accent} strokeOpacity=".40"/>
  {[12,48,87,126,166,207,249,291,333,375,417,458,498,537,577].map((x,i)=><ellipse key={x} cx={x} cy={379+Math.abs(i-7)*.9} rx="5" ry="2.5" fill={bright} opacity=".69"/>)}
 </g>;
}

function Organ({x,y,accent,bright,metal,edge}){
 return <g transform={`translate(${x} ${y})`}>
  <path d="M-105 43v-57l21-28h167l23 27v58h-14v-27h-185v27z" fill="#4a2926" stroke={accent} strokeWidth="2"/>
  <path d="M-92-10-80-28H79l15 18-13 20H-80z" fill={metal} stroke={edge} strokeWidth="2"/>
  {Array.from({length:21},(_,i)=><path key={i} d={`M${-79+i*7.8} -8h7l-1 15h-7z`} fill={bright} stroke={edge} strokeWidth=".8"/>)}
  {Array.from({length:14},(_,i)=><path key={i} d={`M${-73+i*10.3} -8h4v9h-4z`} fill={edge}/>)}
  <path d="M-96 15h191m-31 7h-128v7h128zM-71-34H71" fill="none" stroke={bright} strokeOpacity=".62" strokeWidth="1.4"/>
  {[-87,-70,70,87].map((k,i)=><circle key={k} cx={k} cy={-19-(i%2)*3} r="2.4" fill={bright} opacity=".8"/>)}
 </g>;
}

function StageArt({scene='owl',phase='idle',beat=0}){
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
  <path fill={url('grid')} d="M0 0h600v420H0z" opacity=".44"/>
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
  <Proscenium {...{kind,accent,bright,edge,depth}} lit={url('spot')}/>
  {kind==='owl'&&<g>
   <path d="M189 286c11-68 44-107 108-107s109 42 116 107l-22 39-174 5z" fill={url('wings')} stroke={accent} strokeWidth="2"/>
   <path d="M183 285q40-59 98-60m135 60q-40-59-98-60" fill="none" stroke={bright} strokeOpacity=".5"/>
   <path d="M247 215l-35 46-19 3-18 14 14 9 19-7 29-4 39-42m77-19 35 46 19 3 18 14-14 9-19-7-29-4-39-42" fill={url('metal')} stroke={edge} strokeWidth="2"/>
   {Array.from({length:10},(_,i)=><path key={i} d={`M${190+i*25} 246q${i<5?12:-12} 22 ${i<5?8:-8} 42q12-17 15-33z`} fill={url('metal')} fillOpacity=".44" stroke={accent} strokeOpacity=".28"/>)}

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
   <path d="M299 318q12-25 20-66l39-49 38-14 38 35 34 24 36-56 19 2-12 27-39 56-22 4-47-30-23 31-10 48z" fill={url('wings')} stroke={accent} strokeWidth="2"/>
   <path d="M301 319q-12-25-20-66l-39-49-38-14-38 35-34 24-36-56-19 2 12 27 39 56 22 4 47-30 23 31 10 48z" fill={url('wings')} stroke={accent} strokeWidth="2"/>
   <path d="M131 301q67-4 105-42 7 46 57 67l-72 28-83-9 37-14zM469 301q-67-4-105-42-7 46-57 67l72 28 83-9-37-14z" fill={url('metal')} stroke={edge} strokeWidth="2.2"/>
   <path d="M151 314q56 0 82-31m-62 46q51 1 65-19m213 4q-56 0-82-31m62 46q-51 1-65-19" stroke={bright} strokeOpacity=".48" fill="none"/>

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
   <path d="M217 347l20-148 25-44h74l32 50 26 139-48-19-26 22-20-19-23 18-19-21z" fill={url('wings')} stroke={accent} strokeWidth="2.2"/>
   <path d="m254 199-10 91-13 46m116-132 15 88 15 42m-97-100-8 89m46-89 10 89" stroke={bright} strokeOpacity=".40" strokeWidth="2.2" fill="none"/>
   <path d="m120 225 35-25 43 10 59-28 22 17-10 40-68 25-41-13-29 8zM480 225l-35-25-43 10-59-28-22 17 10 40 68 25 41-13 29 8z" fill={url('metal')} stroke={edge} strokeWidth="2"/>
   <path d="M134 230q37-12 52-4l64-26m216 30q-37-12-52-4l-64-26" stroke={bright} strokeOpacity=".7" strokeWidth="2" fill="none"/>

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
  {kind==='owl'&&<Organ x={300} y={318} {...{accent,bright,edge}} metal={url('metal')}/>}
  {kind==='mirror'&&<g transform="translate(300 241)">
   <ellipse cx="1" cy="103" rx="69" ry="9" fill={edge} opacity=".6"/>
   <path d="M-18 41q-24 16-59 25l18 15q28-5 54-19m17-17 13 29 12 23-3 7-14 2 4-13-18-20-8-17" fill="#e8a4ba" stroke={edge} strokeWidth="2.5"/>
   <path d="m-56 77-11 4-17-10-13 1 14-10 7 5 14 2zm81 20 7-4 7 5-2 9-16 1-3-4 5-3z" fill="#a85a9a" stroke={bright} strokeWidth="1.2"/>
   <path d="M-18-32q-15 0-31-20l-14-17-17-1 9-5 13-2 29 22 21 14m23 7q23 2 38-17 8-10 15-31l8-14 6 3-7 10-5 23-16 24-36 13" fill="#eda6bd" stroke={edge} strokeWidth="2.2"/>
   <path d="M-24 6q21-23 51 2l49 29q-28 26-48 19L9 59l-23-7-24 9q-22 1-48-20z" fill={url('metal')} stroke={edge} strokeWidth="3"/>
   <path d="M-78 39q28 8 53-16m-40 22q29 9 48-10m3 13q7-7 16-21 2 10 10 18m13 4-11-24m41 22q-14 2-31-19m44 13q-18 1-37-17" fill="none" stroke={bright} strokeOpacity=".74" strokeWidth="1.5"/>
   <path d="M-17-38 0-38l25 11-12 17L9 9l-10 4-14-9-2-20-11-9z" fill={url('wings')} stroke={bright} strokeWidth="1.9"/>
   <path d="m-25-28 14 6 16-5 13 2m-32 21 12 5 11-7" fill="none" stroke={accent} strokeWidth="1.5"/>
   <path d="M-13-65q16-12 28 5l-2 16-12 14-12-8-6-17z" fill="#efb4c7" stroke={edge} strokeWidth="2.2"/>
   <path d="M-18-55q-9-17 4-25l9-1 10-6 10 9 9 12-9 9-15-12-8 12z" fill={edge} stroke={accent} strokeWidth="1.6"/>
   <path d="m-16-62-10-14 14 5 8-13 9 11 13-8-3 17-16-5z" fill={url('metal')} stroke={bright} strokeWidth="1.5"/>
   <path d="m-11-54 8 2m5-1 7-5m-10 16 6-2" fill="none" stroke="#4e254c" strokeWidth="1.2"/>
   <path d="M-30-31q20-6 27 8m7 0q9-13 24-8" stroke={bright} strokeWidth="1.6" fill="none"/>
  </g>}
  <Timpani x={kind==='owl'?158:184} y={359} size={kind==='owl'?.91:1.05} rim={kind==='storm'?'#a7acd7':'#ddae87'} skin={kind==='mirror'?'#ffcee5':'#ffe6bf'} body={kind==='storm'?'#6d6596':'#895046'} floor={edge} hit/>
  <Timpani x={kind==='owl'?443:417} y={362} size={kind==='owl'?.91:1.05} rim={kind==='storm'?'#a8cbfb':'#a6bad1'} skin={kind==='storm'?'#d4ecff':'#e2eaf2'} body={kind==='storm'?'#365c98':'#485578'} floor={edge} hit/>
  <path d="M213 357l46-16m128 16-46-16" stroke={bright} strokeWidth="2" strokeOpacity=".55" strokeLinecap="round"/>
 </svg>;
}

export default React.memo(StageArt);
