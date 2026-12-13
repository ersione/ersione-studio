import React,{useEffect,useRef,useState} from 'react';
import {W,H,BOSS_TIME,MODS,createGame,choose,step} from './engine.mjs';
import {paint} from './paint.mjs';
import './starsurvival.css';

const time=t=>`${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,'0')}`;
const snapshot=g=>({status:g.status,t:g.t,hp:g.p.hp,maxHp:g.p.maxHp,cd:g.p.cd,kills:g.kills,level:g.level,xp:g.xp,need:g.need,phase:g.bossPhase,bossHp:g.enemies.find(e=>e.type==='boss')?.hp,choices:g.choices,mods:{...g.mods}});
const keysUsed=new Set(['w','a','s','d','arrowup','arrowleft','arrowdown','arrowright',' ']);
export default function StarSurvival({onExit,onComplete}){
  const canvas=useRef(null),model=useRef(null),held=useRef(new Set()),target=useRef(null),dash=useRef(false),callback=useRef(onComplete);
  if(!model.current){model.current=createGame();model.current.status='ready';}
  callback.current=onComplete;
  const [view,setView]=useState(()=>snapshot(model.current));
  const reset=()=>{
    model.current=createGame();held.current.clear();target.current=null;dash.current=false;
    setView(snapshot(model.current));canvas.current?.focus();
  };
  const select=id=>{
    if(choose(model.current,id)){target.current=null;setView(snapshot(model.current));canvas.current?.focus();}
  };
  const dashNow=()=>{dash.current=true;};
  useEffect(()=>{
    const c=canvas.current.getContext('2d');let frame,last=0,nextHud=0,lastStatus='ready';
    function clear(){held.current.clear();target.current=null;dash.current=false;}
    function down(e){
      const k=e.key.toLowerCase(),g=model.current;
      if(e.ctrlKey||e.metaKey||e.altKey)return;
      if(k==='escape'&&(g.status==='playing'||g.status==='paused')){
        g.status=g.status==='playing'?'paused':'playing';clear();setView(snapshot(g));e.preventDefault();return;
      }
      if(g.status==='upgrade'&&/^[1-3]$/.test(k)){select(g.choices[Number(k)-1]);e.preventDefault();return;}
      if(g.status!=='playing'||!keysUsed.has(k)||((e.target instanceof HTMLElement)&&e.target.closest('button')&&k===' '))return;
      held.current.add(k);target.current=null;if(k===' '&&!e.repeat)dashNow();e.preventDefault();
    }
    function up(e){held.current.delete(e.key.toLowerCase());}
    function loop(now){
      const g=model.current,dt=last?(now-last)/1000:0;last=now;
      if(g.status==='playing'){
        const h=held.current;
        let x=Number(h.has('d')||h.has('arrowright'))-Number(h.has('a')||h.has('arrowleft'));
        let y=Number(h.has('s')||h.has('arrowdown'))-Number(h.has('w')||h.has('arrowup'));
        const point=target.current;
        if(point&&!x&&!y){const dx=point.x-g.p.x,dy=point.y-g.p.y,d=Math.hypot(dx,dy);if(d>10){x=dx/d;y=dy/d;}}
        step(g,dt,{x,y,dash:dash.current});dash.current=false;
      }
      paint(c,g);
      if(g.status==='won'&&!g.reported){g.reported=true;callback.current?.({score:g.kills,kills:g.kills,seconds:Math.floor(g.t),level:g.level});}
      if(now>=nextHud||lastStatus!==g.status){setView(snapshot(g));nextHud=now+96;lastStatus=g.status;}
      frame=requestAnimationFrame(loop);
    }
    window.addEventListener('keydown',down);window.addEventListener('keyup',up);window.addEventListener('blur',clear);
    frame=requestAnimationFrame(loop);
    return ()=>{cancelAnimationFrame(frame);window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);window.removeEventListener('blur',clear);};
  },[]);
  function point(e){
    const b=e.currentTarget.getBoundingClientRect();
    target.current={x:(e.clientX-b.left)*W/b.width,y:(e.clientY-b.top)*H/b.height};
  }
  function pause(){
    const g=model.current;if(g.status==='playing'||g.status==='paused'){
      g.status=g.status==='playing'?'paused':'playing';target.current=null;held.current.clear();dash.current=false;setView(snapshot(g));canvas.current?.focus();
    }
  }
  return <section className="meteor-run" aria-label="운석의 밤">
    <header className="meteor-head">
      <div><span>ERSIONE · 야간 관측소 / 07</span><h1>운석의 밤</h1></div>
      <div className="meteor-actions">
        {(view.status==='playing'||view.status==='paused')&&<button type="button" onClick={pause}>{view.status==='paused'?'계속':'일시정지'}</button>}
        {onExit&&<button type="button" onClick={onExit}>나가기</button>}
      </div>
    </header>
    <div className="meteor-hud">
      <div><span>선체 <b>{view.hp}/{view.maxHp}</b></span><progress className="meteor-health" value={view.hp} max={view.maxHp} aria-label="선체 체력"/></div>
      <div><span>성운 조각 <b>Lv.{view.level}</b></span><progress value={view.xp} max={view.need} aria-label="성운 조각 경험치"/></div>
      <div className="meteor-time"><span>{view.phase?'관측소 붕괴':'충돌까지'}</span><b>{view.phase?time(view.t):time(Math.max(0,Math.ceil(BOSS_TIME-view.t)))}</b></div>
      <div className="meteor-time"><span>격퇴</span><b>{view.kills}</b></div>
    </div>
    <div className="meteor-stage">
      <canvas ref={canvas} width={W} height={H} tabIndex={0} aria-label="운석의 밤 전투 화면"
        onPointerDown={e=>{if(model.current.status!=='playing')return;e.currentTarget.setPointerCapture(e.pointerId);point(e);}}
        onPointerMove={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId))point(e);}}
        onPointerCancel={()=>{target.current=null;}} />
      {view.phase>0&&view.bossHp>0&&<div className="meteor-boss"><span>붕괴성 프로키온 · {view.phase===2?'폭주':'접근'}</span><progress max={430} value={view.bossHp} aria-label="붕괴성 프로키온 체력"/></div>}
      {view.status!=='playing'&&<div className="meteor-overlay">
        {view.status==='ready'&&<div className="meteor-panel">
          <span>관측 일지 07: 별비 경보</span>
          <h2>첫 낙하보다 먼저 움직이세요.</h2>
          <p>85초 뒤 관측소에 닿는 붕괴성을 격퇴하세요. 포신은 자동으로 조준합니다. 성운 조각으로 장비를 강화하고 붉은 낙하 표시를 피하세요.</p>
          <button type="button" onClick={reset}>관측소 출격</button>
        </div>}
        {view.status==='upgrade'&&<div className="meteor-panel meteor-upgrade">
          <span>장비 연결 가능 · 레벨 {view.level}</span><h2>성운 조각으로 개조</h2>
          <div className="meteor-cards">{view.choices.map((id,i)=>{
            const [,symbol,name,desc]=MODS.find(([key])=>key===id);
            return <button type="button" key={id} onClick={()=>select(id)}><small>{i+1} · {view.mods[id]+1}/3</small><strong>{symbol} {name}</strong><span>{desc}</span></button>;
          })}</div>
        </div>}
        {view.status==='paused'&&<div className="meteor-panel"><h2>관측 일시정지</h2><button type="button" onClick={pause}>비행 계속</button></div>}
        {(view.status==='won'||view.status==='lost')&&<div className="meteor-panel" role="status">
          <span>{view.status==='won'?'관측 완료':'신호 소실'}</span>
          <h2>{view.status==='won'?'새벽이 돌아왔습니다.':'운석비가 선체를 덮쳤습니다.'}</h2>
          <p>비행 {time(view.t)} · 격퇴 {view.kills} · 장비 레벨 {view.level}</p>
          <button type="button" onClick={reset}>다시 출격</button>
        </div>}
      </div>}
    </div>
    <footer className="meteor-controls">
      <p>이동: WASD / 방향키 / 화면 터치·드래그<br/>공격: 자동 · 대시: Space</p>
      <button type="button" onClick={()=>{dashNow();canvas.current?.focus();}} disabled={view.status!=='playing'||view.cd>0}>{view.cd>0?`대시 ${view.cd.toFixed(1)}초`:'대시 ↗'}</button>
    </footer>
  </section>;
}
