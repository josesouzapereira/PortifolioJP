// Transição "FLIP" do lightbox: um clone da miniatura voa até a posição da foto ampliada (e volta ao fechar).
const EASE = 'cubic-bezier(.22,1,.36,1)';
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const supported = el => !reduced() && typeof el?.animate === 'function';

// Retângulo realmente ocupado por uma imagem 3:2 com object-fit: contain dentro da sua caixa.
function pictureRect(img, ratio = 1.5) {
  const box = img.getBoundingClientRect();
  let w = box.width, h = box.height;
  if (w / h > ratio) w = h * ratio; else h = w / ratio;
  return {x: box.left + (box.width - w) / 2, y: box.top + (box.height - h) / 2, w, h};
}
const visible = rect => rect.w > 0 && rect.y + rect.h > 0 && rect.y < innerHeight && rect.x + rect.w > 0 && rect.x < innerWidth;

function ghost(dialog, src, from) {
  const origin = dialog.getBoundingClientRect();
  const el = document.createElement('img');
  el.className = 'flip-ghost'; el.alt = ''; el.src = src;
  Object.assign(el.style, {left: `${from.x - origin.left}px`, top: `${from.y - origin.top}px`, width: `${from.w}px`, height: `${from.h}px`});
  dialog.append(el);
  return el;
}
function fly(el, from, to, duration) {
  const dx = (to.x + to.w / 2) - (from.x + from.w / 2), dy = (to.y + to.h / 2) - (from.y + from.h / 2), s = to.w / from.w;
  return el.animate(
    [{transform: 'translate(0,0) scale(1)'}, {transform: `translate(${dx}px,${dy}px) scale(${s})`}],
    {duration, easing: EASE, fill: 'forwards'}
  ).finished;
}

// Abre: miniatura -> foto ampliada. Retorna uma Promise (ou null se não houver animação).
export function flipIn(dialog, sourceImg, targetImg) {
  if (!supported(targetImg) || !sourceImg?.currentSrc) return null;
  const from = pictureRect(sourceImg), to = pictureRect(targetImg);
  if (!visible(from) || !to.w) return null;
  const el = ghost(dialog, sourceImg.currentSrc, from);
  targetImg.style.opacity = '0'; targetImg.style.animation = 'none';
  return fly(el, from, to, 640).then(async () => {
    await targetImg.decode().catch(() => {});
    targetImg.style.opacity = ''; targetImg.style.animation = '';
    el.remove();
  }).catch(() => { targetImg.style.opacity = ''; targetImg.style.animation = ''; el.remove(); });
}

// Fecha: foto ampliada -> miniatura (se ela estiver visível). Retorna {finished, cleanup} ou null.
export function flipOut(dialog, targetImg, sourceImg) {
  if (!supported(targetImg) || !sourceImg?.isConnected || !targetImg.currentSrc) return null;
  const from = pictureRect(targetImg), to = pictureRect(sourceImg);
  if (!from.w || !visible(to)) return null;
  const el = ghost(dialog, targetImg.currentSrc, from);
  targetImg.style.opacity = '0';
  return {finished: fly(el, from, to, 460).catch(() => {}), cleanup: () => { el.remove(); targetImg.style.opacity = ''; }};
}
