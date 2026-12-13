import React,{useEffect,useMemo,useRef,useState} from 'react';
import {LEVELS,REGIONS,SAVE_KEY,decodeSave,unlockedLevel,rotate,evaluate,hintFor,medalFor} from './engine.js';
import {MapArt,NODES,TileArt,HerbArt} from './Art.jsx';
import './garden.css';

const pad=n=>String(n).padStart(2,'0');
const roman=['I','II','III','IV'];
const objects={sun:'별빛 샘',spring:'빗물 샘',pipe:'물길',bridge:'유리 교차로',bendBridge:'접힌 교차로',gate:'수문',beacon:'봉인석',bloom:'봉오리',lunar:'쌍봉오리'};
const dirs=['위','오른쪽','아래','왼쪽'];
const noteFreq={click:[420],bloom:[523,659,784],win:[392,523,659,784,1047],undo:[307],enter:[330,440],hint:[587,698]};
const icons={exit:'×',sound:'♪',mute:'♩',help:'?',pause:'Ⅱ',back:'←',next:'→',undo:'↶',retry:'⟳',hint:'✧',reverse:'↺',rotate:'↻',lock:'◇'};

function labelFor(t,f) {
  const kind=objects[t.kind]||'빈 땅';
  const directions=f.channels.map(c=>dirs.filter((_,i)=>c.mask&(1<<i)).join('·')).join(' / ');
  const status=f.mix?'넘침':f.bloom?'개화':t.gate?(f.open?'수문 열림':'수문 닫힘'):f.lit===1?'별빛 흐름':f.lit===2?'빗물 흐름':'';
  return [t.y+1+'행 '+(t.x+1)+'열',kind,t.anchored?'고정':'',directions,status].filter(Boolean).join(', ');
}
function Btn({icon,children,quiet,...props}) {
  return <button type="button" className={'sg-btn'+(quiet?' sg-btn-quiet':'')} {...props}><span className="sg-btn-icon" aria-hidden="true">{icons[icon]}</span>{children&&<span>{children}</span>}</button>;
}
function Stars({count}) {
  return <span className="sg-medals" role="img" aria-label={'꽃잎 별 '+count+'개'}>{[1,2,3].map(n=><span className={n<=count?'sg-medal-on':''} key={n}>✦</span>)}</span>;
}
function tone(player,enabled,name) {
  if(!enabled)return;
  const Audio=window.AudioContext||window.webkitAudioContext;
  if(!Audio)return;
  try {
    const a=player.current||new Audio(); player.current=a;
    if(a.state==='suspended')void a.resume().catch(()=>{});
    noteFreq[name].forEach((hz,i)=>{
      const o=a.createOscillator(),g=a.createGain(),t=a.currentTime+i*.076;
      o.type=i%2?'triangle':'sine';o.frequency.value=hz;
      g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(name==='click'?.04:.074,t+.023);
      g.gain.exponentialRampToValueAtTime(.001,t+.25);
      o.connect(g).connect(a.destination);o.start(t);o.stop(t+.27);
    });
  }catch{ /* play without sound when unavailable */ }
}
export default function Garden({onExit,onComplete}) {
  const [save,setSave]=useState(()=>{
    try{return decodeSave(window.localStorage.getItem(SAVE_KEY));}catch{return decodeSave(null);}
  });
  const saved=useRef(save);saved.current=save;
  const [selected,setSelected]=useState(()=>unlockedLevel(save));
  const [id,setId]=useState(null);
  const [round,setRound]=useState({rotations:[],moves:0,history:[]});
  const [overlay,setOverlay]=useState(null),[win,setWin]=useState(null);
  const [focus,setFocus]=useState(0),[hint,setHint]=useState(null),[notice,setNotice]=useState('');
  const player=useRef(null),view=useRef(null),tileRefs=useRef({}),panel=useRef(null),lastFocus=useRef(null);
  const level=id?LEVELS[id-1]:null, pick=LEVELS[selected-1], region=REGIONS[(level||pick).region];
  const result=useMemo(()=>level?evaluate(level,round.rotations):null,[level,round.rotations]);
  const available=unlockedLevel(save), completed=Object.keys(save.best).length;
  const petals=LEVELS.reduce((sum,l)=>sum+(l.id in save.best?medalFor(l,save.best[l.id]):0),0);
  const play=name=>tone(player,saved.current.sound,name);
  function persist(next) {
    saved.current=next;setSave(next);
    try{window.localStorage.setItem(SAVE_KEY,JSON.stringify(next));}catch{ /* play continues */ }
  }
  function draft(next){
    const s=saved.current;persist({...s,drafts:{...s.drafts,[id]:{rotations:next.rotations,moves:next.moves}}});
  }
  function start(nextId) {
    if(nextId>unlockedLevel(saved.current))return;
    const l=LEVELS[nextId-1],d=saved.current.drafts[nextId],rotations=d?.rotations||l.start;
    setRound({rotations,moves:d?.moves||0,history:[]});
    setFocus(hintFor(l,rotations)?.i??l.tiles.find(t=>!t.anchored&&t.period>1).i);
    setId(nextId);setSelected(nextId);setWin(null);setOverlay(null);setHint(null);setNotice('');play('enter');
  }
  function map() {
    if(id)setSelected(win&&id<LEVELS.length?id+1:id);
    setId(null);setWin(null);setOverlay(null);setHint(null);setNotice('');
  }
  function turn(i,dir=1){
    if(!level||overlay||win)return;
    const rotations=rotate(level,round.rotations,i,dir);
    if(rotations===round.rotations)return;
    const next={rotations,moves:round.moves+1,history:[...round.history.slice(-119),{rotations:round.rotations,moves:round.moves}]};
    const value=evaluate(level,rotations);
    setRound(next);setFocus(i);setHint(null);setNotice('');
    if(!value.solved){draft(next);play(value.blooming>result.blooming?'bloom':'click');return;}
    const s=saved.current,old=s.best[id],best={...s.best,[id]:Math.min(old??Infinity,next.moves)};
    const drafts={...s.drafts};delete drafts[id];
    persist({...s,best,drafts});
    const finale=Object.keys(best).length===LEVELS.length;
    setWin({steps:next.moves,medal:medalFor(level,next.moves),record:old===undefined||next.moves<old,finale:id===LEVELS.length&&finale});
    play('win');
    if(finale&&Object.keys(s.best).length<LEVELS.length)onComplete?.();
  }
  function undo(){
    if(!round.history.length||overlay||win)return;
    const next={...round.history.at(-1),history:round.history.slice(0,-1)};
    setRound(next);draft(next);setHint(null);setNotice('한 수 되돌렸어요.');play('undo');
  }
  function reset(){
    const next={rotations:level.start,moves:0,history:[]};
    setRound(next);draft(next);setOverlay(null);setWin(null);setHint(null);setNotice('처음 배치로 돌아왔어요.');
    setFocus(hintFor(level,level.start)?.i??0);
  }
  function requestHint() {
    const h=hintFor(level,round.rotations,result);
    if(!h)return;
    setHint(h);setFocus(h.i);play('hint');
    setNotice((h.y+1)+'행 '+(h.x+1)+'열의 반짝이는 타일을 '+(h.dir===1?'시계':'반시계')+' 방향으로 '+h.turns+'번 돌려 보세요.');
  }
  useEffect(()=>()=>{if(player.current)void player.current.close().catch(()=>{});},[]);
  useEffect(()=>{
    const frame=requestAnimationFrame(()=>{
      view.current?.scrollTo({top:0});
      if(id)tileRefs.current[focus]?.focus({preventScroll:true});
      else view.current?.querySelector('[data-garden-primary]')?.focus({preventScroll:true});
    });
    return ()=>cancelAnimationFrame(frame);
  },[id]);
  function show(name){lastFocus.current=document.activeElement;setOverlay(name);}
  useEffect(()=>{
    if(overlay||win){panel.current?.querySelector('button')?.focus();return;}
    if(lastFocus.current?.isConnected)lastFocus.current.focus({preventScroll:true});
    lastFocus.current=null;
  },[overlay,win]);
  function rootKeys(e){
    if(e.key==='Escape'){
      e.stopPropagation();e.preventDefault();
      if(win)map();else if(overlay)setOverlay(null);else if(level)show('pause');else onExit?.();
      return;
    }
    if(!level||overlay||win||e.altKey)return;
    if(e.key.toLowerCase()==='z'){e.preventDefault();undo();}
    if(!e.ctrlKey&&!e.metaKey&&e.key.toLowerCase()==='h'){e.preventDefault();requestHint();}
  }
  function boardKeys(e,t){
    if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!e.repeat)turn(t.i,e.shiftKey?-1:1);return;}
    const dir=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].indexOf(e.key);
    if(dir===-1)return;
    e.preventDefault();
    const [dx,dy]=[[0,-1],[1,0],[0,1],[-1,0]][dir];
    let x=t.x+dx,y=t.y+dy;
    while(x>=0&&y>=0&&x<level.w&&y<level.h){
      const i=y*level.w+x;
      if(tileRefs.current[i]){tileRefs.current[i].focus({preventScroll:true});return;}
      x+=dx;y+=dy;
    }
    const eligible=level.tiles.filter(a=>!a.anchored&&a.period>1).map(a=>a.i);
    const i=(eligible.indexOf(t.i)+eligible.length+(dir===1||dir===2?1:-1))%eligible.length;
    tileRefs.current[eligible[i]]?.focus({preventScroll:true});
  }
  function panelKeys(e) {
    if(e.key!=='Tab')return;
    const items=[...panel.current.querySelectorAll('button:not([disabled])')],i=items.indexOf(document.activeElement);
    if(e.shiftKey&&i<=0){e.preventDefault();items.at(-1)?.focus();}
    else if(!e.shiftKey&&i===items.length-1){e.preventDefault();items[0]?.focus();}
  }
  return <div className="sg-game" data-region={(level||pick).region} ref={view} onKeyDown={rootKeys} style={{'--sg-accent':region.tint}}>
    <div className="sg-app" inert={overlay||win?true:undefined}>
      <header className="sg-top">
        <div className="sg-signature"><span className="sg-crest" aria-hidden="true">✺</span><span><b>별빛 정원</b><small>STAR GARDEN</small></span></div>
        <div className="sg-top-actions">
          <Btn quiet icon={save.sound?'sound':'mute'} onClick={()=>{const s={...saved.current,sound:!saved.current.sound};persist(s);tone(player,s.sound,'enter');}} aria-label="효과음" aria-pressed={save.sound}/>
          <Btn quiet icon="help" onClick={()=>show('help')} aria-label="게임 도움말"/>
          {level&&<Btn quiet icon="pause" onClick={()=>show('pause')} aria-label="일시정지"/>}
          <Btn quiet icon="exit" onClick={onExit} aria-label="별빛 정원 닫기"/>
        </div>
      </header>
      {!level?<div className="sg-content sg-campaign">
        <div className="sg-intro">
          <div><p className="sg-kicker">✧ &nbsp; ERSIONE ARCADE / 02</p><h1>별빛 정원</h1><p>끊긴 별빛을 잇고, 잠든 하늘섬에 꽃을 피우세요.</p></div>
          <div className="sg-campaign-count"><span>복원 기록</span><strong>{pad(completed)}<small> / 12 구역</small></strong><span className="sg-campaign-stars">✦ {petals} / 36</span></div>
        </div>
        <div className="sg-map-layout">
          <section className="sg-map-wrap" aria-label="별빛 정원 캠페인 지도">
            <MapArt frontier={available}/><div className="sg-map-label"><span>하늘섬 지도</span><small>가고 싶은 구역을 선택하세요</small></div>
            {LEVELS.map((l,i)=>{
              const [x,y]=NODES[i],done=l.id in save.best,locked=l.id>available;
              return <button type="button" key={l.id} className={'sg-pin'+(done?' sg-pin-done':'')+(locked?' sg-pin-locked':'')+(l.id===selected?' sg-pin-selected':'')}
                style={{left:(x/10)+'%',top:(y/5.58)+'%','--pin-color':REGIONS[l.region].tint}}
                onClick={()=>{setSelected(l.id);play('click');}} aria-pressed={l.id===selected}
                aria-label={pad(l.id)+' '+l.name+(locked?' 잠김':done?' 복원 완료':'')}>
                {locked?<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="11" width="10" height="8" rx="2"/><path d="M9 11V8a3 3 0 0 1 6 0v3"/></svg>:done?'✦':pad(l.id)}
              </button>;
            })}
            <div className="sg-map-coordinates" aria-hidden="true">⟡ &nbsp; THE FLOATING GARDENS</div>
          </section>
          <section className="sg-mission" aria-label="선택한 구역">
            <div className="sg-mission-top"><div className="sg-mission-index"><span>{region.mark}</span> {roman[pick.region]} · {region.name}</div><span className="sg-mission-ordinal">{pad(pick.id)}</span></div>
            <HerbArt/>
            <p className="sg-kicker">RESTORATION {pad(pick.id)} / 12</p>
            <h2>{pick.name}</h2><p className="sg-mission-story">{pick.story}</p>
            {pick.id in save.best&&<div className="sg-best"><Stars count={medalFor(pick,save.best[pick.id])}/><span>최고 기록 {save.best[pick.id]}수</span></div>}
            <button className="sg-primary" data-garden-primary type="button" disabled={pick.id>available} onClick={()=>start(pick.id)}>
              {pick.id>available?'이전 구역부터 복원해 주세요':save.drafts[pick.id]?'이어서 복원하기':pick.id in save.best?'다시 도전하기':'복원 시작'}<span aria-hidden="true">{pick.id>available?'◇':'→'}</span>
            </button>
          </section>
        </div>
        <nav className="sg-chapters" aria-label="장별 구역 선택">
          {REGIONS.map((r,reg)=><div className="sg-chapter" key={r.name} style={{'--chapter-color':r.tint}}>
            <div><span aria-hidden="true">{r.mark}</span><b>{r.name}</b></div>
            {LEVELS.filter(l=>l.region===reg).map(l=><button type="button" aria-label={l.name+' 선택'} aria-pressed={selected===l.id} key={l.id} onClick={()=>setSelected(l.id)}>{l.id in save.best?'✦':pad(l.id)}</button>)}
          </div>)}
        </nav>
      </div>:<div className="sg-content sg-playing">
        <div className="sg-stage-heading"><div>
          <button className="sg-breadcrumb" type="button" onClick={map}>← 하늘섬 지도 <span> / {region.name}</span></button>
          <h1><span aria-hidden="true">{pad(id)}.</span> {level.name}</h1><p>{level.story}</p>
        </div><div className="sg-stage-blooms" role="status" aria-label={'개화 '+result.blooming+'/'+level.bloomTotal}><span>개화</span><strong>{result.blooming}<small> / {level.bloomTotal}</small></strong></div></div>
        <div className="sg-play-layout">
          {id<=2&&<p className="sg-mobile-lesson">{level.lesson}</p>}
          <section className="sg-board-frame" aria-label="퍼즐">
            <div className="sg-board-top"><span><b>✺</b> 복원 구역 {pad(id)}</span><span>{level.w} × {level.h} &nbsp; / &nbsp; <strong data-garden-moves>{round.moves}수</strong></span></div>
            <div className="sg-grid-shell"><div className="sg-grid" role="group" aria-label={'물길 퍼즐 '+level.w+'열 '+level.h+'행'} style={{'--columns':level.w,'--rows':level.h}}>
              {level.tiles.map(t=>{
                const f=result.state[t.i],art=<TileArt tile={t} flow={f} hint={hint?.i===t.i}/>,l=labelFor(t,f);
                const css='sg-tile'+(f.mix?' sg-tile-mix':'')+(hint?.i===t.i?' sg-tile-hint':'')+(f.bloom?' sg-tile-bloom':'')+(focus===t.i?' sg-tile-selected':'');
                if(!t.anchored&&t.period>1)return <button key={t.i} type="button" className={css} data-tile={t.i} ref={el=>{tileRefs.current[t.i]=el;}}
                  tabIndex={focus===t.i?0:-1} aria-label={l} onFocus={()=>setFocus(t.i)} onClick={e=>turn(t.i,e.shiftKey?-1:1)}
                  onKeyDown={e=>boardKeys(e,t)} onContextMenu={e=>{e.preventDefault();turn(t.i,-1);}}>{art}</button>;
                return <div key={t.i} className={css} role={objects[t.kind]?'img':undefined} aria-label={objects[t.kind]?l:undefined}>{art}</div>;
              })}
            </div></div>
            <div className="sg-board-bottom">
              <div className="sg-rotation-buttons"><Btn icon="reverse" onClick={()=>turn(focus,-1)} aria-label="반시계 회전"/><Btn icon="rotate" onClick={()=>turn(focus,1)} aria-label="시계 회전"/></div>
              <div className="sg-board-actions"><Btn icon="undo" onClick={undo} disabled={!round.history.length}>되돌리기</Btn><Btn icon="retry" onClick={()=>round.moves?show('reset'):reset()}>재시작</Btn><Btn icon="hint" onClick={requestHint}>힌트</Btn></div>
            </div>
          </section>
          <aside className="sg-journal" aria-label="복원 노트">
            <p className="sg-kicker">{region.english}</p><h2>복원 노트</h2><p className="sg-lesson">{level.lesson}</p>
            <div aria-live="polite" className={'sg-feedback'+(result.overloads?' sg-feedback-danger':'')}>
              {result.overloads?'⚠ 넘치는 물길 '+result.overloads+'곳'+(notice?' · '+notice:''):notice||'▸ 넘치는 물길 없이 모든 봉오리를 피우세요.'}
            </div>
            <div className="sg-record"><span><i>✦</i> 꽃잎 별 3개</span><strong>{level.par}수 이내</strong></div>
            {id in save.best&&<div className="sg-record"><span>내 최고 기록</span><strong>{save.best[id]}수</strong></div>}
            <div className="sg-legend"><span><i className="sg-dot-light"/>별빛</span><span><i className="sg-dot-water"/>빗물</span><span><i className="sg-dot-mix"/>넘침</span></div>
            <p className="sg-controls">타일 탭 또는 클릭으로 회전<br/>방향키 선택 · Space 회전<br/>Shift + Space 반대 회전 · Z 되돌리기</p>
          </aside>
        </div>
      </div>}
    </div>
    {(overlay||win)&&<div className="sg-overlay" onKeyDown={panelKeys}><section className={'sg-panel'+(win?' sg-win':'')} ref={panel} role="dialog" aria-modal="true" aria-labelledby="sg-panel-title">
      {win?<><span className="sg-panel-badge">{win.finale?'CAMPAIGN COMPLETE':'GARDEN RESTORED'}</span><HerbArt/>
        <h2 id="sg-panel-title">{win.finale?'하늘섬에 별이 돌아왔어요':'정원이 다시 피어났어요'}</h2>
        <p>{win.finale?'모든 정원이 다시 연결됐어요. 별뿌리의 증표를 작업실 여행 기록에 남겼어요.':level.name+' · 모든 봉오리가 피었어요.'}</p>
        <div className="sg-win-stats"><Stars count={win.medal}/><span>{win.steps}수{win.record?' · 최고 기록':''}</span></div>
        <div className="sg-panel-actions">{id<LEVELS.length&&<button type="button" className="sg-primary" onClick={()=>start(id+1)}>다음 구역 <span aria-hidden="true">→</span></button>}
        <Btn icon="back" onClick={map}>지도 보기</Btn><Btn icon="retry" onClick={reset}>다시 도전</Btn></div></>:overlay==='help'?<>
        <span className="sg-panel-badge">FIELD GUIDE</span><h2 id="sg-panel-title">별빛 정원 안내서</h2>
        <ul className="sg-help-list"><li><b>빛과 물.</b> 금색은 별빛 샘과 별빛 꽃, 파란색은 빗물 샘과 빗물 꽃이에요.</li>
        <li><b>교차로.</b> 일반 길에서 섞이면 넘쳐요. 유리 교차로와 접힌 교차로는 두 길을 분리해 줘요.</li>
        <li><b>봉인석과 수문.</b> 같은 문양의 봉인석에 별빛을 보내야 빗물이 수문을 지나가요.</li>
        <li><b>쌍봉오리.</b> 두 방향에서 별빛과 빗물이 각각 도착해야 피어요.</li>
        <li><b>조작.</b> 타일을 눌러 회전해요. 반대로 돌리려면 오른쪽 클릭, Shift+Space 또는 ↺를 사용하세요. Z는 되돌리기, H는 힌트예요.</li></ul>
        <button type="button" className="sg-primary" onClick={()=>setOverlay(null)}>돌아가기</button>
      </>:overlay==='reset'?<>
        <span className="sg-panel-badge">RESET CIRCUIT</span><h2 id="sg-panel-title">처음부터 다시 할까요?</h2>
        <p>이 구역의 진행 중인 배치가 초기화돼요. 복원 기록은 남아요.</p>
        <div className="sg-panel-actions"><button type="button" className="sg-primary" onClick={reset}>처음부터</button><Btn icon="back" onClick={()=>setOverlay(null)}>취소</Btn></div>
      </>:<>
        <span className="sg-panel-badge">REST A LITTLE</span><h2 id="sg-panel-title">잠깐 쉬어가기</h2><p>지금까지 돌린 물길은 이 브라우저에 저장돼요.</p>
        <div className="sg-panel-actions"><button type="button" className="sg-primary" onClick={()=>setOverlay(null)}>계속하기</button><Btn icon="back" onClick={map}>지도 보기</Btn><Btn icon="exit" onClick={onExit}>나가기</Btn></div>
      </>}
    </section></div>}
  </div>;
}
