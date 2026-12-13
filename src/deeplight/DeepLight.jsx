import React,{useEffect,useRef,useState} from 'react';
import {SAVE_KEY,STEP,UPGRADES,ZONES,advance,availableModules,cleanProgress,command,goalReady,installModule,makeDive,nearby,recordsFor,secureProgress} from './engine.mjs';
import {render} from './draw.mjs';
import {acoustic} from './audio.mjs';
import './deeplight.css';

const movement={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',KeyA:'left',KeyD:'right',KeyW:'up',KeyS:'down'};
const kindMark={record:'▣',core:'◈',power:'ϟ',archive:'◇',air:'+'};
const icon={
 sonar:<><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><path d="M12 12l5-5M12 12h.01"/></>,
 map:<><path d="M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16m6-14v16"/></>,
 sound:<><path d="M4 9h4l4-4v14l-4-4H4zM16 9a5 5 0 010 6m2-9a9 9 0 010 12"/></>,
 muted:<><path d="M4 9h4l4-4v14l-4-4H4zM16 10l5 5m0-5l-5 5"/></>,
 action:<><path d="M12 2l10 10-10 10L2 12zM12 8v8m-4-4h8"/></>,
 pause:<path d="M9 5v14m6-14v14"/>,
 arrow:<path d="M20 12H4m7-7l-7 7 7 7"/>,
 left:<path d="M15 6l-6 6 6 6"/>,right:<path d="M9 6l6 6-6 6"/>,up:<path d="M6 15l6-6 6 6"/>,down:<path d="M6 9l6 6 6-6"/>
};
function Glyph({name,size=20}){return <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round">{icon[name]}</svg>;}
function readSave(){try{return cleanProgress(JSON.parse(localStorage.getItem(SAVE_KEY)));}catch{return cleanProgress(null);}}
function save(p){try{localStorage.setItem(SAVE_KEY,JSON.stringify(p));}catch{}return p;}
function readSound(){try{return localStorage.getItem('ersione-deeplight-sound')!=='off';}catch{return true;}}
function fmt(n){return n===null?'':String(Math.max(0,Math.ceil(n))).padStart(2,'0');}
function getDefault(p){return ZONES[Math.min(p.cleared.length,ZONES.length-1)];}
const fixid='dl-map-grid';

function Chart({zone,hud}){
 const top=zone.ceiling.map(x=>x.join(',')).join(' '),bottom=zone.floor.map(x=>x.join(',')).join(' '),dot=Math.min(15,zone.length/125);
 const details=zone.sites.filter(p=>hud?.scanned.includes(p.id));
 const markers=details;
 const id=fixid;
 return <div className="dl-chart">
  <svg viewBox={'0 0 '+zone.length+' 575'} role="img" aria-label="해도: 서쪽 도크와 발견한 신호">
   <defs><pattern id={id} width={zone.length/20} height="52" patternUnits="userSpaceOnUse"><path d={'M'+zone.length/20+' 0H0V52'} fill="none" stroke="#28494e" strokeWidth="3"/></pattern></defs>
   <rect width={zone.length} height="575" fill={'url(#'+id+')'}/>
   <polygon points={'0,0 '+zone.length+',0 '+[...zone.ceiling].reverse().map(x=>x.join(',')).join(' ')} fill="#163841"/>
   <polygon points={bottom+' '+zone.length+',575 0,575'} fill="#163841"/>
   <polyline points={top} fill="none" stroke="#619f9b" strokeWidth="4"/>
   <polyline points={bottom} fill="none" stroke="#619f9b" strokeWidth="4"/>
   {zone.islands.map((p,i)=><polygon key={i} points={p.map(x=>x.join(',')).join(' ')} fill="#163841" stroke="#619f9b" strokeWidth="4"/>)}
   {zone.flows.map((f,i)=><ellipse key={i} cx={f.x} cy={f.y} rx={f.rx} ry={f.ry} fill="#67c7d015" stroke="#469395" strokeWidth="3" strokeDasharray="8 10"/>)}
   {zone.gate&&!hud?.powered&&<path d={'M'+zone.gate+' 96v310'} stroke="#df9b72" strokeWidth="7" strokeDasharray="14 12"/>}
   <circle cx={zone.start.x} cy={zone.start.y} r={dot*1.6} fill="#ffc49131" stroke="#ffc491" strokeWidth="5"/>
   {markers.map(p=><circle key={p.id} cx={p.x} cy={p.y} r={dot} fill={hud.collected.includes(p.id)?'#609388':p.kind==='air'?'#93d5ff':'#ffb985'}/>)}
   {hud&&<circle cx={hud.x} cy={hud.y} r={dot*1.42} fill="#c8ffea" stroke="#4d9b94" strokeWidth="5"/>}
  </svg>
  <div className="dl-chart-key"><span><i/> 서쪽 도크</span><span><i/> 잠수정</span><span><i/> 탐지한 신호</span></div>
 </div>;
}
function Brief({zone,progress,start,showLog}){
 const cleared=progress.cleared.includes(zone.id),locked=ZONES.indexOf(zone)>progress.cleared.length;
 return <>
  <div className="dl-splash-caption">
   <span className="dl-kicker"><i/> 등대 관측소의 마지막 항해</span>
   <h1 id="dl-title">등대 아래의<br/>바다</h1>
   <p>등대의 불이 꺼진 밤, 수심 아래에서 같은 신호가 세 번 들려왔다.</p>
   <button type="button" className="dl-primary" onClick={start} disabled={locked}><Glyph name="down" size={21}/>{cleared?'다시 잠수하기':'잠수 시작'}</button>
   {!!progress.logs.length&&<button className="dl-log-link" type="button" onClick={showLog}>항해 일지 {progress.logs.length}건 ↗</button>}
  </div>
  <div className="dl-splash-coordinate" aria-hidden="true"><span>PELAGIC SURVEY · 03.14 N</span><strong>{String(zone.depth).padStart(3,'0')}<small> m</small></strong><span>작전 해역의 예상 최대 수심</span></div>
  <div className="dl-splash-tags" aria-hidden="true"><span>SUBMERSIBLE 01</span><span>02:14 LOCAL</span></div>
  <div className="dl-splash-horizon" aria-hidden="true"/>
 </>;
}
function MissionList({zone,progress,select,install}){
 const available=availableModules(progress);
 return <div className="dl-mission-grid">
  <section className="dl-console">
   <div className="dl-small-head"><h2>항해 계획</h2><span>{progress.cleared.length} / 3 해역 완료</span></div>
   <div className="dl-zone-selector" aria-label="잠수 해역">
    {ZONES.map((z,i)=><button key={z.id} type="button" aria-pressed={zone===z} disabled={i>progress.cleared.length} onClick={()=>select(z)}>
     <b>{z.code}</b><span><strong>{z.name}</strong><small>{z.depth} m · {progress.cleared.includes(z.id)?'수색 완료':i>progress.cleared.length?'이전 해역 완료 후':'잠수 가능'}</small></span>
    </button>)}
   </div>
   <p className="dl-story">{zone.line} <strong>{zone.objective}</strong></p>
  </section>
  <section className="dl-console">
   <div className="dl-small-head"><h2>{available>0||progress.upgrades.length?'정비 격납고':'잠수 장비'}</h2><span>{available>0?'설치 '+available+'회 가능':'PELAGIC / 01'}</span></div>
   {available>0?<div className="dl-modules">{UPGRADES.filter(u=>!progress.upgrades.includes(u.id)).map(u=><button type="button" key={u.id} onClick={()=>install(u.id)} title={u.desc}><b>{u.code}</b><span><strong>{u.name}</strong><small>{u.desc}</small></span></button>)}</div>:
    <p className="dl-story">{progress.upgrades.length?'설치 완료: '+UPGRADES.filter(u=>progress.upgrades.includes(u.id)).map(u=>u.name).join(' · '):'소나로 숨은 신호를 드러내고 가까이에서 조사하세요. 채취한 기록은 서쪽 도크에 전달해야 보존됩니다.'}</p>}
   {available<=0&&<div className="dl-controls-note">이동 방향키 / WASD · 소나 Space · 조사 E · 해도 M</div>}
  </section>
 </div>;
}
function Overlay({mode,zone,hud,progress,resume,dock,start,setMode,next}){
 const cleared=mode==='secured',lost=mode==='lost',chart=mode==='chart',log=mode==='log';
 const finale=cleared&&progress.cleared.length===3&&zone.id==='station';
 const acquired=zone.sites.filter(p=>hud.collected.includes(p.id)&&p.kind!=='air');
 const logs=ZONES.flatMap(z=>z.sites.filter(s=>progress.logs.includes(s.id)).map(s=>({...s,zone:z.name})));
 const title=chart?'항해 해도':log?'항해 일지':finale?'새벽의 귀환':cleared?'기록 인양 완료':lost?'잠수정 회수':'잠시 정박';
 return <div className="dl-overlay">
  <section className="dl-panel" aria-label={title}>
   <span className="dl-kicker"><i/> {log?'SURVEY ARCHIVE':zone.en} / {finale?'EXPEDITION COMPLETE':cleared?'SECURED':lost?'DIVE ABORTED':'ON HOLD'}</span>
   <h2 tabIndex="-1" data-dl-focus>{title}</h2>
   {chart?<><p>{zone.objective} 주황색 원은 소나에 잡힌 신호입니다.</p><Chart zone={zone} hud={hud}/></>:null}
   {log?<div className="dl-logs">{logs.map(p=><article key={p.id}><span>{p.zone}</span><h3>{p.name}</h3><p>{p.entry}</p></article>)}</div>:null}
   {cleared?<><p>{finale?'새벽이 오기 직전, 수면에서 불빛이 세 번 깜박였다. 우리가 찾아낸 기록을 향한 응답이었다.':'수면 관제소가 기록을 받았습니다. 다른 해역을 잠수하거나 이곳에 남은 신호를 다시 찾을 수 있습니다.'}</p><ul className="dl-found-list">{acquired.map(p=><li key={p.id}>{kindMark[p.kind]} {p.name}</li>)}</ul></>:null}
   {lost?<p>{hud.hull<=0?'선체 손상으로 잠수를 중단했습니다.':hud.escape===0?'수압 경보가 끝나기 전 도크에 닿지 못했습니다.':'산소가 부족해 잠수를 중단했습니다.'} 도크에 전달한 이전 해역의 기록은 보존됩니다.</p>:null}
   {mode==='paused'?<p>소나는 산소를 조금 소모합니다. 산소 부표를 찾거나 서쪽 도크에 연결하면 보급할 수 있습니다.</p>:null}
   <div className="dl-panel-actions">
    {(mode==='paused'||chart)&&<button className="dl-primary" type="button" onClick={resume}>잠수 계속</button>}
    {cleared&&!finale&&ZONES.indexOf(zone)<ZONES.length-1&&<button className="dl-primary" type="button" onClick={next}>다음 해역 브리핑</button>}
    {finale&&<button className="dl-primary" type="button" onClick={()=>setMode('log')}>항해 일지 보기</button>}
    {lost&&<button className="dl-primary" type="button" onClick={start}>같은 해역 다시 잠수</button>}
    {!chart&&<button type="button" onClick={dock}>{log||cleared?'관측소로 돌아가기':'잠수 종료 · 관측소'}</button>}
    {mode==='paused'&&<button type="button" onClick={()=>setMode('chart')}><Glyph name="map" size={16}/> 해도 열기</button>}
   </div>
   {finale&&<div className="dl-badge">◈ 별자리 수첩에 심해 항해 배지 등록</div>}
  </section>
 </div>;
}

export default function DeepLight({onBack,onAchievement}){
 const [progress,setProgress]=useState(readSave);
 const [mode,setMode]=useState('brief');
 const [zone,setZone]=useState(()=>getDefault(progress));
 const [hud,setHud]=useState(()=>makeDive(zone,progress.upgrades));
 const [sound,setSound]=useState(readSound);
 const scene=useRef(null),cv=useRef(null),watch=useRef(hud),stateMode=useRef(mode),prog=useRef(progress),audio=useRef(null),sounds=useRef(sound),achievement=useRef(onAchievement),keyboard=useRef(new Set()),touch=useRef(new Map()),stageFocus=useRef(null);
 if(!audio.current)audio.current=acoustic();
 achievement.current=onAchievement;
 function transition(next){
  if(stateMode.current===next)return;
  keyboard.current.clear();touch.current.clear();stateMode.current=next;setMode(next);
  audio.current.active(next==='dive');
 }
 function select(next){
  const fresh=makeDive(next,prog.current.upgrades);watch.current=fresh;setHud(fresh);setZone(next);
 }
 function updateProgress(updated){prog.current=save(updated);setProgress(updated);}
 function start(){
  const fresh=makeDive(watch.current.zone,prog.current.upgrades);
  watch.current=fresh;setHud(fresh);transition('dive');audio.current.cue('start');stageFocus.current?.focus({preventScroll:true});
 }
 function toBrief(next=watch.current.zone){select(next);transition('brief');}
 function submit(update){
  watch.current=update;
  if(update.event)audio.current.cue(update.event);
  if(update.phase==='secured'){
   const wasComplete=prog.current.cleared.length===3;
   updateProgress(secureProgress(prog.current,update));
   if(!wasComplete&&prog.current.cleared.length===3)achievement.current?.('deeplight');
   transition('secured');setHud(update);
  }else if(update.phase==='lost'){transition('lost');setHud(update);}
 }
 function act(action){
  if(stateMode.current!=='dive')return;
  const now=command(watch.current,action);if(now!==watch.current){submit(now);setHud(now);}
 }
 function toggleSound(){
  const next=!sounds.current;sounds.current=next;setSound(next);audio.current.enable(next);
  try{localStorage.setItem('ersione-deeplight-sound',next?'on':'off');}catch{}
 }
 useEffect(()=>{
  if(mode==='dive')stageFocus.current?.focus({preventScroll:true});
  else if(mode!=='brief')scene.current?.querySelector('[data-dl-focus]')?.focus({preventScroll:true});
 },[mode]);
 useEffect(()=>{
  const canvas=cv.current,ctx=canvas.getContext('2d');if(!ctx)return;
  const soundBox=audio.current;soundBox.enable(sounds.current);
  const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
  const view={w:0,h:0,dpr:1};
  const updateSize=()=>{
   const box=canvas.getBoundingClientRect(),dpr=Math.min(1.7,window.devicePixelRatio||1);
   view.w=box.width;view.h=box.height;view.dpr=dpr;
   canvas.width=Math.max(1,Math.round(box.width*dpr));canvas.height=Math.max(1,Math.round(box.height*dpr));
  };
  const resize=new ResizeObserver(updateSize);resize.observe(canvas);updateSize();
  let raf=0,last=0,acc=0,lastHud=0;
  const frame=now=>{
   const dt=Math.min(.06,(now-(last||now))/1e3);last=now;
   if(stateMode.current==='dive'){
    acc+=dt;
    const input={};for(const key of keyboard.current)input[movement[key]]=true;
    for(const key of touch.current.values())input[key]=true;
    while(acc>=STEP&&stateMode.current==='dive'){submit(advance(watch.current,input));acc-=STEP;}
    if(now-lastHud>90){lastHud=now;setHud(watch.current);}
   }else acc=0;
   render(ctx,watch.current,view,{reduced:reduce.matches,browse:['brief','log'].includes(stateMode.current),dt,now});
   raf=requestAnimationFrame(frame);
  };
  const down=e=>{
   if(e.altKey||e.ctrlKey||e.metaKey||e.target.isContentEditable)return;
   if(e.code==='Escape'&&['dive','paused','chart'].includes(stateMode.current)){
    e.preventDefault();if(!e.repeat)transition(stateMode.current==='dive'?'paused':'dive');return;
   }
   if(e.code==='KeyM'&&['dive','chart'].includes(stateMode.current)){
    e.preventDefault();if(!e.repeat)transition(stateMode.current==='dive'?'chart':'dive');return;
   }
   if(stateMode.current!=='dive')return;
   if(movement[e.code]){e.preventDefault();keyboard.current.add(e.code);}
   else if(e.code==='Space'||e.code==='KeyE'){
    if(e.code==='Space'&&e.target.closest?.('button'))return;
    e.preventDefault();if(!e.repeat)act(e.code==='Space'?'sonar':'action');
   }
  };
  const up=e=>keyboard.current.delete(e.code);
  const blur=()=>{if(stateMode.current==='dive')transition('paused');};
  const hidden=()=>{if(document.hidden)blur();};
  window.addEventListener('keydown',down);window.addEventListener('keyup',up);window.addEventListener('blur',blur);document.addEventListener('visibilitychange',hidden);
  raf=requestAnimationFrame(frame);
  return()=>{cancelAnimationFrame(raf);resize.disconnect();window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);window.removeEventListener('blur',blur);document.removeEventListener('visibilitychange',hidden);soundBox.dispose();};
 },[]);
 const holding=name=>({
  onPointerDown:e=>{e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);touch.current.set(e.pointerId,name);},
  onPointerUp:e=>touch.current.delete(e.pointerId),onPointerCancel:e=>touch.current.delete(e.pointerId),onLostPointerCapture:e=>touch.current.delete(e.pointerId),
  onKeyDown:e=>{if(e.code==='Space'||e.code==='Enter'){e.preventDefault();touch.current.set(name,name);}},
  onKeyUp:e=>{if(e.code==='Space'||e.code==='Enter'){e.preventDefault();touch.current.delete(name);}},
  onBlur:()=>touch.current.delete(name)
 });
 const inDive=mode==='dive',brief=mode==='brief',actionTarget=nearby(hud),phase=goalReady(hud),alert=hud.escape!==null&&inDive;
 const readings=recordsFor(zone),acquiredN=readings.filter(n=>hud.collected.includes(n.id)).length;
 const sonar=Math.max(0,hud.scanReady-hud.time);
 const nearestRecord=zone.sites.filter(s=>!hud.collected.includes(s.id)&&(s.kind==='record'||s.kind==='core'||s.kind==='power'))
  .sort((a,b)=>Math.hypot(a.x-hud.x,a.y-hud.y)-Math.hypot(b.x-hud.x,b.y-hud.y))[0];
 const bearing=nearestRecord?(nearestRecord.x<hud.x-30?'서쪽 ←':nearestRecord.x>hud.x+30?'동쪽 →':nearestRecord.y>hud.y?'아래 ↓':'위쪽 ↑'):'서쪽 도크 ←';
 const distance=nearestRecord?Math.hypot(nearestRecord.x-hud.x,nearestRecord.y-hud.y):Math.hypot(zone.start.x-hud.x,zone.start.y-hud.y);
 const currentDepth=Math.round(zone.depth*.25+zone.depth*.75*Math.max(hud.y,0)/540);
 return <section className="dl" aria-label="등대 아래의 바다">
  <header className="dl-header">
   <div className="dl-brand"><span className="dl-identity"><Glyph name="sonar" size={25}/></span><div><strong>등대 관측소</strong><span>PELAGIC FIELD STATION</span></div></div>
   <div className="dl-head-actions">
    <button type="button" className="dl-icon" aria-label={sound?'효과음 끄기':'효과음 켜기'} aria-pressed={sound} onClick={toggleSound}><Glyph name={sound?'sound':'muted'}/></button>
    <button type="button" className="dl-return" onClick={onBack}><Glyph name="arrow" size={17}/>구름섬 지도</button>
   </div>
  </header>
  <div className={'dl-stage'+(brief||mode==='log'?' dl-theatre':'')+(alert?' dl-alert':'')} ref={scene} data-mode={mode}>
   <canvas ref={cv} aria-hidden="true"/>
   {brief?<Brief zone={zone} progress={progress} start={start} showLog={()=>transition('log')}/>:null}
   {!brief&&mode!=='log'&&<div className="dl-hud" aria-label="잠수 계기판">
    <div className="dl-meter"><span>산소</span><strong>{Math.ceil(hud.air)}<small> / {hud.maxAir}</small></strong><progress aria-label="산소" max={hud.maxAir} value={hud.air} data-low={hud.air<25}/></div>
    <div className="dl-meter"><span>선체</span><strong>{Math.ceil(hud.hull)}<small> %</small></strong><progress aria-label="선체" max="100" value={hud.hull} data-low={hud.hull<45}/></div>
    <div className="dl-meter dl-depth"><span>{zone.name}</span><strong>{currentDepth}<small> m</small></strong></div>
    <div className="dl-tools">{inDive&&<><button type="button" className="dl-icon" aria-label="해도 열기" onClick={()=>transition('chart')}><Glyph name="map"/></button><button type="button" className="dl-icon" aria-label="일시정지" onClick={()=>transition('paused')}><Glyph name="pause"/></button></>}</div>
   </div>}
   {inDive&&<>
    <div tabIndex="-1" className="dl-focus" ref={stageFocus} aria-label="잠수 조작. 방향키 또는 WASD 이동, 스페이스 소나, E 조사, M 해도."/>
    <div className="dl-feedback" aria-live="polite">
     {alert?<strong>수압 경보 · {fmt(hud.escape)}초 · 서쪽 도크로 탈출</strong>:
      hud.atDock?<strong>{phase?'E · 기록을 도크에 전달':'서쪽 도크 · E 보급'}</strong>:
      actionTarget?<strong>E · {actionTarget.name} {actionTarget.kind==='air'?'연결':'조사'}</strong>:
      <strong>{acquiredN} / {readings.length} 항해 목표{phase?' · 서쪽 도크로 복귀':''}</strong>}
     <span>{hud.messageUntil>hud.time?hud.message:phase?'기록 확보 · '+bearing:actionTarget?'E 조사 · M 해도':bearing+' · '+(distance<325?'소나로 신호를 확인하세요.':'아직 목표 신호가 멉니다.')}</span>
    </div>
   </>}
   {!brief&&!inDive&&<Overlay mode={mode} zone={zone} hud={hud} progress={progress} resume={()=>transition('dive')} dock={()=>toBrief()} start={start} setMode={transition} next={()=>toBrief(ZONES[Math.min(ZONES.length-1,ZONES.indexOf(zone)+1)])}/>}
  </div>
  {brief&&<MissionList zone={zone} progress={progress} select={select} install={id=>updateProgress(installModule(prog.current,id))}/>}
  {inDive&&<div className="dl-instruments" aria-label="잠수정 조작">
   <div className="dl-dpad" aria-label="이동 방향"><button aria-label="왼쪽 이동" type="button" {...holding('left')}><Glyph name="left"/></button><button aria-label="위로 이동" type="button" {...holding('up')}><Glyph name="up"/></button><button aria-label="아래로 이동" type="button" {...holding('down')}><Glyph name="down"/></button><button aria-label="오른쪽 이동" type="button" {...holding('right')}><Glyph name="right"/></button></div>
   <div className="dl-continuity"><i/> {hud.atDock?'DOCK LINKED':'DIVE IN PROGRESS'}<small>작전 수역 / {zone.code}</small></div>
   <div className="dl-action-buttons"><button type="button" aria-label="소나 발사" aria-disabled={sonar>0} onClick={()=>act('sonar')}><Glyph name="sonar"/><span>{sonar>0?sonar.toFixed(1)+'초':'소나'}</span></button><button type="button" aria-label="조사 또는 도크 연결" data-ready={!!actionTarget||hud.atDock} onClick={()=>act('action')}><Glyph name="action"/><span>{hud.atDock?'연결':'조사'}</span></button></div>
  </div>}
  <footer className="dl-footer"><span>ERSIONE STUDIO / DEEP WATER EXPEDITION</span><span>{progress.cleared.length===3?'세 해역의 기록을 확보했습니다.':'완료한 해역과 항해 기록은 이 기기에 자동 저장됩니다.'}</span></footer>
 </section>;
}
