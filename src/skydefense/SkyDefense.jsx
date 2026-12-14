import React,{useEffect,useRef,useState} from 'react'
import {advance,BUILD,checkpoint,command,FOES,freshMission,MISSIONS,restore,SAVE_KEY,sellPrice,SOUND_KEY,STEP,towerStats,unlocked,upgradePrice} from './campaign.mjs'
import Board from './Board.jsx'
import {TowerArt} from './BastionArt.jsx'
import {createAudio} from './audio.mjs'
import './sky.css'

const storageRead=key=>{try{return localStorage.getItem(key)}catch{return null}}
const storageWrite=(key,value)=>{try{localStorage.setItem(key,value);return true}catch{return false}}
const kinds=Object.keys(BUILD), gates=['split','north','south']
const two=n=>String(n).padStart(2,'0')
const iconPath={
  bolt:'M3 7q9-8 18 0M3 7h18M12 2v19m-3-4 3 4 3-4',
  frost:'M12 2v20M3.35 7l17.3 10M3.35 17l17.3-10m-11-3.5L12 6l2.65-2.5m-5.3 17L12 18l2.65 2.5',
  prism:'M3 17 14 6l5 5L8 22zM14 6l3-3 5 5-3 3m-13 1 4 4',
  arc:'m2 13 9-3 1-8 3 6 7 2-8 4-2 8-3-6z',
  strike:'m12 2-8 12h7l-1 8 10-13h-7z',
  shield:'M12 2 4 5v6q0 7 8 11 8-4 8-11V5z',
  stone:'M12 2l8 10-8 10-8-10zM4 12h16M12 2v20',
  sound:'M4 9h4l4-4v14l-4-4H4zm12-2q6 5 0 10',
  mute:'M4 9h4l4-4v14l-4-4H4zm12 0 5 6m0-6-5 6',
  map:'m2 5 6-3 8 3 6-3v17l-6 3-8-3-6 3zm6-3v17m8-14v17',
  target:'M12 2v5m0 10v5M2 12h5m10 0h5M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8',
  pause:'M8 5v14m8-14v14',
  play:'M8 4v16l12-8z',
  close:'m5 5 14 14M19 5 5 19',
  flag:'M5 22V3l5-1 4 3 6-1v10l-6 1-4-3-5 1',
  repair:'M12 3v18m-9-9h18'
}
function Icon({name,size=18}){
 return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round"><path d={iconPath[name]}/></svg>
}
function MissionTrack({state:s}){
 return <ol className="sd-track" aria-label="캠페인 요새">{MISSIONS.map((m,i)=>{
   const result=s.records[i]
   return <li key={m.id} aria-current={!result&&i===s.mission?'step':undefined} data-status={result?'complete':i===s.mission?'current':'locked'}>
    <span className="sd-track-index" aria-hidden="true">{result?'✓':two(i+1)}</span><div><b>{m.name}</b><small>{result?'인장 '+result.stars+' / 3':m.label}</small></div>
   </li>
 })}</ol>
}
function OfficialPanel({state:s,screen,paused,saved,onBegin,onReady,onResume,onRetry,onNext,onEnd,onReset,onReview}){
 const m=MISSIONS[s.mission], r=s.records[s.mission]
 if(screen==='welcome')return <section className="sd-card sd-story" aria-labelledby="sd-story">
  <small className="sd-eyebrow">THE LAST WATCH / 원정 작전 제04호</small>
  <h2 id="sd-story">하늘의 끝에서<br/>불빛을 지켜라</h2>
  <p>불빛이 하나씩 꺼지고 있습니다. 세 요새에 포탑을 세워 최후의 선단을 저지하세요.</p>
  <div className="sd-cover-actions">{saved?<button className="sd-primary" onClick={onReview}>{s.phase==='won'?'방어 기록 보기':'이어서 지휘하기'} <span aria-hidden="true">↗</span></button>:<><button className="sd-primary" onClick={onReady}>포탑 배치하기 <span aria-hidden="true">↗</span></button><button className="sd-quiet" onClick={onBegin}>공세 1 시작</button></>}</div>
  {saved&&<p className="sd-check-note"><Icon name="flag" size={13}/> 체크포인트 · {m.name} {s.phase==='ready'?`공세 ${s.wave+1}`:''}</p>}
 </section>
 if(paused)return <section className="sd-card sd-story" aria-labelledby="sd-paused">
  <small className="sd-eyebrow">COMMAND SUSPENDED</small><h2 id="sd-paused">일시정지</h2><p>지도를 나가면 이 공세의 배치를 복원합니다.</p>
  <div className="sd-cover-actions"><button className="sd-primary" onClick={onResume}>방어 재개</button><button className="sd-quiet" onClick={onEnd}>구름섬 지도로</button></div>
 </section>
 if(s.phase==='lost')return <section className="sd-card sd-story" aria-labelledby="sd-defeat">
  <small className="sd-eyebrow">DEFENSE LINE BREACHED</small><h2 id="sd-defeat">방어선이<br/>무너졌습니다</h2><p>공세 {s.wave+1} 시작 전으로 돌아갑니다. 포탑을 옮기거나, 사거리가 겹치는 자리를 골라 보세요.</p>
  <div className="sd-cover-actions"><button className="sd-primary" onClick={onRetry}>공세 다시 준비</button><button className="sd-quiet" onClick={onEnd}>구름섬 지도로</button></div>
 </section>
 if(s.phase==='cleared'||s.phase==='won')return <section className="sd-card sd-story sd-story--done" aria-labelledby="sd-clear">
  <small className="sd-eyebrow">{s.phase==='won'?'SKY BASTION / 작전 완료':'SECTOR SECURED / 방어 완료'}</small>
  <h2 id="sd-clear">{s.phase==='won'?'세 요새에 불빛이 돌아왔습니다':m.name+' 방어 성공'}</h2>
  <p className="sd-stars" aria-label={`인장 ${r?.stars} / 3`}>{'✦'.repeat(r?.stars??0)}<span>{'✧'.repeat(3-(r?.stars??0))}</span></p>
  <p>{s.phase==='won'?`누적 ${s.score}대 격추 · 요새 인장 ${s.records.reduce((n,r)=>n+r.stars,0)} / 9`:m.gain}</p>
  <div className="sd-cover-actions">{s.phase==='won'?<><button className="sd-primary" onClick={onEnd}>구름섬 지도로</button><button className="sd-quiet" onClick={onReset}>새 작전</button></>:<button className="sd-primary" onClick={onNext}>{MISSIONS[s.mission+1].name}로 이동 <span aria-hidden="true">↗</span></button>}</div>
 </section>
 return null
}
function Briefing({mission:s}){
 const m=MISSIONS[s.mission], w=m.waves[s.wave]
 return <section className="sd-command-note">
  <header><span className="sd-eyebrow">작전 브리핑</span><span className="sd-wave-index">{two(s.wave+1)} / {two(m.waves.length)}</span></header>
  <h2>{w.name}</h2><p>{w.note}</p>
  <div className="sd-foes" aria-label="예상 적 편대">{w.expected.map(kind=><span key={kind} style={{'--foe':FOES[kind].ink}}>{FOES[kind].name}</span>)}</div>
 </section>
}
export default function SkyDefense({onExit,onComplete,onBack,onAchievement}){
 const [saved,setSaved]=useState(()=>restore(storageRead(SAVE_KEY))), [s,set]=useState(()=>saved??freshMission())
 const [screen,setScreen]=useState('welcome'), [kind,setKind]=useState('bolt'), [select,setSelect]=useState(null)
 const [paused,setPaused]=useState(false), [speed,setSpeed]=useState(1), [tip,setTip]=useState('')
 const [sound,setSound]=useState(()=>storageRead(SOUND_KEY)!=='off')
 const base=useRef(null), audio=useRef(null), game=useRef(null), beginButton=useRef(null), was=useRef(null), didWin=useRef(false), last=useRef({boss:null,life:s.life})
 if(!audio.current)audio.current=createAudio()
 const m=MISSIONS[s.mission],status=screen==='welcome'?'welcome':paused?'paused':s.phase
 const blocked=screen==='welcome'||paused||!['ready','battle'].includes(s.phase)
 const active=select===null?null:s.towers[select]
 const enabledStrike=s.phase==='battle'&&!paused&&!!s.charges&&!!s.enemies.length
 const progress=Math.round(s.spawn/m.waves[s.wave].fleet.length*100)
 const soundStart=()=>{if(sound)audio.current.begin()}
 function save(next){
   if(!storageWrite(SAVE_KEY,JSON.stringify(checkpoint(next))))setTip('이 기기에서는 체크포인트를 저장할 수 없어요.')
 }
 function exit(){(onExit??onBack)?.()}
 function begin(){
   soundStart()
   if(s.phase!=='ready'||paused)return
   base.current=checkpoint(s);save(s);set(command(s,{type:'start'}));setScreen('play');setTip('')
   audio.current.cue('start')
 }
 function retry(){
   const next=restore(base.current)??freshMission(s.mission,s.records,s.score-s.fortKills)
   set(next);setSelect(null);setTip('공세 시작 전 배치를 복원했습니다.');setPaused(false);audio.current.cue('select')
 }
 function ready(){soundStart();setScreen('play');setTip(m.brief);audio.current.cue('select')}
 function next(){
   soundStart();set(command(s,{type:'next'}));setKind('bolt');setSelect(null);setTip(MISSIONS[s.mission+1].brief);last.current={life:MISSIONS[s.mission+1].life};
   audio.current.cue('start')
 }
 function reset(){
   const initial=freshMission()
   set(initial);setSaved(null);setScreen('welcome');setKind('bolt');setSelect(null);setPaused(false);setTip('');setSpeed(1)
   base.current=null;didWin.current=false
   try{localStorage.removeItem(SAVE_KEY)}catch{}
 }
 function change(action,cue,message){
   if(blocked)return
   const next=command(s,action)
   if(next===s)return
   set(next);if(cue){soundStart();audio.current.cue(cue)}
   if(message)setTip(message)
 }
 function padClick(i){
   if(blocked)return
   setSelect(i)
   if(s.towers[i]){soundStart();audio.current.cue('select');setTip(`${i+1}번 포탑 선택`);return}
   if(s.coins<BUILD[kind].cost){setTip(`${BUILD[kind].name} 건설에 구름석이 ${BUILD[kind].cost-s.coins}개 부족합니다.`);return}
   change({type:'build',kind,pad:i},'build',`${i+1}번 발판에 ${BUILD[kind].name} 배치`)
 }
 function pick(k){
   if(blocked||!unlocked(s.mission,k))return
   soundStart();audio.current.cue('select');setKind(k);setSelect(null);setTip(BUILD[k].help)
 }
 function setGate(g){
   change({type:'gate',gate:g},'gate',g==='split'?'다음 적 편대는 원래 항로로 들어옵니다.':`다음 적부터 ${m.lanes[g==='north'?0:1]}로 유도합니다.`)
 }
 function toggleSound(){
   const next=!sound
   setSound(next);audio.current.set(next);storageWrite(SOUND_KEY,next?'on':'off')
   if(next)audio.current.cue('select')
 }
 function key(e){
   if(e.altKey||e.ctrlKey||e.metaKey||e.repeat)return
   if(['Digit1','Digit2','Digit3','Digit4'].includes(e.code)){e.preventDefault();pick(kinds[Number(e.code.at(-1))-1])}
   if((e.code==='KeyP'||e.code==='Escape')&&s.phase==='battle'){e.preventDefault();setPaused(p=>!p)}
   if(e.code==='KeyQ'&&enabledStrike){e.preventDefault();change({type:'strike'},'strike','정찰대가 비상 낙뢰를 유도했습니다.')}
   if(e.code==='KeyG'&&s.mission){e.preventDefault();setGate(gates[(gates.indexOf(s.gate)+1)%gates.length])}
 }
 useEffect(()=>()=>audio.current.close(),[])
 useEffect(()=>{
   if(s.phase!=='battle'||paused)return
   const timer=setInterval(()=>set(current=>advance(current)),STEP/speed)
   return ()=>clearInterval(timer)
 },[s.phase,paused,speed])
 useEffect(()=>{
   if(screen==='play'&&['ready','cleared','won'].includes(s.phase))save(s)
   if(screen==='play'&&s.phase==='won'&&!didWin.current){
     didWin.current=true
     onComplete?.()
     if(!onComplete)onAchievement?.('skydefense')
   }
 },[s,screen,onComplete,onAchievement])
 useEffect(()=>{
   if(screen!=='play')return
   if(status==='ready'&&was.current!=='ready'&&was.current!=='welcome')beginButton.current?.focus({preventScroll:true})
   else if(status==='battle'&&!game.current?.contains(document.activeElement))game.current?.focus({preventScroll:true})
   else if(['cleared','won','lost','paused'].includes(status)&&was.current!==status)game.current?.querySelector('.sd-story .sd-primary')?.focus({preventScroll:true})
   was.current=status
 },[status,screen])
 useEffect(()=>{
   if(screen!=='play'||paused)return
   const flag=s.enemies.find(e=>e.wind>0)
   if(flag&&last.current.boss!==flag.id)audio.current.cue('charge')
   if(s.life<last.current.life)audio.current.cue('leak')
   if(s.phase==='cleared'||s.phase==='won'){if(last.current.phase!==s.phase)audio.current.cue('win')}
   if(s.phase==='lost'&&last.current.phase!=='lost')audio.current.cue('lose')
   if(s.phase==='battle'){
     const shot=s.fx.find(f=>BUILD[f.type]&&f.ttl===(f.type==='prism'?9:5))
     if(shot)audio.current.cue(shot.type)
     if(s.elapsed%36===2)audio.current.air(s.mission,Math.floor(s.elapsed/36))
   }
   last.current={boss:flag?.id,life:s.life,phase:s.phase}
 },[s,paused,screen])
 return <section className={`sd-game sd-game--${m.id}`} data-phase={status} style={{'--sd-step':STEP/speed+'ms'}} aria-label="구름 방벽" ref={game} onKeyDown={key} tabIndex={-1}>
   <header className="sd-head"><div><div className="sd-eyebrow">ERSIONE STUDIO <i/> SKY BASTION CAMPAIGN</div><h1>구름 방벽</h1></div><div className="sd-actions">
    <button type="button" className="sd-quiet sd-sound" onClick={toggleSound} aria-label={sound?'소리 끄기':'소리 켜기'}><Icon name={sound?'sound':'mute'}/></button>
    <button type="button" className="sd-quiet" onClick={exit}><Icon name="map"/> <span>구름섬 지도</span></button>
   </div></header>
   <MissionTrack state={s}/>
   {screen==='welcome'?<div className="sd-setpiece">
     <Board state={s} select={null} kind={kind} padsEnabled={false}/>
     <OfficialPanel {...{state:s,screen,saved}} onBegin={begin} onReady={ready} onReview={ready}/>
   </div>:<>
   <div className="sd-deck">
     <div className="sd-field">
       <div className="sd-vitals" aria-label="전황">
         <div><Icon name="shield"/><small>요새 내구도</small><strong>{s.life}<i> / {m.life}</i></strong></div>
         <div><Icon name="stone"/><small>구름석</small><strong>{s.coins}</strong></div>
         <div><Icon name="target"/><small>누적 격추</small><strong>{s.score}</strong></div>
         <div><Icon name="flag"/><small>공세 진행</small><strong>{s.wave+1}<i> / {m.waves.length}</i></strong></div>
       </div>
       <div className="sd-setpiece">
         <Board state={s} select={select} kind={kind} padsEnabled={!blocked} padClick={padClick}/>
         <OfficialPanel {...{state:s,screen,paused,saved}} onResume={()=>setPaused(false)} onRetry={retry} onNext={next} onEnd={exit} onReset={reset}/>
       </div>
       {!blocked&&<div className="sd-toolbar">
         {s.phase==='ready'?<button type="button" className="sd-primary" ref={beginButton} onClick={begin}><Icon name="play"/>{`공세 ${s.wave+1} 시작`}</button>:<button type="button" onClick={()=>setPaused(true)}><Icon name="pause"/>일시정지</button>}
         <button type="button" onClick={()=>setSpeed(v=>v%3+1)} aria-label={`전투 속도 ${speed}배`}>속도 ×{speed}</button>
         <button type="button" className="sd-strike" onClick={()=>change({type:'strike'},'strike','정찰대가 비상 낙뢰를 유도했습니다.')} disabled={!enabledStrike}><Icon name="strike"/> 비상 낙뢰 <strong>{s.charges}</strong></button>
         {s.phase==='ready'&&s.life<m.life&&<button type="button" onClick={()=>change({type:'repair'},'build','요새 내구도를 2 회복했습니다.')} disabled={s.coins<36}><Icon name="repair"/>보수 36</button>}
         {s.phase==='battle'&&<progress className="sd-wave-progress" aria-label="편대 진입률" value={progress} max={100}/>}
       </div>}
       {!blocked&&s.mission>0&&<div className="sd-gates" role="group" aria-label="항로 유도">
         <span>수문 조작 <kbd>G</kbd><small>{s.gateUsed?'이 공세에 이미 사용':'다음 출격부터 적용'}</small></span>
         {gates.map((g,i)=><button type="button" key={g} onClick={()=>setGate(g)} aria-pressed={s.gate===g} disabled={s.gateUsed}>{['양쪽 개방',...m.lanes][i]}</button>)}
       </div>}
     </div>
     <aside className="sd-rail" aria-label="포탑 조작">
       <Briefing mission={s}/>
       <div className="sd-shop" role="group" aria-label="포탑 선택">
       {kinds.map((k,i)=>{
         const t=BUILD[k],lock=!unlocked(s.mission,k)
         return <button key={k} type="button" className="sd-choice" style={{'--tower':t.ink}} onClick={()=>pick(k)} aria-pressed={k===kind} disabled={blocked||lock} aria-label={t.name+(lock?' · 빙류 수문에서 해금':'')} title={t.help}>
           <span className="sd-choice-icon"><svg aria-hidden="true" viewBox="-31 -60 62 86"><TowerArt kind={k}/></svg></span><span><b>{t.name}</b><small>{lock?'빙류 수문에서 해금':t.role}</small></span><span className="sd-cost">{lock?'잠김':t.cost}</span><kbd>{i+1}</kbd>
         </button>
       })}
       </div>
       <div className="sd-inspect" aria-label="선택한 포탑">
        {active?<><header><h3>{select+1}번 · {BUILD[active.kind].name}</h3><small>Lv.{active.level}</small></header>
          <p>피해 {towerStats(active).damage} · 사거리 {towerStats(active).range}{active.jam>0?' · 기함 교란 중':''}</p>
          {!blocked&&<div className="sd-upgrades">
           {active.level===1?<button type="button" disabled={s.coins<upgradePrice(active)} onClick={()=>change({type:'upgrade',pad:select},'build','포탑을 2단계로 강화했습니다.')}>강화 {upgradePrice(active)}</button>:active.level===2?<><button type="button" title="피해량 증가" disabled={s.coins<upgradePrice(active)} onClick={()=>change({type:'upgrade',pad:select,branch:'power'},'build','화력 특화를 적용했습니다.')}>화력 특화 {upgradePrice(active)}</button><button type="button" title="사거리와 범위 증가" disabled={s.coins<upgradePrice(active)} onClick={()=>change({type:'upgrade',pad:select,branch:'reach'},'build','범위 특화를 적용했습니다.')}>범위 특화 {upgradePrice(active)}</button></>:<small>{active.branch==='power'?'화력 특화':'범위 특화'} · 최대 단계</small>}
           {s.phase==='ready'&&<button type="button" className="sd-quiet" onClick={()=>change({type:'sell',pad:select},'select','포탑을 철거했습니다.')}>철거 +{sellPrice(active)}</button>}
          </div>}
        </>:<><h3>포탑 설치</h3><p>포탑을 고른 다음 작전도의 <b>＋</b> 발판을 누르세요.</p></>}
       </div>
     </aside>
   </div>
   <footer className="sd-foot"><span role="status">{tip}</span><small><kbd>1–4</kbd> 포탑 선택 <kbd>Q</kbd> 낙뢰 <kbd>P</kbd> 일시정지</small></footer>
   </>}
 </section>
}
