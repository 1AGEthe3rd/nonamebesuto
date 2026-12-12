export function trimRange(duration,start,end){if(!Number.isFinite(duration)||duration<=0)return null;const a=Math.max(0,Math.min(duration,Number.isFinite(start)?start:0)),b=Math.max(0,Math.min(duration,Number.isFinite(end)?end:duration));return b-a>=.1?{start:a,end:b}:null;}
export class ClipAssembly{
 constructor(){this.clips=[];}
 add(blob,ext){if(!blob?.size||!['mp4','webm'].includes(ext)||this.clips.length>=5||this.clips.reduce((n,c)=>n+c.blob.size,0)+blob.size>96000000)return false;this.clips.push({blob,ext,range:null});return true;}
 trim(i,duration,start,end){const c=this.clips[i],range=trimRange(duration,start,end);if(!c||!range)return false;c.range=range;return true;}
 move(i,delta){const j=i+delta;if(!Number.isInteger(i)||![-1,1].includes(delta)||!this.clips[i]||!this.clips[j])return false;[this.clips[i],this.clips[j]]=[this.clips[j],this.clips[i]];return true;}
 remove(i){if(!Number.isInteger(i)||!this.clips[i])return false;this.clips.splice(i,1);return true;}
}
