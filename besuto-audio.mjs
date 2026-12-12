// Original synthesized NNB sound effects. No external recordings are required.
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
export function spatialMix(distance,side=0){
 return {gain:1/(1+(Math.max(0,distance)/9)**2),pan:clamp(side,-1,1)};
}
export function createGameAudio({Context=globalThis.AudioContext??globalThis.webkitAudioContext,storage=null,random=Math.random}={}){
 let context,master,room,noise,vent,ventGain,enabled=true,volume=.65,active=true,ready=false;
 const counts={step:0,swish:0,impact:0,chain:0,bell:0,ui:0};
 try{enabled=storage?.getItem('nnb.sfx.enabled')!=='0';const v=storage?.getItem('nnb.sfx.volume');if(v!=null&&Number.isFinite(+v))volume=clamp(+v,0,1);}catch{}
 function persist(){try{storage?.setItem('nnb.sfx.enabled',enabled?'1':'0');storage?.setItem('nnb.sfx.volume',String(volume));}catch{}}
 function level(){if(master)master.gain.setTargetAtTime(enabled&&active&&ready?volume:0,context.currentTime,.045);}
 function unlock(){
  if(!Context)return;
  try{
   if(!context){
    context=new Context();
    master=context.createGain();master.gain.value=0;master.connect(context.destination);
    room=context.createConvolver();
    const impulse=context.createBuffer(2,Math.floor(context.sampleRate*.65),context.sampleRate);
    for(let channel=0;channel<2;channel++){const data=impulse.getChannelData(channel);for(let i=0;i<data.length;i++)data[i]=(random()*2-1)*(1-i/data.length)**3;}
    room.buffer=impulse;
    const wet=context.createGain();wet.gain.value=.13;room.connect(wet).connect(master);
    noise=context.createBuffer(1,Math.floor(context.sampleRate*2),context.sampleRate);
    const data=noise.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=random()*2-1;
    vent=context.createBufferSource();vent.buffer=noise;vent.loop=true;
    const filter=context.createBiquadFilter();filter.type='lowpass';filter.frequency.value=130;
    ventGain=context.createGain();ventGain.gain.value=0;
    vent.connect(filter).connect(ventGain).connect(master);vent.start();
   }
   level();if(context.state==='suspended')context.resume().catch(()=>{});
  }catch{/* unsupported audio must never stop gameplay */}
 }
 function output(distance=0,side=0){
  const {gain,pan}=spatialMix(distance,side);
  const out=context.createGain();out.gain.value=gain;
  const panner=context.createStereoPanner?.();
  if(panner){panner.pan.value=pan;out.connect(panner);panner.connect(master);panner.connect(room);}
  else{out.connect(master);out.connect(room);}
  return out;
 }
 function noiseBurst({frequency=900,duration=.1,volume=.08,delay=0,type='lowpass',distance=0,side=0}={}){
  const t=context.currentTime+delay,source=context.createBufferSource(),filter=context.createBiquadFilter(),gain=context.createGain();
  const out=output(distance,side);
  source.buffer=noise;filter.type=type;filter.frequency.value=frequency;
  gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(Math.max(.0002,volume),t+.009);
  gain.gain.exponentialRampToValueAtTime(.0001,t+duration);
  source.connect(filter).connect(gain).connect(out);source.onended=()=>{source.disconnect();filter.disconnect();gain.disconnect();out.disconnect();};source.start(t,random()*.8,duration+.02);
 }
 function tone({frequency=110,end=frequency,duration=.16,volume=.06,delay=0,type='sine',distance=0,side=0}={}){
  const t=context.currentTime+delay,osc=context.createOscillator(),gain=context.createGain(),out=output(distance,side);
  osc.type=type;osc.frequency.setValueAtTime(frequency,t);osc.frequency.exponentialRampToValueAtTime(end,t+duration);
  gain.gain.setValueAtTime(volume,t);gain.gain.exponentialRampToValueAtTime(.0001,t+duration);
  osc.connect(gain).connect(out);osc.onended=()=>{osc.disconnect();gain.disconnect();out.disconnect();};osc.start(t);osc.stop(t+duration+.01);
 }
 function emit(name,options={}){
  if(!(name in counts)||!active||!ready)return;
  counts[name]++;
  if(!enabled||context?.state!=='running'||!master)return;
  const {distance=0,side=0,strength=6,material='concrete',speed=5}=options;
  const position={distance,side};
  switch(name){
   case 'step':{
    const frequency=material==='carpet'?280:material==='wood'?950:1550;
    const gain=(material==='carpet'?.025:material==='wood'?.063:.05)*clamp(.6+speed/12,.5,1.4);
    noiseBurst({...position,frequency,volume:gain,duration:.11});
    tone({...position,frequency:material==='wood'?108:78,end:43,volume:gain*.6,duration:.09});
    break;
   }
   case 'swish':noiseBurst({...position,type:'bandpass',frequency:1250+strength*85,volume:.035+strength*.003,duration:.13});break;
   case 'impact':{
    tone({...position,frequency:125,end:48,duration:.17,volume:.035+strength*.006,type:'triangle'});
    noiseBurst({...position,frequency:1000+strength*40,volume:.045+strength*.005,duration:.09});
    break;
   }
   case 'chain':for(let i=0;i<3;i++)tone({...position,frequency:1400+i*270,end:1300+i*240,duration:.08,delay:i*.032,volume:.013});break;
   case 'bell':for(const f of [620,920,1450])tone({...position,frequency:f,end:f*.99,duration:.48,volume:.035});break;
   case 'ui':tone({...position,frequency:420,end:650,duration:.065,volume:.035});break;
  }
 }
 return {
  unlock,emit,
  ready(){ready=true;level();},
  suspend(value){active=!value;level();},
  setEnabled(v){enabled=!!v;persist();level();},
  setVolume(v){volume=clamp(Number(v)||0,0,1);persist();level();},
  ambience({inside=true,paused=false}={}){if(ventGain)ventGain.gain.setTargetAtTime(ready&&active&&!paused?(inside?.023:.004):0,context.currentTime,.25);},
  state(){return {enabled,volume,ready,active,unlocked:context?.state==='running',counts:{...counts}};}
 };
}
