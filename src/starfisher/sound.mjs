const palette={
  start:[196,293.66,392,493.88,587.33], latch:[392,587.33,783.99],
  release:[349.23,293.66], star:[523.25,659.26,783.99,1046.5],
  save:[261.63,392,523.25,659.26], fall:[189,141,96], shock:[159,108,75],
  win:[261.63,392,523.25,659.26,783.99,1046.5], jump:[330], miss:[225],
};
export function makeSoundscape() {
  let audio=null, bus=null;
  const active=new Set();
  function play(type,chapter=0){
    const notes=palette[type];
    if(!notes||document.hidden)return;
    try {
      const A=window.AudioContext||window.webkitAudioContext;
      if(!A)return;
      if(!audio){
        audio=new A();
        bus=audio.createGain();
        bus.gain.value=.58;
        bus.connect(audio.destination);
      }
      if(audio.state==='suspended')audio.resume().catch(()=>{});
      const bell=['latch','star','win','start','save'].includes(type);
      const quick=['jump','miss','release'].includes(type);
      notes.forEach((f,i)=>{
        const t=audio.currentTime+i*(bell?.073:.043), end=t+(bell?.74:quick?.11:.30);
        const osc=audio.createOscillator(), gain=audio.createGain();
        osc.type=bell?'sine':'triangle';
        osc.frequency.setValueAtTime(f*(chapter===1?.89:chapter===2?.94:1),t);
        if(type==='fall'||type==='shock')osc.frequency.exponentialRampToValueAtTime(f*.46,end);
        gain.gain.setValueAtTime(.0001,t);
        gain.gain.exponentialRampToValueAtTime((quick?.043:.079)/(1+i*.33),t+(bell?.032:.012));
        gain.gain.exponentialRampToValueAtTime(.0001,end);
        osc.connect(gain);gain.connect(bus);active.add(osc);
        osc.onended=()=>{active.delete(osc);osc.disconnect();gain.disconnect();};
        osc.start(t);osc.stop(end+.01);
      });
    } catch { /* Browser audio lifecycle is independent of the campaign. */ }
  }
  const stop=()=>{for(const osc of active){try{osc.stop();}catch{}}active.clear();};
  return {play, stop, close(){stop();audio?.close().catch(()=>{});audio=null;bus=null;}};
}
