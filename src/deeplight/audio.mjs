// Original synthesized pressure ambience and interface cues. No samples or requests.
export function acoustic(){
 let ctx=null,master=null,drone=null,hum=null,noize=null,active=false,enabled=true;
 const stop=()=>{if(!ctx||!hum)return;for(const n of [drone,noize])try{n?.stop();}catch{}hum=null;drone=null;noize=null;};
 const ensure=()=>{
  if(!enabled)return false;
  const Audio=window.AudioContext||window.webkitAudioContext;
  if(!Audio)return false;
  if(!ctx){ctx=new Audio();master=ctx.createGain();master.gain.value=.63;master.connect(ctx.destination);}
  if(ctx.state==='suspended')ctx.resume().catch(()=>{});
  return true;
 };
 function bed(){
  if(!active||hum||!ensure())return;
  const at=ctx.currentTime;
  hum=ctx.createGain();hum.gain.setValueAtTime(0,at);hum.gain.linearRampToValueAtTime(.2,at+.55);hum.connect(master);
  drone=ctx.createOscillator();drone.type='sine';drone.frequency.value=46.25;
  const low=ctx.createGain();low.gain.value=.2;drone.connect(low);low.connect(hum);drone.start();
  const b=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),samples=b.getChannelData(0);
  let rolling=0;
  for(let i=0;i<samples.length;i++){rolling=rolling*.92+(Math.random()-.5)*.12;samples[i]=rolling;}
  noize=ctx.createBufferSource();noize.buffer=b;noize.loop=true;
  const filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=245;
  noize.connect(filter);filter.connect(hum);noize.start();
 }
 function tone(f,end,off,len,amp,wave='sine'){
  const at=ctx.currentTime+off,o=ctx.createOscillator(),g=ctx.createGain();
  o.type=wave;o.frequency.setValueAtTime(f,at);o.frequency.exponentialRampToValueAtTime(end,at+len);
  g.gain.setValueAtTime(.001,at);g.gain.linearRampToValueAtTime(amp,at+.018);g.gain.exponentialRampToValueAtTime(.0001,at+len);
  o.connect(g);g.connect(master);o.start(at);o.stop(at+len+.025);o.onended=()=>{o.disconnect();g.disconnect();};
 }
 const api={
  enable(next){enabled=next;if(!next){stop();if(master)master.gain.value=0;}else{if(master)master.gain.value=.63;bed();}},
  active(next){active=next;if(next)bed();else stop();},
  cue(type){
   if(!type||!ensure())return;
   if(type==='sonar'){tone(638,414,0,.57,.16);tone(838,601,.13,.59,.043);}
   if(type==='found'){tone(774,725,0,.13,.078);tone(990,895,.11,.19,.08);}
   if(type==='recover'){tone(260,260,0,.34,.09);tone(390,389,.11,.41,.09);tone(523,520,.22,.57,.078);}
   if(type==='bump'){tone(115,44,0,.35,.19,'triangle');}
   if(type==='dock'){tone(192,172,0,.23,.10);tone(258,245,.15,.32,.08);}
   if(type==='lost'){tone(220,161,0,.55,.11);tone(174,101,.36,.5,.095);}
   if(type==='secure'||type==='start')for(const [i,f] of (type==='secure'?[165,247,330,412,495]:[110,165,220]).entries())tone(f,f,i*.10,.76,.073);
  },
  dispose(){stop();ctx?.close().catch(()=>{});ctx=null;master=null;}
 };
 return api;
}
