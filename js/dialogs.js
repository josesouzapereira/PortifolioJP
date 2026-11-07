const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
let savedY = 0;
const openDialogs = new Set();
const triggers = new WeakMap();
const closing = new WeakMap();
export function openDialog(dialog, focusTarget) {
  if (dialog.open || closing.has(dialog)) return;
  triggers.set(dialog, document.activeElement);
  if (!openDialogs.size) {
    savedY = window.scrollY;
    document.body.style.top = `-${savedY}px`;
    document.body.classList.add('locked');
  }
  openDialogs.add(dialog);
  dialog.showModal();
  focusTarget?.focus({preventScroll:true});
}
export function closeDialog(dialog, restoreFocus=true) {
  if (closing.has(dialog)) return closing.get(dialog);
  if (!dialog.open) return Promise.resolve();
  const promise = new Promise(resolve => {
    const finish = () => {
      dialog.classList.remove('closing');
      dialog.close();
      openDialogs.delete(dialog);
      if (!openDialogs.size) {
        document.body.classList.remove('locked');
        document.body.style.top = '';
        const behavior = document.documentElement.style.scrollBehavior;
        document.documentElement.style.scrollBehavior = 'auto';
        window.scrollTo(0,savedY);
        document.documentElement.style.scrollBehavior = behavior;
      }
      const trigger=triggers.get(dialog);
      if (restoreFocus && trigger?.isConnected) trigger.focus({preventScroll:true});
      closing.delete(dialog);
      resolve();
    };
    if (reducedMotion()) queueMicrotask(finish);
    else { dialog.classList.add('closing'); setTimeout(finish,dialog.id==='menu'?520:270); }
  });
  closing.set(dialog,promise);
  return promise;
}
export function bindDialog(dialog, onClose) {
  dialog.addEventListener('cancel',event=>{event.preventDefault();onClose();});
  // Explicit cycling also covers implementations with inconsistent native Tab wrapping.
  dialog.addEventListener('keydown',event=>{
    if(event.key!=='Tab') return;
    const elements=[...dialog.querySelectorAll('a[href],button:not(:disabled),[tabindex="0"]')].filter(e=>!e.hidden);
    const first=elements[0],last=elements.at(-1);
    if(event.shiftKey && document.activeElement===first){event.preventDefault();last?.focus();}
    else if(!event.shiftKey && document.activeElement===last){event.preventDefault();first?.focus();}
  });
}
