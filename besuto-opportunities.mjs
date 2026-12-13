// Preview catalog only: no employment offer, prize entitlement or financial ledger.
export const OPPORTUNITIES=Object.freeze([
['film','work','Film production','Create an original short or cinematic scene.'],
['camera','work','Camera operator','Prepare cinematic shots and camera presets.'],
['edit','work','Video editor','Arrange footage for a trailer or episode.'],
['fashion','work','Fashion design','Design original Besuto apparel.'],
['music','work','Music production','Create an original score with NorthLeftChef.'],
['game','work','Game development','Develop original arcade experiences.'],
['test','work','Game testing','Document reproducible gameplay bugs.'],
['boxing','competition','Boxing championship','Practice arcade boxing and training.'],
['run','competition','Besuto Run','Practice collecting coins and avoiding obstacles.'],
['reflex','competition','Reaction championship','Practice timing and reaction accuracy.'],
['festival','competition','Film festival','Prepare an original short film.'],
['design','competition','Design competition','Prepare original clothing concepts.']
].map(([id,type,title,description])=>Object.freeze({id,type,title,description,status:'preview',reward:null})));
export class OpportunityBoard{constructor(storage=null){this.storage=storage;this.interests=new Set();try{const a=JSON.parse(storage?.getItem('nnb.opportunities.v1')??'[]');if(Array.isArray(a))for(const id of a)if(OPPORTUNITIES.some(o=>o.id===id))this.interests.add(id);}catch{}}toggle(id){if(!OPPORTUNITIES.some(o=>o.id===id))return false;if(this.interests.has(id))this.interests.delete(id);else this.interests.add(id);try{this.storage?.setItem('nnb.opportunities.v1',JSON.stringify([...this.interests]));}catch{}return this.interests.has(id);}list(type='all'){return OPPORTUNITIES.filter(o=>type==='all'||o.type===type).map(o=>({...o,interested:this.interests.has(o.id)}));}}
