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
  const quickShowcase = document.querySelector('.quick-showcase');
  const quickLive = document.querySelector('.quick-live');
  let active = 0;
  let frame = 0;

  function updateProject(index, shouldScroll = false) {
    active = Math.max(0, Math.min(panels.length - 1, index));
    tabs.forEach((tab, tabIndex) => tab.setAttribute('aria-pressed', String(tabIndex === active)));
    count.textContent = `${active + 1} / ${panels.length}`;
    previous.disabled = active === 0;
    next.disabled = active === panels.length - 1;
    const panel = panels[active];
    const projectName = panel.querySelector('h3').textContent;
    quickShowcase.href = panel.dataset.showcaseUrl;
    quickShowcase.textContent = `打开${projectName}展示页 ↗`;
    quickLive.href = panel.dataset.liveUrl;
    quickLive.textContent = `${panel.dataset.liveLabel} ↗`;
    if (shouldScroll) {
      const left = panel.getBoundingClientRect().left - projectCarousel.getBoundingClientRect().left + projectCarousel.scrollLeft;
      projectCarousel.scrollTo({ left, behavior: 'instant' });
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
  let suppressOpenUntil = 0;
  projectCarousel.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'mouse' || event.target.closest('a, button')) return;
    drag = { x: event.clientX, left: projectCarousel.scrollLeft, moved: false };
  });
  projectCarousel.addEventListener('pointermove', event => {
    if (!drag) return;
    if (!drag.moved && Math.abs(event.clientX - drag.x) > 6) {
      drag.moved = true;
      projectCarousel.setPointerCapture(event.pointerId);
      projectCarousel.classList.add('dragging');
    }
    if (!drag.moved) return;
    projectCarousel.scrollLeft = drag.left - (event.clientX - drag.x);
  });
  const endDrag = () => {
    if (drag?.moved) suppressOpenUntil = performance.now() + 120;
    drag = null;
    projectCarousel.classList.remove('dragging');
  };
  projectCarousel.addEventListener('pointerup', endDrag);
  projectCarousel.addEventListener('pointercancel', endDrag);
  projectCarousel.addEventListener('dragstart', event => event.preventDefault());
  updateProject(0);

  const projectDialog = document.querySelector('#project-dialog');
  const dialogImage = document.querySelector('#dialog-image');
  const dialogVisual = projectDialog.querySelector('.dialog-visual');
  const dialogPlaceholder = document.querySelector('#dialog-placeholder');
  const dialogList = document.querySelector('#dialog-list');
  const dialogShowcase = document.querySelector('#dialog-showcase');
  const dialogLive = document.querySelector('#dialog-live');
  const showcaseData = {
    campus: {
      eyebrow: '校园场景 · 小程序', title: '校园圈',
      description: '一个把校园动态、闲置交换和活动信息放到一起的小程序作品。',
      points: ['校园墙：按话题浏览与发布内容', '二手市场：查看校园闲置物品', '活动入口：了解活动并体验报名流程'],
      image: 'assets/campus-preview.jpg', alt: '校园圈小程序首页预览',
      showcase: 'showcase/campus-overview/index.html', live: 'showcase/campus/index.html',
      liveText: '进入可操作前端 ↗', note: '演示版使用示例数据，便于直接体验页面交互。'
    },
    dustech: {
      eyebrow: '企业场景 · 已上线官网', title: 'Dustech',
      description: '面向工业环保设备的企业官网，让访客查看产品、应用场景与联系渠道。',
      points: ['按类别浏览工业除尘设备与集尘系统', '查看行业解决方案和案例', '通过联系入口继续咨询'],
      image: 'assets/dustech-hero.jpg', alt: 'Dustech 工业环保官网视觉预览',
      showcase: 'showcase/dustech/index.html', live: 'https://dustech.cn/',
      liveText: '进入线上前端 ↗', note: '线上网站的内容与可用功能以目标网站当前页面为准。'
    },
    portal: {
      eyebrow: '相关链接 · 管理入口', title: '项目管理平台',
      description: '这是需要登录的管理平台入口。目前没有可直接展示的公开前端地址，因此这里只提供用途说明与原链接。',
      points: ['本站保留原平台链接', '这里不展示登录页或后台界面', '有访问权限的用户可以在原平台继续操作'],
      image: null, showcase: null, live: 'https://q18024253685.webportal.top/portal.jsp',
      liveText: '在新窗口打开原链接 ↗', note: '如有对应的公开前端网址，可以再补入独立展示页。'
    }
  };

  function openProject(key) {
    const data = showcaseData[key];
    if (!data || performance.now() < suppressOpenUntil) return;
    document.querySelector('#dialog-eyebrow').textContent = data.eyebrow;
    document.querySelector('#dialog-title').textContent = data.title;
    document.querySelector('#dialog-description').textContent = data.description;
    document.querySelector('#dialog-note').textContent = data.note;
    dialogImage.hidden = !data.image;
    dialogPlaceholder.hidden = !!data.image;
    if (data.image) {
      dialogImage.src = data.image;
      dialogImage.alt = data.alt;
    }
    dialogVisual.classList.toggle('is-campus', key === 'campus');
    dialogVisual.classList.toggle('is-portal', key === 'portal');
    dialogList.replaceChildren(...data.points.map(point => {
      const item = document.createElement('li');
      item.textContent = point;
      return item;
    }));
    dialogShowcase.hidden = !data.showcase;
    if (data.showcase) dialogShowcase.href = data.showcase;
    dialogLive.href = data.live;
    dialogLive.textContent = data.liveText;
    projectDialog.showModal();
  }

  panels.forEach(panel => {
    panel.addEventListener('click', () => openProject(panel.dataset.projectOpen));
    panel.addEventListener('keydown', event => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      openProject(panel.dataset.projectOpen);
    });
  });
  document.querySelector('.related-trigger').addEventListener('click', () => openProject('portal'));
  projectDialog.querySelector('.dialog-close').addEventListener('click', () => projectDialog.close());
  projectDialog.addEventListener('click', event => { if (event.target === projectDialog) projectDialog.close(); });
}
