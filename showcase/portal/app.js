const modules = {
  website: {
    icon: '网',
    title: '企业网站',
    summary: '把公司介绍、产品与联系信息放进统一的网站入口，方便客户了解业务。',
    uses: ['集中展示品牌与服务信息', '组织产品、方案和案例内容', '提供客户进一步咨询的入口']
  },
  miniapp: {
    icon: '微',
    title: '轻应用小程序',
    summary: '面向手机端设计轻量的业务入口，让常见信息和服务更容易被找到。',
    uses: ['呈现适合手机查看的服务页面', '围绕场景组织常用功能入口', '连接线上展示与线下业务']
  },
  ai: {
    icon: 'AI',
    title: 'AI 创作',
    summary: '辅助梳理内容制作任务，让宣传和日常更新有更清晰的起点。',
    uses: ['整理内容主题与表达方向', '形成可继续修改的文案初稿', '辅助页面与素材内容准备']
  },
  geo: {
    icon: 'G',
    title: 'GEO 工具',
    summary: '帮助整理品牌信息和内容结构，让企业表达更完整、更容易理解。',
    uses: ['汇总品牌和产品的基础资料', '梳理面向客户的常见问题', '持续维护内容呈现方向']
  },
  message: {
    icon: '信',
    title: '短信平台',
    summary: '这是业务消息的管理入口，可了解通知类信息如何集中处理。',
    uses: ['规划不同类型的通知内容', '整理消息发送与管理流程', '按实际开通情况使用相关服务']
  },
  domain: {
    icon: '域',
    title: '域名管理',
    summary: '统一查看网站访问地址相关的设置入口，便于维护对外展示路径。',
    uses: ['整理网站的访问地址', '查看与域名有关的管理入口', '配合网站发布与日常维护']
  }
};

const moduleButtons = [...document.querySelectorAll('[data-module]')];
const filterButtons = [...document.querySelectorAll('[data-filter]')];
const detailIcon = document.querySelector('#detail-icon');
const detailTitle = document.querySelector('#detail-title');
const detailSummary = document.querySelector('#detail-summary');
const detailUses = document.querySelector('#detail-uses');

function selectModule(button) {
  const item = modules[button.dataset.module];
  if (!item) return;
  moduleButtons.forEach(current => {
    const selected = current === button;
    current.classList.toggle('is-selected', selected);
    current.setAttribute('aria-pressed', String(selected));
  });
  detailIcon.textContent = item.icon;
  detailTitle.textContent = item.title;
  detailSummary.textContent = item.summary;
  detailUses.replaceChildren(...item.uses.map(use => {
    const listItem = document.createElement('li');
    listItem.textContent = use;
    return listItem;
  }));
}

function selectFilter(button) {
  const category = button.dataset.filter;
  filterButtons.forEach(current => {
    const selected = current === button;
    current.classList.toggle('is-active', selected);
    current.setAttribute('aria-pressed', String(selected));
  });
  moduleButtons.forEach(current => {
    current.hidden = category !== 'all' && current.dataset.category !== category;
  });
  const selectedVisible = moduleButtons.find(current => current.classList.contains('is-selected') && !current.hidden);
  if (!selectedVisible) {
    const firstVisible = moduleButtons.find(current => !current.hidden);
    if (firstVisible) selectModule(firstVisible);
  }
}

moduleButtons.forEach(button => button.addEventListener('click', () => selectModule(button)));
filterButtons.forEach(button => button.addEventListener('click', () => selectFilter(button)));

document.querySelector('.module-grid').addEventListener('keydown', event => {
  if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
  const visible = moduleButtons.filter(button => !button.hidden);
  const current = visible.indexOf(document.activeElement);
  if (current < 0) return;
  event.preventDefault();
  const next = (current + (event.key === 'ArrowRight' ? 1 : -1) + visible.length) % visible.length;
  visible[next].focus();
  selectModule(visible[next]);
});
