import React,{useEffect,useRef,useState} from 'react';
import {stops as originalStops} from './chart.js';
import {expansion} from './expansion.js';
import {Button} from '@ersione/design-system/react';
const stops=[...originalStops,...expansion];
import {entry,spawn} from './expedition-terrain.js';
import {projects} from '../projects.js';

const symbols={
  skydefense:'M4 21V6h4v4h3V6h3v4h3V6h3v15H4Zm6 0v-5h4v5',
  cloudracer:'M4 14l4-6h8l4 6v4H4v-4Zm3 4v2m10-2v2M7 14h3m4 0h3',
  starsurvival:'M3 4l8 7M7 3l5 5m1 1a6 6 0 1 1-4 4',
  railway:'M5 16V5Q5 3 8 3h8q3 0 3 2v11q0 2-2 2H7q-2 0-2-2Zm0-5h14M12 3v8M8 14h1m6 0h1M9 18l-4 4m10-4 4 4',
  starbound:'M11 2l2.6 7.4L21 12l-7.4 2.6L11 22l-2.6-7.4L1 12l7.4-2.6L11 2Zm8 0v5m-2.5-2.5h5',
  house:'M3 11 12 3l9 8v10h-6v-7H9v7H3z',
  windward:'M2 10 22 3l-7 19-4-8-9-4zm9 4L22 3',
  garden:'M12 20V9m0 6Q4 16 3 8q6-1 9 7 2-8 9-7-2 8-9 7Zm0-5Q6 6 12 2q6 4 0 8Z',
  market:'M4 10v10h16V10M2 10l3-7h14l3 7q-2 4-5 0-2 4-5 0-3 4-5 0-3 4-5 0Zm7 10v-5h6v5',
  journal:'M12 21 3 16V4l9 4 9-4v12zM12 21V8',
  star:'M12 1Q13 11 23 12 13 13 12 23 11 13 1 12 11 11 12 1Z',
  camera:'M3 8h4l2-4h6l2 4h4v12H3zM16 14a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  plus:'M5 12h14M12 5v14',minus:'M5 12h14',
  reset:'M3 5v6h6M3 11a9 9 0 1 1 2 7',
  arrow:'M3 12h18m-7-7 7 7-7 7',
  play:'M6 3v18l14-9z',
  pogo:'M21 11a9 9 0 1 1-18 0 9 9 0 1 1 18 0Zm-13 4 3-6 6-3-3 6z',
  company:'M4 20V9m6 11V5m6 15v-7m5 7V3',
  design:'M3 3h8v8H3zM14 17a4 4 0 1 0 8 0 4 4 0 1 0-8 0ZM3 21l4-7 4 7zm11-11 4-7 4 7z'
};
export function Icon({id}){
  return <svg height="20" width="20" viewBox="0 0 24 24" fill={id==='star'?'currentColor':'none'} stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={symbols[id]}/></svg>;
}

export function Sky({active,onVisit,paused,start,doorReturn,badges:collected}){
  const host=useRef(null),pins=useRef(new Map()),cursor=useRef(null),map=useRef(null);
  const [state,setState]=useState(()=>({...((doorReturn||start!=='house')?entry(start):spawn),stop:start,gate:null}));
  const [mode,setMode]=useState(doorReturn?'walk':'view'),[shot,setShot]=useState(doorReturn?'house':null);
  const [ready,setReady]=useState(false), [flat,setFlat]=useState(false);
  const [clock,setClock]=useState('cycle'), [hour,setHour]=useState(14.25), [playing,setPlaying]=useState(true);
  const [dialogue,setDialogue]=useState(null), dialoguePanel=useRef(null);
  const visit=useRef(onVisit);visit.current=onVisit;
  useEffect(()=>{
    if(!active)return;
    let mounted=true;
    import('./expedition-map.js').then(({createMap})=>{
      if(!mounted)return;
      map.current=createMap(host.current,pins.current,cursor.current,{
        start,doorReturn,onVisit:id=>visit.current(id),onStatus:setState,onClock:setHour,onDialogue:setDialogue,onFallback:()=>setFlat(true)
      });
      setReady(true);
    }).catch(error=>{
      console.warn('3D map unavailable:',error);
      // Keep every destination available even if the renderer chunk failed.
      if(mounted)setFlat(true);
    });
    return ()=>{mounted=false;map.current?.dispose();};
  },[]);
  useEffect(()=>{
    const el=host.current;
    const notify=()=>setMode('walk');el?.addEventListener('sky-walking',notify);
    return ()=>el?.removeEventListener('sky-walking',notify);
  },[]);
  useEffect(()=>{if(ready)map.current?.setClock('cycle',14.25,true);},[ready]);
  useEffect(()=>{if(dialogue)dialoguePanel.current?.focus({preventScroll:true});},[dialogue]);
  useEffect(()=>{map.current?.setPaused(paused);},[ready,paused]);
  const here=stops.find(s=>s.id===state.stop);
  const speaker=stops.find(s=>s.id===dialogue);
  const minutes=Math.floor(hour*60+1e-4);
  const timeText=String(Math.floor(minutes/60)).padStart(2,'0')+':'+String(minutes%60).padStart(2,'0');
  const switchClock=()=>{const next=clock==='cycle'?'local':'cycle';setClock(next);setPlaying(true);map.current?.setClock(next,hour,true);};
  const togglePlayback=()=>{const next=!playing;setPlaying(next);map.current?.setClock(clock,hour,next);};
  const scrub=value=>{setClock('cycle');setPlaying(false);setHour(value);map.current?.setClock('cycle',value,false);};
  const begin=id=>{setMode('walk');setShot(null);map.current?.startWalk(id);};
  const select=id=>map.current?map.current.visit(id):onVisit(id);
  const locate=id=>{setShot(id);setMode('view');if(id)map.current?.look(id);else map.current?.reset();};
  const changeMode=value=>{setMode(value);map.current?.setMode(value);};
  const selected=stops.find(s=>s.id===shot);
  const detail={...Object.fromEntries(expansion.map(g=>[g.id,g.description])),house:'하단 마당에서 돌계단을 오르면 만나는 하늘 작업실.',market:'세 작업대에서 Ersione의 프로젝트를 만나보세요.',windward:'등대 아래 격납고에서 떠나는 하늘 항해.',garden:'물길과 빛이 모이는 작은 정원.',starbound:'돔 아래 망원경에서 시작되는 별빛 원정.',railway:'목조 역에 들어오는 구름섬 셔틀.'};
  const directions={railway:'오른쪽 돌계단은 작업실 · 왼쪽 나무다리는 비행장',house:'아래 마당 오른쪽의 청록색 점프대로 정원행',garden:'꽃길 오른쪽 보라색 차원문은 천문대행',starbound:'보라색 차원문을 열면 정원으로 돌아가요',windward:'선로 옆 나무다리를 건너면 구름 급행',market:'남쪽은 작업실 · 서쪽 돌계단을 오르면 폭풍 요새',skydefense:'돌계단을 내려가면 구름 시장',cloudracer:'청록색 점프대로 기차역으로 돌아가요',starsurvival:'차원문을 열면 별빛 정원으로 돌아가요'};
  const viewNames={...Object.fromEntries(expansion.map(g=>[g.id,g.short])),house:'작업실',market:'구름 시장',windward:'비행장',garden:'정원',starbound:'천문대',railway:'기차역'};
  function padDown(e,x,z){
    changeMode('walk');e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);map.current?.setDirection(x,z);
  }
  const padUp=()=>map.current?.setDirection(0,0);
  return <section className="archipelago" aria-label="하늘 지도" data-tour-mode={mode} data-tour-shot={shot||'overview'}>
    <div className="world-heading">
      <div>
        <p className="chart-kicker">THE SKY ISLES</p>
        <h1>구름섬 작업실</h1>
        <p className="intro-copy">Louis Kim의 작은 작업실. 선착장에서 구름 위에 숨은 길을 찾아요.</p>
      </div>
      <button className="stamp-pill" data-stop="journal" onClick={()=>onVisit('journal')}><Icon id="journal"/>여행 기록 <span>{collected.length} / {badges.length}</span></button>
    </div>
    <div className={'sky-map'+(flat?' sky-flat':'')+(ready?' sky-ready':'')}>
      <div ref={host} className="sky-engine"/>
      {!ready&&<img className="sky-preview" src="/sky-expedition-day.webp" width="1460" height="940" alt="돌계단, 점프대와 차원문으로 연결되는 아홉 구름섬"/>}
      <div className="sky-pins">
        {stops.map((s,i)=><button key={s.id} ref={el=>{if(el)pins.current.set(s.id,el);}} className="sky-pin" style={{'--pin':s.color}} data-stop={s.id}
          aria-label={s.name+(i>=2?' 게임 시작':' 들어가기')} onClick={()=>select(s.id)}>
          <Icon id={s.id}/>{s.name}
        </button>)}
      </div>
      <i ref={cursor} className="sky-cursor" aria-hidden="true"/>
      <div className="view-toggle" role="group" aria-label="탐험 방식"><button type="button" aria-pressed={mode==='view'} onClick={()=>changeMode('view')}>둘러보기</button><button type="button" aria-pressed={mode==='walk'} onClick={()=>{if(mode==='view'){if(shot)begin(shot);else changeMode('walk');}}}>걸어보기</button></div>
      {mode==='view'&&!shot&&<div className="launch-card"><small>01　/　CLOUD TERMINAL</small><strong>구름 급행 선착장</strong><span>돌계단 너머 작업실, 건너편엔 점프대로 닿는 정원.</span><button onClick={()=>begin()}>탐험 시작 <Icon id="arrow"/></button></div>}
      {mode==='walk'&&<div className="expedition-location"><small>SKY ISLES　/　ON FOOT</small><strong>{here?.name||'구름 사이'}</strong><span>{state.notice||directions[here?.id]||'WASD로 이동 · 드래그로 시점 회전'}</span></div>}
      {speaker&&<div ref={dialoguePanel} className="expedition-dialogue" role="dialog" aria-label={speaker.name+' 안내'} tabIndex={-1}>
        <span className="dialogue-portrait"><Icon id={speaker.id}/></span>
        <div><small>구름섬 안내인</small><strong>{speaker.name}</strong><p>{detail[speaker.id]}</p></div>
        <div className="dialogue-actions"><button type="button" onClick={()=>map.current?.dismiss()}>돌아가기</button><button type="button" onClick={()=>map.current?.interact()}><kbd>E</kbd> {stops.indexOf(speaker)>1?'게임 시작':'들어가기'}</button></div>
      </div>}
      {state.notice&&<div className="warp-message" role="status">{state.notice} <span>이동 중</span></div>}
      <div className="sky-tools">
        {!flat&&mode==='walk'&&<button onClick={()=>map.current?.lookSky()} aria-label="하늘 보기"><Icon id="star"/></button>}
        <button onClick={()=>map.current?.setZoom(1.32)} aria-label="지도 확대"><Icon id="plus"/></button>
        <button onClick={()=>map.current?.setZoom(1/1.32)} aria-label="지도 축소"><Icon id="minus"/></button>
        <button onClick={()=>locate(null)} aria-label="처음 시점으로 돌아가기"><Icon id="reset"/></button>
      </div>
    </div>
    {selected&&mode==='view'&&<div className="view-note" aria-live="polite"><div><span className="view-tag">SKY ISLES / {String(stops.indexOf(selected)+1).padStart(2,'0')}</span><strong>{selected.name}</strong><p>{detail[selected.id]}</p>{selected.id==='house'&&<button className="bridge-walk" type="button" onClick={()=>{begin('steps');}}>돌계단 걸어보기</button>}{selected.id!=='house'&&<button className="bridge-walk" type="button" onClick={()=>begin(selected.id)}>여기서 걸어보기</button>}</div><button className="sky-enter" onClick={()=>select(selected.id)}>{stops.indexOf(selected)>1?'게임 시작':'들어가기'} <Icon id="arrow"/></button></div>}
    <nav className="view-dock" aria-label="시점 바로가기"><button type="button" aria-pressed={!shot} onClick={()=>locate(null)}>전경</button>{stops.map(s=><button type="button" key={s.id} aria-pressed={shot===s.id} onClick={()=>locate(s.id)}><Icon id={s.id}/>{viewNames[s.id]}</button>)}</nav>
    <div className="sky-clock" role="group" aria-label="구름섬 시간">
      <div className="clock-summary"><Icon id="star"/><div><strong>하늘 시계</strong><time className="clock-readout">{timeText}</time></div></div>
      <div className="clock-track">
        <input aria-label="시간 이동" aria-valuetext={timeText} type="range" min="0" max="23.99" step=".05" value={hour} style={{'--clock-progress':(hour/23.99*100)+'%'}} onChange={e=>scrub(+e.target.value)}/>
        <span aria-hidden="true"><b>00</b><b>06</b><b>12</b><b>18</b><b>24</b></span>
      </div>
      <div className="clock-actions"><Button type="button" size="sm" variant="secondary" className="clock-play" aria-label={playing?'시간 정지':'시간 재생'} onClick={togglePlayback}>{playing?'정지':'재생'}</Button>
      <Button type="button" size="sm" variant={clock==='local'?'primary':'secondary'} className="clock-source" aria-pressed={clock==='local'} aria-label="시스템 시간" onClick={switchClock}>{clock==='local'?'시스템 시간':'하루 5분'}</Button></div>
    </div>
    <div className="sky-bar">
      <div className="sky-pad" aria-label="캐릭터 이동">
        {[['왼쪽','←',-1,0],['앞','↑',0,-1],['뒤','↓',0,1],['오른쪽','→',1,0]].map(([title,arrow,x,z])=>
          <button key={arrow} aria-label={'캐릭터 '+title+'으로 이동'} onPointerDown={e=>padDown(e,x,z)}
            onPointerUp={padUp} onPointerCancel={padUp} onLostPointerCapture={padUp} onBlur={padUp}>{arrow}</button>)}
      </div>
      <output className="visually-hidden" aria-label="캐릭터 위치" data-player-x={state.x} data-player-z={state.z} data-player-y={state.y}>{here?.name||'구름다리'}</output>
      <span className="sky-guide">{flat?'가벼운 모드 · 지도에서 탐험':mode==='walk'?'WASD · 방향키로 이동':'드래그로 회전 · 휠로 확대'} <a href="#studio-directory">게임·프로젝트 목록 ↓</a></span>
      <span className="walk-location">{mode==='walk'?'가까이 가면 상호작용할 수 있어요':'드래그로 둘러보기'}</span>
    </div>
  </section>;
}

export function Products({open}){
  return <div className="product-shelf">
    {projects.map(p=><button key={p.id} className="product-ticket" data-stall={p.id} onClick={()=>open(p.id)}>
      <span className="shop-icon"><Icon id={p.id}/></span>
      <span><small>{p.category}</small><strong>{p.name}</strong><span>{p.subtitle}</span></span>
      <Icon id="arrow"/>
    </button>)}
  </div>;
}
export function GameShelf({open}){
  return <section className="travel-section">
    <div className="shelf-head"><h2>일곱 개의 모험</h2>
      <button onClick={()=>open('game')}>잠깐, 쉬어가기 · 레트로 게임기 <Icon id="arrow"/></button>
    </div>
    <div className="game-shelf">
      {[
        ['railway','구름 급행','RAIL STRATEGY','섬을 잇는 열차를 편성하고 환승 시간을 맞춰 보세요.'],
        ['starbound','별무리 원정대','DECK EXPEDITION','별자리를 따라 나만의 카드 덱과 유물을 모으세요.'],
        ['windward','바람의 항로','SKY FLIGHT','기체를 개조하고 세 하늘의 수호자에 도전하세요.'],
        ['garden','별빛 정원','LIGHT PUZZLE','별빛과 빗물을 이어 열두 정원을 깨워 보세요.'],
        ...expansion.map(g=>[g.id,g.name,g.genre,g.description])
      ].map(([id,title,en,detail])=><button className={'travel-ticket '+id} key={id} onClick={()=>open(id)}>
        <span><small>{en}</small><strong>{title}</strong><span>{detail}</span></span>
        <i><Icon id="play"/></i>
      </button>)}
    </div>
  </section>;
}
export const badges=[
  ['house','작업실에 들어가기'],...projects.map(p=>[p.id,p.name+' 둘러보기']),
  ['windward','세 하늘을 모두 비행하기'],['garden','열두 정원을 모두 깨우기'],
  ['railway','구름 급행 운행 마치기'],['starbound','별무리 원정 완주하기'],
  ['skydefense','폭풍 요새 방어하기'],['cloudracer','협곡 랠리 완주하기'],['starsurvival','운석의 밤 버티기']
];
export function Journal({collected,open}){
  return <div className="sky-journal">
    <p className="chart-kicker">OBSERVATORY　/　{collected.length} OF {badges.length}</p>
    <h2>별자리 수첩</h2>
    <svg viewBox="0 0 320 111" className="constellation" aria-hidden="true">
      <path d="M19 54 61 21 99 70 143 31 184 72 222 28 262 65 300 26" fill="none" stroke="#b9d6fd" strokeDasharray="4 4"/>
      {[[19,54],[61,21],[99,70],[143,31],[184,72],[222,28],[262,65],[300,26],[75,87],[155,83],[249,94]].map(([x,y],i)=>
        <g key={i} transform={'translate('+x+' '+y+')'}><circle r="14" fill="#17274a"/>
          <path d="M0-11Q1-1 11 0 1 1 0 11-1 1-11 0-1-1 0-11Z" stroke="#f6dd97" fill={collected.includes(badges[i][0])?'#ffd068':'none'}/>
        </g>)}
    </svg>
    <p>{collected.length===badges.length?'모든 별이 모여 새벽의 별자리가 완성됐어요.':'섬마다 숨은 별을 모아 밤하늘의 별자리를 완성하세요.'}</p>
    {badges.map(([id,label])=><button key={id} onClick={()=>open(id)}><Icon id={id}/><span>{label}</span><strong>{collected.includes(id)?'★ 완료':'이동 →'}</strong></button>)}
  </div>;
}
