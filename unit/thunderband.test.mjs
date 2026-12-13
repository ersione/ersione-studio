import assert from 'node:assert/strict';
import test from 'node:test';
import {advanceTake,buildScore,completeMovement,createTake,ENCORES,getPhase,initialProgress,startCheckpoint,strike,takeResult,validateProgress} from '../src/thunderband/score.mjs';
import {BandAudio} from '../src/thunderband/audio.mjs';

function play(score,difference=0,offset=0){
 const take=createTake(score);
 for(const note of score.notes)strike(take,note.lane,note.at+difference,offset);
 advanceTake(take,score.end+.01);
 return takeResult(take);
}
test('six authored charts use strictly ordered call–response phrases, with inverted and chord rules',()=>{
 for(let chapter=0;chapter<3;chapter++)for(let movement=0;movement<2;movement++){
  const score=buildScore(chapter,movement);
  assert.ok(score.notes.length>=15);
  assert.equal(score.notes.length,score.cues.length);
  assert.equal(score.room.bpm,[94,110,124][chapter]);
  assert.equal(score.room.meter,chapter===2?3:4);
  assert.equal(getPhase(score,score.beat).kind,'count');
  assert.ok(score.events.every((event,i,events)=>!i||events[i-1].at<=event.at));
  score.notes.forEach((note,i)=>{
   const cue=score.cues[i];
   assert.equal(note.lane,chapter===1?1-cue.lane:cue.lane);
   assert.equal(getPhase(score,note.at+1e-6).kind,'answer');
   assert.equal(getPhase(score,cue.at+1e-6).kind,'call');
   assert.ok(Math.abs(note.at-cue.at-score.room.meter*score.beat)<1e-9);
   if(note.pair)assert.ok(score.notes.some(x=>x.at===note.at&&x.lane!==note.lane&&x.pair));
  });
  assert.equal(score.notes.some(n=>n.pair),chapter===2);
  assert.equal(play(score).accuracy,100);
  assert.ok(play(score,.10).passed);
  assert.equal(play(score,.15).accuracy,64);
  assert.ok(!play(score,.15).passed);
 }
});
test('judgment has independent lanes, one strike per note, and reversible latency compensation',()=>{
 const score=buildScore(2,1),take=createTake(score),note=score.notes[0];
 assert.equal(strike(take,0,score.cues[0].at),null);
 assert.equal(strike(take,note.lane,note.at+.10,100),'perfect');
 assert.equal(strike(take,note.lane,note.at+.10,100),'stray');
 assert.equal(strike(take,1-note.lane,note.at+.10,100),'perfect');
 assert.equal(take.perfect,2);
 assert.equal(take.stray,1);
 advanceTake(take,score.end+.5);
 assert.equal(take.miss,score.notes.length-2);
 assert.equal(take.state,'finished');
 assert.equal(strike(take,note.lane,note.at),null);
 const normal=play(score,.075,0),correct=play(score,.075,75);
 assert.equal(normal.timing,75);assert.equal(correct.timing,0);
 assert.ok(correct.accuracy>normal.accuracy);
});
test('checkpoint resumes second movement, next boss unlocks only after both passes, records survive a slower replay',()=>{
 let progress=initialProgress();
 for(let chapter=0;chapter<3;chapter++){
  progress=startCheckpoint(progress,chapter);
  const first=play(buildScore(chapter,0)), second=play(buildScore(chapter,1));
  const fail={...first,passed:false,accuracy:5};
  assert.equal(completeMovement(progress,chapter,0,null,fail),progress);
  assert.equal(completeMovement(progress,chapter,1,null,second),progress);
  progress=completeMovement(progress,chapter,0,null,first);
  const reloaded=validateProgress(JSON.parse(JSON.stringify(progress)));
  assert.equal(reloaded.checkpoint.movement,1);assert.equal(reloaded.checkpoint.first.accuracy,100);
  assert.equal(reloaded.unlocked,chapter);
  progress=completeMovement(reloaded,chapter,1,reloaded.checkpoint.first,second);
  assert.equal(progress.checkpoint,null);
  assert.equal(progress.unlocked,Math.min(chapter+1,2));
 }
 assert.equal(progress.crowned,true);assert.equal(validateProgress(progress).crowned,true);
 const slower=play(buildScore(2,1),.10);
 progress=completeMovement(progress,2,1,play(buildScore(2,0),.1),slower);
 assert.equal(progress.records[2].accuracy,100);
});
test('invalid and inconsistent sync data cannot open a locked chapter; practice cannot alter records',()=>{
 const input={version:1,unlocked:2,checkpoint:{chapter:2,movement:1,first:null},offset:-95,muted:true,crowned:true};
 const clean=validateProgress(input);
 assert.deepEqual(clean,{...initialProgress(),offset:-95,muted:true});
 assert.equal(completeMovement(clean,'practice',0,null,play(buildScore('practice'))),clean);
 const good=startCheckpoint(clean,0,1,play(buildScore(0,0)));
 assert.deepEqual(validateProgress({...good,checkpoint:{chapter:0,movement:1,first:{too:'old'}}}).checkpoint,{chapter:0,movement:0,first:null});
});
test('Web Audio is opt-in, pre-schedules the score, and silence cancels scheduled voices without resetting time',()=>{
 const old=globalThis.AudioContext;
 let contexts=0;
 const voices=[];
 const param=()=>({value:0,setValueAtTime(){},exponentialRampToValueAtTime(){}});
 const node=()=>({connect(){},disconnect(){}});
 class AudioFixture {
  constructor(){contexts++;this.state='running';this.currentTime=10;this.destination=node();}
  resume(){this.state='running';return Promise.resolve();}
  close(){this.state='closed';return Promise.resolve();}
  createStereoPanner(){return {...node(),pan:{value:0}};}
  createGain(){return {...node(),gain:param()};}
  createOscillator(){const v={...node(),frequency:param(),stops:0,start(t){this.started=t;},stop(t){this.stops++;this.end=t;}};voices.push(v);return v;}
 }
 globalThis.AudioContext=AudioFixture;
 try{
  const b=new BandAudio(true);
  b.unlock();
  assert.equal(contexts,0);
  b.setMuted(false);
  assert.equal(contexts,1);
  const score=buildScore(0,0);
  b.begin(score);
  b.schedule();assert.ok(voices.length>=3);assert.ok(voices.every(v=>v.started>=10));
  b.context.currentTime+=score.beat-.07;b.schedule();
  assert.ok(voices.at(-1).started>=10+score.beat-.001);
  const t=b.time();
  b.setMuted(true);
  assert.ok(voices.every(v=>v.stops===2));
  b.context.currentTime+=.15;
  assert.ok(b.time()>t);
  const count=voices.length;b.schedule();assert.equal(voices.length,count);
  const paused=b.pause();b.context.currentTime+=2;assert.equal(b.time(),paused);
  b.setMuted(false);b.begin(score,paused);assert.equal(b.time(),paused);
  b.close();
 }finally{
  if(old)globalThis.AudioContext=old;else delete globalThis.AudioContext;
 }
});
