import React,{useEffect,useRef,useState} from 'react';
import {Button} from '@ersione/design-system/react';
import {createRoom} from './room';
import {rooms} from './house-world';
import {projects} from './projects';

export default function House({night,selected,setSelected,onExit}) {
  const host=useRef(null),room=useRef(null),exitTag=useRef(null);
  const [ready,setReady]=useState(false);
  const [hover,setHover]=useState(null),[failed,setFailed]=useState(false);
  const [view,setView]=useState('all');
  const [player,setPlayer]=useState({room:'living',x:.5,z:1.7,nearby:null});
  useEffect(()=>{room.current=createRoom(host.current,projects,id=>id==='exit'?onExit():setSelected(id),setHover,()=>setFailed(true),setPlayer,exitTag.current);setReady(true);return()=>room.current.dispose();},[]);
  useEffect(()=>{room.current?.setPaused(Boolean(selected));},[selected]);
  useEffect(()=>{room.current?.setNight(night);},[night]);
  const currentRoom=rooms.find(r=>r.id===player.room);
  const atDoor=player.nearby==='exit';
  const nearbyName=projects.find(p=>p.id===player.nearby)?.name || (player.nearby==='game'?'미니게임':'');
  function changeRoom(id){setView(id);if(id==='all')room.current.reset();else room.current.setRoom(id);}
  function padDown(e,x,z){e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);room.current.setDirection(x,z);}
  function padUp(){room.current?.setDirection(0,0);}
  return <>
    <div className="studio-return"><button onClick={onExit}>← 구름섬 지도</button><h1>하늘 작업실</h1></div>
    <section className="scene-section" aria-label="나의 3D 작업실">
      <div className="house-toolbar"><div><span className="eyebrow">THE HOUSE / 01</span><span className="house-description">조금씩 채워가는 나만의 공간</span></div><nav className="room-nav" aria-label="집 안 이동"><Button variant="secondary" size="sm" aria-pressed={view==='all'} onClick={()=>changeRoom('all')}>집 전체</Button>{rooms.map(r=><Button variant="secondary" size="sm" key={r.id} aria-label={r.name+(r.id==='living'?'로':'으로')+' 이동'} aria-pressed={view===r.id} onClick={()=>changeRoom(r.id)}>{r.name}</Button>)}</nav></div>
      <div ref={host} className="room">
        <button ref={exitTag} className="front-door" onClick={onExit} aria-label="현관으로 나가기">현관 · 나가기 ↗</button>
        {!ready&&<img className="initial-house-preview" src="/room-preview.png" width="1080" height="680" alt="거실, 작업방, 주방, 휴식방으로 이어지는 Ersione의 작은 집"/>}</div>
      <><div className="player-hud"><span className="live-dot"/><output aria-label="캐릭터 위치" data-player-x={player.x} data-player-z={player.z}>{currentRoom?.name}</output><span>· 주황색 코트를 찾아보세요</span></div><div className="movement-pad" aria-label="캐릭터 이동"><button className="pad-up" aria-label="캐릭터 앞으로 이동" onPointerDown={e=>padDown(e,0,-1)} onPointerUp={padUp} onPointerCancel={padUp} onLostPointerCapture={padUp} onBlur={padUp}>↑</button><button className="pad-left" aria-label="캐릭터 왼쪽으로 이동" onPointerDown={e=>padDown(e,-1,0)} onPointerUp={padUp} onPointerCancel={padUp} onLostPointerCapture={padUp} onBlur={padUp}>←</button><button className="pad-down" aria-label="캐릭터 뒤로 이동" onPointerDown={e=>padDown(e,0,1)} onPointerUp={padUp} onPointerCancel={padUp} onLostPointerCapture={padUp} onBlur={padUp}>↓</button><button className="pad-right" aria-label="캐릭터 오른쪽으로 이동" onPointerDown={e=>padDown(e,1,0)} onPointerUp={padUp} onPointerCancel={padUp} onLostPointerCapture={padUp} onBlur={padUp}>→</button></div><Button variant="secondary" size="sm" className="reset" onClick={()=>changeRoom('all')} aria-label="처음 시점으로 돌아가기">↺</Button></>
      <div className="house-controls"><span><kbd>WASD</kbd> / <kbd>↑↓←→</kbd> 이동 <span className="desktop-hint">{failed?'· 가벼운 모드':'· 드래그 회전 · 스크롤 확대'}</span></span>{player.nearby?<button className="interact" onClick={()=>room.current.interact()}><kbd>E</kbd> {atDoor?'현관으로 나가기':nearbyName+' 열기'} ↗</button>:<span className="nearby-hint">현관을 누르거나 가까이 가서 E로 나가세요</span>}</div>
      {hover&&<div className="room-hint">{hover==='exit'?'현관 · 구름섬 지도로':(projects.find(p=>p.id===hover)?.name || '미니게임')+' · 눌러서 열기'}</div>}
    </section>
  </>;
}
