// Bounded, non-colliding visual effects. No gameplay authority.
export function createCombatArt(THREE,scene){
 const palettes={vivid:['#fff1a1','#ed625a'],electric:['#a8ffff','#bf65ff'],ink:['#fff1d3','#33243d'],besuto:['#ffdd87','#35c6b5']};
 const pool=[],reduced=matchMedia('(prefers-reduced-motion: reduce)');
 for(let i=0;i<4;i++){const c=document.createElement('canvas');c.width=c.height=128;const texture=new THREE.CanvasTexture(c);texture.colorSpace=THREE.SRGBColorSpace;const material=new THREE.SpriteMaterial({map:texture,transparent:true,depthWrite:false});const sprite=new THREE.Sprite(material);sprite.visible=false;scene.add(sprite);pool.push({c,texture,material,sprite,age:1});}
 let cursor=0;
 function hit(position,style){if(!palettes[style]||reduced.matches)return;const p=pool[cursor++%pool.length],ctx=p.c.getContext('2d'),[fill,ink]=palettes[style];ctx.clearRect(0,0,128,128);ctx.save();ctx.translate(64,64);ctx.beginPath();for(let i=0;i<24;i++){const a=i*Math.PI/12,r=i%2?19:48+(i%3)*4;const x=Math.cos(a)*r,y=Math.sin(a)*r;i?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.closePath();ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle=ink;ctx.lineWidth=4;ctx.stroke();for(let i=0;i<8;i++){const a=i*Math.PI/4+.12;ctx.beginPath();ctx.moveTo(Math.cos(a)*49,Math.sin(a)*49);ctx.lineTo(Math.cos(a)*62,Math.sin(a)*62);ctx.lineWidth=2;ctx.stroke();}ctx.restore();p.texture.needsUpdate=true;p.sprite.position.copy(position);p.sprite.scale.set(1.4,1.4,1);p.material.opacity=1;p.age=0;p.sprite.visible=true;}
 function update(dt,style){for(const p of pool){if(!p.sprite.visible)continue;p.age+=Math.max(0,Math.min(.05,Number.isFinite(dt)?dt:0));if(p.age>=.28||style==='original'||reduced.matches){p.sprite.visible=false;continue;}const s=1.4+p.age*3;p.sprite.scale.set(s,s,1);p.material.opacity=1-p.age/.28;}}
 return {hit,update};
}
