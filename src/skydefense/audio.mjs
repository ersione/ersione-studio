const cues={
 build:[['triangle',294,392,.13,.11,0],['sine',523,523,.2,.08,.09]],
 select:[['sine',420,590,.065,.055,0]],
 start:[['triangle',159,156,.31,.14,0],['triangle',200,230,.27,.11,.09],['sine',294,351,.41,.1,.18]],
 charge:[['sine',184,90,.31,.17,0],['triangle',370,250,.26,.08,.09]],
 strike:[['sawtooth',201,38,.45,.09,0],['triangle',470,68,.19,.13,.02],['sine',97,42,.6,.16,.03]],
 win:[['sine',294,300,.53,.13,0],['triangle',440,440,.45,.1,.11],['sine',587,587,.7,.1,.22],['sine',740,740,.67,.105,.33]],
 lose:[['sine',175,98,.62,.16,0],['triangle',130,78,.45,.07,.12]],
 bolt:[['triangle',410,244,.08,.027,0]],
 frost:[['sine',580,820,.12,.036,0]],
 prism:[['triangle',122,56,.18,.076,0]],
 arc:[['square',230,100,.095,.025,0]],
 leak:[['triangle',190,103,.35,.12,0]],
 gate:[['triangle',152,191,.25,.1,0],['sine',299,274,.37,.08,.06]],
}
const notes=[[146.83,220,293.66,329.63],[130.81,196,261.63,349.23],[110,164.81,220,311.13]]
export function createAudio(){
 let ctx=null,bus=null,enabled=true,lastShot=-99
 const begin=()=>{
   if(!enabled)return
   try{
     if(!ctx){
       const Audio=window.AudioContext??window.webkitAudioContext
       if(!Audio)return
       ctx=new Audio()
       bus=ctx.createGain();bus.gain.value=.38
       const compressor=ctx.createDynamicsCompressor()
       bus.connect(compressor);compressor.connect(ctx.destination)
     }
     if(ctx.state==='suspended')ctx.resume().catch(()=>{})
   }catch{}
 }
 function tone([type,from,to,len,amp,delay]){
   try{
     const t=ctx.currentTime+delay,o=ctx.createOscillator(),g=ctx.createGain()
     o.type=type;o.frequency.setValueAtTime(from,t);o.frequency.exponentialRampToValueAtTime(to,t+len)
     g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(amp,t+Math.min(.048,len/4));g.gain.exponentialRampToValueAtTime(.001,t+len)
     o.connect(g);g.connect(bus);o.start(t);o.stop(t+len+.025);o.onended=()=>{o.disconnect();g.disconnect()}
   }catch{}
 }
 return {
  begin,
  cue(name){
   if(!ctx||!bus||!enabled||!cues[name])return
   if(['bolt','frost','prism','arc'].includes(name)){
     if(ctx.currentTime-lastShot<.155)return
     lastShot=ctx.currentTime
   }
   cues[name].forEach(tone)
  },
  air(mission,beat){
   if(!ctx||!bus||!enabled)return
   const f=notes[mission][beat%4]
   tone(['sine',f,f,1.35,.067,0]);tone(['triangle',f/2,f/2,1.5,.04,.04])
  },
  set(on){
   enabled=on
   if(on)begin()
   if(ctx&&bus)bus.gain.setTargetAtTime(on?.38:0,ctx.currentTime,.025)
  },
  close(){if(ctx)ctx.close().catch(()=>{});ctx=null;bus=null}
 }
}
