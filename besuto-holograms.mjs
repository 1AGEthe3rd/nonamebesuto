// Original single-stroke equipment glyphs, in a 24-unit square.
const signs={
 Heavy:['Heavy bag','M9 5l3-4 3 4 M7 6h10v13q0 3-5 3t-5-3z M7 9h10M7 17h10'],
 Speed:['Speed bag','M3 3h18M12 3v3C12 9 7 12 7 16a5 5 0 0 0 10 0C17 12 12 9 12 6M2 13h3M19 13h3'],
 Elastic:['Double-end bag','M12 1v5m0 12v5M7 12a5 6 0 1 0 10 0 5 6 0 1 0-10 0M3 3h4M17 21h4'],
 Rope:['Jump rope','M4 5l3 6M20 5l-3 6M7 11C11 26 2 20 3 14S8 2 12 2s8 6 9 12-8 12-4-3'],
 Weave:['Slip rope','M2 9h20M3 5v14m18-14v14M6 6q6 20 12 0M15 7l3-2 1 3'],
 Reaction:['Reaction wall','M3 3h18v18H3zM6 7h3v3H6zM14 14h3v3h-3zM13 3l-2 4h3l-2 4'],
 Precision:['Precision','M4 12a8 8 0 1 0 16 0 8 8 0 1 0-16 0M12 1v6m0 10v6M1 12h6m10 0h6M10 12a2 2 0 1 0 4 0 2 2 0 1 0-4 0'],
 Squat:['Squats','M2 12h20M5 6v12m3-13v14m8-14v14m3-13v12'],
 Run:['Treadmill','M4 20h16a2 2 0 0 0 0-4H4a2 2 0 0 0 0 4M18 16l2-12h-6M4 9h9m-6 3h5'],
 Recover:['Recovery','M12 21C-8 8 7-2 12 7c5-9 20 1 0 14M5 12h4l2-3 2 6 2-3h4'],
 Records:['Performance','M3 4h18v14H3zM12 18v3m-4 0h8M7 14v-3m5 3V7m5 7V9'],
 Gear:['Gear','M4 2h16v20H4zM12 2v20M7 6h2m6 0h2M9 11v3m6-3v3'],
 Signal:['Signal','M5 10a10 10 0 0 1 14 0M2 7a14 14 0 0 1 20 0M8 13a6 6 0 0 1 8 0M10 18a2 2 0 1 0 4 0 2 2 0 1 0-4 0']
};

// Search only on selection. Keep the ordinary movement controller authoritative.
export function route(start,goal,clear){
 const queue=[{x:start.x,z:start.z}],seen=new Set();
 for(let i=0;i<queue.length&&i<2200;i++){
  const p=queue[i];
  if(Math.hypot(p.x-goal.x,p.z-goal.z)<.85){
   const path=[goal];
   for(let q=p;q.prev;q=q.prev)path.push(q);
   return path.reverse();
  }
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){
   const x=p.x+dx,z=p.z+dz,k=Math.round(x)*256+Math.round(z);
   if(seen.has(k)||!clear(x,z))continue;
   if(dx&&dz&&(!clear(p.x,z)||!clear(x,p.z)))continue;
   seen.add(k);queue.push({x,z,prev:p});
  }
 }
 return [];
}

export function holograms(T,items,choose){
 const layer=document.createElement('div');
 layer.id='equipmentSigns';
 document.querySelector('#hud').prepend(layer);
 const markers=items.map(item=>{
  const [name,path]=signs[item.id],button=document.createElement('button');
  button.type='button';button.dataset.equipment=item.id;button.hidden=true;
  button.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+path+'"/></svg><span>'+name+'</span>';
  button.onclick=()=>choose(item,name);
  layer.append(button);
  return {item,button,point:new T.Vector3()};
 });
 return (camera,player,level,selected)=>{
  layer.hidden=!level;
  if(!level)return;
  camera.updateMatrixWorld();
  const placed=[];
  for(const m of markers)m.distance=Math.hypot(m.item.x-player.x,m.item.z-player.z);
  markers.sort((a,b)=>a.distance-b.distance);
  for(const {item,button,point,distance} of markers){
   const p=point.set(item.x,item.y+(item.topY??6.3),item.z).project(camera);
   const x=Math.round((1+p.x)*innerWidth/2),y=Math.max(78,Math.round((1-p.y)*innerHeight/2)-5);
   const hide=item.level!==level||item.root?.visible===false||distance>32||Math.abs(p.z)>1||(p.y>1.25&&distance>4.7)||
    x<46||x>innerWidth-46||y>innerHeight-112||placed.some(a=>Math.abs(x-a.x)<98&&Math.abs(y-a.y)<78);
   if(button.hidden!==hide)button.hidden=hide;
   if(hide)continue;
   placed.push({x,y});
   button.classList.toggle('approach',item===selected);
   button.style.transform='translate3d('+x+'px,'+y+'px,0) translate(-50%,-100%)';
  }
 };
}
