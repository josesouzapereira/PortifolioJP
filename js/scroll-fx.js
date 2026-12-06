// Camada de movimento: scroll suave (Lenis) + animações guiadas por scroll (GSAP/ScrollTrigger).
// Só é iniciada quando o visitante não pediu movimento reduzido (ver app.js).
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import {runIntro} from './intro.js';
import {initCursor} from './cursor.js';

export function initScrollFx() {
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ignoreMobileResize: true});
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

  // --- Títulos: revelação por palavra (preserva o kerning dentro de cada palavra) ---
  document.querySelectorAll('#hero-title, #archive-title, #about-title, #reel-title').forEach(title => {
    const words = splitWords(title);
    if (!words?.length) return;
    gsap.from(words, {yPercent: 118, duration: 1.15, ease: 'power4.out', stagger: .08,
      scrollTrigger: {trigger: title, start: 'top 88%', once: true}});
  });

  // --- Galeria horizontal: seção fixa; o scroll vertical atravessa as 21 fotos ---
  const reel = document.querySelector('#sequencia:not([hidden])');
  if (reel) {
    const track = reel.querySelector('.reel-track'), bar = reel.querySelector('.reel-bar i'), counter = reel.querySelector('[data-reel-count]');
    const total = track.querySelectorAll('.reel-item').length;
    const distance = () => Math.max(0, track.scrollWidth - innerWidth);
    const slide = gsap.to(track, {
      x: () => -distance(), ease: 'none',
      scrollTrigger: {
        trigger: reel.querySelector('.reel-pin'), start: 'top top', end: () => '+=' + distance(),
        pin: true, scrub: .8, anticipatePin: 1, invalidateOnRefresh: true,
        onUpdate(self) {
          bar.style.transform = `scaleX(${self.progress.toFixed(4)})`;
          counter.textContent = `${String(Math.min(total, Math.round(self.progress * (total - 1)) + 1)).padStart(3, '0')} / ${String(total).padStart(3, '0')}`;
        }
      }
    });
    // Teclado: focar uma foto fora da tela leva o scroll da página até ela (o contêiner é só uma máscara).
    const scroller = reel.querySelector('.reel-scroller');
    scroller.removeAttribute('tabindex');
    reel.addEventListener('focusin', event => {
      scroller.scrollLeft = 0;
      const item = event.target.closest('.reel-item, .reel-title, .reel-end');
      const st = slide.scrollTrigger;
      if (!item || !st || !distance()) return;
      const progress = Math.min(1, Math.max(0, (item.offsetLeft + item.offsetWidth / 2 - innerWidth / 2) / distance()));
      lenis.scrollTo(st.start + progress * (st.end - st.start), {duration: 1});
    });
    // Números gigantes andam mais devagar que as fotos: profundidade sem mexer no enquadramento.
    gsap.utils.toArray('.reel-no').forEach(no => {
      gsap.fromTo(no, {x: 90}, {x: -90, ease: 'none',
        scrollTrigger: {trigger: no.parentElement, containerAnimation: slide, start: 'left right', end: 'right left', scrub: true}});
    });
  }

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
  // Ao voltar para a home, remede na hora (a galeria fixa ocupa altura) antes de o roteador rolar até a âncora.
  document.addEventListener('home:shown', () => ScrollTrigger.refresh());
  // Alternar entre home e coleção muda a altura da página: remede os gatilhos.
  addEventListener('hashchange', () => requestAnimationFrame(() => requestAnimationFrame(() => ScrollTrigger.refresh())));
  addEventListener('load', () => ScrollTrigger.refresh());
  initCursor();
  runIntro(lenis);
  return lenis;
}

// Envolve cada palavra de um título em máscara + conteúdo, mantendo o texto acessível via aria-label.
function splitWords(el) {
  if (el.dataset.split) return null;
  el.dataset.split = '1';
  el.setAttribute('aria-label', el.innerText.replace(/\s+/g, ' ').trim());
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach(node => {
    const fragment = document.createDocumentFragment();
    node.textContent.split(/(\s+)/).forEach(part => {
      if (!part) return;
      if (/^\s+$/.test(part)) { fragment.append(part); return; }
      const mask = document.createElement('span'), inner = document.createElement('span');
      mask.className = 'w'; mask.setAttribute('aria-hidden', 'true'); inner.className = 'wi'; inner.textContent = part;
      mask.append(inner); fragment.append(mask);
    });
    node.replaceWith(fragment);
  });
  return el.querySelectorAll('.wi');
}
