import {OPPORTUNITIES} from './besuto-opportunities.mjs';
const valid=id=>OPPORTUNITIES.some(o=>o.id===id);
const note=v=>typeof v==='string'?v.trim().slice(0,1000):'';
export class PracticeRecord{
 constructor(storage=null,clock=()=>new Date().toISOString()){this.storage=storage;this.clock=clock;this.records=new Map();try{const rows=JSON.parse(storage?.getItem('nnb.practice.v1')??'[]');if(Array.isArray(rows))for(const r of rows){if(valid(r?.id)&&['started','recorded'].includes(r.status))this.records.set(r.id,{id:r.id,status:r.status,note:note(r.note),updated:typeof r.updated==='string'?r.updated.slice(0,40):''});}}catch{}}
 persist(){try{this.storage?.setItem('nnb.practice.v1',JSON.stringify([...this.records.values()]));return !!this.storage;}catch{return false;}}
 start(id){if(!valid(id)||this.records.has(id))return false;this.records.set(id,{id,status:'started',note:'',updated:this.clock()});this.persist();return true;}
 record(id,value){const r=this.records.get(id),n=note(value);if(!r||!n)return false;this.records.set(id,{id,status:'recorded',note:n,updated:this.clock()});this.persist();return true;}
 remove(id){const removed=this.records.delete(id);if(removed)this.persist();return removed;}
 get(id){const r=this.records.get(id);return r?{...r}:null;}
 list(){return [...this.records.values()].map(r=>({...r}));}
}
