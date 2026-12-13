import test from 'node:test';
import assert from 'node:assert/strict';
import {LEVELS,LIGHT,WATER,decodeSave,emptySave,unlockedLevel,evaluate,rotate,hintFor,medalFor} from '../src/garden/engine.js';

test('all twelve starts need action and have reachable solutions',()=>{
  assert.equal(LEVELS.length,12);
  assert.equal(new Set(LEVELS.map(l=>l.region)).size,4);
  for(const l of LEVELS){
    assert.equal(evaluate(l,l.start).solved,false,l.name);
    assert.equal(evaluate(l,l.tiles.map(()=>0)).solved,true,l.name);
    let state=l.start,n=0;
    while(!evaluate(l,state).solved&&n++<=120){
      const h=hintFor(l,state); assert.ok(h,l.name);
      const next=rotate(l,state,h.i,h.dir);assert.notDeepEqual(next,state);state=next;
    }
    assert.ok(evaluate(l,state).solved,l.name);
    assert.ok(n<=l.par+12,l.name);
  }
});

test('curved crossings split resources and alter destinations on rotation',()=>{
  const l=LEVELS[8],s=l.tiles.map(()=>0),t=l.tiles.find(t=>t.kind==='bendBridge'),f=evaluate(l,s).state[t.i];
  assert.deepEqual(f.channels.map(c=>c.energized),[LIGHT,WATER]);assert.equal(f.mix,false);
  assert.equal(evaluate(l,rotate(l,s,t.i)).solved,false);
  assert.equal(rotate(l,s,l.tiles.find(t=>t.kind==='bridge').i),s);
});

test('gates stay dry until their matching seal is lit',()=>{
  const l=LEVELS[7],s=l.tiles.map(()=>0);
  assert.deepEqual(evaluate(l,s).keys,new Set(['sun','moon']));
  const p=evaluate(l,rotate(l,s,l.tiles.find(t=>t.pos==='34').i));
  assert.equal(p.keys.has('sun'),false);assert.equal(p.keys.has('moon'),true);
  assert.ok(l.tiles.filter(t=>t.gate==='sun').every(t=>!p.state[t.i].open&&!p.state[t.i].lit));
});

test('twin buds need both resources on their individual sockets',()=>{
  const l=LEVELS[9],s=l.tiles.map(()=>0),t=l.tiles.find(t=>t.pos==='43');
  assert.equal(evaluate(l,s).state[t.i].lit,LIGHT|WATER);
  const f=evaluate(l,rotate(l,s,l.tiles.find(t=>t.pos==='35').i)).state[t.i];
  assert.equal(f.lit,LIGHT);assert.equal(f.bloom,false);
});

test('unlocks, mastery, settings, and saved positions survive valid local saves',()=>{
  const l=LEVELS[0];
  assert.deepEqual(decodeSave('bad'),emptySave());assert.equal(unlockedLevel(emptySave()),1);
  const d=decodeSave(JSON.stringify({best:{1:3,2:-1,5:'2'},drafts:{1:{moves:1,rotations:l.start},2:{moves:0,rotations:[3]}},sound:true}));
  assert.equal(unlockedLevel(d),2);assert.deepEqual(d,{best:{1:3},drafts:{1:{moves:1,rotations:l.start}},sound:true});
  assert.deepEqual([l.par,l.par+1,l.par+32].map(m=>medalFor(l,m)),[3,2,1]);
});

test('ordinary shared conduits still fail a board after every bloom opens',()=>{
  const tiles=Array.from({length:9},(_,i)=>({i,x:i%3,y:Math.floor(i/3),groups:[]}));
  const make=(i,mask,allow,data)=>Object.assign(tiles[i],data,{groups:[{mask,allow}]});
  make(3,2,LIGHT,{source:LIGHT});
  make(1,4,WATER,{source:WATER});
  make(4,15,LIGHT|WATER,{});
  make(5,8,LIGHT,{bloom:LIGHT});
  make(7,1,WATER,{bloom:WATER});
  const mixed=evaluate({w:3,h:3,tiles,bloomTotal:2},tiles.map(()=>0));
  assert.equal(mixed.blooming,2);
  assert.equal(mixed.overloads,1);
  assert.equal(mixed.solved,false);
});
