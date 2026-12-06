// Preloader + coreografia de entrada da capa. Só roda na primeira visita da sessão e sem movimento reduzido
// (a classe "intro" em <html> é decidida por um script inline no <head>, antes da primeira pintura).
import gsap from 'gsap';

const pad = n => String(Math.round(n)).padStart(3, '0');
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
const decoded = selector => {
  const img = document.querySelector(selector);
  return img?.decode ? img.decode().catch(() => {}) : Promise.resolve();
};

export async function runIntro(lenis) {
  const root = document.documentElement;
  const pre = document.querySelector('.preloader');
  if (!pre || !root.classList.contains('intro')) return;
  lenis.stop();
  const count = pre.querySelector('[data-count]');
  const state = {v: 0};
  const paint = () => { count.textContent = pad(state.v); };

  // O contador só chega a 100 quando fontes e retrato da capa estão prontos (com teto de 3,5 s).
  const assets = Promise.race([Promise.all([document.fonts?.ready, decoded('.lighttable-image img')]), wait(3500)]);
  await gsap.to(state, {v: 90, duration: 1.3, ease: 'power2.out', onUpdate: paint});
  await assets;
  await gsap.to(state, {v: 100, duration: .4, ease: 'power1.in', onUpdate: paint});

  const targets = {
    meta: '.hero-meta', copy: '.lt-copy > *', frame: '.lighttable-frame', strip: '.lighttable-strip', bottom: '.hero-bottom'
  };
  const tl = gsap.timeline({defaults: {ease: 'power4.out'}});
  tl.to(pre.querySelectorAll('.preloader > *'), {autoAlpha: 0, y: -20, duration: .45, stagger: .05, ease: 'power2.in'})
    .to(pre, {yPercent: -100, duration: 1.05, ease: 'power4.inOut'}, '>-.05')
    .from(targets.meta, {autoAlpha: 0, y: 18, duration: .9}, '<.45')
    .from(targets.frame, {autoAlpha: 0, clipPath: 'inset(0 0 100% 0)', y: 60, duration: 1.3, clearProps: 'clipPath,transform,opacity,visibility'}, '<.05')
    .from(targets.copy, {autoAlpha: 0, y: 36, duration: 1, stagger: .1, clearProps: 'transform,opacity,visibility'}, '<.15')
    .from(targets.strip, {autoAlpha: 0, y: 24, duration: .9}, '<.3')
    .from(targets.bottom, {autoAlpha: 0, duration: .8}, '<.1');
  await tl;
  pre.remove();
  root.classList.remove('intro');
  try { sessionStorage.setItem('jp-intro', '1'); } catch {}
  lenis.start();
}
