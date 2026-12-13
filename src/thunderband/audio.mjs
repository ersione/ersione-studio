const perf=()=>performance.now()/1000;

export class BandAudio {
 constructor(muted=false){
  this.context=null;this.master=null;this.voices=new Set();this.muted=muted;
  this.clock=null;this.origin=0;this.hold=0;this.active=false;this.index=0;this.epoch=0;
 }
 unlock(){
  if(this.muted)return;
  try{
   const Ctx=globalThis.AudioContext||globalThis.webkitAudioContext;
   if(!Ctx)return;
   if(!this.context){
    this.context=new Ctx();
    this.master=this.context.createGain();
    this.master.gain.value=.46;
    this.master.connect(this.context.destination);
   }
   if(this.context.state!=='running')this.context.resume().catch(()=>{});
  }catch{/* No Web Audio permission/support: preserve the visual clock. */}
 }
 setMuted(muted){
  this.muted=muted;
  if(muted)this.stopVoices();
  else this.unlock();
  if(this.active&&this.score)this.index=this.firstAfter(this.time());
 }
 get audible(){return !this.muted&&this.context?.state==='running'&&!!this.master;}
 firstAfter(t){const idx=this.score.events.findIndex(event=>event.at>=t-.018);return idx<0?this.score.events.length:idx;}
 begin(score,at=0){
  this.stopVoices();this.score=score;this.active=true;this.hold=at;
  this.epoch=perf();this.clock=this.audible?'audio':'performance';
  this.origin=(this.clock==='audio'?this.context.currentTime:this.epoch)-at;
  this.index=this.firstAfter(at);
 }
 restartClock(t,clock){
  const now=clock==='audio'?this.context.currentTime:perf();
  this.origin=now-t;this.clock=clock;
 }
 time(){
  if(!this.active)return this.hold;
  const next=this.context?.state==='running'?'audio':'performance';
  if(next!==this.clock){
   const estimate=Math.max(this.hold,this.hold+Math.min(.1,perf()-this.epoch));
   this.restartClock(estimate,next);
  }
  this.hold=Math.max(this.hold,(this.clock==='audio'?this.context.currentTime:perf())-this.origin);
  this.epoch=perf();
  return this.hold;
 }
 pause(){
  this.hold=this.time();this.active=false;this.stopVoices();return this.hold;
 }
 stopVoices(){
  for(const node of this.voices){try{node.stop();}catch{}}
  this.voices.clear();
 }
 close(){this.pause();this.context?.close?.().catch(()=>{});}
 schedule(){
  if(!this.active||!this.score)return this.time();
  const t=this.time();
  for(;this.index<this.score.events.length;this.index++){
   const event=this.score.events[this.index];
   if(event.at>t+.14)break;
   if(this.audible&&event.at>=t-.055){
    this.render(event,Math.max(this.context.currentTime+.004,this.context.currentTime+(event.at-t)));
   }
  }
  return t;
 }
 tone(at,hz,length,level,type='sine',tail=hz,lane=null){
  if(!this.audible)return;
  const ctx=this.context,o=ctx.createOscillator(),env=ctx.createGain();
  o.type=type;
  o.frequency.setValueAtTime(hz,at);
  if(tail!==hz)o.frequency.exponentialRampToValueAtTime(tail,at+length*.70);
  env.gain.setValueAtTime(.0001,at);
  env.gain.exponentialRampToValueAtTime(level,at+.008);
  env.gain.exponentialRampToValueAtTime(.0001,at+length);
  o.connect(env);
  const pan=lane!==null&&ctx.createStereoPanner?ctx.createStereoPanner():null;
  if(pan){pan.pan.value=lane===0?-.58:.58;env.connect(pan);pan.connect(this.master);}
  else env.connect(this.master);
  this.voices.add(o);
  o.onended=()=>{this.voices.delete(o);o.disconnect();env.disconnect();pan?.disconnect();};
  o.start(at);o.stop(at+length+.013);
 }
 render(event,at){
  const room=this.score.room.id;
  if(event.kind==='pulse'){
   this.tone(at,event.strong?130:263,event.strong?.20:.085,event.strong?.31:.128,'sine',event.strong?51:170);
   if(event.strong){
    this.tone(at,event.hz/2,.39,.16,'triangle');
    this.tone(at+.02,event.hz*(room==='mirror'?1.498:1.334),room==='storm'?.31:.49,.073,'sine');
   }else if(room==='mirror'||room==='storm'){
    this.tone(at+.026,event.hz*2,.096,.069,'triangle');
   }
  }else{
   this.tone(at,event.hz,room==='owl'?.27:.19,.25,room==='storm'?'sawtooth':'triangle',event.hz,event.lane);
   this.tone(at+.006,event.hz*(room==='mirror'?2.67:2),.15,.073,'sine',event.hz*2,event.lane);
  }
 }
 tap(lane,result){
  if(!this.audible||!result)return;
  const t=this.context.currentTime+.004;
  if(result==='stray'){this.tone(t,108,.095,.09,'triangle',75,lane);return;}
  const hz=this.score.room.pitch*(lane===0?1.6:2.2);
  this.tone(t,hz,.15,.24,'triangle',hz*.98,lane);
  if(result==='perfect')this.tone(t+.014,hz*2,.18,.096,'sine',hz*2,lane);
 }
}
