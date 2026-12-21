import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import vm from 'node:vm';
import {
  DEFAULT_LOCALE,
  INLINE_LOCALE_BOOT,
  isChineseLanguageList,
  isChineseReferrer,
  isChineseTimezone,
  normalizeLocale,
  resolveLocale,
} from '../src/i18n.js';
import { writingFiles } from '../scripts/writing.mjs';

function runInlineBoot({ search = '', stored = null, referrer = '', languages = ['en-US'], timeZone = 'America/New_York' } = {}) {
  const code = INLINE_LOCALE_BOOT.replace(/^<script>/, '').replace(/<\/script>$/, '');
  const documentElement = { lang: 'en', dataset: {} };
  let timeoutScheduled = false;
  const sandbox = {
    URL,
    URLSearchParams,
    location: { search },
    document: { documentElement, referrer },
    navigator: { languages, language: languages[0] || '' },
    localStorage: {
      getItem(key) { return key === 'construct-lang' ? stored : null; },
    },
    Intl: {
      DateTimeFormat: () => ({ resolvedOptions: () => ({ timeZone }) }),
    },
    setTimeout() { timeoutScheduled = true; return 1; },
  };
  vm.runInNewContext(code, sandbox);
  return { lang: documentElement.lang, locale: documentElement.dataset.locale, timeoutScheduled };
}

test('defaults to English when no visitor origin signal indicates Chinese', () => {
  assert.equal(DEFAULT_LOCALE, 'en');
  for (const env of [
    {},
    { languages: ['en-US', 'en'], timeZone: 'America/Los_Angeles', referrer: 'https://github.com/ParsifalC' },
    { languages: ['ja-JP', 'en'], timeZone: 'Asia/Tokyo', referrer: 'https://news.ycombinator.com/' },
    { languages: ['en-SG'], timeZone: 'Asia/Singapore', referrer: 'https://www.bing.com/' },
    { languages: ['fr-FR'], timeZone: 'Europe/Paris', referrer: 'javascript:alert(1)' },
  ]) {
    const resolved = resolveLocale(env);
    assert.equal(resolved.locale, 'en');
    assert.equal(resolved.source, 'default');
  }
});

test('detects Chinese from Chinese referrers, browser languages, and Greater China timezones', () => {
  for (const url of [
    'https://www.zhihu.com/question/12345',
    'https://juejin.cn/post/999',
    'https://mp.weixin.qq.com/s/abcdef',
    'https://www.baidu.com/s?wd=parsifal',
    'https://cn.bing.com/search?q=parsifal',
    'https://www.v2ex.com/t/123',
    'https://example.com.cn/post',
  ]) {
    assert.equal(isChineseReferrer(url), true, url + ' should be recognized as a Chinese referrer');
    const resolved = resolveLocale({ referrer: url, languages: ['en-US'], timeZone: 'America/New_York' });
    assert.equal(resolved.locale, 'zh');
    assert.equal(resolved.source, 'referrer');
  }

  for (const url of ['', 'not-a-url', 'https://github.com/ParsifalC', 'https://www.bing.com/', 'ftp://example.cn/file']) {
    assert.equal(isChineseReferrer(url), false, url + ' must not trigger Chinese referrer');
  }

  for (const langs of [['zh-CN', 'en'], ['zh-TW'], ['zh-HK'], ['zh-SG'], ['zh-Hant'], ['en-US', 'zh-Hans-CN'], ['en-CN']]) {
    assert.equal(isChineseLanguageList(langs), true);
    const resolved = resolveLocale({ languages: langs, timeZone: 'UTC' });
    assert.equal(resolved.locale, 'zh');
    assert.equal(resolved.source, 'language');
  }

  for (const tz of ['Asia/Shanghai', 'Asia/Hong_Kong', 'Asia/Taipei', 'Asia/Macau', 'Asia/Urumqi']) {
    assert.equal(isChineseTimezone(tz), true);
    const resolved = resolveLocale({ languages: ['en-US'], timeZone: tz });
    assert.equal(resolved.locale, 'zh');
    assert.equal(resolved.source, 'timezone');
  }
  assert.equal(isChineseTimezone('Asia/Singapore'), false);
});

test('respects strict precedence: query param > saved preference > origin auto-detection', () => {
  assert.equal(normalizeLocale('zh-CN'), 'zh');
  assert.equal(normalizeLocale('cn'), 'zh');
  assert.equal(normalizeLocale('en-GB'), 'en');
  assert.equal(normalizeLocale('fr'), null);

  const queryOverridesAll = resolveLocale({
    search: '?lang=en',
    stored: 'zh',
    referrer: 'https://www.zhihu.com/',
    languages: ['zh-CN'],
    timeZone: 'Asia/Shanghai',
  });
  assert.equal(queryOverridesAll.locale, 'en');
  assert.equal(queryOverridesAll.source, 'query');
  assert.equal(queryOverridesAll.detected, 'zh');

  const queryZhOverridesEn = resolveLocale({
    search: '?lang=zh',
    stored: 'en',
    languages: ['en-US'],
    timeZone: 'America/New_York',
  });
  assert.equal(queryZhOverridesEn.locale, 'zh');
  assert.equal(queryZhOverridesEn.source, 'query');
  assert.equal(queryZhOverridesEn.detected, 'en');

  const storedOverridesOrigin = resolveLocale({
    stored: 'en',
    referrer: 'https://www.zhihu.com/',
    languages: ['zh-CN'],
    timeZone: 'Asia/Shanghai',
  });
  assert.equal(storedOverridesOrigin.locale, 'en');
  assert.equal(storedOverridesOrigin.source, 'storage');

  const invalidQueryFallsThrough = resolveLocale({
    search: '?lang=de',
    stored: 'zh',
    languages: ['en-US'],
    timeZone: 'UTC',
  });
  assert.equal(invalidQueryFallsThrough.locale, 'zh');
  assert.equal(invalidQueryFallsThrough.source, 'storage');
});

test('inline head boot script matches resolveLocale and is mounted on every current HTML page', async () => {
  const cases = [
    { languages: ['en-US'], timeZone: 'America/New_York' },
    { languages: ['en-SG'], timeZone: 'Asia/Singapore' },
    { languages: ['zh-CN'], timeZone: 'America/New_York' },
    { languages: ['en-US'], timeZone: 'Asia/Shanghai' },
    { referrer: 'https://www.zhihu.com/', languages: ['en-US'], timeZone: 'UTC' },
    { search: '?lang=en', stored: 'zh', languages: ['zh-CN'], timeZone: 'Asia/Shanghai' },
    { search: '?lang=zh', stored: 'en', languages: ['en-US'], timeZone: 'UTC' },
    { stored: 'en', languages: ['zh-CN'], timeZone: 'Asia/Shanghai' },
  ];
  for (const scenario of cases) {
    const expected = resolveLocale(scenario).locale;
    const actual = runInlineBoot(scenario);
    assert.equal(actual.locale, expected);
    assert.equal(actual.lang, expected === 'zh' ? 'zh-CN' : 'en');
    assert.equal(actual.timeoutScheduled, expected === 'zh');
  }

  const writing = await writingFiles();
  const pages = [
    ['index.html', await readFile(new URL('../index.html', import.meta.url), 'utf8')],
    ['music/index.html', await readFile(new URL('../music/index.html', import.meta.url), 'utf8')],
    ['archive/index.html', await readFile(new URL('../archive/index.html', import.meta.url), 'utf8')],
    ['writing/index.html', writing.get('writing/index.html')().toString()],
    ['writing/ai-api/index.html', writing.get('writing/ai-api/index.html')().toString()],
  ];
  for (const [name, html] of pages) {
    assert.match(html, /<html lang="en">/, name + ' must default to English HTML');
    assert.ok(html.includes(INLINE_LOCALE_BOOT), name + ' must embed the exact INLINE_LOCALE_BOOT script');
  }
});
