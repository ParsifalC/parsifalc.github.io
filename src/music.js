import { track, trackOnce } from './analytics.js';
import { createLocaleController } from './i18n.js';

const COPY = {
  en: {
    pageTitle: 'Listening Room — Parsifal / Construct',
    metaDescription: "Five original ambient tracks composed for Parsifal's digital construct. Press play to preview each space.",
    langSwitchText: '中文',
    langSwitchLabel: 'Switch to Chinese',
    backLabel: 'Back to Gallery',
    headingHtml: 'Choose a sound,<br><em>for the construct.</em>',
    leadHtml: 'Five moods, one space.<br class="mobile-break"> Press play and hear which one feels like home.',
    introMetaHtml: 'Original ambient previews <span>·</span> 24–40s <span>·</span> Noise-free',
    headphone: 'Works on headphones or speakers',
    tracksLabel: 'Five ambient track previews',
    download: 'Download MP3 ↓',
    footerCopy: 'All five tracks play inside the gallery and crossfade naturally as you move between spaces.',
    idle: seconds => seconds + 's preview',
    loading: 'Loading…',
    playing: 'Playing preview',
    buffering: 'Buffering…',
    ended: 'Preview ended · Replay',
    paused: 'Paused',
    error: 'Failed to load — refresh or download',
    tracks: {
      'hidden-celesta': {
        tag: 'Entrance · Legato',
        subtitle: 'Starlight Motif',
        description: 'Celesta melody drifts across flowing harp arpeggios, each tail melting into the next. Ethereal and quiet, letting every phrase linger.',
        audioLabel: 'Preview 01 Hidden Celesta (Legato)',
      },
      'rain-on-concrete': {
        tag: 'Free Roam',
        subtitle: 'Still Rain',
        description: 'Stripped of rain noise, air hiss, and machine hum—leaving open, unhurried chords for wandering in silence.',
        audioLabel: 'Preview 02 Rain on Concrete',
      },
      'signal-drift': {
        tag: 'Map & Transit',
        subtitle: 'Wandering Pulse',
        description: 'Light electronic notes with a gentle wandering pulse. Closer to the quiet curiosity of exploring a game world.',
        audioLabel: 'Preview 03 Signal Drift',
      },
      'archive-room': {
        tag: 'Reading Exhibits',
        subtitle: 'Quiet Study',
        description: 'Soft electric-piano plucks over clean harmony. Made for reading an overview slowly and inspecting a piece.',
        audioLabel: 'Preview 04 Archive Room',
      },
      'human-node': {
        tag: 'About & Contact',
        subtitle: 'Warm Signal',
        description: 'Warm sustained tones and brief melodic motifs, bringing a touch of human presence into digital space.',
        audioLabel: 'Preview 05 Human Node',
      },
    },
  },
  zh: {
    pageTitle: '试听室 — Parsifal / Construct',
    metaDescription: '五种原创氛围音乐，给 Parsifal 的数字构造空间选一种声音。点击即可试听。',
    langSwitchText: 'EN',
    langSwitchLabel: 'Switch to English',
    backLabel: '返回展馆',
    headingHtml: '给构造空间，<br><em>选一种声音。</em>',
    leadHtml: '五种情绪，同一个空间。<br class="mobile-break">按下播放，听听哪一种更像这里。',
    introMetaHtml: '原创音乐试听 <span>·</span> 24–40 秒 <span>·</span> 全部无底噪',
    headphone: '耳机或扬声器均可试听',
    tracksLabel: '五首音乐试听',
    download: '下载 MP3 ↓',
    footerCopy: '五首均已用于展馆。开启声音后，音乐随场景自然过渡。',
    idle: seconds => seconds + ' 秒试听',
    loading: '正在加载…',
    playing: '正在试听',
    buffering: '正在缓冲…',
    ended: '试听结束 · 可再次播放',
    paused: '已暂停',
    error: '加载失败，请刷新或下载试听',
    tracks: {
      'hidden-celesta': {
        tag: '入口 · 连贯版',
        subtitle: '隐秘星图',
        description: '钟琴旋律在竖琴间流动，尾音轻轻相接。留住空灵与神秘，也让每一句自然延续。',
        audioLabel: '试听 01 Hidden Celesta 隐秘星图连贯版',
      },
      'rain-on-concrete': {
        tag: '自由漫游',
        subtitle: '混凝土上的雨',
        description: '去掉雨声、空气声和机器低鸣，留下舒展的纯净和声，陪伴安静漫游。',
        audioLabel: '试听 02 Rain on Concrete 混凝土上的雨',
      },
      'signal-drift': {
        tag: '地图与转场',
        subtitle: '信号漂流',
        description: '轻巧的电子音符，带一点游走的节奏。更有游戏里的探索感。',
        audioLabel: '试听 03 Signal Drift 信号漂流',
      },
      'archive-room': {
        tag: '作品阅读',
        subtitle: '档案室',
        description: '柔和的仿电钢琴拨音与纯净和声。适合慢慢读一段介绍、看一个作品。',
        audioLabel: '试听 04 Archive Room 档案室',
      },
      'human-node': {
        tag: '关于与联系',
        subtitle: '人类节点',
        description: '温暖的长音和简短旋律。让数字空间多一点亲近感。',
        audioLabel: '试听 05 Human Node 人类节点',
      },
    },
  },
};

const players = [...document.querySelectorAll('audio')];
const playerStates = new WeakMap();

const localeCtrl = createLocaleController({
  onChange() {
    applyLocale();
  },
});
const copy = () => COPY[localeCtrl.locale];

function renderStatus(player) {
  const c = copy();
  const row = player.closest('.track');
  const status = row.querySelector('.play-status');
  const state = playerStates.get(player) || 'idle';
  const seconds = row.dataset.seconds || '24';
  status.textContent = state === 'idle' ? c.idle(seconds) : c[state];
}

function applyLocale() {
  const c = copy();
  document.title = c.pageTitle;
  document.querySelector('meta[name="description"]')?.setAttribute('content', c.metaDescription);
  const langBtn = document.querySelector('[data-action="toggle-lang"]');
  if (langBtn) {
    langBtn.textContent = c.langSwitchText;
    langBtn.setAttribute('aria-label', c.langSwitchLabel);
  }
  const backLabel = document.querySelector('.back-label');
  if (backLabel) backLabel.textContent = c.backLabel;
  document.getElementById('title').innerHTML = c.headingHtml;
  document.querySelector('.lead').innerHTML = c.leadHtml;
  document.getElementById('intro-meta').innerHTML = c.introMetaHtml;
  document.querySelector('.headphone').textContent = c.headphone;
  document.querySelector('.tracks').setAttribute('aria-label', c.tracksLabel);
  document.getElementById('footer-copy').textContent = c.footerCopy;

  for (const player of players) {
    const row = player.closest('.track');
    const info = c.tracks[row.id];
    if (info) {
      row.querySelector('.tag').textContent = info.tag;
      row.querySelector('h3').textContent = info.subtitle;
      row.querySelector('.track-copy p').textContent = info.description;
      player.setAttribute('aria-label', info.audioLabel);
    }
    const download = row.querySelector('a[download]');
    if (download) download.textContent = c.download;
    renderStatus(player);
  }
  localeCtrl.markReady();
}

document.querySelector('[data-action="toggle-lang"]')?.addEventListener('click', () => {
  const next = localeCtrl.toggle();
  track('language_change', { locale: next.locale, preference: next.locale, source: 'music_header' });
});

for (const player of players) {
  const row = player.closest('.track');
  const trackId = row.id;
  const title = row.querySelector('h2')?.textContent.trim() || trackId;
  player.volume = 0.8;
  playerStates.set(player, 'idle');

  player.addEventListener('play', () => {
    for (const other of players) if (other !== player) other.pause();
    playerStates.set(player, 'loading');
    renderStatus(player);
  });
  player.addEventListener('playing', () => {
    row.classList.add('is-playing');
    playerStates.set(player, 'playing');
    renderStatus(player);
    trackOnce('music_play:' + trackId, 'music_play', { track: trackId, title });
  });
  player.addEventListener('waiting', () => {
    if (!player.paused) {
      playerStates.set(player, 'buffering');
      renderStatus(player);
    }
  });
  player.addEventListener('pause', () => {
    row.classList.remove('is-playing');
    playerStates.set(player, player.ended ? 'ended' : player.currentTime > 0 ? 'paused' : 'idle');
    renderStatus(player);
  });
  player.addEventListener('ended', () => {
    row.classList.remove('is-playing');
    playerStates.set(player, 'ended');
    renderStatus(player);
    trackOnce('music_complete:' + trackId, 'music_complete', { track: trackId, title });
  });
  player.addEventListener('error', () => {
    row.classList.remove('is-playing');
    playerStates.set(player, 'error');
    renderStatus(player);
  });
  row.querySelector('a[download]')?.addEventListener('click', () => {
    track('music_download', { track: trackId, title });
  });
}

applyLocale();

function pauseAll() {
  for (const player of players) player.pause();
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pauseAll();
});
window.addEventListener('pagehide', pauseAll);
