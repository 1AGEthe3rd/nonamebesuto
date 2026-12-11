import {BESUTO_OUTFITS} from './shared/besuto-travel.mjs';
export const COLLECTION=Object.freeze([{id:'rainwear',title:'Rainwear',description:'The signature hooded Besuto look.'},{id:'standard',title:'Original',description:'The original Besuto outfit.'},{id:'balaclava',title:'Balaclava',description:'Alternate masked Besuto outfit.'}]);
export function outfitAsset(id){return COLLECTION.some(o=>o.id===id)&&Object.hasOwn(BESUTO_OUTFITS,id)?BESUTO_OUTFITS[id]:null;}
