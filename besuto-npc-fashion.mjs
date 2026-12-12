// Preview wardrobe slots, not approved NNB product designs.
export const NPC_MODELS=Object.freeze({
 mika:Object.freeze({height:1.08,shoulder:.92,head:.94,skin:0xa77b60,hair:0x252524,wardrobe:Object.freeze({outer:'preview-mika-outer',bottom:'preview-mika-bottom',footwear:'preview-mika-shoe'})}),
 ren:Object.freeze({height:1.16,shoulder:1.02,head:.91,skin:0x9c765d,hair:0x332b27,wardrobe:Object.freeze({outer:'preview-ren-outer',bottom:'preview-ren-bottom',footwear:'preview-ren-shoe'})})
});
export function modelProfile(id){return Object.hasOwn(NPC_MODELS,id)?NPC_MODELS[id]:null;}
export function markGarment(mesh,slot,profile){mesh.userData.wardrobeSlot=slot;mesh.userData.garmentId=profile.wardrobe[slot];mesh.userData.previewGarment=true;return mesh;}

export const COLLECTION=Object.freeze({id:'001',status:'preview',garments:Object.freeze([])});
export const MODEL_TAGS=Object.freeze({mika:'nn11',ren:'nn24',coach:'nn500'});
export function modelTag(id){return Object.hasOwn(MODEL_TAGS,id)?MODEL_TAGS[id]:null;}
export function poseAt(t,phase=0){const a=t*.85+phase;return {lean:Math.sin(a)*.025,arm:Math.sin(a*.7)*.035,head:Math.sin(a*.5)*.045};}
