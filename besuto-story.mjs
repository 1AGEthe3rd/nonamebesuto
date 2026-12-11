// Optional introductory story; prior gameplay counts.
export const CHAPTER={title:'Chapter 01 — First Signal',opening:'You made it. There is more to this place than the heavy bag. Learn a move, find an emblem, try an arcade machine, and see what is waiting upstairs.',ending:'You found the signal. Good. Some things are worth discovering for yourself. Keep training. We will talk again.'};
export class BesutoStory{
 constructor(storage=null){this.storage=storage;this.started=false;this.complete=false;try{const s=JSON.parse(storage?.getItem('nnb.story.v1')??'null');this.started=s?.started===true;this.complete=this.started&&s?.complete===true;}catch{}}
 save(){try{this.storage?.setItem('nnb.story.v1',JSON.stringify({started:this.started,complete:this.complete}));}catch{}}
 start(){if(this.started)return false;this.started=true;this.save();return true;}
 snapshot({totals={},found=[],unlocked=[]}={}){
  const objectives=[{title:'Learn a move',description:'Watch a complete coach lesson.',done:(totals.lessons??0)>0},{title:'Explore NNB',description:'Discover an emblem.',done:found.length>0},{title:'Play a game',description:'Collect a star or coin, or land an arcade boxing punch.',done:((totals.stars??0)+(totals.coins??0)+(totals.arcadeHits??0))>0},{title:'Decode the signal',description:'Complete Secret Signal upstairs.',done:unlocked.includes('signal')}];
  return {started:this.started,complete:this.complete,ready:this.started&&!this.complete&&objectives.every(o=>o.done),objectives};
 }
 finish(evidence){if(!this.snapshot(evidence).ready)return false;this.complete=true;this.save();return true;}
}
