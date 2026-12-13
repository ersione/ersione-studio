import assert from 'node:assert/strict';
import test from 'node:test';
import {createGame,choose,spawn,step,BOSS_TIME,W,H,orb} from '../src/starsurvival/engine.mjs';
const run=(g,n,m)=>{for(let i=0;i<n;i++)step(g,.04,m);return g;};
test('seed reproduces enemy spawns, and a frame cannot fast-forward the encounter',()=>{
  const a=run(createGame(35),75,{x:1}),b=run(createGame(35),75,{x:1});
  assert.deepEqual(a,b);
  const c=createGame();step(c,100);assert.equal(c.t,.05);assert.equal(c.boss,false);
});
test('dash gives a short invulnerable burst and respects cooldown',()=>{
  const g=createGame();spawn(g,'shell',g.p.x,g.p.y);
  const x=g.p.x;step(g,.04,{x:1,dash:true});
  assert.ok(g.p.x-x>18);assert.equal(g.p.hp,100);assert.ok(g.p.cd>3);
  run(g,125,{x:1});assert.equal(g.p.x,W-15);assert.ok(g.p.y<H);
});
test('level gains pause simulation and only offered upgrades apply',()=>{
  const g=createGame();g.gems.push({x:g.p.x,y:g.p.y,v:g.need});
  step(g,.04);assert.equal(g.status,'upgrade');assert.equal(g.level,2);
  const t=g.t;step(g,.04);assert.equal(g.t,t);assert.equal(choose(g,'unknown'),false);
  const id=g.choices[0];assert.equal(choose(g,id),true);assert.equal(g.mods[id],1);
  assert.equal(g.status,'playing');
});
test('automatic shots destroy nearby enemies and drop collectible fragments',()=>{
  const g=createGame();g.spawnIn=100;g.rocksIn=100;
  spawn(g,'mite',g.p.x+65,g.p.y);
  run(g,22);assert.equal(g.kills,1);assert.equal(g.enemies.length,0);
  assert.ok(g.gems.length||g.xp>0);
});
test('meteor warning precedes damage and death ends simulation',()=>{
  const g=createGame();g.p.hp=25;g.spawnIn=100;g.rocksIn=0;
  step(g,.04);assert.equal(g.p.hp,25);assert.equal(g.rings.length,1);
  run(g,29);assert.equal(g.status,'lost');assert.equal(g.p.hp,0);
});
test('two-stage boss, orbital upgrade, and victory condition are reachable',()=>{
  const g=createGame();g.t=BOSS_TIME-.01;g.spawnIn=100;g.rocksIn=100;
  step(g,.04);assert.equal(g.bossPhase,1);
  const boss=g.enemies.find(e=>e.type==='boss');
  boss.hp=210;step(g,.04);assert.equal(g.bossPhase,2);
  g.mods.orbit=1;boss.hp=1;const o=orb(g,0);boss.x=o.x;boss.y=o.y;
  step(g,.04);assert.equal(g.status,'won');assert.equal(g.kills,1);
});
test('default expedition can be cleared through movement, dashes and normal upgrades',()=>{
  const g=createGame(), order=['coil','prism','orbit','burst','armor','drive'];
  for(let i=0;i<3000&&!['won','lost'].includes(g.status);i++){
    if(g.status==='upgrade')choose(g,order.find(id=>g.choices.includes(id)));
    const a=g.t*.47,p=g.p;
    step(g,.04,{
      x:(400+245*Math.cos(a)-p.x)/30,
      y:(280+155*Math.sin(a)-p.y)/30,
      dash:g.rings.some(r=>r.t>0&&r.t<.27&&Math.hypot(r.x-p.x,r.y-p.y)<r.r),
    });
  }
  assert.equal(g.status,'won');
  assert.ok(g.t>BOSS_TIME&&g.t<110&&g.kills>30&&g.level>4);
});
