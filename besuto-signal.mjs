// NNB Secret Signal: a free, untimed memory puzzle with replayable clues.
export const SIGNALS=Object.freeze([{symbol:'◆',name:'Diamond',color:0x1bfd9c},{symbol:'●',name:'Circle',color:0x77a5df},{symbol:'▲',name:'Triangle',color:0xe3b66d},{symbol:'■',name:'Square',color:0xc18bd6}]);
export const PATTERNS=Object.freeze([[0,2,1],[3,0,1,2],[1,3,0,2,3]]);
export class SecretSignal{
 constructor(){this.reset();}
 reset(){this.status='intro';this.stage=0;this.index=0;this.errors=0;}
 start(){this.reset();this.status='clue';}
 get pattern(){return PATTERNS[this.stage];}
 ready(){if(this.status==='clue'){this.index=0;this.status='input';return true;}return false;}
 replay(){if(['input','clue'].includes(this.status)){this.index=0;this.status='clue';return true;}return false;}
 press(value){
  if(this.status!=='input'||!Number.isInteger(value)||value<0||value>=SIGNALS.length)return null;
  if(value!==this.pattern[this.index]){this.errors++;this.index=0;this.status='clue';return 'retry';}
  this.index++;
  if(this.index<this.pattern.length)return 'correct';
  if(this.stage===PATTERNS.length-1){this.status='complete';return 'complete';}
  this.stage++;this.index=0;this.status='clue';return 'next';
 }
 state(){return {status:this.status,stage:this.stage,index:this.index,errors:this.errors,length:this.pattern.length,pattern:[...this.pattern]};}
}
export function createSignalTerminal(THREE,scene,floor,avoid=[]){
 let spot;
 for(const [x,z] of [[-43,-13],[-16,-23],[-43,-23],[-17,3],[-37,-12]]){
  const f=floor(x,z,'deck',1.1,5.3),approach=floor(x,z+2.7,'deck',.7,5.25);
  if(f&&approach&&f.kind==='deck'&&approach.kind==='deck'&&!avoid.some(p=>p.level==='deck'&&Math.hypot(x-p.x,z-p.z)<4.5)){spot={x,y:f.y,z,level:'deck'};break;}
 }
 if(!spot)return null;
 const root=new THREE.Group();root.name='NNB secret signal terminal';root.position.set(spot.x,spot.y,spot.z);
 const mat=(color,emissive=false)=>new THREE.MeshStandardMaterial({color,roughness:.55,emissive:emissive?color:0,emissiveIntensity:emissive?.45:0});
 const dark=mat(0x192329),steel=mat(0x52605d),glow=mat(0x1bfd9c,true);
 function box(w,h,d,x,y,z,m){const n=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);n.position.set(x,y,z);root.add(n);return n;}
 box(1.7,3.8,1.1,0,1.9,0,dark);box(1.8,.16,1.2,0,3.85,0,steel);box(1.42,1.1,.08,0,3.05,.58,steel);
 const canvas=document.createElement('canvas');canvas.width=200;canvas.height=150;const ctx=canvas.getContext('2d');ctx.fillStyle='#061b18';ctx.fillRect(0,0,200,150);ctx.fillStyle='#1bfd9c';ctx.font='bold 28px monospace';ctx.textAlign='center';ctx.fillText('NNB',100,48);ctx.font='bold 18px monospace';ctx.fillText('SIGNAL ?',100,88);ctx.fillText('···',100,120);
 box(1.28,.96,.06,0,3.05,.64,new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(canvas)}));
 for(let i=0;i<4;i++)box(.22,.14,.12,-.42+i*.28,2.3,.61,mat(SIGNALS[i].color,true));
 box(.72,.07,.1,0,1.4,.6,glow);scene.add(root);
 return {root,spot,near(p,support){return support==='deck'&&Math.abs(p.y-spot.y)<.8&&Math.hypot(p.x-spot.x,p.z-spot.z)<3.6&&p.z>spot.z+.5;}};
}
