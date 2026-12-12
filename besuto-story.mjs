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

export const CHAPTER_TWO={title:'Chapter 02 — Finding Your Rhythm',opening:'You have found the signal. Now find your rhythm. Train, explore, and prove yourself in the ring.',ending:'Every champion starts somewhere. This is only the beginning.'};
export class RhythmChapter{
 constructor(storage=null){this.storage=storage;this.started=false;this.complete=false;try{const v=JSON.parse(storage?.getItem('nnb.story.rhythm.v1')??'null');this.started=v?.started===true;this.complete=this.started&&v?.complete===true;}catch{}}
 save(){try{this.storage?.setItem('nnb.story.rhythm.v1',JSON.stringify({started:this.started,complete:this.complete}));}catch{}}
 start(firstComplete){if(!firstComplete||this.started)return false;this.started=true;this.save();return true;}
 snapshot({unlocked=[]}={}){const objectives=[{title:'Train with purpose',description:'Earn Gym Red by landing ten hits in a completed timed round.',done:unlocked.includes('bag')},{title:'Explore every corner',description:'Discover all five emblems.',done:unlocked.includes('explorer')},{title:'Become champion',description:'Defeat all three arcade boxing opponents.',done:unlocked.includes('champion')}];return {started:this.started,complete:this.complete,ready:this.started&&!this.complete&&objectives.every(o=>o.done),objectives};}
 finish(evidence){if(!this.snapshot(evidence).ready)return false;this.complete=true;this.save();return true;}
}

export const CHAPTER_THREE={title:'Chapter 03 — Beyond the Ring',opening:'A gym is more than its champions. Meet Mika and Ren, explore the archive, and sharpen your reactions at Reflex.',ending:'You have found your place here. Keep exploring, keep learning, and help others find theirs.'};
export class BeyondChapter{
 constructor(storage=null){this.storage=storage;this.started=false;this.complete=false;this.met=new Set();try{const v=JSON.parse(storage?.getItem('nnb.story.beyond.v1')??'null');this.started=v?.started===true;this.complete=this.started&&v?.complete===true;if(this.started&&Array.isArray(v.met))for(const id of v.met)if(['mika','ren'].includes(id))this.met.add(id);}catch{}}
 save(){try{this.storage?.setItem('nnb.story.beyond.v1',JSON.stringify({started:this.started,complete:this.complete,met:[...this.met]}));}catch{}}
 start(previous){if(!previous||this.started)return false;this.started=true;this.save();return true;}
 meet(id){if(!this.started||this.complete||!['mika','ren'].includes(id)||this.met.has(id))return false;this.met.add(id);this.save();return true;}
 snapshot({unlocked=[]}={}){const objectives=[{title:'Meet Mika',description:'Finish a conversation with the arcade keeper.',done:this.met.has('mika')},{title:'Meet Ren',description:'Finish a conversation with the explorer.',done:this.met.has('ren')},{title:'Discover the archive',description:'Inspect all three archive stations.',done:unlocked.includes('archive')},{title:'Sharpen your reflexes',description:'Land ten correct reactions in a completed Reflex round.',done:unlocked.includes('reflex')}];return {started:this.started,complete:this.complete,ready:this.started&&!this.complete&&objectives.every(o=>o.done),objectives};}
 finish(evidence){if(!this.snapshot(evidence).ready)return false;this.complete=true;this.save();return true;}
}
