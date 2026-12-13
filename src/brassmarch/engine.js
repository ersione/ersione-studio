export const SAVE_KEY = 'ersione-brassmarch-v1';
export const W = 7;
export const H = 6;
const COLUMNS = 'ABCDEFG';
export const CELLS = Array.from({ length: W * H }, (_, i) => COLUMNS[i % W] + (1 + Math.floor(i / W)));
export const xy = cell => [COLUMNS.indexOf(cell?.[0]), Number(cell?.[1]) - 1];
export const cellAt = (x, y) => x >= 0 && x < W && y >= 0 && y < H ? COLUMNS[x] + (y + 1) : null;
export const distance = (a, b) => { const [ax, ay] = xy(a), [bx, by] = xy(b); return Math.abs(ax - bx) + Math.abs(ay - by); };
export const directions = [[0, -1], [1, 0], [0, 1], [-1, 0]];
export const neighbors = cell => { const [x, y] = xy(cell); return directions.map(([dx, dy]) => cellAt(x + dx, y + dy)).filter(Boolean); };

export const CREW = {
  hammer: { name: '해머', title: '선봉 기관병', hp: 6, type: 'hammer' },
  relay: { name: '릴레이', title: '전류 기술자', hp: 5, type: 'relay' },
};
export const FOES = {
  ram: { name: '장갑병', hp: 3, title: '인접 1칸에 타격 2', type: 'ram' },
  gun: { name: '곡사 포탑', hp: 3, title: '벽을 넘어 표시한 한 칸에 곡사 피해 2', type: 'gun' },
  arc: { name: '증기 순찰병', hp: 3, title: '표시한 칸과 직교한 주변에 방전 1', type: 'arc' },
  boss: { name: '태엽 장군', hp: 8, title: '열 압쇄와 과열 폭발을 번갈아 사용', type: 'boss' },
};
export const STAGES = [
  {
    title: '교대 종이 멎은 조차장', mark: 'R-01', code: '신호', mood: 'yard',
    intro: '무인 열차가 통제 구역을 가로지른다. 신호핵이 살아 있어야 시민들의 피난 열차도 출발할 수 있다.',
    goal: '신호핵을 지키며 황동 병력을 모두 쓰러뜨리세요.',
    terrain: '3턴마다 선로를 열차가 지나갑니다. 열차는 아군과 적 모두에게 피해 2를 줍니다.',
    wall: ['C2', 'E5'], pit: ['B3', 'F3'], hazard: ['A4', 'B4', 'C4', 'D4', 'E4', 'F4', 'G4'], seals: [],
    crew: ['C6', 'E6'], core: 'D6', enemies: [['ram', 'D3'], ['gun', 'C1'], ['ram', 'E2']],
  },
  {
    title: '닫힌 용광로', mark: 'F-02', code: '증기', mood: 'foundry',
    intro: '용광로의 열이 도시 전체를 덮치고 있다. 두 감압 장치를 열면 병력이 남아 있어도 차단문을 통과할 수 있다.',
    goal: '같은 턴일 필요는 없어요. 두 감압판에서 각각 턴을 마치고 살아남으세요.',
    terrain: '왼쪽과 오른쪽 분출구가 번갈아 끓어오릅니다. 표시된 분출구의 피해는 2입니다.',
    wall: ['C3', 'D3', 'E3', 'D5'], pit: ['A4', 'G4'], hazard: ['B3', 'B4', 'F3', 'F4'], seals: ['B2', 'F2'],
    crew: ['C6', 'E6'], enemies: [['ram', 'C2'], ['arc', 'E2'], ['gun', 'D1']],
  },
  {
    title: '왕관의 기관실', mark: 'C-03', code: '왕관', mood: 'crown',
    intro: '태엽 장군은 냉각 밸브에 묶인 채 왕좌를 지킨다. 양쪽 밸브를 잠가 장갑을 멈추고 왕좌를 향해 진격하라.',
    goal: '두 냉각판에서 각각 턴을 마쳐 장갑을 내린 뒤 태엽 장군을 격파하세요.',
    terrain: '중앙 선로와 태엽 장군의 공격이 겹칠 수 있습니다. 겹친 공격은 모두 피해를 줍니다.',
    wall: ['C2', 'E2'], pit: ['B4', 'F4'], hazard: ['A3', 'B3', 'C3', 'D3', 'E3', 'F3', 'G3'], seals: ['B2', 'F2'],
    crew: ['C6', 'E6'], enemies: [['boss', 'D1'], ['ram', 'C3'], ['arc', 'E3']],
  },
];
export const UPGRADES = {
  pistons: { name: '강화 피스톤', icon: 'hammer', text: '해머의 밀어치기 기본 피해 1 → 2. 충돌 피해는 그대로입니다.' },
  coil: { name: '장거리 축전기', icon: 'relay', text: '릴레이의 전류 사격 사거리 3 → 4칸.' },
  plates: { name: '적층 장갑', icon: 'brace', text: '해머와 릴레이의 최대 체력 +2.' },
  governor: { name: '과속 조속기', icon: 'move', text: '첫 라운드에만 공유 행동력 +1.' },
};
export const ACTIONS = {
  move: { name: '이동', key: '1', text: '길이 열린 곳으로 최대 2칸 이동 · 행동력 1' },
  hammer: { name: '밀어치기', key: '2', text: '인접한 적에게 피해 1을 주고 뒤로 1칸 밀칩니다 · 라운드당 1회' },
  relay: { name: '전류 사격', key: '2', text: '일직선 3칸 내 첫 적에게 피해 2 · 라운드당 1회' },
  swap: { name: '교차 배선', key: '3', text: '인접한 아군 또는 적과 자리를 바꿉니다. 밀려난 적은 이번 행동을 취소합니다 · 라운드당 1회' },
  brace: { name: '방비', key: '4', text: '이번 라운드에 받을 피해를 총 2만큼 막습니다 · 라운드당 1회' },
};
const isLiving = u => !!u && u.hp > 0;
export const unitAt = (battle, cell) => battle.units.find(u => u.cell === cell && isLiving(u));
export const crewAlive = battle => battle.units.filter(u => u.side === 'crew' && isLiving(u));
export const nameOf = u => CREW[u?.type]?.name || FOES[u?.type]?.name || '신호핵';
export const stageOf = run => STAGES[run.stage];
const cp = units => units.map(u => ({ ...u, acted: [...u.acted] }));
const addLog = (b, msg) => { b.log = [...b.log.slice(-17), msg]; };
const hitPlaces = cell => [cell, ...neighbors(cell)];
const circuitOpen = (b, stage) => b.seals.length === stage.seals.length;

export function terrainAt(stage, cell) {
  if (stage.wall.includes(cell)) return 'wall';
  if (stage.pit.includes(cell)) return 'pit';
  if (stage.seals.includes(cell)) return 'seal';
  if (stage.hazard.includes(cell)) return stage.mood === 'foundry' ? 'vent' : 'track';
  return 'floor';
}

export function hazardIntent(stage, round) {
  if (stage.mood === 'foundry') {
    const column = round % 2 ? 'B' : 'F';
    return { id: 'terrain', kind: 'steam', cells: stage.hazard.filter(cell => cell[0] === column), damage: 2 };
  }
  if (round % 3 === 0 || stage.mood === 'crown' && round % 3 === 2) return { id: 'terrain', kind: 'train', cells: stage.hazard, damage: 2 };
  return null;
}

function stepToward(b, stage, from, target) {
  const queue = [[from, null]], seen = new Set([from]);
  while (queue.length) {
    const [cell, first] = queue.shift();
    const candidate = neighbors(cell).sort((a, z) => distance(a, target) - distance(z, target));
    for (const pos of candidate) {
      if (pos === target) return first;
      if (seen.has(pos) || ['wall', 'pit'].includes(terrainAt(stage, pos)) || unitAt(b, pos)) continue;
      seen.add(pos);
      queue.push([pos, first || pos]);
    }
  }
  return null;
}

function enemyIntent(battle, stage, u) {
  const targets = battle.units.filter(other => other.side !== 'foe' && isLiving(other))
    .sort((a, b) => (distance(u.cell, a.cell) - (a.type === 'core' ? .7 : 0)) - (distance(u.cell, b.cell) - (b.type === 'core' ? .7 : 0)));
  const build = (kind, cells, damage = 0) => ({ id: u.id, source: u.cell, kind, cells, damage });
  const target = targets[0]?.cell;
  if (!target) return build('idle', []);
  if (u.type === 'boss') {
    if (battle.round % 2 === 1) return build('crush', CELLS.filter(cell => cell[0] === target[0] && cell !== u.cell), 2);
    return build('burst', hitPlaces(target).filter(cell => cell !== u.cell), 2);
  }
  if (u.type === 'ram' && distance(u.cell, target) === 1) return build('strike', [target], 2);
  if (u.type === 'gun' && distance(u.cell, target) <= 5) return build('shot', [target], 2);
  if (u.type === 'arc' && distance(u.cell, target) <= 4) return build('arc', hitPlaces(target), 1);
  const next = stepToward(battle, stage, u.cell, target);
  return next ? build('step', [next]) : build('idle', []);
}

function forecast(b, stage) {
  return [...b.units.filter(u => u.side === 'foe' && isLiving(u)).map(u => enemyIntent(b, stage, u)), hazardIntent(stage, b.round)].filter(Boolean);
}
export const INTENTS = {
  crush: '열 압쇄', burst: '십자 폭발', strike: '강타', shot: '곡사 조준', arc: '주변 방전',
  step: '이동 예정', idle: '대기', steam: '증기 분출', train: '열차 통과',
};

function makeBattle(index, upgrades) {
  const stage = STAGES[index];
  const crew = Object.keys(CREW).map((id, i) => {
    const max = CREW[id].hp + (upgrades.includes('plates') ? 2 : 0);
    return { id, type: id, side: 'crew', cell: stage.crew[i], hp: max, max, shield: 0, acted: [] };
  });
  const core = stage.core ? [{ id: 'core', type: 'core', side: 'core', cell: stage.core, hp: 5, max: 5, shield: 0, acted: [] }] : [];
  const foes = stage.enemies.map(([type, cell], i) => ({ id: 'foe' + i, type, side: 'foe', cell, hp: FOES[type].hp, max: FOES[type].hp, shield: 0, acted: [] }));
  const b = { round: 1, ap: 4 + Number(upgrades.includes('governor')), units: [...crew, ...core, ...foes], seals: [], log: ['작전 개시. 붉은 칸은 적의 공격, 주황 줄무늬는 지형 위험입니다.'] };
  b.intents = forecast(b, stage);
  return b;
}

export function newRun() {
  return { version: 1, stage: 0, phase: 'battle', upgrades: [], rounds: [], battle: makeBattle(0, []) };
}

export function optionsFor(run) {
  return Object.keys(UPGRADES).filter(key => !run.upgrades.includes(key));
}

export function abilitiesFor(unit) {
  return unit?.type === 'hammer' ? ['move', 'hammer', 'brace'] : unit?.type === 'relay' ? ['move', 'relay', 'swap', 'brace'] : [];
}

export function legalTargets(run, unitId, mode) {
  if (run.phase !== 'battle' || run.battle.ap <= 0) return [];
  const b = run.battle, stage = stageOf(run), u = crewAlive(b).find(u => u.id === unitId);
  if (!u || !abilitiesFor(u).includes(mode) || u.acted.includes(mode)) return [];
  if (mode === 'brace') return [u.cell];
  if (mode === 'swap') return neighbors(u.cell).filter(cell => {
    const other = unitAt(b, cell);
    return other && other.type !== 'boss' && other.type !== 'core';
  });
  if (mode === 'hammer') return neighbors(u.cell).filter(cell => unitAt(b, cell)?.side === 'foe');
  if (mode === 'relay') {
    const [x, y] = xy(u.cell), positions = [], range = run.upgrades.includes('coil') ? 4 : 3;
    for (const [dx, dy] of directions) for (let i = 1; i <= range; i++) {
      const cell = cellAt(x + dx * i, y + dy * i);
      if (!cell || stage.wall.includes(cell)) break;
      const there = unitAt(b, cell);
      if (there) { if (there.side === 'foe') positions.push(cell); break; }
    }
    return positions;
  }
  const seen = new Set([u.cell]), positions = [];
  const passable = cell => !unitAt(b, cell) && !stage.wall.includes(cell) && !stage.pit.includes(cell);
  const first = neighbors(u.cell).filter(passable);
  for (const cell of [...first, ...first.flatMap(neighbors)]) {
    if (!seen.has(cell) && passable(cell)) { positions.push(cell); seen.add(cell); }
  }
  return positions;
}

function hurt(b, stage, u, damage, why) {
  if (!isLiving(u)) return;
  if (u.type === 'boss' && !circuitOpen(b, stage)) {
    addLog(b, '태엽 장군의 장갑이 공격을 막았습니다. 냉각판을 잠그세요.');
    return;
  }
  const shielded = Math.min(u.shield, damage);
  u.shield -= shielded;
  u.hp = Math.max(0, u.hp - damage + shielded);
  addLog(b, `${nameOf(u)} · ${why} ${damage - shielded ? '피해 ' + (damage - shielded) : '방어'}${!u.hp ? ' · 격파' : ''}`);
}

function applyCrew(run, b, a) {
  const stage = stageOf(run), u = b.units.find(u => u.id === a.id), target = unitAt(b, a.cell);
  b.ap--;
  if (a.mode !== 'move') u.acted.push(a.mode);
  if (a.mode === 'move') {
    u.cell = a.cell;
    addLog(b, `${nameOf(u)} · ${a.cell} 이동`);
  } else if (a.mode === 'brace') {
    u.shield = 2;
    addLog(b, `${nameOf(u)} · 방비 2`);
  } else if (a.mode === 'relay') {
    hurt(b, stage, target, 2, '전류 사격');
  } else if (a.mode === 'swap') {
    [target.cell, u.cell] = [u.cell, target.cell];
    if (target.side === 'foe') b.intents = b.intents.map(o => o.id === target.id ? { ...o, interrupted: true } : o);
    addLog(b, `${nameOf(u)}와 ${nameOf(target)} · 자리 교환${target.side === 'foe' ? ', 적 행동 중단' : ''}`);
  } else if (a.mode === 'hammer') {
    hurt(b, stage, target, run.upgrades.includes('pistons') ? 2 : 1, '밀어치기');
    if (!isLiving(target) || target.type === 'boss') return;
    const [x, y] = xy(target.cell), [ux, uy] = xy(u.cell);
    const landing = cellAt(x + x - ux, y + y - uy);
    const obstacle = landing && unitAt(b, landing);
    if (!landing || stage.wall.includes(landing) || obstacle) {
      hurt(b, stage, target, 1, '충돌');
      if (obstacle) hurt(b, stage, obstacle, 1, '충돌');
    } else {
      target.cell = landing;
      b.intents = b.intents.map(o => o.id === target.id ? { ...o, interrupted: true } : o);
      if (stage.pit.includes(landing)) { target.hp = 0; addLog(b, `${nameOf(target)} · 낙하`); }
      else addLog(b, `${nameOf(target)} · ${landing}로 밀림, 적 행동 중단`);
    }
  }
}

function evaluate(run, b) {
  const core = b.units.find(u => u.side === 'core');
  if (!crewAlive(b).length || (core && !isLiving(core))) return 'defeat';
  const clear = run.stage === 0 ? !b.units.some(u => u.side === 'foe' && isLiving(u))
    : run.stage === 1 ? circuitOpen(b, stageOf(run))
      : !b.units.some(u => u.type === 'boss' && isLiving(u));
  return clear ? (run.stage === STAGES.length - 1 ? 'victory' : 'reward') : 'battle';
}

function done(run, b) {
  const phase = evaluate(run, b);
  return { ...run, battle: b, phase, rounds: phase === 'reward' || phase === 'victory' ? [...run.rounds, b.round] : run.rounds };
}

export function activeIntents(b) {
  return b.intents.filter(o => !o.interrupted && (o.id === 'terrain' || b.units.some(u => u.id === o.id && u.cell === o.source && isLiving(u))));
}

export function reduceRun(run, a) {
  if (a.type === 'retry' && run.phase === 'defeat') return { ...run, phase: 'battle', battle: makeBattle(run.stage, run.upgrades) };
  if (a.type === 'upgrade' && run.phase === 'reward' && optionsFor(run).includes(a.id)) {
    const upgrades = [...run.upgrades, a.id], stage = run.stage + 1;
    return { ...run, stage, phase: 'battle', upgrades, battle: makeBattle(stage, upgrades) };
  }
  if (run.phase !== 'battle') return run;
  if (a.type === 'act' && !legalTargets(run, a.id, a.mode).includes(a.cell)) return run;
  if (a.type !== 'act' && a.type !== 'end') return run;
  const b = { ...run.battle, units: cp(run.battle.units), seals: [...run.battle.seals] }, stage = stageOf(run);
  if (a.type === 'act') {
    applyCrew(run, b, a);
    return done(run, b);
  }
  const queue = activeIntents(b);
  for (const o of queue) {
    if (o.kind === 'idle') continue;
    const source = b.units.find(u => u.id === o.id);
    if (o.id !== 'terrain' && !isLiving(source)) continue;
    if (o.kind === 'step') {
      const pos = o.cells[0];
      if (!unitAt(b, pos)) source.cell = pos;
    } else for (const cell of o.cells) {
      const u = unitAt(b, cell);
      if (u && u.id !== o.id) hurt(b, stage, u, o.damage, INTENTS[o.kind]);
    }
  }
  for (const u of crewAlive(b)) if (stage.seals.includes(u.cell) && !b.seals.includes(u.cell)) {
    b.seals.push(u.cell);
    addLog(b, `${u.cell} · ${run.stage === 2 ? '냉각판 잠금' : '감압판 개방'}`);
  }
  if (run.stage === 2 && circuitOpen(b, stage) && run.battle.seals.length !== stage.seals.length) addLog(b, '태엽 장군의 장갑이 해제되었습니다!');
  const result = done(run, b);
  if (result.phase !== 'battle') return result;
  b.round++;
  b.ap = 4;
  for (const u of b.units) { u.shield = 0; u.acted = []; }
  b.intents = forecast(b, stage);
  addLog(b, `${b.round}라운드 · 새 행동 예고`);
  return result;
}

export function parseSave(raw) {
  try {
    const r = JSON.parse(raw);
    if (r?.version !== 1 || !Number.isInteger(r.stage) || !STAGES[r.stage] || !['battle', 'reward', 'victory', 'defeat'].includes(r.phase)) return null;
    if (!Array.isArray(r.upgrades) || r.upgrades.length !== r.stage || new Set(r.upgrades).size !== r.upgrades.length || !r.upgrades.every(id => Object.hasOwn(UPGRADES, id))) return null;
    if (!Array.isArray(r.rounds) || !r.rounds.every(n => Number.isInteger(n) && n >= 1)) return null;
    if (r.rounds.length !== r.stage + (['victory', 'reward'].includes(r.phase) ? 1 : 0)) return null;
    if ((r.phase === 'victory' && r.stage !== 2) || (r.phase === 'reward' && r.stage === 2)) return null;
    const b = r.battle, stage = STAGES[r.stage];
    if (!b || !Number.isInteger(b.round) || b.round < 1 || !Number.isInteger(b.ap) || b.ap < 0 || b.ap > 5 ||
        !Array.isArray(b.seals) || !b.seals.every(c => stage.seals.includes(c)) || new Set(b.seals).size !== b.seals.length ||
        !Array.isArray(b.log) || !b.log.every(x => typeof x === 'string') || !Array.isArray(b.units) || !Array.isArray(b.intents)) return null;
    const expected = makeBattle(r.stage, r.upgrades).units;
    if (b.units.length !== expected.length || !b.units.every((u, i) => {
      const c = expected[i];
      return u?.id === c.id && u.side === c.side && u.type === c.type && u.max === c.max &&
        Number.isInteger(u.hp) && u.hp >= 0 && u.hp <= u.max && Number.isInteger(u.shield) && u.shield >= 0 && u.shield <= 2 &&
        CELLS.includes(u.cell) && Array.isArray(u.acted) && u.acted.every(a => abilitiesFor(u).includes(a));
    })) return null;
    if (new Set(b.units.filter(isLiving).map(u => u.cell)).size !== b.units.filter(isLiving).length) return null;
    if (!b.intents.every(o => o && (o.id === 'terrain' || b.units.some(u => u.id === o.id && u.side === 'foe' && CELLS.includes(o.source))) &&
      Object.hasOwn(INTENTS, o.kind) && Number.isInteger(o.damage) && o.damage >= 0 && o.damage <= 2 && Array.isArray(o.cells) && o.cells.every(c => CELLS.includes(c)))) return null;
    return r;
  } catch { return null; }
}
