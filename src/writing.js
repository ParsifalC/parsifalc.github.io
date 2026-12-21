import { track, trackOnce } from './analytics.js';
import { createLocaleController } from './i18n.js';

const DOWNLOAD_EXTENSIONS = /\.(?:pptx?|pdf|docx?|xlsx?|csv|zip|tar|gz|mp3|wav|mp4|webm)$/i;
const READING_MILESTONES = [25, 50, 75];

const COPY = {
  en: {
    roomTitle: 'Reading Room — Parsifal',
    roomDescPrefix: 'Essays and notes by Parsifal. ',
    brandLabel: 'Parsifal, back to gallery',
    navLabel: 'Page navigation',
    navEarlier: 'Earlier',
    navGallery: 'Back to Gallery',
    navRoom: 'Reading Room',
    contents: 'Contents',
    chaptersLabel: 'Table of contents',
    langSwitchText: '中文',
    langSwitchLabel: 'Switch to Chinese',
    roomKicker: 'WRITING',
    readEssay: 'Read essay',
    earlierKicker: 'Earlier Essays',
    readMinutes: minutes => '~' + minutes + ' min read',
    footerRoom: '← Back to Reading Room',
    footerTop: 'Back to top ↑',
    dialogLabel: 'Inspect illustration',
    dialogClose: 'Close illustration',
    zoomImage: alt => 'Zoom ' + alt,
  },
  zh: {
    roomTitle: '阅览室 — Parsifal',
    roomDescPrefix: 'Parsifal 的文章与随笔。',
    brandLabel: 'Parsifal，返回展馆',
    navLabel: '页面导航',
    navEarlier: '往期文章',
    navGallery: '返回展馆',
    navRoom: '阅览室',
    contents: '目录',
    chaptersLabel: '文章目录',
    langSwitchText: 'EN',
    langSwitchLabel: 'Switch to English',
    roomKicker: '阅览室',
    readEssay: '开始阅读',
    earlierKicker: '往期文章',
    readMinutes: minutes => '约 ' + minutes + ' 分钟',
    footerRoom: '← 返回阅览室',
    footerTop: '回到开头 ↑',
    dialogLabel: '查看插图',
    dialogClose: '关闭插图',
    zoomImage: alt => '放大查看' + alt,
  },
};

try {
  const settings = JSON.parse(localStorage.getItem('construct-settings'));
  if (settings?.motion === 'reduced') document.documentElement.classList.add('reduced-motion');
} catch { /* The OS motion preference also works without local storage. */ }

const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

function parseEmbeddedJson(id) {
  const el = document.getElementById(id);
  if (!el) return null;
  try { return JSON.parse(el.textContent); } catch { return null; }
}

const shelfData = parseEmbeddedJson('writing-i18n');
const articleData = parseEmbeddedJson('article-i18n');
let readerTracker = null;
let figureBinder = null;

function setupChapters(menu) {
  const toggle = document.querySelector('.toggle');
  if (!toggle) return;
  toggle.hidden = false;
  function setOpen(open) {
    toggle.setAttribute('aria-expanded', String(open));
    if (open) {
      const current = menu.querySelector('[aria-current]') || menu.querySelector('a');
      if (current) {
        current.focus({ preventScroll: true });
        menu.scrollTop = current.offsetTop - menu.clientHeight / 2;
      }
    }
  }
  toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('click', event => {
    if (!toggle.contains(event.target)) setOpen(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
      toggle.focus();
    }
  });
  matchMedia('(max-width: 980px)').addEventListener('change', () => setOpen(false));
}

function articleSlug() {
  return document.querySelector('article')?.dataset.slug || location.pathname.replace(/^\/writing\/|\/$/g, '');
}

function trackReading(slug) {
  const progress = document.querySelector('.progress');
  let links = [];
  let headings = [];
  let current = null;
  let hasScrolled = false;
  let completed = false;
  let shortTimer = null;

  function refresh() {
    links = [...document.querySelectorAll('#chapters a')];
    headings = [...document.querySelectorAll('.prose h2')];
    current = null;
    update();
  }

  function measure() {
    const distance = document.documentElement.scrollHeight - innerHeight;
    return { distance, ratio: distance > 0 ? Math.min(1, Math.max(0, scrollY / distance)) : 1 };
  }
  function recordProgress(distance, ratio) {
    if (!slug || completed) return;
    if (distance > 0) {
      clearTimeout(shortTimer);
      shortTimer = null;
      if (!hasScrolled) return;
      const percent = ratio * 100;
      for (const depth of READING_MILESTONES) {
        if (percent >= depth) trackOnce('article_progress:' + slug + ':' + depth, 'article_progress', { slug, depth });
      }
      if (ratio >= 0.9) {
        completed = true;
        trackOnce('article_complete:' + slug, 'article_complete', { slug });
      }
      return;
    }
    if (!document.hidden && !shortTimer) {
      shortTimer = setTimeout(() => {
        shortTimer = null;
        if (!document.hidden && !completed && measure().distance <= 0) {
          completed = true;
          trackOnce('article_complete:' + slug, 'article_complete', { slug });
        }
      }, 3000);
    }
  }
  function update() {
    const { distance, ratio } = measure();
    const threshold = Math.max(116, innerHeight * .24);
    const index = ratio === 1 ? links.length - 1 : headings.findLastIndex(h => h.getBoundingClientRect().top <= threshold);
    if (progress) progress.style.transform = 'scaleX(' + ratio + ')';
    const active = links[Math.max(0, index)];
    if (current !== active) {
      current?.removeAttribute('aria-current');
      active?.setAttribute('aria-current', 'location');
      current = active;
    }
    recordProgress(distance, ratio);
  }
  new ResizeObserver(update).observe(document.body);
  window.addEventListener('resize', update);
  window.addEventListener('scroll', () => {
    if (scrollY > 0) hasScrolled = true;
    update();
  }, { passive: true });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      clearTimeout(shortTimer);
      shortTimer = null;
    } else {
      update();
    }
  });
  refresh();
  return { refresh };
}

function setupArticleLinks(slug) {
  const prose = document.querySelector('.prose');
  if (!prose) return;
  prose.addEventListener('click', event => {
    const link = event.target.closest('a[href]');
    if (!link || link.classList.contains('overview')) return;
    let url;
    try { url = new URL(link.href, location.href); } catch { return; }
    if (link.hasAttribute('download') || DOWNLOAD_EXTENSIONS.test(url.pathname)) {
      const rawName = url.pathname.split('/').pop() || '';
      let file = rawName;
      try { file = decodeURIComponent(rawName); } catch {}
      const ext = file.includes('.') ? file.split('.').pop().toLowerCase() : '';
      track('article_download', { slug, file, ext });
      return;
    }
    if ((url.protocol === 'https:' || url.protocol === 'http:') && url.origin !== location.origin) {
      track('article_outbound_click', { slug, host: url.hostname, url: url.href });
    }
  });
}

function createFigureBinder(dialog) {
  if (!dialog) return { bind() {} };
  const zoom = dialog.querySelector('.zoom');
  const original = zoom.querySelector('img');
  original.addEventListener('click', event => {
    const x = event.offsetX / original.width;
    const y = event.offsetY / original.height;
    if (zoom.classList.toggle('full')) {
      zoom.scrollLeft = x * original.width - zoom.clientWidth / 2;
      zoom.scrollTop = y * original.height - zoom.clientHeight / 2;
    }
  });
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });

  function bind(locale) {
    const c = COPY[locale];
    for (const image of document.querySelectorAll('.prose img')) {
      const link = image.closest('a');
      if (link && !link.classList.contains('overview')) continue;
      const trigger = link || image;
      if (!link) {
        image.tabIndex = 0;
        image.setAttribute('role', 'button');
        image.setAttribute('aria-label', c.zoomImage(image.alt));
        if (!image.dataset.zoomBound) {
          image.addEventListener('keydown', event => {
            if (event.key !== 'Enter' && event.key !== ' ') return;
            event.preventDefault();
            image.click();
          });
        }
      }
      trigger.setAttribute('aria-haspopup', 'dialog');
      if (!trigger.dataset.zoomBound) {
        trigger.dataset.zoomBound = '1';
        trigger.addEventListener('click', event => {
          if (event.metaKey || event.ctrlKey || event.shiftKey) return;
          event.preventDefault();
          zoom.classList.remove('full');
          original.src = link?.href || image.currentSrc || image.src;
          original.alt = image.alt || trigger.textContent;
          dialog.showModal();
        });
      }
    }
  }
  return { bind };
}

function applyLocale(locale) {
  const c = COPY[locale];
  document.querySelector('.brand')?.setAttribute('aria-label', c.brandLabel);
  document.querySelector('.masthead nav')?.setAttribute('aria-label', c.navLabel);
  const langBtn = document.querySelector('[data-action="toggle-lang"]');
  if (langBtn) {
    langBtn.textContent = c.langSwitchText;
    langBtn.setAttribute('aria-label', c.langSwitchLabel);
  }

  if (document.body.classList.contains('room')) {
    const earlierLink = document.querySelector('[data-nav-earlier]');
    if (earlierLink) earlierLink.textContent = c.navEarlier;
    const galleryNav = document.querySelector('[data-nav-gallery] .nav-text');
    if (galleryNav) galleryNav.textContent = c.navGallery;
    const kicker = document.getElementById('room-kicker');
    if (kicker) kicker.textContent = c.roomKicker;
    const openLabel = document.querySelector('.open-label');
    if (openLabel) openLabel.textContent = c.readEssay;
    const earlierKicker = document.getElementById('earlier-kicker');
    if (earlierKicker) earlierKicker.textContent = c.earlierKicker;

    document.title = c.roomTitle;
    if (shelfData?.posts) {
      const latestInfo = shelfData.posts[shelfData.latest]?.[locale];
      if (latestInfo) {
        document.querySelector('meta[name="description"]')?.setAttribute('content', c.roomDescPrefix + latestInfo.summary);
      }
      for (const el of document.querySelectorAll('.feature[data-slug], .entry[data-slug]')) {
        const info = shelfData.posts[el.dataset.slug]?.[locale];
        if (!info) continue;
        const h2 = el.querySelector('h2');
        if (h2) h2.textContent = info.title;
        const readTime = el.querySelector('.read-time');
        if (readTime) readTime.textContent = c.readMinutes(info.minutes);
        if (el.classList.contains('feature')) {
          const summary = document.getElementById('featured-summary');
          if (summary) summary.textContent = info.summary;
        }
      }
    }
    return;
  }

  if (document.body.classList.contains('reader')) {
    const roomNav = document.querySelector('[data-nav-room] .nav-text');
    if (roomNav) roomNav.textContent = c.navRoom;
    const toggle = document.querySelector('.toggle');
    if (toggle) toggle.textContent = c.contents;
    const footerRoom = document.querySelector('[data-footer-room]');
    if (footerRoom) footerRoom.textContent = c.footerRoom;
    const footerTop = document.querySelector('[data-footer-top]');
    if (footerTop) footerTop.textContent = c.footerTop;
    const dialog = document.querySelector('dialog');
    if (dialog) {
      dialog.setAttribute('aria-label', c.dialogLabel);
      dialog.querySelector('button')?.setAttribute('aria-label', c.dialogClose);
    }
    const chapters = document.getElementById('chapters');
    if (chapters) chapters.setAttribute('aria-label', c.chaptersLabel);

    const variant = articleData?.[locale];
    if (variant) {
      document.title = variant.title + ' — Parsifal';
      document.querySelector('meta[name="description"]')?.setAttribute('content', variant.summary);
      const h1 = document.querySelector('.heading h1');
      if (h1) h1.textContent = variant.title;
      const summary = document.getElementById('article-summary');
      if (summary) summary.textContent = variant.summary;
      const readTime = document.querySelector('.heading .read-time');
      if (readTime) readTime.textContent = c.readMinutes(variant.minutes);
      if (chapters) {
        const linksHtml = variant.sections
          .map(({ id, title }) => `<a href="#${encodeURIComponent(id)}">${escape(title)}</a>`)
          .join('');
        chapters.innerHTML = `<div class="kicker" id="chapters-kicker">${escape(c.chaptersLabel)}</div>${linksHtml}`;
      }
      const prose = document.querySelector('.prose');
      if (prose) prose.innerHTML = variant.body;
    } else {
      const readTime = document.querySelector('.heading .read-time');
      const minutes = Number(readTime?.dataset.minutes || '1');
      if (readTime) readTime.textContent = c.readMinutes(minutes);
      const chaptersKicker = document.getElementById('chapters-kicker');
      if (chaptersKicker) chaptersKicker.textContent = c.chaptersLabel;
    }
    figureBinder?.bind(locale);
    readerTracker?.refresh();
  }
}

const chapters = document.getElementById('chapters');
if (chapters) setupChapters(chapters);
if (document.querySelector('.reader')) {
  const slug = articleSlug();
  setupArticleLinks(slug);
  figureBinder = createFigureBinder(document.querySelector('dialog'));
  readerTracker = trackReading(slug);
}

const localeCtrl = createLocaleController({
  onChange(state) {
    applyLocale(state.locale);
    localeCtrl.markReady();
  },
});

document.querySelector('[data-action="toggle-lang"]')?.addEventListener('click', () => {
  const next = localeCtrl.toggle();
  track('language_change', {
    locale: next.locale,
    preference: next.locale,
    source: document.body.classList.contains('reader') ? 'article_header' : 'writing_header',
  });
});

applyLocale(localeCtrl.locale);
localeCtrl.markReady();
