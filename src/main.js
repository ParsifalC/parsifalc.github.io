import { contentByLocale, getContent } from './content.js';
import { projectArt, projectThumbnail } from './art.js?v=rain-1';
import { createSoundtrack, soundtrackTitle } from './soundtrack.js?v=hidden-celesta-1';
import { track, trackOnce } from './analytics.js';
import { createLocaleController } from './i18n.js';

const $ = selector => document.querySelector(selector);
const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

const COPY = {
  en: {
    pageTitle: 'Parsifal — The Construct · Digital Gallery',
    metaDescription: "Step inside Parsifal's digital construct. Explore AI products, agent collaboration, automation infrastructure, and iOS interaction craft.",
    skipLink: 'Browse works directly',
    worldContainerLabel: 'Explorable 3D digital gallery',
    worldCanvasLabel: 'Gallery. Drag to look around, use arrow keys or WASD to move, or open the floor map or works index.',
    hotspotsLabel: 'Exhibit entrances',
    brandLabel: 'Parsifal, return to entrance',
    navLabel: 'Main navigation',
    navMapLabel: 'Floor map',
    navMapHtml: '<span class="nav-detail">Floor </span>Map',
    navIndexLabel: 'Works index',
    navIndexHtml: 'Works<span class="nav-detail"> Index</span>',
    navWriting: 'Writing',
    navArchiveLabel: 'Time archive',
    navArchiveHtml: '<span class="nav-detail">Time </span>Archive',
    navAbout: 'About',
    langSwitchText: '中文',
    langSwitchLabel: 'Switch to Chinese',
    introCaption: 'Beyond the code, step into my world.',
    introDescriptionHtml: 'AI products, agents, and automation systems.<br>Ideas built into real tools, in an ongoing exploration.',
    enterLabel: 'Enter Gallery',
    enteringLabel: 'Entering…',
    fallbackEnterLabel: 'Browse works',
    browseWorks: 'Browse works',
    exploreHint: 'Drag to look · Click an exhibit to inspect',
    focusEnter: 'Inspect',
    miniMapLabel: 'Current gallery location',
    miniMapOpenLabel: 'Open full floor map',
    miniMapSvgLabel: 'Exhibit layout and current position',
    touchControlsLabel: 'Movement controls',
    moveForward: 'Move forward',
    moveLeft: 'Move left',
    moveBackward: 'Move backward',
    moveRight: 'Move right',
    loadLoading: 'Building space',
    loadReady: 'Space ready',
    loadFallback: 'Lite mode',
    keyboardHintsHtml: '<span><kbd>W A S D</kbd> Move</span><span><span class="drag-icon">↔</span> Drag to look</span><span><kbd>E</kbd> Inspect</span>',
    settingsButtonLabel: 'Display and control settings',
    closePanelLabel: 'Close panel',
    enteredAnnounce: 'Entered the gallery. Drag to look around, use arrow keys to move, or click an exhibit.',
    travelAnnounce: title => 'Moving to the ' + title + ' exhibit.',
    notFoundAnnounce: 'Exhibit not found. Opened the works index.',
    inspectProject: title => 'Inspect ' + title,
    accessLabels: { open: 'Open Source', private: 'Independent · Closed Source', community: 'Community' },
    allWorksBack: '← All works',
    visitExhibit: 'Visit exhibit',
    indexTitleHtml: 'Works Index<span class="green-period">.</span>',
    searchPlaceholder: 'Search projects, domains, or stack…',
    searchLabel: 'Search works',
    categoryListLabel: 'Project categories',
    allCategory: 'All',
    emptyTitle: 'No matching works',
    emptySubtitle: 'Try another keyword, or browse all projects.',
    resetFilters: 'Reset filters →',
    aboutParsifal: 'About Parsifal ↗',
    mapTitleHtml: 'Floor Map<span class="green-period">.</span>',
    mapLeadFallback: 'Click an exhibit to read its project overview.',
    mapLead3d: 'Select an exhibit and the camera will guide you there.',
    mapFloorLabel: 'Gallery floor plan',
    mapNodeAria: (isFallback, title) => (isFallback ? 'Inspect ' : 'Go to ') + title + ' exhibit',
    mapEntrance: '↑ ENTRANCE',
    contactPrompt: 'Happy to talk engineering, craft, or the next idea worth building.',
    copyEmail: 'Copy email',
    exploreWorksBtn: 'Explore my works →',
    emailCopied: 'Email copied',
    emailCopyFallback: 'You can select and copy the email address directly.',
    settingsHeading: 'Explore at your own pace.',
    langLabel: 'Language',
    langDesc: 'Defaults to English and adapts to visitor origin. You can override it anytime.',
    langAuto: detected => 'Auto (' + (detected === 'zh' ? '简体中文' : 'English') + ')',
    qualityLabel: 'Visual quality',
    qualityDesc: 'Auto prefers high detail and switches to balanced if startup is slow.',
    qualityAuto: auto => auto === 'high' ? 'High · Auto' : 'Balanced · Auto',
    qualityHigh: 'High',
    qualityBalanced: 'Balanced',
    qualityLow: 'Low',
    motionLabel: 'Reduce motion',
    motionDesc: 'Pause sculpture motion and jump directly to exhibits.',
    soundLabel: 'Ambient sound',
    soundDesc: 'Five clean ambient tracks transition with each space. Enabled by default.',
    controlsHtml: '<span><kbd>W A S D</kbd> or arrows to move</span><span><kbd>M</kbd> Floor map</span><span><kbd>I</kbd> Works index</span><span><kbd>E</kbd> Inspect nearby exhibit</span><span><kbd>Esc</kbd> Close panel</span><span>Drag canvas · Look around</span>',
    settingsFootnoteSystem: 'Following your system reduce-motion preference. You can also explore entirely via the floor map and works index.',
    settingsFootnoteBrowser: 'Display preferences are saved in this browser. You can also explore entirely via the floor map and works index.',
    musicRoomLink: 'Listen to the 5 ambient tracks →',
    switchTo3d: 'Try 3D gallery',
    switchToLite: 'Switch to lite mode',
    soundMuteLabel: 'Mute ambient sound',
    soundEnableLabel: 'Enable ambient sound',
    soundWaitingTitle: 'Sound enabled — interact with the page to start playback',
    soundLoadingTitle: 'Preparing soundtrack…',
    soundPlayingTitle: title => 'Now playing: ' + title,
    soundOffTitle: 'Enable adaptive ambient soundtrack',
    soundWaitingNow: 'Sound enabled — click or press any key to begin playback.',
    soundLoadingNow: 'Preparing soundtrack…',
    soundPlayingNow: title => 'Now playing: ' + title + ' · Clean loop',
    soundOffNow: 'When enabled, music crossfades naturally between gallery spaces.',
    soundErrorContinuing: 'Next track failed to load; keeping current music playing.',
    soundErrorStopped: 'Unable to start audio. Please try toggling sound again.',
    demoPlay: 'Play Demo',
    demoPause: 'Pause Demo',
    demoReducedToast: 'Reduced motion is active; displaying a static concept diagram.',
  },
  zh: {
    pageTitle: 'Parsifal — The Construct · 数字构造空间',
    metaDescription: '走进 Parsifal 的数字构造空间。探索 AI 产品、Agent 协作、自动化基础设施与 iOS 交互作品。',
    skipLink: '直接浏览作品',
    worldContainerLabel: '可探索的三维数字展馆',
    worldCanvasLabel: '展馆。拖动观察，方向键或 WASD 移动；也可使用展区地图或作品索引。',
    hotspotsLabel: '展台入口',
    brandLabel: 'Parsifal，返回入口',
    navLabel: '主导航',
    navMapLabel: '展区地图',
    navMapHtml: '<span class="nav-detail">展区</span>地图',
    navIndexLabel: '作品索引',
    navIndexHtml: '作品<span class="nav-detail">索引</span>',
    navWriting: '阅览室',
    navArchiveLabel: '时间档案',
    navArchiveHtml: '<span class="nav-detail">时间</span>档案',
    navAbout: '关于我',
    langSwitchText: 'EN',
    langSwitchLabel: 'Switch to English',
    introCaption: '在代码之外，走进我的世界。',
    introDescriptionHtml: 'AI 产品、Agent 与自动化系统。<br>一些想法，一些作品，一直在继续的探索。',
    enterLabel: '开始探索',
    enteringLabel: '正在进入…',
    fallbackEnterLabel: '浏览作品',
    browseWorks: '直接浏览作品',
    exploreHint: '拖动观察 · 点击展台查看作品',
    focusEnter: '查看',
    miniMapLabel: '当前展馆位置',
    miniMapOpenLabel: '打开完整展区地图',
    miniMapSvgLabel: '展台分布与当前位置',
    touchControlsLabel: '移动控制',
    moveForward: '向前移动',
    moveLeft: '向左移动',
    moveBackward: '向后移动',
    moveRight: '向右移动',
    loadLoading: '正在构建空间',
    loadReady: '空间已就绪',
    loadFallback: '轻量浏览',
    keyboardHintsHtml: '<span><kbd>W A S D</kbd> 移动</span><span><span class="drag-icon">↔</span> 拖动观察</span><span><kbd>E</kbd> 查看</span>',
    settingsButtonLabel: '显示与操作设置',
    closePanelLabel: '关闭面板',
    enteredAnnounce: '已进入展馆。拖动观察，使用方向键移动，或点击展台。',
    travelAnnounce: title => '正在前往 ' + title + ' 展台。',
    notFoundAnnounce: '未找到这个展项，已打开作品索引。',
    inspectProject: title => '查看 ' + title,
    accessLabels: { open: '开源作品', private: '独立项目 · 源码未公开', community: '社区贡献' },
    allWorksBack: '← 全部作品',
    visitExhibit: '前往展台',
    indexTitleHtml: '作品索引<span class="green-period">.</span>',
    searchPlaceholder: '搜索项目、方向或技术…',
    searchLabel: '搜索作品',
    categoryListLabel: '作品分类',
    allCategory: '全部',
    emptyTitle: '没有找到相关作品',
    emptySubtitle: '换一个关键词，或查看全部项目。',
    resetFilters: '清除筛选 →',
    aboutParsifal: '关于 Parsifal ↗',
    mapTitleHtml: '展区地图<span class="green-period">.</span>',
    mapLeadFallback: '点击展台，直接阅读对应的作品介绍。',
    mapLead3d: '选择展台，镜头会带你前往。',
    mapFloorLabel: '展馆平面图',
    mapNodeAria: (isFallback, title) => (isFallback ? '查看' : '前往') + ' ' + title + ' 展台',
    mapEntrance: '↑ ENTRANCE / 入口',
    contactPrompt: '聊聊技术、作品，或者下一个值得尝试的想法。',
    copyEmail: '复制邮箱',
    exploreWorksBtn: '看看我的作品 →',
    emailCopied: '邮箱已复制',
    emailCopyFallback: '可以直接选择邮箱地址复制。',
    settingsHeading: '以舒服的方式探索。',
    langLabel: '显示语言',
    langDesc: '默认英文，自动根据访客来源切换中文或英文，也可手动固定。',
    langAuto: detected => '自动（' + (detected === 'zh' ? '简体中文' : '英文') + '）',
    qualityLabel: '画面精细度',
    qualityDesc: '自动模式优先使用精细，加载较慢时切换为均衡。',
    qualityAuto: auto => auto === 'high' ? '精细 · 自动' : '均衡 · 自动',
    qualityHigh: '精细',
    qualityBalanced: '均衡',
    qualityLow: '轻量',
    motionLabel: '减少动态效果',
    motionDesc: '静止装置动画，并直接到达目的地。',
    soundLabel: '环境声音',
    soundDesc: '五首纯净音乐随场景切换，默认开启，可随时关闭。',
    controlsHtml: '<span><kbd>W A S D</kbd> 或方向键移动</span><span><kbd>M</kbd> 展区地图</span><span><kbd>I</kbd> 作品索引</span><span><kbd>E</kbd> 查看附近展台</span><span><kbd>Esc</kbd> 关闭面板</span><span>拖动画面 · 调整视角</span>',
    settingsFootnoteSystem: '已遵循系统的减少动态效果设置。也可以完全通过地图和作品索引参观。',
    settingsFootnoteBrowser: '显示偏好会保存在当前浏览器。也可以完全通过地图和作品索引参观。',
    musicRoomLink: '试听五首纯净版音乐 →',
    switchTo3d: '尝试空间模式',
    switchToLite: '切换至轻量浏览',
    soundMuteLabel: '关闭环境声音',
    soundEnableLabel: '开启环境声音',
    soundWaitingTitle: '声音已开启，点击页面开始播放',
    soundLoadingTitle: '正在准备音乐…',
    soundPlayingTitle: title => '正在播放：' + title,
    soundOffTitle: '开启随场景变化的背景音乐',
    soundWaitingNow: '声音已开启，点击页面后开始播放。',
    soundLoadingNow: '正在准备音乐…',
    soundPlayingNow: title => '正在播放：' + title + ' · 无底噪版',
    soundOffNow: '开启后，音乐会随参观场景自然过渡。',
    soundErrorContinuing: '下一首暂未加载成功，继续播放当前音乐。',
    soundErrorStopped: '音乐暂时无法播放，请再点一次声音开关。',
    demoPlay: '播放示意',
    demoPause: '暂停示意',
    demoReducedToast: '减少动态效果已开启，当前展示静态示意。',
  },
};

const localeCtrl = createLocaleController({
  onChange() {
    applyLocale();
  },
});
const copy = () => COPY[localeCtrl.locale];
const localized = () => getContent(localeCtrl.locale);
const currentProject = id => localized().getProject(id);
const category = id => localized().categories.find(c => c.id === id);

const panel = $('#panel');
const content = $('#panel-content');
const canvas = $('#world');
const enterButton = $('#enter-button');
const enterLabel = enterButton.querySelector('span');
const exhibitCount = $('#exhibit-count');
const mediaMotion = matchMedia('(prefers-reduced-motion: reduce)');
const coarsePointer = matchMedia('(pointer: coarse)');

function readSettings() {
  let saved;
  try { saved = JSON.parse(localStorage.getItem('construct-settings')); } catch { /* Use automatic settings. */ }
  return {
    quality: ['low', 'balanced', 'high'].includes(saved?.quality) ? saved.quality : 'auto',
    motion: saved?.motion === 'reduced' ? 'reduced' : 'auto',
  };
}
const settings = readSettings();
const startupBudget = 1000;
let automaticQuality = 'high';
const effectiveQuality = () => settings.quality === 'auto' ? automaticQuality : settings.quality;
const automaticLabel = () => copy().qualityAuto(automaticQuality);
let world = null, explored = false, failed = false, loadState = 'loading', nearest = null, filter = 'all', query = '', toastTimer;
let lastFocus = null, sound = null, soundOn = false;
let selectedTrack = 'green', travelMusicUntil = 0, travelMusicTimer;
let activeRoute = null, pendingProjectSource = null;
const shortTitles = { teacher: 'Teacher' };
const shortTitle = project => shortTitles[project.id] || project.title;
const reduced = () => settings.motion === 'reduced' || mediaMotion.matches;
const saveSettings = () => { try { localStorage.setItem('construct-settings', JSON.stringify(settings)); } catch { /* Browsing remains available when storage is disabled. */ } };

function toast(message){const t=$('#toast');t.textContent=message;t.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>{t.hidden=true;},3200);}
function announce(message){$('#announcer').textContent=message;}
function externalLink(link, project){const url=new URL(link.url);if(url.protocol!=='https:')return '';return '<a class="outline-button" href="'+escape(url.href)+'" target="_blank" rel="noopener noreferrer" data-track-project-link data-project-id="'+escape(project.id)+'" data-project-title="'+escape(project.title)+'" data-link-label="'+escape(link.label)+'">'+escape(link.label)+'<span aria-hidden="true">↗</span></a>';}
function applyMotion(){document.body.classList.toggle('reduced-motion',reduced());world?.setReducedMotion(reduced());}
applyMotion();mediaMotion.addEventListener('change',applyMotion);

function syncStatusLabels() {
  const c = copy();
  const { projects, featuredProjects } = localized();
  $('#load-status').textContent = loadState === 'ready' ? c.loadReady : loadState === 'fallback' ? c.loadFallback : c.loadLoading;
  exhibitCount.textContent = failed
    ? projects.length + ' WORKS'
    : String(featuredProjects.length).padStart(2, '0') + ' EXHIBITS';
  if (failed) {
    enterLabel.textContent = c.fallbackEnterLabel;
  } else if (enterButton.hasAttribute('aria-busy')) {
    enterLabel.textContent = c.enteringLabel;
  } else {
    enterLabel.textContent = c.enterLabel;
  }
}

function applyLocale() {
  const c = copy();
  document.title = c.pageTitle;
  const metaDesc = $('meta[name="description"]');
  if (metaDesc) metaDesc.setAttribute('content', c.metaDescription);
  $('.skip-link').textContent = c.skipLink;
  $('#world-container').setAttribute('aria-label', c.worldContainerLabel);
  canvas.setAttribute('aria-label', c.worldCanvasLabel);
  $('#hotspots').setAttribute('aria-label', c.hotspotsLabel);
  $('.brand').setAttribute('aria-label', c.brandLabel);
  $('.header-nav').setAttribute('aria-label', c.navLabel);

  const mapBtn = $('.header-nav [data-action="map"]');
  mapBtn.setAttribute('aria-label', c.navMapLabel);
  mapBtn.querySelector('[data-nav="map"]').innerHTML = c.navMapHtml;

  const indexBtn = $('.header-nav [data-action="index"]');
  indexBtn.setAttribute('aria-label', c.navIndexLabel);
  indexBtn.querySelector('[data-nav="index"]').innerHTML = c.navIndexHtml;

  $('[data-nav-label="writing"]').textContent = c.navWriting;

  const archiveLink = $('.nav-archive');
  archiveLink.setAttribute('aria-label', c.navArchiveLabel);
  archiveLink.querySelector('[data-nav="archive"]').innerHTML = c.navArchiveHtml;

  $('[data-nav-label="about"]').textContent = c.navAbout;

  const langBtn = $('[data-action="toggle-lang"]');
  if (langBtn) {
    langBtn.setAttribute('aria-label', c.langSwitchLabel);
    langBtn.querySelector('.lang-pill').textContent = c.langSwitchText;
  }

  $('.intro-caption').textContent = c.introCaption;
  $('.intro-description').innerHTML = c.introDescriptionHtml;
  $('.intro-actions .text-button-label').textContent = c.browseWorks;
  $('#explore-hint-text').textContent = c.exploreHint;
  $('#focus-enter-label').textContent = c.focusEnter;

  $('.mini-map').setAttribute('aria-label', c.miniMapLabel);
  $('.mini-map-open').setAttribute('aria-label', c.miniMapOpenLabel);
  $('#mini-map-svg').setAttribute('aria-label', c.miniMapSvgLabel);

  const touch = $('#touch-controls');
  touch.setAttribute('aria-label', c.touchControlsLabel);
  touch.querySelector('[data-move="forward"]').setAttribute('aria-label', c.moveForward);
  touch.querySelector('[data-move="left"]').setAttribute('aria-label', c.moveLeft);
  touch.querySelector('[data-move="backward"]').setAttribute('aria-label', c.moveBackward);
  touch.querySelector('[data-move="right"]').setAttribute('aria-label', c.moveRight);

  $('#keyboard-hints').innerHTML = c.keyboardHintsHtml;
  $('#settings-button')?.setAttribute('aria-label', c.settingsButtonLabel);
  $('.panel-brand').setAttribute('aria-label', c.brandLabel);
  $('.panel-header [data-action="close"]').setAttribute('aria-label', c.closePanelLabel);

  for (const [id, button] of hotspots) {
    const project = currentProject(id);
    if (project) button.setAttribute('aria-label', c.inspectProject(project.title));
  }

  syncStatusLabels();
  updateSoundUI();
  hotspotLayout = null;
  if (panel.open) route(true);
  localeCtrl.markReady();
}

function navigate(hash, source){
  if(hash.startsWith('project/'))pendingProjectSource=source||null;
  if(location.hash==='#'+hash){route();return;}
  if(!panel.open)lastFocus=document.activeElement;
  history.pushState({constructPanel:true},'', '#'+hash);route();
}
function clearPanel(replace=false){
  if(!panel.open&&!location.hash)return;
  history.replaceState(null,'',location.pathname+location.search);route();
}
function setExploring(value){
  hotspotLayout = null;
  explored=value;document.body.classList.toggle('exploring',value);
  $('#intro').inert=value;
  $('#crosshair').hidden=!value||failed;
  $('#touch-controls').hidden=!value||failed||!(coarsePointer.matches||innerWidth<=760);
  $('#explore-hint').hidden=!value||failed||!!nearest;
  if (!value) {
    releaseAllTouchMoves();
    nearest = null;
    $('#focus-exhibit').hidden = true;
    $('#location-label').textContent = '00 / ARRIVAL';
    for (const button of hotspots.values()) button.dataset.visible = 'false';
  }
  syncSound();
}
function clearPendingEntry() {
  if (!enterButton.hasAttribute('aria-busy')) return false;
  enterButton.removeAttribute('aria-busy');
  syncStatusLabels();
  return true;
}
function enter() {
  if (failed) return navigate('index');
  if (!world) {
    enterButton.setAttribute('aria-busy', 'true');
    syncStatusLabels();
    return;
  }
  const enteredNow = !explored;
  setExploring(true);
  world.start();
  canvas.focus({ preventScroll: true });
  announce(copy().enteredAnnounce);
  if (enteredNow) trackOnce('gallery_enter', 'gallery_enter', { source: 'entrance', quality: effectiveQuality() });
}
function travelTo(id, source = 'map'){
  const project = currentProject(id);
  if (!project) return;
  if (failed || !world) { navigate('project/' + id, source); return; }
  const enteredNow = !explored;
  travelMusicUntil = performance.now() + 4000;
  clearTimeout(travelMusicTimer);
  travelMusicTimer = setTimeout(() => { travelMusicUntil = 0; syncSound(); }, 4000);
  clearPanel(true);
  setExploring(true);
  world.goTo(id);
  canvas.focus({ preventScroll: true });
  announce(copy().travelAnnounce(project.title));
  if (enteredNow) trackOnce('gallery_enter', 'gallery_enter', { source: 'travel', quality: effectiveQuality() });
  track('exhibit_travel', { id: project.id, title: project.title, source });
}
function goHome(){clearPendingEntry();travelMusicUntil=0;clearTimeout(travelMusicTimer);clearPanel(true);setExploring(false);world?.home();enterButton.focus({preventScroll:true});}

function renderProject(project){
  const c = copy();
  const { projects, featuredProjects } = localized();
  panel.className='project-panel';$('#panel-path').textContent='EXHIBIT / '+project.number;
  const featured=featuredProjects.findIndex(p=>p.id===project.id);
  const next=featured>=0?featuredProjects[(featured+1)%featuredProjects.length]:projects[(projects.indexOf(project)+1)%projects.length];
  const art=projectArt(project, localeCtrl.locale);
  content.innerHTML='<button class="back-text" data-action="index">'+escape(c.allWorksBack)+'</button>'+
    '<div class="panel-kicker">'+escape(category(project.category)?.en||'PROJECT')+' / '+project.number+'</div>'+
    '<h2 id="panel-title" tabindex="-1">'+escape(project.title)+'</h2><p class="panel-lead">'+escape(project.summary)+'</p>'+
    '<div class="project-category"><span>'+escape(project.kicker)+' / '+escape(project.year)+'</span><span class="status-tag '+project.access+'">'+escape(c.accessLabels[project.access])+'</span></div>'+art+
    '<p class="project-description">'+escape(project.description)+'</p><div class="tech-list">'+project.tech.map(t=>'<span>'+escape(t)+'</span>').join('')+'</div>'+
    '<div class="detail-highlights">'+project.highlights.map((h,i)=>'<div class="detail-highlight"><span class="highlight-num">0'+(i+1)+'</span><div><h3>'+escape(h.title)+'</h3><p>'+escape(h.text)+'</p></div></div>').join('')+'</div>'+
    '<p class="project-role">'+escape(project.role)+'</p><div class="project-links">'+project.links.map(link=>externalLink(link,project)).join('')+(featured>=0&&!failed?'<button class="outline-button" data-action="travel" data-id="'+project.id+'">'+escape(c.visitExhibit)+' <span>↗</span></button>':'')+'</div>'+
    '<div class="project-paging"><span>CONTINUE EXPLORING</span><button data-action="project" data-id="'+next.id+'">'+escape(next.title)+' →</button></div>';
}

function projectMatchesQuery(project, term) {
  if (!term) return true;
  const enProject = contentByLocale.en.getProject(project.id);
  const zhProject = contentByLocale.zh.getProject(project.id);
  const haystack = [
    project.title,
    enProject?.kicker, enProject?.summary,
    zhProject?.kicker, zhProject?.summary,
    ...project.tech,
  ].filter(Boolean).join(' ').toLocaleLowerCase();
  return haystack.includes(term);
}

function projectRows(){
  const c = copy();
  const { projects } = localized();
  const term=query.trim().toLocaleLowerCase();
  const visible=projects.filter(p=>(filter==='all'||p.category===filter)&&projectMatchesQuery(p, term));
  $('#result-count').textContent=String(visible.length).padStart(2,'0')+' / '+String(projects.length).padStart(2,'0');
  const list=$('#project-list');
  list.innerHTML = visible.map(project => `
    <button class="project-row" data-action="project" data-id="${project.id}">
      <span class="row-number">${project.number}</span>
      ${projectThumbnail(project)}
      <span class="row-main">
        <strong>${escape(project.title)}</strong>
        <span>${escape(project.summary)}</span>
      </span>
      <span class="row-category">${escape(category(project.category)?.label || '')}</span>
      <span class="row-arrow" aria-hidden="true">↗</span>
    </button>`).join('') || `
    <div class="empty-state">
      <strong>${escape(c.emptyTitle)}</strong>
      <span>${escape(c.emptySubtitle)}</span><br>
      <button data-action="reset-search">${escape(c.resetFilters)}</button>
    </div>`;
}
function renderIndex(){
  const c = copy();
  const { categories } = localized();
  panel.className='wide';$('#panel-path').textContent='DIRECTORY / ALL WORKS';
  content.innerHTML='<div class="index-topline"><h2 id="panel-title" tabindex="-1">'+c.indexTitleHtml+'</h2><span class="index-count" id="result-count"></span>'+
    '<div class="search-wrap"><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8" cy="8" r="5.5"/><path d="m12 12 5 5"/></svg><input id="project-search" type="search" placeholder="'+escape(c.searchPlaceholder)+'" aria-label="'+escape(c.searchLabel)+'" autocomplete="off" value="'+escape(query)+'"></div></div>'+
    '<div class="filter-list" aria-label="'+escape(c.categoryListLabel)+'">'+[{id:'all',label:c.allCategory},...categories].map(cat=>'<button class="filter-button '+(filter===cat.id?'active':'')+'" data-action="filter" data-filter="'+cat.id+'" aria-pressed="'+(filter===cat.id)+'">'+escape(cat.label)+'</button>').join('')+'</div><div class="project-list" id="project-list" aria-live="polite"></div>';
  projectRows();$('#project-search').addEventListener('input',e=>{query=e.target.value;projectRows();});
  content.insertAdjacentHTML('beforeend','<div class="index-footer"><button class="text-button" data-action="about">'+escape(c.aboutParsifal)+'</button></div>');
}
function renderMap(){
  const c = copy();
  const { featuredProjects } = localized();
  panel.className = 'wide map-panel';
  $('#panel-path').textContent = 'SPATIAL INDEX / FLOOR 01';
  const pairs = [];
  for (let i = featuredProjects.length - 2; i >= 0; i -= 2) pairs.push([i, i + 1]);
  const lead = failed ? c.mapLeadFallback : c.mapLead3d;
  const floorPlan = pairs.map(pair => {
    const nodes = pair.map(index => {
      const project = featuredProjects[index];
      const title = shortTitle(project);
      return `<button class="floor-node ${nearest === project.id ? 'active' : ''}"
        data-action="travel" data-id="${project.id}" aria-label="${escape(c.mapNodeAria(failed, project.title))}">
        ${project.number}<small>${escape(title)}</small>
      </button>`;
    });
    return '<div class="floor-map-pair">' + nodes.join('') + '</div>';
  });
  const legend = featuredProjects.map(project => `
    <button data-action="travel" data-id="${project.id}">
      <span>${project.number}</span>
      <span><strong>${escape(project.title)}</strong><small>${escape(project.kicker)}</small></span>
      <span class="legend-arrow" aria-hidden="true">↗</span>
    </button>`);
  content.innerHTML = `
    <h2 id="panel-title" tabindex="-1">${c.mapTitleHtml}</h2>
    <p class="panel-lead">${escape(lead)}</p>
    <div class="map-layout">
      <div class="floor-map" aria-label="${escape(c.mapFloorLabel)}">
        ${floorPlan.join('')}
        <span class="floor-map-entry">${escape(c.mapEntrance)}</span>
      </div>
      <div class="map-legend">${legend.join('')}</div>
    </div>`;
}
function renderAbout(contactOnly=false){
  const c = copy();
  const { profile } = localized();
  panel.className='about-panel';$('#panel-path').textContent=contactOnly?'CONNECTION / SAY HELLO':'IDENTITY / THE MAKER';
  content.innerHTML='<div class="panel-kicker">'+(contactOnly?'LET’S MAKE SOMETHING':'THE PERSON BEHIND THE CODE')+'</div><h2 class="about-title" id="panel-title" tabindex="-1">'+(contactOnly?'Say hello<span>.</span>':'Hi, I’m<br>Parsifal<span>.</span>')+'</h2>'+
    (contactOnly?'': '<div class="about-meta"><span>'+escape(profile.title)+'</span><span>↗ '+escape(profile.location)+'</span></div><p class="about-copy">'+escape(profile.bio)+'</p><div class="section-label">AN ONGOING JOURNEY</div>'+profile.timeline.map(t=>'<div class="timeline-item"><span>'+escape(t.year)+'</span><div><h3>'+escape(t.title)+'</h3><p>'+escape(t.text)+'</p></div></div>').join('')+'<div class="section-label">HOW I LIKE TO BUILD</div><div class="principles">'+profile.principles.map(p=>'<span>'+escape(p)+'</span>').join('')+'</div>')+
    '<div class="contact-block"><div class="section-label">OPEN TO GOOD CONVERSATIONS</div><p>'+escape(c.contactPrompt)+'</p><a class="contact-link" href="mailto:'+escape(profile.email)+'" data-track-contact="email_link">'+escape(profile.email)+' <span>↗</span></a><div class="contact-small-links"><a href="'+escape(profile.github)+'" target="_blank" rel="noopener noreferrer" data-track-contact="github">GitHub '+escape(profile.handle)+' ↗</a><button data-action="copy-email">'+escape(c.copyEmail)+'</button><button data-action="index">'+escape(c.exploreWorksBtn)+'</button></div></div>';
}
function renderSettings(){
  const c = copy();
  const langState = localeCtrl.state;
  const langValue = langState.source === 'query' ? langState.locale : (langState.stored || 'auto');
  panel.className='compact';$('#panel-path').textContent='PREFERENCES';
  content.innerHTML='<div class="panel-kicker">MAKE YOURSELF AT HOME</div><h2 id="panel-title" tabindex="-1">'+escape(c.settingsHeading)+'</h2>'+
    '<div class="setting-row"><div><label for="language-setting">'+escape(c.langLabel)+'</label><p>'+escape(c.langDesc)+'</p></div>'+
    '<select id="language-setting"><option value="auto">'+escape(c.langAuto(langState.detected))+'</option><option value="en">English</option><option value="zh">简体中文</option></select></div>'+
    '<div class="setting-row"><div><label for="quality-setting">'+escape(c.qualityLabel)+'</label><p>'+escape(c.qualityDesc)+'</p></div>'+
    '<select id="quality-setting"><option value="auto">'+escape(automaticLabel())+'</option><option value="high">'+escape(c.qualityHigh)+'</option><option value="balanced">'+escape(c.qualityBalanced)+'</option><option value="low">'+escape(c.qualityLow)+'</option></select></div>'+
    '<div class="setting-row"><div><label for="motion-setting">'+escape(c.motionLabel)+'</label><p>'+escape(c.motionDesc)+'</p></div><input type="checkbox" id="motion-setting" '+(reduced()?'checked':'')+' '+(mediaMotion.matches?'disabled':'')+'></div>'+
    '<div class="setting-row"><div><label for="sound-setting">'+escape(c.soundLabel)+'</label><p>'+escape(c.soundDesc)+'</p></div><input type="checkbox" id="sound-setting" '+(soundOn?'checked':'')+'></div>'+
    '<div class="control-reference">'+c.controlsHtml+'</div><p class="setting-footnote">'+escape(mediaMotion.matches?c.settingsFootnoteSystem:c.settingsFootnoteBrowser)+'</p>';

  const language = $('#language-setting');
  language.value = langValue;
  language.addEventListener('change', () => {
    const next = localeCtrl.setPreference(language.value);
    track('language_change', { locale: next.locale, preference: language.value, source: 'settings' });
  });

  const quality = $('#quality-setting');
  quality.value = settings.quality;
  quality.addEventListener('change', () => {
    settings.quality = quality.value;
    saveSettings();
    world?.setQuality(effectiveQuality());
  });
  $('#motion-setting').addEventListener('change',e=>{settings.motion=e.target.checked?'reduced':'auto';saveSettings();applyMotion();});
  $('#sound-setting').addEventListener('change',()=>toggleSound());
  content.insertAdjacentHTML('beforeend','<p class="setting-footnote" id="sound-now"></p><p><a class="text-button" href="music/">'+escape(c.musicRoomLink)+'</a></p>');
  updateSoundUI();
  content.insertAdjacentHTML('beforeend','<a class="text-button" href="'+(failed?'./':'?mode=lite#index')+'">'+escape(failed?c.switchTo3d:c.switchToLite)+' →</a>');
}
function soundTrackForView(){
  const hash=location.hash.slice(1);
  if(hash==='settings')return selectedTrack;
  if(hash==='map')return 'signal';
  if(hash==='about'||hash==='contact')return 'human';
  if(hash==='index'||hash.startsWith('project/'))return 'archive';
  if(travelMusicUntil>performance.now())return 'signal';
  return explored?'rain':'green';
}
function syncSound(){
  selectedTrack=soundTrackForView();
  sound?.select(selectedTrack);
}
function route(preserveFocus = false){
  const isRefresh = preserveFocus === true;
  if (!isRefresh) clearPendingEntry();
  let hash;try{hash=decodeURIComponent(location.hash.slice(1));}catch{hash='index';}
  if(!hash){activeRoute=null;pendingProjectSource=null;if(panel.open)panel.close();world?.setPaused(false);document.body.classList.remove('panel-open');if(lastFocus instanceof HTMLElement&&lastFocus.isConnected){lastFocus.focus({preventScroll:true});lastFocus=null;}syncSound();return;}
  let routeKey;
  let project = null;
  if(hash==='map'){renderMap();routeKey='map';}
  else if(hash==='index'){renderIndex();routeKey='index';}
  else if(hash==='about'){renderAbout();routeKey='about';}
  else if(hash==='contact'){renderAbout(true);routeKey='contact';}
  else if(hash==='settings'){renderSettings();routeKey='settings';}
  else if(hash.startsWith('project/')&&currentProject(hash.slice(8))){project=currentProject(hash.slice(8));renderProject(project);routeKey='project:'+project.id;}
  else{renderIndex();routeKey='index';announce(copy().notFoundAnnounce);}
  if (routeKey !== activeRoute) {
    activeRoute = routeKey;
    if (project) {
      track('project_view', { id: project.id, title: project.title, category: project.category, source: pendingProjectSource || 'direct' });
    } else {
      track('panel_open', { panel: routeKey });
    }
  }
  pendingProjectSource = null;
  if(!panel.open){lastFocus=lastFocus||document.activeElement;panel.showModal();}
  releaseAllTouchMoves();
  document.body.classList.add('panel-open');world?.setPaused(true);
  if (!isRefresh) {
    content.scrollTop=0;
    $('#panel-title')?.focus({preventScroll:true});
  }
  syncSound();
}
window.addEventListener('popstate',()=>route());window.addEventListener('hashchange',()=>route());
panel.addEventListener('cancel',event=>{event.preventDefault();clearPanel();});
panel.addEventListener('click',event=>{if(event.target!==panel)return;const r=panel.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)clearPanel();});

let audioState = {enabled:false,loading:false,track:null};
function updateSoundUI(state=audioState){
  const c = copy();
  audioState=state;soundOn=state.enabled;
  const button=$('#sound-button');
  const title=soundtrackTitle(state.track, localeCtrl.locale);
  button.setAttribute('aria-pressed',String(soundOn));
  button.setAttribute('aria-label',soundOn?c.soundMuteLabel:c.soundEnableLabel);
  button.setAttribute('aria-busy',String(state.loading));
  button.title=soundOn?(state.waiting?c.soundWaitingTitle:state.loading?c.soundLoadingTitle:c.soundPlayingTitle(title)):c.soundOffTitle;
  button.querySelector('span').textContent=soundOn?(state.waiting?'SOUND READY':state.loading?'LOADING…':'SOUND ON'):'SOUND OFF';
  button.querySelector('svg').innerHTML=soundOn?'<path d="M4 8H1v4h3l5 4V4L4 8Zm8-2a6 6 0 0 1 0 8m-2-6a3 3 0 0 1 0 4"/>':'<path d="M4 8H1v4h3l5 4V4L4 8Zm9-1 5 6m0-6-5 6"/>';
  if($('#sound-setting'))$('#sound-setting').checked=soundOn;
  if($('#sound-now'))$('#sound-now').textContent=soundOn?(state.waiting?c.soundWaitingNow:state.loading?c.soundLoadingNow:c.soundPlayingNow(title)):c.soundOffNow;
}
function initSound(sceneReady) {
  sound = createSoundtrack({
    deferDownloadsUntil: sceneReady,
    onState: updateSoundUI,
    onError: (_error, continuing) => toast(continuing ? copy().soundErrorContinuing : copy().soundErrorStopped),
  });
  syncSound();
  sound.setHidden(document.hidden);
  sound.setEnabled(true);
}
function toggleSound(){
  const nextEnabled = !soundOn;
  sound.setEnabled(nextEnabled);
  track('gallery_sound_toggle', { enabled: nextEnabled, track: selectedTrack });
}
document.addEventListener('visibilitychange',()=>sound?.setHidden(document.hidden));
function unlockSound(event){
  if(event.isTrusted&&!event.target.closest('[data-action="sound"],#sound-setting'))sound?.unlock();
}
document.addEventListener('pointerup',unlockSound,{capture:true});
document.addEventListener('click',unlockSound,{capture:true});
document.addEventListener('keydown',event=>{if(!event.metaKey&&!event.ctrlKey&&!event.altKey)unlockSound(event);},{capture:true});

document.addEventListener('click',event=>{
  const projectLink = event.target.closest('a[data-track-project-link]');
  if (projectLink) {
    track('project_link_click', {
      id: projectLink.dataset.projectId,
      title: projectLink.dataset.projectTitle,
      label: projectLink.dataset.linkLabel,
      url: projectLink.href,
    });
    return;
  }
  const contactLink = event.target.closest('a[data-track-contact]');
  if (contactLink) {
    track('contact_click', { method: contactLink.dataset.trackContact });
    return;
  }
  const target=event.target.closest('[data-action]');if(!target)return;const action=target.dataset.action;event.preventDefault();
  if(action==='toggle-lang'){
    const next = localeCtrl.toggle();
    track('language_change', { locale: next.locale, preference: next.locale, source: 'header' });
  }
  else if(action==='enter')enter();else if(action==='home')goHome();else if(['map','index','about','contact','settings'].includes(action))navigate(action);else if(action==='close')clearPanel();else if(action==='project'){const source=target.classList.contains('hotspot')?'hotspot':target.classList.contains('project-row')?'index':target.closest('.project-paging')?'paging':'direct';navigate('project/'+target.dataset.id,source);}else if(action==='travel')travelTo(target.dataset.id,target.closest('.project-links')?'project':'map');else if(action==='sound')toggleSound();
  else if(action==='filter'){filter=target.dataset.filter;document.querySelectorAll('.filter-button').forEach(b=>{const active=b.dataset.filter===filter;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));});projectRows();}
  else if(action==='reset-search'){filter='all';query='';renderIndex();$('#project-search').focus();}
  else if(action==='demo'){const c=copy();const figure=target.closest('.project-art');const running=figure.classList.toggle('running');target.textContent=running?c.demoPause:c.demoPlay;target.setAttribute('aria-pressed',String(running));if(reduced()&&running)toast(c.demoReducedToast);}
  else if(action==='copy-email'){const c=copy();const email=localized().profile.email;track('contact_click',{method:'copy_email'});navigator.clipboard?.writeText(email).then(()=>toast(c.emailCopied)).catch(()=>toast(c.emailCopyFallback));if(!navigator.clipboard)toast(c.emailCopyFallback);}
});
window.addEventListener('keydown',event=>{
  if(event.metaKey||event.ctrlKey||event.altKey||/INPUT|TEXTAREA|SELECT/.test(event.target.tagName)||event.repeat)return;
  if(panel.open||document.activeElement!==canvas)return;
  if(event.code==='KeyM'){event.preventDefault();navigate('map');}if(event.code==='KeyI'){event.preventDefault();navigate('index');}if(event.code==='KeyE'&&explored&&nearest){event.preventDefault();navigate('project/'+nearest,'focus');}
});
$('#focus-exhibit').addEventListener('click',()=>{if(nearest)navigate('project/'+nearest,'focus');});
const touchControls = $('#touch-controls');
const activeMovePointers = new Map();
function blockTouchMenu(event) {
  event.preventDefault();
}
touchControls.addEventListener('contextmenu', blockTouchMenu);
touchControls.addEventListener('selectstart', blockTouchMenu);
touchControls.addEventListener('dragstart', blockTouchMenu);
touchControls.addEventListener('touchstart', blockTouchMenu, { passive: false });

function releaseTouchMove(button, pointerId) {
  const pointers = activeMovePointers.get(button);
  if (!pointers || !pointers.delete(pointerId)) return;
  if (pointers.size > 0) return;
  button.classList.remove('is-pressed');
  world?.move(button.dataset.move, false);
}
function releaseAllTouchMoves() {
  for (const [button, pointers] of activeMovePointers) {
    if (pointers.size === 0) continue;
    pointers.clear();
    button.classList.remove('is-pressed');
    world?.move(button.dataset.move, false);
  }
}
touchControls.querySelectorAll('[data-move]').forEach(button => {
  const pointers = new Set();
  activeMovePointers.set(button, pointers);
  button.addEventListener('pointerdown', event => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    event.preventDefault();
    pointers.add(event.pointerId);
    button.classList.add('is-pressed');
    try { button.setPointerCapture?.(event.pointerId); } catch {}
    world?.move(button.dataset.move, true);
  });
  const stop = event => releaseTouchMove(button, event.pointerId);
  button.addEventListener('pointerup', stop);
  button.addEventListener('pointercancel', stop);
  button.addEventListener('lostpointercapture', stop);
});
window.addEventListener('blur', releaseAllTouchMoves);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) releaseAllTouchMoves();
});

const hotspots=new Map(localized().featuredProjects.map(p=>{const b=document.createElement('button');b.className='hotspot';b.dataset.action='project';b.dataset.id=p.id;b.dataset.visible='false';b.setAttribute('aria-label',copy().inspectProject(p.title));b.innerHTML='<span class="hotspot-number">'+p.number+'</span><span>'+escape(shortTitle(p).toUpperCase())+'</span><span class="hotspot-arrow" aria-hidden="true">↗</span>';$('#hotspots').appendChild(b);return[p.id,b];}));
// Control bounds only change when the viewport or the focus prompt changes.
let hotspotLayout = null;
function measureHotspots(focused, traveling) {
  const occupied = [$('.mini-map'), $('#focus-exhibit'), $('#touch-controls'), $('#explore-hint')]
    .map(element => element.getBoundingClientRect())
    .filter(rect => rect.width);
  const availableTop = Math.max($('.site-header').offsetHeight, $('.world-status').getBoundingClientRect().bottom) + 10;
  const availableBottom = $('.experience-footer').getBoundingClientRect().top - 10;
  const sizes = new Map();
  for (const [id, button] of hotspots) {
    sizes.set(id, { button, width: button.offsetWidth, height: button.offsetHeight });
  }
  return { focused, traveling, occupied, availableTop, availableBottom, sizes, viewportWidth: innerWidth };
}
function positionHotspots(exhibits, layout) {
  const { availableTop, availableBottom, viewportWidth, sizes, focused } = layout;
  const occupied = layout.occupied.slice();
  // Closer labels take precedence when two anchors overlap in perspective.
  exhibits.sort((a, b) => a.distance - b.distance);
  for (const exhibit of exhibits) {
    const { button, width, height } = sizes.get(exhibit.id);
    const bottom = Math.round(exhibit.y);
    const top = bottom - height;
    const left = Math.max(10, Math.min(viewportWidth - width - 10, Math.round(exhibit.x - width / 2)));
    const right = left + width;
    const fits = exhibit.visible && exhibit.id !== focused && top >= availableTop && bottom <= availableBottom &&
      exhibit.x >= left + 6 && exhibit.x <= right - 6;
    const visible = fits && !occupied.some(rect =>
      right + 10 > rect.left && left - 10 < rect.right && bottom + 12 > rect.top && top - 12 < rect.bottom
    );
    if (button.dataset.visible !== String(visible)) {
      button.dataset.visible = String(visible);
      button.tabIndex = visible ? 0 : -1;
    }
    if (visible) {
      occupied.push({ left, top, right, bottom });
      button.style.setProperty('--anchor', Math.round(exhibit.x - left) + 'px');
      button.style.transform = 'translate(' + left + 'px, ' + top + 'px)';
      button.classList.toggle('active', nearest === exhibit.id);
    }
  }
}
function updateFocus(focused, traveling) {
  $('#focus-exhibit').hidden = !focused;
  $('#explore-hint').hidden = !!focused || traveling;
  if (focused) {
    const current = currentProject(focused);
    $('#focus-title').textContent = current.title;
    $('#focus-category').textContent = category(current.category)?.en + ' / ' + current.number;
    const label = shortTitle(current).toUpperCase();
    $('#location-label').textContent = current.number + ' / ' + label;
  } else {
    $('#location-label').textContent = traveling ? '→ / IN TRANSIT' : '01 / THE CONSTRUCT';
  }
}
function updateExhibits(data) {
  if (!explored) return;
  nearest = data.nearest;
  const focused = data.traveling ? null : nearest;
  if (!hotspotLayout || hotspotLayout.focused !== focused || hotspotLayout.traveling !== data.traveling) {
    updateFocus(focused, data.traveling);
    hotspotLayout = measureHotspots(focused, data.traveling);
  }
  positionHotspots(data.exhibits, hotspotLayout);
}
function updateStatus(data) {
  canvas.dataset.frames = String(data.frames);
  const x = data.x.toFixed(3), z = data.z.toFixed(3);
  if (canvas.dataset.x !== x) canvas.dataset.x = x;
  if (canvas.dataset.z !== z) canvas.dataset.z = z;
  if (!explored) return;
  const coordinates = $('#coordinates');
  const text = 'X ' + data.x.toFixed(1).padStart(4, '0') + ' · Z ' + data.z.toFixed(1).padStart(4, '0');
  if (coordinates.textContent !== text) coordinates.textContent = text;
  const mapX = 70 + data.x * 4.5, mapY = Math.max(16, Math.min(158, 155 - (23 - data.z) * (5 / 3)));
  const transform = 'translate(' + mapX + ' ' + mapY + ') rotate(' + (-data.yaw * 180 / Math.PI) + ')';
  const marker = $('#mini-player');
  if (marker.getAttribute('transform') !== transform) marker.setAttribute('transform', transform);
}
function fallback(error, reason = 'webgl_error'){
  if (failed) return;
  failed = true;
  loadState = 'fallback';
  trackOnce('gallery_lite_mode', 'gallery_lite_mode', { reason });
  world?.dispose();
  world = null;
  document.body.classList.add('no-webgl');
  setExploring(false);
  const requestedEntry = clearPendingEntry();
  syncStatusLabels();
  canvas.dataset.ready = 'fallback';
  if (requestedEntry) navigate('index');
  else if (panel.open) route(true);
  console.warn('The Construct: using the accessible gallery fallback.', error?.message || '');
}

async function boot(){
  if(new URLSearchParams(location.search).get('mode')==='lite'){fallback(null,'manual');return;}
  // Measure this visit only. A background tab can be suspended during startup.
  let visible = !document.hidden;
  const stopMeasuring = () => { visible = false; };
  document.addEventListener('visibilitychange', stopMeasuring, { once: true });
  function checkStartup() {
    if (!visible || automaticQuality === 'balanced' || performance.now() < startupBudget) return;
    automaticQuality = 'balanced';
    const option = $('#quality-setting option[value="auto"]');
    if (option) option.textContent = automaticLabel();
    if (settings.quality === 'auto') world?.setQuality(automaticQuality);
  }
  try {
    const brand = $('.brand-symbol');
    const [{createWorld}] = await Promise.all([import('./world.js'), brand.decode()]);
    // A slow download can reduce the cost of the very first render.
    checkStartup();
    world = createWorld({
      canvas, brand, projects: contentByLocale.en.featuredProjects, quality: effectiveQuality(), reducedMotion: reduced(),
      onReady() {
        canvas.dataset.ready = 'true';
        loadState = 'ready';
        syncStatusLabels();
      },
      onUpdate: updateExhibits,
      onStatus: updateStatus,
      onSelect(id) {
        if (id === 'archive') location.assign($('.nav-archive').href);
        else if (id === 'about' || id === 'index') navigate(id);
        else navigate('project/' + id, '3d_exhibit');
      },
      onError: fallback
    });
    // Also include device time spent creating the scene and drawing the first frame.
    checkStartup();
    if (panel.open) world.setPaused(true);
    else if (clearPendingEntry()) enter();
  }
  catch(error){fallback(error);}
  finally { document.removeEventListener('visibilitychange', stopMeasuring); }
}
applyLocale();
const sceneReady = boot();
initSound(sceneReady);
route();
window.addEventListener('resize', () => {
  hotspotLayout = null;
  const hidden = !explored || failed || !(coarsePointer.matches || innerWidth <= 760);
  touchControls.hidden = hidden;
  if (hidden) releaseAllTouchMoves();
});
window.addEventListener('pagehide',()=>sound?.setHidden(true));
window.addEventListener('pageshow',()=>sound?.setHidden(document.hidden));
