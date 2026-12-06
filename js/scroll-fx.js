// Camada de movimento: scroll suave (Lenis) + animações guiadas por scroll (GSAP/ScrollTrigger).
// Só é iniciada quando o visitante não pediu movimento reduzido (ver app.js).
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

export function initScrollFx() {
  gsap.registerPlugin(ScrollTrigger);
  document.documentElement.classList.add('fx-on');

  // --- Lenis conduzido pelo ticker do GSAP (um único loop de animação) ---
  const lenis = new Lenis({lerp: .09, wheelMultiplier: .95});
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(time => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
  // Menu e lightbox travam o body (classe "locked"): o scroll suave acompanha.
  new MutationObserver(() => document.body.classList.contains('locked') ? lenis.stop() : lenis.start())
    .observe(document.body, {attributes: true, attributeFilter: ['class']});

  // --- Letreiros: rodam em GSAP e aceleram/invertem conforme a velocidade do scroll ---
  const tweens = [];
  const signal = document.querySelector('.signal-track');
  if (signal) { // repete o conteúdo até cobrir o dobro da tela, mantendo pares idênticos
    const originals = [...signal.children];
    while (signal.scrollWidth < innerWidth * 2.2) originals.forEach(el => signal.append(el.cloneNode(true)));
  }
  document.querySelectorAll('.cover-tape-track, .signal-track').forEach(track => {
    tweens.push(gsap.to(track, {xPercent: -50, duration: track.matches('.signal-track') ? 40 : 16, ease: 'none', repeat: -1}));
  });
  const drive = {v: 1};
  ScrollTrigger.create({
    onUpdate(self) {
      const boost = 1 + Math.min(Math.abs(self.getVelocity()) / 260, 6);
      gsap.to(drive, {v: self.direction * boost, duration: .25, overwrite: true, onUpdate: () => tweens.forEach(t => t.timeScale(drive.v))});
      gsap.to(drive, {v: self.direction, duration: 1.4, delay: .25, ease: 'power2.out', overwrite: false, onUpdate: () => tweens.forEach(t => t.timeScale(drive.v))});
    }
  });

  // --- Manifesto: linhas deslizam em sentidos opostos e a linha vazada vai sendo preenchida ---
  gsap.utils.toArray('.manifesto .line').forEach((line, i) => {
    gsap.fromTo(line, {'--sx': i % 2 ? '5vw' : '-5vw'}, {
      '--sx': i % 2 ? '-5vw' : '5vw', ease: 'none',
      scrollTrigger: {trigger: line, start: 'top bottom', end: 'bottom top', scrub: .6}
    });
  });
  gsap.fromTo('.manifesto .outline', {'--fill': 0}, {
    '--fill': 100, ease: 'none',
    scrollTrigger: {trigger: '.manifesto .outline', start: 'top 85%', end: 'top 40%', scrub: true}
  });

  // --- Lista de coleções: entrada em cascata ---
  gsap.from('.archive-row', {
    autoAlpha: 0, y: 56, duration: 1.1, stagger: .09, ease: 'power3.out', clearProps: 'all',
    scrollTrigger: {trigger: '#archive-list', start: 'top 85%', once: true}
  });

  // --- Página de coleção: cada foto se revela por máscara ---
  const revealCollection = () => {
    ScrollTrigger.getAll().filter(st => st.vars.id === 'collection-photo').forEach(st => st.kill());
    gsap.utils.toArray('.collection-photo').forEach(figure => {
      gsap.fromTo(figure, {clipPath: 'inset(0% 0% 100% 0%)', y: 40}, {
        clipPath: 'inset(0% 0% 0% 0%)', y: 0, duration: 1.2, ease: 'power3.out', clearProps: 'clipPath,transform',
        scrollTrigger: {id: 'collection-photo', trigger: figure, start: 'top 90%', once: true}
      });
    });
    requestAnimationFrame(() => ScrollTrigger.refresh());
  };
  document.addEventListener('collection:rendered', revealCollection);
  // Alternar entre home e coleção muda a altura da página: remede os gatilhos.
  addEventListener('hashchange', () => requestAnimationFrame(() => requestAnimationFrame(() => ScrollTrigger.refresh())));
  addEventListener('load', () => ScrollTrigger.refresh());
  return lenis;
}
