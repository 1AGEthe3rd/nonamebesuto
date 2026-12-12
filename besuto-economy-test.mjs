// Isolated in-memory test ledger. Units have no monetary value.
export const TEST_BUDGET=1000;
export const TEST_CASES=Object.freeze([{id:'film-demo',title:'Sample film assignment',units:250},{id:'boxing-demo',title:'Sample boxing competition',units:100},{id:'edit-demo',title:'Sample editing assignment',units:200},{id:'design-demo',title:'Sample design competition',units:500}].map(Object.freeze));
export class TestLedger{
 constructor(){this.entries=[];}
 snapshot(){const paid=this.entries.reduce((n,e)=>n+e.units,0);return {budget:TEST_BUDGET,remaining:TEST_BUDGET-paid,received:paid,entries:this.entries.map(e=>({...e}))};}
 award(id){const item=TEST_CASES.find(c=>c.id===id);if(!item)return {ok:false,reason:'Unknown test case'};if(this.entries.some(e=>e.id===id))return {ok:false,reason:'Duplicate reward blocked'};if(item.units>this.snapshot().remaining)return {ok:false,reason:'Insufficient test budget'};this.entries.push({id:item.id,title:item.title,units:item.units,sequence:this.entries.length+1});return {ok:true,reason:'Simulated reward recorded'};}
 reset(){this.entries=[];}
}
