import React,{useEffect,useRef,useState} from 'react';
import {CHAPTERS, SAVE_KEY, SKY, STEP, countStars, makeRun, parseSave, resetAtBeacon, step} from './engine.mjs';
import {paint} from './paint.mjs';
import {artHref} from './art.mjs';
import {makeSoundscape} from './sound.mjs';
import './starfisher.css';

const KEY_ACTION={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'jump',KeyW:'jump',Space:'hook',ShiftLeft:'high',ShiftRight:'high'};
const title='별을 낚는 아이';
const fmt=n=>String(n).padStart(2,'0');
const timer=t=>fmt(Math.floor(t/60))+':'+fmt(Math.floor(t%60));
const read=()=>{try{return parseSave(localStorage.getItem(SAVE_KEY));}catch{return parseSave(null);}};
const readSound=()=>{try{return localStorage.getItem('studio-game-sound')!=='off';}catch{return true;}};
const sceneInfo=r=>({stars:countStars(r.stars),fall:r.falls,time:Math.floor(r.t),grip:Boolean(r.p.rope),distance:r.p.x/r.level.exit,checkpoint:r.checkpoint,finished:r.finished});

function introRun(stage){
  const r=makeRun(stage);
  const h=r.hooks[0];
  r.p={...r.p,x:h.x-57,y:h.y+123,vx:435,vy:-78,face:1,floor:-1,rope:{hook:h,length:139}};
  return r;
}

export default function Starfisher({onBack,onAchievement}){
  const [save,setSave]=useState(read);
  const [stage,setStage]=useState(()=>read().active);
  const [mode,setMode]=useState('map');
  const [notice,setNotice]=useState('');
  const [hud,setHud]=useState(sceneInfo(makeRun(stage)));
  const [sound,setSound]=useState(readSound);
  const [storageError,setStorageError]=useState(false);

  const engine=useRef(null), canvas=useRef(null), cover=useRef(null), screen=useRef(null);
  const progress=useRef(save), phase=useRef(mode), soundOn=useRef(sound), currentAudio=useRef(null);
  const inputs=useRef({keys:new Set(),touch:new Map(),point:null,pulse:new Set()});
  const camera=useRef({x:0,initialized:false}), sparks=useRef([]), award=useRef(onAchievement), focus=useRef(null);
  award.current=onAchievement;
  const level=CHAPTERS[stage];
  const savedHere=save.checkpoints[stage]>0;
  const gameOver=save.best.every(Boolean);
  const playSound=(kind,at=stage)=>{if(soundOn.current)currentAudio.current?.play(kind,at);};
  const clear=()=>{
    inputs.current.keys.clear();inputs.current.touch.clear();inputs.current.pulse.clear();inputs.current.point=null;
  };
  const switchMode=(next)=>{
    clear();phase.current=next;setMode(next);
  };
  const persist=next=>{
    progress.current=next;setSave(next);
    try{localStorage.setItem(SAVE_KEY,JSON.stringify(next));}catch{setStorageError(true);}
  };
  const toggleSound=()=>{
    const next=!soundOn.current;
    soundOn.current=next;setSound(next);
    try{localStorage.setItem('studio-game-sound',next?'on':'off');}catch{}
    if(next)playSound('latch');else currentAudio.current?.stop();
  };
  const begin=(at,fromStart=false)=>{
    const previous=progress.current;
    if(at<0||at>previous.unlocked)return;
    const next={...previous,active:at};
    const run=makeRun(at,fromStart?0:next.checkpoints[at],fromStart?0:next.stars[at],fromStart?null:next.at[at]);
    engine.current=run;
    sparks.current=[];
    camera.current={x:0,initialized:false};
    persist(next);
    playSound('start',at);
    setStage(at);
    setHud(sceneInfo(run));
    setNotice(run.checkpoint?'저장한 등불부터 이어갑니다.':CHAPTERS[at].line);
    switchMode('play');
  };
  const pause=()=>{
    switchMode('pause');
    currentAudio.current?.stop();
  };
  const restartBeacon=()=>{
    if(!engine.current)return;
    engine.current=resetAtBeacon(engine.current);
    camera.current.initialized=false;
    sparks.current=[];
    setHud(sceneInfo(engine.current));setNotice('등불에서 다시 시작.');
    switchMode('play');
  };

  useEffect(()=>{
    const field=mode==='map'?focus.current:mode==='play'?canvas.current:screen.current?.querySelector('[data-sf-focus]');
    field?.focus({preventScroll:true});
  },[mode]);

  useEffect(()=>{
    const soundscape=makeSoundscape();currentAudio.current=soundscape;
    const hide=()=>{if(document.hidden){clear();soundscape.stop();if(phase.current==='play')pause();}};
    const blur=()=>{clear();if(phase.current==='play')pause();};
    const down=e=>{
      if(e.metaKey||e.ctrlKey||e.altKey)return;
      if(phase.current==='play'){
        if(e.code==='Escape'||e.code==='KeyP'){
          e.preventDefault();e.stopPropagation();if(!e.repeat)pause();return;
        }
        const action=KEY_ACTION[e.code];
        // Native Space/Enter must still operate a focused header or game button.
        if(action&&!(e.code==='Space'&&e.target instanceof HTMLElement&&e.target.closest('button,a,input'))){
          e.preventDefault();
          if(!e.repeat){inputs.current.keys.add(e.code);inputs.current.pulse.add(action);}
        }
      }else if(phase.current==='pause' && (e.code==='Escape'||e.code==='KeyP')){
        e.preventDefault();e.stopPropagation();if(!e.repeat)switchMode('play');
      }
    };
    const up=e=>inputs.current.keys.delete(e.code);
    document.addEventListener('visibilitychange',hide);
    window.addEventListener('blur',blur);window.addEventListener('keydown',down);window.addEventListener('keyup',up);
    return ()=>{
      document.removeEventListener('visibilitychange',hide);
      window.removeEventListener('blur',blur);window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);
      soundscape.close();currentAudio.current=null;
    };
  },[]);

  useEffect(()=>{
    const opening=mode==='map', elt=opening?cover.current:canvas.current;
    if(!elt)return;
    const ctx=elt.getContext('2d',{alpha:false});if(!ctx)return;
    const r=opening?introRun(stage):engine.current;
    let raf=0,prev=0,debt=0,w=960,h=SKY,sceneY=0,lastUpdate=0,scale=1,lastDpr=0,geometry=null;
    const piece=opening?{x:0,initialized:false}:camera.current;
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const resize=()=>{
      geometry=elt.getBoundingClientRect();
      if(!geometry.width||!geometry.height)return;
      const dpr=Math.min(2,window.devicePixelRatio||1);
      elt.width=Math.max(1,Math.round(geometry.width*dpr));
      elt.height=Math.max(1,Math.round(geometry.height*dpr));
      h=opening?SKY:Math.max(SKY,415*geometry.height/geometry.width);
      sceneY=(h-SKY)*.43;
      scale=elt.height/h;w=elt.width/scale;
      lastDpr=dpr;
    };
    const observer=new ResizeObserver(resize);observer.observe(elt);resize();
    const start=performance.now();
    function frame(now){
      if(!opening && engine.current!==r)return;
      const dt=prev?Math.min(.05,(now-prev)/1000):0;
      prev=now;
      if (Math.min(2,window.devicePixelRatio||1)!==lastDpr) resize();
      let t=opening?(reduced?1.2:(now-start)/1000):r.t+(mode==='ending'||mode==='clear'?Math.min(1.75,(now-start)/1000):0);
      if(!opening && phase.current==='play'){
        const held={left:false,right:false,jump:false,hook:false,high:false,aim:null};
        for(const key of inputs.current.keys)held[KEY_ACTION[key]]=true;
        for(const action of inputs.current.touch.values())held[action]=true;
        for(const action of inputs.current.pulse)held[action]=true;
        const point=inputs.current.point,box=geometry;
        if(point && box) {
          held.aim={x:piece.x+point.x*w/box.width,y:point.y*h/box.height-sceneY};
          held.hook=true;
        }
        debt+=dt;
        while(debt>STEP){
          debt-=STEP;
          inputs.current.pulse.clear();
          step(r,held);
          for (const e of r.fx){
            playSound(e.type,r.stage);
            sparks.current.push({...e,t:r.t,duration:e.type==='win'?1.72:e.type==='save'?1.0:.56});
            if(e.type==='latch')setNotice('실을 놓으면 지금 속도로 날아갑니다.');
            if(e.type==='star')setNotice(e.note+' · '+(r.stage===2?'봉인 해제':'별빛을 구했어요'));
            if(e.type==='shock')setNotice('월식 파동에 휩쓸렸어요. 다음엔 예고 범위를 벗어나 보세요.');
            if(e.type==='fall')setNotice('구름 아래로 떨어졌어요. 등불에서 다시 시작해요.');
            if(e.type==='save'){
              const s=progress.current,cps=s.checkpoints.slice(),masks=s.stars.slice(),at=s.at.slice();
              // Replaying an already reached section never overwrites a later station.
              if(r.checkpoint>=cps[r.stage]){
                cps[r.stage]=r.checkpoint;masks[r.stage]=r.banked;at[r.stage]={time:r.t,falls:r.falls};
                persist({...s,checkpoints:cps,stars:masks,at});
              }
              setNotice(r.level.cues[r.checkpoint]||'등불에 별빛을 기록했어요.');
            }
            if(e.type==='win'){
              const s=progress.current,best=s.best.slice(),previous=best[r.stage];
              if(!previous||r.falls<previous.falls||(r.falls===previous.falls&&r.t<previous.time)) best[r.stage]={time:r.t,falls:r.falls};
              const checkpoints=s.checkpoints.slice(),stars=s.stars.slice(),at=s.at.slice();
              checkpoints[r.stage]=0;stars[r.stage]=0;at[r.stage]=null;
              const next=Math.min(CHAPTERS.length-1,r.stage+1);
              persist({...s,best,stars,checkpoints,at,active:next,unlocked:Math.max(s.unlocked,next)});
              if(r.stage===CHAPTERS.length-1)award.current?.('starfisher');
              setNotice(r.stage===CHAPTERS.length-1?'유리 등대가 다시 켜졌어요.':'모든 별빛이 돌아왔어요.');
              switchMode(r.stage===CHAPTERS.length-1?'ending':'clear');
              debt=0;break;
            }
          }
          if(r.finished)break;
          // A press/release between frames fires once even if both DOM events already arrived.
          for(const action of Object.keys(held)){
            if(action==='aim'||(action==='hook'&&point))continue;
            held[action]=[...inputs.current.keys].some(k=>KEY_ACTION[k]===action)||[...inputs.current.touch.values()].includes(action);
          }
        }
        t=r.t;
        if(now-lastUpdate>=60 || r.finished){setHud(sceneInfo(r));lastUpdate=now;}
      }
      if(opening){
        const ring=r.level.hooks[0];
        r.p.y=ring.y+120+Math.sin(t*.77)*8;
        r.p.x=ring.x-57+Math.sin(t*.91)*10;
        r.p.rope.length=Math.hypot(r.p.x-ring.x,r.p.y-ring.y);
        piece.x=Math.max(0,ring.x-w*.57);
      }else{
        const destination=Math.max(0,Math.min(r.level.end-w+70,r.p.x-w*(r.p.face<0?.61:w<500?.29:.35)));
        piece.x=piece.initialized?piece.x+(destination-piece.x)*(1-Math.exp(-10*dt)):destination;
      }
      piece.initialized=true;
      if(scale>0){
        ctx.setTransform(scale,0,0,scale,0,0);
        sparks.current=sparks.current.filter(e=>e.t+e.duration>=t);
        paint(ctx,r,{width:w,height:h,time:t,camera:piece.x,sceneY,particles:opening?[]:sparks.current,cover:opening});
      }
      raf=requestAnimationFrame(frame);
    }
    raf=requestAnimationFrame(frame);
    return ()=>{cancelAnimationFrame(raf);observer.disconnect();};
  },[mode,stage]);

  function touchStart(e,move){
    if(e.button!==0||phase.current!=='play')return;
    e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);
    if(move==='cast'){
      const b=e.currentTarget.getBoundingClientRect();
      inputs.current.point={id:e.pointerId,x:e.clientX-b.left,y:e.clientY-b.top};
    }
    else inputs.current.touch.set(e.pointerId,move);
    inputs.current.pulse.add(move==='cast'?'hook':move);
  }
  function touchRelease(e){
    inputs.current.touch.delete(e.pointerId);
    if(inputs.current.point?.id===e.pointerId)inputs.current.point=null;
  }
  const pointer={
    onPointerUp:touchRelease,onPointerCancel:touchRelease,onLostPointerCapture:touchRelease,
  };
  const touch=(move,mark,label)=>(
    <button type="button" className={move==='hook'?'sf-cast':''} aria-label={label}
      onPointerDown={e=>touchStart(e,move)} {...pointer}
      onClick={e=>{if(e.detail===0)inputs.current.pulse.add(move);}}>
      <b aria-hidden="true">{mark}</b><small>{label}</small>
    </button>
  );

  return <section className={'sf-root eds-theme sf-'+level.theme+(mode!=='map'?' sf-live':'')} data-brand="blue" data-dark="true" aria-label={title} ref={screen}>
    <header className="sf-top">
      <button className="sf-button sf-back" type="button" onClick={onBack}><span aria-hidden="true">←</span> 구름섬 지도</button>
      <div className="sf-masthead"><span aria-hidden="true">✧</span> ERSIONE STUDIO <i>/</i> STARFISHER</div>
      <div className="sf-tools">
        <button className="sf-button" type="button" onClick={toggleSound} aria-pressed={sound} aria-label={sound?'효과음 끄기':'효과음 켜기'}>♪ <span>효과음</span></button>
        {mode==='play'&&<button className="sf-button" type="button" onClick={pause}>일시 정지</button>}
        {mode==='map'&&<span className="sf-issue">✦ 0{save.best.filter(Boolean).length} / 03</span>}
      </div>
    </header>
    {mode==='map'?<main className="sf-menu">
      <div className="sf-hero">
        <div className="sf-keyart">
          <canvas ref={cover} role="img" aria-label="황혼의 공중섬 사이로 낚싯줄을 걸어 별을 쫓는 아이"/>
          <div className="sf-plot-grid" aria-hidden="true"/>
          <div className="sf-keyart-caption"><span>01 — 03 / STORY CAMPAIGN</span><b>{level.en}</b></div>
        </div>
        <div className="sf-copy">
          <p className="sf-kicker"><span aria-hidden="true">✦</span> 별빛 구조 기록</p>
          <h1 ref={focus} tabIndex={-1}><span>별을 낚는</span><span> 아이</span></h1>
          <p className="sf-lead">빛고리에 줄을 걸고, 구름 아래로 떨어진 별들을 집으로 데려오세요.</p>
          <div className="sf-meta"><span>갈고리 액션</span><span>3개 장</span><span>등불 자동 저장</span></div>
          <button className="sf-button sf-primary" type="button" onClick={()=>begin(stage)}>
            {savedHere?'등불부터 이어하기':save.best[stage]?'이 장 다시 하기':stage===0?'별빛 찾기 시작':'이 장 시작'} <span aria-hidden="true">→</span>
          </button>
          {savedHere&&<button className="sf-button sf-small" type="button" onClick={()=>begin(stage,true)}>이 장 처음부터</button>}
          <p className="sf-controls-guide"><kbd>A</kbd><kbd>D</kbd> 이동 <kbd>W</kbd> 점프 <kbd>Space</kbd> 길게 갈고리<br/>방향키·터치도 지원해요.</p>
        </div>
      </div>
      <div className="sf-lane" aria-label="별빛 캠페인 장 선택">
        {CHAPTERS.map((ch,i)=><button className="sf-sector" key={ch.en} type="button" disabled={i>save.unlocked} aria-pressed={i===stage} onClick={()=>setStage(i)}>
          <span className={'sf-level-art sf-art-'+ch.theme} aria-hidden="true">{artHref(ch.theme)?<img src={artHref(ch.theme)} alt=""/>:<i/>}<b>0{i+1}</b></span>
          <span className="sf-sector-label"><span>CHAPTER {fmt(i+1)}</span><strong>{ch.title}</strong>
            <small>{save.best[i]?'완료 · '+timer(save.best[i].time):save.checkpoints[i]?'등불 저장됨':i>save.unlocked?'이전 장을 마치면 열려요':'플레이 가능'}</small>
          </span>
          <i aria-hidden="true">{save.best[i]?'✓':i>save.unlocked?'◇':'→'}</i>
        </button>)}
      </div>
      {gameOver&&<p className="sf-victory-note">세 장 모두 완료 · 유리 등대를 되살렸어요 ✦</p>}
    </main>:<main className="sf-play">
      <div className="sf-stage-heading">
        <div><p className="sf-kicker">CHAPTER {fmt(stage+1)} / 03</p><h1>{level.title}</h1></div>
        <div className="sf-score" aria-label="현재 진행">
          <span title={stage===2?'해제한 봉인':'구한 별'}><b>✦ {hud.stars}</b><small> / {level.stars.length} {stage===2?'봉인':'별빛'}</small></span>
          <span><b>{timer(hud.time)}</b><small> 기록</small></span>
          <span><b>{hud.fall}</b><small> 추락</small></span>
        </div>
      </div>
      <div className="sf-run-track" aria-label="현재 구간 진행" role="progressbar" aria-valuemin={0} aria-valuemax={100}
        aria-valuenow={Math.min(100,Math.max(0,Math.floor(hud.distance*100)))}>
        <i style={{width:Math.min(100,Math.max(0,hud.distance*100))+'%'}}/>
        {level.platforms.filter(p=>p.save).map(p=><b key={p.left} style={{left:(p.left+80)/level.exit*100+'%'}}/>)}
      </div>
      <div className="sf-stage">
        <canvas ref={canvas} tabIndex={mode==='play'?0:-1} aria-label="별빛 액션 화면" aria-describedby="sf-controls"
          onPointerDown={e=>touchStart(e,'cast')} {...pointer} />
        <div className="sf-inlay" aria-hidden="true"><span/><span/><span/><span/></div>
        {mode==='play'&&<>
          <p className={'sf-caption'+(hud.grip?' sf-grip':'')} role="status">
            <span aria-hidden="true">{hud.grip?'◉':'✧'}</span> {notice}
          </p>
          <div className="sf-touch" aria-label="터치 조작">
            <div>{touch('left','◀','왼쪽')}{touch('right','▶','오른쪽')}</div>
            <div>{touch('jump','↑','점프')}{touch('hook','◉','갈고리')}</div>
          </div>
        </>}
        {mode==='pause'&&<div className="sf-stage-overlay"><section className="sf-card">
          <p className="sf-kicker">REST AT THE BEACON</p>
          <h2>잠깐, 숨을 고르세요.</h2>
          <p>별빛이 길을 비추고 있어요.</p>
          <button type="button" className="sf-button sf-primary" data-sf-focus onClick={()=>switchMode('play')}>계속하기 <span aria-hidden="true">→</span></button>
          <button type="button" className="sf-button" onClick={restartBeacon}>등불에서 다시 시작</button>
          <button type="button" className="sf-button" onClick={()=>switchMode('map')}>장 선택으로</button>
        </section></div>}
        {['clear','ending'].includes(mode)&&<div className="sf-stage-overlay sf-resolved"><section className="sf-card">
          <p className="sf-kicker"><span aria-hidden="true">✦</span> {mode==='ending'?'ALL THREE CHAPTERS COMPLETE':'CHAPTER '+fmt(stage+1)+' COMPLETE'}</p>
          <h2>{mode==='ending'?'등대에 불이 켜졌어요.':level.title+' 완료!'}</h2>
          <p>{mode==='ending'?'되찾은 별들이 밤하늘의 길을 밝혀요. 별자리 수첩에 등불이 하나 더 켜졌어요.':'다음 하늘이 열렸어요. ' + CHAPTERS[stage+1].line}</p>
          <p className="sf-finish-stats">✦ {level.stars.length} / {level.stars.length} · {timer(hud.time)} · 추락 {hud.fall}번</p>
          <button type="button" className="sf-button sf-primary" data-sf-focus onClick={mode==='ending'?onBack:()=>begin(stage+1)}>
            {mode==='ending'?'구름섬으로 돌아가기':'다음 장 · '+CHAPTERS[stage+1].title} <span aria-hidden="true">→</span>
          </button>
          <button type="button" className="sf-button" onClick={()=>{setStage(progress.current.active);switchMode('map');}}>장 선택으로</button>
        </section></div>}
      </div>
      <footer className="sf-console" id="sf-controls"><span>{level.rule}</span><span><kbd>←</kbd><kbd>→</kbd> 이동 <kbd>↑</kbd> 점프 <kbd>Space</kbd> 갈고리{stage===1&&<> <kbd>Shift</kbd> 높은 고리</>} <kbd>P</kbd> 일시 정지</span></footer>
    </main>}
    {storageError&&<p className="sf-storage" role="status">이 브라우저에서 기록을 저장할 수 없어요. 창을 닫으면 진행이 사라질 수 있어요.</p>}
  </section>;
}
