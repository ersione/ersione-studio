import test from 'node:test';
import assert from 'node:assert/strict';
import {CHAPTERS, STEP, chooseHook, makeRun, parseSave, resetAtBeacon, step, waveAt, windAt} from '../src/starfisher/engine.mjs';

const playableRoute=[
  [[0,65,12,120,210],[0,35,-10,30,325],[0,65,12,120,130],[0,48,46,175,210],[0,65,27,30,130]],
  [[0,48,-10,30,325],[0,65,12,120,130],[0,65,12,30,325],[0,48,27,145,260],[0,65,-10,120,260],[0,65,100,120,325],[0,65,-10,30,260]],
  [[0,65,27,145,210],[0,48,12,145,210],[0,65,-10,30,325],[0,65,46,175,210],[0,65,12,120,210],[0,48,12,120,170],[0,65,27,30,260]],
];

function cross(run,i,[wait,jumpDist,cast,release,brake]) {
  const {p,level}=run;
  const h=run.hooks[i],next=level.platforms[i+1],prev=level.platforms[i];
  const required=level.stars.reduce((m,s,j)=>m|(s.x<next.right?1<<j:0),0);
  for(let j=0;j<Math.round(wait/STEP);j++)step(run);
  let jumped=false,hooked=false,released=false,braked=false,latches=0;
  for(let tick=0;tick<500;tick++){
    const jump=!jumped&&p.x>=prev.right-jumpDist;
    jumped ||= jump;
    hooked ||= p.x>=prev.right-cast;
    released ||= Boolean(p.rope&&p.x>=h.x+release);
    braked ||= Boolean(released&&p.x>=next.right-brake);
    const dir=braked?(p.vx>174?-1:0):1;
    step(run,{right:dir===1,left:dir===-1,jump,hook:hooked&&!released,aim:h});
    latches+=run.fx.filter(e=>e.type==='latch').length;
    assert.equal(run.falls,0,'the scripted swing does not fall or hit a wave');
    if(run.finished||(p.floor===i+1&&(run.stars&required)===required)) {
      assert.equal(latches,1,'crossed using exactly one grapple');
      return;
    }
  }
  assert.fail('cannot reach platform '+(i+1));
}

test('three chapters clear from fresh state using only the public player inputs',()=>{
  for(const [i,route] of playableRoute.entries()){
    const run=makeRun(i);
    route.forEach((commands,segment)=>cross(run,segment,commands));
    for(let j=0;j<500&&!run.finished;j++)step(run,{right:true});
    assert.ok(run.finished,CHAPTERS[i].title);
    assert.equal(run.stars,(1<<CHAPTERS[i].stars.length)-1);
    assert.ok(run.checkpoint>=3);
  }
});

test('repeated jumping cannot skip several objectives or finish from the last island without earlier stars',()=>{
  for(const [i,stage] of CHAPTERS.entries()){
    const trial=makeRun(i);
    let progress=0;
    for(let j=0;j<850;j++){
      const platform=stage.platforms[trial.p.floor];
      step(trial,{right:true,jump:Boolean(platform&&trial.p.x>platform.right-16)});
      progress=Math.max(progress,trial.checkpoint);
    }
    // A well-timed first updraft in the storm can substitute for one hook.
    assert.ok(progress<2);
    assert.equal(trial.finished,false);
    const last=makeRun(i,stage.platforms.length-1,0);
    for(let j=0;j<450;j++)step(last,{right:true});
    assert.equal(last.finished,false);
  }
});

test('aim and high-target input support separate traversal lines through the storm',()=>{
  const run=makeRun(1,1,1);
  run.p.x=891;run.p.y=315;
  assert.equal(chooseHook(run,{right:true}),run.hooks[1]);
  const upper=run.hooks[7];
  assert.equal(chooseHook(run,{right:true,aim:upper}),upper);
  assert.equal(chooseHook(run,{right:true,high:true}),upper);
  assert.ok(windAt(run.level.winds[0],1)<0);
  assert.ok(windAt(run.level.winds[1],1)>0);
  const motion=upper.y;
  for(let t=0;t<18;t++)step(run);
  assert.notEqual(upper.y,motion);
});

test('moon telegraph precedes an attack; the last seal triggers a second, shorter wave',()=>{
  const field=CHAPTERS[2].waves[0],at=offset=>offset-field.delay;
  assert.equal(waveAt(field,at(2.45),0),'warning');
  assert.equal(waveAt(field,at(3.23),0),'strike');
  assert.equal(waveAt(field,at(3.48),3),'quiet');
  assert.equal(waveAt(field,at(3.8),3),'warning');
  assert.equal(waveAt(field,at(4.23),3),'strike');
  assert.equal(waveAt(field,at(4.23),2),'quiet');
});

test('beacon persists earned stars and restores the timer; a fall cannot bank unrecorded stars',()=>{
  const run=makeRun(0);
  cross(run,0,playableRoute[0][0]);
  assert.equal(run.checkpoint,1);
  assert.equal(run.banked,1);
  cross(run,1,playableRoute[0][1]);
  assert.equal(run.stars,3);
  for(let j=0;j<400&&run.falls===0;j++)step(run,{right:true});
  assert.equal(run.falls,1);
  for(let j=0;j<72;j++)step(run);
  assert.equal(run.stars,1);
  assert.equal(run.checkpoint,1);
  const restored=resetAtBeacon(run);
  assert.equal(restored.p.floor,1);assert.equal(restored.stars,1);assert.equal(restored.t,run.t);assert.equal(restored.falls,1);
  const saved=parseSave(JSON.stringify({unlocked:1,active:1,checkpoints:[1,0,1],stars:[1,0,7],at:[{time:2.5,falls:1}]}));
  assert.deepEqual(saved.checkpoints,[1,0,0]);
  assert.deepEqual(saved.stars,[1,0,0]);
  assert.deepEqual(saved.at[0],{time:2.5,falls:1});
  assert.equal(parseSave('corrupt').unlocked,0);
  assert.equal(parseSave(JSON.stringify({checkpoints:[1],stars:[0]})).checkpoints[0],0);
});
