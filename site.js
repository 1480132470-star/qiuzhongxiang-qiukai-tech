const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav');
const progress = document.querySelector('.progress');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function closeMenu() {
  nav.classList.remove('open');
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', '打开导航');
  menuButton.textContent = '☰';
  document.body.classList.remove('menu-open');
}

menuButton.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? '关闭导航' : '打开导航');
  menuButton.textContent = open ? '×' : '☰';
  document.body.classList.toggle('menu-open', open);
});
nav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(); });

let scrollFrame = 0;
function renderScroll() {
  const max = document.documentElement.scrollHeight - innerHeight;
  progress.style.width = `${max > 0 ? scrollY / max * 100 : 0}%`;
  scrollFrame = 0;
}
addEventListener('scroll', () => {
  if (!scrollFrame) scrollFrame = requestAnimationFrame(renderScroll);
}, { passive: true });
addEventListener('resize', renderScroll, { passive: true });
renderScroll();

const revealElements = [...document.querySelectorAll('[data-reveal]')];
revealElements.forEach((element, index) => {
  element.style.setProperty('--delay', `${Math.min(index % 3, 2) * 90}ms`);
});
if ('IntersectionObserver' in window && !reduceMotion.matches) {
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('shown');
      revealObserver.unobserve(entry.target);
    });
  }, { rootMargin: '0px 0px -7% 0px', threshold: 0.08 });
  revealElements.forEach(element => revealObserver.observe(element));
  document.documentElement.classList.add('motion-ready');
} else {
  revealElements.forEach(element => element.classList.add('shown'));
}

const sectionLinks = [...nav.querySelectorAll('a[href^="#"]')];
if ('IntersectionObserver' in window) {
  const sections = sectionLinks.map(link => document.querySelector(link.getAttribute('href'))).filter(Boolean);
  const sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      sectionLinks.forEach(link => link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`));
    });
  }, { rootMargin: '-32% 0px -56% 0px' });
  sections.forEach(section => sectionObserver.observe(section));
}

const projectCarousel = document.querySelector('.project-carousel');
if (projectCarousel) {
  const panels = [...projectCarousel.querySelectorAll('.project-panel')];
  const tabs = [...document.querySelectorAll('[data-project-tab]')];
  const count = document.querySelector('.project-count');
  let active = 0;
  let frame = 0;
  let suppressClick = false;

  function updateProject(index, shouldScroll = false, animate = true) {
    const previous = active;
    active = Math.max(0, Math.min(panels.length - 1, index));
    tabs.forEach((tab, tabIndex) => tab.setAttribute('aria-pressed', String(tabIndex === active)));
    count.textContent = `${active + 1} / ${panels.length}`;
    if (shouldScroll) {
      projectCarousel.scrollTo({ left: panels[active].offsetLeft, behavior: 'auto' });
    }
    if (previous !== active && animate && !reduceMotion.matches) {
      const panel = panels[active];
      panel.classList.remove('project-arrive');
      void panel.offsetWidth;
      panel.classList.add('project-arrive');
    }
  }

  function renderCarousel() {
    const width = Math.max(projectCarousel.clientWidth, 1);
    const center = projectCarousel.scrollLeft + width / 2;
    let nearest = 0;
    let distance = Infinity;
    panels.forEach((panel, index) => {
      const offset = (panel.offsetLeft + panel.offsetWidth / 2 - center) / width;
      const amount = Math.min(1, Math.abs(offset));
      panel.style.setProperty('--card-turn', `${Math.max(-15, Math.min(15, -offset * 13))}deg`);
      panel.style.setProperty('--card-scale', String(1 - amount * .055));
      if (amount < distance) { distance = amount; nearest = index; }
    });
    updateProject(nearest, false, false);
    frame = 0;
  }
  function queueRender() { if (!frame) frame = requestAnimationFrame(renderCarousel); }

  tabs.forEach((tab, index) => tab.addEventListener('click', () => updateProject(index, true)));
  projectCarousel.addEventListener('click', event => {
    if (suppressClick) {
      event.preventDefault();
      event.stopImmediatePropagation();
      suppressClick = false;
      return;
    }
    const panel = event.target.closest('.project-panel');
    if (panel && !event.target.closest('a, button') && panel.dataset.showcaseUrl) {
      location.assign(panel.dataset.showcaseUrl);
    }
  }, true);
  projectCarousel.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    updateProject(active + (event.key === 'ArrowRight' ? 1 : -1), true);
  });
  projectCarousel.addEventListener('scroll', queueRender, { passive: true });
  addEventListener('resize', queueRender, { passive: true });

  let drag = null;
  projectCarousel.addEventListener('pointerdown', event => {
    if (!event.isPrimary || (event.pointerType === 'mouse' && event.button !== 0)) return;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, left: projectCarousel.scrollLeft, index: active, locked: false };
  });
  projectCarousel.addEventListener('pointermove', event => {
    if (!drag || event.pointerId !== drag.id) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (!drag.locked && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy) * 1.1) {
      drag.locked = true;
      projectCarousel.setPointerCapture(event.pointerId);
      projectCarousel.classList.add('dragging');
    }
    if (!drag.locked) return;
    projectCarousel.scrollLeft = drag.left - dx;
    if (event.cancelable) event.preventDefault();
  });
  function endDrag(event) {
    if (!drag || event.pointerId !== drag.id) return;
    const completed = event.type === 'pointerup' && drag.locked;
    const distance = event.clientX - drag.x;
    const startIndex = drag.index;
    drag = null;
    projectCarousel.classList.remove('dragging');
    if (completed) {
      suppressClick = true;
      setTimeout(() => { suppressClick = false; }, 80);
      const threshold = 30;
      const step = Math.abs(distance) >= threshold ? (distance < 0 ? 1 : -1) : 0;
      updateProject(startIndex + step, true);
      queueRender();
    }
  }
  projectCarousel.addEventListener('pointerup', endDrag);
  projectCarousel.addEventListener('pointercancel', endDrag);
  projectCarousel.addEventListener('dragstart', event => event.preventDefault());
  panels.forEach(panel => panel.addEventListener('animationend', () => panel.classList.remove('project-arrive')));
  renderCarousel();
}
