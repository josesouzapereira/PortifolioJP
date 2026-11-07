import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {JSDOM} from 'jsdom';
import {collections} from '../js/data.js';
// DOM simulation, not a browser: native dialog, scrolling and media queries are shims.
const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
const dom=new JSDOM(html,{url:'https://example.test/portfolio/',pretendToBeVisual:true});
const {window}=dom;
let coarse=false,reduced=true;
window.matchMedia=query=>({matches:query.includes('reduced-motion')?reduced:query.includes('hover: none')?coarse:!coarse,addEventListener(){}});
Object.defineProperty(window,'scrollY',{value:0,writable:true});
window.scrollTo=(_x,y)=>{window.scrollY=y;};
window.HTMLElement.prototype.scrollIntoView=function(){window.lastScrolled=this.id;};
window.HTMLDialogElement.prototype.showModal=function(){this.open=true;};
window.HTMLDialogElement.prototype.close=function(){this.open=false;};
for(const key of ['document','location','matchMedia','HTMLElement','HTMLDialogElement','Event','MouseEvent','KeyboardEvent'])globalThis[key]=window[key];
globalThis.window=window;globalThis.innerHeight=900;globalThis.scrollY=0;
globalThis.addEventListener=window.addEventListener.bind(window);
globalThis.requestAnimationFrame=callback=>setTimeout(callback,0);
const $=selector=>window.document.querySelector(selector);
const tick=()=>new Promise(resolve=>setTimeout(resolve,15));
await import('../js/app.js');
await tick();
test('Interações da V3 em DOM simulado',async t=>{
 await t.test('Cinco entradas no arquivo e no menu',()=>{assert.equal(document.querySelectorAll('.archive-row').length,5);assert.equal(document.querySelectorAll('.menu-item').length,5);});
 await t.test('Menu abre, bloqueia rolagem e recebe foco',()=>{
  window.scrollY=320;$('[data-open-menu]').focus();$('[data-open-menu]').click();
  assert($('#menu').open);assert(document.body.classList.contains('locked'));assert.equal(document.body.style.top,'-320px');assert.equal(document.activeElement,$('[data-close-menu]'));assert.equal($('[data-open-menu]').getAttribute('aria-expanded'),'true');
 });
 await t.test('Foco atualiza a prévia e Tab circula no diálogo',()=>{
  const item=$('[data-category="materia"]');item.focus();assert(item.classList.contains('selected'));assert.equal($('#preview-link').getAttribute('href'),'#colecao/materia');assert($('#menu-image img').alt.includes('amarelas'));
  const last=$('.menu-bottom a:last-child');last.focus();last.dispatchEvent(new window.KeyboardEvent('keydown',{key:'Tab',bubbles:true,cancelable:true}));assert.equal(document.activeElement,$('#menu .brand'));
 });
 await t.test('Escape fecha e restaura foco e rolagem',async()=>{
  $('#menu').dispatchEvent(new window.Event('cancel',{cancelable:true}));await tick();assert(!$('#menu').open);assert(!document.body.classList.contains('locked'));assert.equal(window.scrollY,320);assert.equal(document.activeElement,$('[data-open-menu]'));
 });
 await t.test('Touch seleciona antes de navegar',async()=>{
  coarse=true;$('[data-open-menu]').click();const item=$('[data-category="atmosferas"]');item.dispatchEvent(new window.MouseEvent('click',{bubbles:true,cancelable:true,detail:1}));await tick();assert($('#menu').open);assert(item.classList.contains('selected'));assert.equal($('#preview-link').getAttribute('href'),'#colecao/atmosferas');
  item.dispatchEvent(new window.MouseEvent('click',{bubbles:true,cancelable:true,detail:1}));await tick();await tick();assert(!$('#menu').open);assert.equal($('#collection-title').textContent,'Atmosferas');coarse=false;
 });
 await t.test('Todas as coleções renderizam as fotografias corretas',async()=>{
  for(const c of collections){window.location.hash=`#colecao/${c.id}`;await tick();assert.equal($('#collection-title').textContent,c.name);assert.equal(document.querySelectorAll('#collection-view .collection-photo').length,c.photos.length);assert($('#home-view').hidden);assert.equal(document.activeElement,$('#collection-title'));}
 });
 await t.test('Lightbox: setas, limites, rótulos e retorno de foco',async()=>{
  const trigger=$('#collection-view [data-photo]');trigger.focus();trigger.click();assert($('#lightbox').open);assert($('[data-previous]').disabled);assert.equal($('.lightbox-image img').alt,$('#collection-view img').alt);
  $('#lightbox').dispatchEvent(new window.KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));assert($('#lightbox-status').textContent.startsWith('02 / 04'));assert(!$('[data-previous]').disabled);
  for(let i=0;i<6;i++)$('[data-next]').click();assert($('[data-next]').disabled);assert($('#lightbox-status').textContent.startsWith('04 / 04'));
  $('#lightbox').dispatchEvent(new window.Event('cancel',{cancelable:true}));await tick();assert(!$('#lightbox').open);assert.equal(document.activeElement,trigger);
 });
 await t.test('Coleção com uma fotografia não navega fora dos limites',async()=>{
  window.location.hash='#colecao/presencas';await tick();$('#collection-view [data-photo]').click();assert($('[data-previous]').disabled);assert($('[data-next]').disabled);$('[data-close-lightbox]').click();await tick();
 });
 await t.test('Rota inválida volta ao arquivo e contato continua disponível',async()=>{
  window.location.hash='#colecao/inexistente';await tick();assert(!$('#home-view').hidden);assert($('#collection-view').hidden);assert.equal(window.lastScrolled,'arquivo');assert.equal($('[data-instagram]').href,'https://www.instagram.com/pietro.archives');assert($('#email-link').hidden);
 });
 await t.test('Falha de imagem tem mensagem, sem substituição de autoria',()=>{
  $('[data-frame="materia"]').click();assert.equal($('.lighttable-image').getAttribute('href'),'#colecao/materia');assert.equal($('[data-frame="materia"]').getAttribute('aria-pressed'),'true');
  const img=$('.lighttable-image img');img.dispatchEvent(new window.Event('error'));assert($('.lighttable-image .image-error'));assert(!document.querySelector('img[src*="unsplash"]'));
 });
 await t.test('Fechamento animado mantém bloqueio até a saída terminar',async()=>{
  reduced=false;$('[data-open-menu]').click();$('[data-close-menu]').click();assert($('#menu').classList.contains('closing'));assert(document.body.classList.contains('locked'));await new Promise(resolve=>setTimeout(resolve,550));assert(!$('#menu').open);assert(!document.body.classList.contains('locked'));reduced=true;
 });
});
