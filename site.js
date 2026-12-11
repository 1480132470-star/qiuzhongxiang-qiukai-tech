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
  const previous = document.querySelector('.project-prev');
  const next = document.querySelector('.project-next');
  let active = 0;
  let frame = 0;

  function updateProject(index, shouldScroll = false) {
    active = Math.max(0, Math.min(panels.length - 1, index));
    tabs.forEach((tab, tabIndex) => tab.setAttribute('aria-pressed', String(tabIndex === active)));
    count.textContent = `${active + 1} / ${panels.length}`;
    previous.disabled = active === 0;
    next.disabled = active === panels.length - 1;
    if (shouldScroll) {
      const panel = panels[active];
      const left = panel.getBoundingClientRect().left - projectCarousel.getBoundingClientRect().left + projectCarousel.scrollLeft;
      projectCarousel.scrollTo({ left, behavior: reduceMotion.matches ? 'instant' : 'smooth' });
    }
  }

  tabs.forEach((tab, index) => tab.addEventListener('click', () => updateProject(index, true)));
  previous.addEventListener('click', () => updateProject(active - 1, true));
  next.addEventListener('click', () => updateProject(active + 1, true));
  projectCarousel.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    updateProject(active + (event.key === 'ArrowRight' ? 1 : -1), true);
  });
  projectCarousel.addEventListener('scroll', () => {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      const edge = projectCarousel.getBoundingClientRect().left;
      let nearest = 0;
      let distance = Infinity;
      panels.forEach((panel, index) => {
        const current = Math.abs(panel.getBoundingClientRect().left - edge);
        if (current < distance) { distance = current; nearest = index; }
      });
      updateProject(nearest);
      frame = 0;
    });
  }, { passive: true });

  let drag = null;
  projectCarousel.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'mouse' || event.target.closest('a, button')) return;
    drag = { x: event.clientX, left: projectCarousel.scrollLeft };
    projectCarousel.setPointerCapture(event.pointerId);
    projectCarousel.classList.add('dragging');
  });
  projectCarousel.addEventListener('pointermove', event => {
    if (!drag) return;
    projectCarousel.scrollLeft = drag.left - (event.clientX - drag.x);
  });
  const endDrag = () => { drag = null; projectCarousel.classList.remove('dragging'); };
  projectCarousel.addEventListener('pointerup', endDrag);
  projectCarousel.addEventListener('pointercancel', endDrag);
  updateProject(0);
}
