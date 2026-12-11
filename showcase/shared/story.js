const panels = [...document.querySelectorAll('.panel')];
const previous = document.querySelector('[data-prev]');
const next = document.querySelector('[data-next]');
const counter = document.querySelector('.nav-index');
const title = document.querySelector('.nav-title');
const pager = document.querySelector('.story-nav');
let current = Math.max(0, panels.findIndex(panel => `#${panel.id}` === location.hash));
let lastSwitch = -Infinity;

function show(index, force = false) {
  const target = Math.max(0, Math.min(panels.length - 1, index));
  if (!force && target === current) return;
  const old = panels[current];
  const reverse = target < current;
  if (old && old !== panels[target]) {
    old.classList.remove('is-active');
    old.classList.add('is-exiting');
    old.classList.toggle('reverse', reverse);
    setTimeout(() => old.classList.remove('is-exiting', 'reverse'), 500);
  }
  current = target;
  panels.forEach((panel, i) => {
    panel.classList.toggle('is-before', i < current);
    panel.classList.toggle('is-after', i > current);
    panel.classList.toggle('is-active', i === current);
    panel.inert = i !== current;
    panel.setAttribute('aria-hidden', String(i !== current));
  });
  counter.textContent = `${String(current + 1).padStart(2, '0')} / ${String(panels.length).padStart(2, '0')}`;
  title.textContent = panels[current].dataset.title || '';
  previous.disabled = current === 0;
  next.disabled = current === panels.length - 1;
  pager.style.setProperty('--progress', `${(current + 1) / panels.length * 100}%`);
  if (!force) {
    history.replaceState(null, '', `#${panels[current].id}`);
    lastSwitch = performance.now();
  }
}

panels.forEach(panel => panel.setAttribute('tabindex', '-1'));
show(current, true);
const compactQuery = matchMedia('(max-height: 500px)');
function applyViewportMode() {
  const compact = compactQuery.matches;
  document.body.classList.toggle('story-ready', !compact);
  document.body.classList.toggle('story-compact', compact);
  if (compact) {
    panels.forEach(panel => { panel.inert = false; panel.removeAttribute('aria-hidden'); });
  } else {
    show(current, true);
  }
}
applyViewportMode();
compactQuery.addEventListener('change', applyViewportMode);
previous.addEventListener('click', () => show(current - 1));
next.addEventListener('click', () => show(current + 1));
document.addEventListener('keydown', event => {
  if (!document.body.classList.contains('story-ready')) return;
  if (event.target.closest('dialog[open]')) return;
  if (['ArrowDown', 'PageDown', 'ArrowRight'].includes(event.key)) { event.preventDefault(); show(current + 1); }
  if (['ArrowUp', 'PageUp', 'ArrowLeft'].includes(event.key)) { event.preventDefault(); show(current - 1); }
});
document.querySelector('.story').addEventListener('wheel', event => {
  if (!document.body.classList.contains('story-ready')) return;
  event.preventDefault();
  const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
  if (Math.abs(delta) < 16 || performance.now() - lastSwitch < 510) return;
  show(current + (delta > 0 ? 1 : -1));
}, { passive: false });
let touchStart = null;
const story = document.querySelector('.story');
story.addEventListener('touchstart', event => {
  if (event.touches.length === 1) touchStart = { x: event.touches[0].clientX, y: event.touches[0].clientY };
}, { passive: true });
story.addEventListener('touchend', event => {
  if (!document.body.classList.contains('story-ready')) return;
  if (!touchStart || event.changedTouches.length !== 1) return;
  const deltaX = touchStart.x - event.changedTouches[0].clientX;
  const deltaY = touchStart.y - event.changedTouches[0].clientY;
  touchStart = null;
  const delta = Math.abs(deltaX) > Math.abs(deltaY) ? deltaX : deltaY;
  if (Math.abs(delta) > 48 && performance.now() - lastSwitch > 400) show(current + (delta > 0 ? 1 : -1));
}, { passive: true });
story.addEventListener('touchcancel', () => { touchStart = null; }, { passive: true });
window.addEventListener('hashchange', () => {
  if (!document.body.classList.contains('story-ready')) return;
  const index = panels.findIndex(panel => `#${panel.id}` === location.hash);
  if (index >= 0) show(index);
});

const modal = document.querySelector('.image-modal');
if (modal) {
  const image = modal.querySelector('img');
  const caption = modal.querySelector('p');
  document.querySelectorAll('[data-zoom]').forEach(button => button.addEventListener('click', () => {
    const source = button.querySelector('img');
    image.src = button.dataset.zoom || source.src;
    image.alt = source.alt;
    caption.textContent = source.alt;
    modal.showModal();
  }));
  modal.querySelector('.modal-close').addEventListener('click', () => modal.close());
  modal.addEventListener('click', event => { if (event.target === modal) modal.close(); });
}
