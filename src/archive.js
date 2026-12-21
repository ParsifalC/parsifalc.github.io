import { track } from './analytics.js';
import { createLocaleController } from './i18n.js';

const COPY = {
  en: {
    pageTitle: 'Time Archive — Parsifal',
    metaDescription: "Walk back along the timeline to Parsifal's past digital galleries—revisiting earlier works, spaces, and soundtracks.",
    langSwitchText: '中文',
    langSwitchLabel: 'Switch to Chinese',
    backLabel: 'Back to Present',
    kicker: 'PAST EXHIBITIONS',
    v1Title: 'First-Generation Matrix Gallery',
    v1Desc: 'The first time I turned a personal homepage into a space you could walk through. Along green light rails, six glass exhibits unfolded one by one as the soundtrack shifted with your footsteps.',
    v1Alt: 'First-generation gallery entrance, green light rails leading to glass exhibits and a distant gate of light',
    v1Action: 'Enter this edition',
  },
  zh: {
    pageTitle: '时间档案馆 — Parsifal',
    metaDescription: '沿着时间线回到 Parsifal 的历代数字展馆，重访当时的作品、空间和音乐。',
    langSwitchText: 'EN',
    langSwitchLabel: 'Switch to English',
    backLabel: '返回现在',
    kicker: '时间档案馆',
    v1Title: '初代矩阵展馆',
    v1Desc: '我第一次把个人主页做成了一个能走进去的空间。沿着绿色光轨，六座展台依次展开，音乐也随脚步切换。',
    v1Alt: '初代展馆入口，绿色光轨通向玻璃展台与远处的光门',
    v1Action: '进入这一版',
  },
};

const localeCtrl = createLocaleController({
  onChange() {
    applyLocale();
  },
});

function applyLocale() {
  const c = COPY[localeCtrl.locale];
  document.title = c.pageTitle;
  document.querySelector('meta[name="description"]')?.setAttribute('content', c.metaDescription);
  const langBtn = document.querySelector('[data-action="toggle-lang"]');
  if (langBtn) {
    langBtn.textContent = c.langSwitchText;
    langBtn.setAttribute('aria-label', c.langSwitchLabel);
  }
  document.querySelector('.back-label').textContent = c.backLabel;
  document.getElementById('archive-kicker').textContent = c.kicker;
  document.getElementById('v1-title').textContent = c.v1Title;
  document.getElementById('v1-desc').textContent = c.v1Desc;
  document.getElementById('v1-preview').alt = c.v1Alt;
  document.querySelector('.enter-label').textContent = c.v1Action;
  localeCtrl.markReady();
}

document.querySelector('[data-action="toggle-lang"]')?.addEventListener('click', () => {
  const next = localeCtrl.toggle();
  track('language_change', { locale: next.locale, preference: next.locale, source: 'archive_header' });
});

applyLocale();
