// Anel de cursor com estados + botões magnéticos. Só em ponteiro fino (mouse/trackpad); o cursor nativo continua visível.
import gsap from 'gsap';

export function initCursor() {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const ring = document.createElement('div');
  ring.className = 'cursor-ring'; ring.setAttribute('aria-hidden', 'true');
  document.body.append(ring);
  gsap.set(ring, {xPercent: -50, yPercent: -50});
  const moveX = gsap.quickTo(ring, 'x', {duration: .5, ease: 'power3'});
  const moveY = gsap.quickTo(ring, 'y', {duration: .5, ease: 'power3'});
  const bubble = document.querySelector('#cursor'); // o balão "VER" das fotos (motion.js) tem prioridade

  addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse') return;
    if (!ring.classList.contains('on')) { gsap.set(ring, {x: event.clientX, y: event.clientY}); ring.classList.add('on'); }
    moveX(event.clientX); moveY(event.clientY);
    const target = event.target.closest?.('a, button, label, [role="button"]');
    const state = event.target.closest?.('[data-photo]') ? 'photo' : target ? 'link' : 'idle';
    if (ring.dataset.state !== state) ring.dataset.state = state;
    ring.classList.toggle('hidden', Boolean(bubble?.classList.contains('visible')));
  }, {passive: true});
  document.documentElement.addEventListener('pointerleave', () => ring.classList.remove('on'));
  document.documentElement.addEventListener('pointerenter', () => ring.classList.add('on'));

  // Magnetismo: o elemento acompanha o mouse por perto e volta com mola.
  document.querySelectorAll('.menu-toggle, .cover-links a, .text-link, .contact-links a').forEach(el => {
    const toX = gsap.quickTo(el, 'x', {duration: .5, ease: 'power3'});
    const toY = gsap.quickTo(el, 'y', {duration: .5, ease: 'power3'});
    el.addEventListener('pointermove', event => {
      if (event.pointerType !== 'mouse') return;
      const box = el.getBoundingClientRect();
      toX((event.clientX - (box.left + box.width / 2)) * .28);
      toY((event.clientY - (box.top + box.height / 2)) * .4);
    });
    el.addEventListener('pointerleave', () => { toX(0); toY(0); });
  });
}
