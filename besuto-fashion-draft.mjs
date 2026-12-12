import {MODEL_TAGS,COLLECTION} from './besuto-npc-fashion.mjs';
import {GARMENT_SLOTS} from './besuto-garment-reference.mjs';
export const FASHION_MODELS=Object.freeze(Object.values(MODEL_TAGS));
export function normalizeLook(v){return {collection:COLLECTION.id,slot:GARMENT_SLOTS.includes(v?.slot)?v.slot:'outer',model:FASHION_MODELS.includes(v?.model)?v.model:FASHION_MODELS[0],title:typeof v?.title==='string'?v.title.trim().slice(0,80):'',notes:typeof v?.notes==='string'?v.notes.trim().slice(0,1000):''};}
export class FashionDraft {
 constructor(storage){this.storage=storage;let v;try{v=JSON.parse(storage?.getItem('nnb.fashion.draft.v1')||'null');}catch{}this.look=normalizeLook(v);}
 save(v){const next=normalizeLook(v);try{if(!this.storage)return false;this.storage.setItem('nnb.fashion.draft.v1',JSON.stringify(next));this.look=next;return true;}catch{return false;}}
}

// Multiple independent looks, kept locally. No release or garment ownership claims.
export class Lookbook {
 constructor(storage){this.storage=storage;this.items=[];try{const v=JSON.parse(storage?.getItem('nnb.fashion.lookbook.v1')||'[]');if(Array.isArray(v))this.items=v.slice(0,30).map(normalizeLook).filter(x=>x.title);}catch{}}
 save(v){const look=normalizeLook(v);if(!look.title)return false;const next=this.items.filter(x=>!(x.model===look.model&&x.slot===look.slot&&x.title===look.title));if(next.length>=30)return false;next.push(look);try{if(!this.storage)return false;this.storage.setItem('nnb.fashion.lookbook.v1',JSON.stringify(next));this.items=next;return true;}catch{return false;}}
}
