// Short synthesized cues and a quiet procedural score; no downloads or autoplay.
const cues={
  fire:[[540,.08,'triangle',.073,-270]],
  dash:[[190,.17,'sine',.15,540]],
  shard:[[790,.15,'sine',.13],[1185,.19,'sine',.1,0,.04]],
  heal:[[660,.21,'triangle',.115],[880,.22,'triangle',.1,0,.06]],
  warning:[[240,.18,'triangle',.13],[240,.18,'triangle',.12,0,.26]],
  pop:[[161,.18,'triangle',.16,-90]],
  damage:[[101,.28,'triangle',.19,-59]],
  boss:[[164,.35,'triangle',.15],[244,.33,'triangle',.095,0,.16],[326,.44,'triangle',.09,0,.28]],
  cleared:[[494,.32,'sine',.12],[622,.32,'sine',.1,0,.12],[741,.45,'sine',.12,0,.25],[988,.63,'triangle',.08,0,.4]],
  lost:[[288,.34,'triangle',.13,-102],[132,.35,'sine',.1,-30,.16]]
}
const motif=[[196,294,392,440,392,294,247,294],[174.6,261.6,349.2,440,349.2,261.6,220,261.6],[164.8,246.9,329.6,392,329.6,246.9,207.6,246.9]]
export function makeSound(){
  let ctx,master,muted=false,index=-1
  const note=(f,d,type,vol,bend=0,offset=0)=>{
    if(!ctx||ctx.state!=='running'||muted)return
    const t=ctx.currentTime+offset,o=ctx.createOscillator(),g=ctx.createGain()
    o.type=type;o.frequency.value=f
    if(bend)o.frequency.exponentialRampToValueAtTime(Math.max(26,f+bend),t+d)
    g.gain.setValueAtTime(.001,t)
    g.gain.exponentialRampToValueAtTime(vol,t+.016)
    g.gain.exponentialRampToValueAtTime(.001,t+d)
    o.connect(g);g.connect(master);o.start(t);o.stop(t+d+.012)
  }
  return {
    init(){
      if(muted)return
      const C=window.AudioContext||window.webkitAudioContext
      if(!C)return
      try{
        if(!ctx){ctx=new C();master=ctx.createGain();master.gain.value=.26;master.connect(ctx.destination)}
        if(ctx.state==='suspended')ctx.resume().catch(()=>{})
      }catch{}
    },
    mute(v){
      muted=v
      if(ctx&&master)master.gain.setTargetAtTime(v?0:.26,ctx.currentTime,.02)
    },
    reset(){index=-1},
    play(name){for(const args of cues[name]||[])note(...args)},
    music(t,ch,boss){
      const n=Math.floor(t/(boss?.37:.6))
      if(n===index)return
      index=n
      const choices=motif[ch],f=choices[n%choices.length]
      note(f,1.15,'sine',.048)
      if(n%8===0){note(f/2,2.7,'sine',.11);note(choices[2]/2,2.42,'triangle',.036,0,.04)}
      if(n%4===2)note(f*2,.75,'sine',.036,0,.12)
    },
    close(){if(ctx&&ctx.state!=='closed')ctx.close().catch(()=>{});ctx=null;master=null}
  }
}
