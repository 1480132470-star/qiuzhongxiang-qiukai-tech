const ASSET = './assets/design-reference/';
const GOOSE = './assets/goose/';
const QUICK_ASSET = './assets/ui/quick/';
const ICON_ASSET = './assets/ui/icons/';
const TAB_ASSET = './assets/ui/tabbar/';
const img = (name) => `${ASSET}avatar-${name}.png`;
const icon = (name) => `${ICON_ASSET}${name}.png`;
const banner = (name) => `${ASSET}banners/${name}.webp`;
const wallAsset = (name) => `${ASSET}wall/${name}.webp`;
const productAsset = (name) => `${ASSET}products/${name}.webp`;
const homeAsset = (name) => `${ASSET}home-jpg/${name}.jpg`;
const homeHero = (name) => `${ASSET}home/${name}.webp`;
const wallPageAsset = (name) => `${ASSET}wall-page/${name}.webp`;
const refSlice = (name) => `./assets/reference-slices/${name}.png`;
const fallbackProductAssets = ['pad', 'books', 'headset', 'lamp', 'bag', 'camera', 'storage', 'bike-holder'];

function fallbackProductImage(id) {
  const numericId = Number(id) || 0;
  return productAsset(fallbackProductAssets[Math.abs(numericId) % fallbackProductAssets.length]);
}

const TIME_THEMES = {
  morning: {
    label: '晨光模式',
    greeting: '早安，鹅同学陪你逛校园',
    hero: `${GOOSE}hero-morning.jpg`,
    colors: ['#EAF8EF', '#F7FBF4', '#FFFFFF', '#6EAA87', '#397657', '#E1F3E6', '#1E3427', '#66796D', '#CDE3D3', '#C77A36'],
    font: '"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif',
    displayFont: '"PingFang SC", "Hiragino Sans GB", sans-serif',
    shadow: '0 10px 26px rgba(57, 118, 84, .12)'
  },
  noon: {
    label: '暖昼模式',
    greeting: '午安，把校园好物与故事带走',
    hero: `${GOOSE}hero-noon.jpg`,
    colors: ['#FFF8E8', '#FFFDF6', '#FFFFFF', '#D79B45', '#A96522', '#FFF0D5', '#402F20', '#806D5B', '#EFDEBD', '#C95F45'],
    font: '"Kaiti SC", "STKaiti", "PingFang SC", serif',
    displayFont: '"Kaiti SC", "STKaiti", "PingFang SC", serif',
    shadow: '0 10px 26px rgba(157, 102, 36, .13)'
  },
  night: {
    label: '晚风模式',
    greeting: '晚安，鹅同学为你点亮校园',
    hero: `${GOOSE}hero-night.jpg`,
    colors: ['#161A3B', '#242657', '#2C2F60', '#A198E8', '#8977DC', '#3A3E70', '#F7F5FF', '#C9C5E4', '#4E5280', '#FFC46B'],
    font: '"Songti SC", "STSong", "PingFang SC", serif',
    displayFont: '"Songti SC", "STSong", "PingFang SC", serif',
    shadow: '0 13px 30px rgba(8, 10, 32, .28)'
  }
};

const THEME_PREFERENCE_KEY = 'campusPreviewThemePreference';
const THEME_PREFERENCES = ['auto', 'morning', 'noon', 'night'];
const THEME_PREFERENCE_COPY = {
  auto: { label: '自动', description: '跟随当前时间' },
  morning: { label: '晨光', description: '06:00 – 09:59' },
  noon: { label: '暖昼', description: '10:00 – 18:59' },
  night: { label: '晚风', description: '19:00 – 05:59' }
};

function getThemePreference() {
  try {
    const value = localStorage.getItem(THEME_PREFERENCE_KEY) || 'auto';
    return THEME_PREFERENCES.includes(value) ? value : 'auto';
  } catch (_) {
    return 'auto';
  }
}

function setThemePreference(preference) {
  const value = THEME_PREFERENCES.includes(preference) ? preference : 'auto';
  try { localStorage.setItem(THEME_PREFERENCE_KEY, value); } catch (_) {}
  return value;
}

function getTimeTheme(date) {
  const forced = new URLSearchParams(window.location.search).get('theme');
  const normalizedForced = forced === 'dusk' ? 'noon' : forced;
  const preference = normalizedForced && TIME_THEMES[normalizedForced] ? normalizedForced : getThemePreference();
  const forcedHours = { morning: 8, noon: 13, night: 21 };
  const now = date || new Date();
  if (!date && forcedHours[normalizedForced] !== undefined) now.setHours(forcedHours[normalizedForced], 30, 0, 0);
  const minute = now.getHours() * 60 + now.getMinutes();
  const phase = preference !== 'auto'
    ? preference
    : minute >= 360 && minute < 600 ? 'morning' : minute >= 600 && minute < 1140 ? 'noon' : 'night';
  const theme = TIME_THEMES[phase];
  return {
    phase,
    label: theme.label,
    greeting: theme.greeting,
    clock: `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`,
    hero: theme.hero,
    colors: theme.colors,
    font: theme.font,
    displayFont: theme.displayFont,
    shadow: theme.shadow,
    preference,
    preferenceCopy: THEME_PREFERENCE_COPY[preference]
  };
}

let activeTheme = getTimeTheme();

function applyTimeTheme() {
  activeTheme = getTimeTheme();
  const screen = document.querySelector('.phone-screen');
  if (!screen) return;
  const [bg, bg2, surface, primary, primaryStrong, soft, text, muted, line, accent] = activeTheme.colors;
  screen.classList.remove('theme-morning', 'theme-noon', 'theme-night');
  screen.classList.add(`theme-${activeTheme.phase}`);
  Object.entries({ '--theme-bg': bg, '--theme-bg-2': bg2, '--theme-bg-mid': bg2, '--theme-bg-lower': surface, '--theme-surface': surface, '--theme-surface-soft': bg2, '--theme-primary': primary, '--theme-primary-strong': primaryStrong, '--theme-soft': soft, '--theme-text': text, '--theme-muted': muted, '--theme-line': line, '--theme-accent': accent, '--theme-shadow': activeTheme.shadow, '--theme-font': activeTheme.font, '--theme-display-font': activeTheme.displayFont, '--theme-icon-filter': activeTheme.phase === 'night' ? 'brightness(0) invert(.9)' : 'none', '--blue': primaryStrong, '--sky': primary, '--text': text, '--muted': muted, '--weak': muted, '--line': line, '--bg': bg, '--card': surface }).forEach(([key, value]) => screen.style.setProperty(key, value));
  const statusClock = document.querySelector('.wx-status > span:first-child');
  if (statusClock) statusClock.textContent = activeTheme.clock;
  homeBanners[0].img = activeTheme.hero;
  homeBanners[0].alt = activeTheme.greeting;
  document.querySelectorAll('.time-theme-node strong').forEach((node) => { node.textContent = activeTheme.label; });
  document.querySelectorAll('.time-theme-node em').forEach((node) => { node.textContent = activeTheme.clock; });
  document.querySelectorAll('[data-theme-picker]').forEach((node) => {
    node.setAttribute('aria-label', `切换主题，当前${activeTheme.label}，${activeTheme.preference === 'auto' ? '自动跟随时间' : '手动选择'}`);
    node.setAttribute('aria-pressed', activeTheme.preference === 'auto' ? 'false' : 'true');
  });
  document.querySelectorAll('.home-theme-row > p').forEach((node) => { node.textContent = activeTheme.greeting; });
  const themedBanner = document.querySelector('.goose-banner-slide > img');
  if (themedBanner) themedBanner.src = activeTheme.hero;
  const companionImage = document.querySelector('.goose-companion > img');
  const companionGreeting = document.querySelector('.goose-companion strong');
  if (companionImage) {
    companionImage.src = activeTheme.hero;
    companionImage.alt = activeTheme.greeting;
  }
  if (companionGreeting) companionGreeting.textContent = activeTheme.greeting;
}

function applyImageFallback(imageElement) {
  if (!imageElement || imageElement.dataset.fallbackApplied === 'true') return;
  imageElement.dataset.fallbackApplied = 'true';
  imageElement.src = `${GOOSE}goose-empty.png`;
  imageElement.alt = imageElement.alt || '图片暂不可用';
  imageElement.classList.add('image-fallback');
}

document.addEventListener('error', (event) => {
  const imageElement = event.target;
  if (imageElement?.tagName !== 'IMG') return;
  const source = imageElement.currentSrc || imageElement.src || '';
  if (source.includes('/assets/design-reference/') && /\.webp(?:[?#]|$)/i.test(source) && imageElement.dataset.webpFallbackApplied !== 'true') {
    imageElement.dataset.webpFallbackApplied = 'true';
    imageElement.src = source.replace(/\.webp(?=[?#]|$)/i, '.png');
    event.stopPropagation();
    return;
  }
  applyImageFallback(imageElement);
}, true);

document.addEventListener('load', (event) => {
  const imageElement = event.target;
  if (imageElement?.tagName !== 'IMG') return;
  const source = imageElement.currentSrc || imageElement.src || '';
  if (imageElement.naturalWidth <= 1 && /^https?:\/\//.test(source)) applyImageFallback(imageElement);
}, true);

function timeThemeNode() {
  return `<button type="button" class="time-theme-node" data-theme-picker aria-label="切换主题，当前${h(activeTheme.label)}" aria-pressed="${activeTheme.preference === 'auto' ? 'false' : 'true'}"><img src="${GOOSE}goose-badge.png" alt="鹅同学" /><span><strong>${h(activeTheme.label)}</strong><em>${h(activeTheme.clock)}</em></span><img class="time-theme-chevron" src="${ICON_ASSET}caret-right.png" alt="" /></button>`;
}

const homeBanners = [
  { img: `${GOOSE}hero-morning.jpg`, alt: '鹅同学陪你逛校园', nav: 'wall', channel: '' },
  { img: banner('home'), alt: '毕业季 · 时光不散 我们不散', nav: 'wall', channel: '' },
  { img: banner('market'), alt: '闲置换新 · 让生活更有价值', nav: 'market', channel: '' },
  { img: banner('activity'), alt: '校园活动 · 发现精彩遇见同好', nav: 'activities', channel: '' },
  { img: banner('lost'), alt: '失物招领 · 让善意传递', nav: 'wall', channel: 'lost_found' }
];

const wallTypes = {
  all: '全部',
  recommend: '推荐',
  latest: '最新',
  help: '求助',
  carpool: '拼车',
  confession: '表白',
  food: '美食',
  study: '学习',
  lost_found: '失物招领',
  activity: '活动'
};

const categories = ['全部', '数码', '书籍', '日用', '美妆', '代步'];
const conditions = ['全部', '全新', '9成新', '8.5成新', '8成新', '7成新及以下'];
const tradeMethods = ['全部', '自提', '邮寄', '自提 + 邮寄'];

const db = {
  user: { id: null, name: '', avatar: '', school: '', grade: '', preferences: [], loggedIn: false, isAdmin: false },
  wallPosts: [],
  products: [],
  activities: [],
  merchantApplications: [],
  comments: [],
  messages: [],
  drafts: [],
  follows: [],
  mentions: [],
  notices: [],
  orders: [],
  history: [],
  reviewQueue: [],
  submissions: [],
  dashboardStats: {}
};

const state = {
  route: 'home',
  previous: 'home',
  stack: ['home'],
  params: {},
  tab: 'home',
  wallChannel: 'recommend',
  wallKeyword: '',
  marketCategory: '全部',
  marketSort: '最新',
  priceSort: 'asc',
  marketKeyword: '',
  showFilter: false,
  filterCondition: '全部',
  filterTrade: '全部',
  filterMinPrice: '',
  filterMaxPrice: '',
  expandedDesc: false,
  searchKeyword: '',
  searchType: 'all',
  reviewStatus: 'PENDING',
  replyTarget: null,
  wallShown: 50,
  homeShown: 50,
  marketShown: 50,
  feedLoading: false,
  wallExhausted: false,
  homeExhausted: false,
  marketExhausted: false,
  myPostsSort: 'latest',
  commentTab: 'mine',
  favTab: 'post',
  orderTab: 'all',
  myProductTab: 'ON_SALE',
  activityFilter: '全部',
  activityId: null,
  bannerIndex: 0,
  txTab: 'all',
  shopCategory: '全部',
  msgTab: 'all',
  reviewType: 'post',
  noticeTab: '全部',
  draftTab: '全部',
  draftData: null,
  authMode: 'login',
  authBusy: false,
  formUploads: { wall: [], product: [], activity: [], merchant: [] },
  apiBase: window.CAMPUS_API_BASE ?? (['localhost', '127.0.0.1'].includes(window.location.hostname) ? 'http://localhost:3000' : ''),
  dataConnected: false,
  dataLoading: true,
  dataError: '',
  dataErrors: {},
  dataLoaded: {},
  liveSyncBusy: false
};

try {
  const savedAuth = JSON.parse(localStorage.getItem('campusPreviewAuth') || 'null');
  if (savedAuth?.accessToken && savedAuth?.userInfo) {
    db.user.id = savedAuth.userInfo.id;
    db.user.name = savedAuth.userInfo.nickname || `校园用户${savedAuth.userInfo.id}`;
    db.user.avatar = savedAuth.userInfo.avatarUrl || '';
    db.user.school = savedAuth.userInfo.school || '未设置学校';
    db.user.grade = savedAuth.userInfo.grade || '未设置年级';
    db.user.preferences = Array.isArray(savedAuth.userInfo.preferences) ? savedAuth.userInfo.preferences : [];
    db.user.loggedIn = true;
  }
} catch (_) {
  localStorage.removeItem('campusPreviewAuth');
}

const app = document.querySelector('#app');
const tabbar = document.querySelector('#tabbar');
const toastEl = document.querySelector('#toast');
const modalRoot = document.querySelector('#modalRoot');

function h(value) {
  return String(value ?? '').replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
}

function previewAssetSrc(value) {
  const source = String(value || '');
  if (source.startsWith('/assets/')) return `.${source}`;
  if (source.startsWith('../client/assets/')) return source.replace('../client/assets/', './assets/');
  return source;
}

function profileAvatarSrc(value) {
  return previewAssetSrc(value) || img(1);
}

function approvedPosts() {
  return db.wallPosts.filter((p) => p.status === 'APPROVED');
}

function visiblePosts() {
  const key = state.wallKeyword.trim().toLowerCase();
  return approvedPosts().filter((p) => {
    const channelOk = state.wallChannel === 'recommend' || state.wallChannel === 'all' || state.wallChannel === 'latest' || p.type === state.wallChannel;
    const keyOk = !key || `${p.user} ${p.tag} ${p.content} ${p.location}`.toLowerCase().includes(key);
    return channelOk && keyOk;
  });
}

function visibleProducts() {
  const key = state.marketKeyword.trim().toLowerCase();
  let list = db.products.filter((p) => {
    const statusOk = p.productStatus !== 'PENDING' && p.productStatus !== 'REJECTED';
    const categoryOk = state.marketCategory === '全部' || p.category === state.marketCategory;
    const conditionOk = state.filterCondition === '全部' || p.condition === state.filterCondition;
    const tradeOk = state.filterTrade === '全部' || p.tradeMethod === state.filterTrade;
    const minOk = !state.filterMinPrice || p.price >= Number(state.filterMinPrice);
    const maxOk = !state.filterMaxPrice || p.price <= Number(state.filterMaxPrice);
    const keyOk = !key || `${p.title} ${p.seller} ${p.category} ${p.desc} ${p.location}`.toLowerCase().includes(key);
    return statusOk && categoryOk && conditionOk && tradeOk && minOk && maxOk && keyOk;
  });
  if (state.marketSort === '价格') list = list.slice().sort((a, b) => state.priceSort === 'desc' ? b.price - a.price : a.price - b.price);
  if (state.marketSort === '最新') list = list.slice();
  if (state.marketSort === '距离') list = list.slice().sort((a, b) => parseFloat(a.distance) - parseFloat(b.distance));
  return list;
}

/* ================= 真实 API 分页 ================= */

const FEED_PAGE = 5;

function wallChannelType() {
  return ['recommend', 'latest', 'all'].includes(state.wallChannel) ? null : state.wallChannel;
}

function ensurePosts() {}
function ensureProducts() {}

/* ================= 无限滚动：信息流构建 ================= */

function wallFeedList() {
  const type = wallChannelType();
  const key = state.wallKeyword.trim().toLowerCase();
  if (!key) ensurePosts(state.wallShown, type);
  const list = approvedPosts().filter((p) => {
    const typeOk = !type || p.type === type;
    const keyOk = !key || `${p.user} ${p.tag} ${p.content} ${p.location}`.toLowerCase().includes(key);
    return typeOk && keyOk;
  });
  return key ? list : list.slice(0, state.wallShown);
}

function homeFeedList() {
  ensurePosts(state.homeShown, null);
  return approvedPosts().slice(0, state.homeShown);
}

function marketFeedList() {
  const key = state.marketKeyword.trim().toLowerCase();
  if (!key) ensureProducts(state.marketShown);
  const list = visibleProducts();
  return key ? list : list.slice(0, state.marketShown);
}

function feedFooter(route) {
  if (state.feedLoading) return '<div class="feed-status feed-loading"><i></i><span>正在加载更多…</span></div>';
  if (state[route + 'Exhausted']) return '<div class="feed-status feed-end"><span>— 全部内容已加载 —</span></div>';
  return '<div class="feed-status feed-hint"><span>上滑加载更多</span></div>';
}

function onFeedScroll(event) {
  const el = event.target;
  if (!(el instanceof Element) || !el.classList.contains('page')) return;
  const route = state.route;
  const isFeed = ['home', 'wall', 'market'].includes(route);
  const backTop = document.querySelector('#backTop');
  if (backTop) backTop.classList.toggle('show', isFeed && el.scrollTop > 400);
  if (!isFeed || state.feedLoading || state[route + 'Exhausted']) return;
  if (route === 'wall' && state.wallKeyword) return;
  if (route === 'market' && state.marketKeyword) return;
  if (el.scrollTop + el.clientHeight >= el.scrollHeight - 180) loadMore(route, el);
}

function loadMore(route, el) {
  state.feedLoading = true;
  const scrollTop = el.scrollTop;
  render();
  const pageNow = app.querySelector('.page');
  if (pageNow) pageNow.scrollTop = scrollTop;
  setTimeout(() => {
    if (route === 'wall') {
      const total = visiblePosts().length;
      state.wallShown = Math.min(state.wallShown + FEED_PAGE, total);
      if (state.wallShown >= total) state.wallExhausted = true;
    } else if (route === 'home') {
      const total = approvedPosts().length;
      state.homeShown = Math.min(state.homeShown + FEED_PAGE, total);
      if (state.homeShown >= total) state.homeExhausted = true;
    } else if (route === 'market') {
      const total = visibleProducts().length;
      state.marketShown = Math.min(state.marketShown + FEED_PAGE, total);
      if (state.marketShown >= total) state.marketExhausted = true;
    }
    state.feedLoading = false;
    render();
    const page = app.querySelector('.page');
    if (page) page.scrollTop = scrollTop;
  }, 600);
}

function nav(route, params = {}) {
  state.previous = state.route;
  state.route = route;
  state.params = params;
  const isTab = ['home', 'wall', 'publish', 'market', 'profile'].includes(route);
  if (isTab) {
    state.stack = [route];
    state.tab = route;
  } else {
    state.stack = (state.stack || ['home']).concat(route);
    if (state.stack.length > 12) state.stack.shift();
  }
  state.replyTarget = null;
  render();
  syncRouteData(route, true);
}

function toast(text) {
  toastEl.textContent = text;
  toastEl.classList.add('show');
  clearTimeout(toastEl.timer);
  toastEl.timer = setTimeout(() => toastEl.classList.remove('show'), 1700);
}

function requireLogin() {
  if (db.user.loggedIn) return true;
  toast('登录后即可使用该功能');
  nav('login');
  return false;
}

function previewAccessToken() {
  try { return JSON.parse(localStorage.getItem('campusPreviewAuth') || 'null')?.accessToken || ''; }
  catch (_) { return ''; }
}

const staticPreviewUser = {
  id: 1001,
  nickname: '晓风同学',
  avatarUrl: `${GOOSE}goose-badge.png`,
  school: '南区大学',
  grade: '大三',
  preferences: ['校园生活', '二手好物', '社团活动']
};

const staticPreviewData = {
  wallPosts: [
    { id: 101, authorId: 1002, authorName: '林同学', author: { nickname: '林同学', avatarUrl: img(2) }, type: 'recommend', typeLabel: '校园动态', createdAt: '2026-07-31T08:20:00+08:00', location: '图书馆东门', content: '早上的图书馆光线太舒服了，适合复习也适合发呆五分钟。', images: [wallAsset('scene1')], likeCount: 48, commentCount: 12, status: 'APPROVED' },
    { id: 102, authorId: 1003, authorName: '阿禾', author: { nickname: '阿禾', avatarUrl: img(3) }, type: 'food', typeLabel: '美食', createdAt: '2026-07-30T18:35:00+08:00', location: '二食堂', content: '二食堂新开的轻食窗口还不错，鸡胸肉不柴，酱汁也挺清爽。', images: [wallAsset('scene4')], likeCount: 36, commentCount: 9, status: 'APPROVED' },
    { id: 103, authorId: 1001, authorName: '晓风同学', author: staticPreviewUser, type: 'study', typeLabel: '学习', createdAt: '2026-07-30T13:10:00+08:00', location: '教学楼 C 区', content: '组一个数据库课设互助小队，本周末一起把 ER 图和接口文档梳理完。', images: [wallAsset('scene6')], likeCount: 29, commentCount: 6, status: 'APPROVED' },
    { id: 104, authorId: 1004, authorName: '南风', author: { nickname: '南风', avatarUrl: img(4) }, type: 'lost_found', typeLabel: '失物招领', createdAt: '2026-07-29T20:15:00+08:00', location: '操场看台', content: '捡到一串钥匙，挂着蓝色小熊钥匙扣，已放到体育馆值班室。', images: [wallAsset('scene5')], likeCount: 18, commentCount: 4, status: 'APPROVED' }
  ],
  products: [
    { id: 201, sellerId: 1002, sellerName: '林同学', seller: { nickname: '林同学', avatarUrl: img(2) }, title: 'iPad Air 5 64G 紫色', price: 2299, originalPrice: 3999, conditionLabel: '9成新', categoryName: '数码', location: '校园内自提', images: [productAsset('pad')], viewCount: 268, tradeMethod: 'offline', description: '自用平板，屏幕和背板都很干净，送保护壳和电容笔。', reviewStatus: 'APPROVED' },
    { id: 202, sellerId: 1003, sellerName: '阿禾', seller: { nickname: '阿禾', avatarUrl: img(3) }, title: '考研英语真题和单词书', price: 39, originalPrice: 128, conditionLabel: '8.5成新', categoryName: '书籍', location: '图书馆门口', images: [productAsset('books')], viewCount: 96, tradeMethod: 'offline', description: '真题有少量标注，单词书基本全新。', reviewStatus: 'APPROVED' },
    { id: 203, sellerId: 1001, sellerName: '晓风同学', seller: staticPreviewUser, title: '降噪耳机 白色', price: 199, originalPrice: 499, conditionLabel: '9成新', categoryName: '数码', location: '南区食堂', images: [productAsset('headset')], viewCount: 122, tradeMethod: 'offline', description: '通勤和自习都好用，电池状态正常。', reviewStatus: 'APPROVED' }
  ],
  activities: [
    { id: 301, organizerId: 1002, organizer: { nickname: '校学生会', avatarUrl: `${QUICK_ASSET}goose-activity-v2.png` }, title: '春日校园跑', startAt: '2026-08-03T08:30:00+08:00', location: '南区操场', category: '文体', capacity: 80, participantCount: 36, points: 2, description: '轻松 3 公里校园跑，完成即可获得素拓积分。', process: '签到集合 - 热身 - 校园跑 - 合影打卡', coverUrl: `${QUICK_ASSET}goose-activity-v2.png`, imageUrls: [wallAsset('scene3')], status: 'APPROVED' },
    { id: 302, organizerId: 1001, organizer: staticPreviewUser, title: '周末露天电影夜', startAt: '2026-08-08T19:30:00+08:00', location: '北区草坪', category: '社团', capacity: 120, participantCount: 58, points: 1, description: '带上垫子和零食，一起看经典校园电影。', process: '入场签到 - 影片放映 - 观后交流', coverUrl: wallAsset('scene2'), imageUrls: [wallAsset('scene2')], status: 'APPROVED' }
  ],
  merchants: [
    { id: 401, ownerId: 1002, owner: { nickname: '茶研社老板' }, shopName: '校园奶茶铺', category: '美食', contactName: '陈店长', phone: '13800000000', address: '东区食堂旁', promo: '学生证 9 折', description: '主打低糖果茶和厚乳拿铁，支持社团活动团购。', logoUrl: './assets/goose-dashboard/goose-merchant-cutout.png', coverUrls: [wallAsset('scene4')], featured: true, createdAt: '2026-07-20T10:00:00+08:00', status: 'APPROVED' }
  ],
  submissions: [
    { id: 9001, contentType: 'activity', title: '春日校园跑', summary: '活动信息已进入审核流程', status: 'APPROVED', images: [`${QUICK_ASSET}goose-activity-v2.png`], createdAt: '2026-07-31T09:00:00+08:00', reviewedAt: '2026-07-31T09:30:00+08:00' },
    { id: 9002, contentType: 'product', title: '降噪耳机 白色', summary: '闲置商品等待管理员复核', status: 'PENDING', images: [productAsset('headset')], createdAt: '2026-07-31T10:10:00+08:00', reviewedAt: '' }
  ]
};

function staticPaged(path, items) {
  const query = new URL(path, window.location.origin).searchParams;
  const page = Math.max(1, Number(query.get('page') || 1));
  const pageSize = Math.max(1, Number(query.get('pageSize') || 50));
  const start = (page - 1) * pageSize;
  return { items: items.slice(start, start + pageSize), total: items.length, page, pageSize };
}

function staticAuthPayload() {
  return {
    accessToken: 'public-preview-token',
    refreshToken: 'public-preview-refresh-token',
    userInfo: staticPreviewUser
  };
}

async function staticPreviewRequest(path, options = {}) {
  const method = (options.method || 'GET').toUpperCase();
  const cleanPath = path.split('?')[0];
  if (cleanPath === '/api/auth/send-code' && method === 'POST') return { testCode: '246810' };
  if ((cleanPath === '/api/auth/login' || cleanPath === '/api/auth/register') && method === 'POST') return staticAuthPayload();
  if (cleanPath === '/api/users/me/dashboard') return { stats: { postCount: 3, productCount: 1, likeCount: 77, followCount: 8, pendingReviewCount: 1, unreadMessageCount: 2, merchantApplicationCount: 1 }, user: staticPreviewUser };
  if (cleanPath === '/api/users/me/submissions') return staticPaged(path, staticPreviewData.submissions);
  if (cleanPath === '/api/users/me/profile') return { user: { ...staticPreviewUser, ...(options.data || {}) } };
  if (cleanPath === '/api/wall/posts') return method === 'GET' ? staticPaged(path, staticPreviewData.wallPosts) : { id: Date.now(), ...(options.data || {}), status: 'PENDING' };
  if (cleanPath === '/api/products') return method === 'GET' ? staticPaged(path, staticPreviewData.products) : { id: Date.now(), ...(options.data || {}), reviewStatus: 'PENDING' };
  if (cleanPath === '/api/activities') return method === 'GET' ? staticPaged(path, staticPreviewData.activities) : { id: Date.now(), ...(options.data || {}), status: 'PENDING' };
  if (/^\/api\/activities\/\d+\/register$/.test(cleanPath)) return { registered: true };
  if (cleanPath === '/api/merchants') return method === 'GET' ? staticPaged(path, staticPreviewData.merchants) : { id: Date.now(), ...(options.data || {}), status: 'PENDING' };
  return {};
}

async function previewJsonRequest(path, options = {}, fallback) {
  if (!state.apiBase && fallback && !window.CAMPUS_USE_REMOTE_API) return fallback();
  try {
    const response = await fetch(`${state.apiBase}${path}`, {
      method: options.method || 'GET',
      cache: 'no-store',
      headers: options.headers || { 'Content-Type': 'application/json' },
      body: options.body
    });
    const body = await response.json().catch(() => ({ message: '服务器返回异常' }));
    if (!response.ok || body.code !== 0) throw new Error(body.message || '请求失败');
    return body.data;
  } catch (error) {
    if (fallback && !window.CAMPUS_USE_REMOTE_API) return fallback();
    throw error;
  }
}

async function previewAuthRequest(path, data) {
  return previewJsonRequest(
    path,
    { method: 'POST', body: JSON.stringify(data) },
    () => staticPreviewRequest(path, { method: 'POST', data })
  );
}

async function previewApiRequest(path, options = {}) {
  const token = previewAccessToken();
  return previewJsonRequest(
    path,
    {
      method: options.method || 'GET',
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: options.data ? JSON.stringify(options.data) : undefined
    },
    () => staticPreviewRequest(path, options)
  );
}

async function previewUploadImage(file) {
  const token = previewAccessToken();
  const data = new FormData();
  data.append('files', file);
  const result = await previewJsonRequest(
    '/api/upload/images',
    { method: 'POST', headers: token ? { Authorization: `Bearer ${token}` } : {}, body: data },
    () => ({ urls: [wallAsset('scene6')] })
  );
  return result?.urls?.[0] || '';
}

function relativeTime(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const minutes = Math.max(0, Math.floor((Date.now() - date.getTime()) / 60000));
  if (minutes < 1) return '刚刚';
  if (minutes < 60) return `${minutes}分钟前`;
  if (minutes < 1440) return `${Math.floor(minutes / 60)}小时前`;
  return date.toLocaleDateString('zh-CN');
}

function normalizeWallItems(data) {
  return (data.items || data || []).map((item) => ({
    id: item.id,
    user: item.authorName || item.author?.nickname || `同学${item.authorId}`,
    avatar: previewAssetSrc(item.author?.avatarUrl) || img(2),
    tag: item.typeLabel || item.topic || '校园动态',
    type: item.type || 'recommend',
    time: relativeTime(item.createdAt),
    location: item.location || item.campus || '校园内',
    content: item.content,
    images: (item.images || []).map(previewAssetSrc),
    likes: item.likeCount || item._count?.likes || 0,
    comments: item.commentCount || item._count?.comments || 0,
    shares: 0,
    liked: Boolean(item.liked),
    saved: Boolean(item.favorited),
    status: item.status || 'APPROVED',
    mine: item.authorId === db.user.id,
    rejectReason: item.rejectReason || ''
  }));
}

function normalizeProductItems(data) {
  return (data.items || data || []).map((item) => ({
    id: item.id,
    title: item.title,
    price: item.price,
    originalPrice: item.originalPrice || item.price,
    condition: item.conditionLabel || item.conditionKey || '成色未标注',
    category: item.categoryName || item.categoryKey || '其他',
    seller: item.sellerName || item.seller?.nickname || `同学${item.sellerId}`,
    sellerAvatar: previewAssetSrc(item.seller?.avatarUrl) || img(2),
    location: item.location || item.campus || '校园内',
    image: previewAssetSrc((item.images || [])[0]) || productAsset('storage'),
    images: (item.images || []).map(previewAssetSrc),
    liked: Boolean(item.favorited),
    viewCount: item.viewCount || 0,
    tradeMethod: item.tradeMethod || 'offline',
    desc: item.description || '',
    specs: [],
    mine: item.sellerId === db.user.id,
    productStatus: item.reviewStatus || item.status || 'APPROVED',
    rejectReason: item.rejectReason || ''
  }));
}

function normalizeActivityItems(data) {
  return (data.items || data || []).map((item) => ({
    id: item.id,
    title: item.title,
    organizer: item.organizer?.nickname || `同学${item.organizerId}`,
    organizerAvatar: previewAssetSrc(item.organizer?.avatarUrl) || img(2),
    cover: previewAssetSrc(item.coverUrl) || QUICK_ASSET + 'goose-activity-v2.png',
    coverUrl: previewAssetSrc(item.coverUrl),
    imageUrls: (item.imageUrls || item.images || []).map(previewAssetSrc),
    time: new Date(item.startAt).toLocaleString('zh-CN', { hour12: false }),
    location: item.location,
    category: item.category,
    status: '报名中',
    participants: item.participantCount || 0,
    capacity: item.capacity,
    points: item.points || 0,
    desc: item.description,
    process: item.process || '',
    favorited: Boolean(item.favorited),
    reviewStatus: item.status || 'APPROVED',
    mine: item.organizerId === db.user.id,
    rejectReason: item.rejectReason || ''
  }));
}

function normalizeMerchantItems(data) {
  return (data.items || data || []).map((item) => ({
    id: item.id,
    shopName: item.shopName,
    category: item.category,
    contact: item.contactName || '',
    phone: item.phone || '',
    address: item.address,
    promo: item.promo || '',
    desc: item.description,
    logo: previewAssetSrc(item.logoUrl) || './assets/goose-dashboard/goose-merchant-cutout.png',
    logoUrl: previewAssetSrc(item.logoUrl),
    coverUrls: (item.coverUrls || item.imageUrls || []).map(previewAssetSrc),
    featured: Boolean(item.featured),
    owner: item.owner?.nickname || '',
    createdAt: item.createdAt || '',
    status: item.status || 'APPROVED',
    mine: item.ownerId === db.user.id,
    rejectReason: item.rejectReason || ''
  }));
}

const businessLoaders = {
  wall: async () => {
    db.wallPosts = normalizeWallItems(await previewApiAll('/api/wall/posts'));
    state.wallShown = db.wallPosts.length;
    state.homeShown = approvedPosts().length;
    state.wallExhausted = true;
    state.homeExhausted = true;
  },
  product: async () => {
    db.products = normalizeProductItems(await previewApiAll('/api/products'));
    state.marketShown = db.products.length;
    state.marketExhausted = true;
  },
  activity: async () => { db.activities = normalizeActivityItems(await previewApiAll('/api/activities')); },
  merchant: async () => { db.merchantApplications = normalizeMerchantItems(await previewApiAll('/api/merchants')); },
  dashboard: async () => {
    if (!db.user.loggedIn) { db.dashboardStats = {}; return; }
    const dashboard = await previewApiRequest('/api/users/me/dashboard');
    db.dashboardStats = dashboard?.stats || {};
    if (dashboard?.user) {
      db.user.name = dashboard.user.nickname || db.user.name;
      db.user.avatar = dashboard.user.avatarUrl || db.user.avatar;
      db.user.school = dashboard.user.school || db.user.school;
      db.user.grade = dashboard.user.grade || db.user.grade;
      db.user.preferences = Array.isArray(dashboard.user.preferences) ? dashboard.user.preferences : db.user.preferences;
    }
  },
  submissions: async () => {
    if (!db.user.loggedIn) { db.submissions = []; return; }
    const submissions = await previewApiRequest('/api/users/me/submissions?pageSize=50');
    db.submissions = submissions?.items || [];
  }
};

async function previewApiAll(path) {
  const pageSize = 50;
  let page = 1;
  let items = [];
  let lastData = { items: [], total: 0 };
  while (page <= 100) {
    const separator = path.includes('?') ? '&' : '?';
    const data = await previewApiRequest(`${path}${separator}page=${page}&pageSize=${pageSize}`);
    const batch = Array.isArray(data?.items) ? data.items : (Array.isArray(data) ? data : []);
    lastData = data || lastData;
    items = items.concat(batch);
    const total = Number(data?.total ?? items.length);
    if (!batch.length || batch.length < pageSize || items.length >= total) break;
    page += 1;
  }
  return { ...lastData, items, total: Number(lastData?.total ?? items.length) };
}

async function hydrateBusinessData(keys = Object.keys(businessLoaders)) {
  state.dataLoading = true;
  const selected = [...new Set(keys)].filter((key) => businessLoaders[key]);
  const results = await Promise.all(selected.map(async (key) => {
    try {
      await businessLoaders[key]();
      state.dataErrors[key] = '';
      state.dataLoaded[key] = true;
      return true;
    } catch (error) {
      state.dataErrors[key] = error.message || '真实数据更新失败';
      return false;
    }
  }));
  state.dataConnected = ['wall', 'product', 'activity', 'merchant'].some((key) => state.dataLoaded[key]);
  state.dataLoading = false;
  return results.every(Boolean);
}

function routeDataKeys(route) {
  if (route === 'home' || route === 'wall') return ['wall'];
  if (route === 'market') return ['product'];
  if (route === 'activities' || route === 'activityDetail') return ['activity'];
  if (route === 'nearbyShops') return ['merchant'];
  if (route === 'profile') return ['dashboard', 'submissions'];
  if (route === 'submissions') return ['submissions', 'dashboard'];
  return [];
}

function routeDataError(route) {
  return routeDataKeys(route).map((key) => state.dataErrors[key]).find(Boolean) || '';
}

function routeDataSignature(route) {
  const compact = (items, fields) => items.map((item) => fields.map((field) => item[field] ?? '').join(':')).join('|');
  if (route === 'home' || route === 'wall') return compact(db.wallPosts, ['id', 'status', 'content', 'time', 'images']);
  if (route === 'market') return compact(db.products, ['id', 'productStatus', 'title', 'image', 'images']);
  if (route === 'activities' || route === 'activityDetail') return compact(db.activities, ['id', 'reviewStatus', 'title', 'coverUrl', 'imageUrls']);
  if (route === 'nearbyShops') return compact(db.merchantApplications, ['id', 'status', 'shopName', 'logoUrl', 'coverUrls']);
  if (route === 'profile') return JSON.stringify([db.dashboardStats, db.submissions.map((item) => [item.contentType, item.id, item.status, item.reviewedAt])]);
  if (route === 'submissions') return compact(db.submissions, ['contentType', 'id', 'status', 'reviewedAt', 'rejectReason']);
  return '';
}

async function syncRouteData(route, forceRender = false) {
  const keys = routeDataKeys(route);
  if (!keys.length) return;
  const before = routeDataSignature(route);
  const beforeError = routeDataError(route);
  const page = app.querySelector('.page');
  const scrollTop = page?.scrollTop || 0;
  await hydrateBusinessData(keys);
  if (state.route !== route) return;
  const changed = before !== routeDataSignature(route) || beforeError !== routeDataError(route);
  if (!changed && !forceRender) return;
  render();
  const nextPage = app.querySelector('.page');
  if (nextPage) nextPage.scrollTop = scrollTop;
}

async function sendPreviewCode() {
  const phone = document.querySelector('#previewPhone')?.value.trim() || '';
  if (!/^1\d{10}$/.test(phone)) return toast('请输入正确的手机号');
  const button = document.querySelector('[data-send-preview-code]');
  if (button) { button.disabled = true; button.textContent = '发送中…'; }
  try {
    const data = await previewAuthRequest('/api/auth/send-code', { phone, purpose: 'register' });
    toast(data.testCode ? `测试验证码：${data.testCode}` : '验证码已发送');
  } catch (error) {
    toast(error.message || '验证码发送失败');
  } finally {
    if (button) { button.disabled = false; button.textContent = '获取验证码'; }
  }
}

async function submitPreviewAuth(form) {
  if (state.authBusy) return;
  const data = new FormData(form);
  const phone = String(data.get('phone') || '').trim();
  const password = String(data.get('password') || '');
  if (!/^1\d{10}$/.test(phone)) return toast('请输入正确的手机号');
  if (password.length < 8) return toast('密码至少需要 8 位');
  const button = form.querySelector('button[type="submit"]');
  state.authBusy = true;
  if (button) { button.disabled = true; button.textContent = state.authMode === 'register' ? '正在注册…' : '正在登录…'; }
  try {
    let result;
    if (state.authMode === 'register') {
      const code = String(data.get('code') || '').trim();
      const confirmPassword = String(data.get('confirmPassword') || '');
      if (!code) throw new Error('请输入短信验证码');
      if (password !== confirmPassword) throw new Error('两次输入的密码不一致');
      if (data.get('agreement') !== 'on') throw new Error('请先同意用户协议和隐私政策');
      result = await previewAuthRequest('/api/auth/register', { phone, code, password, confirmPassword, acceptedUserAgreement: true, acceptedPrivacyPolicy: true });
    } else {
      result = await previewAuthRequest('/api/auth/login', { phone, password });
    }
    localStorage.setItem('campusPreviewAuth', JSON.stringify(result));
    db.user.id = result.userInfo.id;
    db.user.name = result.userInfo.nickname || `校园用户${result.userInfo.id}`;
    db.user.avatar = result.userInfo.avatarUrl || '';
    db.user.school = result.userInfo.school || '未设置学校';
    db.user.grade = result.userInfo.grade || '未设置年级';
    db.user.preferences = Array.isArray(result.userInfo.preferences) ? result.userInfo.preferences : [];
    db.user.loggedIn = true;
    await hydrateBusinessData();
    toast(state.authMode === 'register' ? '注册成功，已自动登录' : '登录成功');
    nav('profile');
  } catch (error) {
    toast(error.message || '登录失败');
  } finally {
    state.authBusy = false;
    if (button) { button.disabled = false; button.textContent = state.authMode === 'register' ? '注册并登录' : '登录'; }
  }
}

function draftVal(field) {
  return state.draftData && state.draftData[field] ? state.draftData[field] : '';
}

function uploadPreviewHtml(target) {
  const urls = state.formUploads[target] || [];
  return urls.map((url, index) => `<span><img src="${h(url)}" alt="已上传图片" /><button type="button" data-upload-remove="${target}" data-upload-index="${index}" aria-label="移除图片">×</button></span>`).join('');
}

function uploadControl(target, label, max = 9) {
  const count = (state.formUploads[target] || []).length;
  return `<button type="button" class="pub-upload" data-upload="${target}"><span>＋</span>${h(count ? `${label}（${count}/${max}）` : label)}</button><input type="file" accept="image/jpeg,image/png,image/webp" ${max > 1 ? 'multiple' : ''} data-upload-input="${target}" hidden /><div class="pub-upload-previews" data-upload-preview="${target}">${uploadPreviewHtml(target)}</div>`;
}

function refreshUploadPreview(target, max) {
  const box = document.querySelector(`[data-upload-preview="${target}"]`);
  const button = document.querySelector(`[data-upload="${target}"]`);
  const count = (state.formUploads[target] || []).length;
  if (box) box.innerHTML = uploadPreviewHtml(target);
  if (button) button.lastChild.textContent = `${target === 'activity' ? '上传活动封面' : target === 'merchant' ? '上传店铺图片' : target === 'product' ? '上传图片' : '添加图片'}（${count}/${max}）`;
}

/* 点赞/收藏切换后给对应按钮临时加 .bounce 类，
   让 like-bounce 动画只在真实切换瞬间播放一次（render 重建 DOM 后调用） */
function bounceSel(selector) {
  document.querySelectorAll(selector).forEach((el) => {
    el.classList.add('bounce');
    setTimeout(() => el.classList.remove('bounce'), 600);
  });
}

function showSuccess(title, desc, actionText = '我知道了', action = '') {
  clearTimeout(toastEl.timer);
  toastEl.textContent = '';
  toastEl.classList.remove('show');
  modalRoot.innerHTML = `
    <div class="modal-mask" data-close-modal>
      <div class="success-modal">
        <img src="${GOOSE}goose-success.png" alt="庆祝成功的鹅同学" />
        <strong>${h(title)}</strong>
        <span>${h(desc)}</span>
        <button data-close-modal ${action ? `data-nav="${action}"` : ''}>${h(actionText)}</button>
      </div>
    </div>
  `;
}

function showThemePicker() {
  const selected = activeTheme.preference;
  modalRoot.innerHTML = `
    <div class="modal-mask theme-picker-mask" data-close-theme-picker>
      <section class="theme-picker-modal" role="dialog" aria-modal="true" aria-labelledby="themePickerTitle">
        <header>
          <div><strong id="themePickerTitle">主题外观</strong><span>可手动切换，或恢复为按时间自动变化</span></div>
          <button type="button" class="theme-picker-close" data-close-theme-picker aria-label="关闭主题选择">关闭</button>
        </header>
        <div class="theme-picker-options" role="group" aria-label="主题选择">
          ${THEME_PREFERENCES.map((key) => {
            const copy = THEME_PREFERENCE_COPY[key];
            const isSelected = selected === key;
            return `<button type="button" class="theme-picker-option ${isSelected ? 'is-selected' : ''}" data-theme-option="${key}" aria-pressed="${isSelected ? 'true' : 'false'}"><i class="theme-swatch theme-swatch-${key}" aria-hidden="true"></i><span><strong>${copy.label}</strong><em>${copy.description}</em></span><b>${isSelected ? '当前' : '切换'}</b></button>`;
          }).join('')}
        </div>
      </section>
    </div>
  `;
}

function render() {
  applyTimeTheme();
  const routeChanged = render._lastRoute !== state.route;
  render._lastRoute = state.route;
  const map = {
    home: renderHome,
    wall: renderWall,
    market: renderMarket,
    publish: renderPublishCenter,
    publishWall: renderPublishWall,
    publishProduct: renderPublishProduct,
    publishActivity: renderPublishActivity,
    drafts: renderDrafts,
    profile: renderProfile,
    profileEdit: renderProfileEdit,
    messages: renderMessages,
    search: renderSearch,
    postDetail: renderPostDetail,
    productDetail: renderProductDetail,
    review: renderReview,
    login: renderLogin,
    myPosts: renderMyPosts,
    submissions: renderSubmissions,
    myComments: renderMyComments,
    myLikes: renderMyLikes,
    myFavorites: renderMyFavorites,
    myMentions: renderMyMentions,
    myOrders: renderMyOrders,
    myProducts: renderMyProducts,
    myTransactions: renderMyTransactions,
    myHistory: renderMyHistory,
    myFollows: renderMyFollows,
    activities: renderActivities,
    activityDetail: renderActivityDetail,
    activityRegister: renderActivityRegister,
    nearbyShops: renderNearbyShops,
    merchantApply: renderMerchantApply,
    notices: renderNotices,
    publishNotice: renderPublishNotice
  };
  try {
    const routeMarkup = (map[state.route] || renderHome)();
    app.innerHTML = routeMarkup.replace(/<img\b(?![^>]*\bloading=)/gi, '<img loading="lazy" decoding="async"');
    const currentDataError = routeDataError(state.route) || state.dataError;
    if (currentDataError && !['login'].includes(state.route)) {
      app.querySelector('.page')?.insertAdjacentHTML('afterbegin', `<button class="api-error-banner" data-retry-sync><strong>真实数据暂时不可用</strong><span>${h(currentDataError)} · 点击重试</span></button>`);
    }
  } catch (err) {
    console.error('[render error]', state.route, err);
    app.innerHTML = `<section class="page page-sub"><div class="detail-nav"><button data-back aria-label="返回"><img class="vector-icon" src="${icon('arrow-left')}" alt="" /></button><strong>出错了</strong><div class="wx-capsule"><span>•••</span><i></i><span>○</span></div></div><div class="empty"><img src="${img(2)}" /><strong>页面加载失败</strong><span>请稍后重试或返回首页</span></div><button class="sub-cta" data-nav="home">返回首页</button></section>`;
  }
  if (routeChanged) {
    const pg = app.querySelector('.page');
    if (pg) { pg.classList.add('page-enter'); setTimeout(() => pg.classList.remove('page-enter'), 400); }
  }
  renderTabbar();
  const backTop = document.querySelector('#backTop');
  if (backTop) backTop.classList.remove('show');
}

function renderTabbar() {
  const hide = ['postDetail', 'productDetail', 'publishWall', 'publishProduct', 'publishActivity', 'messages', 'search', 'review', 'login', 'profileEdit', 'drafts', 'myPosts', 'submissions', 'myComments', 'myLikes', 'myFavorites', 'myMentions', 'myOrders', 'myProducts', 'myTransactions', 'myHistory', 'myFollows', 'activities', 'activityDetail', 'activityRegister', 'nearbyShops', 'merchantApply', 'notices', 'publishNotice'].includes(state.route);
  tabbar.hidden = hide;
  if (hide) return;
  tabbar.className = 'tabbar';
  const tabs = [
    ['home', '首页'],
    ['wall', '校园墙'],
    ['publish', '发布'],
    ['market', '二手'],
    ['profile', '我的']
  ];
  const tabChanged = renderTabbar._lastTab !== state.tab;
  renderTabbar._lastTab = state.tab;
  tabbar.innerHTML = tabs.map(([key, label]) => `
    <button class="tab ${state.tab === key ? 'active' : ''} ${key === 'publish' ? 'center-tab' : ''} ${state.tab === key && tabChanged ? 'tab-enter' : ''}" data-nav="${key}">
      <span><img src="${TAB_ASSET}${key}-${state.tab === key ? 'selected' : 'normal'}.png" alt="" /></span><em>${label}</em>
    </button>
  `).join('');
}

function renderHome() {
  const hour = new Date().getHours();
  const greet = hour < 6 ? '夜深了' : hour < 12 ? '早上好' : hour < 14 ? '中午好' : hour < 18 ? '下午好' : '晚上好';
  const unread = db.dashboardStats?.unreadMessageCount ?? db.messages.filter((m) => m.unread).length;
  const hot = approvedPosts().slice().sort((a, b) => b.likes - a.likes).slice(0, 5);
  const picks = db.products.filter((p) => p.productStatus !== 'SOLD' && p.productStatus !== 'PENDING' && p.productStatus !== 'REJECTED').slice(0, 6);
  return `
    <section class="page page-home page-home-v3">
      <header class="home-v3-topbar">
        <div class="home-v3-brand">
          <img class="hv3-goose-mark" src="${GOOSE}goose-badge.png" alt="" />
          <div class="hv3-brand-text"><h1>校园圈</h1><p>分享校园生活 · 发现美好瞬间</p></div>
        </div>
        <button class="hv3-avatar" data-nav="profile" aria-label="我的"><img src="${img(1)}" alt="" />${unread ? `<b class="hv3-dot"></b>` : ''}</button>
      </header>
      <div class="home-theme-row">${timeThemeNode()}<p>${activeTheme.greeting}</p></div>
      <div class="home-v3-search">
        <button class="hvs-main" data-nav="search" aria-label="搜索"><img class="hvs-ico" src="${ICON_ASSET}magnifying-glass.png" alt="" /><span class="hvs-text">搜索帖子、商品、用户、活动等</span></button>
        <button class="hvs-scan" aria-label="快捷发布" data-nav="publish"><img src="${ICON_ASSET}note-pencil.png" alt="" /></button>
        <button class="hvs-chat" data-nav="messages" aria-label="消息"><img src="${ICON_ASSET}envelope-simple.png" alt="" />${unread ? `<b class="hvs-badge">${unread}</b>` : ''}</button>
      </div>
      <section class="home-v3-banner" aria-label="Banner 轮播">
        <div class="banner-track" style="transform: translate3d(-${state.bannerIndex * 100}%, 0, 0)">
          ${homeBanners.map((b, i) => `<div class="banner-slide ${i === 0 ? 'goose-banner-slide' : ''}" data-banner-slide="${i}" data-nav="${b.nav}"${b.channel ? ` data-wall-channel="${b.channel}"` : ''}><img src="${b.img}" alt="${b.alt}" draggable="false" loading="eager" decoding="async"${i === 0 ? ' fetchpriority="high"' : ''}${b.img.endsWith('.webp') ? ` onerror="this.onerror=null;this.src='${b.img.replace('.webp', '.png')}'"` : ''} />${i === 0 ? `<div class="goose-banner-copy"><em>${activeTheme.label}</em><strong>${activeTheme.greeting}</strong><span>和鹅同学一起逛逛</span></div>` : ''}</div>`).join('')}
        </div>
        <div class="banner-dots" aria-label="轮播指示器">
          ${homeBanners.map((b, i) => `<button class="banner-dot${i === state.bannerIndex ? ' active' : ''}" data-banner-dot="${i}" aria-label="第 ${i + 1} 张"></button>`).join('')}
        </div>
      </section>
      <section class="home-v3-quick-wrap">
        <span class="quick-goose-label"><img src="${GOOSE}goose-badge.png" alt="" />鹅选</span>
        <div class="home-v3-quick">
          ${quickV3('wall', 'goose-wall-v2.png', '校园墙', '分享校园生活')}
          ${quickV3('market', 'goose-market-v2.png', '二手市场', '买卖闲置物品')}
          ${quickV3('activities', 'goose-activity-v2.png', '素拓活动', '参加活动加分', '', 'HOT')}
          ${quickV3('nearbyShops', 'goose-nearby-v2.png', '周边推荐', '校园周边好店')}
        </div>
      </section>
      <section class="home-v3-block" data-stagger>
        <header class="block-head"><h3><i class="bh-ico"><img src="${ICON_ASSET}heart-fill.png" alt="" /></i>校园墙热门</h3><button data-nav="wall">查看更多</button></header>
        <div class="hscroll">${hot.map(renderHotCard).join('')}</div>
      </section>
      <section class="home-v3-block" data-stagger>
        <header class="block-head"><h3><i class="bh-ico"><img src="${ICON_ASSET}shopping-bag-open.png" alt="" /></i>二手精选</h3><button data-nav="market">查看更多</button></header>
        <div class="hscroll">${picks.map(renderMiniProduct).join('')}</div>
      </section>
      <section class="home-v3-block home-v3-feed" data-stagger>
        <header class="block-head"><h3><i class="bh-ico"><img src="${ICON_ASSET}star-fill.png" alt="" /></i>为你推荐</h3><button data-nav="wall">查看更多</button></header>
        <div class="home-feed-list" data-feed>
          ${homeFeedList().map(renderPostCard).join('')}
          ${feedFooter('home')}
        </div>
      </section>
    </section>
  `;
}

function quickV3(route, asset, title, desc, wallChannel = '', badge = '') {
  return `<button class="quick-v3" data-nav="${route}"${wallChannel ? ` data-wall-channel="${wallChannel}"` : ''}><span class="qv3-ico"><img src="${QUICK_ASSET}${asset}" alt="" /></span><strong>${title}</strong><em>${desc}</em>${badge ? `<b class="qv3-hot">${badge}</b>` : ''}</button>`;
}

function quickItem(route, icon, title, desc) {
  return `<button class="quick-item" data-nav="${route}"><span>${icon}</span><strong>${title}</strong><em>${desc}</em></button>`;
}

function renderHotCard(p) {
  return `
    <article class="hot-card" data-open-post="${p.id}">
      <img src="${p.images[0] || wallAsset('scene4')}" alt="" />
      <strong>${h(p.content.slice(0, 18))}</strong>
      <em># ${h(p.tag)}</em>
      <span>${h(p.user)} · 赞 ${p.likes}</span>
    </article>
  `;
}

function renderMiniProduct(p) {
  return `
    <article class="mini-product" data-open-product="${p.id}">
      <button class="${p.liked ? 'active' : ''}" data-fav-product="${p.id}">藏</button>
      <img src="${p.image}" alt="" />
      <strong>${h(p.title)}</strong>
      <span>¥${p.price}</span><em>${h(p.condition)}</em>
      <small>${h(p.seller)} · 同城</small>
    </article>
  `;
}

function renderWall() {
  const cards = [
    ['card-scenery', 101],
    ['card-food', 102],
    ['card-study', 103],
    ['card-lost', 104]
  ];
  return `
    <section class="page page-wall page-wall-ref">
      <div class="wall-ref-title">
        <h1>校园墙<i></i></h1>
        ${timeThemeNode()}
      </div>
      <div class="wall-ref-search-line">
        <label>
          <img class="wall-ref-search-icon" src="${icon('magnifying-glass')}" alt="" />
          <input id="wallSearch" value="${h(state.wallKeyword)}" placeholder="搜索帖子、话题、用户" />
          <b><img class="vector-icon" src="${icon('magnifying-glass')}" alt="" /></b>
        </label>
        <button class="wall-ref-message" data-nav="messages"><img class="vector-icon" src="${icon('chat-circle')}" alt="" /><i></i></button>
      </div>
      <div class="wall-ref-channels">
        ${['recommend', 'latest', 'help', 'carpool', 'confession', 'food', 'study'].map((k) => `<button class="${state.wallChannel === k ? 'active' : ''}" data-channel="${k}">${wallTypes[k]}</button>`).join('')}
        <button class="wall-ref-more">更多</button>
      </div>
      <div class="wall-ref-asset wall-ref-banner">
        <img src="${wallPageAsset('banner')}" alt="春日校园跑活动" loading="eager" fetchpriority="high" decoding="async" />
        <button class="wall-hotspot wall-banner-join" data-nav="publish"></button>
        <button class="wall-hotspot wall-banner-detail" data-open-post="105"></button>
      </div>
      <div class="wall-ref-feed" data-feed>
        ${wallFeedList().map(renderPostCard).join('') || empty('没有找到相关动态')}
        ${!state.wallKeyword ? feedFooter('wall') : ''}
      </div>
      <button class="floating-publish-v4" data-nav="publishWall"><img src="${GOOSE}goose-publish.png" alt="" /><span><strong>发布</strong><em>分享校园新鲜事</em></span><i><img src="${ICON_ASSET}plus.png" alt="" /></i></button>
    </section>
  `;
}

function renderPostCard(p) {
  const avatarHtml = p.anonymous
    ? `<img src="${GOOSE}goose-badge.png" alt="匿名校园鹅" />`
    : `<img src="${p.avatar}" alt="" />`;
  return `
    <article class="post-card" data-open-post="${p.id}">
      <div class="post-head">
        ${avatarHtml}
        <div><strong>${h(p.user)}</strong><span>${h(p.time)} · ${h(p.location)}</span></div>
        <em>${h(p.tag)}</em>
        <button class="post-icon-btn ${p.saved ? 'liked' : ''}" data-fav-post="${p.id}" aria-label="收藏"><img src="${ICON_ASSET}${p.saved ? 'bookmark-simple-fill.png' : 'bookmark-simple.png'}" alt="" /></button>
      </div>
      <p>${h(p.content)}</p>
      ${p.images.length ? `<div class="post-images ${p.images.length === 1 ? 'one' : ''}">${p.images.slice(0, 3).map((src, i) => `<img src="${src}" alt="" />${i === 2 && p.images.length > 3 ? '<b>+1</b>' : ''}`).join('')}</div>` : `<div class="topic-preview"><img src="${ICON_ASSET}note-pencil.png" alt="" /><div><strong>${h(p.cardTitle || '校园动态')}</strong><span>${h(p.cardDesc || '点击查看详情与评论')}</span></div><img src="${ICON_ASSET}caret-right.png" alt="" /></div>`}
      <div class="actions">
        <button class="${p.liked ? 'liked' : ''}" data-like-post="${p.id}"><img src="${ICON_ASSET}${p.liked ? 'heart-fill.png' : 'heart.png'}" alt="" />点赞 <span>${p.likes}</span></button>
        <button data-open-post="${p.id}"><img src="${ICON_ASSET}chat-circle.png" alt="" />评论 <span>${p.comments}</span></button>
        <button><img src="${ICON_ASSET}share-network.png" alt="" />分享 <span>${p.shares}</span></button>
      </div>
    </article>
  `;
}

function renderMarket() {
  const list = marketFeedList();
  return `
    <section class="page page-market-ref">
      <div class="market-ref-bg" aria-hidden="true"></div>
      <header class="market-ref-nav">
        <h1>二手市场</h1>
        ${timeThemeNode()}
      </header>
      <div class="market-ref-search-row">
        <label>
          <span class="search-icon-ref"></span>
          <input id="marketSearch" value="${h(state.marketKeyword)}" placeholder="搜索商品、用户、关键词" />
        </label>
        <button class="my-deal-btn" data-nav="myTransactions"><i></i>我的交易</button>
      </div>
      <nav class="market-ref-cats">${categories.map((c) => `<button class="${state.marketCategory === c ? 'active' : ''}" data-market-cat="${c}">${c}</button>`).join('')}</nav>
      <div class="market-ref-sort-row">
        ${['最新', '价格', '距离'].map((s) => `<button class="${state.marketSort === s ? 'active' : ''}" data-market-sort="${s}">${s}${s === '价格' ? (state.priceSort === 'desc' ? ' 降序' : ' 升序') : ''}</button>`).join('')}
        <button data-filter-open><span></span>筛选</button>
      </div>
      <button class="market-ref-ad" data-nav="market" aria-label="校园周边商家入驻">
        <strong>校园周边商家入驻</strong>
        <em>店铺推广 · 精准触达 · 快速成交</em>
        <span>去看看</span>
        <i class="phone-card-ref"></i>
        <b class="sale-tag-ref">低至9.9起</b>
        <b class="sale-tag-ref orange">限时优惠</b>
      </button>
      <div data-feed>
        <div class="product-ref-grid">${list.map(renderProductCard).join('') || empty('没有找到相关商品')}</div>
        ${!state.marketKeyword ? feedFooter('market') : ''}
      </div>
      <button class="floating-publish-v4" data-nav="publishProduct"><img src="${GOOSE}goose-publish.png" alt="" /><span><strong>发布闲置</strong><em>让好物继续发光</em></span><i><img src="${ICON_ASSET}plus.png" alt="" /></i></button>
      ${state.showFilter ? renderFilterSheet() : ''}
    </section>
  `;
}

function renderFilterSheet() {
  return `
    <div class="sheet-mask" data-filter-close></div>
    <div class="filter-sheet market-filter-ref">
      <i></i><strong>筛选</strong>
      <p>价格区间</p>
      <div class="filter-price-row">
        <input id="filterMinPrice" type="number" value="${h(state.filterMinPrice)}" placeholder="最低价" />
        <span></span>
        <input id="filterMaxPrice" type="number" value="${h(state.filterMaxPrice)}" placeholder="最高价" />
      </div>
      <p>成色</p>
      <div class="sheet-chips">${conditions.map((c) => `<button class="${state.filterCondition === c ? 'active' : ''}" data-condition="${c}">${c}</button>`).join('')}</div>
      <p>交易方式</p>
      <div class="sheet-chips">${tradeMethods.map((c) => `<button class="${state.filterTrade === c ? 'active' : ''}" data-trade="${c}">${c}</button>`).join('')}</div>
      <div class="sheet-actions"><button data-filter-reset>重置</button><button data-filter-close>确认</button></div>
    </div>
  `;
}

function renderProductCard(p) {
  const fallbackImage = fallbackProductImage(p.id);
  return `
    <article class="product-card-ref" data-open-product="${p.id}">
      <div class="product-card-cover">
        <img src="${p.image || fallbackImage}" alt="${h(p.title)}" onload="if(this.naturalWidth <= 4 || this.naturalHeight <= 4){this.onload=null;this.src='${fallbackImage}'}" onerror="this.onerror=null;this.src='${fallbackImage}'" />
        <span class="product-campus-chip">校园闲置</span>
        <button class="heart-ref ${p.liked ? 'active' : ''}" data-fav-product="${p.id}" aria-label="${p.liked ? '取消收藏' : '收藏'}" aria-pressed="${p.liked ? 'true' : 'false'}"><img src="${ICON_ASSET}${p.liked ? 'star-fill.png' : 'star.png'}" alt="" /></button>
      </div>
      <div class="product-card-body">
        <strong>${h(p.title)}</strong>
        <p><b>¥${p.price}</b><em>${h(p.condition)}</em></p>
        <footer>
          <img src="${p.sellerAvatar || img(2)}" alt="" />
          <span>${h(p.seller)}</span>
          <i><img src="${ICON_ASSET}map-pin.png" alt="" />${h(p.location)}</i>
          <small>${h(p.distance)}</small>
        </footer>
      </div>
    </article>
  `;
}

function renderPublishCenter() {
  return `
    <section class="page page-publish-center">
      <header class="pub-top">
        <strong>发布中心</strong>
        ${timeThemeNode()}
      </header>
      <div class="pub-hero">
        <div class="pub-hero-blob"></div>
        <div class="pub-hero-text">
          <strong>分享校园生活</strong>
          <span>所有内容经管理员审核后上线</span>
          <em>记录美好 · 互利互助 · 一起成长</em>
        </div>
        <img class="pub-hero-goose" src="${GOOSE}goose-badge.png" alt="鹅同学" />
      </div>
      <header class="pub-section-head"><h2>选择发布类型</h2><span>所有内容经审核后上线</span></header>
      <div class="pub-grid">
        <button class="pub-card pub-c-wall" data-nav="publishWall" style="--pub-c1:#7DD3FC;--pub-c2:#7B61FF">
          <span class="pub-ico"><img class="pub-goose-icon" src="${QUICK_ASSET}goose-wall-v2.png" alt="" /></span>
          <div class="pub-card-main"><strong>校园墙</strong><em>分享校园生活</em></div>
          <p>记录校园新鲜事 / 表达你的想法</p>
          <i class="pub-arrow">›</i>
        </button>
        <button class="pub-card pub-c-product" data-nav="publishProduct" style="--pub-c1:#6EE7B7;--pub-c2:#34D399">
          <span class="pub-ico"><img class="pub-goose-icon" src="${QUICK_ASSET}goose-market-v2.png" alt="" /></span>
          <div class="pub-card-main"><strong>二手市场</strong><em>买卖闲置物品</em></div>
          <p>出售或赠送闲置物品 / 环保又省钱</p>
          <i class="pub-arrow">›</i>
        </button>
        <button class="pub-card pub-c-activity" data-nav="publishActivity" style="--pub-c1:#FFB347;--pub-c2:#FF9F43">
          <span class="pub-ico"><img class="pub-goose-icon" src="${QUICK_ASSET}goose-activity-v2.png" alt="" /></span>
          <div class="pub-card-main"><strong>素拓活动</strong><em>参加活动加分</em></div>
          <p>组织或分享活动 / 邀请同学参与</p>
          <i class="pub-arrow">›</i>
        </button>
        <button class="pub-card pub-c-shop" data-nav="merchantApply" style="--pub-c1:#A78BFA;--pub-c2:#FF7EC7">
          <span class="pub-ico"><img class="pub-goose-icon" src="${QUICK_ASSET}goose-nearby-v2.png" alt="" /></span>
          <div class="pub-card-main"><strong>周边推荐</strong><em>校园周边好店</em></div>
          <p>商家入驻推广 / 精准触达学生</p>
          <i class="pub-arrow">›</i>
        </button>
      </div>
      <button class="pub-link-card" data-nav="notices">
        <span class="pub-link-ico pub-link-shield"><img src="${icon('check-circle')}" alt="" /></span>
        <div class="pub-link-text"><strong>公告栏</strong><span>社区规范 · 平台公告 · 活动通知</span></div>
        <em class="pub-link-go">查看 ›</em>
      </button>
      <button class="pub-link-card" data-nav="drafts">
        <span class="pub-link-ico pub-link-folder"><img src="${icon('package')}" alt="" /></span>
        <div class="pub-link-text"><strong>草稿箱</strong><span>保存中 ${db.drafts.length} 条未发布内容</span></div>
        <em class="pub-link-go">查看草稿 ›</em>
      </button>
    </section>
  `;
}

function publishCard(route, title, tag, desc, src, type = '') {
  return `<button class="publish-card" data-nav="${route}" ${type ? `data-wall-type="${type}"` : ''}><strong>${title}</strong><em>${tag}</em><span>${desc}</span><b>›</b><img src="${src}" alt="" /></button>`;
}

function renderPublishWall() {
  const wt = state.params.wallType || '';
  const preset = { help: '求助', activity: '活动', confession: '表白', food: '美食', study: '学习', carpool: '拼车' }[wt] || '随手拍';
  const topics = ['随手拍', '表白', '求助', '拼车', '美食', '学习', '活动'];
  return `
    <section class="page page-form page-publish-wall">
      ${topBack('发布校园墙')}
      <form id="wallForm" class="pub-form" novalidate>
        <div class="pub-tip"><span>i</span><p>提交后进入统一审核，审核通过后展示到校园墙。</p></div>
        <div class="pub-field">
          <label>内容 <i class="req">*</i></label>
          <textarea name="content" maxlength="500" placeholder="分享校园新鲜事，记录此刻心情..." required>${draftVal('content')}</textarea>
        </div>
        <div class="pub-field">
          <label>选择话题</label>
          <div class="pub-topics">
            ${topics.map((t) => `<label class="pub-topic"><input type="radio" name="type" value="${t}" ${t === preset ? 'checked' : ''}/><span>${t}</span></label>`).join('')}
          </div>
        </div>
        <div class="pub-field">
          <label>添加图片</label>
          ${uploadControl('wall', '添加图片', 9)}
        </div>
        <div class="pub-field-row">
          <div class="pub-field"><label>定位</label><input name="location" value="${db.user.school}" /></div>
          <div class="pub-field"><label>校区</label><input name="campus" value="${db.user.grade}" /></div>
        </div>
        <div class="pub-anon-wrap">
          <label class="pub-anon"><input type="checkbox" name="anonymous" /><span class="pub-anon-label">🎭 匿名发布</span></label>
          <p class="pub-anon-hint">开启后，帖子将显示为「匿名树洞」，不会展示你的个人信息</p>
        </div>
        <div class="pub-form-actions">
          <button type="button" class="pub-btn-draft" data-save-draft="wall">存草稿</button>
          <button type="submit" class="pub-btn-submit">提交审核</button>
        </div>
      </form>
    </section>
  `;
}

function renderPublishProduct() {
  return `
    <section class="page page-form page-publish-product">
      ${topBack('发布闲置')}
      <form id="productForm" class="pub-form" novalidate>
        <div class="pub-tip"><span>i</span><p>诚信发布，请如实填写商品信息；审核通过后上架二手市场。</p></div>
        <div class="pub-field">
          <label>商品图片</label>
          ${uploadControl('product', '上传图片', 9)}
        </div>
        <div class="pub-field">
          <label>商品标题 <i class="req">*</i></label>
          <input name="title" placeholder="请输入商品标题（不超过30字）" maxlength="30" value="${draftVal('title')}" required />
        </div>
        <div class="pub-field-row">
          <div class="pub-field"><label>价格 <i class="req">*</i></label><input name="price" type="number" min="0" placeholder="¥" value="${draftVal('price')}" required /></div>
          <div class="pub-field"><label>成色</label><select name="成色 *">${conditions.slice(1).map((c) => `<option>${c}</option>`).join('')}</select></div>
        </div>
        <div class="pub-field-row">
          <div class="pub-field"><label>分类</label><select name="分类 *">${categories.slice(1).map((c) => `<option>${c}</option>`).join('')}</select></div>
          <div class="pub-field"><label>交易方式</label><select name="交易方式 *">${['自提', '邮寄', '自提 + 邮寄'].map((c) => `<option>${c}</option>`).join('')}</select></div>
        </div>
        <div class="pub-field"><label>取货地点</label><input name="location" placeholder="选择校区和取货地点" value="${draftVal('location')}" /></div>
        <div class="pub-field"><label>联系方式</label><input name="contact" placeholder="微信号或手机号" value="${draftVal('contact')}" /></div>
        <div class="pub-field">
          <label>商品描述 <i class="req">*</i></label>
          <textarea name="desc" maxlength="500" placeholder="请详细描述商品情况、使用感受、功能状况等信息..." required>${draftVal('desc')}</textarea>
        </div>
        <div class="pub-form-actions">
          <button type="button" class="pub-btn-draft" data-save-draft="product">存草稿</button>
          <button type="submit" class="pub-btn-submit">提交审核</button>
        </div>
      </form>
    </section>
  `;
}

function topBack(title) {
  return `<div class="detail-nav"><button data-back><img class="vector-icon" src="${icon('arrow-left')}" alt="" /></button><strong>${title}</strong><div class="wx-capsule"><span>•••</span><i></i><span>○</span></div></div>`;
}

function renderPublishActivity() {
  return `
    <section class="page page-form page-publish-activity">
      ${topBack('发布校园活动')}
      <form id="activityForm" class="pub-form" novalidate>
        <div class="pub-tip"><span>i</span><p>发布后进入统一审核队列，审核通过后展示到「素拓活动」页，报名参与可加分。</p></div>
        <div class="pub-field">
          <label>活动名称 <i class="req">*</i></label>
          <input name="title" placeholder="如：春日校园跑 · 一起撒野" maxlength="30" value="${draftVal('title')}" required />
        </div>
        <div class="pub-field-row">
          <div class="pub-field"><label>类别</label><select name="category">${['文体', '实践', '学术', '公益', '其他'].map((c) => `<option>${c}</option>`).join('')}</select></div>
          <div class="pub-field"><label>素拓分</label><select name="points">${[1, 2, 3, 4, 5].map((p) => `<option value="${p}"${p === 2 ? ' selected' : ''}>+${p} 分</option>`).join('')}</select></div>
        </div>
        <div class="pub-field"><label>人数上限</label><input name="capacity" type="number" min="0" placeholder="不限" value="${draftVal('capacity')}" /></div>
          <div class="pub-field-row">
          <div class="pub-field"><label>活动时间 <i class="req">*</i></label><input name="time" placeholder="如：周六 08:30" value="${draftVal('time')}" required /></div>
          <div class="pub-field"><label>活动地点 <i class="req">*</i></label><input name="location" placeholder="如：南区操场" value="${draftVal('location')}" required /></div>
        </div>
        <div class="pub-field">
          <label>活动描述 <i class="req">*</i></label>
          <textarea name="desc" maxlength="500" placeholder="活动亮点、参与方式、注意事项..." required>${draftVal('desc')}</textarea>
        </div>
        <div class="pub-field">
          <label>活动流程</label>
          <textarea name="process" maxlength="500" placeholder="如：1. 线上报名&#10;2. 按时到场签到&#10;3. 参与活动全程&#10;4. 完成打卡加分" rows="5"></textarea>
          <p class="pub-field-hint">填写活动各环节流程，让参与者提前了解</p>
        </div>
        <div class="pub-field">
          <label>添加封面图</label>
          ${uploadControl('activity', '上传活动封面', 1)}
        </div>
        <div class="pub-form-actions">
          <button type="button" class="pub-btn-draft" data-save-draft="activity">存草稿</button>
          <button type="submit" class="pub-btn-submit">提交审核</button>
        </div>
      </form>
    </section>
  `;
}

function field(label, name, placeholder, required = false, type = 'text') {
  return `<label class="field-line"><b>${label}</b><input type="${type}" name="${name}" placeholder="${placeholder}" ${required ? 'required' : ''}/></label>`;
}

function selectLine(label, options) {
  return `<div class="select-line"><b>${label}</b><div>${options.map((o, i) => `<label><input type="radio" name="${label}" value="${o}" ${i === 0 ? 'checked' : ''}/><span>${o}</span></label>`).join('')}</div></div>`;
}

function renderGuestProfile() {
  return `
    <section class="page page-profile page-profile-v3 page-profile-guest">
      <header class="profile-v3-hero">
        <div class="profile-v3-topbar"><strong>我的</strong>${timeThemeNode()}</div>
        <div class="profile-guest-card">
          <img src="${GOOSE}goose-badge.png" alt="欢迎登录的鹅同学" />
          <div><strong>登录校园圈</strong><p>登录后即可发布、点赞、收藏和管理你的内容</p></div>
          <button data-nav="login">立即登录</button>
        </div>
      </header>
      <div class="profile-v3-body">
        <section class="guest-benefits">
          <h3>鹅同学等你回来</h3>
          <div>
            <span><img src="${icon('house')}" alt="" /><strong>记录校园生活</strong></span>
            <span><img src="${icon('heart-fill')}" alt="" /><strong>收藏喜欢内容</strong></span>
            <span><img src="${icon('package')}" alt="" /><strong>发布校园闲置</strong></span>
          </div>
        </section>
        <div class="guest-auth-actions">
          <button class="guest-login-primary" data-nav="login" data-auth-entry="login">手机号登录</button>
          <button class="guest-register-secondary" data-nav="login" data-auth-entry="register">注册账号</button>
        </div>
        <p class="guest-auth-tip">游客可以继续浏览公开内容，需要互动时再登录。</p>
      </div>
    </section>
  `;
}

function renderProfile() {
  if (!db.user.loggedIn) return renderGuestProfile();
  const myPosts = db.wallPosts.filter((p) => p.user === db.user.name);
  const myApproved = myPosts.filter((p) => p.status === 'APPROVED');
  const myProducts = db.products.filter((p) => p.mine);
  const onSale = myProducts.filter((p) => p.productStatus === 'ON_SALE' || (!p.productStatus && p.mine));
  const gotLikes = myApproved.reduce((sum, p) => sum + p.likes, 0);
  const following = db.follows.filter((f) => f.followed).length;
  const unread = db.messages.filter((m) => m.unread).length;
  const likedCount = approvedPosts().filter((p) => p.liked).length;
  const mentionCount = db.mentions.length;
  const mentionUnread = db.mentions.filter((m) => m.unread).length;
  const replyCount = repliesToMe().length;
  const myCommentCount = db.comments.filter((c) => c.user === db.user.name).length;
  const pendingShip = db.orders.filter((o) => o.status === 'CREATED').length;
  const doneOrders = db.orders.filter((o) => o.status === 'COMPLETED').length;
  const dashboard = db.dashboardStats || {};
  const postTotal = dashboard.postCount ?? myPosts.length;
  const productTotal = dashboard.productCount ?? onSale.length;
  const likeTotal = dashboard.likeCount ?? gotLikes;
  const followTotal = dashboard.followCount ?? following;
  const pendingTotal = dashboard.pendingReviewCount || 0;
  const gooseAsset = (name) => `./assets/${name}`;
  const action = (route, title, desc, image, badge = 0) => `<button class="goose-dash-card" data-nav="${route}"><span><strong>${title}</strong><em>${desc}</em><i>›</i></span><img src="${gooseAsset(image)}" alt="" />${badge ? `<b>${badge}</b>` : ''}</button>`;
  return `<section class="page profile-dashboard-page">
    <header class="goose-dash-head"><h1>我的</h1><button data-nav="messages" aria-label="消息"><img src="${ICON_ASSET}envelope-simple.png" alt="" />${unread ? `<b>${unread}</b>` : ''}</button></header>
    <section class="goose-companion"><img src="${h(activeTheme.hero)}" alt="${h(activeTheme.greeting)}" /><div><strong>${h(activeTheme.greeting)}</strong><span>今天也去发现校园里的小美好吧</span><em>${activeTheme.clock}</em></div></section>
    <section class="goose-identity"><img src="${h(profileAvatarSrc(db.user.avatar))}" alt="我的头像" /><div><h2>${h(db.user.name)}</h2><p>${h(db.user.school)} · ${h(db.user.grade)}</p></div><button data-nav="profileEdit">编辑资料</button></section>
    <section class="goose-stats"><button data-nav="myPosts"><strong>${postTotal}</strong><span>帖子</span></button><button data-nav="myProducts"><strong>${productTotal}</strong><span>商品</span></button><button data-nav="myPosts" data-my-sort="hot"><strong>${likeTotal}</strong><span>获赞</span></button><button data-nav="myFollows"><strong>${followTotal}</strong><span>关注</span></button></section>
    <section class="goose-actions">
      ${action('myPosts','我的发布','帖子与商品','goose/goose-publish.png')}
      ${action('submissions','审核进度','查看处理状态','goose-dashboard/goose-review-transparent-v2-512.png',pendingTotal)}
      ${action('myFavorites','我的收藏','收藏的内容','goose/goose-success.png')}
      ${action('myTransactions','我的交易','商品与订单','ui/quick/goose-market-v2.png')}
      ${action('messages','我的消息','消息与通知','goose/goose-message.png',unread)}
      ${action('myHistory','浏览记录','看过的内容','ui/quick/goose-nearby-v2.png')}
      ${action('drafts','草稿箱','未发布内容','goose/goose-empty.png',db.drafts.length)}
      ${action('login','账号安全','安全与设置','goose/goose-security-transparent-v2-512.png')}
    </section>
    <section class="goose-service-band"><button data-nav="activities"><img src="${QUICK_ASSET}goose-activity-v2.png" alt="" /><span><strong>活动报名</strong><em>发现校园活动</em></span><b>去看看</b></button><button data-nav="merchantApply"><img src="${gooseAsset('goose-dashboard/goose-merchant-cutout.png')}" alt="" /><span><strong>商家入驻</strong><em>申请加入校园市场</em></span><b>${dashboard.merchantApplicationCount ? '查看申请' : '去申请'}</b></button></section>
  </section>`;
  return `
    <section class="page page-profile page-profile-v3">
      <header class="profile-v3-hero">
        <div class="profile-v3-topbar"><strong>我的</strong>${timeThemeNode()}<button class="home-v3-msg" data-nav="messages" aria-label="消息中心"><img src="${ICON_ASSET}envelope-simple.png" alt="" />${unread ? `<b>${unread}</b>` : ''}</button></div>
        <div class="profile-v3-user">
          <img class="profile-v3-avatar" src="${img(1)}" alt="我的头像" />
          <div class="profile-v3-id">
            <strong>${h(db.user.name)}</strong>
            <span class="pills"><em>学生</em><em>${h(db.user.school)} · ${h(db.user.grade)}</em></span>
            <p>分享校园生活，发现更多精彩～</p>
          </div>
          <button class="profile-v3-edit" data-nav="profileEdit">编辑资料</button>
        </div>
      </header>
      <div class="profile-v3-body">
        <section class="profile-stats">
          <button class="p-stat" data-nav="myPosts"><img src="${ICON_ASSET}note-pencil.png" alt="" /><strong>${myPosts.length}</strong><span>校园墙帖子</span></button>
          <button class="p-stat" data-nav="myProducts"><img src="${ICON_ASSET}package.png" alt="" /><strong>${onSale.length}</strong><span>在售商品</span></button>
          <button class="p-stat" data-nav="myPosts" data-my-sort="hot"><img src="${ICON_ASSET}heart-fill.png" alt="" /><strong>${gotLikes}</strong><span>获赞</span></button>
          <button class="p-stat" data-nav="myFollows"><img src="${ICON_ASSET}user.png" alt="" /><strong>${following}</strong><span>关注</span></button>
        </section>
        <section class="profile-quick-v2">
          ${profileQuick('myPosts', 'note-pencil.png', '我的发布', 0)}
          ${profileQuick('activities', 'check-circle.png', '素拓', 0)}
          ${profileQuick('myFavorites', 'star-fill.png', '我的收藏', 0)}
          ${profileQuick('myTransactions', 'shopping-bag-open.png', '我的交易', 0)}
          ${profileQuick('messages', 'envelope-simple.png', '我的消息', unread)}
          ${profileQuick('myHistory', 'clock-counter-clockwise.png', '浏览记录', 0)}
          ${profileQuick('drafts', 'package.png', '草稿箱', db.drafts.length)}
        </section>
        <section class="profile-group">
          <header class="block-head"><h3><i class="bh-ico"><img src="${ICON_ASSET}note-pencil.png" alt="" /></i>校园墙管理</h3><button data-nav="wall">全部帖子</button></header>
          <div class="manage-grid">
            ${manageTile('myPosts', 'note-pencil.png', '', '', '我的帖子', myPosts.length, 0)}
            ${manageTile('myComments', 'chat-circle.png', '', '', '评论与回复', myCommentCount + replyCount, 0)}
            ${manageTile('myLikes', 'heart-fill.png', '', '', '点赞的帖子', likedCount, 0)}
            ${manageTile('myMentions', 'envelope-simple.png', '', '', '提到我的', mentionCount, mentionUnread)}
            ${manageTile('merchantApply', 'check-circle.png', '', '', '商家入驻', db.dashboardStats?.merchantApplicationCount || 0, 0)}
          </div>
        </section>
        <section class="profile-group">
          <header class="block-head"><h3><i class="bh-ico"><img src="${ICON_ASSET}shopping-bag-open.png" alt="" /></i>二手交易管理</h3><button data-nav="myTransactions">我的交易</button></header>
          <div class="manage-grid">
            ${manageTile('myProducts', 'package.png', '', '', '我发布的', myProducts.length, 0)}
            ${manageTile('myOrders', 'shopping-bag-open.png', '', '', '我购买的', db.orders.length, 0)}
            ${manageTileOrder('share-network.png', '', '', '待发货', pendingShip)}
            ${manageTileOrder('check-circle-fill.png', '', '', '已完成', doneOrders)}
          </div>
        </section>
        <button class="profile-vip-v2" data-nav="login">
          <span class="vip-crown"><img src="${GOOSE}goose-badge.png" alt="" /></span>
          <span class="vip-text"><strong>校园圈会员 · 专享权益</strong><span>专属标识 · 发布置顶 · 更多福利</span></span>
          <span class="vip-btn">立即开通</span>
        </button>
      </div>
    </section>
  `;
}

function profileQuick(route, icon, label, badge) {
  return `<button class="pq-tile" data-nav="${route}"><span class="pq-ico"><img src="${ICON_ASSET}${icon}" alt="" /></span><strong>${label}</strong>${badge ? `<b>${badge}</b>` : ''}</button>`;
}

function manageTile(route, icon, c1, c2, label, count, dot) {
  return `<button class="mg-tile" data-nav="${route}"><span class="mg-ico"><img src="${ICON_ASSET}${icon}" alt="" /></span><strong>${label}</strong><b>${count}</b>${dot ? '<i class="mg-dot"></i>' : ''}</button>`;
}

function manageTileOrder(icon, c1, c2, label, count) {
  const tab = label === '待发货' ? 'CREATED' : 'COMPLETED';
  return `<button class="mg-tile" data-nav="myOrders" data-order-tab="${tab}"><span class="mg-ico"><img src="${ICON_ASSET}${icon}" alt="" /></span><strong>${label}</strong><b>${count}</b></button>`;
}

function profileStat(num, label) {
  return `<div><strong>${num}</strong><span>${label}</span></div>`;
}

function profileEntry(navTarget, icon, label, badge = 0) {
  const route = navTarget === 'messages' ? 'messages' : navTarget === 'orders' ? 'market' : navTarget === 'drafts' ? 'drafts' : navTarget === 'myPosts' ? 'wall' : navTarget === 'favorites' ? 'search' : 'profile';
  return `<button data-nav="${route}"><span>${icon}${badge ? `<b>${badge}</b>` : ''}</span><em>${label}</em></button>`;
}

function manageItem(label, num, icon = '项') {
  const route = label.includes('评论') || label.includes('提到') ? 'messages' : label.includes('二手') || label.includes('购买') || label.includes('发货') || label.includes('完成') ? 'market' : 'wall';
  return `<button data-nav="${route}"><span>${icon}</span><em>${label}</em><b>${num}</b></button>`;
}

function renderDrafts() {
  const tab = state.draftTab || '全部';
  const typeMap = {
    wall: { icon: 'wall', label: '校园墙', route: 'publishWall', c1: '#7DD3FC', c2: '#7B61FF' },
    product: { icon: 'shopping-bag-open', label: '二手商品', route: 'publishProduct', c1: '#6EE7B7', c2: '#34D399' },
    activity: { icon: 'note-pencil', label: '素拓活动', route: 'publishActivity', c1: '#FFB347', c2: '#FF9F43' },
    merchant: { icon: 'map-pin', label: '商家入驻', route: 'merchantApply', c1: '#A78BFA', c2: '#FF7EC7' }
  };
  const list = tab === '全部' ? db.drafts : db.drafts.filter((d) => d.type === tab);
  const draftRow = (d) => {
    const t = typeMap[d.type] || typeMap.wall;
    return `
      <article class="draft-item" data-stagger>
        <span class="draft-type-icon" style="background:linear-gradient(135deg,${t.c1}22,${t.c2}33)"><img src="${icon(t.icon)}" alt="" /></span>
        <div class="draft-item-body">
          <strong>${h(d.title)}</strong>
          <span class="draft-type-label">${t.label}草稿 · ${h(d.time || '刚刚')}</span>
          <p>${h(d.summary || '继续编辑这条未发布内容')}</p>
        </div>
        <footer>
          <button data-open-draft="${d.id}">继续编辑</button>
          <button data-delete-draft="${d.id}">删除</button>
        </footer>
      </article>
    `;
  };
  return `
    <section class="page page-drafts">
      ${topBack('草稿箱')}
      <div class="draft-tabs">
        ${['全部', 'wall', 'product', 'activity', 'merchant'].map((t) => {
          const label = t === '全部' ? '全部' : typeMap[t].label;
          return `<button class="${tab === t ? 'active' : ''}" data-draft-tab="${t}">${label}${t === '全部' && db.drafts.length ? ` (${db.drafts.length})` : ''}</button>`;
        }).join('')}
      </div>
      <div class="draft-list">
        ${list.map(draftRow).join('') || empty('草稿箱还是空的，去发布点什么吧～')}
      </div>
      <button class="primary-bottom" data-nav="publish">去发布 ›</button>
    </section>
  `;
}

function renderPostDetail() {
  const p = db.wallPosts.find((item) => item.id === Number(state.params.id)) || approvedPosts()[0];
  if (!p) return `<section class="page page-sub">${topBack('帖子详情')}<div class="sub-list">${empty('帖子不存在或已下架')}</div></section>`;
  return `
    <section class="page page-detail page-post-detail-ref">
      <div class="detail-ref-nav">
        <button data-back><img class="vector-icon" src="${icon('arrow-left')}" alt="" /></button>
        <strong>校园墙帖子详情</strong>
        <div class="wx-capsule"><span>•••</span><i></i><span>○</span></div>
      </div>
      <article class="detail-ref-card">
        <div class="detail-ref-user">
          ${p.anonymous ? '<span class="anon-avatar">🎭</span>' : `<img src="${p.avatar}" alt="" />`}
          <div>
            <h2>${h(p.user)} ${p.anonymous ? '' : '<em>Lv.3</em>'}</h2>
            <span>${p.anonymous ? '匿名用户 · 身份已隐藏' : '计算机学院 · 软件工程22级'}</span>
            <span>${h(p.time)} 发布于 <b>校园墙</b></span>
          </div>
          ${p.anonymous ? '' : `<button data-follow-user="${p.id}">+ 关注</button>`}
        </div>
        <div class="detail-ref-tag"># ${h(p.tag)}</div>
        <p>${h(p.content)}</p>
        ${p.images.length ? `<div class="detail-ref-gallery">${p.images.slice(0, 3).map((src) => `<img src="${src}" alt="" />`).join('')}</div><div class="detail-ref-dots">${p.images.slice(0, 3).map((_, i) => `<i class="${i === 0 ? 'active' : ''}"></i>`).join('')}</div>` : ''}
        <div class="detail-ref-location"><span>● ${h(p.location)}</span><em>浏览 ${p.viewCount || 0}</em></div>
        <div class="detail-ref-actions">
          <button class="${p.liked ? 'liked' : ''}" data-like-post="${p.id}">赞 ${p.likes}</button>
          <button data-focus-comment>评 ${p.comments}</button>
          <button data-share>转 ${p.shares}</button>
        </div>
      </article>
      ${renderDetailComments(p.id)}
      <section class="related-ref-card">
        <div><strong>相关话题</strong><button data-nav="search">更多话题 ›</button></div>
        <main>
          <button data-keyword="校园风景"><span># 记录一下今天的校园</span><em>2.3万浏览 · 1263讨论</em><img src="${wallAsset('scene1')}" alt="" /></button>
          <button data-keyword="晚霞"><span># 校园最美晚霞</span><em>1.6万浏览 · 892讨论</em><img src="${wallAsset('scene6')}" alt="" /></button>
        </main>
      </section>
    </section>
    <div class="detail-ref-bottom">
      <input id="commentInput" placeholder="${state.replyTarget ? `回复 ${state.replyTarget.user}` : '说点什么...'}" />
      <button class="${p.liked ? 'liked' : ''}" data-like-post="${p.id}">赞<span>点赞</span></button>
      <button data-focus-comment>评<span>评论</span></button>
      <button data-share>转<span>转发</span></button>
      <button class="send-mini" data-send-comment="post" data-id="${p.id}">发送</button>
    </div>
  `;
}

function renderDetailComments(postId) {
  const all = db.comments.filter((c) => c.target === 'post' && c.targetId === postId);
  const roots = all.filter((c) => !c.parentId);
  const replies = (id) => all.filter((c) => c.parentId === id);
  return `
    <section class="comment-ref-card">
      <div class="comment-ref-head"><strong>全部评论（${all.length}）</strong><button>默认排序</button></div>
      ${roots.map((c, i) => `
        <article class="comment-ref-item">
          <img src="${i % 2 ? img(5) : img(8)}" alt="" />
          <div>
            <header><strong>${h(c.user)}</strong><em>Lv.${(i % 3) + 1}</em><span>${['外国语学院 · 英语21级', '计算机学院 · 软件工程21级', '经济管理学院 · 会计学22级'][i % 3]}</span></header>
            <p>${h(c.text)}</p>
            <footer><span>04-28 18:${42 + i}</span><button data-reply="${c.id}">回复</button></footer>
            ${replies(c.id).map((r) => `<section><b>${h(r.user)}</b><p>${h(r.text)}</p><button data-reply="${r.id}">回复</button></section>`).join('')}
          </div>
          <button class="${c.liked ? 'liked' : ''}" data-like-comment="${c.id}">赞 ${c.likes}</button>
        </article>
      `).join('') || empty('还没有评论，快来抢沙发')}
      <button class="all-comments-ref" data-focus-comment>查看全部评论 ›</button>
    </section>
  `;
}

function renderProductDetail() {
  const p = db.products.find((item) => item.id === Number(state.params.id)) || db.products[0];
  if (!p) return `<section class="page page-sub">${topBack('商品详情')}<div class="sub-list">${empty('商品不存在或已下架')}</div></section>`;
  const related = db.products.filter((x) => x.id !== p.id && x.productStatus !== 'SOLD' && x.productStatus !== 'PENDING' && x.productStatus !== 'REJECTED').slice(0, 3);
  const descText = state.expandedDesc ? p.desc : `${p.desc.slice(0, 92)}${p.desc.length > 92 ? '...' : ''}`;
  return `
    <section class="page page-product-detail-ref">
      <div class="detail-ref-sky" aria-hidden="true"></div>
      <header class="product-detail-nav">
        <button data-back aria-label="返回"><img class="vector-icon" src="${icon('arrow-left')}" alt="" /></button>
        <strong>二手商品详情</strong>
        <div>
          <button data-share aria-label="分享">分享</button>
          <div class="wx-capsule"><span>•••</span><i></i><span>○</span></div>
        </div>
      </header>
      <section class="product-detail-hero">
        <img src="${p.images?.[0] || p.image}" alt="" />
        <div class="hero-dots">${(p.images || [p.image]).slice(0, 5).map((_, index) => `<i class="${index === 0 ? 'active' : ''}"></i>`).join('')}</div>
        <em>1/${Math.max((p.images || []).length, 1)}</em>
      </section>
      <section class="detail-price-ref">
        <div class="detail-title-row">
          <h1>${h(p.title)}</h1>
          <button class="${p.liked ? 'active' : ''}" data-fav-product="${p.id}"><img class="vector-icon" src="${icon(p.liked ? 'star-fill' : 'star')}" alt="" />${p.liked ? '已收藏' : '收藏'}</button>
        </div>
        <div class="detail-price-line"><strong>¥${p.price}</strong><del>¥${p.originalPrice}</del><em>${h(p.condition)}</em></div>
        <div class="detail-tags-ref"><span>平台验货</span><span>7天无理由</span></div>
        <footer><span>${h(p.time || '2小时前发布')}</span><span>${p.viewCount || 0}浏览</span><span>${h(p.location)}</span></footer>
      </section>
      <section class="detail-card-ref desc-ref">
        <h2>商品描述</h2>
        <p>${h(descText)}</p>
        <button data-expand-desc>${state.expandedDesc ? '收起' : '展开'}</button>
      </section>
      <section class="detail-card-ref params-ref">
        <h2>商品参数</h2>
        <dl>${(p.specs || [['分类', p.category], ['成色', p.condition], ['交易方式', p.tradeMethod], ['地点', p.location]]).map(([k, v]) => `<dt>${h(k)}</dt><dd>${h(v)}</dd>`).join('')}</dl>
        <button data-filter-open>查看全部参数 <img class="vector-icon" src="${icon('caret-right')}" alt="" /></button>
      </section>
      ${state.showFilter ? `
      <div class="params-sheet-mask" data-filter-close>
        <div class="params-sheet">
          <header><strong>全部参数</strong><button data-filter-close><img class="vector-icon icon-close" src="${icon('plus')}" alt="" /></button></header>
          <dl class="params-full-list">
            ${(p.specs || [['分类', p.category], ['成色', p.condition], ['交易方式', p.tradeMethod], ['地点', p.location]]).map(([k, v]) => `<div class="params-row"><dt>${h(k)}</dt><dd>${h(v)}</dd></div>`).join('')}
            <div class="params-row"><dt>发布时间</dt><dd>${h(p.time || '2小时前')}</dd></div>
            <div class="params-row"><dt>浏览量</dt><dd>${p.viewCount || 0} 次</dd></div>
            <div class="params-row"><dt>卖家</dt><dd>${h(p.seller)}</dd></div>
            <div class="params-row"><dt>所在地</dt><dd>${h(p.location)}</dd></div>
          </dl>
        </div>
      </div>
      ` : ''}
      <section class="seller-ref-card">
        <img src="${p.sellerAvatar || img(2)}" alt="" />
        <div>
          <strong>${h(p.seller)} <em>V3</em></strong>
          <p><span>信用极好</span><span>累计交易 ${db.products.filter((x) => x.seller === p.seller && x.productStatus === 'SOLD').length} 笔</span></p>
          <small>2小时前来过　回复率 98%</small>
        </div>
        <button data-nav="myTransactions">查看交易</button>
      </section>
      <section class="related-ref-products">
        <header><strong>相关推荐</strong><button data-nav="market">查看更多 <img class="vector-icon" src="${icon('caret-right')}" alt="" /></button></header>
        <div>${related.map((item) => `
          <article data-open-product="${item.id}">
            <img src="${item.image}" alt="" />
            <strong>${h(item.title)}</strong>
            <em>${h(item.condition)}</em>
            <b>¥${item.price}</b>
          </article>
        `).join('')}</div>
      </section>
      ${renderComments('product', p.id)}
    </section>
    <div class="product-comment-dock">
      <input id="commentInput" placeholder="${state.replyTarget ? `回复 ${state.replyTarget.user}` : '给卖家或同学留言...'}" />
      <button data-send-comment="product" data-id="${p.id}">发送</button>
    </div>
    <div class="product-action-dock">
      <button data-fav-product="${p.id}">${p.liked ? '已藏' : '收藏'}<span>收藏</span></button>
      <button data-focus-comment>评<span>私信</span></button>
      <button class="outline" data-contact="${p.id}">聊一聊</button>
      <button class="buy" data-buy-product="${p.id}">立即购买</button>
    </div>
  `;
}

function renderComments(target, targetId) {
  const roots = db.comments.filter((c) => c.target === target && c.targetId === targetId && !c.parentId);
  const replies = (id) => db.comments.filter((c) => c.parentId === id);
  return `
    <section class="comment-card">
      <div class="section-head"><strong>全部评论（${db.comments.filter((c) => c.target === target && c.targetId === targetId).length}）</strong><button>默认排序</button></div>
      ${roots.map((c) => `
        <article class="comment-item">
          <img src="${img(8)}" /><div><strong>${h(c.user)}</strong><p>${h(c.text)}</p><span>04-28 · <button data-reply="${c.id}">回复</button></span>${replies(c.id).map((r) => `<div class="reply"><b>${h(r.user)}</b><p>${h(r.text)}</p></div>`).join('')}</div><button class="${c.liked ? 'liked' : ''}" data-like-comment="${c.id}">赞 ${c.likes}</button>
        </article>
      `).join('') || empty('还没有评论，快来抢沙发')}
    </section>
  `;
}

function renderMessages() {
  const all = db.messages;
  const tab = state.msgTab;
  const list = tab === 'all' ? all : all.filter((m) => m.type === tab);
  const count = (t) => all.filter((m) => m.type === t && m.unread).length;
  const totalUnread = all.filter((m) => m.unread).length;
  const cats = [
    { key: 'like', icon: 'heart-fill.png', label: '赞和收藏' },
    { key: 'comment', icon: 'chat-circle.png', label: '评论' },
    { key: 'mention', icon: 'envelope-simple.png', label: '提到我' },
    { key: 'system', icon: 'bell.png', label: '系统通知' }
  ];
  const msgRow = (m) => `
    <article class="msg-row ${m.unread ? 'msg-unread' : ''}" data-msg-read="${m.id}">
      <span class="msg-avatar-wrap"><img class="msg-avatar" src="${m.avatar || `${GOOSE}goose-message.png`}" alt="" /><i><img src="${ICON_ASSET}envelope-simple.png" alt="" /></i></span>
      <div class="msg-body">
        <div class="msg-head"><strong>${h(m.user)}</strong><time>${h(m.time)}</time></div>
        <p class="msg-title">${h(m.title)}</p>
        <p class="msg-content">${h(m.content)}</p>
      </div>
      ${m.unread ? '<span class="msg-dot"></span>' : ''}
    </article>
  `;
  return `
    <section class="page page-messages-v2">
      <header class="msg-v2-header">
        <button data-back aria-label="返回"><img src="${ICON_ASSET}arrow-left.png" alt="" /></button>
        <strong>消息中心</strong>
        <button class="msg-read-all" data-msg-read-all>全部已读</button>
      </header>
      <div class="msg-cats" data-stagger>
        <button class="msg-cat ${tab === 'all' ? 'active' : ''}" data-msg-tab="all">
          <span class="msg-cat-ico"><img src="${ICON_ASSET}list-bullets.png" alt="" /></span>
          <strong>全部</strong>
        </button>
        ${cats.map((c) => `
          <button class="msg-cat ${tab === c.key ? 'active' : ''}" data-msg-tab="${c.key}">
            <span class="msg-cat-ico"><img src="${ICON_ASSET}${c.icon}" alt="" /></span>
            <strong>${c.label}</strong>
            ${count(c.key) ? `<b>${count(c.key)}</b>` : ''}
          </button>
        `).join('')}
      </div>
      <div class="msg-list">
        ${list.map(msgRow).join('') || empty('暂无消息')}
      </div>
      ${totalUnread ? `<p class="msg-unread-hint">${totalUnread} 条未读消息</p>` : `<p class="msg-unread-hint read"><img src="${ICON_ASSET}check-circle-fill.png" alt="" />全部已读</p>`}
    </section>
  `;
}

function renderSearch() {
  const q = state.searchKeyword.trim().toLowerCase();
  const posts = approvedPosts().filter((p) => !q || `${p.content} ${p.tag} ${p.user}`.toLowerCase().includes(q));
  const products = db.products.filter((p) => (!q || `${p.title} ${p.desc} ${p.category}`.toLowerCase().includes(q)) && p.productStatus !== 'PENDING' && p.productStatus !== 'REJECTED');
  return `
    <section class="page page-search">
      <div class="search-top"><button data-back aria-label="返回"><img src="${ICON_ASSET}arrow-left.png" alt="" /></button><label><img src="${ICON_ASSET}magnifying-glass.png" alt="" /><input id="globalSearch" value="${h(state.searchKeyword)}" placeholder="搜索键盘、八卦、失物招领..." /></label><button data-do-search><img src="${ICON_ASSET}magnifying-glass.png" alt="" />搜索</button></div>
      <div class="search-tabs">${['all', 'post', 'product'].map((t) => `<button class="${state.searchType === t ? 'active' : ''}" data-search-type="${t}">${t === 'all' ? '全部' : t === 'post' ? '帖子' : '商品'}</button>`).join('')}</div>
      <div class="hot-keywords">${['键盘', '八卦', '失物招领', '二手教材', '饭搭子'].map((k) => `<button data-keyword="${k}">#${k}</button>`).join('')}</div>
      <div class="search-results">
        ${(state.searchType !== 'product' ? posts.map(renderPostCard).join('') : '')}
        ${(state.searchType !== 'post' ? `<div class="product-grid">${products.map(renderProductCard).join('')}</div>` : '')}
        ${!posts.length && !products.length ? empty('没有搜索到内容') : ''}
      </div>
    </section>
  `;
}

function renderReview() {
  return `<section class="page page-review">${topBack('审核入口已迁移')}<div class="review-pc-only"><img src="${GOOSE}goose-success.png" alt="" /><h2>审核仅在 PC 管理后台进行</h2><p>帖子、商品、活动、商家与评论均使用数据库中的同一条审核队列，普通用户端只显示自己的审核进度和驳回原因。</p><button data-open-admin>打开 PC 管理后台</button></div></section>`;
  const type = state.reviewType || 'post';
  const status = state.reviewStatus;
  let list = [];
  let reviewKey = '';
  if (type === 'post') {
    list = db.wallPosts.filter((p) => p.status === status);
    reviewKey = 'post';
  } else if (type === 'product') {
    list = db.products.filter((p) => {
      if (status === 'PENDING') return p.productStatus === 'PENDING';
      if (status === 'REJECTED') return p.productStatus === 'REJECTED';
      return p.productStatus === 'ON_SALE' || (!p.productStatus && p.mine !== false);
    });
    reviewKey = 'product';
  } else if (type === 'merchant') {
    list = db.merchantApplications.filter((a) => (a.status || 'APPROVED') === status);
    reviewKey = 'merchant';
  } else {
    list = db.activities.filter((a) => (a.reviewStatus || 'APPROVED') === status);
    reviewKey = 'activity';
  }
  const pendingPosts = db.wallPosts.filter((p) => p.status === 'PENDING').length;
  const pendingProducts = db.products.filter((p) => p.productStatus === 'PENDING').length;
  const pendingActivities = db.activities.filter((a) => a.reviewStatus === 'PENDING').length;
  const pendingMerchants = db.merchantApplications.filter((a) => a.status === 'PENDING').length;
  const totalCount = pendingPosts + pendingProducts + pendingActivities + pendingMerchants;
  const reviewCard = (item, type) => {
    if (type === 'post') {
      return `<article class="review-card"><div class="post-head"><img src="${item.avatar || img(2)}" /><div><strong>${h(item.user)}</strong><span>${h(item.time)}</span></div><em>${h(item.tag)}</em></div><p>${h(item.content)}</p><div class="review-actions"><button data-review-approve="${type}:${item.id}">通过</button><button data-review-reject="${type}:${item.id}">拒绝</button></div></article>`;
    }
    if (type === 'product') {
      return `<article class="review-card"><div class="post-head"><img src="${item.image || productAsset('storage')}" /><div><strong>${h(item.seller)}</strong><span>¥${item.price} · ${h(item.condition || '9成新')}</span></div><em>${h(item.category)}</em></div><p><strong>${h(item.title)}</strong> — ${h(item.desc)}</p><div class="review-actions"><button data-review-approve="${type}:${item.id}">通过上架</button><button data-review-reject="${type}:${item.id}">拒绝</button></div></article>`;
    }
    if (type === 'merchant') {
      return `<article class="review-card"><div class="post-head"><img src="${item.logo || img(2)}" style="width:36px;height:36px;border-radius:10px;object-fit:cover" /><div><strong>${h(item.shopName)}</strong><span>${h(item.contact)} · ${h(item.phone)}</span></div><em>${h(item.category)}</em></div><p><strong>${h(item.address)}</strong>${item.promo ? ` · 促销：${h(item.promo)}` : ''} — ${h(item.desc)}</p><div class="review-actions"><button data-review-approve="${type}:${item.id}">通过入驻</button><button data-review-reject="${type}:${item.id}">拒绝</button></div></article>`;
    }
    return `<article class="review-card"><div class="post-head"><img src="${item.organizerAvatar || img(2)}" /><div><strong>${h(item.organizer)}</strong><span>${h(item.time)}</span></div><em>+${item.points || 0} 素拓</em></div><p><strong>${h(item.title)}</strong> — ${h(item.desc)}</p><div class="review-actions"><button data-review-approve="${type}:${item.id}">通过发布</button><button data-review-reject="${type}:${item.id}">拒绝</button></div></article>`;
  };
  return `
    <section class="page page-review">
      ${topBack('审核管理')}
      ${totalCount ? `<p class="review-summary">待审核 ${totalCount} 条内容（帖子 ${pendingPosts} · 商品 ${pendingProducts} · 活动 ${pendingActivities} · 商家 ${pendingMerchants}）</p>` : ''}
      <div class="review-type-tabs">
        <button class="${type === 'post' ? 'active' : ''}" data-review-type="post">帖子${pendingPosts ? ` (${pendingPosts})` : ''}</button>
        <button class="${type === 'product' ? 'active' : ''}" data-review-type="product">商品${pendingProducts ? ` (${pendingProducts})` : ''}</button>
        <button class="${type === 'activity' ? 'active' : ''}" data-review-type="activity">活动${pendingActivities ? ` (${pendingActivities})` : ''}</button>
        <button class="${type === 'merchant' ? 'active' : ''}" data-review-type="merchant">商家${pendingMerchants ? ` (${pendingMerchants})` : ''}</button>
      </div>
      <div class="review-tabs">${['PENDING', 'APPROVED', 'REJECTED'].map((s) => `<button class="${state.reviewStatus === s ? 'active' : ''}" data-review-status="${s}">${s === 'PENDING' ? '待审核' : s === 'APPROVED' ? '已通过' : '已拒绝'}</button>`).join('')}</div>
      <div class="review-list">${list.map((item) => reviewCard(item, reviewKey)).join('') || empty('暂无审核内容')}</div>
    </section>
  `;
}

function renderLogin() {
  if (db.user.loggedIn) {
    return `
      <section class="page page-login">
        ${topBack('账号与安全')}
        <div class="login-card account-ready-card"><img src="${GOOSE}goose-success.png" alt="已登录" /><h1>${h(db.user.name)}</h1><p>当前账号已登录，可以正常使用互动和发布功能。</p><button data-nav="profile">返回个人中心</button><button class="auth-secondary-button" data-preview-logout>退出登录</button></div>
      </section>
    `;
  }
  const registering = state.authMode === 'register';
  return `
    <section class="page page-login">
      ${topBack(registering ? '注册账号' : '手机号登录')}
      <div class="login-card auth-login-card">
        <img src="${GOOSE}goose-message.png" alt="欢迎登录的鹅同学" />
        <h1>${registering ? '加入校园圈' : '欢迎回来'}</h1>
        <p>${registering ? '注册后即可发布校园动态与闲置好物' : '登录后继续刚才的校园探索'}</p>
        <div class="auth-mode-tabs"><button class="${!registering ? 'active' : ''}" data-preview-auth-mode="login">登录</button><button class="${registering ? 'active' : ''}" data-preview-auth-mode="register">注册</button></div>
        <form id="previewAuthForm" class="preview-auth-form">
          <label><span>手机号</span><input id="previewPhone" name="phone" inputmode="numeric" maxlength="11" placeholder="请输入 11 位手机号" autocomplete="tel" /></label>
          ${registering ? `<label><span>短信验证码</span><div class="auth-code-row"><input name="code" inputmode="numeric" maxlength="6" placeholder="请输入验证码" /><button type="button" data-send-preview-code>获取验证码</button></div></label>` : ''}
          <label><span>密码</span><input name="password" type="password" minlength="8" maxlength="20" placeholder="请输入 8-20 位密码" autocomplete="${registering ? 'new-password' : 'current-password'}" /></label>
          ${registering ? `<label><span>确认密码</span><input name="confirmPassword" type="password" minlength="8" maxlength="20" placeholder="请再次输入密码" autocomplete="new-password" /></label><label class="auth-agreement"><input name="agreement" type="checkbox" /><span>我已阅读并同意《用户协议》和《隐私政策》</span></label>` : '<button type="button" class="auth-text-link" data-preview-auth-mode="register">没有账号？立即注册</button>'}
          <button class="auth-submit-button" type="submit">${registering ? '注册并登录' : '登录'}</button>
        </form>
        <small class="auth-server-hint">${state.apiBase ? `本地预览连接：${h(state.apiBase)}` : '公开预览接口：同源演示数据'}</small>
      </div>
    </section>
  `;
}

function empty(text) {
  return `<div class="empty"><img src="${GOOSE}goose-empty.png" alt="寻找内容的鹅同学" /><strong>${h(text)}</strong><span>换个条件试试看</span></div>`;
}

/* ================= 个人中心：子页面 ================= */

function renderProfileEdit() {
  if (!db.user.loggedIn) return renderGuestProfile();
  const grades = ['大一', '大二', '大三', '大四', '大五', '研一', '研二', '研三', '博士', '其他'];
  const preferences = ['校园生活', '学习互助', '二手好物', '运动健身', '摄影记录', '美食探店', '社团活动', '志愿公益'];
  const gooseAvatars = ['goose-badge.png', 'goose-success.png', 'goose-message.png', 'goose-publish.png'];
  return `
    <section class="page page-sub page-profile-edit">
      ${subHeader('编辑资料')}
      <form id="profileEditForm" class="profile-edit-form">
        <section class="profile-edit-avatar-card">
          <div class="profile-edit-avatar-wrap">
            <img id="profileAvatarPreview" src="${h(profileAvatarSrc(db.user.avatar))}" alt="当前头像" />
            <label for="profileAvatarFile">上传头像</label>
            <input id="profileAvatarFile" type="file" accept="image/jpeg,image/png,image/webp" hidden />
            <input id="profileAvatarValue" type="hidden" name="avatarUrl" value="${h(db.user.avatar)}" />
          </div>
          <div><strong>你的校园头像</strong><span>可上传照片，也可以选择一只鹅伙伴</span></div>
        </section>
        <section class="profile-avatar-presets" aria-label="鹅伙伴头像">
          ${gooseAvatars.map((name) => `<button type="button" data-avatar-preset="/assets/goose/${name}" class="${db.user.avatar === `/assets/goose/${name}` ? 'active' : ''}"><img src="./assets/goose/${name}" alt="鹅伙伴头像" /></button>`).join('')}
        </section>
        <section class="profile-edit-fields">
          <label><span>昵称</span><input name="nickname" maxlength="30" value="${h(db.user.name)}" placeholder="填写你的昵称" required /></label>
          <label><span>学校</span><input name="school" maxlength="60" value="${h(db.user.school)}" placeholder="请输入或添加学校名称" /></label>
          <label><span>年级</span><select name="grade"><option value="">请选择年级</option>${grades.map((grade) => `<option value="${grade}" ${db.user.grade === grade ? 'selected' : ''}>${grade}</option>`).join('')}</select></label>
        </section>
        <section class="profile-preference-card">
          <header><div><strong>我的喜好</strong><span>用于优化内容推荐，最多选择 6 项</span></div><img src="${GOOSE}goose-success.png" alt="鹅伙伴" /></header>
          <div class="profile-preference-grid">${preferences.map((label) => `<label><input type="checkbox" name="preferences" value="${label}" ${db.user.preferences.includes(label) ? 'checked' : ''} /><span>${label}</span></label>`).join('')}</div>
        </section>
        <button class="profile-save-button" type="submit">保存资料</button>
      </form>
    </section>`;
}

function subHeader(title, extra = '') {
  return `<div class="detail-nav sub-nav"><button data-back aria-label="返回"><img class="vector-icon" src="${icon('arrow-left')}" alt="" /></button><strong>${title}</strong>${extra}<div class="wx-capsule"><span>•••</span><i></i><span>○</span></div></div>`;
}

function pillTabs(pairs, activeKey, attr) {
  return `<div class="tabs-pill">${pairs.map((pair) => `<button class="${String(pair[0]) === String(activeKey) ? 'active' : ''}" data-${attr}="${pair[0]}">${pair[1]}</button>`).join('')}</div>`;
}

function repliesToMe() {
  const myIds = db.comments.filter((c) => c.user === db.user.name).map((c) => c.id);
  return db.comments.filter((c) => c.parentId && myIds.includes(c.parentId) && c.user !== db.user.name);
}

function pushHistory(type, refId) {
  if (!refId) return;
  db.history = db.history.filter((x) => !(x.type === type && x.refId === refId));
  db.history.unshift({ id: Date.now(), type, refId, time: '刚刚' });
  if (db.history.length > 30) db.history.length = 30;
}

function renderMyPosts() {
  const mine = db.wallPosts.filter((p) => p.user === db.user.name);
  const list = state.myPostsSort === 'hot' ? mine.slice().sort((a, b) => b.likes - a.likes) : mine;
  return `
    <section class="page page-sub">
      ${subHeader('我的帖子')}
      ${pillTabs([['latest', '最新发布'], ['hot', '最多点赞']], state.myPostsSort, 'my-sort')}
      <div class="sub-list">
        ${list.map(renderMyPostRow).join('') || empty('还没有发布过帖子')}
      </div>
      ${list.length ? '' : '<button class="sub-cta" data-nav="publishWall">去发布第一条动态 ›</button>'}
    </section>
  `;
}

function renderSubmissions() {
  const typeNames = { post: '校园墙', product: '二手商品', activity: '校园活动', merchant: '商家入驻' };
  const statusNames = { PENDING: '待审核', APPROVED: '已通过', REJECTED: '已驳回', OFFLINE: '已下架', DELETED: '已删除' };
  const list = db.submissions || [];
  return `
    <section class="page page-sub">
      ${subHeader('审核进度')}
      <div class="sub-list submission-list">
        ${list.map((item) => {
          const statusClass = item.status === 'APPROVED' ? 'st-ok' : item.status === 'PENDING' ? 'st-wait' : 'st-no';
          const cover = Array.isArray(item.images) ? item.images[0] : '';
          return `<article class="my-row submission-row">
            ${cover ? `<img class="row-cover" src="${h(cover)}" alt="" />` : ''}
            <div class="my-row-main">
              <p><strong>${h(item.title || typeNames[item.contentType] || '投稿')}</strong></p>
              <p>${h(item.summary || '')}</p>
              <div class="my-row-meta"><span>${h(typeNames[item.contentType] || '投稿')}</span><span>${h(relativeTime(item.createdAt))}</span><em class="st-pill ${statusClass}">${h(statusNames[item.status] || item.statusLabel || item.status)}</em></div>
              ${item.rejectReason ? `<blockquote>驳回原因：${h(item.rejectReason)}</blockquote>` : ''}
            </div>
          </article>`;
        }).join('') || empty('还没有提交过内容')}
      </div>
    </section>`;
}

function renderMyPostRow(p) {
  const statusPill = p.status === 'APPROVED'
    ? '<em class="st-pill st-ok">已发布</em>'
    : p.status === 'PENDING' ? '<em class="st-pill st-wait">审核中</em>' : '<em class="st-pill st-no">未通过</em>';
  return `
    <article class="my-row" data-open-post="${p.id}">
      <div class="my-row-main">
        <p>${h(p.content)}</p>
        <div class="my-row-meta"><span>${h(p.time)}</span><span>赞 ${p.likes}</span><span>评 ${p.comments}</span>${statusPill}</div>
      </div>
      ${p.images && p.images[0] ? `<img class="row-cover" src="${p.images[0]}" alt="" />` : ''}
      <button class="my-row-del" data-del-post="${p.id}" aria-label="删除帖子">✕</button>
    </article>
  `;
}

function renderMyComments() {
  const mine = db.comments.filter((c) => c.user === db.user.name);
  const replies = repliesToMe();
  const list = state.commentTab === 'mine' ? mine : replies;
  return `
    <section class="page page-sub">
      ${subHeader('评论与回复')}
      ${pillTabs([['mine', `我发出的 ${mine.length}`], ['reply', `收到的回复 ${replies.length}`]], state.commentTab, 'comment-tab')}
      <div class="sub-list">
        ${list.map((c) => renderCommentRow(c, state.commentTab)).join('') || empty(state.commentTab === 'mine' ? '还没有发表过评论' : '还没有收到回复')}
      </div>
    </section>
  `;
}

function renderCommentRow(c, tab) {
  const parent = tab === 'reply' ? db.comments.find((x) => x.id === c.parentId) : null;
  const targetLabel = c.target === 'product' ? '商品' : '帖子';
  return `
    <article class="my-row comment-row" data-open-comment="${c.id}">
      <div class="my-row-main">
        <p>${h(c.text)}</p>
        ${parent ? `<blockquote>我的评论：${h(parent.text)}</blockquote>` : ''}
        <div class="my-row-meta">
          <span>${tab === 'reply' ? `${h(c.user)} 回复了我` : `我评论了${targetLabel}`}</span>
          <span class="muted">赞 ${c.likes}</span>
        </div>
      </div>
    </article>
  `;
}

function renderMyLikes() {
  const list = approvedPosts().filter((p) => p.liked);
  return `
    <section class="page page-sub">
      ${subHeader('点赞的帖子')}
      <div class="sub-list">${list.map(renderPostCard).join('') || empty('还没有点赞的帖子')}</div>
    </section>
  `;
}

function renderMyFavorites() {
  const posts = approvedPosts().filter((p) => p.saved);
  const products = db.products.filter((p) => p.liked);
  const acts = db.activities.filter((a) => a.favorited);
  const tab = state.favTab;
  const body = tab === 'post'
    ? (posts.length ? posts.map(renderPostCard).join('') : empty('还没有收藏的帖子'))
    : tab === 'product'
    ? (products.length ? `<div class="fav-grid">${products.map(renderMiniProduct).join('')}</div>` : empty('还没有收藏的商品'))
    : (acts.length ? `<div class="act-list">${acts.map(renderActivityCard).join('')}</div>` : empty('还没有收藏的活动'));
  return `
    <section class="page page-sub">
      ${subHeader('我的收藏')}
      ${pillTabs([['post', `帖子 ${posts.length}`], ['product', `商品 ${products.length}`], ['activity', `活动 ${acts.length}`]], tab, 'fav-tab')}
      <div class="sub-list">${body}</div>
    </section>
  `;
}

function renderMyMentions() {
  return `
    <section class="page page-sub">
      ${subHeader('提到我的')}
      <div class="sub-list">
        ${db.mentions.map((m) => `
          <article class="my-row mention-row ${m.unread ? 'unread' : ''}" data-open-mention="${m.id}">
            <img class="row-avatar" src="${m.avatar}" alt="" />
            <div class="my-row-main">
              <p><strong>${h(m.user)}</strong> ${h(m.text)}</p>
              <blockquote>${h(m.postContent)}</blockquote>
              <div class="my-row-meta"><span class="muted">${h(m.time)}</span></div>
            </div>
          </article>
        `).join('') || empty('还没有人提到你')}
      </div>
    </section>
  `;
}

function renderMyOrders() {
  const all = db.orders.slice().reverse();
  const list = state.orderTab === 'all' ? all : all.filter((o) => o.status === state.orderTab);
  const count = (s) => all.filter((o) => o.status === s).length;
  return `
    <section class="page page-sub">
      ${subHeader('我的订单')}
      ${pillTabs([['all', `全部 ${all.length}`], ['CREATED', `待发货 ${count('CREATED')}`], ['COMPLETED', `已完成 ${count('COMPLETED')}`]], state.orderTab, 'order-tab')}
      <div class="sub-list">
        ${list.map(renderOrderCard).join('') || empty('暂时没有相关订单')}
      </div>
    </section>
  `;
}

function renderOrderCard(o) {
  const p = db.products.find((x) => x.id === o.productId);
  if (!p) return '';
  const pending = o.status === 'CREATED';
  const action = pending
    ? `<button data-order-remind="${o.id}">提醒发货</button>`
    : (o.reviewed ? '<button class="done" disabled>已评价</button>' : `<button data-order-review="${o.id}">评价晒单</button>`);
  return `
    <article class="order-card" data-open-product="${p.id}">
      <img src="${p.image}" alt="" />
      <div class="order-main">
        <strong>${h(p.title)}</strong>
        <span>${h(p.condition)} · ${h(p.seller)} · ${h(o.time || '')}</span>
        <div class="order-foot"><b>¥${p.price}</b><em class="st-pill ${pending ? 'st-wait' : 'st-ok'}">${pending ? '待发货' : '已完成'}</em></div>
      </div>
      <div class="order-actions">
        ${action}
        <button data-contact>联系卖家</button>
      </div>
    </article>
  `;
}

function renderMyTransactions() {
  const mine = db.products.filter((p) => p.mine);
  const soldItems = mine.filter((p) => p.productStatus === 'SOLD');
  const onSaleItems = mine.filter((p) => p.productStatus === 'ON_SALE' || !p.productStatus);
  const offItems = mine.filter((p) => p.productStatus === 'OFF');
  const orders = db.orders.slice().reverse();
  const soldRevenue = soldItems.reduce((s, p) => s + p.price, 0);
  const spentTotal = orders.reduce((s, o) => {
    const p = db.products.find((x) => x.id === o.productId);
    return s + (p ? p.price : 0);
  }, 0);
  const pendingCount = orders.filter((o) => o.status === 'CREATED').length;
  const doneCount = orders.filter((o) => o.status === 'COMPLETED').length;
  const totalTx = soldItems.length + orders.length;

  const soldCards = soldItems.map((p) => {
    const buyer = ['一只小熊软糖', '林间小鹿', '干饭小能手'][p.id % 3];
    return `
      <article class="tx-card tx-sold" data-open-product="${p.id}">
        <img src="${p.image}" alt="" />
        <div class="tx-card-main">
          <strong>${h(p.title)}</strong>
          <span>卖出给 · ${h(buyer)} · 上周</span>
          <div class="tx-card-foot">
            <b class="tx-price">+¥${p.price}</b>
            <em class="st-pill st-ok">已成交</em>
          </div>
        </div>
        <div class="tx-card-tag">卖出</div>
      </article>
    `;
  }).join('');

  const boughtCards = orders.map((o) => {
    const p = db.products.find((x) => x.id === o.productId);
    if (!p) return '';
    const pending = o.status === 'CREATED';
    return `
      <article class="tx-card tx-bought" data-open-product="${p.id}">
        <img src="${p.image}" alt="" />
        <div class="tx-card-main">
          <strong>${h(p.title)}</strong>
          <span>购自 · ${h(p.seller)} · ${h(o.time || '')}</span>
          <div class="tx-card-foot">
            <b class="tx-price tx-out">-¥${p.price}</b>
            <em class="st-pill ${pending ? 'st-wait' : 'st-ok'}">${pending ? '待发货' : '已成交'}</em>
          </div>
        </div>
        <div class="tx-card-tag tx-tag-buy">买入</div>
      </article>
    `;
  }).join('');

  const allCards = [...soldItems.map((p) => ({ type: 'sold', p, o: null })), ...orders.map((o) => {
    const p = db.products.find((x) => x.id === o.productId);
    return { type: 'bought', p, o };
  })].filter((x) => x.p).reverse().map((item) => {
    const { type, p, o } = item;
    if (type === 'sold') {
      const buyer = ['一只小熊软糖', '林间小鹿', '干饭小能手'][p.id % 3];
      return `
        <article class="tx-card tx-sold" data-open-product="${p.id}">
          <img src="${p.image}" alt="" />
          <div class="tx-card-main">
            <strong>${h(p.title)}</strong>
            <span>卖出给 · ${h(buyer)} · 上周</span>
            <div class="tx-card-foot">
              <b class="tx-price">+¥${p.price}</b>
              <em class="st-pill st-ok">已成交</em>
            </div>
          </div>
          <div class="tx-card-tag">卖出</div>
        </article>
      `;
    }
    const pending = o.status === 'CREATED';
    return `
      <article class="tx-card tx-bought" data-open-product="${p.id}">
        <img src="${p.image}" alt="" />
        <div class="tx-card-main">
          <strong>${h(p.title)}</strong>
          <span>购自 · ${h(p.seller)} · ${h(o.time || '')}</span>
          <div class="tx-card-foot">
            <b class="tx-price tx-out">-¥${p.price}</b>
            <em class="st-pill ${pending ? 'st-wait' : 'st-ok'}">${pending ? '待发货' : '已成交'}</em>
          </div>
        </div>
        <div class="tx-card-tag tx-tag-buy">买入</div>
      </article>
    `;
  }).join('');

  let list;
  if (state.txTab === 'sold') list = soldCards;
  else if (state.txTab === 'bought') list = boughtCards;
  else list = allCards;

  return `
    <section class="page page-sub page-transactions">
      ${subHeader('我的交易')}
      <div class="tx-stats-card" data-stagger>
        <div class="tx-stat-item">
          <strong>${soldItems.length}</strong>
          <span>卖出件数</span>
        </div>
        <div class="tx-stat-divider"></div>
        <div class="tx-stat-item">
          <strong class="tx-revenue">¥${soldRevenue}</strong>
          <span>卖出收入</span>
        </div>
        <div class="tx-stat-divider"></div>
        <div class="tx-stat-item">
          <strong>${orders.length}</strong>
          <span>买入件数</span>
        </div>
        <div class="tx-stat-divider"></div>
        <div class="tx-stat-item">
          <strong class="tx-spent">¥${spentTotal}</strong>
          <span>买入支出</span>
        </div>
      </div>
      <div class="tx-sub-stats">
        <div class="tx-sub-item">
          <span class="tx-sub-dot tx-dot-on"></span>
          <span>在售 <b>${onSaleItems.length}</b></span>
        </div>
        <div class="tx-sub-item">
          <span class="tx-sub-dot tx-dot-pending"></span>
          <span>待发货 <b>${pendingCount}</b></span>
        </div>
        <div class="tx-sub-item">
          <span class="tx-sub-dot tx-dot-done"></span>
          <span>已成交 <b>${soldItems.length + doneCount}</b></span>
        </div>
        <div class="tx-sub-item">
          <span class="tx-sub-dot tx-dot-off"></span>
          <span>已下架 <b>${offItems.length}</b></span>
        </div>
      </div>
      ${pillTabs([['all', `全部 ${totalTx}`], ['sold', `卖出 ${soldItems.length}`], ['bought', `买入 ${orders.length}`]], state.txTab, 'tx-tab')}
      <div class="sub-list">
        ${list || empty('暂时没有交易记录')}
      </div>
      <button class="sub-cta" data-nav="publishProduct">＋ 发布闲置赚钱</button>
    </section>
  `;
}

function renderMyProducts() {
  const mine = db.products.filter((p) => p.mine);
  const isOn = state.myProductTab === 'ON_SALE';
  const list = mine.filter((p) => (isOn ? (p.productStatus === 'ON_SALE' || !p.productStatus) : p.productStatus === 'SOLD'));
  const onCount = mine.filter((p) => p.productStatus === 'ON_SALE' || !p.productStatus).length;
  const soldCount = mine.filter((p) => p.productStatus === 'SOLD').length;
  return `
    <section class="page page-sub">
      ${subHeader('我发布的')}
      ${pillTabs([['ON_SALE', `在售 ${onCount}`], ['SOLD', `已售 ${soldCount}`]], state.myProductTab, 'product-tab')}
      <div class="sub-list">
        ${list.map(renderMyProductRow).join('') || empty(isOn ? '没有在售的商品' : '还没有卖出过商品')}
      </div>
      <button class="sub-cta" data-nav="publishProduct">＋ 发布新闲置</button>
    </section>
  `;
}

function renderMyProductRow(p) {
  const sold = p.productStatus === 'SOLD';
  const off = p.productStatus === 'OFF';
  const actions = sold
    ? '<button data-contact>联系买家</button>'
    : off
      ? `<button data-reshelf-product="${p.id}">重新上架</button>`
      : `<button data-refresh-product="${p.id}">擦亮</button><button data-offshelf-product="${p.id}">下架</button>`;
  const pill = sold ? '<em class="st-pill st-ok">已卖出</em>' : off ? '<em class="st-pill st-wait">已下架</em>' : '<em class="st-pill st-ok2">在售中</em>';
  return `
    <article class="my-row product-row" data-open-product="${p.id}">
      <img class="row-cover" src="${p.image}" alt="" />
      <div class="my-row-main">
        <p><strong>${h(p.title)}</strong></p>
        <div class="my-row-meta"><b class="price">¥${p.price}</b><span>浏览 ${p.viewCount || 0}</span>${pill}</div>
      </div>
      <div class="row-actions">${actions}</div>
    </article>
  `;
}

function renderMyHistory() {
  return `
    <section class="page page-sub">
      ${subHeader('浏览记录', '<button class="nav-act" data-clear-history>清空</button>')}
      <div class="sub-list">
        ${db.history.map(renderHistoryRow).join('') || empty('还没有浏览记录')}
      </div>
    </section>
  `;
}

function renderHistoryRow(item) {
  if (item.type === 'post') {
    const p = db.wallPosts.find((x) => x.id === item.refId);
    if (!p) return '';
    return `
      <article class="my-row history-row" data-open-post="${p.id}">
        ${p.images && p.images[0] ? `<img class="row-cover" src="${p.images[0]}" alt="" />` : '<span class="row-ico">📝</span>'}
        <div class="my-row-main">
          <p>${h(p.content)}</p>
          <div class="my-row-meta"><span class="muted">帖子 · ${h(item.time)}</span></div>
        </div>
      </article>
    `;
  }
  if (item.type === 'activity') {
    const a = db.activities.find((x) => x.id === item.refId);
    if (!a) return '';
    return `
      <article class="my-row history-row" data-open-activity="${a.id}">
        <img class="row-cover" src="${a.cover}" alt="" />
        <div class="my-row-main">
          <p><strong>${h(a.title)}</strong></p>
          <div class="my-row-meta"><span class="muted">活动 · ${h(item.time)}</span></div>
        </div>
      </article>
    `;
  }
  const p = db.products.find((x) => x.id === item.refId);
  if (!p) return '';
  return `
    <article class="my-row history-row" data-open-product="${p.id}">
      <img class="row-cover" src="${p.image}" alt="" />
      <div class="my-row-main">
        <p><strong>${h(p.title)}</strong></p>
        <div class="my-row-meta"><b class="price">¥${p.price}</b><span class="muted">商品 · ${h(item.time)}</span></div>
      </div>
    </article>
  `;
}

function renderMyFollows() {
  return `
    <section class="page page-sub">
      ${subHeader('我的关注')}
      <div class="sub-list">
        ${db.follows.map((f) => `
          <article class="my-row user-row">
            <img class="row-avatar" src="${f.avatar}" alt="" />
            <div class="my-row-main">
              <p><strong>${h(f.name)}</strong>${f.mutual ? '<em class="mutual">互相关注</em>' : ''}</p>
              <div class="my-row-meta"><span class="muted">${h(f.school)}</span></div>
            </div>
            <button class="follow-btn ${f.followed ? 'on' : ''}" data-follow-user="${h(f.name)}">${f.followed ? '已关注' : '关注'}</button>
          </article>
        `).join('') || empty('还没有关注任何人')}
      </div>
    </section>
  `;
}

/* ================= 我的活动（独立页） ================= */

function activityStatusClass(s) {
  return s === '报名中' ? 'st-go' : s === '进行中' ? 'st-doing' : s === '组队中' ? 'st-team' : 'st-end';
}

function renderActivities() {
  const filter = state.activityFilter || '全部';
  const reviewedActs = db.activities.filter((a) => !a.reviewStatus || a.reviewStatus === 'APPROVED');
  const list = filter === '已收藏'
    ? reviewedActs.filter((a) => a.favorited)
    : filter === '全部' ? reviewedActs : reviewedActs.filter((a) => a.status === filter);
  const totalPoints = db.activities.filter((a) => a.status !== '已结束').reduce((s, a) => s + (a.points || 0), 0);
  const activeCount = db.activities.filter((a) => a.status !== '已结束').length;
  const admin = db.user.isAdmin;
  const uploadBtn = admin
    ? `<button class="act-upload" data-nav="publishWall" data-wall-type="activity" aria-label="发布活动"><span>＋</span>发布活动</button>`
    : '';
  return `
    <section class="page page-sub page-activities">
      ${subHeader('素拓活动', uploadBtn)}
      <div class="act-points-summary" data-stagger>
        <div class="aps-item">
          <strong class="aps-points">${totalPoints}</strong>
          <span>可加分总计</span>
        </div>
        <div class="aps-divider"></div>
        <div class="aps-item">
          <strong>${activeCount}</strong>
          <span>进行中活动</span>
        </div>
        <div class="aps-divider"></div>
        <div class="aps-item">
          <strong>${db.activities.length}</strong>
          <span>全部活动</span>
        </div>
      </div>
      ${pillTabs([['全部', '全部'], ['报名中', '报名中'], ['进行中', '进行中'], ['组队中', '组队中'], ['已结束', '已结束'], ['已收藏', '已收藏']], filter, 'activity-filter')}
      <div class="act-list">
        ${list.map(renderActivityCard).join('') || empty('暂时没有活动')}
      </div>
    </section>
  `;
}

function renderActivityCard(a) {
  const pct = a.capacity ? Math.min(100, Math.round((a.participants / a.capacity) * 100)) : 100;
  return `
    <article class="act-card" data-open-activity="${a.id}">
      <div class="act-cover">
        <img src="${a.cover}" alt="${h(a.title)}" loading="lazy" />
        <em class="act-status ${activityStatusClass(a.status)}">${a.status}</em>
        ${a.points ? `<span class="act-points-badge">+${a.points} 素拓</span>` : ''}
        <button class="act-fav ${a.favorited ? 'on' : ''}" data-fav-activity="${a.id}" aria-label="${a.favorited ? '取消收藏' : '收藏活动'}"><img class="vector-icon" src="${icon(a.favorited ? 'star-fill' : 'star')}" alt="" /></button>
      </div>
      <div class="act-body">
        <strong>${h(a.title)}</strong>
        <div class="act-org"><img src="${a.organizerAvatar}" alt="" /><span>${h(a.organizer)}</span><em>${h(a.category)}</em></div>
        <div class="act-meta"><span><img src="${icon('clock-counter-clockwise')}" alt="" />${h(a.time)}</span><span><img src="${icon('map-pin')}" alt="" />${h(a.location)}</span></div>
        <div class="act-bar"><i style="width:${pct}%"></i></div>
        <div class="act-foot"><span>${a.participants}${a.capacity ? '/' + a.capacity : ''} 人参与</span><span class="act-go">查看详情 ›</span></div>
      </div>
    </article>
  `;
}

function renderActivityDetail() {
  const detailId = Number(state.params.id || state.activityId);
  const a = db.activities.find((x) => x.id === detailId);
  if (!a) {
    return `<section class="page page-sub">${subHeader('活动详情')}<div class="sub-list">${empty('活动不存在或已下架')}</div></section>`;
  }
  state.activityId = String(a.id);
  const pct = a.capacity ? Math.min(100, Math.round((a.participants / a.capacity) * 100)) : 100;
  const related = db.activities.filter((x) => x.id !== a.id && x.category === a.category && x.status !== '已结束').slice(0, 3);
  const isActive = a.status !== '已结束';
  const tags = Array.isArray(a.tags) && a.tags.length ? a.tags : [a.category, a.status].filter(Boolean);
  return `
    <section class="page page-sub page-activity-detail">
      ${subHeader(a.title)}
      <div class="act-detail-hero">
        <img src="${a.cover}" alt="${h(a.title)}" />
        <em class="act-status ${activityStatusClass(a.status)}">${a.status}</em>
        ${a.points ? `<span class="act-detail-points">+${a.points} 素拓</span>` : ''}
      </div>
      <div class="act-detail-card">
        <h2>${h(a.title)}</h2>
        <div class="act-tags">${tags.map((t) => `<span>#${h(t)}</span>`).join('')}</div>
        ${a.points ? `
        <div class="act-points-card">
          <div class="apc-left">
            <span class="apc-icon"><img src="${icon('star-fill')}" alt="" /></span>
            <div>
              <strong>+${a.points} 素拓</strong>
              <span>${h(a.pointsType || '素质拓展')}</span>
            </div>
          </div>
          <span class="apc-type">${h(a.category)}</span>
        </div>
        ` : ''}
        <div class="act-info">
          <div class="act-info-row"><i><img src="${icon('clock-counter-clockwise')}" alt="" /></i><div><strong>活动时间</strong><span>${h(a.time)}</span></div></div>
          <div class="act-info-row"><i><img src="${icon('map-pin')}" alt="" /></i><div><strong>活动地点</strong><span>${h(a.location)}</span></div></div>
          <div class="act-info-row"><i><img src="${icon('note-pencil')}" alt="" /></i><div><strong>活动类别</strong><span>${h(a.category)}</span></div></div>
          <div class="act-info-row"><i><img src="${icon('user')}" alt="" /></i><div><strong>参与人数</strong><span>${a.participants}${a.capacity ? ' / ' + a.capacity : ''} 人${a.capacity ? `（${pct}%）` : ''}</span></div></div>
        </div>
        <div class="act-progress">
          <div class="act-bar"><i style="width:${pct}%"></i></div>
        </div>
      </div>
      <div class="act-detail-section">
        <h3>活动详情</h3>
        <p class="act-desc-full">${h(a.desc)}</p>
      </div>
      <div class="act-detail-section">
        <h3>活动流程</h3>
        <div class="act-steps">
          ${(() => {
            if (a.process && a.process.trim()) {
              return a.process.split(/\r?\n|\\n/).filter(l => l.trim()).map((line, i) => {
                const match = line.match(/^\s*(\d+\.?\s*)?(.+)/);
                const title = match ? match[2].trim() : line.trim();
                return `<div class="act-step"><span class="as-num">${i + 1}</span><div><strong>${h(title)}</strong></div></div>`;
              }).join('');
            }
            return `<div class="act-step"><span class="as-num">1</span><div><strong>线上报名</strong><p>点击底部「立即报名」完成登记</p></div></div>
            <div class="act-step"><span class="as-num">2</span><div><strong>按时到场</strong><p>携带学生卡签到入场</p></div></div>
            <div class="act-step"><span class="as-num">3</span><div><strong>参与活动</strong><p>全程参与并完成打卡任务</p></div></div>
            <div class="act-step"><span class="as-num">4</span><div><strong>素拓加分</strong><p>活动结束后 3 个工作日内系统自动加分</p></div></div>`;
          })()}
        </div>
      </div>
      <div class="act-organizer">
        <img src="${a.organizerAvatar}" alt="" />
        <div><strong>${h(a.organizer)}</strong><span>主办方</span></div>
        <button class="act-follow-btn">关注</button>
      </div>
      ${related.length ? `
      <div class="act-related">
        <header class="block-head"><h3>同类活动</h3></header>
        <div class="act-related-grid">${related.map(renderActivityCard).join('')}</div>
      </div>` : ''}
    </section>
    <div class="act-dock">
      <button class="act-dock-fav ${a.favorited ? 'on' : ''}" data-fav-activity="${a.id}">${a.favorited ? '已收藏' : '收藏'}</button>
      <button class="act-dock-share" data-share>分享</button>
      ${isActive ? '<button class="act-dock-join" data-nav="activityRegister">立即报名</button>' : '<button class="act-dock-ended" disabled>已结束</button>'}
    </div>
  `;
}

function renderActivityRegister() {
  const detailId = Number(state.params.id || state.activityId);
  const a = db.activities.find((x) => x.id === detailId);
  if (!a) return `<section class="page page-sub">${topBack('活动报名')}<div class="sub-list">${empty('活动不存在')}</div></section>`;
  state.activityId = String(a.id);
  const alreadyJoined = state.joinedActivities && state.joinedActivities.includes(a.id);
  if (alreadyJoined) {
    return `
      <section class="page page-sub page-activity-register">
        ${topBack('报名登记')}
        <div class="reg-done-card" data-stagger>
          <span class="reg-done-icon">✅</span>
          <strong>你已报名此活动</strong>
          <p>${h(a.title)}</p>
          <span class="reg-done-meta"><img src="${icon('clock-counter-clockwise')}" alt="" />${h(a.time)} · <img src="${icon('map-pin')}" alt="" />${h(a.location)}</span>
          <button class="reg-done-back" data-nav="activityDetail">返回活动详情 ›</button>
        </div>
      </section>
    `;
  }
  return `
    <section class="page page-form page-activity-register">
      ${topBack('报名登记')}
      <div class="reg-act-info" data-stagger>
        <strong>${h(a.title)}</strong>
        <div class="reg-act-meta">
          <span><img src="${icon('clock-counter-clockwise')}" alt="" />${h(a.time)}</span>
          <span><img src="${icon('map-pin')}" alt="" />${h(a.location)}</span>
          ${a.points ? `<span><img src="${icon('star-fill')}" alt="" />+${a.points} 素拓</span>` : ''}
        </div>
      </div>
      <form id="registerForm" class="pub-form" novalidate>
        <div class="pub-tip"><img src="${icon('check-circle')}" alt="" />请如实填写报名信息，签到时需核验</div>
        <div class="pub-field">
          <label>姓名 <i class="req">*</i></label>
          <input name="name" placeholder="请输入真实姓名" value="${db.user.name !== '小城半夏' ? db.user.name : ''}" required />
        </div>
        <div class="pub-field">
          <label>学号 <i class="req">*</i></label>
          <input name="studentId" placeholder="请输入学号" required />
        </div>
        <div class="pub-field-row">
          <div class="pub-field">
            <label>学院 <i class="req">*</i></label>
            <input name="college" placeholder="如：计算机学院" value="" required />
          </div>
          <div class="pub-field">
            <label>班级 <i class="req">*</i></label>
            <input name="className" placeholder="如：软件2201" required />
          </div>
        </div>
        <div class="pub-field">
          <label>联系电话</label>
          <input name="phone" type="tel" placeholder="手机号（选填）" />
        </div>
        <div class="pub-field">
          <label>额外补充信息</label>
          <textarea name="extra" maxlength="200" placeholder="如有特殊需求或备注请在此填写（选填）" rows="3"></textarea>
        </div>
        <div class="reg-confirm">
          <p>📌 报名后请按时到场，携带学生卡签到。活动结束后 3 个工作日内系统自动加分。</p>
        </div>
        <div class="pub-form-actions">
          <button type="submit" class="pub-btn-submit">确认报名</button>
        </div>
      </form>
    </section>
  `;
}

const merchantCategoryNames = { food: '美食', drink: '饮品', study: '学习', life: '生活', entertainment: '娱乐', other: '其他' };

function realNearbyShops() {
  return db.merchantApplications
    .filter((item) => item.status === 'APPROVED')
    .map((item) => ({
      id: item.id,
      name: item.shopName,
      category: merchantCategoryNames[item.category] || item.category || '其他',
      cover: previewAssetSrc(item.coverUrls?.[0] || item.logo) || './assets/goose-dashboard/goose-merchant-cutout.png',
      logo: previewAssetSrc(item.logo) || './assets/goose-dashboard/goose-merchant-cutout.png',
      promo: item.promo || '',
      address: item.address || '地址待补充',
      featured: item.featured,
      desc: item.desc || '',
      owner: item.owner || ''
    }));
}

function renderNearbyShops() {
  const nearbyShops = realNearbyShops();
  const shopCategories = ['全部', ...new Set(nearbyShops.map((item) => item.category))];
  const featured = nearbyShops.filter((s) => s.featured);
  const cat = state.shopCategory || '全部';
  const list = cat === '全部' ? nearbyShops : nearbyShops.filter((s) => s.category === cat);
  const shop = (s) => `
    <article class="shop-card" data-stagger>
      <div class="shop-card-img">
        <img src="${s.cover}" alt="${h(s.name)}店铺图片" />
        ${s.promo ? `<span class="shop-promo-tag">${h(s.promo)}</span>` : ''}
        ${s.featured ? '<span class="shop-featured-tag">热门推荐</span>' : ''}
      </div>
      <div class="shop-card-body">
        <div class="shop-card-head">
          <span class="shop-logo"><img src="${s.logo}" alt="${h(s.name)}" /></span>
          <div class="shop-card-info">
            <strong>${h(s.name)}</strong>
            <div class="shop-meta">
              <span>${h(s.category)}</span>
              <span>${h(s.address)}</span>
            </div>
          </div>
        </div>
        <p class="shop-desc">${h(s.desc)}</p>
        ${s.owner ? `<div class="shop-tags"><span>店主 ${h(s.owner)}</span></div>` : ''}
      </div>
    </article>
  `;
  return `
    <section class="page page-nearby-shops">
      ${subHeader('周边推荐')}
      ${featured[0] ? `
        <div class="shop-feature-banner" data-stagger>
          <img src="${featured[0].cover}" alt="${h(featured[0].name)}精选推荐" />
          <div class="shop-feature-overlay">
            <span class="shop-feature-logo"><img src="${featured[0].logo}" alt="" /></span>
            <div>
              <strong>${h(featured[0].name)}</strong>
              <p>${h(featured[0].promo || featured[0].address)}</p>
            </div>
            <span class="shop-feature-cta">立即抢 ›</span>
          </div>
        </div>
      ` : ''}
      <nav class="shop-cat-nav" data-stagger>
        ${shopCategories.map((c) => `<button class="${cat === c ? 'active' : ''}" data-shop-cat="${c}">${c}</button>`).join('')}
      </nav>
      <div class="shop-list">
        ${list.map(shop).join('') || empty('该分类下暂时没有商家')}
      </div>
      <div class="shop-join-cta" data-stagger>
        <div class="shop-join-content">
          <span class="shop-join-icon">入</span>
          <div>
            <strong>校园周边商家入驻</strong>
            <p>精准触达全校学生 · 低门槛推广 · 快速成交</p>
          </div>
        </div>
        <button class="shop-join-btn" data-nav="merchantApply">申请入驻 ›</button>
      </div>
    </section>
  `;
}

function renderMerchantApply() {
  const myApps = db.merchantApplications.slice().reverse();
  const appRow = (a) => `
    <article class="ma-app-row ${a.status === 'PENDING' ? 'ma-pending' : a.status === 'APPROVED' ? 'ma-approved' : 'ma-rejected'}">
      <span class="ma-app-logo"><img src="${a.logo || img(2)}" alt="" /></span>
      <div class="ma-app-body">
        <strong>${h(a.shopName)}</strong>
        <span>${h(a.category)} · ${h(a.address)}</span>
        <div class="ma-app-foot">
          <em class="ma-app-time">${h(a.time)}</em>
          <em class="st-pill ${a.status === 'PENDING' ? 'st-wait' : a.status === 'APPROVED' ? 'st-ok' : 'st-no'}">${a.status === 'PENDING' ? '审核中' : a.status === 'APPROVED' ? '已通过' : '已拒绝'}</em>
        </div>
      </div>
    </article>
  `;
  return `
    <section class="page page-form page-merchant-apply">
      ${topBack('商家入驻')}
      <div class="ma-hero" style="--pub-c1:#A78BFA;--pub-c2:#FF7EC7">
        <div class="ma-hero-text">
          <strong>校园周边商家入驻</strong>
          <span>精准触达全校学生 · 低门槛推广 · 快速成交</span>
          <em>提交申请 → 管理员审核 → 上线展示</em>
        </div>
        <div class="ma-hero-icon"><img src="./assets/goose-dashboard/goose-merchant-cutout.png" alt="鹅同学商家入驻" /><i class="pub-spark">✦</i></div>
      </div>
      <div class="ma-benefits" data-stagger>
        <div class="ma-benefit"><span><img src="${ICON_ASSET}user.png" alt="" /></span><strong>精准触达</strong><p>覆盖全校师生</p></div>
        <div class="ma-benefit"><span><img src="${ICON_ASSET}check-circle.png" alt="" /></span><strong>低门槛</strong><p>免费入驻推广</p></div>
        <div class="ma-benefit"><span><img src="${ICON_ASSET}package.png" alt="" /></span><strong>快速成交</strong><p>学生即时触达</p></div>
      </div>
      <form id="merchantForm" class="pub-form" novalidate>
        <div class="pub-tip"><img src="${icon('check-circle')}" alt="" />提交后管理员审核通过即可上线展示，请如实填写信息</div>
        <div class="pub-field">
          <label>店铺名称 <i class="req">*</i></label>
          <input name="shopName" placeholder="如：校园奶茶铺" maxlength="20" value="${draftVal('shopName')}" required />
        </div>
        <div class="pub-field-row">
          <div class="pub-field"><label>经营类别 <i class="req">*</i></label>
            <select name="category" required>
              ${['美食', '饮品', '学习', '生活', '娱乐'].map((c) => `<option>${c}</option>`).join('')}
            </select>
          </div>
          <div class="pub-field"><label>店铺图标</label>
            ${uploadControl('merchant', '上传店铺图片', 5)}
          </div>
        </div>
        <div class="pub-field-row">
          <div class="pub-field"><label>联系人 <i class="req">*</i></label><input name="contact" placeholder="姓名" value="${draftVal('contact')}" required /></div>
          <div class="pub-field"><label>联系电话 <i class="req">*</i></label><input name="phone" type="tel" placeholder="手机号" value="${draftVal('phone')}" required /></div>
        </div>
        <div class="pub-field"><label>店铺地址 <i class="req">*</i></label><input name="address" placeholder="如：东区食堂旁" value="${draftVal('address')}" required /></div>
        <div class="pub-field"><label>优惠/促销信息</label><input name="promo" placeholder="如：买一送一 / 满50减8" maxlength="20" value="${draftVal('promo')}" /></div>
        <div class="pub-field">
          <label>店铺简介 <i class="req">*</i></label>
          <textarea name="desc" maxlength="200" placeholder="简要描述店铺特色、主营产品..." required>${draftVal('desc')}</textarea>
        </div>
        <div class="pub-form-actions">
          <button type="button" class="pub-btn-draft" data-save-draft="merchant">存草稿</button>
          <button type="submit" class="pub-btn-submit">提交申请</button>
        </div>
      </form>
      ${myApps.length ? `
        <header class="pub-section-head"><h2>我的申请记录</h2><span>${myApps.length} 条申请</span></header>
        <div class="ma-app-list">
          ${myApps.map(appRow).join('')}
        </div>
      ` : ''}
    </section>
  `;
}

let inputTimer = null;

function renderNotices() {
  const filter = state.noticeTab || '全部';
  const pinned = db.notices.filter((n) => n.pinned);
  const list = filter === '全部' ? db.notices.filter((n) => !n.pinned) : db.notices.filter((n) => !n.pinned && n.type === filter);
  const typeColor = { '公告': ['#FF7EC7', '#FFB347'], '通知': ['#7DD3FC', '#7B61FF'], '规范': ['#6EE7B7', '#34D399'] };
  const noticeCard = (n) => {
    const [c1, c2] = typeColor[n.type] || ['#A78BFA', '#7B61FF'];
    return `
      <article class="notice-card${n.pinned ? ' notice-pinned' : ''}" data-notice-id="${n.id}">
        <div class="notice-head">
          <span class="notice-type" style="background:linear-gradient(135deg,${c1},${c2})">${h(n.type)}</span>
          ${n.pinned ? '<span class="notice-pin">📌 置顶</span>' : ''}
          <time>${h(n.time)}</time>
        </div>
        <strong>${h(n.title)}</strong>
        <p>${h(n.content)}</p>
        <div class="notice-foot"><span>—— ${h(n.author)}</span></div>
      </article>
    `;
  };
  const admin = db.user.isAdmin;
  const publishBtn = admin ? `<button class="notice-publish-btn" data-nav="publishNotice">＋ 发布公告</button>` : '';
  return `
    <section class="page page-sub page-notices">
      ${subHeader('公告栏', publishBtn)}
      ${pinned.length ? `
        <div class="notice-pinned-section" data-stagger>
          ${pinned.map(noticeCard).join('')}
        </div>
      ` : ''}
      <div class="notice-filter">
        ${['全部', '公告', '通知', '规范'].map((t) => `<button class="${filter === t ? 'active' : ''}" data-notice-tab="${t}">${t}</button>`).join('')}
      </div>
      <div class="notice-list">
        ${list.map(noticeCard).join('') || empty('暂无公告')}
      </div>
    </section>
  `;
}

function renderPublishNotice() {
  if (!db.user.isAdmin) {
    return `<section class="page page-sub">${subHeader('发布公告')}<div class="sub-list">${empty('仅管理员可发布公告')}</div></section>`;
  }
  return `
    <section class="page page-form page-publish-notice">
      ${topBack('发布公告')}
      <form id="noticeForm" class="pub-form" novalidate>
        <div class="pub-tip"><img src="${icon('check-circle')}" alt="" />发布的公告将展示到公告栏，所有用户可见</div>
        <div class="pub-field">
          <label>标题 <i class="req">*</i></label>
          <input name="title" placeholder="如：校园圈社区公约" maxlength="30" value="${draftVal('title')}" required />
        </div>
        <div class="pub-field-row">
          <div class="pub-field"><label>类型 <i class="req">*</i></label>
            <select name="type" required>
              <option value="公告">公告</option>
              <option value="通知">通知</option>
              <option value="规范">规范</option>
            </select>
          </div>
          <div class="pub-field"><label>是否置顶</label>
            <label class="pub-anon"><input type="checkbox" name="pinned" /><span class="pub-anon-label">📌 置顶</span></label>
          </div>
        </div>
        <div class="pub-field">
          <label>内容 <i class="req">*</i></label>
          <textarea name="content" maxlength="1000" placeholder="请输入公告内容..." required style="min-height:160px">${draftVal('content')}</textarea>
        </div>
        <div class="pub-form-actions">
          <button type="button" class="pub-btn-draft" data-save-draft="notice">存草稿</button>
          <button type="submit" class="pub-btn-submit">发布公告</button>
        </div>
      </form>
    </section>
  `;
}

document.body.addEventListener('click', async (event) => {
  if (event.target.closest('[data-open-admin]')) { window.open('../admin-web/index.html', '_blank'); return; }
  const themeOption = event.target.closest('[data-theme-option]');
  if (themeOption) {
    const preference = setThemePreference(themeOption.dataset.themeOption);
    modalRoot.innerHTML = '';
    render();
    toast(preference === 'auto' ? '已恢复自动主题' : `已切换为${THEME_PREFERENCE_COPY[preference].label}主题`);
    return;
  }
  const themePicker = event.target.closest('[data-theme-picker]');
  if (themePicker) { showThemePicker(); return; }
  const themePickerClose = event.target.closest('[data-close-theme-picker]');
  if (themePickerClose && (themePickerClose.tagName === 'BUTTON' || themePickerClose === event.target)) { modalRoot.innerHTML = ''; return; }
  if (event.target.closest('[data-retry-sync]')) {
    state.dataError = '';
    routeDataKeys(state.route).forEach((key) => { state.dataErrors[key] = ''; });
    syncRouteData(state.route, true);
    return;
  }
  const close = event.target.closest('[data-close-modal]');
  if (close) {
    const closeTarget = close.dataset.nav || '';
    modalRoot.innerHTML = '';
    if (closeTarget) return nav(closeTarget);
  }

  const back = event.target.closest('[data-back]');
  if (back) {
    if (state.stack && state.stack.length > 1) {
      state.stack.pop();
      state.previous = state.route;
      state.route = state.stack[state.stack.length - 1];
      state.params = {};
      render();
      return;
    }
    return nav(state.previous || 'home');
  }

  const bannerDot = event.target.closest('[data-banner-dot]');
  if (bannerDot) { goBanner(Number(bannerDot.dataset.bannerDot)); return; }

  const authEntry = event.target.closest('[data-auth-entry]');
  if (authEntry) state.authMode = authEntry.dataset.authEntry || 'login';

  const authMode = event.target.closest('[data-preview-auth-mode]');
  if (authMode) { state.authMode = authMode.dataset.previewAuthMode; render(); return; }

  if (event.target.closest('[data-send-preview-code]')) { sendPreviewCode(); return; }

  if (event.target.closest('[data-preview-logout]')) {
    localStorage.removeItem('campusPreviewAuth');
    db.user.loggedIn = false;
    db.user.isAdmin = false;
    state.authMode = 'login';
    toast('已退出登录');
    nav('profile');
    return;
  }

  const avatarPreset = event.target.closest('[data-avatar-preset]');
  if (avatarPreset) {
    const value = avatarPreset.dataset.avatarPreset || '';
    const preview = document.querySelector('#profileAvatarPreview');
    const input = document.querySelector('#profileAvatarValue');
    if (preview) preview.src = profileAvatarSrc(value);
    if (input) input.value = value;
    document.querySelectorAll('[data-avatar-preset]').forEach((button) => button.classList.toggle('active', button === avatarPreset));
    return;
  }

  const navBtn = event.target.closest('[data-nav]');
  if (navBtn) {
    if (navBtn.closest('.banner-slide') && bannerJustDragged) return;
    if (navBtn.dataset.orderTab) state.orderTab = navBtn.dataset.orderTab;
    if (navBtn.dataset.mySort) state.myPostsSort = navBtn.dataset.mySort;
    if (navBtn.dataset.wallChannel) {
      state.wallChannel = navBtn.dataset.wallChannel;
      state.wallShown = db.wallPosts.length;
      state.wallExhausted = true;
    }
    return nav(navBtn.dataset.nav, navBtn.dataset.wallType ? { wallType: navBtn.dataset.wallType } : {});
  }

  const post = event.target.closest('[data-open-post]');
  if (post && !event.target.closest('[data-like-post],[data-fav-post],[data-del-post]')) {
    pushHistory('post', Number(post.dataset.openPost));
    return nav('postDetail', { id: post.dataset.openPost });
  }

  const product = event.target.closest('[data-open-product]');
  if (product && !event.target.closest('[data-fav-product],[data-order-remind],[data-order-review],[data-contact],[data-refresh-product],[data-offshelf-product],[data-reshelf-product]')) {
    const p = db.products.find((x) => x.id === Number(product.dataset.openProduct));
    if (p) p.viewCount = (p.viewCount || 0) + 1;
    pushHistory('product', Number(product.dataset.openProduct));
    state.expandedDesc = false;
    return nav('productDetail', { id: product.dataset.openProduct });
  }

  const activity = event.target.closest('[data-open-activity]');
  if (activity && !event.target.closest('[data-fav-activity]')) {
    pushHistory('activity', Number(activity.dataset.openActivity));
    state.activityId = activity.dataset.openActivity;
    return nav('activityDetail', { id: activity.dataset.openActivity });
  }

  const likePost = event.target.closest('[data-like-post]');
  if (likePost) {
    if (!requireLogin()) return;
    const p = db.wallPosts.find((x) => x.id === Number(likePost.dataset.likePost));
    if (p) { p.liked = !p.liked; p.likes += p.liked ? 1 : -1; toast(p.liked ? '已点赞' : '已取消点赞'); render(); if (p.liked) bounceSel(`[data-like-post="${p.id}"]`); }
  }

  const favPost = event.target.closest('[data-fav-post]');
  if (favPost) {
    if (!requireLogin()) return;
    const p = db.wallPosts.find((x) => x.id === Number(favPost.dataset.favPost));
    if (p) { p.saved = !p.saved; toast(p.saved ? '已收藏' : '已取消收藏'); render(); if (p.saved) bounceSel(`[data-fav-post="${p.id}"]`); }
  }

  const favProduct = event.target.closest('[data-fav-product]');
  if (favProduct) {
    if (!requireLogin()) return;
    const p = db.products.find((x) => x.id === Number(favProduct.dataset.favProduct));
    if (p) { p.liked = !p.liked; toast(p.liked ? '已收藏' : '已取消收藏'); render(); if (p.liked) bounceSel(`[data-fav-product="${p.id}"]`); }
  }

  const favActivity = event.target.closest('[data-fav-activity]');
  if (favActivity) {
    if (!requireLogin()) return;
    const a = db.activities.find((x) => x.id === Number(favActivity.dataset.favActivity));
    if (a) { a.favorited = !a.favorited; toast(a.favorited ? '已收藏活动' : '已取消收藏'); render(); if (a.favorited) bounceSel(`[data-fav-activity="${a.id}"]`); }
  }

  const channel = event.target.closest('[data-channel]');
  if (channel) { state.wallChannel = channel.dataset.channel; state.wallShown = db.wallPosts.length; state.wallExhausted = true; render(); }

  const cat = event.target.closest('[data-market-cat]');
  if (cat) { state.marketCategory = cat.dataset.marketCat; state.marketShown = db.products.length; state.marketExhausted = true; render(); }

  const sort = event.target.closest('[data-market-sort]');
  if (sort) {
    const next = sort.dataset.marketSort;
    if (next === '价格' && state.marketSort === '价格') state.priceSort = state.priceSort === 'asc' ? 'desc' : 'asc';
    state.marketSort = next;
    render();
  }

  if (event.target.closest('[data-filter-open]')) { state.showFilter = true; render(); }
  if (event.target.closest('[data-filter-close]')) { state.showFilter = false; render(); }
  if (event.target.closest('[data-filter-reset]')) {
    state.filterCondition = '全部';
    state.filterTrade = '全部';
    state.filterMinPrice = '';
    state.filterMaxPrice = '';
    state.showFilter = false;
    render();
  }
  const cond = event.target.closest('[data-condition]');
  if (cond) { state.filterCondition = cond.dataset.condition; render(); }
  const trade = event.target.closest('[data-trade]');
  if (trade) { state.filterTrade = trade.dataset.trade; render(); }

  const reply = event.target.closest('[data-reply]');
  if (reply) {
    const c = db.comments.find((x) => x.id === Number(reply.dataset.reply));
    state.replyTarget = c || null;
    toast(c ? `回复 ${c.user}` : '回复评论');
    render();
  }

  const focusComment = event.target.closest('[data-focus-comment]');
  if (focusComment) {
    const input = document.querySelector('#commentInput');
    if (input) {
      input.focus();
      toast(state.route === 'productDetail' ? '可以给卖家留言了' : '可以输入评论了');
    } else {
      toast('打开评论区');
    }
  }

  const likeComment = event.target.closest('[data-like-comment]');
  if (likeComment) {
    const c = db.comments.find((x) => x.id === Number(likeComment.dataset.likeComment));
    if (c) { c.liked = !c.liked; c.likes += c.liked ? 1 : -1; render(); if (c.liked) bounceSel(`[data-like-comment="${c.id}"]`); }
  }

  const send = event.target.closest('[data-send-comment]');
  if (send) {
    if (!requireLogin()) return;
    const input = document.querySelector('#commentInput');
    const text = input ? input.value.trim() : '';
    if (!text) return toast('请输入评论内容');
    const targetId = Number(send.dataset.id);
    db.comments.push({ id: Date.now(), target: send.dataset.sendComment, targetId, user: db.user.name, text, likes: 0, parentId: state.replyTarget ? state.replyTarget.id : null, liked: false });
    // Sync comment count on the target post/product
    if (send.dataset.sendComment === 'post') {
      const post = db.wallPosts.find((p) => p.id === targetId);
      if (post) post.comments = (post.comments || 0) + 1;
    }
    state.replyTarget = null;
    toast('评论成功');
    render();
  }

  const buy = event.target.closest('[data-buy-product]');
  if (buy) {
    if (!requireLogin()) return;
    db.orders.push({ id: Date.now(), productId: Number(buy.dataset.buyProduct), status: 'CREATED', time: '刚刚', reviewed: false });
    showSuccess('已创建订单', '可在我的交易中查看这次购买记录', '去我的', 'profile');
  }

  if (event.target.closest('[data-contact]')) toast('已打开联系卖家入口');
  if (event.target.closest('[data-share]')) toast('已唤起分享面板');
  const uploadButton = event.target.closest('[data-upload]');
  if (uploadButton) {
    if (!requireLogin()) return;
    document.querySelector(`[data-upload-input="${uploadButton.dataset.upload}"]`)?.click();
    return;
  }
  const uploadRemove = event.target.closest('[data-upload-remove]');
  if (uploadRemove) {
    const target = uploadRemove.dataset.uploadRemove;
    const max = target === 'activity' ? 1 : target === 'merchant' ? 5 : 9;
    state.formUploads[target].splice(Number(uploadRemove.dataset.uploadIndex), 1);
    refreshUploadPreview(target, max);
    return;
  }
  const actJoin = event.target.closest('[data-act-join]');
  if (actJoin) {
    if (!requireLogin()) return;
    const a = db.activities.find((x) => x.id === Number(state.activityId));
    if (a) {
      try {
        await previewApiRequest(`/api/activities/${a.id}/register`, { method: 'POST' });
        await hydrateBusinessData();
        showSuccess('报名成功', `已报名「${a.title}」`, '返回活动列表', 'activities');
      } catch (error) {
        toast(error.message || '报名失败，请重试');
      }
    }
  }
  if (event.target.closest('[data-expand-desc]')) {
    state.expandedDesc = !state.expandedDesc;
    render();
  }
  const followUser = event.target.closest('[data-follow-user]');
  if (followUser) {
    const f = db.follows.find((x) => x.name === followUser.dataset.followUser);
    if (f) {
      f.followed = !f.followed;
      toast(f.followed ? `已关注 ${f.name}` : '已取消关注');
      render();
    } else {
      toast('已关注该同学');
    }
  }

  const keyword = event.target.closest('[data-keyword]');
  if (keyword) { state.searchKeyword = keyword.dataset.keyword; render(); }

  if (event.target.closest('[data-do-search]')) {
    const inp = document.querySelector('#globalSearch');
    if (inp) state.searchKeyword = inp.value;
    render();
  }

  const st = event.target.closest('[data-search-type]');
  if (st) { state.searchType = st.dataset.searchType; render(); }

  const rs = event.target.closest('[data-review-status]');
  if (rs) { state.reviewStatus = rs.dataset.reviewStatus; render(); }

  const reviewType = event.target.closest('[data-review-type]');
  if (reviewType) { state.reviewType = reviewType.dataset.reviewType; state.reviewStatus = 'PENDING'; render(); }

  const reviewApprove = event.target.closest('[data-review-approve]');
  if (reviewApprove) {
    const [type, id] = reviewApprove.dataset.reviewApprove.split(':');
    if (type === 'post') { const p = db.wallPosts.find((x) => x.id === Number(id)); if (p) p.status = 'APPROVED'; }
    else if (type === 'product') { const p = db.products.find((x) => x.id === Number(id)); if (p) p.productStatus = 'ON_SALE'; }
    else if (type === 'merchant') { const a = db.merchantApplications.find((x) => x.id === Number(id)); if (a) a.status = 'APPROVED'; }
    else { const a = db.activities.find((x) => x.id === Number(id)); if (a) a.reviewStatus = 'APPROVED'; }
    toast('已通过'); render();
  }
  const reviewReject = event.target.closest('[data-review-reject]');
  if (reviewReject) {
    const [type, id] = reviewReject.dataset.reviewReject.split(':');
    if (type === 'post') { const p = db.wallPosts.find((x) => x.id === Number(id)); if (p) p.status = 'REJECTED'; }
    else if (type === 'product') { const p = db.products.find((x) => x.id === Number(id)); if (p) p.productStatus = 'REJECTED'; }
    else if (type === 'merchant') { const a = db.merchantApplications.find((x) => x.id === Number(id)); if (a) a.status = 'REJECTED'; }
    else { const a = db.activities.find((x) => x.id === Number(id)); if (a) a.reviewStatus = 'REJECTED'; }
    toast('已拒绝'); render();
  }

  const saveDraftBtn = event.target.closest('[data-save-draft]');
  if (saveDraftBtn) {
    const type = saveDraftBtn.dataset.saveDraft || 'wall';
    const formId = type === 'product' ? '#productForm' : type === 'activity' ? '#activityForm' : type === 'merchant' ? '#merchantForm' : type === 'notice' ? '#noticeForm' : '#wallForm';
    const form = event.target.closest('form') || document.querySelector(formId);
    const fd = form ? new FormData(form) : new FormData();
    const titleMap = { wall: '校园墙草稿', product: '闲置商品草稿', activity: '素拓活动草稿', merchant: '商家入驻草稿', notice: '公告草稿' };
    const titleField = type === 'wall' ? 'content' : 'title';
    const summaryField = type === 'wall' ? 'content' : type === 'merchant' ? 'desc' : 'desc';
    const draftTitle = String(fd.get(titleField) || '').trim().slice(0, 24) || titleMap[type];
    const draftSummary = String(fd.get(summaryField) || '').trim().slice(0, 42) || '内容待补充，继续编辑吧';
    const formData = {};
    if (form) { for (const [k, v] of fd.entries()) { formData[k] = v; } }
    db.drafts.unshift({
      id: Date.now(),
      type,
      title: draftTitle,
      summary: draftSummary,
      time: '刚刚',
      data: formData
    });
    toast('已存入草稿箱');
    render();
  }

  const openDraft = event.target.closest('[data-open-draft]');
  if (openDraft) {
    const draft = db.drafts.find((item) => item.id === Number(openDraft.dataset.openDraft));
    if (!draft) return toast('草稿不存在');
    state.draftData = draft.data || {};
    const routeMap = { wall: 'publishWall', product: 'publishProduct', activity: 'publishActivity', merchant: 'merchantApply', notice: 'publishNotice' };
    return nav(routeMap[draft.type] || 'publishWall');
  }

  const deleteDraft = event.target.closest('[data-delete-draft]');
  if (deleteDraft) {
    db.drafts = db.drafts.filter((item) => item.id !== Number(deleteDraft.dataset.deleteDraft));
    toast('草稿已删除');
    render();
  }

  const delPost = event.target.closest('[data-del-post]');
  if (delPost) {
    db.wallPosts = db.wallPosts.filter((x) => x.id !== Number(delPost.dataset.delPost));
    toast('帖子已删除');
    render();
  }

  const openComment = event.target.closest('[data-open-comment]');
  if (openComment) {
    const c = db.comments.find((x) => x.id === Number(openComment.dataset.openComment));
    if (c) return nav(c.target === 'product' ? 'productDetail' : 'postDetail', { id: c.targetId });
  }

  const openMention = event.target.closest('[data-open-mention]');
  if (openMention) {
    const m = db.mentions.find((x) => x.id === Number(openMention.dataset.openMention));
    if (m) {
      m.unread = false;
      return nav('postDetail', { id: m.postId });
    }
  }

  if (event.target.closest('[data-order-remind]')) toast('已提醒卖家尽快发货');

  const orderReview = event.target.closest('[data-order-review]');
  if (orderReview) {
    const o = db.orders.find((x) => x.id === Number(orderReview.dataset.orderReview));
    if (o) o.reviewed = true;
    toast('评价已提交，感谢分享～');
    render();
  }

  if (event.target.closest('[data-refresh-product]')) toast('已擦亮，排名已提前');

  const offshelf = event.target.closest('[data-offshelf-product]');
  if (offshelf) {
    const p = db.products.find((x) => x.id === Number(offshelf.dataset.offshelfProduct));
    if (p) p.productStatus = 'OFF';
    toast('商品已下架');
    render();
  }

  const reshelf = event.target.closest('[data-reshelf-product]');
  if (reshelf) {
    const p = db.products.find((x) => x.id === Number(reshelf.dataset.reshelfProduct));
    if (p) p.productStatus = 'ON_SALE';
    toast('已重新上架');
    render();
  }

  if (event.target.closest('[data-clear-history]')) {
    db.history = [];
    toast('已清空浏览记录');
    render();
  }

  const mySort = event.target.closest('[data-my-sort]');
  if (mySort) { state.myPostsSort = mySort.dataset.mySort; render(); }

  const commentTab = event.target.closest('[data-comment-tab]');
  if (commentTab) { state.commentTab = commentTab.dataset.commentTab; render(); }

  const favTab = event.target.closest('[data-fav-tab]');
  if (favTab) { state.favTab = favTab.dataset.favTab; render(); }

  const orderTab = event.target.closest('[data-order-tab]');
  if (orderTab) { state.orderTab = orderTab.dataset.orderTab; render(); }

  const productTab = event.target.closest('[data-product-tab]');
  if (productTab) { state.myProductTab = productTab.dataset.productTab; render(); }

  const txTab = event.target.closest('[data-tx-tab]');
  if (txTab) { state.txTab = txTab.dataset.txTab; render(); }

  const shopCat = event.target.closest('[data-shop-cat]');
  if (shopCat) { state.shopCategory = shopCat.dataset.shopCat; render(); }

  const noticeTab = event.target.closest('[data-notice-tab]');
  if (noticeTab) { state.noticeTab = noticeTab.dataset.noticeTab; render(); }

  const draftTab = event.target.closest('[data-draft-tab]');
  if (draftTab) { state.draftTab = draftTab.dataset.draftTab; render(); }

  const msgTab = event.target.closest('[data-msg-tab]');
  if (msgTab) { state.msgTab = msgTab.dataset.msgTab; render(); }

  const msgRead = event.target.closest('[data-msg-read]');
  if (msgRead) {
    const m = db.messages.find((x) => x.id === Number(msgRead.dataset.msgRead));
    if (m) m.unread = false;
    render();
  }

  const msgReadAll = event.target.closest('[data-msg-read-all]');
  if (msgReadAll) {
    db.messages.forEach((m) => { m.unread = false; });
    toast('已全部标记为已读');
    render();
  }

  const activityFilter = event.target.closest('[data-activity-filter]');
  if (activityFilter) { state.activityFilter = activityFilter.dataset.activityFilter; render(); }

  const handled = event.target.closest('[data-close-modal],[data-back],[data-nav],[data-banner-dot],[data-open-post],[data-open-product],[data-open-activity],[data-like-post],[data-fav-post],[data-fav-product],[data-fav-activity],[data-activity-filter],[data-channel],[data-market-cat],[data-market-sort],[data-filter-open],[data-filter-close],[data-filter-reset],[data-condition],[data-trade],[data-reply],[data-like-comment],[data-send-comment],[data-buy-product],[data-keyword],[data-do-search],[data-search-type],[data-review-status],[data-review-type],[data-review-approve],[data-review-reject],[data-focus-comment],[data-contact],[data-share],[data-upload],[data-expand-desc],[data-follow-user],[data-save-draft],[data-open-draft],[data-delete-draft],[data-del-post],[data-open-comment],[data-open-mention],[data-order-remind],[data-order-review],[data-refresh-product],[data-offshelf-product],[data-reshelf-product],[data-clear-history],[data-my-sort],[data-comment-tab],[data-fav-tab],[data-order-tab],[data-product-tab],[data-tx-tab],[data-shop-cat],[data-msg-tab],[data-msg-read],[data-msg-read-all],[data-act-join],[data-notice-tab],[data-draft-tab]');
  const looseButton = event.target.closest('button');
  if (!handled && looseButton && looseButton.type !== 'submit') toast('功能已响应');
});

document.body.addEventListener('input', (event) => {
  if (event.target.id === 'wallSearch') state.wallKeyword = event.target.value;
  if (event.target.id === 'marketSearch') state.marketKeyword = event.target.value;
  if (event.target.id === 'filterMinPrice') state.filterMinPrice = event.target.value;
  if (event.target.id === 'filterMaxPrice') state.filterMaxPrice = event.target.value;
  if (event.target.id === 'globalSearch') state.searchKeyword = event.target.value;
  if (['wallSearch', 'marketSearch', 'globalSearch', 'filterMinPrice', 'filterMaxPrice'].includes(event.target.id)) {
    clearTimeout(inputTimer);
    inputTimer = setTimeout(render, 220);
  }
});

document.body.addEventListener('change', async (event) => {
  const uploadTarget = event.target.dataset?.uploadInput;
  if (uploadTarget) {
    const max = uploadTarget === 'activity' ? 1 : uploadTarget === 'merchant' ? 5 : 9;
    const remain = max - state.formUploads[uploadTarget].length;
    const files = Array.from(event.target.files || []).slice(0, Math.max(0, remain));
    if (!files.length) return;
    if (files.some((file) => file.size > 5 * 1024 * 1024)) return toast('单张图片不能超过 5MB');
    const button = document.querySelector(`[data-upload="${uploadTarget}"]`);
    if (button) { button.disabled = true; button.lastChild.textContent = '上传中…'; }
    try {
      const urls = await Promise.all(files.map(previewUploadImage));
      state.formUploads[uploadTarget] = state.formUploads[uploadTarget].concat(urls.filter(Boolean)).slice(0, max);
      refreshUploadPreview(uploadTarget, max);
      toast('图片上传成功');
    } catch (error) {
      toast(error.message || '图片上传失败');
    } finally {
      event.target.value = '';
      if (button) button.disabled = false;
    }
    return;
  }
  if (event.target.id !== 'profileAvatarFile') return;
  const file = event.target.files?.[0];
  if (!file) return;
  if (file.size > 5 * 1024 * 1024) return toast('头像不能超过 5MB');
  const label = document.querySelector('label[for="profileAvatarFile"]');
  if (label) label.textContent = '上传中…';
  try {
    const url = await previewUploadImage(file);
    const preview = document.querySelector('#profileAvatarPreview');
    const value = document.querySelector('#profileAvatarValue');
    if (preview) preview.src = url;
    if (value) value.value = url;
    document.querySelectorAll('[data-avatar-preset]').forEach((button) => button.classList.remove('active'));
    toast('头像上传成功');
  } catch (error) {
    toast(error.message || '头像上传失败');
  } finally {
    if (label) label.textContent = '上传头像';
  }
});

document.body.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (event.target.id === 'previewAuthForm') { submitPreviewAuth(event.target); return; }
  if (event.target.id === 'profileEditForm') {
    const fd = new FormData(event.target);
    const nickname = String(fd.get('nickname') || '').trim();
    const school = String(fd.get('school') || '').trim();
    const preferences = fd.getAll('preferences').map(String);
    if (!nickname) return toast('请填写昵称');
    if (school.length > 60) return toast('学校名称不能超过 60 个字');
    if (preferences.length > 6) return toast('最多选择 6 个喜好');
    const submit = event.target.querySelector('[type="submit"]');
    if (submit) { submit.disabled = true; submit.textContent = '保存中…'; }
    try {
      const saved = await previewApiRequest('/api/users/me/profile', {
        method: 'PUT',
        data: { nickname, avatarUrl: String(fd.get('avatarUrl') || ''), school, grade: String(fd.get('grade') || ''), preferences }
      });
      db.user.name = saved.nickname || nickname;
      db.user.avatar = saved.avatarUrl || '';
      db.user.school = saved.school !== undefined ? saved.school : school;
      db.user.grade = saved.grade || '';
      db.user.preferences = Array.isArray(saved.preferences) ? saved.preferences : preferences;
      const auth = JSON.parse(localStorage.getItem('campusPreviewAuth') || '{}');
      auth.userInfo = { ...(auth.userInfo || {}), ...saved };
      localStorage.setItem('campusPreviewAuth', JSON.stringify(auth));
      toast('资料已保存');
      nav('profile');
    } catch (error) {
      toast(error.message || '保存失败');
      if (submit) { submit.disabled = false; submit.textContent = '保存资料'; }
    }
    return;
  }
  if (event.target.id === 'wallForm') {
    if (!requireLogin()) return;
    const fd = new FormData(event.target);
    const content = String(fd.get('content') || '').trim();
    if (!content) return toast('请输入内容');
    const topic = fd.get('type') || '随手拍';
    const isAnon = fd.get('anonymous') === 'on';
    const typeMap = { '表白': 'confession', '求助': 'help', '拼车': 'carpool', '美食': 'food', '学习': 'study', '活动': 'activity' };
    const tagMap = { '表白': '表白墙', '求助': '求助', '拼车': '拼车', '美食': '美食分享', '学习': '学习互助', '活动': '校园活动' };
    try {
      await previewApiRequest('/api/wall/posts', { method: 'POST', data: { type: typeMap[topic] || 'notice', content, location: fd.get('location') || '', isAnonymous: isAnon, visibility: 'public', imageUrls: state.formUploads.wall } });
      state.formUploads.wall = [];
      await hydrateBusinessData();
      showSuccess('已提交审核', isAnon ? '匿名发布成功，管理员通过后展示' : '管理员通过后会展示到校园墙', '查看校园墙', 'wall');
    } catch (error) { toast(error.message || '提交失败'); }
  }
  if (event.target.id === 'productForm') {
    if (!requireLogin()) return;
    const fd = new FormData(event.target);
    const title = String(fd.get('title') || '').trim();
    const price = Number(fd.get('price'));
    const desc = String(fd.get('desc') || '').trim();
    if (!title || !desc || price === undefined || isNaN(price)) return toast('请填写必填项');
    const condition = fd.get('成色 *') || '9成新';
    const category = fd.get('分类 *') || '数码';
    const tradeMethod = fd.get('交易方式 *') || '自提';
    const location = fd.get('location') || '校园内';
    const contact = fd.get('contact') || '';
    try {
      const categoryMap = { '数码': 'digital', '书籍': 'book', '日用': 'life', '美妆': 'beauty', '代步': 'more' };
      const conditionMap = { '全新': 'new', '9成新': 'good', '8.5成新': 'good', '8成新': 'fair', '7成新及以下': 'old' };
      const tradeMap = { '自提': 'offline', '邮寄': 'delivery', '自提 + 邮寄': 'pickup' };
      await previewApiRequest('/api/products', { method: 'POST', data: { title, price, description: desc, categoryKey: categoryMap[category] || 'more', conditionKey: conditionMap[condition] || 'unknown', tradeMethod: tradeMap[tradeMethod] || 'offline', location, contactWechat: contact, imageUrls: state.formUploads.product } });
      state.formUploads.product = [];
      await hydrateBusinessData();
      showSuccess('已提交审核', '管理员通过后商品将上架到二手市场', '查看二手市场', 'market');
    } catch (error) { toast(error.message || '提交失败'); }
  }
  if (event.target.id === 'activityForm') {
    if (!requireLogin()) return;
    const fd = new FormData(event.target);
    const title = String(fd.get('title') || '').trim();
    const time = String(fd.get('time') || '').trim();
    const location = String(fd.get('location') || '').trim();
    const desc = String(fd.get('desc') || '').trim();
    if (!title || !time || !location || !desc) return toast('请填写必填项');
    const cap = Number(fd.get('capacity'));
    const category = fd.get('category') || '其他';
    const processText = String(fd.get('process') || '').trim();
    try {
      const startAt = Number.isNaN(new Date(time).getTime()) ? new Date(Date.now() + 86400000).toISOString() : new Date(time).toISOString();
      await previewApiRequest('/api/activities', { method: 'POST', data: { title, startAt, location, category, capacity: cap || null, points: Number(fd.get('points')) || 0, description: desc, process: processText, coverUrl: state.formUploads.activity[0] || '', imageUrls: state.formUploads.activity } });
      state.formUploads.activity = [];
      await hydrateBusinessData();
      showSuccess('已提交审核', '管理员审核通过后会展示到素拓活动页', '查看活动', 'activities');
    } catch (error) { toast(error.message || '提交失败'); }
  }
  if (event.target.id === 'merchantForm') {
    if (!requireLogin()) return;
    const fd = new FormData(event.target);
    const shopName = String(fd.get('shopName') || '').trim();
    const contact = String(fd.get('contact') || '').trim();
    const phone = String(fd.get('phone') || '').trim();
    const address = String(fd.get('address') || '').trim();
    const desc = String(fd.get('desc') || '').trim();
    if (!shopName || !contact || !phone || !address || !desc) return toast('请填写必填项');
    try {
      await previewApiRequest('/api/merchants', { method: 'POST', data: { shopName, category: fd.get('category') || 'other', contactName: contact, phone, address, promo: String(fd.get('promo') || '').trim(), description: desc, logoUrl: state.formUploads.merchant[0] || '', coverUrls: state.formUploads.merchant.slice(1) } });
      state.formUploads.merchant = [];
      await hydrateBusinessData();
      showSuccess('申请已提交', '管理员审核通过后店铺将上线展示', '查看周边商家', 'nearbyShops');
    } catch (error) { toast(error.message || '提交失败'); }
  }
  if (event.target.id === 'noticeForm') {
    if (!requireLogin()) return;
    const fd = new FormData(event.target);
    const title = String(fd.get('title') || '').trim();
    const content = String(fd.get('content') || '').trim();
    const type = fd.get('type') || '公告';
    if (!title || !content) return toast('请填写必填项');
    db.notices.unshift({
      id: Date.now(),
      type,
      title,
      content,
      time: new Date().toISOString().slice(0, 10),
      author: db.user.name,
      pinned: fd.get('pinned') === 'on'
    });
    showSuccess('公告已发布', '公告已展示到公告栏', '去公告栏', 'notices');
  }
  if (event.target.id === 'registerForm') {
    if (!requireLogin()) return;
    const fd = new FormData(event.target);
    const name = String(fd.get('name') || '').trim();
    const studentId = String(fd.get('studentId') || '').trim();
    const college = String(fd.get('college') || '').trim();
    const className = String(fd.get('className') || '').trim();
    if (!name || !studentId || !college || !className) return toast('请填写必填项');
    const a = db.activities.find((x) => x.id === Number(state.activityId));
    if (!a) return toast('活动不存在');
    try {
      await previewApiRequest(`/api/activities/${a.id}/register`, { method: 'POST' });
      await hydrateBusinessData();
      showSuccess('报名成功', `已报名「${a.title}」\n报名人：${name} ${className}`, '返回活动详情', 'activityDetail');
    } catch (error) {
      toast(error.message || '报名失败，请重试');
    }
  }
});

/* ================= Banner 轮播 ================= */

let bannerDragging = false;
let bannerJustDragged = false;

function goBanner(i, animate = true) {
  const n = homeBanners.length;
  state.bannerIndex = ((i % n) + n) % n;
  const track = app.querySelector('.banner-track');
  if (track) {
    track.style.transition = animate ? 'transform 0.45s cubic-bezier(0.22, 0.61, 0.36, 1)' : 'none';
    track.style.transform = `translate3d(-${state.bannerIndex * 100}%, 0, 0)`;
  }
  app.querySelectorAll('.banner-dot').forEach((d, di) => d.classList.toggle('active', di === state.bannerIndex));
}

function startBannerAutoplay() {
  setInterval(() => {
    if (state.route !== 'home' || bannerDragging || document.hidden) return;
    if (!app.querySelector('.banner-track')) return;
    goBanner(state.bannerIndex + 1);
  }, 3500);
}

/* 手势滑动（pointer 事件委托，兼容鼠标与触摸，且不受 re-render 影响） */
let bStartX = 0, bStartY = 0, bDelta = 0, bActive = false, bLocked = '';
app.addEventListener('pointerdown', (e) => {
  const banner = e.target.closest('.home-v3-banner');
  if (!banner || state.route !== 'home') return;
  bActive = true; bLocked = '';
  bStartX = e.clientX; bStartY = e.clientY; bDelta = 0;
  const track = banner.querySelector('.banner-track');
  if (track) track.style.transition = 'none';
}, true);
app.addEventListener('pointermove', (e) => {
  if (!bActive) return;
  const dx = e.clientX - bStartX, dy = e.clientY - bStartY;
  if (!bLocked) {
    if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) bLocked = 'x';
    else if (Math.abs(dy) > 8) { bLocked = 'y'; }
  }
  if (bLocked !== 'x') return;
  bannerDragging = true;
  bDelta = dx;
  const banner = app.querySelector('.home-v3-banner');
  const track = banner && banner.querySelector('.banner-track');
  if (track && banner) {
    const w = banner.clientWidth || 1;
    track.style.transform = `translate3d(calc(${-state.bannerIndex * 100}% + ${bDelta}px), 0, 0)`;
    if (e.cancelable) e.preventDefault();
  }
}, true);
function bannerEnd() {
  if (!bActive) return;
  bActive = false;
  const wasDrag = bannerDragging;
  bannerDragging = false;
  if (!wasDrag || bLocked !== 'x') { bDelta = 0; return; }
  bannerJustDragged = true;
  setTimeout(() => { bannerJustDragged = false; }, 300);
  const banner = app.querySelector('.home-v3-banner');
  const w = banner ? banner.clientWidth : 1;
  const threshold = Math.min(60, w * 0.18);
  if (bDelta < -threshold) goBanner(state.bannerIndex + 1);
  else if (bDelta > threshold) goBanner(state.bannerIndex - 1);
  else goBanner(state.bannerIndex);
  bDelta = 0;
}
app.addEventListener('pointerup', bannerEnd, true);
app.addEventListener('pointercancel', bannerEnd, true);

/* ================= 无限滚动：监听注册 ================= */

app.addEventListener('scroll', onFeedScroll, true);

const backTopBtn = document.querySelector('#backTop');
if (backTopBtn) {
  backTopBtn.addEventListener('click', () => {
    const page = app.querySelector('.page');
    if (page) page.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

startBannerAutoplay();
hydrateBusinessData().finally(render);
setInterval(applyTimeTheme, 60000);
setInterval(async () => {
  if (document.hidden || state.liveSyncBusy || !routeDataKeys(state.route).length) return;
  state.liveSyncBusy = true;
  const route = state.route;
  try {
    await syncRouteData(route);
  } finally {
    state.liveSyncBusy = false;
  }
}, 2000);

document.addEventListener('visibilitychange', () => {
  if (!document.hidden) syncRouteData(state.route, true);
});
