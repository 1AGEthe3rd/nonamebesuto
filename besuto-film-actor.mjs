export class FilmActor{
 constructor(){this.reset();}
 reset(){this.x=0;this.z=-12;this.yaw=0;this.action='idle';this.time=0;}
 place(x,z,yaw){if(Number.isFinite(x))this.x=Math.max(-7,Math.min(7,x));if(Number.isFinite(z))this.z=Math.max(-15,Math.min(-10,z));if(Number.isFinite(yaw))this.yaw=yaw%(2*Math.PI);}
 perform(action){if(!['idle','walk','run','guard','jab','cross'].includes(action))return false;this.action=action;this.time=0;return true;}
 step(dt){dt=Number.isFinite(dt)?Math.max(0,Math.min(.05,dt)):0;this.time+=dt;let speed=this.action==='walk'?4:this.action==='run'?10:0;if(speed){const x=this.x+Math.sin(this.yaw)*speed*dt,z=this.z+Math.cos(this.yaw)*speed*dt;this.place(x,z,this.yaw);if(x!==this.x||z!==this.z){this.perform('idle');speed=0;}}let training={active:['guard','jab','cross'].includes(this.action),guard:true,stance:'orthodox'};if(['jab','cross'].includes(this.action)){if(this.time>=.55)this.perform('guard');else training.strike={side:this.action==='jab'?0:1,time:this.time,peak:.2,duration:.55};}return {speed,training};}
}
