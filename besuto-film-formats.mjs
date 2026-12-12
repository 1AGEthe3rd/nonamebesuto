export const FORMATS=Object.freeze({landscape:[1280,720],portrait:[720,1280],square:[960,960],cinema:[1280,536]});
export function fitFrame(width,height,id){const [w,h]=FORMATS[id]||FORMATS.landscape;const scale=Math.min(Math.max(1,width)/w,Math.max(1,height)/h);return {width:w,height:h,displayWidth:Math.floor(w*scale),displayHeight:Math.floor(h*scale)};}
