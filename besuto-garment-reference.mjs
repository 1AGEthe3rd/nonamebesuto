// Local garment reference preview. No upload, executable assets or public catalog.
export const GARMENT_SLOTS=Object.freeze(['outer','bottom','footwear','accessory']);
export function validReference(file){return !!file&&['image/png','image/jpeg','image/webp'].includes(file.type)&&file.size>0&&file.size<=8*1024*1024;}
export class GarmentReference{
 constructor(urls=URL){this.urls=urls;this.url=null;}
 select(file){if(!validReference(file))return false;const next=this.urls.createObjectURL(file);this.clear();this.url=next;return true;}
 clear(){if(this.url)this.urls.revokeObjectURL(this.url);this.url=null;}
}
