const track = document.querySelector('.scene-track');
const cards = [...track.querySelectorAll('.scene-card')];
const tabs = [...document.querySelectorAll('[data-scene]')];
const counter = document.querySelector('.scene-count');
const previous = document.querySelector('.scene-prev');
const next = document.querySelector('.scene-next');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
let active = 0;
let scrollFrame = 0;

function setActive(index, scroll = false) {
  active = Math.max(0, Math.min(cards.length - 1, index));
  tabs.forEach((tab, i) => tab.setAttribute('aria-pressed', String(i === active)));
  counter.textContent = `${String(active + 1).padStart(2, '0')} / ${String(cards.length).padStart(2, '0')}`;
  previous.disabled = active === 0;
  next.disabled = active === cards.length - 1;
  if (!scroll) return;
  const left = cards[active].getBoundingClientRect().left - track.getBoundingClientRect().left + track.scrollLeft;
  track.scrollTo({ left, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
}

tabs.forEach((tab, index) => tab.addEventListener('click', () => setActive(index, true)));
previous.addEventListener('click', () => setActive(active - 1, true));
next.addEventListener('click', () => setActive(active + 1, true));
track.addEventListener('keydown', event => {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  setActive(active + (event.key === 'ArrowRight' ? 1 : -1), true);
});
track.addEventListener('scroll', () => {
  if (scrollFrame) return;
  scrollFrame = requestAnimationFrame(() => {
    const edge = track.getBoundingClientRect().left;
    let closest = 0;
    let distance = Infinity;
    cards.forEach((card, index) => {
      const delta = Math.abs(card.getBoundingClientRect().left - edge);
      if (delta < distance) { distance = delta; closest = index; }
    });
    setActive(closest);
    scrollFrame = 0;
  });
}, { passive: true });

let drag = null;
track.addEventListener('pointerdown', event => {
  if (event.pointerType !== 'mouse' || event.target.closest('a, button')) return;
  drag = { x: event.clientX, left: track.scrollLeft };
  track.setPointerCapture(event.pointerId);
  track.classList.add('dragging');
});
track.addEventListener('pointermove', event => {
  if (!drag) return;
  track.scrollLeft = drag.left - (event.clientX - drag.x);
});
const endDrag = () => { drag = null; track.classList.remove('dragging'); };
track.addEventListener('pointerup', endDrag);
track.addEventListener('pointercancel', endDrag);
setActive(0);

const dialog = document.querySelector('#image-dialog');
const dialogImage = document.querySelector('#dialog-image');
const dialogCaption = document.querySelector('#dialog-caption');
document.querySelectorAll('[data-preview]').forEach(button => button.addEventListener('click', () => {
  const source = button.querySelector('img');
  dialogImage.src = source.src;
  dialogImage.alt = source.alt;
  dialogCaption.textContent = source.alt;
  dialog.showModal();
}));
document.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
