import React,{useEffect,useRef,useState} from 'react'
import { CHAPTERS,MODULES,SAVE_KEY,advance,checkpoint,clamp,createFlight,initialSave,readSave,resizeFlight,snapshot } from './engine.js'
import { paintFlight } from './paint.js'
import { makeSound } from './sound.js'
import './windward.css'

const labels={
  left:['ArrowLeft','KeyA'],right:['ArrowRight','KeyD'],up:['ArrowUp','KeyW'],down:['ArrowDown','KeyS'],
  fire:['Space','KeyJ'],dash:['ShiftLeft','ShiftRight','KeyK']
}
const tracked=new Set(Object.values(labels).flat())
const num=i=>String(i).padStart(2,'0')
const initialInput=()=>({keys:new Set(),move:{x:0,y:0},fire:false,dash:false,triggerFire:false,triggerDash:false})
function load(){
  try{return readSave(window.localStorage.getItem(SAVE_KEY))}catch{return initialSave()}
}
function saveLocal(s){
  try{window.localStorage.setItem(SAVE_KEY,JSON.stringify(s));return true}catch{return false}
}
function hint(phase){
  return phase==='lost'?'체크포인트에서 다시 출발할 수 있습니다.':phase==='pause'?'비행을 재개하거나 작업실로 돌아갈 수 있습니다.':''
}
function Icon({name,size=20}){
  const d={
    close:'M6 6l12 12M18 6L6 18',sound:'M4 9h4l4-4v14l-4-4H4zM16 9c2.2 1.6 2.2 4.4 0 6m2-8c3.5 2.7 3.5 7.3 0 10',
    mute:'M4 9h4l4-4v14l-4-4H4zM16 9l5 6m0-6l-5 6',pause:'M9 5v14m6-14v14',
    map:'M3 7l6-3 6 3 6-3v13l-6 3-6-3-6 3zm6-3v13m6-10v13',
    wind:'M2 9h12c4.9 0 4.9-5 1-5-1.4 0-2.6.8-2.7 2m-9 6h16c3.6 0 3.6 5 .3 5-1.6 0-2.3-.6-2.7-1.5m-14-.5h6c3 0 3 4 0 4',
    charge:'M13 2L5 13h6l-1 9 9-12h-7z',shield:'M12 2l8 4v6c0 4.4-3.6 8.3-8 10-4.4-1.7-8-5.6-8-10V6z',
    arrow:'M4 12h15m-6-6l6 6-6 6',target:'M10 3h4m7 7v4m-7 7h-4m-7-7v-4M12 7v10m-5-5h10'
  }
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d[name]}/></svg>
}
function Button({children,secondary=false,...props}){
  return <button className={'ww-button'+(secondary?' ww-button--quiet':'')} {...props}>{children}</button>
}
function Route({chapter,won=false}){
  return <ol className="ww-route" aria-label="캠페인 항로">
    {CHAPTERS.map((c,i)=><li key={c.type} aria-current={!won&&i===chapter?'step':undefined} data-status={won||i<chapter?'done':i===chapter?'active':'locked'}>
      <span className="ww-route-index">{won||i<chapter?'✓':num(i+1)}</span><span>{c.name}</span>
    </li>)}
  </ol>
}
function ControlsHint(){
  return <div className="ww-keys" aria-label="키보드 조작">
    <span><kbd>WASD</kbd><span>또는</span><kbd>↑↓←→</kbd> 이동</span>
    <span><kbd>Space</kbd> 펄스</span><span><kbd>Shift</kbd> 돌진</span>
  </div>
}
function Joystick({input}){
  const ref=useRef(null),pointer=useRef(null),[xy,setXY]=useState([0,0])
  function drag(e){
    if(pointer.current!==e.pointerId)return
    const b=ref.current.getBoundingClientRect(),x=(e.clientX-b.left-b.width/2)/(b.width*.39),y=(e.clientY-b.top-b.height/2)/(b.height*.39)
    const d=Math.max(1,Math.hypot(x,y)),nx=x/d,ny=y/d
    input.current.move={x:Math.abs(nx)>.11?nx:0,y:Math.abs(ny)>.11?ny:0};setXY([nx*29,ny*29])
  }
  function down(e){
    if(pointer.current!==null)return
    e.preventDefault();pointer.current=e.pointerId;ref.current.setPointerCapture(e.pointerId);drag(e)
  }
  function end(e){
    if(pointer.current!==e.pointerId)return
    pointer.current=null;input.current.move={x:0,y:0};setXY([0,0])
  }
  return <div ref={ref} className="ww-stick" role="img" aria-label="터치 이동 조이스틱" onPointerDown={down} onPointerMove={drag} onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end}>
    <span className="ww-stick-ring"/><span className="ww-stick-dot" style={{transform:'translate('+xy[0]+'px,'+xy[1]+'px)'}}/><span className="ww-stick-ticks">⌖</span>
  </div>
}
function TouchControls({input,hud}){
  function handlers(key){
    const trigger=key==='fire'?'triggerFire':'triggerDash'
    const up=()=>{input.current[key]=false}
    return {onPointerDown:e=>{e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);input.current[key]=true;input.current[trigger]=true},onPointerUp:up,onPointerCancel:up,onLostPointerCapture:up,
      onClick:e=>{if(e.detail===0)input.current[trigger]=true}}
  }
  return <div className="ww-touch">
    <Joystick input={input}/>
    <div className="ww-touch-buttons">
      <button type="button" className="ww-touch-dash" aria-label="돌진" data-cooling={hud.dash>0} {...handlers('dash')}><Icon name="wind" size={21}/><span>{hud.dash>0?hud.dash.toFixed(1)+'초':'돌진'}</span></button>
      <button type="button" className="ww-touch-fire" aria-label="펄스 발사" {...handlers('fire')}><Icon name="target" size={27}/><span>펄스</span></button>
    </div>
  </div>
}
function MeterHud({hud,ch,brief,line,nudge}){
  return <div className="ww-hud">
    <div className="ww-hud-head">
      <div className="ww-location"><span className="ww-eyebrow">항로 {num(hud.chapter+1)} / 03</span><strong>{ch.name}</strong></div>
      <div className="ww-instrument">
        <div className="ww-durability" aria-label={'내구도 '+hud.hp+' / '+hud.maxHp} data-hp={hud.hp}>
          <Icon name="shield" size={16}/><span className="ww-hull">{Array.from({length:hud.maxHp},(_,i)=><i key={i} data-on={i<hud.hp}/>)}</span>
        </div>
        <div className="ww-energy" aria-label={'펄스 에너지 '+hud.energy+'%'} data-energy={hud.energy}>
          <Icon name="charge" size={14}/><span className="ww-meter"><i style={{width:hud.energy+'%'}}/></span><span>{hud.energy}</span>
        </div>
      </div>
    </div>
    <div className="ww-travel">
      <div className="ww-travel-label"><span>{hud.boss?ch.boss:'항로 탐색'}</span><span>{hud.boss?'수호체 '+hud.boss.hp+' / '+hud.boss.maxHp:Math.floor(hud.travel*100)+'%'}</span></div>
      <div className={'ww-meter ww-meter--travel'+(hud.boss?' ww-meter--boss':'')} role="progressbar" aria-label={hud.boss?'수호체 내구도':'항로 탐색'} aria-valuenow={hud.boss?Math.round(hud.boss.hp/hud.boss.maxHp*100):Math.floor(hud.travel*100)}>
        <i style={{width:(hud.boss?hud.boss.hp/hud.boss.maxHp:hud.travel)*100+'%'}}/>
      </div>
    </div>
    {brief&&<div className="ww-brief"><span>{line}</span><small>{nudge}</small></div>}
  </div>
}
export default function Windward({onExit,onComplete}){
  const [saved,setSaved]=useState(initialSave),[phase,setPhase]=useState('home'),[hud,setHud]=useState(null)
  const [stored,setStored]=useState(true),[muted,setMuted]=useState(false),[brief,setBrief]=useState(''),[confirmRestart,setConfirmRestart]=useState(false)
  const screen=useRef(null),canvas=useRef(null),pane=useRef(null),phaseRef=useRef('home'),savedRef=useRef(initialSave())
  const sim=useRef(null),size=useRef({w:1100,h:620}),input=useRef(initialInput()),audio=useRef(null),onExitRef=useRef(onExit),onCompleteRef=useRef(onComplete)
  const captionUntil=useRef(0)
  onExitRef.current=onExit;onCompleteRef.current=onComplete
  const previewChapter=phase==='won'?2:saved.chapter
  const ch=CHAPTERS[hud?.chapter??previewChapter]
  const running=phase==='flight'
  const exit=()=>onExitRef.current?.()
  function setMode(p){
    phaseRef.current=p;setPhase(p);input.current=initialInput()
  }
  function start(next=savedRef.current){
    const {w,h}=size.current
    sim.current=createFlight(next,w,h);setHud(snapshot(sim.current))
    audio.current?.init();audio.current?.reset()
    captionUntil.current=5.5;setBrief('launch');setConfirmRestart(false);setMode('flight')
  }
  function resume(){audio.current?.init();setMode('flight')}
  function persist(next){
    savedRef.current=next;setSaved(next);setStored(saveLocal(next))
  }
  function reset(){const next=initialSave();persist(next);start(next)}
  function fit(id){
    if(phaseRef.current!=='cleared'||!sim.current)return
    const next=checkpoint(sim.current,id)
    if(!next)return
    persist(next);setMode('dispatch')
  }
  function toggleAudio(){
    const next=!muted
    setMuted(next);audio.current?.mute(next);if(!next)audio.current?.init()
    try{localStorage.setItem(SAVE_KEY+'-quiet',next?'1':'0')}catch{}
  }
  useEffect(()=>{
    const restored=load()
    savedRef.current=restored;setSaved(restored)
    audio.current=makeSound()
    try{const value=localStorage.getItem(SAVE_KEY+'-quiet')==='1';setMuted(value);audio.current.mute(value)}catch{}
    const el=canvas.current,ctx=el?.getContext('2d',{alpha:false})
    if(!ctx)return ()=>audio.current?.close()
    let id,last=0,hudAt=0,active=0,dim,briefRef=''
    const media=window.matchMedia('(prefers-reduced-motion: reduce)')
    function frame(now){
      id=requestAnimationFrame(frame)
      const speed=Math.min(.045,(now-(last||now))/1000)
      last=now
      const w0=el.clientWidth,h0=el.clientHeight
      if(!w0||!h0)return
      const dpr=Math.min(1.65,window.devicePixelRatio||1)
      const pixelW=Math.round(w0*dpr),pixelH=Math.round(h0*dpr)
      if(pixelW!==el.width||pixelH!==el.height){el.width=pixelW;el.height=pixelH}
      const phase=phaseRef.current,game=sim.current
      const w=clamp(w0,485,1400),h=clamp(h0,360,850)
      size.current={w,h}
      if(game)resizeFlight(game,w,h)
      if(phase==='flight'&&game&&game.status==='running'){
        const v=input.current,pressed=name=>labels[name].some(k=>v.keys.has(k))
        const x=(pressed('right')?1:0)-(pressed('left')?1:0)+v.move.x,y=(pressed('down')?1:0)-(pressed('up')?1:0)+v.move.y
        advance(game,{x,y,fire:pressed('fire')||v.fire||v.triggerFire,dash:pressed('dash')||v.dash||v.triggerDash},speed)
        v.triggerFire=false;v.triggerDash=false
        for(const e of game.events.splice(0)){
          audio.current?.play(e.type)
          if(e.type==='boss'){captionUntil.current=game.time+3.3;briefRef='guardian';setBrief('guardian')}
        }
        if(game.time>captionUntil.current&&briefRef!==''){briefRef='';setBrief('')}
        if(game.time>captionUntil.current&&captionUntil.current!==-1){captionUntil.current=-1;setBrief('')}
        audio.current?.music(game.clock,game.chapter,!!game.boss)
        if(now>hudAt||game.status!=='running'){hudAt=now+65;setHud(snapshot(game))}
        if(game.status==='lost'){setBrief('');setMode('lost')}
        else if(game.status==='cleared'){
          setBrief('')
          if(game.chapter===CHAPTERS.length-1){
            const next=checkpoint(game)
            persist(next);setMode('won');onCompleteRef.current?.()
          }else setMode('cleared')
        }
      }else if(phase==='home'||phase==='dispatch'||phase==='won'){
        active+=speed
      }

      const shown=['flight','pause','lost','cleared'].includes(phase)?game:null
      const identity=shown?shown.chapter:phase==='won'?2:savedRef.current.chapter
      const frozen=phase==='pause'||phase==='lost'||phase==='cleared'
      const key=frozen?phase+':'+w+':'+h+':'+dpr:null
      if(!key||key!==dim){
        ctx.setTransform(pixelW/w,0,0,pixelH/h,0,0)
        paintFlight(ctx,w,h,shown,shown?shown.clock:active,identity,media.matches)
      }
      dim=key
    }
    id=requestAnimationFrame(frame)

    return ()=>{cancelAnimationFrame(id);audio.current?.close()}
  },[])
  useEffect(()=>{
    if(phase==='flight'){screen.current?.focus({preventScroll:true});return}
    const node=pane.current?.querySelector('[data-primary]')
    node?.focus({preventScroll:true})
  },[phase])
  useEffect(()=>{
    function down(e){
      const p=phaseRef.current
      if(e.code==='Escape'){
        e.preventDefault()
        if(e.repeat)return
        if(p==='flight')setMode('pause')
        else if(p==='pause')resume()
        else onExitRef.current?.()
        return
      }
      if(p==='flight'&&(e.code==='KeyP'||(tracked.has(e.code)&&!(e.target instanceof HTMLElement&&e.target.tagName==='BUTTON'&&e.code==='Space')))){
        e.preventDefault()
        if(e.code==='KeyP'){if(!e.repeat)setMode('pause')}
        else input.current.keys.add(e.code)
      } else if(p==='pause'&&e.code==='KeyP'){
        e.preventDefault();if(!e.repeat)resume()
      }
    }
    function up(e){input.current.keys.delete(e.code)}
    function blur(){if(phaseRef.current==='flight')setMode('pause');else input.current=initialInput()}
    function hidden(){if(document.hidden)blur()}
    window.addEventListener('keydown',down);window.addEventListener('keyup',up);window.addEventListener('blur',blur)
    document.addEventListener('visibilitychange',hidden)
    return()=>{window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);window.removeEventListener('blur',blur);document.removeEventListener('visibilitychange',hidden)}
  },[])
  const metaLabel=phase==='won'?'비행 기록':phase==='dispatch'?'다음 항로':phase==='home'?'비행 준비':phase==='lost'?'구조 신호':'항로 임무'
  return (
    <section className="ww" tabIndex={-1} ref={screen} data-phase={phase} style={{'--ww-accent':ch.color}}>
      <div className="ww-stage">
        <canvas ref={canvas} aria-hidden="true"/>
        <div className="ww-field-frame" aria-hidden="true"/>
      </div>
      <header className="ww-top">
        <div className="ww-mark"><span aria-hidden="true"><Icon name="wind" size={21}/></span><div><b>WINDWARD</b><small>ERSIONE FLIGHT DIVISION</small></div></div>
        <div className="ww-top-buttons">
          <button type="button" aria-label={muted?'소리 켜기':'소리 끄기'} title={muted?'소리 켜기':'소리 끄기'} onClick={toggleAudio}><Icon name={muted?'mute':'sound'}/></button>
          {running&&<button type="button" aria-label="일시정지" title="일시정지 (P)" onClick={()=>setMode('pause')}><Icon name="pause"/></button>}
          <button type="button" aria-label="게임 닫기" title="게임 닫기" onClick={exit}><Icon name="close"/></button>
        </div>
      </header>
      {hud&&['flight','pause','lost','cleared'].includes(phase)&&
        <MeterHud hud={hud} ch={ch} brief={running&&brief} line={brief==='guardian'?ch.boss+' 출현':ch.objective} nudge={brief==='guardian'?'수호체의 빛나는 핵을 펄스로 조준하세요.':ch.tip}/>}
      {running&&hud&&<>
        <div className="ww-flight-footer">
          <div className="ww-telemetry"><span><i aria-hidden="true">◆</i> 신호석 <b>{hud.signals}</b></span><span>점수 <b>{hud.score.toLocaleString('ko-KR')}</b></span>
            {hud.inDraft&&<span className="ww-draft">상승기류 충전 중</span>}</div>
          <div className="ww-desktop-controls"><ControlsHint/><span className="ww-dash-light" data-cooling={hud.dash>0}>{hud.dash>0?'돌진 '+hud.dash.toFixed(1)+'초':'돌진 준비'}</span></div>
        </div>
        <TouchControls input={input} hud={hud}/>
      </>}
      {!running&&<div ref={pane} className={'ww-menu ww-menu--'+phase}>
        <div className="ww-menu-inner">
        {phase==='home'?<>
          <div className="ww-eyebrow"><i/> CLOUD ATLAS <span className="ww-divider"/> 캠페인 · 3개 항로</div>
          <h1>바람의 항로</h1>
          <p className="ww-lede">꺼진 등대를 따라 구름 너머로.<br/>돛을 펼치고 세 섬의 항로를 다시 이어 보세요.</p>
          <div className="ww-home-brief"><Icon name="map" size={17}/><span>{saved.won?'항로 복구 완료':saved.chapter>0?'체크포인트 · '+CHAPTERS[saved.chapter].name:'첫 비행 · 새벽 연안'}</span></div>
          <div className="ww-actions">
            <Button data-primary onClick={()=>saved.won?setMode('won'):start()}>{saved.won?'비행 기록 보기':saved.chapter>0?'이어서 비행':'비행 시작'}<Icon name="arrow" size={19}/></Button>
            {saved.chapter>0&&<Button secondary onClick={()=>setConfirmRestart(v=>!v)}>처음부터</Button>}
          </div>
          {confirmRestart&&<div className="ww-confirm"><span>저장된 항로 기록을 지우고 새로 시작할까요?</span><Button secondary onClick={reset}>새 비행 시작</Button></div>}
          <Route chapter={saved.chapter} won={saved.won}/>
          <div className="ww-onboarding">
            <ControlsHint/><p className="ww-touch-hint">왼쪽 조이스틱으로 이동 · 오른쪽에서 펄스와 돌진</p>
            <p>신호석은 에너지를 채우고, 8개를 모으면 내구도가 1칸 회복됩니다.</p>
          </div>
        </>:phase==='cleared'?<>
          <div className="ww-eyebrow"><i/> 항로 {num(hud.chapter+1)} 개방</div>
          <h2>{ch.name} 복구</h2>
          <p>정비소에 도착했습니다. 다음 항로에 가져갈 개조를 하나 고르세요.</p>
          <div className="ww-modules">
            {MODULES.map((m,i)=><button type="button" key={m.id} data-primary={i===0?'':undefined} onClick={()=>fit(m.id)}><span aria-hidden="true">{m.icon}</span><strong>{m.name}</strong><small>{m.text}</small></button>)}
          </div>
          <Route chapter={hud.chapter+1}/>
        </>:phase==='dispatch'?<>
          <div className="ww-eyebrow"><i/> {stored?'체크포인트 저장됨':'이번 세션에서 이어서 비행'} · 항로 {num(saved.chapter+1)}</div>
          <h2>{CHAPTERS[saved.chapter].name}</h2>
          <p>{CHAPTERS[saved.chapter].dispatch}</p>
          <p className="ww-note">{CHAPTERS[saved.chapter].tip}</p>
          <div className="ww-actions"><Button data-primary onClick={()=>start()}>다음 항로 출발 <Icon name="arrow" size={19}/></Button><Button secondary onClick={exit}>작업실로</Button></div>
          <Route chapter={saved.chapter}/>
        </>:phase==='won'?<>
          <div className="ww-eyebrow"><i/> SIGNAL RESTORED · 03 / 03</div>
          <h2>세 섬에 다시 빛이 켜졌습니다</h2>
          <p>등대가 하나씩 응답합니다. 오늘부터 이 하늘의 비행사들은 당신이 다시 그린 항로를 따라 날게 됩니다.</p>
          <div className="ww-final-score"><span>최종 점수 <b>{saved.score.toLocaleString('ko-KR')}</b></span><span>회수한 신호석 <b>{saved.signals}</b></span></div>
          <Route chapter={2} won/>
          <div className="ww-actions"><Button data-primary onClick={exit}>작업실로 돌아가기 <Icon name="arrow" size={19}/></Button><Button secondary onClick={()=>setConfirmRestart(v=>!v)}>새 비행</Button></div>
          {confirmRestart&&<div className="ww-confirm"><span>완료 기록을 지우고 새로 시작할까요?</span><Button secondary onClick={reset}>새 비행 시작</Button></div>}
        </>:<>
          <div className="ww-eyebrow"><i/> {metaLabel} · {ch.name}</div>
          <h2>{phase==='pause'?'잠시 착륙':'비행 중단'}</h2>
          <p>{hint(phase)}</p>
          <div className="ww-actions">
            <Button data-primary onClick={phase==='pause'?resume:()=>start()}>{phase==='pause'?'비행 재개':'다시 비행'}<Icon name="arrow" size={19}/></Button>
            <Button secondary onClick={exit}>작업실로</Button>
          </div>
          <ControlsHint/>
        </>}
        </div>
      </div>}
      {phase==='home'&&<div className="ww-art-caption" aria-hidden="true"><span>01—03</span> CLOUD ATLAS <span>◆</span> FLIGHT TERRITORY</div>}
    </section>
  )
}
