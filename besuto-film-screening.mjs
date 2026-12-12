export function createScreening(THREE,screen,video,urls=URL){
 const original=screen.material;const texture=new THREE.VideoTexture(video);texture.colorSpace=THREE.SRGBColorSpace;const material=new THREE.MeshBasicMaterial({map:texture,toneMapped:false,side:THREE.DoubleSide});let url=null;
 function clear(){video.pause();video.removeAttribute('src');video.load();screen.material=original;if(url)urls.revokeObjectURL(url);url=null;}
 function select(blob){if(!blob||blob.size<=0||blob.size>100000000||!/^video\//.test(blob.type))return false;clear();url=urls.createObjectURL(blob);video.src=url;screen.material=material;return true;}
 return {select,clear,pause(){video.pause();},dispose(){clear();texture.dispose();material.dispose();}};
}
