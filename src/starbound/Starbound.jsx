import React,{useEffect,useRef,useState} from 'react';
import {Sigil,EncounterArt} from './Art';
import cover from './cover.svg';
import {SAVE_KEY,CARD_TYPES,CARDS,CAPTAINS,RELICS,ENEMIES,NODES,CHAPTERS,MAX_FLUX,DECK_LIMIT,newRun,reachable,reduceRun,parseSave,fxText,enemyIntent,intentText} from './engine';
import './starbound.css';

const SOUND_KEY=SAVE_KEY+'-audio';
const readRun=()=>{try{return parseSave(localStorage.getItem(SAVE_KEY));}catch{return null;}};
const readAudio=()=>{try{return localStorage.getItem(SOUND_KEY)==='1';}catch{return false;}};
const types={attack:'01',skill:'02',power:'03'};
const two=n=>String(n).padStart(2,'0');
const chapter=s=>s.node?Number(s.node.split('-')[0]):0;
const label=s=>s?.node?CHAPTERS[chapter(s)]:'조난 신호';

function beat(ctxRef,tone){
 try{
 const Audio=window.AudioContext||window.webkitAudioContext;
 if(!Audio)return;
 const ctx=ctxRef.current||(ctxRef.current=new Audio());
 if(ctx.state==='suspended')ctx.resume().catch(()=>{});
 const chords={move:[220,293.66],attack:[196,164.81,293.66],guard:[293.66,440],end:[164.81,130.81],reward:[293.66,369.99,440,587.33],victory:[261.63,392,523.25,659.25,783.99],defeat:[261.63,207.65,130.81]};
 (chords[tone]||chords.move).forEach((f,i)=>{
 const t=ctx.currentTime+i*.075,gain=ctx.createGain(),osc=ctx.createOscillator();
 osc.frequency.setValueAtTime(f,t);osc.type=tone==='attack'?'triangle':'sine';
 gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(.043/(1+i*.24),t+.034);gain.gain.exponentialRampToValueAtTime(.0001,t+.42);
 osc.connect(gain);gain.connect(ctx.destination);osc.start(t);osc.stop(t+.44);
 });
 }catch{}
}

export default function Starbound({onExit,onComplete}){
 const [saved,setSaved]=useState(readRun),[run,setRun]=useState(null);
 const [captain,setCaptain]=useState('cassia'),[difficulty,setDifficulty]=useState('charted'),[replaceOpen,setReplaceOpen]=useState(false);
 const [sound,setSound]=useState(readAudio),[storageFailed,setStorageFailed]=useState(false),[inspect,setInspect]=useState(null);
 const [service,setService]=useState(null);
 const audio=useRef(null),root=useRef(null),main=useRef(null),overlay=useRef(null),returnFocus=useRef(null),lastPhase=useRef(null);
 const phase=run?.phase||'intro';
 const ping=tone=>{if(sound)beat(audio,tone);};
 useEffect(()=>()=>{if(audio.current)audio.current.close().catch(()=>{});},[]);
 useEffect(()=>{
 if(!run)return;
 setSaved(run);
 try{localStorage.setItem(SAVE_KEY,JSON.stringify(run));}
 catch{setStorageFailed(true);}
 },[run]);
 useEffect(()=>{
 if(phase===lastPhase.current)return;
 lastPhase.current=phase;
 setService(null);
 main.current?.querySelector('[data-sb-focus]')?.focus({preventScroll:true});
 const scroll=root.current?.closest('dialog')||root.current;
 if(scroll)scroll.scrollTop=0;
 },[phase,run]);
 useEffect(()=>{if(inspect)overlay.current?.querySelector('[data-sb-close]')?.focus();},[inspect]);

 function toggleSound(){
 const next=!sound;setSound(next);
 try{localStorage.setItem(SOUND_KEY,next?'1':'0');}catch{}
 if(next)beat(audio,'move');
 }
 function begin(){
 if(saved&&!['victory','defeat'].includes(saved.phase)&&!replaceOpen){setReplaceOpen(true);return;}
 ping('reward');setReplaceOpen(false);setRun(newRun({captain,difficulty}));
 }
 function open(tab){
 if(!inspect)returnFocus.current=document.activeElement;
 setInspect(tab);
 }
 function close(){
 setInspect(null);
 requestAnimationFrame(()=>returnFocus.current?.focus({preventScroll:true}));
 }
 function commit(action){
 const next=reduceRun(run,action);
 if(next===run)return;
 if(next.phase==='victory'){
 ping('victory');
 }else if(next.phase==='defeat')ping('defeat');
 else if(next.phase==='reward'&&run.phase!=='reward')ping('reward');
 else if(action.type==='play')ping(CARDS[run.combat.hand[action.index].id].type==='attack'?'attack':'guard');
 else if(action.type==='end')ping('end');else ping('move');
 setRun(next);
 if(next.phase==='victory'&&run.phase!=='victory')onComplete?.({game:'starbound',captain:next.captain,seed:next.seed,turns:next.turns,hp:next.hp,difficulty:next.difficulty});
 }
 function onKeys(event){
 if(inspect){
 if(event.key==='Escape'){event.preventDefault();event.stopPropagation();close();}
 if(event.key==='Tab'){
 const list=Array.from(overlay.current?.querySelectorAll('button:not(:disabled),[tabindex="0"]')||[]);
 if(!list.length)return;
 const at=list.indexOf(document.activeElement);
 if((event.shiftKey&&at<=0)||(!event.shiftKey&&at===list.length-1)){event.preventDefault();list[event.shiftKey?list.length-1:0].focus();}
 }
 return;
 }
 if(event.altKey||event.ctrlKey||event.metaKey||event.repeat)return;
 if(event.key.toLowerCase()==='h'){event.preventDefault();open('guide');return;}
 if(phase!=='combat')return;
 if(/^[1-8]$/.test(event.key)){
 event.preventDefault();commit({type:'play',index:Number(event.key)-1});
 }
 if(event.code==='Space'&&!event.target.closest('.sb-tools,.sb-battle-actions')){
 event.preventDefault();commit({type:'end'});
 }
 }
 return <div className={'sb-root sb-phase-'+phase} ref={root} onKeyDown={onKeys} aria-label="별무리 원정대">
 <header className="sb-top" inert={Boolean(inspect)||undefined}>
   <div className="sb-brand"><Sigil name="star" size={27}/><span><b>별무리 원정대</b><small>STARBOUND EXPEDITION</small></span></div>
   {run&&<div className="sb-top-stats">
    <span className="sb-stat" title="남은 선체"><span aria-hidden="true">♥</span> <b>{run.hp}<i>/{run.maxHp}</i></b><small>선체</small></span>
    <span className="sb-stat sb-dust" title="별가루"><span aria-hidden="true">✦</span> <b>{run.dust}</b><small>별가루</small></span>
   </div>}
   <div className="sb-tools">
    <button type="button" title={sound?'소리 끄기':'소리 켜기'} aria-label={sound?'소리 끄기':'소리 켜기'} aria-pressed={sound} onClick={toggleSound}><span aria-hidden="true">{sound?'♫':'♩'}</span><span className="sb-sound-word">소리</span></button>
    {run&&<button type="button" onClick={()=>open('deck')} aria-label={'덱과 유물, 카드 '+run.deck.length+'장'} title="덱과 유물"><span aria-hidden="true">▤</span><span>덱 <b>{run.deck.length}</b></span></button>}
    <button type="button" onClick={()=>open('guide')} aria-label="조작법과 게임 규칙" title="조작법 · H"><span aria-hidden="true">?</span><span className="sb-help-word">도움말</span></button>
    {onExit&&<button className="sb-exit" type="button" onClick={onExit} aria-label="게임 나가기" title="게임 나가기"><span aria-hidden="true">↗</span><span className="sb-exit-word">나가기</span></button>}
   </div>
 </header>
 <main className="sb-main" ref={main} inert={Boolean(inspect)||undefined}>
 {phase==='intro'&&<Intro {...{saved,replaceOpen,setReplaceOpen,captain,setCaptain,difficulty,setDifficulty,begin}} resume={()=>{ping('move');setRun(saved);setReplaceOpen(false);}}/>}
 {phase==='map'&&<Route run={run} enter={id=>commit({type:'enter',id})}/>}
 {phase==='combat'&&<Combat run={run} play={index=>commit({type:'play',index})} end={()=>commit({type:'end'})} log={()=>open('log')}/>}
 {phase==='reward'&&<Reward run={run} commit={commit}/>}
 {['repair','cache','anomaly'].includes(phase)&&<Station run={run} commit={commit} service={service} setService={setService}/>}
 {['victory','defeat'].includes(phase)&&<Final run={run} retry={()=>{setCaptain(run.captain);setDifficulty(run.difficulty);setRun(null);setReplaceOpen(false);}} same={()=>{ping('move');setRun(newRun({captain:run.captain,difficulty:run.difficulty,seed:run.seed}));}}/>}
 {storageFailed&&<p className="sb-save-error" role="status">이 브라우저에 진행을 저장할 수 없어요. 창을 닫기 전에 원정을 마쳐 주세요.</p>}
 </main>
 {inspect&&<div className="sb-inspector" onClick={e=>{if(e.target===e.currentTarget)close();}}>
  <section className="sb-inspector-sheet" role="dialog" aria-modal="true" aria-labelledby="sb-inspect-title" ref={overlay}>
   <header><div><p className="sb-kicker">EXPEDITION MANUAL</p><h2 id="sb-inspect-title">{inspect==='deck'?'항해 기록부':inspect==='log'?'전투 기록':'원정 안내'}</h2></div><button className="sb-secondary" type="button" data-sb-close onClick={close} aria-label="기록부 닫기">닫기 ×</button></header>
   {run&&<nav className="sb-inspector-tabs" aria-label="기록부 항목">{[['guide','게임 규칙'],['deck','덱과 유물'],...(run.combat?[['log','전투 기록']]:[])].map(([id,name])=><button type="button" aria-pressed={inspect===id} key={id} onClick={()=>setInspect(id)}>{name}</button>)}</nav>}
   {inspect==='guide'&&<Guide/>}
   {inspect==='deck'&&run&&<><h3>보유 유물 <span>{run.relics.length}</span></h3><div className="sb-relic-list">{run.relics.map(id=><Relic key={id} id={id}/>)}</div><h3>현재 덱 <span>{run.deck.length} / {DECK_LIMIT}장</span></h3><div className="sb-compendium">{run.deck.map((card,i)=><CardFace key={i} card={card} compact/>)}</div></>}
   {inspect==='log'&&run?.combat&&<ol className="sb-battle-log">{run.combat.log.map((line,i)=><li key={i}>{line}</li>)}</ol>}
  </section>
 </div>}
 </div>;
}

function Intro({saved,replaceOpen,setReplaceOpen,captain,setCaptain,difficulty,setDifficulty,begin,resume}){
 return <section className="sb-intro">
  <div className="sb-hero">
   <img className="sb-cover-art" src={cover} alt="별자리를 품은 거대한 고래 아래를 지나는 원정선"/>
   <div className="sb-cover-label"><span>ERSIONE STUDIO</span><b>성도 01</b><span>EXPEDITION ARCHIVE</span></div>
  </div>
  <div className="sb-intro-copy">
   <p className="sb-kicker"><span aria-hidden="true">✦</span> STAR ATLAS / 001</p>
   <h1 data-sb-focus tabIndex={-1}>별무리<br/>{' '}원정대</h1>
   <p className="sb-lede">별이 사라진 항로의 끝, 마지막 불씨를 되찾으세요.</p>
   <div className="sb-intro-meta"><span>턴제 덱 빌딩</span><span>분기 항로 7구역</span><span>1인 원정</span></div>
   {saved&&!replaceOpen&&<button type="button" className="sb-resume" onClick={resume}><span><b>{['victory','defeat'].includes(saved.phase)?'지난 원정 기록':'원정 이어하기'}</b><small>{CAPTAINS[saved.captain].name} · {label(saved)} · 선체 {saved.hp}/{saved.maxHp}</small></span><span aria-hidden="true">↗</span></button>}
   <fieldset className="sb-captains">
    <legend>선장 선택</legend>
    {Object.entries(CAPTAINS).map(([id,p])=><button key={id} type="button" aria-pressed={captain===id} onClick={()=>setCaptain(id)} style={{'--sb-captain':p.accent}}><Sigil name={p.sigil} size={29}/><span>{p.name}</span><small>{p.title}</small></button>)}
   </fieldset>
   <p className="sb-captain-note">{CAPTAINS[captain].detail}</p>
   <div className="sb-start-row"><fieldset className="sb-difficulties"><legend>난이도</legend><button type="button" aria-pressed={difficulty==='charted'} onClick={()=>setDifficulty('charted')}>일반</button><button type="button" aria-pressed={difficulty==='uncharted'} onClick={()=>setDifficulty('uncharted')}>도전</button></fieldset><button className="sb-primary" type="button" onClick={begin}>{replaceOpen?'기존 기록 덮어쓰기':'새 원정 출항'} <span aria-hidden="true">→</span></button></div>
   {difficulty==='uncharted'&&<p className="sb-difficulty-note">도전: 적의 선체 +16%, 공격 한 번당 피해 +2.</p>}
   {replaceOpen&&<p className="sb-replace-note" role="status">진행 중인 원정이 있습니다. 다시 누르면 그 기록을 지웁니다. <button type="button" onClick={()=>setReplaceOpen(false)}>취소</button></p>}
  </div>
 </section>;
}

function Route({run,enter}){
 const next=reachable(run),dest=run.map.flat().filter(n=>next.includes(n.id)),view=useRef(null);
 const target=dest[0]?.col||0;
 useEffect(()=>{const el=view.current;if(el&&el.scrollWidth>el.clientWidth)el.scrollLeft=Math.max(0,(target-1)*el.scrollWidth/7);},[target]);
 const point=(n)=>[(n.col+.5)*100,58+n.row*65];
 const all=run.map.flat();
 return <section className="sb-route">
  <div className="sb-section-title"><div><p className="sb-kicker">I. CELESTIAL FLIGHT PLAN</p><h1 data-sb-focus tabIndex={-1}>별자리 항로</h1><p>빛나는 목적지 중 한 곳을 골라 앞으로 나아가세요.</p></div><div className="sb-sector-index"><strong>{two(target+1)}</strong><span>/ 07 구역</span></div></div>
  <div className="sb-map-scene">
   <div className="sb-map-view" ref={view}>
    <div className="sb-map-inner">
     <div className="sb-map-columns" aria-hidden="true">{CHAPTERS.map((title,i)=><div key={title}>{two(i+1)} <span>{title}</span></div>)}</div>
     <div className="sb-map-graph">
      <svg viewBox="0 0 700 246" preserveAspectRatio="none" aria-hidden="true">
       <g className="sb-map-grid">{Array.from({length:8},(_,i)=><path key={i} d={`M${i*100} 0v246`}/>)}{[58,123,188].map(y=><path key={y} d={`M0 ${y}h700`}/>)}</g>
       <g>{all.flatMap(n=>n.next.map(id=>{
       const to=all.find(x=>x.id===id),[x1,y1]=point(n),[x2,y2]=point(to);
       return <path key={n.id+id} d={`M${x1} ${y1}C${x1+42} ${y1} ${x2-42} ${y2} ${x2} ${y2}`} className={run.path.includes(n.id)&&run.path.includes(id)?'sb-map-lived':n.id===run.node&&next.includes(id)?'sb-map-ready':''}/>;
       }))}</g>
      </svg>
      {all.map(n=>{
       const meta=NODES[n.kind],go=next.includes(n.id),seen=run.path.includes(n.id);
       return <button type="button" className={'sb-map-node'+(go?' sb-node-ready':'')+(seen?' sb-node-seen':'')} key={n.id} disabled={!go}
        style={{'--sb-node':meta.color,left:((n.col+.5)/7*100)+'%',top:((58+n.row*65)/246*100)+'%'}} title={CHAPTERS[n.col]+' · '+meta.name} aria-label={two(n.col+1)+'구역 '+meta.name} onClick={()=>enter(n.id)}><Sigil name={meta.sigil} size={28}/>{seen&&<span className="sb-node-check" aria-hidden="true">✓</span>}</button>;
      })}
     </div>
    </div>
   </div>
   <div className="sb-map-legend">{Object.entries(NODES).map(([kind,p])=><span key={kind} style={{color:p.color}}><Sigil name={p.sigil} size={17}/>{p.name}</span>)}</div>
  </div>
  <div className="sb-route-options" aria-label="갈 수 있는 목적지">{dest.map(n=>{const meta=NODES[n.kind];return <button className="sb-destination" type="button" data-testid={'sb-destination-'+n.kind} key={n.id} onClick={()=>enter(n.id)} style={{'--sb-node':meta.color}}><Sigil name={meta.sigil} size={34} frame/><span><b>{n.enemy?ENEMIES[n.enemy].name:meta.name}</b><small>{meta.name} · {meta.detail}</small></span><i aria-hidden="true">→</i></button>;})}</div>
  <div className="sb-route-footer"><span>{run.lastEvent||'지도에 흔적을 남기면 이전 구역으로 돌아갈 수 없습니다.'}</span><span title="같은 항로 재도전용 번호">성도 № {run.seed.toString(36).toUpperCase()}</span></div>
 </section>;
}

function CardFace({card,compact=false,index}){
 const data=CARDS[card.id];
 return <span className={'sb-card-face sb-card-'+data.type+(compact?' sb-card-compact':'')+(card.upgrade?' sb-card-upgraded':'')}>
   <span className="sb-card-head"><span className="sb-card-cost" title={'동력 '+data.cost}>{data.cost}</span><span className="sb-card-type">{CARD_TYPES[data.type]}<span className="sb-card-type-id"> / {types[data.type]}</span></span>{index!=null&&<kbd className="sb-key-cap">{index+1}</kbd>}</span>
   <span className="sb-card-picture"><Sigil name={data.sigil} size={56} frame/></span>
   <strong>{data.name}{card.upgrade?<span className="sb-upmark">+</span>:''}</strong>
   <span className="sb-card-effects">{fxText(card).map(item=><span key={item}>{item}</span>)}</span>
 </span>;
}

function Combat({run,play,end,log}){
 const c=run.combat,e=ENEMIES[c.enemy],i=enemyIntent(run);
 const hand=useRef(null);
 useEffect(()=>{if(c.turn===1&&hand.current)hand.current.scrollLeft=0;},[c.enemy,c.turn]);
 return <section className="sb-battle">
  <div className="sb-battle-top">
   <div className="sb-stage">
    <EncounterArt kind={e.sigil} color={e.color} hitKey={c.serial} attacking={c.feedback?.side==='enemy'}/>
    <div className="sb-encounter-tag"><span>{two(chapter(run)+1)} / 07</span>{CHAPTERS[chapter(run)]}</div>
    <div className="sb-enemy-hud" style={{'--sb-enemy':e.color}}>
     <div><b>{e.name}</b><strong>{c.hp} <span>/ {c.maxHp}</span></strong></div>
     <div className="sb-enemy-meter" role="meter" aria-label={e.name+'의 체력'} aria-valuemin={0} aria-valuemax={c.maxHp} aria-valuenow={c.hp}><i style={{width:(c.hp/c.maxHp*100)+'%'}}/></div>
     <div className="sb-enemy-status">{c.ward>0&&<span>보호 <b>{c.ward}</b></span>}{c.mark>0&&<span>노출 <b>{c.mark}</b></span>}{c.weaken>0&&<span>약화 <b>{c.weaken}</b></span>}</div>
    </div>
    {c.feedback&&<span key={c.serial} className={'sb-feedback sb-feedback-'+c.feedback.side} aria-hidden="true">{c.feedback.text}</span>}
   </div>
   <div className="sb-tactics">
    <div className="sb-battle-heading"><div><p className="sb-kicker">II. STARSHIP ENGAGEMENT</p><h1 data-sb-focus tabIndex={-1}>{e.name}</h1></div><div className="sb-turn">턴 <b>{two(c.turn)}</b></div></div>
    <p className="sb-battle-caption">{e.caption}</p>
    <div className={'sb-intent'+(i.enraged?' sb-intent-enraged':'')} aria-label="적의 다음 행동">
      <Sigil name={i.damage?'slash':'shield'} size={37} frame/>
      <div><span>{i.enraged?'광폭화 · ':''}적의 다음 행동</span><strong>{i.name}</strong><small>{intentText(run).join(' · ')}</small></div>
    </div>
    {c.enemy==='emperor'&&!i.enraged&&<p className="sb-enrage-hint">적 체력이 절반 이하가 되면 다음 행동이 바뀝니다.</p>}
    <div className="sb-resources">
     <div title="카드를 내는 데 사용하며 매 턴 회복"><span>동력</span><strong>{c.energy}<small> / 3</small></strong></div>
     <div title="적의 공격을 막으며 다음 내 턴에 초기화"><span>보호</span><strong>{c.block}</strong></div>
     <div title="턴이 지나도 남아 다른 카드에 사용"><span>불씨</span><strong>{c.flux}<small> / {MAX_FLUX}</small></strong></div>
    </div>
    <div className="sb-battle-actions"><button className="sb-secondary" type="button" onClick={log} aria-label="전투 기록 열기">전투 기록</button><button className="sb-primary sb-end" type="button" onClick={end}>턴 종료 <kbd>Space</kbd></button></div>
   </div>
  </div>
  <div className="sb-hand-title"><span><strong>손패</strong> <small>{c.hand.length}장</small></span><span title="뽑을 카드가 없으면 버린 카드를 섞습니다">뽑을 카드 <b>{c.draw.length}</b> · 버린 카드 <b>{c.discard.length}</b>{c.spent.length>0&&<> · 소진 <b>{c.spent.length}</b></>}</span></div>
  <div className="sb-hand" ref={hand} aria-label="사용할 카드">
   {c.hand.map((card,index)=><button type="button" className="sb-card-button" key={index} data-testid={'sb-hand-'+index} disabled={CARDS[card.id].cost>c.energy} aria-label={(index+1)+'번 '+CARDS[card.id].name+(card.upgrade?'+':'')+', 동력 '+CARDS[card.id].cost+', '+fxText(card).join(', ')} onClick={()=>play(index)}><CardFace card={card} index={index}/></button>)}
   {!c.hand.length&&<div className="sb-empty-hand"><Sigil name="book" size={39}/>손패가 비었습니다. 턴을 끝내면 카드를 새로 뽑습니다.</div>}
  </div>
  <div className="sb-combat-foot"><span role="status" aria-live="polite">{c.log[0]}</span><span className="sb-keyboard-tip">숫자 1–8 카드 사용 · Space 턴 종료</span><span className="sb-touch-tip">카드를 탭해 사용 · 손패는 옆으로 밀어 보기</span></div>
 </section>;
}

function Relic({id,select}){
 const r=RELICS[id];
 const body=<><Sigil name={r.sigil} frame size={38}/><span><strong>{r.name}</strong><small>{r.desc}</small></span>{select&&<i aria-hidden="true">＋</i>}</>;
 return select?<button type="button" className="sb-relic sb-relic-choice" onClick={select}>{body}</button>:<div className="sb-relic">{body}</div>;
}

function Reward({run,commit}){
 const r=run.choices;
 return <section className="sb-reward sb-page-panel">
  <div className="sb-section-title"><div><p className="sb-kicker">III. SALVAGE & DISCOVERY</p><h1 data-sb-focus tabIndex={-1}>별빛 전리품</h1><p>{ENEMIES[run.combat.enemy].name} 격파 · 별가루 +{r.dust}</p></div><Sigil name="gem" size={53} frame/></div>
  {!r.cardTaken&&<div className="sb-reward-group"><div><h2>카드 한 장 선택</h2><button type="button" className="sb-secondary" onClick={()=>commit({type:'rewardCard'})}>카드 건너뛰기</button></div>
  <p>{run.deck.length>=DECK_LIMIT?'덱이 가득 찼어요. 카드를 건너뛰어 계속하세요.':'필요한 카드만 골라 덱을 다듬으세요. 보상을 건너뛸 수도 있습니다.'}</p>
  <div className="sb-prize-cards">{r.cards.map(id=><button type="button" className="sb-card-button" key={id} onClick={()=>commit({type:'rewardCard',id})} disabled={run.deck.length>=DECK_LIMIT} aria-label={CARDS[id].name+' 획득'}><CardFace card={{id,upgrade:false}}/></button>)}</div></div>}
  {r.relics.length>0&&!r.relicTaken&&<div className="sb-reward-group"><div><h2>유물 한 점 선택</h2></div><div className="sb-relic-list">{r.relics.map(id=><Relic id={id} key={id} select={()=>commit({type:'rewardRelic',id})}/>)}</div></div>}
 </section>;
}

const STATION_COPY={
 repair:['정박소','성운 위에 작은 수리공방이 열려 있습니다. 한 가지 서비스를 고르면 정박소를 떠납니다.'],
 cache:['표류함','폐허처럼 보이는 배 안에 아직 따뜻한 물건이 남아 있습니다. 한 가지 보상을 가져가세요.'],
 anomaly:['별무리 변칙','균열 너머의 진귀한 카드를 얻으려면 불안정한 빛을 통과해야 합니다.'],
};
function Choice({name,detail,icon,action,disabled=false}){
 return <button type="button" className="sb-choice" onClick={action} disabled={disabled}><Sigil name={icon} size={40} frame/><span><strong>{name}</strong><small>{detail}</small></span><i aria-hidden="true">↗</i></button>;
}
function Station({run,commit,service,setService}){
 const phase=run.phase,[title,detail]=STATION_COPY[phase],kind=NODES[phase];
 const act=(type,choice,index)=>commit({type,choice,index});
 return <section className="sb-station sb-page-panel" style={{'--sb-station':kind.color}}>
  <div className="sb-section-title"><div><p className="sb-kicker">III. SAFE HARBOR / {two(chapter(run)+1)}</p><h1 data-sb-focus tabIndex={-1}>{title}</h1><p>{detail}</p></div><Sigil name={kind.sigil} size={65} frame/></div>
  {phase==='repair'&&!service&&<div className="sb-choice-list">
   <Choice name="선체 수리" detail={'무료 · 최대 선체의 33% ('+Math.ceil(run.maxHp*.33)+') 수리'} icon="mend" action={()=>act('service','heal')}/>
   <Choice name="카드 개량" detail="별가루 20 · 카드 한 장을 영구 개량" icon="sun" disabled={run.dust<20||run.deck.every(c=>c.upgrade)} action={()=>setService('forge')}/>
   <Choice name="카드 제거" detail="별가루 15 · 덱에서 카드 한 장 제거" icon="slash" disabled={run.dust<15||run.deck.length<=6} action={()=>setService('purge')}/>
   <Choice name="아무 일도 하지 않고 출항" detail="비용 없음" icon="wave" action={()=>act('service','leave')}/>
  </div>}
  {phase==='repair'&&service&&<div className="sb-reward-group"><div><h2>{service==='forge'?'개량할 카드':'제거할 카드'} 선택</h2><button type="button" className="sb-secondary" onClick={()=>setService(null)}>이전 선택으로</button></div><div className="sb-compendium">{run.deck.map((card,index)=><button type="button" key={index} className="sb-card-button" disabled={service==='forge'&&card.upgrade} onClick={()=>act('service',service,index)} aria-label={CARDS[card.id].name+(service==='forge'?' 개량':' 제거')}><CardFace card={service==='forge'?{...card,upgrade:true}:card} compact/></button>)}</div></div>}
  {phase==='cache'&&<div className="sb-choice-list">{run.choices.relics.map(id=><Relic key={id} id={id} select={()=>commit({type:'cache',id})}/>)}<Choice name="보급품을 회수한다" detail="별가루 +26 · 선체 6 수리" icon="mend" action={()=>commit({type:'cache'})}/></div>}
  {phase==='anomaly'&&<div className="sb-choice-list">
   <Choice name={CARDS[run.choices.vault].name+'+ 획득'} detail={'선체 −8 · '+fxText({id:run.choices.vault,upgrade:true}).join(' / ')} icon={CARDS[run.choices.vault].sigil} disabled={run.hp<=8||run.deck.length>=DECK_LIMIT} action={()=>act('anomaly','risk')}/>
   <Choice name="균열을 돌아서 간다" detail="위험 없이 별가루 +16" icon="orbit" action={()=>act('anomaly','safe')}/>
  </div>}
 </section>;
}

function Final({run,retry,same}){
 const won=run.phase==='victory';
 return <section className={'sb-final'+(won?' sb-final-won':'')}>
  <div className="sb-final-art"><img src={cover} alt=""/><div className="sb-final-seal"><Sigil name={won?'sun':'eclipse'} size={84} frame/></div></div>
  <div className="sb-final-copy"><p className="sb-kicker">{won?'IV. DAWN RETURNS':'IV. EXPEDITION LOST'}</p><h1 data-sb-focus tabIndex={-1}>{won?'항로를 되찾았다':'별불이 꺼졌다'}</h1>
  <p>{won?'무광왕이 물러나자, 잃어버린 별들이 다시 항로를 밝혔다.':ENEMIES[run.combat.enemy].name+' 앞에서 원정이 끝났습니다. 다른 항로와 카드 조합으로 다시 도전해 보세요.'}</p>
  <div className="sb-end-stats"><span>선장 <b>{CAPTAINS[run.captain].name}</b></span><span>전투 승리 <b>{run.wins}</b></span><span>사용한 카드 <b>{run.played}</b></span><span>총 턴 <b>{run.turns}</b></span></div>
  <div className="sb-final-actions"><button type="button" className="sb-primary" onClick={retry}>선장과 난이도 선택 <span aria-hidden="true">→</span></button><button type="button" className="sb-secondary" onClick={same}>같은 항로 재도전</button></div></div>
 </section>;
}

function Guide(){
 return <div className="sb-guide">
 <p>별자리를 따라 7구역을 지나 무광왕을 물리치면 승리합니다. 선체가 0이 되면 원정이 끝납니다.</p>
 <div><h3>01 · 항로에서</h3><p>밝게 표시된 목적지 중 하나를 선택하세요. 위험 구역에서 유물을, 정박소에서 수리나 카드 정비를 얻습니다. 카드가 많을수록 원하는 카드가 늦게 나올 수 있어요.</p></div>
 <div><h3>02 · 전투에서</h3><p>보통 매 턴 카드 5장을 뽑고 동력 3을 얻습니다. 숫자만큼 동력을 내서 카드를 쓰고, 적의 다음 행동을 확인한 뒤 턴을 끝내세요. 남은 손패는 버리고 새로 뽑으며, 뽑을 카드가 없으면 버린 카드 더미를 다시 섞습니다.</p></div>
 <div><h3>03 · 신호 읽기</h3><dl><div><dt>보호</dt><dd>다음 적 행동의 피해를 막고 사라집니다. 적 보호는 피해로 깎을 때까지 남습니다.</dd></div><div><dt>노출</dt><dd>다음 공격 카드 피해 +50%. 공격 카드를 낼 때마다 1씩 사라집니다.</dd></div><div><dt>약화</dt><dd>적의 다음 공격 피해 −30%. 적이 공격할 때마다 1씩 사라집니다.</dd></div><div><dt>불씨</dt><dd>턴을 넘어 유지됩니다. 신성 개화가 모두 소모해 큰 피해를 줍니다.</dd></div><div><dt>소진</dt><dd>‘전투당 1회’ 카드는 사용 뒤 이번 전투에서만 사라집니다.</dd></div></dl></div>
 <div><h3>04 · 조작과 저장</h3><p>PC: 숫자 1–8로 카드 사용, Space로 턴 종료, H로 도움말. 터치: 카드를 탭해 사용하고 손패와 지도를 양옆으로 밀어 살펴봅니다. 진행은 이 브라우저에 자동 저장됩니다.</p></div>
 </div>;
}
