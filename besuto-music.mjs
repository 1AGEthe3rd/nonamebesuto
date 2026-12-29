export const NNB_TRACKS=Object.freeze([
 {title:'Kung Fu Kai',file:'./assets/audio/kung-fu-kai.mp3'}
]);
export function createMusicPlayer(root,{audio=new Audio(),storage=null,once=false}={}){
 const toggle=root.querySelector('[data-music-toggle]'),next=root.querySelector('[data-music-next]');
 next.hidden=NNB_TRACKS.length<2;
 const volume=root.querySelector('[data-music-volume]'),status=root.querySelector('[data-music-status]');
 let enabled=true,index=0,started=false,ready=false,suspended=false,failed=new Set(),pending=null,generation=0;
 let finished=false;
 audio.volume=.15;
 try{enabled=storage?.getItem('nnb.music.enabled')!=='0';const saved=storage?.getItem('nnb.music.volume');if(saved!=null&&Number.isFinite(Number(saved)))audio.volume=Math.max(0,Math.min(1,Number(saved)));}catch{}
 audio.loop=!once&&NNB_TRACKS.length===1;audio.preload='none';volume.value=String(audio.volume);
 const save=()=>{try{storage?.setItem('nnb.music.enabled',enabled?'1':'0');storage?.setItem('nnb.music.volume',String(audio.volume));}catch{}};
 const refresh=(message)=>{toggle.textContent=enabled?'Music: On':'Music: Off';toggle.setAttribute('aria-pressed',String(enabled));status.textContent=message??NNB_TRACKS[index].title;};
 function play(){
  if(finished||!ready||!started||!enabled||suspended||pending||!audio.paused||failed.size===NNB_TRACKS.length)return;
  if(!audio.getAttribute('src'))audio.src=NNB_TRACKS[index].file;
  const token=generation;
  const attempt=Promise.resolve(audio.play()).catch(error=>{if(token===generation&&error.name==='NotAllowedError')refresh('Tap anywhere to resume music');}).finally(()=>{if(pending===attempt)pending=null;});
  pending=attempt;
 }
 function invalidate(){generation++;pending=null;audio.pause();}
 function select(i){invalidate();index=i;audio.src=NNB_TRACKS[index].file;refresh();play();}
 audio.addEventListener('playing',()=>refresh());
 audio.addEventListener('ended',()=>{
  if(!once)return select((index+1)%NNB_TRACKS.length);
  finished=true;
  toggle.textContent='Replay music';
  toggle.setAttribute('aria-pressed','false');
 });
 audio.addEventListener('error',()=>{
  failed.add(index);
  if(failed.size===NNB_TRACKS.length){invalidate();refresh('Soundtrack files unavailable');return;}
  select((index+1)%NNB_TRACKS.length);
 });
 toggle.addEventListener('click',()=>{
  if(finished){finished=false;audio.currentTime=0;refresh();play();return;}
  enabled=!enabled;started=true;save();
  if(enabled){failed.clear();refresh();if(audio.error)select(index);else play();}else{invalidate();refresh();}
 });
 next.addEventListener('click',()=>{started=true;failed.clear();select((index+1)%NNB_TRACKS.length);});
 volume.addEventListener('input',()=>{audio.volume=Number(volume.value);save();});
 refresh();
 return {
  ready(){ready=true;play();},
  gesture(){started=true;play();},
  suspend(value){suspended=value;if(value)invalidate();else play();},
  state(){return {enabled,index,volume:audio.volume,playing:!audio.paused,ready,missing:failed.size};}
 };
}
