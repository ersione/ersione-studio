import React,{useEffect,useLayoutEffect,useRef,useState} from 'react';
import {CASES,SAVE_KEY,available,comparison,decodeSave,emptyDraft,verify} from './engine.js';
import {CoverArt,SceneArt,EvidenceArt} from './StationArt.jsx';
import './midnightpost.css';

const marks={
  seal:<><rect x="3" y="6" width="18" height="13" rx="2"/><path d="m4 7 8 6 8-6M12 1v2m6-1-1 2M6 2l1 2"/></>,
  back:<path d="m10 5-7 7 7 7m-7-7h18"/>,
  next:<path d="m14 5 7 7-7 7m7-7H3"/>,
  check:<path d="m5 12 4 4L19 6"/>,
  cross:<path d="m6 6 12 12M6 18 18 6"/>,
  lock:<><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/></>,
  file:<><path d="M4 5h6l2 2h8v13H4z"/><path d="M8 11h8m-8 4h6"/></>,
  pin:<><path d="M19 10c0 5-7 11-7 11s-7-6-7-11a7 7 0 0 1 14 0Z"/><circle cx="12" cy="10" r="2"/></>,
  scope:<><circle cx="10" cy="10" r="5.5"/><path d="m14.1 14.1 5 5m-9-12.5V13m-3-3h6"/></>,
  compare:<><path d="M7 5H4v14h11v-3M20 5h-9v11h9zM14 8h3m-3 4h3"/></>,
  send:<path d="m21 3-7 18-3-8-8-3 18-7ZM11 13l5-5"/>,
  quiet:<path d="M3 9h4l5-4v14l-5-4H3Zm13 1 5 5m0-5-5 5"/>,
  sound:<path d="M3 9h4l5-4v14l-5-4H3Zm12 0a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12"/>,
  hint:<><path d="M8 17c0-3-3-3.5-3-7a7 7 0 0 1 14 0c0 3.5-3 4-3 7Zm1 4h6M12 6v4m0 2h.01"/></>,
};
function Icon({name,size=19}) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" focusable="false" aria-hidden="true">{marks[name]}</svg>;
}
function Button({icon,children,primary=false,square=false,className='',...props}) {
  return <button type="button" className={`mp-button${primary?' mp-button-primary':''}${square?' mp-button-square':''} ${className}`} {...props}>
    {icon&&<Icon name={icon}/>}
    {children&&<span>{children}</span>}
  </button>;
}
const space='자정의 우편국';
const stationLocale='MOONBRIDGE STATION';
const stageLabels=[['scene','scope','현장 조사'],['compare','compare','증거 대조'],['report','send','수사 보고']];
function readSave(){
  try{return decodeSave(localStorage.getItem(SAVE_KEY));}
  catch{return decodeSave(null);}
}
function initialSound() {
  try{return localStorage.getItem('studio-midnightpost-audio')==='on';}
  catch{return false;}
}
function usePostSound(){
  const [enabled,set]=useState(initialSound);
  const ref=useRef(null);
  function play(kind,force=false){
    if((!enabled&&!force)||document.hidden) return;
    try{
      const Audio=window.AudioContext||window.webkitAudioContext;
      if(!Audio) return;
      const ctx=ref.current??new Audio();ref.current=ctx;
      if(ctx.state==='suspended') void ctx.resume().catch(()=>{});
      const tune={page:[261,391],pin:[554,740],match:[440,587,740],wait:[220,185],seal:[392,493,587,784],arrival:[330,440,523,660,880]};
      for(const [i,freq] of (tune[kind]||tune.page).entries()){
        const voice=ctx.createOscillator(), envelope=ctx.createGain(), t=ctx.currentTime+i*(kind==='arrival'?.093:.067);
        voice.type=kind==='pin'||kind==='wait'?'triangle':'sine';
        voice.frequency.setValueAtTime(freq,t);
        envelope.gain.setValueAtTime(.001,t);
        envelope.gain.exponentialRampToValueAtTime(.044,t+.012);
        envelope.gain.exponentialRampToValueAtTime(.001,t+.23);
        voice.connect(envelope);envelope.connect(ctx.destination);
        voice.onended=()=>{voice.disconnect();envelope.disconnect();};
        voice.start(t);voice.stop(t+.235);
      }
    }catch{/* Game remains playable if audio is unavailable. */}
  }
  function toggle(){
    const next=!enabled;
    set(next);
    try{localStorage.setItem('studio-midnightpost-audio',next?'on':'off');}catch{}
    if(next)play('page',true);
    else if(ref.current?.state==='running')void ref.current.suspend().catch(()=>{});
  }
  useEffect(()=>()=>{if(ref.current) void ref.current.close().catch(()=>{});},[]);
  return {enabled,toggle,play};
}
function ArrivalSeal({small=false}) {
  return <svg className={small?'mp-seal-small':'mp-arrival-seal'} viewBox="0 0 100 100" aria-hidden="true" focusable="false">
    <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="2"/>
    <circle cx="50" cy="50" r="39" fill="none" stroke="currentColor" strokeDasharray="1.3 2.3" strokeWidth="1.5"/>
    <circle cx="50" cy="50" r="28" fill="none" stroke="currentColor" strokeWidth="1"/>
    <path d="M32 45h36v22H32zm0 0 18 13 18-13M50 29v10m-5-5h10M16 50h8m52 0h8M45 77h10" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round"/>
  </svg>;
}
function CampaignHome({selected,setSelected,save,start,heading}) {
  const c=CASES[selected],count=save.solved.length, unlocked=selected<=available(save),solved=save.solved.includes(c.id),hasDraft=!!save.drafts[c.id];
  return <main className="mp-wrap mp-home">
    <div className="mp-home-grid">
      <section className="mp-cover" aria-labelledby="mp-title">
        <CoverArt variant={c.id} ending={count===CASES.length}/>
        <div className="mp-cover-kicker"><span><i/> 중앙역 야간 기록</span><span>23:58 — 00:08</span></div>
        <div className="mp-cover-copy">
          <p className="mp-eyebrow">A MOONBRIDGE MYSTERY</p>
          <h1 id="mp-title" ref={heading} tabIndex={-1}>자정의<br/>우편국</h1>
          <p>달빛 아래로 편지 한 통이 사라졌습니다.</p>
        </div>
        <div className="mp-cover-coord"><span>⌖ &nbsp; 달다리 · 하늘섬</span><span>제 07호 야간 우편</span></div>
      </section>
      <section className="mp-brief" aria-label="선택한 사건">
        <div className="mp-brief-top"><span><Icon name="seal"/> 야간 우편국</span><span>FILE {c.number}</span></div>
        <div className="mp-brief-text">
          <p className="mp-eyebrow">{c.time} · {c.label}</p>
          <h2>{c.title}</h2>
          <p>{unlocked?c.brief:'이전 사건을 해결하면 이 기록을 열 수 있습니다.'}</p>
        </div>
        <div className="mp-brief-foot">
          {unlocked&&<span className="mp-brief-location"><Icon name="pin" size={15}/> {c.place}</span>}
          <Button primary icon={unlocked?'next':'lock'} disabled={!unlocked} onClick={()=>start(selected)}>
            {!unlocked?'잠긴 사건':hasDraft?'수사 이어가기':solved?'사건 다시 수사':'수사 시작'}
          </Button>
        </div>
      </section>
    </div>
    <section className="mp-casefiles" aria-label="사건 기록철">
      <div className="mp-filehead">
        <div><p className="mp-eyebrow">NIGHT SHIFT ARCHIVE</p><h2>사건 기록철</h2></div>
        <span className="mp-counter"><Icon name="seal" size={17}/> 해결 <b>{count} / {CASES.length}</b></span>
      </div>
      <div className="mp-filecards">
        {CASES.map((item,i)=><button key={item.id} type="button" className="mp-filecard" data-mp-file={item.id}
          data-locked={i>available(save)||undefined} aria-pressed={i===selected} onClick={()=>setSelected(i)}>
          <span className="mp-filecard-no">CASE FILE {item.number}</span>
          <strong>{item.title}</strong>
          <span className="mp-filecard-meta">{i>available(save)?'잠김':save.solved.includes(item.id)?'해결 완료':save.drafts[item.id]?'수사 중':item.time}</span>
          <span className="mp-filecard-icon">{i>available(save)?<Icon name="lock" size={17}/>:save.solved.includes(item.id)?<ArrivalSeal small/>:<Icon name="next" size={17}/>}</span>
        </button>)}
      </div>
    </section>
  </main>;
}
function Scene({c,draft,open,inspect,setScene}) {
  const loc=c.scenes[draft.scene],clues=c.clues.filter(e=>e.scene===loc.id);
  const pointRefs=useRef({});
  function cyclePoint(e,i){
    const directions={ArrowLeft:-1,ArrowUp:-1,ArrowRight:1,ArrowDown:1};
    const step=directions[e.key];
    if(!step)return;
    e.preventDefault();
    pointRefs.current[clues[(i+step+clues.length)%clues.length].id]?.focus({preventScroll:true});
  }
  return <div className="mp-scene-section">
    <div className="mp-scene-switch" role="group" aria-label="수사 장소">
      {c.scenes.map((s,i)=>{
        const tally=c.clues.filter(e=>e.scene===s.id&&draft.found.includes(e.id)).length;
        return <button key={s.id} type="button" aria-pressed={s.id===loc.id} data-mp-scene={s.id}
          onClick={()=>setScene(i)}><Icon name="pin" size={16}/><span>{s.name}</span><small>{tally}/{c.clues.filter(e=>e.scene===s.id).length}</small></button>;
      })}
    </div>
    <div className="mp-inspection" key={loc.id} aria-label={`${loc.name} 관찰 지점`}>
      <SceneArt scene={loc.id} focus={clues.find(e=>e.id===open)?.at}/>
      <span className="mp-scene-roll"><i/> {loc.name}</span>
      {clues.map((clue,i)=>{
        const found=draft.found.includes(clue.id);
        return <button key={clue.id} ref={el=>{pointRefs.current[clue.id]=el;}} type="button"
          className="mp-point" data-mp-clue={clue.id} data-found={found||undefined} data-active={open===clue.id||undefined}
          aria-label={clue.name} aria-pressed={open===clue.id}
          style={{'--mp-x':`${clue.at[0]/10}%`,'--mp-y':`${clue.at[1]/5.25}%`}}
          onClick={e=>inspect(clue,e.currentTarget)} onKeyDown={e=>cyclePoint(e,i)}>
          <span className="mp-point-mark"><Icon name={found?'check':'scope'} size={18}/></span>
          <span className="mp-point-label" aria-hidden="true">{clue.name}</span>
        </button>;
      })}
    </div>
    <div className="mp-scene-caption"><span><i/> {loc.detail}</span><span>지점을 선택해 확인</span></div>
    <div className="mp-groundlist" role="group" aria-label={`${loc.name} 관찰 목록`}>
      {clues.map(clue=><button key={clue.id} type="button" aria-pressed={open===clue.id}
        onClick={e=>inspect(clue,e.currentTarget)}><Icon name={draft.found.includes(clue.id)?'check':'scope'} size={16}/>{clue.name}</button>)}
    </div>
  </div>;
}
function Evidence({clue,heading,onClose}) {
  return <article className="mp-evidence">
    <div className="mp-evidence-type"><span><Icon name={clue.type==='증언'?'scope':'file'} size={16}/> {clue.type}</span><Button square icon="cross" aria-label="증거 닫기" onClick={onClose}/></div>
    <h3 ref={heading} tabIndex={-1}>{clue.name}</h3>
    <EvidenceArt clue={clue}/>
    <div className="mp-evidence-slip"><span className="mp-evidence-label">{clue.title}</span>
      <dl>{clue.lines.map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
    </div>
    <p>{clue.note}</p>
  </article>;
}
function EvidenceIndex({c,draft,clue,panelHeading,inspect,closeEvidence}) {
  const saved=c.clues.filter(e=>draft.found.includes(e.id));
  return <aside className="mp-desk mp-scenebook" aria-label="증거 수첩">
    {clue?<Evidence clue={clue} heading={panelHeading} onClose={closeEvidence}/>:<div className="mp-empty-sheet">
      <ArrivalSeal/>
      <p className="mp-eyebrow">CASE {c.number} · 수사 메모</p>
      <h3>증거 수첩</h3>
      <p>{c.call}</p>
    </div>}
    <div className="mp-book-index">
      <h3><Icon name="file" size={17}/> 수집한 증거 <small data-mp-found>{saved.length} / {c.clues.length}</small></h3>
      {saved.length?<div className="mp-index-grid">{saved.map(e=><button key={e.id} type="button" aria-pressed={clue?.id===e.id}
        onClick={event=>inspect(e,event.currentTarget)}><span>{e.name}</span><Icon name="next" size={15}/></button>)}</div>:<p>현장에서 조사한 기록은 이곳에 보관됩니다.</p>}
    </div>
  </aside>;
}
function ComparisonDesk({c,draft,select,back,report}) {
  const saved=c.clues.filter(e=>draft.found.includes(e.id));
  const linked=comparison(c,draft.compare);
  return <div className="mp-desk mp-compare">
    <div className="mp-desk-title"><span className="mp-eyebrow">EVIDENCE DESK</span><h3>두 기록을 나란히</h3><p>수첩에서 최대 두 개를 골라 같은 번호, 시각, 표식을 찾으세요.</p></div>
    <div className="mp-compare-picks" role="group" aria-label="대조할 증거">
      {saved.map(e=><button key={e.id} type="button" data-mp-compare={e.id} aria-pressed={draft.compare.includes(e.id)} onClick={()=>select(e.id)}><Icon name="file" size={15}/> {e.name}</button>)}
      {!saved.length&&<p>아직 수집한 증거가 없어요.</p>}
    </div>
    <div className="mp-compare-grid">
      {[0,1].map(i=>{
        const e=c.clues.find(e=>e.id===draft.compare[i]);
        return e?<article className="mp-mini-slip" key={i}>
          <div><span>{e.type}</span><strong>{e.name}</strong></div>
          <dl>{e.lines.map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
        </article>:<div className="mp-mini-slip mp-empty-slot" key={i}><Icon name="file" size={30}/><span>{i+1}번 증거 놓기</span></div>;
      })}
    </div>
    <p className="mp-relation" data-linked={!!linked||undefined} role="status">
      {linked?<><Icon name="check"/> {linked}</>:draft.compare.length===2?'두 기록을 연결 지을 번호나 표식이 보이는지 확인해 보세요. 직접 맞는 짝을 찾아야 합니다.':'두 개가 놓이면 기록을 함께 읽을 수 있어요.'}
    </p>
    <div className="mp-desk-actions"><Button icon="back" onClick={back}>현장 조사</Button><Button primary icon="next" onClick={report}>수사 보고</Button></div>
  </div>;
}
function ReportDesk({c,draft,updateAnswer,updateProof,submit,result,statusHeading,back,compare,revealHint}) {
  const saved=c.clues.filter(e=>draft.found.includes(e.id));
  return <form className="mp-desk mp-report" onSubmit={submit}>
    <div className="mp-desk-title"><span className="mp-eyebrow">NIGHT SHIFT DISPATCH</span><h3>{c.id==='signal'?'마지막 송신표':'사건 보고서'}</h3><p>각 질문의 결론 하나와 그 결론을 직접 뒷받침하는 증거 두 개를 선택하세요.</p></div>
    <div className="mp-report-grid">{c.findings.map((f,i)=>{
      const own=result?.result.find(r=>r.id===f.id),pair=draft.proof[f.id]||[];
      return <fieldset key={f.id} className="mp-finding" data-mp-finding={f.id} data-state={own?.kind}>
        <legend><span>{String(i+1).padStart(2,'0')}</span>{f.question}</legend>
        <div className="mp-options">
          {f.options.map(o=><label key={o.id} className="mp-option">
            <input type="radio" name={`mp-answer-${f.id}`} value={o.id} checked={draft.answers[f.id]===o.id} onChange={()=>updateAnswer(f.id,o.id)}/>
            <span>{o.label}</span>
          </label>)}
        </div>
        <p className="mp-prooftitle">{f.proofPrompt} <small>{pair.length}/2</small></p>
        {saved.length?<div className="mp-proof" role="group" aria-label={`질문 ${i+1}의 근거`}>
          {saved.map(e=><button key={e.id} type="button" data-mp-proof={e.id} aria-pressed={pair.includes(e.id)} onClick={()=>updateProof(f.id,e.id)}>
            <Icon name={pair.includes(e.id)?'check':'file'} size={14}/>{e.name}
          </button>)}
        </div>:<p className="mp-proof-empty">현장에서 먼저 증거를 조사하세요.</p>}
        {pair.length>=2&&<p className="mp-replace-tip">다른 증거를 고르면 먼저 놓은 증거가 빠집니다.</p>}
        {own&&<p className="mp-verdict" role="status"><Icon name={own.kind==='verified'?'check':'hint'} size={18}/>{own.message}</p>}
      </fieldset>;
    })}</div>
    {result&&!result.passed&&<p ref={statusHeading} tabIndex={-1} className="mp-report-status">아직 보고서를 봉인할 수 없어요. 질문별 확인 사항을 읽어보세요.</p>}
    <div className="mp-hints">
      <Button icon="hint" onClick={revealHint} disabled={draft.hints>=c.hints.length}>{draft.hints>=c.hints.length?'힌트를 모두 확인함':draft.hints?'다음 힌트 보기':'힌트 보기'}</Button>
      {draft.hints>0&&<ol aria-label="수사 힌트">{c.hints.slice(0,draft.hints).map(hint=><li key={hint}>{hint}</li>)}</ol>}
    </div>
    <div className="mp-desk-actions">
      <Button icon="back" onClick={back}>현장 조사</Button>
      <Button icon="compare" onClick={compare}>증거 대조</Button>
      <button className="mp-button mp-button-primary" type="submit"><Icon name="seal"/><span>{c.id==='signal'?'신호 송신':'보고서 봉인'}</span></button>
    </div>
  </form>;
}
function Result({c,index,next,toHome,heading}) {
  const last=index===CASES.length-1;
  return <main className="mp-wrap mp-result">
    <section className="mp-cover mp-end-cover" aria-hidden="true"><CoverArt variant={c.id} ending={last}/><div className="mp-end-art-label">MOONBRIDGE · {c.time}</div></section>
    <section className="mp-endletter">
      <ArrivalSeal/>
      <p className="mp-eyebrow">{last?'DELIVERED · 북부등대':'VERIFIED · 확인 완료'}</p>
      <h1 ref={heading} tabIndex={-1}>{last?'북부등대에 편지가 닿았습니다':'사건을 해결했습니다'}</h1>
      <p>{c.ending}</p>
      <details className="mp-confirmed">
        <summary>봉인한 결론 확인</summary>
        <ol>{c.findings.map(f=><li key={f.id}>{f.relation}</li>)}</ol>
      </details>
      <div className="mp-end-actions"><Button icon={last?'file':'back'} onClick={toHome}>사건 기록철</Button>{!last&&<Button primary icon="next" onClick={next}>다음 사건 수사</Button>}</div>
    </section>
  </main>;
}
function appendPair(current,id){
  return current.includes(id)?current.filter(key=>key!==id):[...current.slice(-1),id];
}
export default function MidnightPost({onBack,onAchievement,onExit,onComplete}){
  const [save,setSave]=useState(readSave),saveRef=useRef(save);
  const [chosen,setChosen]=useState(save.last),[active,setActive]=useState(null),[paper,setPaper]=useState(null);
  const [result,setResult]=useState(null),[ending,setEnding]=useState(false),[announce,setAnnounce]=useState('');
  const heading=useRef(null),evidenceHeading=useRef(null),feedbackHeading=useRef(null),trigger=useRef(null),focusRequest=useRef(null),stageRef=useRef({});
  const {enabled,toggle,play}=usePostSound();
  const c=active==null?null:CASES[active],draft=c?(save.drafts[c.id]||emptyDraft()):null,clue=c?.clues.find(e=>e.id===paper);
  const leave=onBack||onExit;
  function persist(next){
    saveRef.current=next;setSave(next);
    try{localStorage.setItem(SAVE_KEY,JSON.stringify(next));}catch{/* Local storage may be disabled. */}
  }
  function patch(next){
    const s=saveRef.current,d=s.drafts[c.id]||emptyDraft(), value=typeof next==='function'?next(d):next;
    persist({...s,drafts:{...s.drafts,[c.id]:{...d,...value}}});
  }
  function focus(ref,scroll=false){
    focusRequest.current={ref,scroll};
  }
  useLayoutEffect(()=>{
    const req=focusRequest.current;
    if(!req) return;
    focusRequest.current=null;
    const el=req.ref.current;
    if(!el)return;
    el.focus({preventScroll:true});
    if(req.scroll&&(el.getBoundingClientRect().top<0||el.getBoundingClientRect().top>window.innerHeight*.8))el.scrollIntoView({block:'nearest',behavior:'auto'});
  });
  function choose(i){
    setChosen(i);
    if(i<=available(saveRef.current))persist({...saveRef.current,last:i});
    play('page');
  }
  function start(i){
    if(i>available(saveRef.current))return;
    const s=saveRef.current,id=CASES[i].id;
    persist({...s,last:i,drafts:{...s.drafts,[id]:s.drafts[id]||emptyDraft()}});
    focus(heading,true);setChosen(i);setActive(i);setEnding(false);setPaper(null);setResult(null);setAnnounce('');
    play('page');
  }
  function home(){
    focus(heading,true);
    setActive(null);setEnding(false);setPaper(null);setResult(null);setAnnounce('');
    play('page');
  }
  function mode(tab, fromDesk=false){
    if(fromDesk)focus({current:stageRef.current[tab]},true);
    patch({tab});setPaper(null);setResult(null);setAnnounce('');
    play('page');
  }
  function inspect(e,button){
    const prev=saveRef.current.drafts[c.id]||emptyDraft();
    if(!prev.found.includes(e.id)){
      patch({found:[...prev.found,e.id]});
      setAnnounce(e.name+' 증거를 수첩에 넣었습니다.');
      play('pin');
    } else play('page');
    trigger.current=button;
    focus(evidenceHeading,true);setPaper(e.id);
    if(paper===e.id&&evidenceHeading.current){
      focusRequest.current=null;
      evidenceHeading.current.focus();
    }
  }
  function closeEvidence(){
    setPaper(null);
    if(trigger.current?.isConnected)trigger.current.focus({preventScroll:true});
  }
  function selectCompare(id){
    const pair=appendPair(saveRef.current.drafts[c.id].compare,id);
    patch({compare:pair});play(comparison(c,pair)?'match':'page');
  }
  function submit(event){
    event.preventDefault();
    const s=saveRef.current,verdict=verify(c,s.drafts[c.id]);
    setResult(verdict);
    if(!verdict.passed){
      focus(feedbackHeading,true);play('wait');return;
    }
    const solved=s.solved.includes(c.id)?s.solved:[...s.solved,c.id];
    const drafts={...s.drafts};delete drafts[c.id];
    persist({...s,solved,drafts});
    if(solved.length===CASES.length&&s.solved.length!==CASES.length)(onAchievement||onComplete)?.('midnightpost');
    focus(heading,true);setEnding(true);setAnnounce('');
    play(solved.length===CASES.length?'arrival':'seal');
  }
  function goToScene(i){patch({scene:i});setPaper(null);setAnnounce('');play('page');}
  return <div className="mp-game" data-mp-mode={c?(ending?'ending':draft.tab):'home'}
    onKeyDown={event=>{if(event.key==='Escape'&&clue&&!ending){event.preventDefault();event.stopPropagation();closeEvidence();}}}>
    <header className="mp-toolbar">
      <div className="mp-toolbar-in">
        <Button icon="back" onClick={leave}><span className="mp-map-text">하늘섬 지도</span></Button>
        <div className="mp-brand"><Icon name="seal" size={23}/><div><strong>{space}</strong><small>{stationLocale}</small></div></div>
        <Button square icon={enabled?'sound':'quiet'} aria-pressed={enabled} aria-label="효과음" title={enabled?'효과음 끄기':'효과음 켜기'} onClick={toggle}/>
      </div>
    </header>
    <p className="mp-sr" role="status">{announce}</p>
    {!c?<CampaignHome selected={chosen} setSelected={choose} save={save} start={start} heading={heading}/>:
      ending?<Result c={c} index={active} next={()=>start(active+1)} toHome={home} heading={heading}/>:
      <main className="mp-wrap mp-case">
        <div className="mp-case-head">
          <div>
            <p className="mp-eyebrow">FILE {c.number} <span>· {c.time} · {c.label}</span></p>
            <h1 ref={heading} tabIndex={-1}>{c.title}</h1>
            <p>{c.brief}</p>
          </div>
          <Button icon="file" onClick={home}>사건 기록철</Button>
        </div>
        <nav className="mp-stages" aria-label="수사 단계">
          {stageLabels.map(([id,icon,label],i)=><button key={id} type="button" ref={el=>{stageRef.current[id]=el;}} data-mp-stage={id} aria-pressed={draft.tab===id} onClick={()=>mode(id)}>
            <Icon name={icon} size={20}/><span><small>0{i+1}</small> {label}</span>{id==='scene'&&<b aria-label={`증거 ${draft.found.length}개 수집`}>{draft.found.length}/{c.clues.length}</b>}
          </button>)}
        </nav>
        {draft.tab==='scene'?<div className="mp-workspace">
          <Scene c={c} draft={draft} open={paper} inspect={inspect} setScene={goToScene}/>
          <EvidenceIndex c={c} draft={draft} clue={clue} panelHeading={evidenceHeading} inspect={inspect} closeEvidence={closeEvidence}/>
        </div>:draft.tab==='compare'?<ComparisonDesk c={c} draft={draft} select={selectCompare} back={()=>mode('scene',true)} report={()=>mode('report',true)}/>:
          <ReportDesk c={c} draft={draft} result={result} statusHeading={feedbackHeading} back={()=>mode('scene',true)} compare={()=>mode('compare',true)} submit={submit}
            updateAnswer={(id,value)=>{patch(d=>({answers:{...d.answers,[id]:value}}));setResult(null);}}
            updateProof={(id,value)=>{patch(d=>({proof:{...d.proof,[id]:appendPair(d.proof[id]||[],value)}}));setResult(null);}}
            revealHint={()=>{patch({hints:Math.min(c.hints.length,draft.hints+1)});play('page');}}/>}
      </main>}
    <footer className="mp-footer">
      <span><Icon name="seal" size={15}/> 하늘섬 우편국 · 야간 근무 기록</span>
      <span>수사 기록은 이 기기에 저장됩니다</span>
    </footer>
  </div>;
}
