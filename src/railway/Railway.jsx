import React,{useEffect,useMemo,useRef,useState} from 'react';
import {LEVELS,ROUTE_COLORS,SAVE_KEY,STATIONS,TRACKS,available,coordinate,decodeSave,disconnected,edgeId,emptyLines,planIssues,simulation,stamps,trackCost} from './engine.js';
import {RailArt} from './RailArt.jsx';
import './railway.css';

const two=n=>String(n).padStart(2,'0');
const routeNames=['금빛선','파도선','자운선'];
const marks=['◇','◈','◆'];
const zeroStats={delivered:0,late:0,elapsed:0,queue:[],arrived:[],lastLog:[],trains:[],status:'running',conflicts:0,blocked:0};
const icons={
 rail:<><path d="M6 20l2.5-4m9.5 4-2.5-4M5 10h14M12 4v6"/><rect x="5" y="3" width="14" height="14" rx="4"/><path d="M8.5 13.4h.4m6.2 0h.4"/></>,
 post:<><rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/></>,
 map:<><path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15m6-12v15"/></>,
 pause:<path d="M9 5v14m6-14v14"/>,play:<path d="M8 5v14l11-7z"/>,exit:<path d="m6 6 12 12M18 6 6 18"/>,
 help:<><circle cx="12" cy="12" r="9"/><path d="M9.2 9a2.8 2.8 0 1 1 4.6 2.1c-1.4.9-1.8 1.4-1.8 2.5m0 3.1h.1"/></>,
 back:<path d="m14 5-7 7 7 7m-7-7h12"/>,next:<path d="m10 6 6 6-6 6m-5-6h10"/>,
 reset:<path d="M4 10a8 8 0 1 1 1 7M4 5v5h5"/>, lock:<><rect x="5.5" y="10.5" width="13" height="10" rx="2"/><path d="M8.5 10.5V7a3.5 3.5 0 0 1 7 0v3.5"/></>,
 sound:<path d="M3 9h4l5-4v14l-5-4H3zm13-1a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>,
 mute:<path d="M3 9h4l5-4v14l-5-4H3zm13 1 5 5m0-5-5 5"/>,
 swap:<path d="M4 8h15l-3-3m4 11H5l3 3"/>,
 weather:<path d="M6 13a3 3 0 1 1 0-6 5 5 0 0 1 9-1 4 4 0 1 1 2 7h-4m-2 1-3 5m7-4-3 5"/>,
};
function Icon({name,size=20}){return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{icons[name]}</svg>;}
function Action({icon,children,primary,compact,...props}){
 return <button type="button" className={'rail-action'+(primary?' rail-action-primary':'')+(compact?' rail-action-compact':'')} {...props}>
  {icon&&<Icon name={icon} size={18}/>}
  {children&&<span>{children}</span>}
 </button>;
}
function Stamp({count=0}){
 return <span className="rail-stamps" role="img" aria-label={`우편 인장 ${count}개`}>{marks.map((m,i)=><span key={i} data-lit={i<count?'true':undefined}>{m}</span>)}</span>;
}
function beep(context,name){
 const Audio=globalThis.AudioContext||globalThis.webkitAudioContext;
 if(!Audio)return;
 try{
  const a=context.current??new Audio();context.current=a;
  if(a.state==='suspended')void a.resume().catch(()=>{});
  const notes={build:[400,550],depart:[294,392],arrive:[440,587,740],win:[392,523,659,784],lost:[349,262]}[name]||[400];
  for(const [i,n] of notes.entries()){
   const o=a.createOscillator(),g=a.createGain(),t=a.currentTime+i*.07;
   o.type='sine';o.frequency.value=n;g.gain.setValueAtTime(.001,t);
   g.gain.exponentialRampToValueAtTime(.048,t+.024);g.gain.exponentialRampToValueAtTime(.001,t+.23);
   o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+.24);
  }
 }catch{ /* Continue silently when a device has no audio output. */ }
}
function Campaign({choice,onChoice,save,start}){
 const unlocked=available(save),selected=LEVELS[choice-1],complete=Object.keys(save.records).length,stampTotal=Object.values(save.records).reduce((a,b)=>a+b,0);
 return <main className="rail-main rail-menu">
   <div className="rail-landing-grid">
    <section className="rail-cover" aria-label="하늘섬 철도 지도">
     <RailArt sky="dawn"/>
     <div className="rail-cover-meta"><span><i/> 운행 허가국</span><span>차트 03 · 하늘섬</span></div>
     <div className="rail-cover-copy"><p className="rail-small-label">ERSIONE · SKY ISLES POST</p><h1>구름 급행</h1><p>길을 잇고, 편지가 도착할 시간을 맞추세요.</p></div>
    </section>
    <section className="rail-brief" aria-label="선택한 운행">
     <div className="rail-ticket-top"><span><Icon name="post" size={18}/> 배차 명령서</span><strong>№ {two(choice)}</strong></div>
     <div className="rail-ticket-body"><p className="rail-small-label">제 {two(choice)}일 · {selected.district}</p><h2>{selected.name}</h2><p>{selected.story}</p></div>
     <div className="rail-ticket-metrics"><span><b>{selected.lines}</b>대 열차</span><span><b>{selected.total}</b>통 우편</span><span><b>{selected.minutes}</b>분 이내</span></div>
     {save.records[choice]&&<Stamp count={save.records[choice]}/>}
     <Action primary icon={choice>unlocked?'lock':'next'} data-rail-primary disabled={choice>unlocked} onClick={()=>start(choice)}>
      {choice>unlocked?'이전 운행을 먼저 완료하세요':save.drafts[choice]?'이어서 운행':'운행 준비'}
     </Action>
    </section>
   </div>
   <section className="rail-campaign" aria-label="철도 일지">
    <div className="rail-campaign-head"><div><p className="rail-small-label">08 DAYS ON THE SKYLINE</p><h2>철도 일지</h2></div><span>운행 기록 <b>{complete} / 8</b> · 인장 <b>{stampTotal} / 24</b></span></div>
    <div className="rail-days">
     {LEVELS.map((l,i)=><button type="button" className="rail-day" key={l.id} data-rail-level={l.id}
       aria-pressed={choice===l.id} aria-label={`제 ${two(l.id)}일 ${l.name}${l.id>unlocked?' 잠김':''}`} data-locked={l.id>unlocked?'true':undefined} onClick={()=>onChoice(l.id)}>
       <span className="rail-day-index">DAY {two(l.id)} {l.id>unlocked?<Icon name="lock" size={13}/>:save.records[l.id]?<Stamp count={save.records[l.id]}/>:<i/>}</span>
       <strong>{l.name}</strong><small>{i%2===0?l.district:'· '+l.district}</small>
     </button>)}
    </div>
   </section>
 </main>;
}

function Board({level,plan,active,run,mode,notice,onStop,speed}){
 const nodes=useRef({});
 const current=plan[active].stops,last=current.at(-1),editable=mode==='plan';
 const valid=id=>!last||(!current.includes(id)&&level.edges.includes(edgeId(last,id))&&current.length<level.maxStops);
 const waiting=run.queue.reduce((o,x)=>({...o,[x.station]:(o[x.station]||0)+1}),{});
 const upcoming=editable?level.orders.filter(p=>p.at===1).reduce((o,x)=>({...o,[x.from]:(o[x.from]||0)+x.count}),{}):waiting;
 function arrow(event,id){
  const dir={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[event.key];
  if(!dir)return;
  event.preventDefault();
  const here=STATIONS[id];let score=Infinity,target;
  for(const next of level.stations){
   if(next===id)continue;
   const there=STATIONS[next],dx=there.x-here.x,dy=there.y-here.y,parallel=dx*dir[0]+dy*dir[1],perp=Math.abs(dx*dir[1]-dy*dir[0]);
   if(parallel<=0)continue;
   const v=Math.hypot(dx,dy)+perp*1.6;
   if(v<score){target=next;score=v;}
  }
  nodes.current[target]?.focus({preventScroll:true});
 }
 return <div className="rail-map-panel">
  <div className="rail-map" aria-label="철도 배치 지도">
   <RailArt sky={level.sky} level={level} plan={plan} run={run} duration={Math.round(620/speed)}
    motion={typeof window==='undefined'||!window.matchMedia('(prefers-reduced-motion: reduce)').matches}/>
   <div className="rail-map-meta"><span><i/> {editable?'선로 배치':'신호 감시'}</span><span>하늘섬 철도 · {two(level.id)}</span></div>
   {level.edges.map(key=>{
    const tr=TRACKS[key],point=coordinate(tr,.5),condition=level.closed[key];
    return editable&&<span key={key} className="rail-edge-price" data-weather={condition?'true':undefined}
      title={condition?`기상 통제 ${condition.join(', ')}분`:`허가 ${tr.cost}점`}
      aria-hidden="true" style={{left:`${point.x/10.4}%`,top:`${point.y/6.5}%`}}>{condition?'! ':''}{tr.cost}</span>;
   })}
   {level.stations.map(id=>{
    const s=STATIONS[id],lineIds=plan.flatMap((l,i)=>l.stops.includes(id)?[i]:[]),selected=current.includes(id),open=valid(id),count=upcoming[id];
    return <button key={id} type="button" ref={el=>{if(el)nodes.current[id]=el;else delete nodes.current[id];}}
     className="rail-station" data-rail-station={id} data-rail-tail={id===last&&editable?'true':undefined}
     data-rail-valid={editable&&open&&last?'true':undefined} data-rail-planned={selected?'true':undefined}
     style={{'--rail-x':`${s.x/10.4}%`,'--rail-y':`${s.y/6.5}%`,'--rail-line':selected?ROUTE_COLORS[active]:lineIds.length?ROUTE_COLORS[lineIds[0]]:'#f1f6ef'}}
     aria-label={`${id} ${s.name}${count?`, ${editable?'첫 발송':'대기 우편'} ${count}통`:''}`} aria-pressed={editable?selected:undefined}
     onKeyDown={e=>arrow(e,id)} onClick={()=>onStop(id)}>
     <span className="rail-station-code">{id}{count>0&&<b>{count}</b>}</span><span className="rail-station-name" aria-hidden="true">{s.name}</span>
    </button>;
   })}
  </div>
  <div className="rail-map-legend">
   <span><i/> 연결 가능</span><span><i/> 운행선</span><span><Icon name="post" size={14}/> {editable?'첫 발송량':'역 대기량'}</span>
   {(Object.keys(level.closed).length>0)&&<span><i/> 기상 통제</span>}
  </div>
  {notice&&<p className="rail-board-note" role="status">{notice}</p>}
 </div>;
}
function PostTable({level,run}){
 return <details className="rail-post-table" open>
   <summary><Icon name="post" size={16}/> 예약 우편표 <small>{level.total}통</small></summary>
   <table aria-label="예약 우편 시간표">
    <thead><tr><th scope="col">발송</th><th scope="col">출발 → 도착</th><th scope="col">마감</th><th scope="col">수량</th></tr></thead>
    <tbody>{level.orders.map((p,i)=>{
     const delivered=run.arrived.filter(a=>Math.floor(a.id/100)===i).length;
     return <tr key={i} data-delivered={delivered===p.count?'true':undefined}>
      <td>{two(p.at)}분</td><td><strong aria-label={STATIONS[p.from].name+'에서 '+STATIONS[p.to].name} title={STATIONS[p.from].name+'에서 '+STATIONS[p.to].name}>{p.from} → {p.to}</strong></td>
      <td>{two(p.limit)}분</td><td aria-label={delivered===p.count?p.count+'통 도착':p.count+'통 중 '+delivered+'통 도착'}>{delivered===p.count?'✓':p.count}</td>
     </tr>;
    })}</tbody>
   </table>
  </details>;
}
function Dispatch({level,plan,active,setActive,setPlan,mode,run,start,step,toggle,backToPlan,speed,setSpeed}){
 const line=plan[active],editing=mode==='plan',issues=planIssues(level,plan),cost=trackCost(plan);
 const absent=disconnected(level,plan),validStart=!issues.length;
 const update=patch=>setPlan(plan.map((l,i)=>i===active?{...l,...patch}:l));
 return <aside className="rail-dispatch" aria-label="배차실">
   <div className="rail-dispatch-head"><div><p className="rail-small-label">DISPATCH DESK</p><h2>배차실</h2></div><Icon name="rail" size={25}/></div>
   <div className="rail-route-picker" role="group" aria-label="편집할 노선">
    {plan.map((l,i)=><button type="button" key={i} className="rail-route-tab" data-rail-route={i}
     style={{'--rail-route-color':ROUTE_COLORS[i]}} aria-pressed={active===i} onClick={()=>setActive(i)}>
     <span aria-hidden="true">{marks[i]}</span> {routeNames[i]} <small>{l.stops.length}/{level.maxStops}</small>
    </button>)}
   </div>
   <div className="rail-stop-list" aria-label={routeNames[active]+' 정차 순서'}>
    {line.stops.length?line.stops.map(id=><span key={id} title={STATIONS[id].name} style={{'--rail-route-color':ROUTE_COLORS[active]}}><b>{id}</b><span>{STATIONS[id].name}</span></span>):<small>지도에서 첫 출발역을 선택하세요.</small>}
   </div>
   <div className="rail-plan-tools">
    <Action compact disabled={!editing||!line.stops.length} onClick={()=>update({stops:line.stops.slice(0,-1)})}>한 역 취소</Action>
    <Action compact icon="swap" disabled={!editing||line.stops.length<2} onClick={()=>update({stops:[...line.stops].reverse()})}>방향 바꾸기</Action>
    <Action compact disabled={!editing||(!line.stops.length&&line.offset===0)} onClick={()=>update({stops:[],offset:0})}>비우기</Action>
   </div>
   {level.id>1&&<div className="rail-offset"><span>출발 시차 <small>첫 운행 대기</small></span><div role="group" aria-label="출발 시차">
    {[0,1,2].map(o=><button type="button" key={o} disabled={!editing} aria-pressed={o===line.offset} onClick={()=>update({offset:o})}>{o===0?'즉시':o+'분'}</button>)}
   </div></div>}
   <div className="rail-permits" data-over={cost>level.budget?'true':undefined}><span>선로 허가 <small>공유 선로는 한 번만 차감</small></span><strong data-rail-budget>{cost} / {level.budget}</strong></div>
   {editing?<div className="rail-launch">
    <p className="rail-plan-hint">{issues[0]||(absent?`갈 수 있는 노선이 없는 우편이 ${absent}통 있어요.`:'모든 발송역과 도착역이 연결됐어요.')}</p>
    <Action primary icon="play" disabled={!validStart} onClick={start}>운행 시작</Action>
    <Action icon="next" disabled={!validStart} onClick={step}>1분씩 진행</Action>
   </div>:<div className="rail-launch">
    <p className="rail-plan-hint">{run.lastLog.length?[...new Set(run.lastLog.map(l=>l.text))].join(' · '):'열차가 시간표를 따라 이동 중이에요.'}</p>
    <Action primary icon={mode==='running'?'pause':'play'} onClick={toggle}>{mode==='running'?'운행 멈춤':'자동 운행'}</Action>
    <Action icon="next" disabled={mode==='running'} onClick={step}>1분씩 진행</Action>
    <div className="rail-live-tools"><button type="button" onClick={backToPlan}>← 배치로 돌아가기</button><button type="button" onClick={()=>setSpeed(speed===1?2:1)} aria-label={`운행 속도 ${speed}배`}>{speed}×</button></div>
   </div>}
   <PostTable level={level} run={run}/>
   {!!Object.keys(level.closed).length&&<div className="rail-weather">
    <span><Icon name="weather" size={18}/> 기상 통제 시간</span>
    {Object.entries(level.closed).map(([id,t])=><p key={id}>{id[0]} ↔ {id[1]} · {t.map(n=>two(n)).join(', ')}분</p>)}
   </div>}
 </aside>;
}

export default function Railway({onExit,onComplete}){
 const [save,setSave]=useState(()=>{try{return decodeSave(localStorage.getItem(SAVE_KEY));}catch{return decodeSave(null);}});
 const saved=useRef(save);
 const [choice,setChoice]=useState(save.last),[id,setId]=useState(null);
 const [plan,assignPlan]=useState([]),[minute,setMinute]=useState(0),[mode,setMode]=useState('plan');
 const [active,setActive]=useState(0),[notice,setNotice]=useState(''),[overlay,setOverlay]=useState(null),[speed,setSpeed]=useState(1);
 const root=useRef(null),layer=useRef(null),returnFocus=useRef(null),audio=useRef(null);
 const level=id?LEVELS[id-1]:null;
 const run=useMemo(()=>level?simulation(level,plan,minute):zeroStats,[level,plan,minute]);
 const state=useRef(null);
 state.current={level,plan,minute,mode,overlay,run};
 function persist(value){
  saved.current=value;setSave(value);
  try{localStorage.setItem(SAVE_KEY,JSON.stringify(value));}catch{ /* Play normally without persisting. */ }
 }
 function play(name){if(!saved.current.muted)beep(audio,name);}
 function choose(next){
  setChoice(next);
  if(next<=available(saved.current))persist({...saved.current,last:next});
 }
 function begin(next){
  const s=saved.current;
  if(next>available(s))return;
  const l=LEVELS[next-1],d=s.drafts[next],initial=d?.plan||emptyLines(l);
  assignPlan(initial);setMinute(d?.minute||0);setMode(d?.minute?'hold':'plan');setActive(0);setNotice('');
  setOverlay(null);setId(next);setChoice(next);persist({...s,last:next});play('depart');
 }
 function itinerary(){
  const next=id&&run.status==='won'?Math.min(LEVELS.length,id+1):id;
  if(next)choose(next);
  setMode('plan');setOverlay(null);setId(null);setNotice('');
 }
 function draft(l,p,m){
  const s=saved.current;
  persist({...s,last:l.id,drafts:{...s.drafts,[l.id]:{plan:p,minute:m}}});
 }
 function updatePlan(next){
  assignPlan(next);setNotice('');draft(level,next,0);
 }
 function addStop(stop){
  const s=STATIONS[stop];
  if(mode!=='plan'){
   const queue=run.queue.filter(p=>p.station===stop);
   setNotice(queue.length?`${s.name}: ${queue.map(p=>p.to+'행').join(', ')} ${queue.length}통 대기 중.`:`${s.name}: 대기 중인 우편이 없어요.`);return;
  }
  const line=plan[active],stops=line.stops,last=stops.at(-1);
  if(stops.includes(stop)){setNotice(`${s.name}은 이 노선에 이미 있어요.`);return;}
  if(stops.length===level.maxStops){setNotice(`한 노선에 최대 ${level.maxStops}개 역까지 연결할 수 있어요.`);return;}
  if(last&&!level.edges.includes(edgeId(last,stop))){setNotice(`${last}역과 ${stop}역 사이에 선로가 없어요. 불이 켜진 역을 골라 보세요.`);return;}
  updatePlan(plan.map((l,i)=>i===active?{...l,stops:[...stops,stop]}:l));play('build');
 }
 function advance(){
  const {level:l,plan:p,minute:m,run:r}=state.current;
  if(!l||r.status!=='running'||planIssues(l,p).length)return;
  const next=m+1,newRun=simulation(l,p,next);
  state.current.minute=next;state.current.run=newRun;
  setMinute(next);setNotice('');
  if(newRun.status==='won'){
   const s=saved.current,count=stamps(l,p,newRun);
   const firstClear=!s.records[l.id],records={...s.records,[l.id]:Math.max(s.records[l.id]||0,count)},drafts={...s.drafts};
   delete drafts[l.id];persist({...s,last:Math.min(l.id+1,LEVELS.length),records,drafts});
   setMode('hold');play('win');
   if(firstClear&&l.id===LEVELS.length)onComplete?.();
  }else if(newRun.status==='lost'){
   draft(l,p,0);setMode('hold');play('lost');
  }else{
   draft(l,p,next);
   if(newRun.delivered>r.delivered)play('arrive');
  }
 }
 function start(){
  if(!level||planIssues(level,plan).length||run.status!=='running')return;
  setMode('running');advance();
 }
 function step(){
  if(!level||planIssues(level,plan).length||run.status!=='running')return;
  setMode('hold');advance();
 }
 function reset(keepPlan){
  const next=keepPlan?plan:emptyLines(level);
  assignPlan(next);setMinute(0);setMode('plan');setOverlay(null);
  setNotice(keepPlan?'선로 배치를 유지하고 첫 발송 시각으로 돌아왔어요.':'모든 노선을 비웠어요.');
  draft(level,next,0);
  requestAnimationFrame(()=>{
   const tail=next[active]?.stops.at(-1);
   root.current?.querySelector(tail?'[data-rail-station="'+tail+'"]':'[data-rail-station]')?.focus({preventScroll:true});
  });
 }
 function show(kind){
  returnFocus.current=document.activeElement;
  if(mode==='running')setMode('hold');
  setOverlay(kind);
 }
 const outcome=run.status==='running'?null:run.status;
 const modal=overlay||outcome;
 useEffect(()=>{
  if(mode!=='running'||overlay||outcome)return;
  const timer=setInterval(advance,950/speed);
  return ()=>clearInterval(timer);
 },[mode,overlay,outcome,speed]);
 useEffect(()=>{
  const hidden=()=>{if(document.hidden)setMode(m=>m==='running'?'hold':m);};
  document.addEventListener('visibilitychange',hidden);
  return ()=>{document.removeEventListener('visibilitychange',hidden);if(audio.current)void audio.current.close().catch(()=>{});};
 },[]);
 useEffect(()=>{
  const f=requestAnimationFrame(()=>{
   root.current?.scrollTo({top:0});
   root.current?.querySelector(id?'[data-rail-station]':'[data-rail-primary]:not([disabled])')?.focus({preventScroll:true});
  });
  return ()=>cancelAnimationFrame(f);
 },[id]);
 useEffect(()=>{
  if(modal){layer.current?.querySelector('button')?.focus({preventScroll:true});return;}
  if(returnFocus.current?.isConnected)returnFocus.current.focus({preventScroll:true});
  returnFocus.current=null;
 },[modal]);
 function keys(e){
  if(e.key==='Escape'){
   e.preventDefault();e.stopPropagation();
   if(overlay)setOverlay(null);else if(outcome)itinerary();else if(level)show('pause');else onExit?.();
  }else if(!modal&&level&&e.key.toLowerCase()==='p'&&!e.altKey&&!e.metaKey&&!e.ctrlKey&&!e.repeat){
   e.preventDefault();mode==='running'?setMode('hold'):start();
  }else if(!modal&&level&&mode==='plan'&&e.key==='Backspace'&&plan[active].stops.length){
   e.preventDefault();updatePlan(plan.map((l,i)=>i===active?{...l,stops:l.stops.slice(0,-1)}:l));
  }
 }
 function trap(e){
  if(e.key!=='Tab')return;
  const buttons=[...layer.current.querySelectorAll('button:not([disabled])')],index=buttons.indexOf(document.activeElement);
  if(e.shiftKey&&index<=0){e.preventDefault();buttons.at(-1)?.focus();}
  else if(!e.shiftKey&&index===buttons.length-1){e.preventDefault();buttons[0]?.focus();}
 }
 return <div ref={root} className="rail-game" onKeyDown={keys} data-rail-sky={level?.sky||'dawn'}>
  <div className="rail-shell" inert={modal?true:undefined}>
   <header className="rail-bar">
    <div className="rail-brand"><span><Icon name="rail" size={23}/></span><div><b>구름 급행</b><small>SKYLINE EXPRESS</small></div></div>
    <div className="rail-bar-right">
     {level&&<Action icon="map" compact onClick={itinerary} aria-label="철도 일지로 돌아가기">철도 일지</Action>}
     <Action icon={save.muted?'mute':'sound'} compact aria-label="효과음" aria-pressed={!save.muted} onClick={()=>{persist({...saved.current,muted:!saved.current.muted});play('build');}}/>
     <Action icon="help" compact aria-label="운행 도움말" onClick={()=>show('help')}/>
     {level&&<Action icon="pause" compact aria-label="일시정지 메뉴" onClick={()=>show('pause')}/>}
     <Action icon="exit" compact aria-label="구름 급행 닫기" onClick={onExit}/>
    </div>
   </header>
   {!level?<Campaign choice={choice} onChoice={choose} save={save} start={begin}/>:<main className="rail-main rail-stage">
    <header className="rail-stage-head">
     <div><p className="rail-small-label">제 {two(id)}일 · {level.district}</p><h1>{level.name}</h1></div>
     <div className="rail-gauges" aria-label="운행 현황">
      <div><Icon name="post" size={18}/><span>배달 완료 <strong data-rail-delivered>{run.delivered} / {level.total}</strong></span></div>
      <div><span className="rail-clock-dot" aria-hidden="true">◴</span><span>운행 시간 <strong data-rail-minute>{two(run.elapsed)} / {two(level.minutes)}분</strong></span></div>
     </div>
    </header>
    <div className="rail-stage-grid">
     <div className="rail-board-column">
      <Board level={level} plan={plan} active={active} run={run} mode={mode} notice={notice} onStop={addStop} speed={speed}/>
      <details className="rail-tip" open={level.id===1||undefined}><summary><Icon name="help" size={16}/> {level.id===1?'첫 배차 안내':'배차 힌트'}</summary><p>{level.tip} {level.id===1&&'노선을 그린 다음 운행을 시작하세요. 우편은 자동으로 태웁니다.'}</p></details>
      <p className="rail-goal"><Stamp count={0}/> 인장 기준 <b>{level.total}통 배달</b> · <b>{level.par}분 이내</b> · <b>허가 {level.costPar}점 이하</b></p>
      <p className="rail-shortcuts">정차역 선택: 클릭 · 터치 · 방향키와 Enter &nbsp; / &nbsp; 재생·정지: P</p>
     </div>
     <Dispatch level={level} plan={plan} active={active} setActive={i=>{setActive(i);setNotice('');}} setPlan={updatePlan}
      mode={mode} run={run} start={start} step={step} toggle={()=>mode==='running'?setMode('hold'):start()}
      backToPlan={()=>show('rewind')} speed={speed} setSpeed={setSpeed}/>
    </div>
   </main>}
  </div>
  {modal&&<div className="rail-overlay">
   <section className="rail-overlay-card" role="dialog" aria-modal="true" aria-labelledby="rail-dialog-heading" ref={layer} onKeyDown={trap}>
    <p className="rail-small-label">SKYLINE EXPRESS · {level?`DAY ${two(id)}`:'GUIDE'}</p>
    {modal==='help'?<>
     <h2 id="rail-dialog-heading">운행 안내</h2>
     <ol className="rail-guide"><li>한 노선을 고르고, 지도에서 철로로 연결된 역을 차례대로 선택하세요.</li><li>열차는 첫 역에서 출발해 마지막 역에 닿으면 방향을 바꿉니다. 한 선로를 지나가는 데 1분이 걸려요.</li><li>우편은 도착역에 가까워지는 열차에 자동으로 실립니다. 환승역에서는 다음 열차를 기다려요.</li><li>모든 우편을 마감까지 배달하면 다음 운행이 열립니다. 지각이 생기면 배치를 바꿔 다시 도전하세요.</li></ol>
     <p>운행 중에도 P 또는 일시정지 버튼으로 멈출 수 있어요. 배치와 운행 기록은 이 브라우저에 저장돼요.</p>
     <div className="rail-overlay-actions"><Action primary onClick={()=>setOverlay(null)}>안내 닫기</Action></div>
    </>:modal==='pause'?<>
     <h2 id="rail-dialog-heading">운행 일시정지</h2><p>현재 배치와 진행 시간을 저장했어요. 철도 일지로 돌아갔다가 다시 이어갈 수 있어요.</p>
     <div className="rail-overlay-actions"><Action primary icon="play" onClick={()=>setOverlay(null)}>운행 화면으로</Action><Action icon="map" onClick={itinerary}>철도 일지</Action></div>
    </>:modal==='rewind'?<>
     <h2 id="rail-dialog-heading">배치로 돌아갈까요?</h2><p>지금 그려 둔 선로는 유지됩니다. 출발 전으로 돌아가 시간표를 다시 짤 수 있어요.</p>
     <div className="rail-overlay-actions"><Action primary icon="reset" onClick={()=>reset(true)}>배치로 돌아가기</Action><Action onClick={()=>setOverlay(null)}>취소</Action></div>
    </>:modal==='lost'?<>
     <h2 id="rail-dialog-heading">마지막 열차를 놓쳤어요</h2>
     <p>{run.late}통이 마감 시각을 넘겼어요. {run.delivered} / {level.total}통은 도착했어요. 출발역과 출발 시차를 바꿔 보세요.</p>
     {!!run.lastLog.length&&<p className="rail-outcome-note">{[...new Set(run.lastLog.map(l=>l.text))].join(' · ')}</p>}
     <div className="rail-overlay-actions"><Action primary icon="reset" onClick={()=>reset(true)}>배치 고치기</Action><Action onClick={()=>reset(false)}>처음부터</Action><Action icon="map" onClick={itinerary}>철도 일지</Action></div>
    </>:<>
     <Stamp count={stamps(level,plan,run)}/>
     <h2 id="rail-dialog-heading">{id===LEVELS.length?'하늘섬을 모두 이었어요':'모든 우편이 도착했어요'}</h2>
     <p>{run.elapsed}분 만에 우편 {run.delivered}통을 전부 배달했어요. {id===LEVELS.length?'하늘섬 우편국의 마지막 운행을 마쳤습니다.':'다음 우편 열차가 대기 중이에요.'}</p>
     <div className="rail-medal-checks"><span>◇ 전량 배달</span><span data-met={run.elapsed<=level.par?'true':undefined}>◈ {level.par}분 이내</span><span data-met={trackCost(plan)<=level.costPar?'true':undefined}>◆ 허가 {level.costPar}점 이내</span></div>
     <div className="rail-overlay-actions">{id<LEVELS.length&&<Action primary icon="next" onClick={()=>begin(id+1)}>다음 운행</Action>}<Action primary={id===LEVELS.length} icon="map" onClick={itinerary}>철도 일지</Action></div>
    </>}
   </section>
  </div>}
 </div>;
}
