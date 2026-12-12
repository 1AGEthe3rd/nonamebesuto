// Exterior-only illustrated rain, bounded to the storefront street.
export function createWeatherArt(THREE,scene){
 const count=180,positions=new Float32Array(count*6),drops=[];let seed=2021;
 function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
 for(let i=0;i<count;i++)drops.push({x:(rand()-.5)*100,y:rand()*24,z:30+rand()*28,s:12+rand()*8});
 const geometry=new THREE.BufferGeometry();const attr=new THREE.BufferAttribute(positions,3);attr.setUsage(THREE.DynamicDrawUsage);geometry.setAttribute('position',attr);
 const material=new THREE.LineBasicMaterial({color:0xa9d4ee,transparent:true,opacity:.48,depthWrite:false});const lines=new THREE.LineSegments(geometry,material);lines.frustumCulled=false;lines.visible=false;scene.add(lines);
 const colors={vivid:0xffd3b2,electric:0x75dfff,ink:0x74627e,besuto:0xa4d9da,anime:0xc0d9ec};const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 function update(dt,style,enabled){lines.visible=enabled&&!!colors[style]&&!reduced.matches;if(!lines.visible)return;material.color.setHex(colors[style]);material.opacity=style==='anime'?.32:.48;const t=Math.max(0,Math.min(.05,Number.isFinite(dt)?dt:0));for(let i=0;i<count;i++){const d=drops[i];d.y-=d.s*t;if(d.y<0)d.y+=24;const j=i*6;positions[j]=d.x;positions[j+1]=d.y;positions[j+2]=d.z;positions[j+3]=d.x+(style==='anime'?.28:.18);positions[j+4]=d.y+(style==='anime'?1.25:.85);positions[j+5]=d.z;}attr.needsUpdate=true;}
 return {update};
}
