import {normalizeShot} from './besuto-film-camera.mjs';
import {normalizeLighting} from './besuto-film-lighting.mjs';
import {normalizeCue} from './besuto-film-timeline.mjs';
import {ART_STYLES} from './besuto-art-styles.mjs';
import {FILM_FILTERS} from './besuto-film-filters.mjs';
import {FORMATS} from './besuto-film-formats.mjs';
export function normalizeProject(v){return {name:String(v?.name??'').trim().slice(0,60),shot:normalizeShot(v?.shot),lighting:normalizeLighting(v?.lighting),cues:Array.isArray(v?.cues)?v.cues.slice(0,30).map(normalizeCue):[],art:ART_STYLES.includes(v?.art)?v.art:'original',format:Object.hasOwn(FORMATS,v?.format)?v.format:'landscape',filter:FILM_FILTERS.includes(v?.filter)?v.filter:'clean'};}
export class FilmProjects{
 constructor(storage){this.storage=storage;this.items=[];try{const a=JSON.parse(storage?.getItem('nnb.film.projects.v1')||'[]');if(Array.isArray(a))this.items=a.slice(0,20).map(normalizeProject).filter(p=>p.name);}catch{}}
 commit(items){try{if(!this.storage)return false;this.storage.setItem('nnb.film.projects.v1',JSON.stringify(items));this.items=items;return true;}catch{return false;}}
 save(v){const p=normalizeProject(v);if(!p.name)return false;const i=this.items.findIndex(x=>x.name===p.name),next=this.items.slice();if(i>=0)next[i]=p;else{if(next.length>=20)return false;next.push(p);}return this.commit(next);}
 load(name){const p=this.items.find(x=>x.name===name);return p?normalizeProject(p):null;}
 remove(name){return this.commit(this.items.filter(x=>x.name!==name));}
}
