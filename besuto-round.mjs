// Heavy-bag challenge: count actual animated strikes and verified glove contacts.
export class BagRound {
 constructor({duration=60,storage=null}={}){
  this.duration=duration;this.storage=storage;this.best=0;
  try{const best=Number(storage?.getItem('nnb.bag.best.'+duration));if(Number.isFinite(best)&&best>0)this.best=Math.floor(best);}catch{}
  this.clear();
 }
 clear(){this.status='idle';this.remaining=this.duration;this.attempts=0;this.hits=0;this.score=0;this.streak=0;this.bestStreak=0;this.current=null;this.hitCurrent=false;}
 start(){this.clear();this.status='active';}
 attempt(strike){
  if(this.status!=='active'||!strike||strike===this.current)return;
  if(this.current&&!this.hitCurrent)this.streak=0;
  this.current=strike;this.hitCurrent=false;this.attempts++;
 }
 contact(strike){
  if(this.status!=='active'||!strike||strike!==this.current||this.hitCurrent)return;
  this.hitCurrent=true;this.hits++;this.streak++;this.bestStreak=Math.max(this.bestStreak,this.streak);
  this.score+=10+Math.min(10,this.streak-1)*2;
 }
 advance(dt){
  if(this.status!=='active')return false;
  this.remaining=Math.max(0,this.remaining-Math.max(0,Math.min(.1,Number(dt)||0)));
  if(this.remaining>1e-7)return false;
  this.remaining=0;this.status='complete';
  if(this.score>this.best){this.best=this.score;try{this.storage?.setItem('nnb.bag.best.'+this.duration,String(this.best));}catch{}}
  return true;
 }
 cancel(){if(this.status==='active')this.clear();}
 snapshot(){return {status:this.status,remaining:this.remaining,attempts:this.attempts,hits:this.hits,score:this.score,streak:this.streak,bestStreak:this.bestStreak,best:this.best,accuracy:this.attempts?Math.round(100*this.hits/this.attempts):0};}
}
