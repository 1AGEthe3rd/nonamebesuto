export const ACTIONS=['idle','walk','run','guard','jab','cross'],SHOTS=['wide','close','side'],LIGHTS=['neutral','noir','night','commercial'];
export function normalizeCue(v){return {action:ACTIONS.includes(v?.action)?v.action:'idle',shot:SHOTS.includes(v?.shot)?v.shot:'wide',light:LIGHTS.includes(v?.light)?v.light:'neutral',duration:Number.isFinite(v?.duration)?Math.max(1,Math.min(30,v.duration)):3};}
export class FilmTimeline{
 constructor(storage){this.storage=storage;this.cues=[];this.stop();try{const v=JSON.parse(storage?.getItem('nnb.film.timeline.v1')??'null');if(Array.isArray(v))this.cues=v.slice(0,30).map(normalizeCue);}catch{}}
 add(v){if(this.playing||this.cues.length>=30)return false;this.cues.push(normalizeCue(v));return true;}
 remove(i){if(this.playing||!Number.isInteger(i)||i<0||i>=this.cues.length)return false;this.cues.splice(i,1);return true;}
 save(){try{if(!this.storage)return false;this.storage.setItem('nnb.film.timeline.v1',JSON.stringify(this.cues));return true;}catch{return false;}}
 start(){this.stop();if(!this.cues.length)return null;this.playing=true;return {...this.cues[0]};}
 stop(){this.playing=false;this.index=0;this.elapsed=0;}
 step(dt){if(!this.playing)return null;this.elapsed+=Number.isFinite(dt)?Math.max(0,Math.min(.05,dt)):0;if(this.elapsed+1e-9<this.cues[this.index].duration)return null;this.elapsed=0;this.index++;if(this.index>=this.cues.length){this.stop();return {done:true};}return {cue:{...this.cues[this.index]}};}
}
