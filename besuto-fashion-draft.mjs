import {MODEL_TAGS,COLLECTION} from './besuto-npc-fashion.mjs';
export const FASHION_MODELS=Object.freeze(Object.values(MODEL_TAGS));
export function normalizeLook(v){return {collection:COLLECTION.id,model:FASHION_MODELS.includes(v?.model)?v.model:FASHION_MODELS[0],title:typeof v?.title==='string'?v.title.trim().slice(0,80):'',notes:typeof v?.notes==='string'?v.notes.trim().slice(0,1000):''};}
export class FashionDraft {
 constructor(storage){this.storage=storage;let v;try{v=JSON.parse(storage?.getItem('nnb.fashion.draft.v1')||'null');}catch{}this.look=normalizeLook(v);}
 save(v){const next=normalizeLook(v);try{if(!this.storage)return false;this.storage.setItem('nnb.fashion.draft.v1',JSON.stringify(next));this.look=next;return true;}catch{return false;}}
}
