const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav');
const progress = document.querySelector('.progress');
const hero = document.querySelector('.hero');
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
  if (!reduceMotion.matches && scrollY < innerHeight * 1.5) {
    hero.style.setProperty('--hero-y', `${Math.min(scrollY, innerHeight)}px`);
    hero.style.setProperty('--scroll-turn', `${Math.min(scrollY, innerHeight) * .16}deg`);
  }
  scrollFrame = 0;
}
addEventListener('scroll', () => {
  if (!scrollFrame) scrollFrame = requestAnimationFrame(renderScroll);
}, { passive: true });
addEventListener('resize', renderScroll, { passive: true });
renderScroll();

if (matchMedia('(hover:hover) and (pointer:fine)').matches && !reduceMotion.matches) {
  hero.addEventListener('pointermove', event => {
    const bounds = hero.getBoundingClientRect();
    hero.style.setProperty('--pointer-x', `${event.clientX - bounds.left}px`);
    hero.style.setProperty('--pointer-y', `${event.clientY - bounds.top}px`);
  }, { passive: true });
  const portrait = document.querySelector('.portrait-wrap');
  const portraitFrame = portrait.querySelector('.portrait-frame');
  portrait.addEventListener('pointermove', event => {
    const bounds = portrait.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - .5;
    const y = (event.clientY - bounds.top) / bounds.height - .5;
    portraitFrame.style.setProperty('--tilt-x', `${-y * 12}deg`);
    portraitFrame.style.setProperty('--tilt-y', `${x * 12}deg`);
  }, { passive: true });
  portrait.addEventListener('pointerleave', () => {
    portraitFrame.style.setProperty('--tilt-x', '0deg');
    portraitFrame.style.setProperty('--tilt-y', '0deg');
  });
}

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
