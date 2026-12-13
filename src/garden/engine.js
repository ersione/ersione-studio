import {RAW_LEVELS, REGIONS} from './levels.js';

export const LIGHT = 1;
export const WATER = 2;
export const DELTAS = [[0,-1],[1,0],[0,1],[-1,0]];
export const SAVE_KEY = 'ersione-studio.star-garden.v1';
export const mod = (n, m) => ((n % m) + m) % m;
export const spin = (mask, turns) => ((mask << mod(turns,4)) | (mask >> (4-mod(turns,4)))) & 15;
const isSingle = n => n > 0 && !(n & (n-1));
const countBits = n => [1,2,4,8].reduce((v, b) => v + Number(Boolean(n & b)), 0);
const maskForDecoy = {corner:3, straight:5, tee:7};
const key = (x,y) => `${x}${y}`;
const compareMask = (a, b) => a - b;

function equalGroups(a,b) {
  return a.length === b.length && a.map(x=>x.mask).sort(compareMask).join() === b.map(x=>x.mask).sort(compareMask).join();
}
function periodFor(groups) {
  for (let i=1; i<4; i++) {
    if (equalGroups(groups,groups.map(c=>({...c, mask:spin(c.mask,i)})))) return i;
  }
  return 4;
}

function random(seed) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

export function createLevel(raw, order) {
  const w = raw.w, h = raw.h;
  const pipes = new Map();
  const index = p => {
    if (!/^\d\d$/.test(p) || Number(p[0]) >= w || Number(p[1]) >= h) throw new Error(`Bad coordinate (${p}) in ${raw.name}`);
    return Number(p[1])*w + Number(p[0]);
  };
  const addSide = (pos, type, dir) => {
    const idx = index(pos);
    if (!pipes.has(idx)) pipes.set(idx,{[LIGHT]:0,[WATER]:0});
    pipes.get(idx)[type] |= 1 << dir;
  };
  for (const [type, line] of raw.lines) {
    const positions = line.split(' ');
    positions.forEach(index);
    for (let j=0;j<positions.length-1;j++) {
      let x=Number(positions[j][0]), y=Number(positions[j][1]);
      const nx=Number(positions[j+1][0]), ny=Number(positions[j+1][1]);
      const dx=Math.sign(nx-x), dy=Math.sign(ny-y);
      const dir=DELTAS.findIndex(d=>d[0]===dx && d[1]===dy);
      if (dir < 0) throw new Error(`Diagonal or duplicate route ${positions[j]}→${positions[j+1]} in ${raw.name}`);
      while (x!==nx || y!==ny) {
        addSide(key(x,y), type, dir);
        x+=dx; y+=dy;
        addSide(key(x,y), type, (dir+2)%4);
      }
    }
  }
  const rng=random(raw.seed);
  const rocks = new Set((raw.rocks||'').split(' '));
  const ground = new Set((raw.ground||'').split(' '));
  const fixed = new Set((raw.fixed||'').split(' '));
  const tiles = Array.from({length:w*h},(_,i)=>{
    const x=i%w,y=Math.floor(i/w), pos=key(x,y);
    const light=pipes.get(i)?.[LIGHT]||0, water=pipes.get(i)?.[WATER]||0;
    const source=raw.sources[pos], bloom=raw.blooms[pos], beacon=raw.switches?.[pos], gate=raw.gates?.[pos];
    let tile={i,x,y,pos,kind:'grass',groups:[],period:1, anchored:false, source:0, bloom:0, beacon:null, gate:null};
    const dice=rng();
    tile.variant=Math.floor(dice*6);
    if (source || bloom || beacon) {
      if (light & water) throw new Error(`Shared terminal side ${pos} (${raw.name})`);
      if (source === LIGHT && (!light || water) || source === WATER && (!water || light)
          || bloom && ((bloom&LIGHT ? !isSingle(light) : Boolean(light)) || (bloom&WATER ? !isSingle(water) : Boolean(water)))
          || beacon && (!isSingle(light)||water)) throw new Error(`Incorrect terminal ${pos} (${raw.name}) — L ${light} W ${water}`);
      return {...tile,kind:source ? (source===LIGHT?'sun':'spring') : beacon?'beacon':bloom===3?'lunar':'bloom',
        groups:[...(light?[{mask:light,allow:LIGHT}]:[]),...(water?[{mask:water,allow:WATER}]:[])],
        anchored:true,source:source||0,bloom:bloom||0,beacon:beacon||null};
    }
    if (gate) {
      if (!water || light) throw new Error(`Incorrect gate ${pos} (${raw.name}) — L ${light} W ${water}`);
      const groups=[{mask:water,allow:WATER}];
      return {...tile,kind:'gate',groups,period:periodFor(groups),gate,anchored:fixed.has(pos)};
    }
    if (light && water) {
      if ((light & water) || countBits(light)!==2 || countBits(water)!==2) throw new Error(`Incorrect crossing ${pos} (${raw.name}) — L ${light} W ${water}`);
      const groups=[{mask:light,allow:3},{mask:water,allow:3}];
      return {...tile,kind:light===5||light===10?'bridge':'bendBridge',groups,period:periodFor(groups),anchored:light===5||light===10||fixed.has(pos)};
    }
    if (light || water || raw.decoy?.[pos]) {
      const mask=light||water||maskForDecoy[raw.decoy[pos]];
      if (countBits(mask)<2) throw new Error(`Open solution end ${pos} (${raw.name})`);
      const groups=[{mask,allow:3}];
      return {...tile,kind:'pipe',groups,period:periodFor(groups),anchored:fixed.has(pos),decoy:!(light||water)};
    }
    if (rocks.has(pos)) return {...tile,kind:'rock'};
    if (ground.has(pos)) return {...tile,kind:'moss'};
    return tile;
  });
  // A few early moves are intentional demonstrations; later maps start fully scrambled.
  let first=0;
  const start=tiles.map(tile=>{
    if (tile.anchored || tile.period===1) return 0;
    if (raw.first && !tile.decoy) {
      if (first++>=raw.first) return 0;
      return tile.period-1;
    }
    const roll=rng();
    if (order>=2 && !tile.decoy) return roll<.14?0:1+Math.floor((roll-.14)/.86*(tile.period-1));
    return Math.floor(roll*tile.period);
  });
  const par=tiles.reduce((v,t)=>v+(t.decoy?0:Math.min(start[t.i],t.period-start[t.i])),0);
  const lvl={...raw,id:order+1,region:Math.floor(order/3),tiles,start,par,bloomTotal:Object.keys(raw.blooms).length};
  if (!evaluate(lvl,tiles.map(()=>0)).solved) throw new Error(`Broken reference solution: ${raw.name}`);
  if (evaluate(lvl,start).solved) throw new Error(`Solved before playing: ${raw.name}`);
  return lvl;
}

export function evaluate(level, rotations) {
  const {tiles, w, h} = level;
  const state = tiles.map(tile => ({
    channels: tile.groups.map(group => ({...group,mask:spin(group.mask,rotations[tile.i]||0),energized:0, distance:Infinity})),
    lit:0, bloom:false, mix:false, open:false, distance:Infinity
  }));
  const keys=new Set();
  for (const resource of [LIGHT,WATER]) {
    const queue=[];
    const load=(i, j, distance)=>{
      const channel=state[i].channels[j];
      if ((channel.energized & resource) || !(channel.allow & resource)) return;
      if (tiles[i].gate && !keys.has(tiles[i].gate)) return;
      channel.energized|=resource;
      channel.distance=Math.min(channel.distance,distance);
      state[i].distance=Math.min(state[i].distance,distance);
      state[i].lit|=resource;
      if (tiles[i].beacon && resource===LIGHT) keys.add(tiles[i].beacon);
      queue.push([i,j,distance]);
    };
    tiles.forEach(tile=>{ if (tile.source&resource) state[tile.i].channels.forEach((_,j)=>load(tile.i,j,0)); });
    for(let iter=0;iter<queue.length;iter++) {
      const [i,j,distance]=queue[iter];
      const tile=tiles[i], channel=state[i].channels[j];
      DELTAS.forEach(([dx,dy], dir)=>{
        if (!(channel.mask & (1<<dir))) return;
        const nx=tile.x+dx,ny=tile.y+dy;
        if (nx<0 || ny<0 || nx>=w || ny>=h) return;
        const n=ny*w+nx, incoming=1<<((dir+2)%4);
        state[n].channels.forEach(({mask},k)=>{ if(mask&incoming) load(n,k,distance+1); });
      });
    }
  }
  let blooming=0, overloads=0;
  tiles.forEach((tile,i)=>{
    state[i].bloom=Boolean(tile.bloom && (state[i].lit&tile.bloom)===tile.bloom);
    state[i].mix=state[i].channels.some(channel=>channel.energized===3);
    state[i].open=Boolean(tile.gate && keys.has(tile.gate));
    blooming+=Number(state[i].bloom);
    overloads+=Number(state[i].mix);
  });
  return {state, keys, blooming, overloads, solved:blooming===level.bloomTotal && !overloads};
}

export const LEVELS=RAW_LEVELS.map(createLevel);
export {REGIONS};

export function rotate(level, rotations, index, dir=1) {
  const tile=level.tiles[index];
  if (!tile || tile.anchored || tile.period===1) return rotations;
  const next=rotations.slice();
  next[index]=mod(next[index]+dir,tile.period);
  return next;
}

export function hintFor(level, rotations, current=evaluate(level,rotations)) {
  if (current.solved) return null;
  const solved=evaluate(level,level.tiles.map(()=>0));
  const affected=level.tiles.filter(t=>rotations[t.i]!==0 && t.period>1 && !t.anchored);
  const nearSignal = (tile) => {
    if (current.state[tile.i].lit) return true;
    return DELTAS.some(([dx,dy],dir)=>{
      const x=tile.x+dx, y=tile.y+dy;
      if (x<0||x>=level.w||y<0||y>=level.h) return false;
      const adjacent=current.state[y*level.w+x];
      return adjacent.channels.some(c=>c.energized && c.mask&(1<<((dir+2)%4)));
    });
  };
  const priority = tile => (tile.decoy?100:0) + (nearSignal(tile)?0:20) +
    Math.min(16,solved.state[tile.i].distance) + (tile.gate&&!current.state[tile.i].open?8:0);
  affected.sort((a,b)=>priority(a)-priority(b)||a.i-b.i);
  const piece=affected[0];
  if (!piece) return null;
  const offset=rotations[piece.i];
  const ccw=piece.period!==2 && offset<piece.period-offset;
  return {i:piece.i,dir:ccw?-1:1,turns:ccw?offset:piece.period-offset,x:piece.x,y:piece.y};
}

export function medalFor(level, moves) {
  return moves<=level.par ? 3 : moves<=level.par+Math.max(4,Math.ceil(level.par*0.45)) ? 2 : 1;
}

export const emptySave = () => ({best:{}, drafts:{}, sound:false});
export function decodeSave(value) {
  const save=emptySave();
  try {
    const data=JSON.parse(value);
    if (!data || typeof data!=='object') return save;
    save.sound=data.sound===true;
    for (const level of LEVELS) {
      const best=data.best?.[level.id];
      if (Number.isInteger(best) && best>=0 && best<=100000) save.best[level.id]=best;
      const draft=data.drafts?.[level.id];
      if (draft && Number.isInteger(draft.moves) && draft.moves>=0 && draft.moves<=100000 &&
        Array.isArray(draft.rotations) && draft.rotations.length===level.tiles.length &&
        draft.rotations.every((n,i)=>Number.isInteger(n) && n>=0 && n<level.tiles[i].period && (!level.tiles[i].anchored || n===0))) {
        save.drafts[level.id]={moves:draft.moves,rotations:draft.rotations};
      }
    }
  } catch { /* unavailable or corrupt storage: start fresh */ }
  return save;
}

export function unlockedLevel(save) {
  for (const level of LEVELS) if (!(level.id in save.best)) return level.id;
  return LEVELS.length;
}
