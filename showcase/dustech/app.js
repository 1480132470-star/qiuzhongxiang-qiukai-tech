const track = document.querySelector('.preview-track');
const slides = [...document.querySelectorAll('.preview-slide')];
const tabs = [...document.querySelectorAll('[data-slide]')];
const previous = document.querySelector('.preview-arrow.prev');
const next = document.querySelector('.preview-arrow.next');
const count = document.querySelector('.preview-count');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
let current = 0;
let frame = 0;

function setSlide(index, shouldScroll = true) {
  current = Math.max(0, Math.min(slides.length - 1, index));
  tabs.forEach((tab, i) => {
    tab.classList.toggle('is-active', i === current);
    tab.setAttribute('aria-pressed', String(i === current));
  });
  count.textContent = `${String(current + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
  previous.disabled = current === 0;
  next.disabled = current === slides.length - 1;
  if (shouldScroll) {
    const left = slides[current].getBoundingClientRect().left - track.getBoundingClientRect().left + track.scrollLeft;
    track.scrollTo({ left, behavior: reduceMotion.matches ? 'instant' : 'smooth' });
  }
}
tabs.forEach((tab, i) => tab.addEventListener('click', () => setSlide(i)));
previous.addEventListener('click', () => setSlide(current - 1));
next.addEventListener('click', () => setSlide(current + 1));
track.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    setSlide(current + (event.key === 'ArrowRight' ? 1 : -1));
  }
});
track.addEventListener('scroll', () => {
  if (frame) return;
  frame = requestAnimationFrame(() => {
    const edge = track.getBoundingClientRect().left;
    let nearest = 0;
    let distance = Infinity;
    slides.forEach((slide, i) => {
      const d = Math.abs(slide.getBoundingClientRect().left - edge);
      if (d < distance) { nearest = i; distance = d; }
    });
    setSlide(nearest, false);
    frame = 0;
  });
}, { passive: true });

const lightbox = document.querySelector('.lightbox');
const lightboxImage = lightbox.querySelector('img');
document.querySelectorAll('.image-button').forEach(button => button.addEventListener('click', () => {
  const image = button.querySelector('img');
  lightboxImage.src = button.dataset.full;
  lightboxImage.alt = image.alt;
  lightbox.showModal();
}));
lightbox.querySelector('.lightbox-close').addEventListener('click', () => lightbox.close());
lightbox.addEventListener('click', event => { if (event.target === lightbox) lightbox.close(); });
lightbox.addEventListener('close', () => { lightboxImage.src = './website-snapshot.jpg'; });
setSlide(0, false);
