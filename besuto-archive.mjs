// Fictional bonus room, separate from the real gym footprint.
export const ARCHIVE_ITEMS=Object.freeze([{id:'training',x:-4,z:-3,title:'Training archive',text:'Practice makes progress.'},{id:'games',x:4,z:-3,title:'Game archive',text:'Play freely. Discover something new.'},{id:'signal',x:0,z:3,title:'Signal archive',text:'The next signal is still waiting.'}]);
export function archiveUnlocked(unlocked){return unlocked.includes('signal')&&unlocked.includes('explorer');}
export class ArchiveVisit{
 constructor(){this.read=new Set();}
 inspect(id){if(!ARCHIVE_ITEMS.some(i=>i.id===id))return false;this.read.add(id);return true;}
 get complete(){return this.read.size===ARCHIVE_ITEMS.length;}
}
export function roomMove(x,z,dx,dz){return {x:Math.max(-5.4,Math.min(5.4,x+dx)),z:Math.max(-5.4,Math.min(5.4,z+dz))};}

export function archiveReturnParams(search){const source=new URLSearchParams(search),out=new URLSearchParams();for(const key of ['avatar','from','venue','headwear','lookSensitivity','return','travelReview'])if(source.has(key))out.set(key,source.get(key));out.set('archiveReturn','1');return out;}
export function archiveMove(x,z,dx,dz){const blocked=(a,b)=>ARCHIVE_ITEMS.some(i=>Math.abs(a-i.x)<.88&&Math.abs(b-i.z)<.88);let next=roomMove(x,z,dx,0);if(blocked(next.x,next.z))next={x,z};const vertical=roomMove(next.x,next.z,0,dz);return blocked(vertical.x,vertical.z)?next:vertical;}
