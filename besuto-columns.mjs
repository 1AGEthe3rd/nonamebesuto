// Shared action catalogue. Both rails always render the same selected triplet.
export const pages=[
 ['Jab','Cross','Guard'],['Hook','Upper','Step'],['Rear hook','Lead upper','Feint'],
 ['Box','Stance','Step'],['Jump','Crouch','Learn']
];
const holds=new Set(['Guard','Crouch']);
export function snap(page,dy,height,dx=0){
 if(Math.abs(dy)<Math.max(24,height*.18)||Math.abs(dy)<Math.abs(dx)*1.3)return page;
 return Math.max(0,Math.min(pages.length-1,page-Math.sign(dy)));
}
export function columns(root,dispatch,vibrate){
 let page=0,context='',groups=pages,locked=false;
 const active=new Map();
 const equipmentPages=[...pages.slice(0,3),['Stance','Step','Leave']];
 const rails=['left','right'].map(side=>{
  const rail=document.createElement('div');
  rail.className='actionRail '+side;
  rail.setAttribute('aria-label',side+' actions');
  root.append(rail);
  return rail;
 });
 function draw(direction=0){
  for(const rail of rails){
   rail.replaceChildren();
   rail.dataset.page=String(page);
   for(const action of groups[page]){
    const button=document.createElement('button');
    button.type='button';button.textContent=action==='Box'&&context==='solo'?'Relax':action;button.dataset.command=action;
    button.onclick=e=>{if(e.detail===0)dispatch(action,'tap')};
    rail.append(button);
    if(direction&&!matchMedia('(prefers-reduced-motion:reduce)').matches)
     button.animate([{transform:'translateY('+direction*75+'%)',opacity:.1},{transform:'none',opacity:1}],{duration:150,easing:'cubic-bezier(.2,.85,.25,1)'});
   }
  }
 }
 function finish(id,cancel){
  const a=active.get(id);if(!a)return;
  active.delete(id);clearTimeout(a.timer);delete a.button.dataset.active;
  if(a.held){
   if(![...active.values()].some(other=>other.held&&other.name===a.name))dispatch(a.name,'end');
  }else if(!cancel&&!a.drag)dispatch(a.name,'tap');
  else if(!cancel&&a.drag&&groups.length>1&&!active.size){
   const next=Math.min(groups.length-1,snap(page,a.dy,a.rail.clientHeight,a.dx));
   if(next!==page){
    const dir=next-page;page=next;draw(dir);vibrate();
    locked=true;setTimeout(()=>locked=false,150);
   }
  }
 }
 function clear(){for(const id of active.keys())finish(id,true)}
 for(const rail of rails){
  rail.onpointerdown=e=>{
   const button=e.target.closest('button');
   if(!button||locked||e.button!==0)return;
   e.preventDefault();rail.setPointerCapture(e.pointerId);
   const a={rail,button,name:button.dataset.command,x:e.clientX,y:e.clientY,dx:0,dy:0};
   active.set(e.pointerId,a);button.dataset.active='true';
   if(holds.has(a.name))a.timer=setTimeout(()=>{
    if(!a.drag){a.held=true;dispatch(a.name,'start')}
   },110);
  };
  rail.onpointermove=e=>{
   const a=active.get(e.pointerId);if(!a||a.held)return;
   a.dx=e.clientX-a.x;a.dy=e.clientY-a.y;
   if(Math.hypot(a.dx,a.dy)>12){a.drag=true;delete a.button.dataset.active}
  };
  rail.onpointerup=e=>{rail.onpointermove(e);finish(e.pointerId,false)};
  rail.onpointercancel=rail.onlostpointercapture=e=>finish(e.pointerId,true);
 }
 draw();
 return {clear,update(state){
  if(state===context)return;
  if(['walk','solo'].includes(state)&&['walk','solo'].includes(context)){
   context=state;
   for(const rail of rails){const box=rail.querySelector('[data-command=Box]');if(box)box.textContent=state==='walk'?'Box':'Relax'}
   return;
  }
  clear();context=state;
  groups=state==='exercise'?[['Jump','Crouch','Leave']]:state==='bag'?equipmentPages:pages;
  if(groups!==pages||page>=groups.length)page=0;
  draw();
  if(page===3&&state==='solo')for(const rail of rails)rail.firstChild.textContent='Relax';
 }};
}

// These listeners run after TouchControls updates its normalized stick axes.
// Store only a deliberate stationary deflection, never a flick or a cancelled drag.
export function indicatorHolds(touch,command){
 const clearers=[];
 for(const node of touch.sticks){
  const axis=node.dataset.stick,canLock=axis==='move';
  const thumb=node.querySelector('span');
  let active=null,locked=false,lastTap=-Infinity,timer;
  function disarm(){
   clearTimeout(timer);delete node.dataset.holding;delete node.dataset.latched;
  }
  function clear(){
   disarm();active=null;lastTap=-Infinity;
   if(locked){touch[axis]={x:0,y:0};thumb.style.translate='';locked=false}
  }
  clearers.push(clear);
  function arm(p,x,y){
   disarm();p.anchor={x,y};p.value=null;
   if(canLock&&Math.hypot(x,y)<.22)return;
   node.dataset.holding='true';
   timer=setTimeout(()=>{
    if(active!==p)return;
    if(canLock){p.value={...touch[axis]};p.translate=thumb.style.translate}
    node.dataset.latched='true';command(axis,canLock?'lock':'center');
   },canLock?750:500);
  }
  node.addEventListener('pointerdown',e=>{
   if(e.button!==0||active)return;
   const box=node.getBoundingClientRect();
   const center=Math.hypot(e.clientX-box.x-box.width/2,e.clientY-box.y-box.height/2)<box.width*.3;
   const unlocking=locked;
   if(locked)clear();
   active={id:e.pointerId,x:e.clientX,y:e.clientY,start:performance.now(),tap:center&&!unlocking};
   if(!canLock&&center)arm(active,0,0);
  });
  node.addEventListener('pointermove',e=>{
   const p=active;if(!p||p.id!==e.pointerId)return;
   if(Math.hypot(e.clientX-p.x,e.clientY-p.y)>7){
    p.tap=false;lastTap=-Infinity;if(!canLock)disarm();
   }
   if(!canLock)return;
   const {x,y}=touch[axis];
   if(!p.anchor||Math.hypot(x-p.anchor.x,y-p.anchor.y)>.14)arm(p,x,y);
  });
  node.addEventListener('pointerup',e=>{
   const p=active;if(!p||p.id!==e.pointerId)return;
   active=null;
   if(p.value){
    locked=true;touch[axis]=p.value;thumb.style.translate=p.translate;lastTap=-Infinity;
    return;
   }
   disarm();
   const now=performance.now();
   if(p.tap&&now-p.start<225&&Math.hypot(e.clientX-p.x,e.clientY-p.y)<8){
    if(now-lastTap<310){lastTap=-Infinity;command(axis,'double')}
    else lastTap=now;
   }else lastTap=-Infinity;
  });
  for(const type of ['pointercancel','lostpointercapture'])node.addEventListener(type,e=>{
   if(active?.id===e.pointerId)clear();
  });
 }
 const reset=()=>clearers.forEach(f=>f());
 window.addEventListener('blur',reset);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)reset()});
 return reset;
}
