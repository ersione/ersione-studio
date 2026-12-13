import test from 'node:test';
import assert from 'node:assert/strict';
import {
  newRun, reduceRun, legalTargets, parseSave, activeIntents, hazardIntent, stageOf, STAGES, unitAt,
} from '../src/brassmarch/engine.js';

const act = (run, id, mode, cell) => reduceRun(run, {type:'act',id,mode,cell});
const end = run => reduceRun(run, {type:'end'});
const codes = { H:'hammer', R:'relay', m:'move', h:'hammer', r:'relay', s:'swap', b:'brace' };
const play = (run, line) => line.split(' ').reduce((r, token) => {
  const next = token === '|' ? end(r) : act(r, codes[token[0]], codes[token[1]], token.slice(2));
  assert.notEqual(next, r, 'expected legal play: ' + token);
  return next;
}, run);
const first = 'RmF5 RmE4 RrE2 HmC4 | RsE3 HhD4 RmE1 RrC1 | HhD4 RrC1';
const second = 'HmC4 HmB3 HmB2 RmE4 | RmF3 RmF2 |';
const third = 'RmE4 RsE3 RmF2 HmD5 | HmD3 HmB3 HmB2 RmE1 | RrD1 HmC1 HhD1 | HhD1 |';

test('yard is a four AP turn, exposes fixed previews and leaves a purely immutable checkpoint', () => {
  const r=newRun(), before=JSON.stringify(r);
  assert.equal(r.battle.ap,4);
  assert.deepEqual(activeIntents(r.battle).find(o=>o.kind==='shot').cells,['C6']);
  assert.equal(act(r,'hammer','move','E6'),r);
  assert.equal(act(r,'hammer','move','C2'),r);
  const after=act(r,'hammer','move','C4');
  assert.equal(after.battle.ap,3);
  assert.equal(unitAt(after.battle,'C4').id,'hammer');
  assert.deepEqual(activeIntents(after.battle).find(o=>o.kind==='shot').cells,['C6']);
  assert.equal(end(after).battle.units.find(u=>u.id==='hammer').hp,6);
  assert.equal(JSON.stringify(r),before);
  assert.deepEqual(parseSave(JSON.stringify(after)),after);
  assert.equal(parseSave('{'),null);
  assert.equal(parseSave(JSON.stringify({...r,phase:'victory'})),null);
  assert.equal(parseSave(JSON.stringify({...r,battle:{...r.battle,units:[...r.battle.units,r.battle.units[0]]}})),null);
});

test('shunt into a pit eliminates a foe and cancels the old target', () => {
  const r=newRun();
  r.battle.units.find(u=>u.id==='hammer').cell='D3';
  r.battle.units.find(u=>u.id==='foe0').cell='C3';
  r.battle.intents[0]={...r.battle.intents[0],source:'C3',kind:'strike',damage:2,cells:['D3']};
  const n=act(r,'hammer','hammer','C3');
  assert.equal(n.battle.units.find(u=>u.id==='foe0').hp,0);
  assert.equal(activeIntents(n.battle).some(o=>o.id==='foe0'),false);
  assert.match(n.battle.log.at(-1),/낙하/);
});

test('swap interrupts an enemy while an attack on a locked cell can hit a different foe', () => {
  const r=play(newRun(),'RmF5 RmE4 RrE2 HmC4 |');
  const n=act(r,'relay','swap','E3');
  assert.equal(unitAt(n.battle,'E3').id,'relay');
  assert.equal(unitAt(n.battle,'E4').side,'foe');
  assert.equal(activeIntents(n.battle).some(o=>o.id==='foe2'),false);
  assert.ok(legalTargets(n,'relay','swap').length===0);
  const friendly=newRun();
  friendly.battle.units.find(u=>u.id==='foe0').cell='C6';
  friendly.battle.units.find(u=>u.id==='hammer').cell='C5';
  assert.equal(end(friendly).battle.units.find(u=>u.id==='foe0').hp,1);
});

test('brace consumes one AP and holds through damage; rail and alternating steam are deterministic', () => {
  const r=newRun(), br=act(r,'hammer','brace','C6');
  assert.equal(br.battle.ap,3);
  assert.equal(br.battle.units[0].shield,2);
  assert.equal(legalTargets(br,'hammer','brace').length,0);
  assert.equal(end(br).battle.units[0].hp,6);
  assert.equal(end(br).battle.units[0].shield,0);
  assert.equal(hazardIntent(STAGES[0],2),null);
  assert.equal(hazardIntent(STAGES[0],3).kind,'train');
  assert.deepEqual(hazardIntent(STAGES[1],1).cells,['B3','B4']);
  assert.deepEqual(hazardIntent(STAGES[1],2).cells,['F3','F4']);
  assert.equal(hazardIntent(STAGES[2],2).kind,'train');
});

test('the campaign supports all three actual objectives, two upgrades and victory', () => {
  const r1=play(newRun(),first);
  assert.equal(r1.phase,'reward');
  assert.equal(r1.battle.units.find(u=>u.id==='core').hp,5);
  let r2=reduceRun(r1,{type:'upgrade',id:'pistons'});
  assert.equal(r2.stage,1);
  assert.equal(r2.battle.units[0].hp,6);
  r2=play(r2,second);
  assert.equal(r2.phase,'reward');
  assert.deepEqual(r2.battle.seals,stageOf(r2).seals);
  assert.ok(r2.battle.units.some(u=>u.side==='foe'&&u.hp),'seal objective does not require killing every foe');
  let r3=reduceRun(r2,{type:'upgrade',id:'plates'});
  assert.equal(r3.battle.units[0].max,8);
  const locked={...r3,battle:{...r3.battle,units:r3.battle.units.map(u=>u.id==='hammer'?{...u,cell:'C1'}:u)}};
  assert.equal(act(locked,'hammer','hammer','D1').battle.units.find(u=>u.type==='boss').hp,8);
  r3=play(r3,third);
  assert.equal(r3.phase,'victory');
  assert.deepEqual(r3.rounds,[3,2,4]);
  assert.deepEqual(r3.upgrades,['pistons','plates']);
  assert.deepEqual(parseSave(JSON.stringify(r3)),r3);
});

test('defeat can be retried and only resets the current encounter', () => {
  const start=reduceRun(play(newRun(),first),{type:'upgrade',id:'governor'});
  assert.equal(start.battle.ap,5);
  const failed={...start,battle:{...start.battle,units:start.battle.units.map(u=>u.side==='crew'?{...u,hp:0}:u)}};
  const lost=end(failed);
  assert.equal(lost.phase,'defeat');
  assert.deepEqual(reduceRun(lost,{type:'retry'}),start);
});
