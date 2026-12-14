import React,{useEffect,useRef,useState} from 'react';
import {Button} from '@ersione/design-system/react';
import {advanceTake,buildScore,completeMovement,createTake,ENCORES,getPhase,initialProgress,KEYS,SAVE_KEY,startCheckpoint,strike,takeResult,validateProgress} from './score.mjs';
import {BandAudio} from './audio.mjs';
import StageArt,{PadDrum} from './StageArt.jsx';
import './thunderband.css';

const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const read=()=>{try{return validateProgress(JSON.parse(localStorage.getItem(SAVE_KEY)));}catch{return initialProgress();}};
const dataOf=(session,t)=>({
 t,phase:getPhase(session.score,t),status:session.status,accuracy:takeResult(session.take).accuracy,
 point:session.take.points, combo:session.take.combo,best:session.take.best,feedback:session.take.feedback,
 strikes:session.take.results,
});
const feedbackCopy={perfect:'정확',good:'좋음',edge:'아슬아슬',miss:'놓침',stray:'잘못 친 박'};
const sceneOf=chapter=>ENCORES[chapter]?.id||'owl';
const stars=n=>n>=96?'✦✦✦':n>=85?'✦✦◇':'✦◇◇';

function Tempo({score,t=0}){
 const selected=Math.floor(t/score.beat+1e-5)%score.room.meter;
 return <div className="tb-tempo" aria-label={`분당 ${score.room.bpm}박자, 한 마디 ${score.room.meter}박`}>
  <span>{score.room.bpm} BPM</span><span className="tb-tempo-beads" aria-hidden="true">{Array.from({length:score.room.meter},(_,i)=><i className={selected===i?'on':''} key={i}/>)}</span><span>{score.room.meter}/4</span>
 </div>;
}

function RhythmTrack({view,score,hit}){
 const lead=score.beat*2.65;
 const visible=(arr,skip)=>arr.filter(note=>note.at>=view.t-score.beat*.44&&note.at<=view.t+lead&&!skip?.(note));
 const notes=visible(score.notes,n=>!!view.strikes[n.id]);
 const cues=visible(score.cues);
 const y=at=>`${84-(at-view.t)/lead*84}%`;
 const nearest=Math.floor(view.t/score.beat);
 const beats=Array.from({length:5},(_,i)=>nearest+i-1).filter(i=>i>=0&&i*score.beat>=view.t-score.beat*.45);
 const count=Math.max(1,score.countIn-nearest);
 const copy={count:'준비',call:score.room.id==='mirror'?'마라의 신호':'부르는 마디',answer:'내가 칠 차례',outro:'마지막 울림'};
 const hint={count:`${count}박 뒤 연주 시작`,call:score.room.id==='mirror'?'듣고 반대쪽 북을 준비하세요':'지금은 듣는 마디',answer:'기준선에 닿을 때 치세요',outro:'악보를 마쳤어요'};
 const flash=view.feedback&&view.t-view.feedback.at<.48?view.feedback:null;
 return <div className="tb-instrument">
  <div className="tb-track-caption" data-kind={view.phase.kind}><strong>{copy[view.phase.kind]}</strong><span>{hint[view.phase.kind]}</span></div>
  <div className="tb-track" data-phase={view.phase.kind} aria-hidden="true">
   <div className="tb-lane tb-lane-left"/><div className="tb-lane tb-lane-right"/>
   {beats.map(mark=><i key={mark} className={'tb-beatline'+(mark%score.room.meter===0?' tb-downbeat':'')} style={{top:y(mark*score.beat)}}/>)}
   <i className="tb-target-line"/>
   <span className="tb-target left">◆</span><span className="tb-target right">◉</span>
   {[...cues.map(n=>[n,true]),...notes.map(n=>[n,false])].map(([note,cue])=><React.Fragment key={(cue?'cue-':'note-')+note.id}>
    {note.pair&&note.lane===0&&<i className={'tb-pair'+(cue?' tb-pair-cue':'')} style={{top:y(note.at)}}/>}
    <i className={`tb-note ${note.lane===0?'left':'right'}${cue?' cue':''}`} style={{top:y(note.at)}}><b>{KEYS[note.lane].symbol}</b></i>
   </React.Fragment>)}
   {flash&&<div className={`tb-hit-feedback ${flash.result} ${flash.lane===0?'left':'right'}`} key={flash.stamp}>{feedbackCopy[flash.result]}</div>}
   {view.phase.kind==='count'&&<div className="tb-count">{count}</div>}
  </div>
  <div className="tb-pads">
   {KEYS.map((item,lane)=><button key={lane} type="button" className={`tb-pad ${lane===0?'left':'right'}`}
    aria-label={`${item.label} 치기 (${item.key} 또는 ${item.arrow})`} aria-keyshortcuts={lane===0?'F ArrowLeft':'J ArrowRight'}
    data-strike={flash?.lane===lane&&flash.result!=='miss'?flash.result:undefined}
    disabled={view.status!=='playing'}
    onPointerDown={e=>{if(e.button===0)hit(lane);}}
    onClick={e=>{if(e.detail===0)hit(lane);}}>
     <PadDrum lane={lane}/><b aria-hidden="true">{item.symbol}</b><span>{item.label}</span><kbd>{item.key}</kbd>
    </button>)}
  </div>
 </div>;
}

export default function ThunderBand({onBack,onAchievement,onExit,onComplete}){
 const root=useRef(null), focusPoint=useRef(null);
 const [progress,setProgress]=useState(read),progressRef=useRef(progress);
 const [selected,setSelected]=useState(()=>progress.checkpoint?.chapter??progress.unlocked);
 const [screen,setScreen]=useState('lobby'),[view,setView]=useState(null),[report,setReport]=useState(null),[showHelp,setShowHelp]=useState(false);
 const session=useRef(null),band=useRef(null),callbacks=useRef(null);
 callbacks.current={complete:onAchievement||onComplete,back:onBack||onExit};
 if(!band.current)band.current=new BandAudio(progress.muted);
 function save(next){
  progressRef.current=next;setProgress(next);
  try{localStorage.setItem(SAVE_KEY,JSON.stringify(next));}catch{}
 }
 function start(chapter,movement=0,first=null){
  const score=buildScore(chapter,movement);
  const next={score,take:createTake(score),first,status:'playing',pauseAt:0};
  if(chapter!=='practice')save(startCheckpoint(progressRef.current,chapter,movement,first));
  band.current.unlock();
  band.current.begin(score);
  session.current=next;setView(dataOf(next,0));setScreen('battle');
  root.current?.closest('dialog')?.scrollTo({top:0});
  requestAnimationFrame(()=>root.current?.focus({preventScroll:true}));
 }
 function pause(){
  const s=session.current;
  if(!s||s.status!=='playing')return;
  s.pauseAt=band.current.pause();s.status='paused';
  setView(dataOf(s,s.pauseAt));requestAnimationFrame(()=>focusPoint.current?.focus({preventScroll:true}));
 }
 function resume(){
  const s=session.current;
  if(!s||s.status!=='paused')return;
  band.current.unlock();band.current.begin(s.score,s.pauseAt);s.status='playing';
  setView(dataOf(s,s.pauseAt));requestAnimationFrame(()=>root.current?.focus({preventScroll:true}));
 }
 function hit(lane){
  const s=session.current;
  if(!s||s.status!=='playing')return;
  const t=band.current.time(), result=strike(s.take,lane,t,progressRef.current.offset);
  band.current.tap(lane,result);
  if(result)setView(dataOf(s,t));
 }
 function exitToLobby(){
  band.current.pause();session.current=null;setView(null);setScreen('lobby');
  root.current?.closest('dialog')?.scrollTo({top:0});
  requestAnimationFrame(()=>focusPoint.current?.focus({preventScroll:true}));
 }
 function finish(s){
  const result=takeResult(s.take);
  const {chapter,movement}=s.score;
  const current=progressRef.current,next=completeMovement(current,chapter,movement,s.first,result);
  if(next!==current)save(next);
  if(!current.crowned&&next.crowned)callbacks.current.complete?.({id:'thunderband',accuracy:next.records.map(r=>r.accuracy),score:next.records.reduce((total,r)=>total+r.first.points+r.second.points,0)});
  const suggestedOffset=clamp(Math.round((current.offset+result.timing)/5)*5,-160,160);
  setReport({score:s.score,first:s.first,result,suggestedOffset,grandFinale:!current.crowned&&next.crowned});setScreen('report');
  requestAnimationFrame(()=>focusPoint.current?.focus({preventScroll:true}));
 }
 function toggleSound(){
  const p=progressRef.current;
  band.current.setMuted(!p.muted);save({...p,muted:!p.muted});
 }
 function timing(offset){save({...progressRef.current,offset:clamp(offset,-160,160)});}
 useEffect(()=>{
  const audio=band.current;
  function key(e){
   const s=session.current;
   if(!s||e.ctrlKey||e.metaKey||e.altKey||e.isComposing)return;
   if(e.key==='Escape'&&(s.status==='playing'||s.status==='paused')){
    e.preventDefault();e.stopPropagation();if(!e.repeat){if(s.status==='playing')pause();else resume();}return;
   }
   if(s.status!=='playing'||e.repeat||e.target?.matches?.('input,select,textarea'))return;
   const lane=e.code==='KeyF'||['f','arrowleft'].includes(e.key.toLowerCase())?0:e.code==='KeyJ'||['j','arrowright'].includes(e.key.toLowerCase())?1:-1;
   if(lane!==-1){e.preventDefault();hit(lane);}
  }
  const hidden=()=>{if(document.hidden)pause();};
  window.addEventListener('keydown',key);
  document.addEventListener('visibilitychange',hidden);
  return ()=>{window.removeEventListener('keydown',key);document.removeEventListener('visibilitychange',hidden);audio.close();};
 },[]);
 useEffect(()=>{
  if(screen!=='battle')return;
  let raf,last=0;
  const draw=now=>{
   const s=session.current;
   if(s?.status==='playing'){
    const t=band.current.schedule();
    const flashes=s.take.serial;
    const offset=progressRef.current.offset/1000;
    advanceTake(s.take,t-offset);
    if(s.take.state==='finished'){
     s.status='finished';band.current.pause();finish(s);return;
    }
    if(now-last>1000/34||flashes!==s.take.serial){last=now;setView(dataOf(s,t));}
   }
   raf=requestAnimationFrame(draw);
  };
  raf=requestAnimationFrame(draw);
  return ()=>cancelAnimationFrame(raf);
 },[screen]);
 const chapter=ENCORES[selected],cp=progress.checkpoint;
 const s=session.current,playing=screen==='battle'&&s&&view,m=s?.score;
 const activeRoom=playing?m.room:chapter;
 const changeChapter=i=>{if(i<=progressRef.current.unlocked)setSelected(i);};
 const nextFromReport=()=>{
  const r=report;
  if(r.score.chapter==='practice'){exitToLobby();return;}
  if(!r.result.passed){start(r.score.chapter,r.score.movement,r.first);return;}
  if(r.score.movement===0){start(r.score.chapter,1,r.result);return;}
  if(r.score.chapter<ENCORES.length-1){setSelected(r.score.chapter+1);start(r.score.chapter+1);return;}
  exitToLobby();
 };
 const headline=report?(report.score.chapter==='practice'?'박자 연습 완료':report.grandFinale?'천둥이 음악이 되었다':!report.result.passed?'다시 맞춰 볼까요?':report.score.movement===0?'첫 악장을 마쳤어요':'대결에서 이겼어요'):'';
 return <section tabIndex={-1} data-brand="blue" data-dark="true" className={`tb-root eds-theme tb-scene-${sceneOf(playing?m.chapter:selected)}`} aria-label="천둥의 악단" ref={root}>
  <header className="tb-header">
   <div className="tb-heading"><span className="tb-mark" aria-hidden="true">Ⅱ</span><div><p>구름섬 · 공중 연주회</p><h1>천둥의 악단</h1></div></div>
   <div className="tb-header-tools">
    <Button type="button" variant="secondary" size="sm" aria-pressed={progress.muted} onClick={toggleSound}>{progress.muted?'소리 꺼짐':'소리 켜짐'}</Button>
    {playing&&view.status==='playing'&&<Button type="button" variant="secondary" size="sm" onClick={pause}>일시정지</Button>}
    {(onBack||onExit)&&<Button type="button" variant="secondary" size="sm" onClick={()=>{band.current.pause();callbacks.current.back?.();}}>게임 나가기</Button>}
   </div>
  </header>
  {screen==='lobby'&&<>
   <section className="tb-cover">
    <div className="tb-cover-art"><StageArt scene={chapter.id}/><span className="tb-art-caption">연주회 포스터 / 0{selected+1}</span></div>
    <div className="tb-cover-copy">
     <span className="tb-eyebrow">지휘자의 초대 · 0{selected+1} / 03</span>
     <h2>{chapter.name}</h2>
     <p className="tb-boss-name">{chapter.boss} <span>{chapter.epithet}</span></p>
     <p className="tb-blurb">{chapter.subtitle}</p>
     <div className="tb-rule"><strong>{chapter.rule}</strong><span>{chapter.brief}</span></div>
     <div className="tb-action-row">
      {cp&&cp.chapter===selected?<Button type="button" ref={focusPoint} onClick={()=>start(cp.chapter,cp.movement,cp.first)}>{cp.movement+1}악장부터 이어하기</Button>:
       <Button type="button" ref={focusPoint} onClick={()=>start(selected)}>{progress.records[selected]?'다시 연주':'대결 시작'}</Button>}
      <Button type="button" variant="secondary" onClick={()=>start('practice')}>박자 연습</Button>
     </div>
     <p className="tb-fineprint">악장마다 {Math.round(chapter.pass*100)}% 이상이면 다음 악장이 열립니다.</p>
    </div>
   </section>
   <ol className="tb-program" aria-label="연주회 프로그램">
    {ENCORES.map((enc,i)=><li key={enc.id}>
     <button type="button" disabled={i>progress.unlocked} aria-pressed={selected===i} onClick={()=>changeChapter(i)}>
      <span className="tb-program-index">0{i+1}</span>
      <span className="tb-program-name"><strong>{enc.name}</strong><small>{i>progress.unlocked?'잠김 · 앞 대결 완료 필요':enc.rule}</small></span>
      <span className="tb-program-medal">{progress.records[i]?`${stars(progress.records[i].accuracy)} ${progress.records[i].accuracy}%`:i>progress.unlocked?'—':`${enc.bpm} BPM`}</span>
     </button>
    </li>)}
   </ol>
   <details className="tb-help" open={showHelp} onToggle={e=>setShowHelp(e.currentTarget.open)}>
    <summary>조작법과 입력 보정</summary>
    <div><div><strong>북은 두 개입니다.</strong><p>왼쪽은 F 또는 ←, 오른쪽은 J 또는 →. 터치로는 아래 두 북을 누르세요. 선으로 묶인 음표는 두 북을 동시에 치세요. Esc는 일시정지입니다.</p></div>
     <div className="tb-offset"><label htmlFor="tb-offset">입력 보정 <output>{progress.offset>0?'+':''}{progress.offset} ms</output></label>
      <input id="tb-offset" type="range" min="-160" max="160" step="5" value={progress.offset} onChange={e=>timing(Number(e.currentTarget.value))}/>
      <p>계속 늦게 판정되면 값을 높이고, 일찍 판정되면 낮추세요. 연습 결과에도 보정 힌트가 나옵니다.</p>
     </div></div>
   </details>
  </>}
  {playing&&<div className="tb-battle">
   <aside className="tb-arena" aria-label="연주 상태">
    <div className="tb-arena-art"><StageArt scene={sceneOf(m.chapter)} beat={Math.floor(view.t/m.beat)} phase={view.phase.kind}/></div>
    <div className="tb-arena-copy">
     <div className="tb-eyebrow">{activeRoom.name} · {m.chapter==='practice'?'연습':`${m.movement+1} / 2 악장`}</div>
     <h2>{activeRoom.boss}</h2><p>{m.part.name} <span>· {activeRoom.rule}</span></p>
     <Tempo score={m} t={view.t}/>
    </div>
   </aside>
   <section className="tb-performance" aria-label="두 북 연주">
    <div className="tb-metrics">
     <div className="tb-resonance"><span>{m.chapter==='practice'?'연습 점수':'보스 공명'}<strong>{view.accuracy}%</strong></span>
      <div className="tb-resonance-meter"><progress aria-label="악장 목표를 향한 공명" value={view.accuracy} max="100"/>{m.room.pass>0&&<i title={`통과선 ${Math.round(m.room.pass*100)}%`} style={{left:`${m.room.pass*100}%`}}/>}</div>
     </div>
     <div className="tb-combo"><span>연속</span><strong>×{view.combo}</strong></div>
    </div>
    <RhythmTrack view={view} score={m} hit={hit}/>
    <p className="tb-play-help"><span>{m.room.brief}</span><span>{view.phase.phrase||1}/{m.phrases} 구절</span></p>
   </section>
   {view.status==='paused'&&<div className="tb-pause"><div className="tb-panel" role="group" aria-label="연주 일시정지">
     <span className="tb-eyebrow">{m.part.name}</span><h2>연주 일시정지</h2><p>현재 박자부터 계속할 수 있어요. 연주회로 돌아가면 이 악장 처음부터 다시 시작합니다.</p>
     <div className="tb-action-row"><Button ref={focusPoint} type="button" onClick={resume}>연주 계속</Button><Button type="button" variant="secondary" onClick={exitToLobby}>연주회로 돌아가기</Button></div>
    </div></div>}
  </div>}
  {screen==='report'&&report&&<section className="tb-report">
   <div className="tb-cover-art"><StageArt scene={sceneOf(report.score.chapter)} phase={report.result.passed?'answer':'idle'}/><span className="tb-art-caption">악장 기록 / {report.score.part.name}</span></div>
   <div className="tb-report-copy">
    <span className="tb-eyebrow">{report.score.room.name} · {report.score.part.name}</span>
    <h2>{headline}</h2>
    <p>{report.grandFinale?'세 무대를 모두 돌파했어요. 별자리 수첩에 천둥의 악단 기록을 남겼습니다.':report.result.passed?report.score.chapter==='practice'?'입력 타이밍을 확인하고 실제 대결을 시작해 보세요.':'박자를 되돌려 보내 무대를 진정시켰어요.':`다음 악장을 열려면 공명 ${Math.round(report.score.room.pass*100)}%가 필요합니다.`}</p>
    <dl className="tb-results">
     <div><dt>공명</dt><dd>{report.result.accuracy}%</dd></div><div><dt>최고 연속</dt><dd>×{report.result.best}</dd></div>
     <div><dt>정확 / 전체</dt><dd>{report.result.perfect}/{report.result.total}</dd></div><div><dt>놓친 음표</dt><dd>{report.result.miss}</dd></div>
    </dl>
    {report.score.chapter==='practice'&&report.result.count>=4&&<div className="tb-rule"><strong>입력 타이밍</strong>
      <span>{Math.abs(report.result.timing)<10?'입력에 큰 지연이 없어요.':`맞힌 음표의 입력은 기준보다 약 ${Math.abs(report.result.timing)} ms ${report.result.timing>0?'늦었어요':'빨랐어요'} (맞은 음표 중앙값).`}</span>
      {Math.abs(report.result.timing)>=10&&<Button type="button" size="sm" variant="secondary" disabled={progress.offset===report.suggestedOffset} onClick={()=>timing(report.suggestedOffset)}>{progress.offset===report.suggestedOffset?'보정 적용됨':'이 보정 적용'}</Button>}
    </div>}
    <div className="tb-action-row">
     <Button type="button" ref={focusPoint} onClick={nextFromReport}>{report.score.chapter==='practice'?'연주회로 돌아가기':!report.result.passed?'이 악장 다시 연주':report.score.movement===0?'두 번째 악장 연주':report.score.chapter<ENCORES.length-1?'다음 대결 시작':'연주회로 돌아가기'}</Button>
     {report.score.chapter!=='practice'&&!(report.score.chapter===ENCORES.length-1&&report.result.passed&&report.score.movement===1)&&<Button type="button" variant="secondary" onClick={()=>{setSelected(report.score.chapter);exitToLobby();}}>프로그램 보기</Button>}
     {report.score.chapter==='practice'&&<Button type="button" variant="secondary" onClick={()=>start('practice')}>다시 연습</Button>}
    </div>
   </div>
  </section>}
 </section>;
}
