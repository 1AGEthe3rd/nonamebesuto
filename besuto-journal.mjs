// NNB record book. Daily missions use local calendar dates and award only local game badges.
const safe=n=>Number.isFinite(n)?Math.max(0,Math.floor(n)):0;
export const DAILY=Object.freeze([
 {id:'coach',title:'Student of the day',description:'Watch one complete coach demonstration.',target:1},
 {id:'bag',title:'Bag work',description:'Land 10 hits in completed timed rounds.',target:10},
 {id:'space',title:'Star collector',description:'Collect 5 stars in Besuto Space.',target:5},
 {id:'run',title:'On the trail',description:'Collect 5 coins in Besuto Run.',target:5},
 {id:'boxing',title:'Counter specialist',description:'Land 8 punches in Besuto Boxing.',target:8}
]);
export function dayKey(date){return [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');}
export function missionFor(key){const [y,m,d]=key.split('-').map(Number);const ordinal=Math.floor(Date.UTC(y,m-1,d)/86400000);return DAILY[((ordinal%DAILY.length)+DAILY.length)%DAILY.length];}
const fields=['lessons','rounds','bagHits','stars','coins','arcadeHits','championships','dailyCompleted'];
export class NNBJournal {
 constructor({storage=null,now=()=>new Date()}={}){
  this.storage=storage;this.now=now;this.totals=Object.fromEntries(fields.map(k=>[k,0]));this.daily={date:'',count:0,complete:false};
  try{const data=JSON.parse(storage?.getItem('nnb.journal.v1')??'null');for(const k of fields)this.totals[k]=safe(data?.totals?.[k]);if(/^\d{4}-\d{2}-\d{2}$/.test(data?.daily?.date??'')){this.daily={date:data.daily.date,count:safe(data.daily.count),complete:data.daily.complete===true};}}catch{}
  this.rollover();
 }
 save(){try{this.storage?.setItem('nnb.journal.v1',JSON.stringify({totals:this.totals,daily:this.daily}));}catch{}}
 rollover(){const date=dayKey(this.now());if(date!==this.daily.date){this.daily={date,count:0,complete:false};this.save();}}
 record(id,count=1,stats={}){
  this.rollover();count=safe(count);
  if(id==='coach')this.totals.lessons+=count;
  else if(id==='bag'){if(stats.status!=='complete')return false;this.totals.rounds++;this.totals.bagHits+=count;}
  else if(id==='space')this.totals.stars+=count;
  else if(id==='run')this.totals.coins+=count;
  else if(id==='boxing')this.totals.arcadeHits+=count;
  else if(id==='champion'){this.totals.championships+=count;}
  else return false;
  const mission=missionFor(this.daily.date);let completed=false;
  if(mission.id===id&&!this.daily.complete){this.daily.count=Math.min(mission.target,this.daily.count+count);if(this.daily.count>=mission.target){this.daily.complete=true;this.totals.dailyCompleted++;completed=true;}}
  this.save();return completed;
 }
 snapshot(){this.rollover();return {totals:{...this.totals},daily:{...this.daily,mission:missionFor(this.daily.date)}};}
}
