import {site,photos,collections,photoById,collectionById,imagePath,imageSet} from './data.js';
import {openDialog,closeDialog,bindDialog} from './dialogs.js';
import {setupMotion} from './motion.js';
import {flipIn,flipOut} from './flip.js';
import {createHeroGL} from './hero-gl.js';
const $=selector=>document.querySelector(selector);
const escapeHTML = value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const count = n=>`${String(n).padStart(2,'0')} ${n===1?'FOTOGRAFIA':'FOTOGRAFIAS'}`;
const image = (id,sizes,loading='lazy')=>{
  const p=photoById(id);
  return `<img src="${imagePath(id)}" srcset="${imageSet(id)}" sizes="${sizes}" width="${p.width}" height="${p.height}" alt="${escapeHTML(p.alt)}" loading="${loading}" decoding="async">`;
};
const type = name=>`<span class="type-shift"><span class="upright">${name}</span><span class="italic" aria-hidden="true">${name}</span></span>`;
$('#archive-list').innerHTML=collections.map(c=>`<a class="archive-row" href="#colecao/${c.id}" aria-label="${c.name}, ${count(c.photos.length)}"><span class="mono">${c.number}</span><span class="archive-thumb">${image(c.cover,'(max-width:700px) 24vw, 15vw')}</span><div><h3>${type(c.name)}</h3><span class="mono archive-count">${count(c.photos.length)}</span></div><span class="row-arrow" aria-hidden="true">↗</span></a>`).join('');
$('#menu-list').innerHTML=collections.map((c,i)=>`<a class="menu-item" data-category="${c.id}" href="#colecao/${c.id}" style="--i:${i}"><span class="mono">${c.number}</span>${type(c.name)}</a>`).join('');
const pad3=n=>String(n).padStart(3,'0');
const reelTrack=$('#reel-track');
if(reelTrack){
  reelTrack.innerHTML=`<div class="reel-title" role="listitem"><h2 id="reel-title">O arquivo,<br><em>em ordem.</em></h2><p>Role para atravessar as ${photos.length} fotografias.</p></div>`
    +photos.map(p=>`<figure class="reel-item" role="listitem"><span class="reel-no" aria-hidden="true">${pad3(p.id)}</span><button class="photo-button" data-photo="${p.id}" aria-label="Ampliar fotografia: ${escapeHTML(p.title)}">${image(p.id,'(max-width:700px) 78vw, 44vw')}<span class="photo-plus" aria-hidden="true">↗</span></button><figcaption><span>${pad3(p.id)} / ${p.title.toUpperCase()}</span></figcaption></figure>`).join('')
    +`<a class="reel-end" href="#arquivo" role="listitem"><span class="mono">FIM DA SEQUÊNCIA</span><b>Entre as <em>coleções ↗</em></b></a>`;
  $('#reel-count-total').textContent=pad3(photos.length);
  $('#sequencia').hidden=false;
}
$('#about-text').textContent=site.about;
document.querySelectorAll('[data-instagram]').forEach(a=>a.href=site.instagram);
document.querySelectorAll('[data-instagram-label]').forEach(a=>a.textContent=site.instagramLabel);
if(site.email){const a=$('#email-link');a.href=`mailto:${site.email}`;a.textContent=`E-MAIL ${site.email} ↗`;a.hidden=false;}

const lighttable=$('.lighttable-strip');
if(lighttable){
  const frame=$('.lighttable-image');
  const frameImage=frame.querySelector('img');
  const shutter=frame.querySelector('.lighttable-shutter');
  const frameCaption=$('[data-frame-caption]');
  const frameCollection=$('[data-frame-collection]');
  const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
  let activeFrame=collections[0],cut,heroGL,heroGLTried=false;

  lighttable.innerHTML=collections.map((collection,index)=>`<button type="button" data-frame="${collection.id}" aria-pressed="${index===0}"><img src="${imagePath(collection.cover,480)}" alt="" width="480" height="320"><span class="mono"><b>${collection.number}</b> ${collection.name}</span></button>`).join('');
  frame.href=`#colecao/${activeFrame.id}`;
  lighttable.hidden=false;
  lighttable.addEventListener('click',event=>{
    const button=event.target.closest('[data-frame]');
    if(!button || button.dataset.frame===activeFrame.id)return;
    lighttable.querySelector('[aria-pressed="true"]').setAttribute('aria-pressed','false');
    button.setAttribute('aria-pressed','true');

    const previousUrl=imagePath(activeFrame.cover,1600);
    activeFrame=collectionById(button.dataset.frame);
    const photo=photoById(activeFrame.cover);
    const applyPhoto=()=>{
      frameImage.srcset=imageSet(photo.id);
      frameImage.src=imagePath(photo.id,1600);
      frame.querySelector('.image-error')?.replaceWith(frameImage);
      return frameImage.decode?.().catch(()=>{});
    };
    frameImage.alt=photo.alt;
    frame.href=`#colecao/${activeFrame.id}`;
    frame.setAttribute('aria-label',`Abrir coleção ${activeFrame.name}`);
    frameCaption.textContent=`${String(photo.id).padStart(3,'0')} / ${photo.title.toUpperCase()}`;
    frameCollection.textContent=`${activeFrame.number} / ${activeFrame.name.toUpperCase()}`;
    cut?.cancel();
    if(!reducedMotion.matches && !heroGLTried){heroGLTried=true;try{heroGL=createHeroGL(frame);}catch{heroGL=null;}}
    const glRun=!reducedMotion.matches && heroGL ? heroGL.go(previousUrl,imagePath(photo.id,1600),applyPhoto) : null;
    if(glRun)return;
    applyPhoto();
    if(!reducedMotion.matches && shutter.animate){
      cut=shutter.animate(
        [{transform:'translateX(0)'},{transform:'translateX(102%)'}],
        {duration:480,easing:'cubic-bezier(.77,0,.18,1)'}
      );
    }
  });
}
const motion=setupMotion();
// Import dinâmico: GSAP/Lenis só são avaliados com movimento permitido (e nunca no ambiente de testes).
if(!matchMedia('(prefers-reduced-motion: reduce)').matches)import('./scroll-fx.js').then(m=>m.initScrollFx()).catch(()=>{});
const menu=$('#menu'),menuToggle=$('[data-open-menu]');
let selected, touchPrimed;
function selectCategory(id){
  if(selected===id)return;
  const c=collectionById(id);if(!c)return;
  selected=id;
  document.querySelectorAll('.menu-item').forEach(a=>{
    const current=a.dataset.category===id;
    a.classList.toggle('selected',current);
    if(current)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current');
  });
  $('#menu-image').innerHTML=image(c.cover,'(max-width:700px) 38vw, 26vw','eager');
  $('#menu-caption').textContent=`${c.number} / ${count(c.photos.length)}`;
  $('#menu-description').textContent=c.description;
  $('#preview-link').href=`#colecao/${c.id}`;
  $('#preview-link').setAttribute('aria-label',`Abrir coleção ${c.name}`);
}
async function closeMenu(restoreFocus=true){await closeDialog(menu,restoreFocus);menuToggle.setAttribute('aria-expanded','false');}
menuToggle.addEventListener('click',()=>{
  touchPrimed=null;selectCategory(currentCollection?.id||'presencas');
  openDialog(menu,$('[data-close-menu]'));menuToggle.setAttribute('aria-expanded','true');
});
$('[data-close-menu]').addEventListener('click',()=>closeMenu());
bindDialog(menu,()=>closeMenu());
$('#menu-list').addEventListener('pointerover',event=>{const a=event.target.closest('[data-category]');if(a && event.pointerType==='mouse')selectCategory(a.dataset.category);});
$('#menu-list').addEventListener('focusin',event=>{const a=event.target.closest('[data-category]');if(a)selectCategory(a.dataset.category);});
menu.addEventListener('click',async event=>{
  const a=event.target.closest('a[href]');if(!a)return;
  if(a.dataset.category && matchMedia('(hover: none)').matches && event.detail>0 && touchPrimed!==a.dataset.category){
    event.preventDefault();touchPrimed=a.dataset.category;selectCategory(touchPrimed);return;
  }
  event.preventDefault();const hash=a.getAttribute('href');await closeMenu(false);
  if(location.hash===hash)route();else location.hash=hash;
});
let currentCollection=null,routeRevision=0;
function renderCollection(c){
  const next=collections[(collections.indexOf(c)+1)%collections.length];
  $('#collection-view').innerHTML=`<div class="collection-top"><a class="text-link" href="#arquivo">← VOLTAR AO ARQUIVO</a><span class="mono">${c.number} / 05 COLEÇÕES</span></div><div class="collection-head"><div><p class="eyebrow">O ARQUIVO DO OLHAR / ${count(c.photos.length)}</p><h1 id="collection-title" tabindex="-1">${c.name}</h1></div><p>${c.description}</p></div><div class="collection-sequence theme-${c.theme}">${c.photos.map((id,i)=>{const p=photoById(id);return `<figure class="collection-photo"><button class="photo-button" data-photo="${id}" data-context="${c.id}" aria-label="Ampliar: ${escapeHTML(p.title)}">${image(id,'(max-width:700px) 90vw, 85vw',i===0?'eager':'lazy')}<span class="photo-plus" aria-hidden="true">↗</span></button><figcaption><span>${String(id).padStart(3,'0')} / ${p.title.toUpperCase()}</span><span>${String(i+1).padStart(2,'0')}—${String(c.photos.length).padStart(2,'0')}</span></figcaption></figure>`;}).join('')}</div><p class="collection-note">${c.note}</p><div class="collection-end"><a href="#colecao/${next.id}"><p class="mono">CONTINUE EXPLORANDO / ${next.number}</p><h2>${next.name} ↗</h2></a><a class="text-link" href="#arquivo">VER TODO O ARQUIVO</a></div>`;
}
function instantScroll(top){const root=document.documentElement;const previous=root.style.scrollBehavior;root.style.scrollBehavior='auto';window.scrollTo(0,top);root.style.scrollBehavior=previous;}
async function route(){
  const revision=++routeRevision;
  if(menu.open)await closeMenu(false);
  if(lightbox.open)await closeDialog(lightbox,false);
  if(revision!==routeRevision)return;
  const id=location.hash.startsWith('#colecao/')?location.hash.slice(9):null;
  const c=collectionById(id);
  if(c){
    currentCollection=c;renderCollection(c);$('#home-view').hidden=true;$('#collection-view').hidden=false;
    document.title=`${c.name} — José Pietro®`;instantScroll(0);document.dispatchEvent(new Event('collection:rendered'));$('#collection-title').focus({preventScroll:true});
  }else{
    const wasCollection=Boolean(currentCollection);currentCollection=null;$('#home-view').hidden=false;$('#collection-view').hidden=true;document.dispatchEvent(new Event('home:shown'));
    document.title='JOSÉ PIETRO® — O arquivo do olhar';
    const anchors={'#inicio':'inicio','#arquivo':'arquivo','#manifesto':'manifesto','#sobre':'sobre','#contato':'contato'};
    const target=document.getElementById(anchors[location.hash]||(id?'arquivo':'inicio'));
    if(wasCollection || location.hash){target?.scrollIntoView({behavior:'instant',block:'start'});if(target){target.setAttribute('tabindex','-1');target.focus({preventScroll:true});}}
  }
  motion.reveal();motion.update();
}
const lightbox=$('#lightbox');
let activeIds=[],activeIndex=0;
function renderLightbox(){
  const p=photoById(activeIds[activeIndex]);
  $('#lightbox-title').textContent=`${String(p.id).padStart(3,'0')} / ${p.title.toUpperCase()}`;
  $('.lightbox-image').innerHTML=image(p.id,'(max-aspect-ratio:3/2) 92vw, 120vh','eager');
  $('#lightbox-status').textContent=`${String(activeIndex+1).padStart(2,'0')} / ${String(activeIds.length).padStart(2,'0')} — ${p.title}`;
  $('[data-previous]').disabled=activeIndex===0;
  $('[data-next]').disabled=activeIndex===activeIds.length-1;
}
function movePhoto(delta){const next=activeIndex+delta;if(next<0||next>=activeIds.length)return;activeIndex=next;renderLightbox();}
document.addEventListener('click',event=>{
  const button=event.target.closest('[data-photo]');if(!button)return;
  const c=collectionById(button.dataset.context);activeIds=c?c.photos:photos.map(p=>p.id);activeIndex=activeIds.indexOf(Number(button.dataset.photo));
  if(activeIndex<0)return;renderLightbox();$('#cursor').classList.remove('visible');openDialog(lightbox,$('[data-close-lightbox]'));
  flipIn(lightbox,button.querySelector('img'),$('.lightbox-image img'));
});
async function closeLightbox(){
  if(!lightbox.open)return;
  const source=document.querySelector(`[data-photo="${activeIds[activeIndex]}"] img`);
  const flight=flipOut(lightbox,$('.lightbox-image img'),source);
  if(flight)await flight.finished;
  await closeDialog(lightbox);
  flight?.cleanup();
}
$('[data-close-lightbox]').addEventListener('click',closeLightbox);
$('[data-previous]').addEventListener('click',()=>movePhoto(-1));
$('[data-next]').addEventListener('click',()=>movePhoto(1));
bindDialog(lightbox,closeLightbox);
lightbox.addEventListener('keydown',event=>{if(event.key==='ArrowLeft'){event.preventDefault();movePhoto(-1);}if(event.key==='ArrowRight'){event.preventDefault();movePhoto(1);}});
let swipe=null;
$('.lightbox-image').addEventListener('pointerdown',event=>{if(event.pointerType==='touch')swipe={x:event.clientX,y:event.clientY};});
$('.lightbox-image').addEventListener('pointerup',event=>{if(!swipe)return;const dx=event.clientX-swipe.x,dy=event.clientY-swipe.y;swipe=null;if(Math.abs(dx)>60 && Math.abs(dx)>Math.abs(dy)*1.5)movePhoto(dx<0?1:-1);});
$('.lightbox-image').addEventListener('pointercancel',()=>{swipe=null;});
// Never substitute an author's photograph with unrelated imagery.
document.addEventListener('error',event=>{
  const img=event.target;if(img.tagName!=='IMG')return;
  const notice=document.createElement('span');notice.className='image-error';notice.setAttribute('role','status');notice.textContent='Não foi possível carregar esta fotografia. Atualize a página para tentar novamente.';img.replaceWith(notice);
},true);
window.addEventListener('hashchange',()=>{
  // View Transitions API (Chrome/Edge/Safari 18+): cortina entre home e coleções. Sem suporte, troca direta.
  const toCollection=location.hash.startsWith('#colecao/');
  if(document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches && (toCollection||currentCollection))document.startViewTransition(()=>route());
  else route();
});
route();
