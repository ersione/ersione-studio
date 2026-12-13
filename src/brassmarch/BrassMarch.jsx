import React, { useEffect, useRef, useState } from 'react';
import { Gear, Glyph, UnitArt } from './Art.jsx';
import cover from './cover.svg';
import {
  SAVE_KEY, STAGES, UPGRADES, CREW, FOES, CELLS, W, ACTIONS, INTENTS, activeIntents,
  abilitiesFor, cellAt, crewAlive, legalTargets, nameOf, newRun, optionsFor, parseSave, reduceRun,
  stageOf, terrainAt, unitAt, xy,
} from './engine.js';
import './brassmarch.css';

const terrainNames = { floor: '바닥', wall: '차단벽', pit: '낙하 구역', seal: '작전판', track: '선로', vent: '증기 분출구' };
const two = number => String(number).padStart(2, '0');
function readSave() { try { return parseSave(localStorage.getItem(SAVE_KEY)); } catch { return null; } }

function tone(audio, name, enabled) {
  if (!enabled) return;
  try {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    const ctx = audio.current ??= new Audio();
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    const notes = { move: [212], hammer: [105, 80], relay: [310, 475], swap: [212, 355], brace: [252, 315], end: [100, 150], clear: [215, 321, 430], defeat: [200, 122, 89] };
    (notes[name] || notes.move).forEach((hz, i) => {
      const t = ctx.currentTime + i * .064, osc = ctx.createOscillator(), gain = ctx.createGain();
      osc.type = name === 'hammer' || name === 'end' ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(hz, t); gain.gain.setValueAtTime(.001, t);
      gain.gain.exponentialRampToValueAtTime(.046, t + .019);
      gain.gain.exponentialRampToValueAtTime(.001, t + .16);
      osc.connect(gain); gain.connect(ctx.destination); osc.start(t); osc.stop(t + .18);
    });
  } catch {}
}

function Header({ onBack, onGuide, sound, changeSound, run }) {
  return <header className="br-top">
    <div className="br-brand"><span className="br-brand-gear"><Gear size={23}/></span><div><strong>황동의 행진</strong><small>BRASS MARCH</small></div></div>
    <div className="br-top-mark"><span/> ERSIONE TACTICS DIVISION</div>
    <div className="br-top-actions">
      <button type="button" title={sound ? '소리 끄기' : '소리 켜기'} aria-label={sound ? '소리 끄기' : '소리 켜기'} aria-pressed={sound} onClick={changeSound}>{sound ? '♫' : '♩'}</button>
      <button type="button" onClick={onGuide} aria-label="작전 설명서"><b>?</b><span>설명서</span></button>
      {onBack && <button type="button" onClick={onBack} aria-label="섬 지도로"><b aria-hidden="true">↗</b><span>섬 지도로</span></button>}
    </div>
    {run && <span className="br-sr-only">작전 {run.stage + 1} / {STAGES.length}</span>}
  </header>;
}

function Route({ stage = -1, rounds = [] }) {
  return <ol className="br-route" aria-label="캠페인 작전 지도">
    {STAGES.map((s, i) => <li key={s.mark} className={(i < rounds.length ? 'is-done' : i === stage ? 'is-current' : '')}>
      <span className="br-route-no">{i < rounds.length ? <Glyph name="done" size={17}/> : two(i + 1)}</span>
      <span><small>{s.mark} / {s.code}</small><strong>{s.title}</strong></span>
    </li>)}
  </ol>;
}

function Intro({ saved, begin, resume, confirmNew, setConfirmNew, focusRef }) {
  const hasSave = Boolean(saved), finished = saved?.phase === 'victory';
  return <>
    <section className="br-intro">
      <div className="br-cover" style={{ '--br-cover': `url("${cover}")` }} aria-hidden="true"/>
      <div className="br-intro-copy">
        <div className="br-kicker"><span/> 작전 기록 / CLOCKWORK FILES</div>
        <h1 tabIndex={-1} ref={focusRef}>황동의 <br/>행진<span>.</span></h1>
        <p className="br-intro-tag">도시의 시계가 멈췄다. <br/>기계들은 멈추지 않았다.</p>
        <p className="br-intro-description">두 기관병을 지휘해 태엽 장군의 왕좌를 향해 진격하세요. 적의 다음 수를 읽고, 단 한 칸의 차이를 승리로 바꾸세요.</p>
        <div className="br-intro-actions">
          {hasSave && <button type="button" className="br-primary" onClick={resume}>{finished ? '작전 기록 보기' : '작전 이어하기'} <Glyph name="chevron" size={17}/></button>}
          <button type="button" className={hasSave ? 'br-secondary' : 'br-primary'} onClick={hasSave && !finished ? () => setConfirmNew(true) : begin}>{hasSave ? '새 작전' : '작전 시작'} {!hasSave && <Glyph name="chevron" size={17}/>}</button>
        </div>
        {hasSave && !confirmNew && <p className="br-resume-note">저장 지점 · 작전 {two(saved.stage + 1)} · {saved.phase === 'battle' ? `${saved.battle.round}라운드` : saved.phase === 'reward' ? '정비 중' : finished ? '캠페인 완료' : '재도전 가능'}</p>}
        {confirmNew && <div className="br-confirm"><p>새 작전을 시작하면 이전 진행이 사라집니다.</p><button type="button" className="br-secondary" onClick={begin}>기존 진행 지우고 시작</button><button type="button" className="br-text" onClick={() => setConfirmNew(false)}>취소</button></div>}
      </div>
      <div className="br-cover-caption" aria-hidden="true"><span>FIG. 01—A</span><span>기록관 소장 / 왕관 기관실</span></div>
    </section>
    <div className="br-intro-route"><div className="br-kicker"><span/> 세 번의 작전</div><Route/><p>턴제 전술 · 키보드 / 클릭 / 터치 · 진행 자동 저장</p></div>
  </>;
}

function HP({ unit, compact = false }) {
  return <span className={'br-hp' + (compact ? ' br-hp-compact' : '')} aria-label={`체력 ${unit.hp} / ${unit.max}`}>
    {Array.from({ length: unit.max }, (_, i) => <i key={i} className={i < unit.hp ? 'is-full' : ''}/>)}
    {!compact && <b>{unit.hp}/{unit.max}</b>}
  </span>;
}

function CrewCards({ run, selected, selectUnit }) {
  return <div className="br-crew" aria-label="아군 선택">
    {run.battle.units.filter(u => u.side === 'crew').map(u => <button key={u.id} type="button" className={'br-crew-card br-crew-' + u.type} aria-pressed={selected === u.id} disabled={!u.hp} onClick={() => selectUnit(u)} aria-label={`${nameOf(u)} 선택 · 체력 ${u.hp}/${u.max}`}>
      <UnitArt type={u.type}/><span><strong>{nameOf(u)}</strong><small>{u.hp ? CREW[u.type].title : '전투 불능'}</small><HP unit={u}/></span>{u.shield > 0 && <Glyph className="br-card-shield" name="brace" size={15}/>}
    </button>)}
  </div>;
}

function Specs({ mode, run }) {
  if (!mode) return null;
  let text = ACTIONS[mode].text;
  if (mode === 'hammer' && run.upgrades.includes('pistons')) text = text.replace('피해 1', '피해 2');
  if (mode === 'relay' && run.upgrades.includes('coil')) text = text.replace('직선 3칸', '직선 4칸');
  return <span>{text}</span>;
}

function Board({ run, boardRef, currentCell, setCurrentCell, chooseCell, selected, targets, mode, flash, forecasts, inspect }) {
  const b = run.battle, stage = stageOf(run);
  const boardArrow = (e, cell) => {
    const delta = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key];
    if (!delta) return;
    e.preventDefault();
    const [x, y] = xy(cell), next = cellAt(x + delta[0], y + delta[1]);
    if (next) { setCurrentCell(next); boardRef.current?.querySelector(`[data-cell="${next}"]`)?.focus({ preventScroll: true }); }
  };
  return <div className="br-board-frame">
    <div className="br-board-header"><span><i/> 전술 지도</span><span>GRID / {stage.mark}</span></div>
    <div className="br-board-grid" ref={boardRef} role="grid" aria-label={`${stage.title} 전술 지도`} aria-rowcount="6" aria-colcount="7">
      <div className="br-board-coordinates" aria-hidden="true"><i/>{'ABCDEFG'.split('').map(s => <span key={s}>{s}</span>)}</div>
      {Array.from({ length: 6 }, (_, row) => <div className="br-board-row" role="row" key={row} aria-rowindex={row + 1}>
        <span className="br-row-mark" aria-hidden="true">{row + 1}</span>
        {CELLS.slice(row * W, (row + 1) * W).map((cell, col) => {
          const tile = terrainAt(stage, cell), u = unitAt(b, cell), present = forecasts.filter(o => o.cells.includes(cell));
          const enemy = present.filter(o => o.damage && o.id !== 'terrain'), hazard = present.find(o => o.id === 'terrain'), walk = present.some(o => o.kind === 'step');
          const active = u?.id === selected, threat = enemy.length > 0;
          const legal = targets.includes(cell), sealed = b.seals.includes(cell), armored = u?.type === 'boss' && b.seals.length < stage.seals.length;
          const source = u && forecasts.some(o => o.id === u.id && o.damage);
          const seen = inspect === cell, impact = flash?.cells.includes(cell);
          const classes = ['br-cell', 'br-tile-' + tile, `br-check-${(row + col) % 2}`, active && 'is-selected', threat && 'is-threat',
            hazard && 'is-hazard', walk && 'is-walk', legal && 'is-legal', legal && 'is-mode-' + mode,
            sealed && 'is-sealed', seen && 'is-inspected', u && 'br-side-' + u.side].filter(Boolean).join(' ');
          const detail = [cell, terrainNames[tile], sealed ? '완료' : '', u ? `${nameOf(u)} ${u.hp}/${u.max}` : '', armored ? '장갑 활성' : '', threat ? `공격 예고 ${enemy.map(o => INTENTS[o.kind]).join(', ')}` : '',
            hazard ? `${INTENTS[hazard.kind]} 예고` : '', walk ? '적 이동 예고' : '', legal ? ACTIONS[mode].name + ' 가능' : ''].filter(Boolean).join(' · ');
          return <div role="gridcell" aria-colindex={col + 1} key={cell}>
            <button className={classes} type="button" data-cell={cell} data-threat={threat || undefined} data-unit={u?.type}
              data-legal={legal || undefined} tabIndex={cell === currentCell ? 0 : -1} aria-label={detail} title={detail}
              onKeyDown={e => boardArrow(e, cell)} onClick={() => chooseCell(cell)}>
              {tile === 'track' && <span className="br-rail" aria-hidden="true"/>}
              {['wall', 'pit', 'seal', 'vent'].includes(tile) && <Glyph className="br-terrain-symbol" name={sealed ? 'done' : tile} size={25}/>}
              {u && <><UnitArt type={u.type}/><HP unit={u} compact/></>}
              {source && <i className="br-source" aria-hidden="true"/>}
              {(armored || u?.shield > 0) && <Glyph name="brace" className="br-unit-shield" size={13}/>}
              {threat && <span className="br-threat-glyph" aria-hidden="true"><Glyph name="target" size={13}/>{enemy.length > 1 ? enemy.length : ''}</span>}
              {hazard && <span className="br-hazard-glyph" aria-hidden="true">{hazard.kind === 'train' ? '»' : '≈'}</span>}
              {walk && !u && <span className="br-walk-glyph" aria-hidden="true">⌄</span>}
              {legal && <span className="br-legal-glyph" aria-hidden="true"><Glyph name={mode === 'move' ? 'chevron' : mode} size={14}/></span>}
              {impact && <span key={flash.id} className={'br-hit br-hit-' + flash.type} aria-hidden="true"/>}
            </button>
          </div>;
        })}
      </div>)}
    </div>
    <div className="br-board-footer"><span className="br-legend"><i className="br-legend-target"/><span>공격</span><i className="br-legend-hazard"/><span>위험 지형</span><i className="br-legend-select"/><span>행동 가능</span></span><span>7 × 6 TACTICAL GRID</span></div>
  </div>;
}

function IntentPanel({ b, forecasts, inspect, setInspect }) {
  return <section className="br-panel br-intent-panel">
    <div className="br-panel-heading"><span><Glyph name="target" size={15}/> 적 행동 예고</span><small>턴 종료 시 실행</small></div>
    <ul className="br-intents">
      {forecasts.map(o => {
        const unit = b.units.find(u => u.id === o.id);
        const dest = o.cells.length > 3 ? (o.kind === 'train' ? `${o.cells[0][1]}행` : o.kind === 'crush' ? `${o.cells[0][0]}열` : `${o.cells[0]} 주변`) : o.cells.join(' · ');
        return <li key={o.id} className={o.id === 'terrain' ? 'is-hazard' : o.damage ? 'is-attack' : 'is-step'}>
          <button type="button" onClick={() => setInspect(o.source || o.cells[0] || null)} aria-pressed={!!(inspect && (o.source || o.cells[0]) === inspect)}>
            <span className="br-intent-dot"/><span><b>{unit ? nameOf(unit) : '지형'}</b><small>{INTENTS[o.kind]}{dest && ' · ' + dest}</small></span><em>{o.damage ? `−${o.damage}` : o.kind === 'step' ? '→' : '·'}</em>
          </button>
        </li>;
      })}
      {!forecasts.length && <li className="br-intent-empty">예고된 위협이 없습니다.</li>}
    </ul>
  </section>;
}

function Battle({ run, selected, selectUnit, mode, setMode, chooseCell, commit, undo, canUndo, currentCell, setCurrentCell, inspect, setInspect, boardRef, flash, focusRef, logOpen, setLogOpen }) {
  const b = run.battle, stage = stageOf(run), u = crewAlive(b).find(unit => unit.id === selected);
  const targets = legalTargets(run, selected, mode), forecasts = activeIntents(b), core = b.units.find(u => u.type === 'core');
  const checked = inspect && unitAt(b, inspect);
  return <div className={`br-battle br-${stage.mood}`}>
    <div className="br-battle-heading">
      <div><div className="br-kicker"><span/> 작전 {two(run.stage + 1)} / {two(STAGES.length)} <i/> {stage.mark}</div><h1 ref={focusRef} tabIndex={-1}>{stage.title}</h1></div>
      <div className="br-round"><small>라운드</small><strong>{two(b.round)}</strong><span>ROUND</span></div>
    </div>
    <div className="br-objective">
      <Glyph name="flag" size={21}/><div><strong>작전 목표</strong><span>{stage.goal}</span></div>
      {core && <div className="br-objective-meter"><span>신호핵</span><HP unit={core}/></div>}
      {stage.seals.length > 0 && <div className="br-objective-meter"><strong>{b.seals.length} / {stage.seals.length}</strong><span>{run.stage === 1 ? '감압판' : '냉각판'}</span></div>}
    </div>
    <div className="br-battle-layout">
      <div className="br-tactical">
        <Board {...{ run, boardRef, currentCell, setCurrentCell, chooseCell, selected, targets, mode, flash, forecasts, inspect }}/>
        <div className="br-controls">
          <div className="br-command-line">
            <span className="br-command-label"><b>{u ? nameOf(u) : '아군'}</b> 지휘</span>
            <div className="br-ap" aria-label={`공유 행동력 ${b.ap}`}><small>행동력</small>{Array.from({ length: 4 + Number(b.round === 1 && run.upgrades.includes('governor')) }, (_, i) => <i key={i} className={i < b.ap ? 'is-full' : ''}/>)}<strong>{b.ap}</strong></div>
          </div>
          <div className="br-action-bar">
            <div className="br-abilities" aria-label="선택한 아군의 행동">
              {abilitiesFor(u).map(action => <button type="button" key={action} className="br-action" aria-pressed={mode === action} disabled={!b.ap || u.acted.includes(action)}
                title={ACTIONS[action].text} onClick={() => setMode(action)}><Glyph name={action} size={19}/><span>{ACTIONS[action].name}</span><kbd>{ACTIONS[action].key}</kbd></button>)}
            </div>
            <div className="br-turn-actions"><button type="button" className="br-undo" disabled={!canUndo} onClick={undo} aria-label="직전 행동 되돌리기" title="직전 행동 되돌리기">↶</button><button className="br-end" type="button" onClick={() => commit({ type: 'end' })}><Glyph name="end" size={16}/> 턴 종료 <kbd>E</kbd></button></div>
          </div>
          <div className="br-command-hint"><Specs mode={mode} run={run}/>{mode && targets.length === 0 && <strong> · 현재 가능한 대상 없음</strong>}</div>
        </div>
      </div>
      <aside className="br-sidebar">
        <div className="br-side-heading"><span>기관병 지휘</span><small>Q · 선택 전환</small></div>
        <CrewCards {...{ run, selected, selectUnit }}/>
        <IntentPanel {...{ b, forecasts, inspect, setInspect }}/>
        <div className="br-detail-line" aria-live="polite">
          {inspect ? <><strong>{inspect} · {checked ? nameOf(checked) : terrainNames[terrainAt(stage, inspect)]}</strong><span>{checked?.type === 'boss' && b.seals.length < 2 ? '장갑 활성 · 냉각판을 모두 잠그세요.' : checked?.type === 'boss' ? '장갑 해제 · 공격이 통합니다.' : checked?.side === 'foe' ? FOES[checked.type].title : terrainAt(stage, inspect) === 'seal' ? '기관병이 여기에서 턴을 마치면 작동합니다.' : stage.terrain}</span></> : <span>{stage.terrain}</span>}
        </div>
        <details className="br-log" open={logOpen} onToggle={e => { if (e.currentTarget.open !== logOpen) setLogOpen(e.currentTarget.open); }}>
          <summary>작전 기록 <span>{b.log.length}</span></summary>
          <ol>{[...b.log].reverse().map((line, i) => <li key={i}>{line}</li>)}</ol>
        </details>
      </aside>
    </div>
    <div className="br-battle-foot"><span>작전은 행동마다 자동 저장됩니다.</span><span role="status">{b.log.at(-1)}</span></div>
  </div>;
}

function Debrief({ run, commit, onBack, restart, focusRef }) {
  const victory = run.phase === 'victory', defeat = run.phase === 'defeat', stage = stageOf(run);
  const total = run.rounds.reduce((sum, n) => sum + n, 0);
  return <div className={'br-debrief br-' + run.phase}>
    <div className="br-debrief-art" style={{ '--br-cover': `url("${cover}")` }} aria-hidden="true"/>
    <div className="br-debrief-inner">
      <div className="br-kicker"><span/> {victory ? '작전 종료 / CAMPAIGN CLEAR' : defeat ? '진격 중단 / SIGNAL LOST' : '현장 정비 / FIELD SERVICE'}</div>
      <h1 ref={focusRef} tabIndex={-1}>{victory ? '시계가 다시 움직인다.' : defeat ? '이곳에서 다시 진격한다.' : '기관차를 재정비하라.'}</h1>
      <p>{victory ? `태엽 장군을 격파하고 도시의 시계를 되돌렸습니다. 총 ${total}라운드 · 작전 3개 완수.` : defeat ? `${stage.title}에서 작전이 중단됐습니다. 이전 작전에서 획득한 개조를 유지하고 여기서 다시 시작할 수 있습니다.` : `${stage.title} 작전 완료 · ${run.battle.round}라운드. 두 기관병의 체력이 회복됩니다. 장비를 하나 개조하고 다음 구역으로 이동하세요.`}</p>
      <Route stage={run.stage} rounds={run.rounds}/>
      {!victory && !defeat && <div className="br-reward-list">
        {optionsFor(run).map(id => <button type="button" className="br-reward-card" key={id} onClick={() => commit({ type: 'upgrade', id })} aria-label={`${UPGRADES[id].name} 선택`}><Glyph name={UPGRADES[id].icon} size={26}/><strong>{UPGRADES[id].name}</strong><span>{UPGRADES[id].text}</span><em>선택하고 진격 <Glyph name="chevron" size={13}/></em></button>)}
      </div>}
      <div className="br-debrief-actions">
        {defeat && <button type="button" className="br-primary" onClick={() => commit({ type: 'retry' })}>현재 작전 재도전 <Glyph name="chevron" size={17}/></button>}
        {victory && <button type="button" className="br-primary" onClick={restart}>새 캠페인 <Glyph name="chevron" size={17}/></button>}
        {onBack && <button type="button" className="br-secondary" onClick={onBack}>섬 지도로</button>}
      </div>
    </div>
  </div>;
}

function Guide({ close, panelRef, onKeys }) {
  return <div className="br-guide-backdrop" onKeyDown={onKeys} onClick={e => { if (e.target === e.currentTarget) close(); }}>
    <section role="dialog" aria-modal="true" aria-labelledby="br-guide-title" className="br-guide" ref={panelRef}>
      <div className="br-guide-head"><div><div className="br-kicker"><span/> FIELD MANUAL / 01</div><h2 id="br-guide-title">작전 설명서</h2></div><button type="button" className="br-secondary" onClick={close}>닫기</button></div>
      <div className="br-guide-content">
        <ol>
          <li><strong>공유 행동력 4를 나눠 쓰세요.</strong> 이동과 공격 모두 1씩 소모합니다. 이동은 한 번에 두 칸까지, 그 외 각 기술은 라운드에 한 번씩 쓸 수 있습니다.</li>
          <li><strong>붉은 칸은 적이 노리는 자리입니다.</strong> 턴 종료 전까지 자리를 벗어나거나, 적을 밀거나 교환해 행동을 끊으세요. 붉은 칸에 적을 밀어 넣으면 아군 대신 그 적이 피해를 받습니다.</li>
          <li><strong>밀어치기를 지형과 함께 쓰세요.</strong> 낙하 구역에 떨어진 적은 즉시 격파됩니다. 벽이나 유닛과 충돌하면 추가 피해 1이 들어갑니다. 주황 줄무늬의 열차와 증기는 양쪽 모두에게 피해를 줍니다.</li>
          <li><strong>작전마다 승리 조건이 다릅니다.</strong> 감압판이나 냉각판은 기관병이 그 칸에서 턴을 마치고 살아남아야 기록됩니다. 한 번 작동한 판은 계속 켜집니다.</li>
        </ol>
        <p className="br-guide-keys"><kbd>← ↑ ↓ →</kbd> 칸 이동 <kbd>Enter</kbd> 선택 <kbd>1–4</kbd> 기술 <kbd>Q</kbd> 기관병 전환 <kbd>E</kbd> 턴 종료</p>
      </div>
    </section>
  </div>;
}

export default function BrassMarch({ onBack, onAchievement }) {
  const [saved, setSaved] = useState(readSave), [run, setRun] = useState(null), [confirmNew, setConfirmNew] = useState(false);
  const [sound, setSound] = useState(false), [guide, setGuide] = useState(false), [failed, setFailed] = useState(false);
  const [selected, setSelected] = useState('hammer'), [mode, setMode] = useState('move'), [inspect, setInspect] = useState(null);
  const [currentCell, setCurrentCell] = useState('C6'), [flash, setFlash] = useState(null), [undoSteps, setUndoSteps] = useState([]), [logOpen, setLogOpen] = useState(false);
  const root = useRef(null), focusRef = useRef(null), boardRef = useRef(null), audio = useRef(null), priorFocus = useRef(null), panelRef = useRef(null), pulse = useRef(0);
  const phase = run?.phase || 'intro';
  useEffect(() => {
    if (!run) return;
    setSaved(run);
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(run)); } catch { setFailed(true); }
  }, [run]);
  useEffect(() => () => { if (audio.current) audio.current.close().catch(() => {}); }, []);
  useEffect(() => {
    focusRef.current?.focus({ preventScroll: true });
    const scroll = root.current?.closest('dialog') || root.current;
    if (scroll) scroll.scrollTop = 0;
  }, [phase, run?.stage]);
  useEffect(() => { if (guide) panelRef.current?.querySelector('button')?.focus({ preventScroll: true }); }, [guide]);

  function selectUnit(u, focus = false) {
    if (u?.side !== 'crew' || !u.hp) return;
    setSelected(u.id); setMode('move'); setCurrentCell(u.cell); setInspect(null);
    if (focus) boardRef.current?.querySelector(`[data-cell="${u.cell}"]`)?.focus({ preventScroll: true });
  }
  function load(next) {
    setRun(next); setConfirmNew(false); setUndoSteps([]); setInspect(null); setFlash(null);
    selectUnit(crewAlive(next.battle)[0]);
    tone(audio, 'clear', sound);
  }
  function commit(a) {
    const next = reduceRun(run, a);
    if (next === run) return;
    if (next.phase === 'victory') onAchievement?.('brassmarch');
    if (a.type === 'retry' || a.type === 'upgrade') { load(next); return; }
    const phaseChanged = next.phase !== phase;
    const cue = phaseChanged ? next.phase === 'defeat' ? 'defeat' : 'clear' : a.type === 'end' ? 'end' : a.mode;
    tone(audio, cue, sound);
    setRun(next);
    if (a.type === 'end') {
      setMode('move'); setUndoSteps([]);
      const dangers = activeIntents(run.battle).filter(o => o.damage && o.cells.some(cell => unitAt(run.battle, cell)));
      setFlash({ id: ++pulse.current, type: 'danger', cells: [...new Set(dangers.flatMap(o => o.cells))] });
    } else {
      setFlash({ id: ++pulse.current, type: a.mode === 'move' ? 'step' : 'strike', cells: [a.cell] });
      setUndoSteps(phaseChanged ? [] : [...undoSteps, run]);
      if (a.mode !== 'move') setMode('move');
    }
    if (!crewAlive(next.battle).some(u => u.id === selected)) selectUnit(crewAlive(next.battle)[0]);
  }
  function chooseCell(cell) {
    setCurrentCell(cell);
    if (legalTargets(run, selected, mode).includes(cell)) { commit({ type: 'act', id: selected, mode, cell }); setInspect(null); return; }
    const unit = unitAt(run.battle, cell);
    if (unit?.side === 'crew') selectUnit(unit);
    else setInspect(cell);
  }
  function undo() {
    const prior = undoSteps.at(-1);
    if (!prior) return;
    setRun(prior); setUndoSteps(undoSteps.slice(0, -1)); setMode('move'); setInspect(null); setFlash(null);
    const alive = crewAlive(prior.battle);
    selectUnit(alive.find(u => u.id === selected) ?? alive[0], true);
    tone(audio, 'swap', sound);
  }
  function openGuide() { priorFocus.current = document.activeElement; setGuide(true); }
  function closeGuide() {
    setGuide(false);
    requestAnimationFrame(() => priorFocus.current?.focus({ preventScroll: true }));
  }
  function guideKeys(e) {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeGuide(); }
    if (e.key === 'Tab') { e.preventDefault(); panelRef.current?.querySelector('button')?.focus(); }
  }
  function keyDown(e) {
    if (guide || e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key.toLowerCase();
    if (k === 'h') { e.preventDefault(); openGuide(); return; }
    if (phase !== 'battle') return;
    if (k === 'q') {
      e.preventDefault();
      const alive = crewAlive(run.battle), i = alive.findIndex(u => u.id === selected);
      selectUnit(alive[(i + 1) % alive.length], true);
    } else if (k === 'e') { e.preventDefault(); commit({ type: 'end' }); }
    else if (['1', '2', '3', '4'].includes(k)) {
      const u = crewAlive(run.battle).find(u => u.id === selected);
      const action = abilitiesFor(u).find(a => ACTIONS[a].key === k);
      if (action && run.battle.ap && !u.acted.includes(action)) {
        e.preventDefault();
        setMode(action);
        boardRef.current?.querySelector(`[data-cell="${currentCell}"]`)?.focus({ preventScroll: true });
      }
    }
  }
  return <div className={`br-root br-phase-${phase}`} ref={root} onKeyDown={keyDown} lang="ko">
    <div inert={guide || undefined}>
      <Header onGuide={openGuide} {...{ onBack, sound, run }} changeSound={() => { setSound(!sound); tone(audio, 'move', !sound); }}/>
      <main className="br-main">
        {phase === 'intro' && <Intro {...{ saved, confirmNew, setConfirmNew, focusRef }} begin={() => load(newRun())} resume={() => load(saved)}/>}
        {phase === 'battle' && <Battle {...{ run, selected, selectUnit, mode, setMode, chooseCell, commit, undo, currentCell, setCurrentCell, inspect, setInspect, boardRef, flash, focusRef, logOpen, setLogOpen }} canUndo={undoSteps.length > 0}/>}
        {phase !== 'intro' && phase !== 'battle' && <Debrief {...{ run, commit, onBack, focusRef }} restart={() => load(newRun())}/>}
        {failed && <p role="status" className="br-save-error">이 브라우저에 진행을 저장할 수 없습니다. 창을 닫으면 진행이 사라질 수 있습니다.</p>}
      </main>
    </div>
    {guide && <Guide close={closeGuide} panelRef={panelRef} onKeys={guideKeys}/>}
  </div>;
}
