export function createBrandArt(THREE,scene){
 const palettes={vivid:['#f4bd8b','#244c68','#e45959'],electric:['#23204b','#8ff9ef','#c369f0'],ink:['#e8d6b6','#352b40','#a34e49'],besuto:['#f1c69b','#26364b','#278c82']};
 const group=new THREE.Group();scene.add(group);group.visible=false;
 const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=256;const ctx=canvas.getContext('2d');const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
 const mat=new THREE.MeshBasicMaterial({map:texture,side:THREE.FrontSide});const panel=new THREE.Mesh(new THREE.PlaneGeometry(16,4),mat);panel.position.set(0,14,-28.45);group.add(panel);
 function apply(id){group.visible=!!palettes[id];if(!group.visible)return;const [paper,ink,accent]=palettes[id];ctx.fillStyle=paper;ctx.fillRect(0,0,1024,256);ctx.fillStyle=accent;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(290,0);ctx.lineTo(90,256);ctx.lineTo(0,256);ctx.fill();ctx.fillStyle=ink;ctx.font='900 104px sans-serif';ctx.textAlign='center';ctx.fillText('BESUTO',580,135);ctx.font='600 30px sans-serif';ctx.fillText('NO NAME  /  PORTLAND',580,193);ctx.fillRect(340,210,480,5);texture.needsUpdate=true;}
 return {apply};
}
