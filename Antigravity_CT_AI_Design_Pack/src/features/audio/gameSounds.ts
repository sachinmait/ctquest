// Short original synthesised effects. No media files, permissions or network.
export type GameCue='move'|'hint'|'start'|'success'|'retry'|'save';
const notes:Record<GameCue,readonly number[]>={
 move:[560],hint:[440,530],start:[392,523],success:[523,659,784],retry:[392,440],save:[659,784]
};
let context:AudioContext|undefined;
let lastMove=0;
const active=new Set<OscillatorNode>();
export function silenceGameSounds(){
 for(const tone of active){try{tone.stop();}catch{/* already ended */}}
 active.clear();
}
export function gameSound(enabled:boolean,cue:GameCue){
 if(!enabled||typeof window==='undefined'||!window.AudioContext)return;
 const now=performance.now();
 if(cue==='move'&&now-lastMove<90)return;
 if(cue==='move')lastMove=now;
 try{
  context??=new AudioContext();
  const ctx=context;
  if(ctx.state==='suspended')void ctx.resume().catch(()=>{});
  // Cancel previous cues so rapid input never layers loud sounds.
  silenceGameSounds();
  const at=ctx.currentTime;
  notes[cue].forEach((hz,i)=>{
   const oscillator=ctx.createOscillator(),gain=ctx.createGain();
   const start=at+i*.085,end=start+.105;
   oscillator.type='sine';oscillator.frequency.value=hz;
   gain.gain.setValueAtTime(.0001,start);
   gain.gain.exponentialRampToValueAtTime(.035,start+.012);
   gain.gain.exponentialRampToValueAtTime(.0001,end);
   oscillator.connect(gain);gain.connect(ctx.destination);
   oscillator.onended=()=>{active.delete(oscillator);oscillator.disconnect();gain.disconnect();};
   active.add(oscillator);oscillator.start(start);oscillator.stop(end);
  });
 }catch{/* Unsupported audio remains silent. Visual feedback is always present. */}
}
