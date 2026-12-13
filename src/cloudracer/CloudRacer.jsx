import React,{useEffect,useRef,useState} from 'react';
import {COURSES,STEP,advance,formatTime,fresh} from './engine.mjs';
import {draw} from './draw.mjs';
import './cloudracer.css';

const medals={gold:'금메달',silver:'은메달',bronze:'동메달'};
const binding={ArrowUp:'gas',w:'gas',ArrowDown:'brake',s:'brake',ArrowLeft:'left',a:'left',ArrowRight:'right',d:'right',' ':'boost',Shift:'boost'};
const storage='ersione-cloud-rally-times-v1';
function readBest(){try{return JSON.parse(localStorage.getItem(storage))||{}}catch{return {}}}

export default function CloudRacer({onExit,onComplete}){
 const [course,setCourse]=useState(COURSES[0]),[mode,setMode]=useState('menu'),[hud,setHud]=useState(()=>fresh(COURSES[0])),[best,setBest]=useState(readBest);
 const cv=useRef(null),state=useRef(fresh(COURSES[0])),phase=useRef('menu'),keys=useRef(new Set()),touch=useRef(new Map()),complete=useRef(onComplete);
 useEffect(()=>{complete.current=onComplete},[onComplete]);
 function switchMode(next){phase.current=next;setMode(next);keys.current.clear();touch.current.clear()}
 function reset(c=course){state.current=fresh(c);setHud(state.current);switchMode('running')}
 function select(c){setCourse(c);state.current=fresh(c);setHud(state.current)}
 useEffect(()=>{
  const canvas=cv.current,ctx=canvas.getContext('2d');if(!ctx)return;
  let frame=0,last=0,acc=0,updated=0;
  const resize=()=>{const box=canvas.getBoundingClientRect(),pixel=Math.min(2,window.devicePixelRatio||1);canvas.width=Math.max(1,Math.round(box.width*pixel));canvas.height=Math.max(1,Math.round(box.height*pixel))};
  const ro=new ResizeObserver(resize);ro.observe(canvas);resize();
  function tick(now){
   if(phase.current==='running'){
    acc+=Math.min(.075,(now-(last||now))/1000);
    const input={};keys.current.forEach(k=>{input[binding[k]]=true});touch.current.forEach(k=>{input[k]=true});
    while(acc>=STEP&&phase.current==='running'){
     const n=state.current=advance(state.current,input);acc-=STEP;
     if(n.phase!=='running'){
      switchMode('result');setHud(n);
      if(n.phase==='finished'){
       setBest(old=>{if(old[n.course.id]<=n.time)return old;const next={...old,[n.course.id]:n.time};try{localStorage.setItem(storage,JSON.stringify(next))}catch{}return next});
       complete.current?.({game:'cloudracer',course:n.course.id,time:n.time,medal:n.medal});
      }
     }
    }
    if(now-updated>75){setHud(state.current);updated=now}
   }else acc=0;
   last=now;draw(ctx,state.current,now);frame=requestAnimationFrame(tick);
  }
  const key=e=>binding[e.key]?e.key:e.key.toLowerCase();
  const down=e=>{
   if(e.key==='Escape'&&(phase.current==='running'||phase.current==='paused')){e.preventDefault();if(!e.repeat)switchMode(phase.current==='running'?'paused':'running');return}
   const name=key(e);
   if(phase.current!=='running'||!binding[name]||e.ctrlKey||e.metaKey||e.altKey)return;
   if((name===' '||name==='Shift')&&e.target.closest?.('button')&&name===' ')return;
   e.preventDefault();keys.current.add(name);
  };
  const up=e=>{keys.current.delete(key(e));keys.current.delete(e.key.toLowerCase())};
  const blur=()=>{if(phase.current==='running')switchMode('paused')};
  const visibility=()=>{if(document.hidden)blur()};
  window.addEventListener('keydown',down);window.addEventListener('keyup',up);window.addEventListener('blur',blur);document.addEventListener('visibilitychange',visibility);frame=requestAnimationFrame(tick);
  return()=>{cancelAnimationFrame(frame);ro.disconnect();window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);window.removeEventListener('blur',blur);document.removeEventListener('visibilitychange',visibility)};
 },[]);
 const press=name=>({onPointerDown:e=>{e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);touch.current.set(e.pointerId,name)},onPointerUp:e=>touch.current.delete(e.pointerId),onPointerCancel:e=>touch.current.delete(e.pointerId),onLostPointerCapture:e=>touch.current.delete(e.pointerId)});
 const isTour=mode==='menu',finished=hud.phase==='finished';
 return <section className="cloudracer" aria-label="구름 협곡 랠리">
  <header className="cr-head"><div><span>SKY ISLES · RACING LEAGUE</span><h1>구름 협곡 랠리</h1></div><button type="button" onClick={onExit}>← 구름섬 지도</button></header>
  <div className="cr-window">
   <canvas ref={cv} aria-hidden="true"/>
   {!isTour&&<div className="cr-hud"><div><span>속도</span><strong>{Math.round(hud.v*1.72)} <small>km/h</small></strong></div><div><span>남은 시간</span><strong>{formatTime(Math.max(0,course.limit-hud.time))}</strong></div><div><span>부스트</span><progress aria-label="부스트 충전량" max="100" value={hud.charge}/></div><div><span>완주</span><progress aria-label="코스 진행률" max={course.length} value={hud.z}/></div></div>}
   {mode==='running'&&<button className="cr-pause" type="button" onClick={()=>switchMode('paused')}>일시정지</button>}
   {mode==='running'&&hud.off&&<span className="cr-warning">노면 이탈 · 속도 저하</span>}
   {(isTour||mode==='paused'||mode==='result')&&<div className="cr-scrim"><div className="cr-panel" aria-live={mode==='result'?'polite':'off'}>
     {isTour?<><span className="cr-kicker">TIME TRIAL SERIES</span><h2>구름 위의 타임 트라이얼</h2><p>협곡을 빠져나와 결승선까지. 청록색 충전 게이트를 맞춰 부스트를 채우세요.</p>
      <div className="cr-list" aria-label="코스 선택">{COURSES.map((c,i)=><button type="button" key={c.id} aria-pressed={c===course} onClick={()=>select(c)}><span>0{i+1}</span><b>{c.name}</b><small>{c.terrain}</small><small>{best[c.id]?formatTime(best[c.id]):'기록 없음'}</small></button>)}</div>
      <p className="cr-target">메달 목표: 금 {course.medals[0]}초 / 은 {course.medals[1]}초 / 동 {course.medals[2]}초</p>
      <button type="button" className="cr-primary" onClick={e=>{e.currentTarget.blur();reset()}}>출발하기</button></>:mode==='paused'?<><span className="cr-kicker">PAUSED</span><h2>일시정지</h2><button type="button" className="cr-primary" onClick={e=>{e.currentTarget.blur();switchMode('running')}}>이어 달리기</button><button type="button" onClick={()=>switchMode('menu')}>코스 선택</button></>:<><span className="cr-kicker">{course.name}</span><h2>{finished?(medals[hud.medal]||'완주 성공'):'제한 시간 초과'}</h2><p>{formatTime(hud.time)} · 충전 게이트 {hud.pickups}/{course.gates.length}{best[course.id]?' · 최고 '+formatTime(best[course.id]):''}</p><button type="button" className="cr-primary" onClick={e=>{e.currentTarget.blur();reset()}}>다시 달리기</button><button type="button" onClick={()=>switchMode('menu')}>코스 선택</button></>}
    </div></div>}
  </div>
  {mode==='running'&&<div className="cr-controls" aria-label="터치 조작"><button type="button" {...press('left')}>◀<small>왼쪽</small></button><button type="button" {...press('right')}>▶<small>오른쪽</small></button><button type="button" {...press('brake')}>▼<small>브레이크</small></button><button type="button" {...press('gas')}>▲<small>가속</small></button><button type="button" {...press('boost')}>✦<small>부스트</small></button></div>}
  <p className="cr-legend">방향키 / WASD로 조작 · 가속 중 Shift 또는 Space로 부스트 · Esc 일시정지</p>
 </section>
}
