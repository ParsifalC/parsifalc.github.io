import { profile, categories, projects, featuredProjects, getProject } from './content.js';
import { projectArt, projectThumbnail } from './art.js?v=rain-1';
import { createSoundtrack, SOUNDTRACKS } from './soundtrack.js?v=hidden-celesta-1';
import { track, trackOnce } from './analytics.js';

const $ = selector => document.querySelector(selector);
const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const panel = $('#panel');
const content = $('#panel-content');
const canvas = $('#world');
const enterButton = $('#enter-button');
const enterLabel = enterButton.querySelector('span');
const exhibitCount = $('#exhibit-count');
exhibitCount.textContent = String(featuredProjects.length).padStart(2, '0') + ' EXHIBITS';
const mediaMotion = matchMedia('(prefers-reduced-motion: reduce)');
const coarsePointer = matchMedia('(pointer: coarse)');
function readSettings() {
  let saved;
  try { saved = JSON.parse(localStorage.getItem('construct-settings')); } catch { /* Use automatic settings. */ }
  return {
    quality: ['low', 'balanced', 'high'].includes(saved?.quality) ? saved.quality : 'auto',
    motion: saved?.motion === 'reduced' ? 'reduced' : 'auto'
  };
}
const settings = readSettings();
const startupBudget = 1000;
let automaticQuality = 'high';
const effectiveQuality = () => settings.quality === 'auto' ? automaticQuality : settings.quality;
const automaticLabel = () => automaticQuality === 'high' ? '精细 · 自动' : '均衡 · 自动';
let world = null, explored = false, failed = false, nearest = null, filter = 'all', query = '', toastTimer;
let lastFocus = null, sound = null, soundOn = false;
let selectedTrack = 'green', travelMusicUntil = 0, travelMusicTimer;
let activeRoute = null, pendingProjectSource = null;
const shortTitles = { teacher: 'Teacher' };
const shortTitle = project => shortTitles[project.id] || project.title;
const accessLabels = {open:'开源作品',private:'独立项目 · 源码未公开',community:'社区贡献'};
const category = id => categories.find(c=>c.id===id);
const reduced = () => settings.motion==='reduced'||mediaMotion.matches;
const saveSettings = () => { try { localStorage.setItem('construct-settings',JSON.stringify(settings)); } catch { /* Browsing remains available when storage is disabled. */ } };

function toast(message){const t=$('#toast');t.textContent=message;t.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>{t.hidden=true;},3200);}
function announce(message){$('#announcer').textContent=message;}
function externalLink(link, project){const url=new URL(link.url);if(url.protocol!=='https:')return '';return '<a class="outline-button" href="'+escape(url.href)+'" target="_blank" rel="noopener noreferrer" data-track-project-link data-project-id="'+escape(project.id)+'" data-project-title="'+escape(project.title)+'" data-link-label="'+escape(link.label)+'">'+escape(link.label)+'<span aria-hidden="true">↗</span></a>';}
function applyMotion(){document.body.classList.toggle('reduced-motion',reduced());world?.setReducedMotion(reduced());}
applyMotion();mediaMotion.addEventListener('change',applyMotion);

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
  enterLabel.textContent = '开始探索';
  return true;
}
function enter() {
  if (failed) return navigate('index');
  if (!world) {
    enterButton.setAttribute('aria-busy', 'true');
    enterLabel.textContent = '正在进入…';
    return;
  }
  const enteredNow = !explored;
  setExploring(true);
  world.start();
  canvas.focus({ preventScroll: true });
  announce('已进入展馆。拖动观察，使用方向键移动，或点击展台。');
  if (enteredNow) trackOnce('gallery_enter', 'gallery_enter', { source: 'entrance', quality: effectiveQuality() });
}
function travelTo(id, source = 'map'){
  const project = getProject(id);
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
  announce('正在前往 ' + project.title + ' 展台。');
  if (enteredNow) trackOnce('gallery_enter', 'gallery_enter', { source: 'travel', quality: effectiveQuality() });
  track('exhibit_travel', { id: project.id, title: project.title, source });
}
function goHome(){clearPendingEntry();travelMusicUntil=0;clearTimeout(travelMusicTimer);clearPanel(true);setExploring(false);world?.home();enterButton.focus({preventScroll:true});}

function renderProject(project){
  panel.className='project-panel';$('#panel-path').textContent='EXHIBIT / '+project.number;
  const featured=featuredProjects.findIndex(p=>p.id===project.id);
  const next=featured>=0?featuredProjects[(featured+1)%featuredProjects.length]:projects[(projects.indexOf(project)+1)%projects.length];
  const art=projectArt(project);
  content.innerHTML='<button class="back-text" data-action="index">← 全部作品</button>'+
    '<div class="panel-kicker">'+escape(category(project.category)?.en||'PROJECT')+' / '+project.number+'</div>'+
    '<h2 id="panel-title" tabindex="-1">'+escape(project.title)+'</h2><p class="panel-lead">'+escape(project.summary)+'</p>'+
    '<div class="project-category"><span>'+escape(project.kicker)+' / '+escape(project.year)+'</span><span class="status-tag '+project.access+'">'+accessLabels[project.access]+'</span></div>'+art+
    '<p class="project-description">'+escape(project.description)+'</p><div class="tech-list">'+project.tech.map(t=>'<span>'+escape(t)+'</span>').join('')+'</div>'+
    '<div class="detail-highlights">'+project.highlights.map((h,i)=>'<div class="detail-highlight"><span class="highlight-num">0'+(i+1)+'</span><div><h3>'+escape(h.title)+'</h3><p>'+escape(h.text)+'</p></div></div>').join('')+'</div>'+
    '<p class="project-role">'+escape(project.role)+'</p><div class="project-links">'+project.links.map(link=>externalLink(link,project)).join('')+(featured>=0&&!failed?'<button class="outline-button" data-action="travel" data-id="'+project.id+'">前往展台 <span>↗</span></button>':'')+'</div>'+
    '<div class="project-paging"><span>CONTINUE EXPLORING</span><button data-action="project" data-id="'+next.id+'">'+escape(next.title)+' →</button></div>';
}

function projectRows(){
  const term=query.trim().toLocaleLowerCase();
  const visible=projects.filter(p=>(filter==='all'||p.category===filter)&&(!term||[p.title,p.kicker,p.summary,...p.tech].join(' ').toLocaleLowerCase().includes(term)));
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
      <strong>没有找到相关作品</strong>
      <span>换一个关键词，或查看全部项目。</span><br>
      <button data-action="reset-search">清除筛选 →</button>
    </div>`;
}
function renderIndex(){
  panel.className='wide';$('#panel-path').textContent='DIRECTORY / ALL WORKS';
  content.innerHTML='<div class="index-topline"><h2 id="panel-title" tabindex="-1">作品索引<span class="green-period">.</span></h2><span class="index-count" id="result-count"></span>'+
    '<div class="search-wrap"><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8" cy="8" r="5.5"/><path d="m12 12 5 5"/></svg><input id="project-search" type="search" placeholder="搜索项目、方向或技术…" aria-label="搜索作品" autocomplete="off" value="'+escape(query)+'"></div></div>'+
    '<div class="filter-list" aria-label="作品分类">'+[{id:'all',label:'全部'},...categories].map(c=>'<button class="filter-button '+(filter===c.id?'active':'')+'" data-action="filter" data-filter="'+c.id+'" aria-pressed="'+(filter===c.id)+'">'+escape(c.label)+'</button>').join('')+'</div><div class="project-list" id="project-list" aria-live="polite"></div>';
  projectRows();$('#project-search').addEventListener('input',e=>{query=e.target.value;projectRows();});
  content.insertAdjacentHTML('beforeend','<div class="index-footer"><button class="text-button" data-action="about">关于 Parsifal ↗</button></div>');
}
function renderMap(){
  panel.className = 'wide map-panel';
  $('#panel-path').textContent = 'SPATIAL INDEX / FLOOR 01';
  const pairs = [];
  for (let i = featuredProjects.length - 2; i >= 0; i -= 2) pairs.push([i, i + 1]);
  const lead = failed ? '点击展台，直接阅读对应的作品介绍。' : '选择展台，镜头会带你前往。';
  const floorPlan = pairs.map(pair => {
    const nodes = pair.map(index => {
      const project = featuredProjects[index];
      const title = shortTitle(project);
      return `<button class="floor-node ${nearest === project.id ? 'active' : ''}"
        data-action="travel" data-id="${project.id}" aria-label="${failed ? '查看' : '前往'} ${escape(project.title)} 展台">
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
    <h2 id="panel-title" tabindex="-1">展区地图<span class="green-period">.</span></h2>
    <p class="panel-lead">${lead}</p>
    <div class="map-layout">
      <div class="floor-map" aria-label="展馆平面图">
        ${floorPlan.join('')}
        <span class="floor-map-entry">↑ ENTRANCE / 入口</span>
      </div>
      <div class="map-legend">${legend.join('')}</div>
    </div>`;
}
function renderAbout(contactOnly=false){
  panel.className='about-panel';$('#panel-path').textContent=contactOnly?'CONNECTION / SAY HELLO':'IDENTITY / THE MAKER';
  content.innerHTML='<div class="panel-kicker">'+(contactOnly?'LET’S MAKE SOMETHING':'THE PERSON BEHIND THE CODE')+'</div><h2 class="about-title" id="panel-title" tabindex="-1">'+(contactOnly?'Say hello<span>.</span>':'Hi, I’m<br>Parsifal<span>.</span>')+'</h2>'+
    (contactOnly?'': '<div class="about-meta"><span>'+escape(profile.title)+'</span><span>↗ '+escape(profile.location)+'</span></div><p class="about-copy">'+escape(profile.bio)+'</p><div class="section-label">AN ONGOING JOURNEY</div>'+profile.timeline.map(t=>'<div class="timeline-item"><span>'+escape(t.year)+'</span><div><h3>'+escape(t.title)+'</h3><p>'+escape(t.text)+'</p></div></div>').join('')+'<div class="section-label">HOW I LIKE TO BUILD</div><div class="principles">'+profile.principles.map(p=>'<span>'+escape(p)+'</span>').join('')+'</div>')+
    '<div class="contact-block"><div class="section-label">OPEN TO GOOD CONVERSATIONS</div><p>聊聊技术、作品，或者下一个值得尝试的想法。</p><a class="contact-link" href="mailto:'+escape(profile.email)+'" data-track-contact="email_link">'+escape(profile.email)+' <span>↗</span></a><div class="contact-small-links"><a href="'+escape(profile.github)+'" target="_blank" rel="noopener noreferrer" data-track-contact="github">GitHub '+escape(profile.handle)+' ↗</a><button data-action="copy-email">复制邮箱</button><button data-action="index">看看我的作品 →</button></div></div>';
}
function renderSettings(){
  panel.className='compact';$('#panel-path').textContent='PREFERENCES';
  content.innerHTML='<div class="panel-kicker">MAKE YOURSELF AT HOME</div><h2 id="panel-title" tabindex="-1">以舒服的方式探索。</h2>'+
    '<div class="setting-row"><div><label for="quality-setting">画面精细度</label><p>自动模式优先使用精细，加载较慢时切换为均衡。</p></div>'+
    '<select id="quality-setting"><option value="auto">'+automaticLabel()+'</option><option value="high">精细</option><option value="balanced">均衡</option><option value="low">轻量</option></select></div>'+
    '<div class="setting-row"><div><label for="motion-setting">减少动态效果</label><p>静止装置动画，并直接到达目的地。</p></div><input type="checkbox" id="motion-setting" '+(reduced()?'checked':'')+' '+(mediaMotion.matches?'disabled':'')+'></div><div class="setting-row"><div><label for="sound-setting">环境声音</label><p>五首纯净音乐随场景切换，默认开启，可随时关闭。</p></div><input type="checkbox" id="sound-setting" '+(soundOn?'checked':'')+'></div><div class="control-reference"><span><kbd>W A S D</kbd> 或方向键移动</span><span><kbd>M</kbd> 展区地图</span><span><kbd>I</kbd> 作品索引</span><span><kbd>E</kbd> 查看附近展台</span><span><kbd>Esc</kbd> 关闭面板</span><span>拖动画面 · 调整视角</span></div><p class="setting-footnote">'+(mediaMotion.matches?'已遵循系统的减少动态效果设置。':'显示偏好会保存在当前浏览器。')+' 也可以完全通过地图和作品索引参观。</p>';
  const quality = $('#quality-setting');
  quality.value = settings.quality;
  quality.addEventListener('change', () => {
    settings.quality = quality.value;
    saveSettings();
    world?.setQuality(effectiveQuality());
  });
  $('#motion-setting').addEventListener('change',e=>{settings.motion=e.target.checked?'reduced':'auto';saveSettings();applyMotion();});
  $('#sound-setting').addEventListener('change',()=>toggleSound());
  content.insertAdjacentHTML('beforeend','<p class="setting-footnote" id="sound-now"></p><p><a class="text-button" href="music/">试听五首纯净版音乐 →</a></p>');
  updateSoundUI();
  content.insertAdjacentHTML('beforeend','<a class="text-button" href="'+(failed?'./':'?mode=lite#index')+'">'+(failed?'尝试空间模式':'切换至轻量浏览')+' →</a>');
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
function route(){
  clearPendingEntry();
  let hash;try{hash=decodeURIComponent(location.hash.slice(1));}catch{hash='index';}
  if(!hash){activeRoute=null;pendingProjectSource=null;if(panel.open)panel.close();world?.setPaused(false);document.body.classList.remove('panel-open');if(lastFocus instanceof HTMLElement&&lastFocus.isConnected){lastFocus.focus({preventScroll:true});lastFocus=null;}syncSound();return;}
  let routeKey;
  let project = null;
  if(hash==='map'){renderMap();routeKey='map';}
  else if(hash==='index'){renderIndex();routeKey='index';}
  else if(hash==='about'){renderAbout();routeKey='about';}
  else if(hash==='contact'){renderAbout(true);routeKey='contact';}
  else if(hash==='settings'){renderSettings();routeKey='settings';}
  else if(hash.startsWith('project/')&&getProject(hash.slice(8))){project=getProject(hash.slice(8));renderProject(project);routeKey='project:'+project.id;}
  else{renderIndex();routeKey='index';announce('未找到这个展项，已打开作品索引。');}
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
  document.body.classList.add('panel-open');world?.setPaused(true);content.scrollTop=0;$('#panel-title')?.focus({preventScroll:true});syncSound();
}
window.addEventListener('popstate',route);window.addEventListener('hashchange',route);
panel.addEventListener('cancel',event=>{event.preventDefault();clearPanel();});
panel.addEventListener('click',event=>{if(event.target!==panel)return;const r=panel.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)clearPanel();});

let audioState = {enabled:false,loading:false,track:null};
function updateSoundUI(state=audioState){
  audioState=state;soundOn=state.enabled;
  const button=$('#sound-button');
  const title=SOUNDTRACKS[state.track]?.title;
  button.setAttribute('aria-pressed',String(soundOn));
  button.setAttribute('aria-label',soundOn?'关闭环境声音':'开启环境声音');
  button.setAttribute('aria-busy',String(state.loading));
  button.title=soundOn?(state.waiting?'声音已开启，点击页面开始播放':state.loading?'正在准备音乐…':'正在播放：'+title):'开启随场景变化的背景音乐';
  button.querySelector('span').textContent=soundOn?(state.waiting?'SOUND READY':state.loading?'LOADING…':'SOUND ON'):'SOUND OFF';
  button.querySelector('svg').innerHTML=soundOn?'<path d="M4 8H1v4h3l5 4V4L4 8Zm8-2a6 6 0 0 1 0 8m-2-6a3 3 0 0 1 0 4"/>':'<path d="M4 8H1v4h3l5 4V4L4 8Zm9-1 5 6m0-6-5 6"/>';
  if($('#sound-setting'))$('#sound-setting').checked=soundOn;
  if($('#sound-now'))$('#sound-now').textContent=soundOn?(state.waiting?'声音已开启，点击页面后开始播放。':state.loading?'正在准备音乐…':'正在播放：'+title+' · 无底噪版'):'开启后，音乐会随参观场景自然过渡。';
}
function initSound(sceneReady) {
  sound = createSoundtrack({
    deferDownloadsUntil: sceneReady,
    onState: updateSoundUI,
    onError: (_error, continuing) => toast(continuing ? '下一首暂未加载成功，继续播放当前音乐。' : '音乐暂时无法播放，请再点一次声音开关。'),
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
  if(action==='enter')enter();else if(action==='home')goHome();else if(['map','index','about','contact','settings'].includes(action))navigate(action);else if(action==='close')clearPanel();else if(action==='project'){const source=target.classList.contains('hotspot')?'hotspot':target.classList.contains('project-row')?'index':target.closest('.project-paging')?'paging':'direct';navigate('project/'+target.dataset.id,source);}else if(action==='travel')travelTo(target.dataset.id,target.closest('.project-links')?'project':'map');else if(action==='sound')toggleSound();
  else if(action==='filter'){filter=target.dataset.filter;document.querySelectorAll('.filter-button').forEach(b=>{const active=b.dataset.filter===filter;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));});projectRows();}
  else if(action==='reset-search'){filter='all';query='';renderIndex();$('#project-search').focus();}
  else if(action==='demo'){const figure=target.closest('.project-art');const running=figure.classList.toggle('running');target.textContent=running?'暂停示意':'播放示意';target.setAttribute('aria-pressed',String(running));if(reduced()&&running)toast('减少动态效果已开启，当前展示静态示意。');}
  else if(action==='copy-email'){track('contact_click',{method:'copy_email'});navigator.clipboard?.writeText(profile.email).then(()=>toast('邮箱已复制')).catch(()=>toast('可以直接选择邮箱地址复制。'));if(!navigator.clipboard)toast('可以直接选择邮箱地址复制。');}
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

const hotspots=new Map(featuredProjects.map(p=>{const b=document.createElement('button');b.className='hotspot';b.dataset.action='project';b.dataset.id=p.id;b.dataset.visible='false';b.setAttribute('aria-label','查看 '+p.title);b.innerHTML='<span class="hotspot-number">'+p.number+'</span><span>'+escape(shortTitle(p).toUpperCase())+'</span><span class="hotspot-arrow" aria-hidden="true">↗</span>';$('#hotspots').appendChild(b);return[p.id,b];}));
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
    const current = getProject(focused);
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
  trackOnce('gallery_lite_mode', 'gallery_lite_mode', { reason });
  world?.dispose();
  world = null;
  document.body.classList.add('no-webgl');
  setExploring(false);
  $('#load-status').textContent = '轻量浏览';
  exhibitCount.textContent = projects.length + ' WORKS';
  const requestedEntry = clearPendingEntry();
  enterLabel.textContent = '浏览作品';
  canvas.dataset.ready = 'fallback';
  if (requestedEntry) navigate('index');
  else if (panel.open) route();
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
      canvas, brand, projects: featuredProjects, quality: effectiveQuality(), reducedMotion: reduced(),
      onReady() {
        canvas.dataset.ready = 'true';
        $('#load-status').textContent = '空间已就绪';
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
