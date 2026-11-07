import assert from 'node:assert/strict';
import {readFile,access} from 'node:fs/promises';
import {collections,photos,imagePath} from '../js/data.js';
const root=new URL('../',import.meta.url);
const assigned=collections.flatMap(c=>c.photos);
assert.equal(photos.length,21);assert.equal(collections.length,5);
assert.equal(new Set(assigned).size,21);assert.equal(assigned.length,21);
assert.deepEqual([...assigned].sort((a,b)=>a-b),photos.map(p=>p.id));
for(const c of collections)assert(c.photos.includes(c.cover));
for(const p of photos){assert(p.alt.length>30);assert.equal(p.width/p.height,1.5);for(const w of [480,960,1600,2400])await access(new URL(imagePath(p.id,w),root));}
const html=await readFile(new URL('index.html',root),'utf8');
const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(ids.length,new Set(ids).size);
for(const match of html.matchAll(/(?:src|href)="([^"#]+)"/g)){const path=match[1];if(!/^https?:/.test(path))await access(new URL(path,root));}
const css=await readFile(new URL('css/style.css',root),'utf8');
for(const match of css.matchAll(/url\('([^']+)'\)/g))await access(new URL(match[1],new URL('css/',root)));
assert(!html.includes('unsplash'));assert(!html.includes('onclick='));
console.log('OK: 21 registros, 5 coleções, 84 variantes, referências HTML/CSS e IDs únicos.');
