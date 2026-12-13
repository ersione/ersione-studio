import React,{useEffect,useRef,useState} from 'react';
import {stops,landing} from './chart.js';
import {projects} from '../projects.js';

const symbols={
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

export function Sky({active,onVisit,paused,night,start,badges:collected}){
  const host=useRef(null),pins=useRef(new Map()),cursor=useRef(null),map=useRef(null);
  const [state,setState]=useState(()=>({...landing(start),stop:start}));
  const [ready,setReady]=useState(false), [flat,setFlat]=useState(false);
  const visit=useRef(onVisit);visit.current=onVisit;
  useEffect(()=>{
    if(!active)return;
    let mounted=true;
    import('./map.js').then(({createMap})=>{
      if(!mounted)return;
      map.current=createMap(host.current,pins.current,cursor.current,{
        start,onVisit:id=>visit.current(id),onStatus:setState,onFallback:()=>setFlat(true)
      });
      setReady(true);
    }).catch(()=>{
      // Keep every destination available even if the renderer chunk failed.
      if(mounted)setFlat(true);
    });
    return ()=>{mounted=false;map.current?.dispose();};
  },[]);
  useEffect(()=>{map.current?.setNight(night);},[ready,night]);
  useEffect(()=>{map.current?.setPaused(paused);},[ready,paused]);
  const here=stops.find(s=>s.id===state.stop);
  const select=id=>map.current?map.current.visit(id):onVisit(id);
  function padDown(e,x,z){
    e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);map.current?.setDirection(x,z);
  }
  const padUp=()=>map.current?.setDirection(0,0);
  return <section className="archipelago" aria-label="하늘 지도">
    <div className="world-heading">
      <div>
        <p className="chart-kicker">THE SKY ISLES</p>
        <h1>구름섬 작업실</h1>
        <p className="intro-copy"><b>Louis Kim</b>의 프로젝트와 게임이 사는 곳.</p>
      </div>
      <button className="stamp-pill" data-stop="journal" onClick={()=>onVisit('journal')}><Icon id="journal"/>여행 기록 <span>{collected.length} / {badges.length}</span></button>
    </div>
    <div className={'sky-map'+(flat?' sky-flat':'')+(ready?' sky-ready':'')}>
      <div ref={host} className="sky-engine"/>
      {!ready&&<img className="sky-preview" src="/sky-base.webp" width="1460" height="940" alt="작업실, 구름 시장, 비행장, 정원, 천문대와 기차역이 다리로 이어진 구름섬"/>}
      <div className="sky-pins">
        {stops.map((s,i)=><button key={s.id} ref={el=>{if(el)pins.current.set(s.id,el);}} className="sky-pin" style={{'--pin':s.color}} data-stop={s.id}
          aria-label={s.name+(i>=2?' 게임 시작':' 들어가기')} onClick={()=>select(s.id)}>
          <Icon id={s.id}/>{s.name}
        </button>)}
      </div>
      <i ref={cursor} className="sky-cursor" aria-hidden="true"/>
      <div className="sky-tools">
        <button onClick={()=>map.current?.setZoom(1.32)} aria-label="지도 확대"><Icon id="plus"/></button>
        <button onClick={()=>map.current?.setZoom(1/1.32)} aria-label="지도 축소"><Icon id="minus"/></button>
        <button onClick={()=>map.current?.reset()} aria-label="처음 시점으로 돌아가기"><Icon id="reset"/></button>
      </div>
    </div>
    <div className="sky-bar">
      <div className="sky-pad" aria-label="캐릭터 이동">
        {[['왼쪽','←',-1,0],['앞','↑',0,-1],['뒤','↓',0,1],['오른쪽','→',1,0]].map(([title,arrow,x,z])=>
          <button key={arrow} aria-label={'캐릭터 '+title+'으로 이동'} onPointerDown={e=>padDown(e,x,z)}
            onPointerUp={padUp} onPointerCancel={padUp} onLostPointerCapture={padUp} onBlur={padUp}>{arrow}</button>)}
      </div>
      <output className="visually-hidden" aria-label="캐릭터 위치" data-player-x={state.x} data-player-z={state.z}>{here?.name||'구름다리'}</output>
      <span className="sky-guide"><strong>섬을 눌러 바로 이동</strong><span>WASD / 방향키로 걷기</span>{flat?'가벼운 모드':'드래그로 회전'}</span>
      {here?<button className="sky-enter" onClick={()=>select(here.id)}><kbd>E</kbd> {here.name} <Icon id="arrow"/></button>:<span>구름다리 위</span>}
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
    <div className="shelf-head"><h2>네 개의 모험</h2>
      <button onClick={()=>open('game')}>잠깐, 쉬어가기 · 레트로 게임기 <Icon id="arrow"/></button>
    </div>
    <div className="game-shelf">
      {[
        ['railway','구름 급행','RAIL STRATEGY','섬을 잇는 열차를 편성하고 환승 시간을 맞춰 보세요.'],
        ['starbound','별무리 원정대','DECK EXPEDITION','별자리를 따라 나만의 카드 덱과 유물을 모으세요.'],
        ['windward','바람의 항로','SKY FLIGHT','기체를 개조하고 세 하늘의 수호자에 도전하세요.'],
        ['garden','별빛 정원','LIGHT PUZZLE','별빛과 빗물을 이어 열두 정원을 깨워 보세요.']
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
  ['railway','구름 급행 운행 마치기'],['starbound','별무리 원정 완주하기']
];
export function Journal({collected,open}){
  return <div className="sky-journal">
    <p className="chart-kicker">OBSERVATORY　/　{collected.length} OF {badges.length}</p>
    <h2>별자리 수첩</h2>
    <svg viewBox="0 0 320 101" className="constellation" aria-hidden="true">
      <path d="M19 54 61 21 99 70 143 31 184 72 222 28 262 65 300 26" fill="none" stroke="#b9d6fd" strokeDasharray="4 4"/>
      {[[19,54],[61,21],[99,70],[143,31],[184,72],[222,28],[262,65],[300,26]].map(([x,y],i)=>
        <g key={i} transform={'translate('+x+' '+y+')'}><circle r="14" fill="#17274a"/>
          <path d="M0-11Q1-1 11 0 1 1 0 11-1 1-11 0-1-1 0-11Z" stroke="#f6dd97" fill={collected.includes(badges[i][0])?'#ffd068':'none'}/>
        </g>)}
    </svg>
    <p>{collected.length===badges.length?'여덟 별이 모여 새벽의 별자리가 완성됐어요.':'섬마다 숨은 별을 모아 밤하늘의 별자리를 완성하세요.'}</p>
    {badges.map(([id,label])=><button key={id} onClick={()=>open(id)}><Icon id={id}/><span>{label}</span><strong>{collected.includes(id)?'★ 완료':'이동 →'}</strong></button>)}
  </div>;
}
