export function setupMotion() {
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const fine=matchMedia('(hover: hover) and (pointer: fine)');
  const cursor=document.querySelector('#cursor');
  const progress=document.querySelector('.progress');
  const hero=document.querySelector('.portfolio-cover');
  let heroTop=0,heroTravel=0;
  const measureHero=()=>{
    if(!hero || hero.closest('[hidden]'))return;
    heroTop=hero.getBoundingClientRect().top+scrollY;
    heroTravel=Math.min(hero.offsetHeight,innerHeight);
  };
  const resetHeroPointer=()=>{
    hero?.style.removeProperty('--pointer-x');
    hero?.style.removeProperty('--pointer-y');
  };
  let observer;
  const reveal=()=>{
    observer?.disconnect();
    document.body.classList.toggle('motion-ready',!reduced.matches && 'IntersectionObserver' in window);
    if(reduced.matches || !('IntersectionObserver' in window)) return;
    observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
      if(entry.isIntersecting){entry.target.classList.add('visible');observer.unobserve(entry.target);}
    }),{threshold:.08});
    document.querySelectorAll('.reveal:not(.visible)').forEach(el=>observer.observe(el));
  };
  reveal(); reduced.addEventListener('change',()=>{cursor.classList.remove('visible');reveal();});
  fine.addEventListener('change',()=>{
    cursor.classList.remove('visible');
    resetHeroPointer();
  });
  let ticking=false;
  const update=()=>{
    const total=document.documentElement.scrollHeight-innerHeight;
    progress.style.transform=`scaleX(${total>0?Math.min(1,Math.max(0,scrollY/total)):0})`;
    if(hero && heroTravel && !reduced.matches){
      const depth=Math.max(0,Math.min(1,(scrollY-heroTop)/heroTravel));
      hero.style.setProperty('--scroll-depth',depth.toFixed(3));
    }
    ticking=false;
  };
  addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(update);}},{passive:true});
  addEventListener('resize',()=>{measureHero();update();},{passive:true});
  reduced.addEventListener('change',()=>{
    resetHeroPointer();
    hero?.style.removeProperty('--scroll-depth');
    update();
  });

  let heroPointerFrame=0,heroX=0,heroY=0;
  hero?.addEventListener('pointermove',event=>{
    if(!fine.matches || reduced.matches || event.pointerType!=='mouse')return;
    heroX=event.clientX;heroY=event.clientY;
    if(heroPointerFrame)return;
    heroPointerFrame=requestAnimationFrame(()=>{
      heroPointerFrame=0;
      const bounds=hero.getBoundingClientRect();
      if(!fine.matches || reduced.matches || !bounds.width || !bounds.height)return;
      hero.style.setProperty('--pointer-x',((heroX-bounds.left)/bounds.width-.5).toFixed(3));
      hero.style.setProperty('--pointer-y',((heroY-bounds.top)/bounds.height-.5).toFixed(3));
    });
  },{passive:true});
  hero?.addEventListener('pointerleave',()=>{
    if(heroPointerFrame)cancelAnimationFrame(heroPointerFrame);
    heroPointerFrame=0;
    resetHeroPointer();
  });
  let x=0,y=0,scheduled=false;
  document.addEventListener('pointermove',event=>{
    if(!fine.matches || reduced.matches || event.pointerType!=='mouse') return;
    const active=event.target.closest('.photo-button') && !document.querySelector('dialog[open]');
    cursor.classList.toggle('visible',Boolean(active));
    if(!active)return;
    x=event.clientX;y=event.clientY;
    if(!scheduled){scheduled=true;requestAnimationFrame(()=>{cursor.style.transform=`translate(${x-34}px,${y-34}px)`;scheduled=false;});}
  },{passive:true});
  document.documentElement.addEventListener('pointerleave',()=>cursor.classList.remove('visible'));
  document.addEventListener('focusin',()=>cursor.classList.remove('visible'));
  measureHero();
  update();
  return {reveal,update};
}
