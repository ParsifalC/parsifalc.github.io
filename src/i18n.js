export const DEFAULT_LOCALE = 'en';
export const SUPPORTED_LOCALES = Object.freeze(['en', 'zh']);
export const STORAGE_KEY = 'construct-lang';

export const CHINESE_TIMEZONES = Object.freeze(new Set([
  'Asia/Shanghai',
  'Asia/Chongqing',
  'Asia/Chungking',
  'Asia/Harbin',
  'Asia/Urumqi',
  'Asia/Kashgar',
  'Asia/Hong_Kong',
  'Asia/Macau',
  'Asia/Macao',
  'Asia/Taipei',
  'PRC',
  'ROC',
  'Hongkong',
]));

export const CHINESE_REFERRER_DOMAINS = Object.freeze([
  'baidu.com',
  'sogou.com',
  'so.com',
  'cn.bing.com',
  'zhihu.com',
  'weibo.com',
  'v2ex.com',
  'xiaohongshu.com',
  'xhslink.com',
  'bilibili.com',
  'b23.tv',
  'douban.com',
  'csdn.net',
  'cnblogs.com',
  'segmentfault.com',
  'oschina.net',
  'gitee.com',
  'jianshu.com',
  'sspai.com',
  'ruanyifeng.com',
  'qq.com',
  '163.com',
  'toutiao.com',
  'douyin.com',
  'nowcoder.com',
  'yuque.com',
  'linux.do',
  'nodeseek.com',
]);

export function normalizeLocale(value) {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim().toLowerCase();
  if (/^(?:zh|cn)(?:[-_]|$)/.test(trimmed)) return 'zh';
  if (/^en(?:[-_]|$)/.test(trimmed)) return 'en';
  return null;
}

export function isChineseReferrer(referrer) {
  if (typeof referrer !== 'string' || !referrer.trim()) return false;
  let url;
  try {
    url = new URL(referrer);
  } catch {
    return false;
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return false;
  const host = url.hostname.toLowerCase().replace(/\.$/, '');
  if (!host) return false;
  if (host.endsWith('.cn')) return true;
  return CHINESE_REFERRER_DOMAINS.some((domain) => host === domain || host.endsWith('.' + domain));
}

export function isChineseLanguageList(languages) {
  const list = Array.isArray(languages) ? languages : (typeof languages === 'string' ? [languages] : []);
  return list.some((entry) => {
    if (typeof entry !== 'string') return false;
    const tag = entry.trim();
    return /^zh(?:[-_]|$)/i.test(tag)
      || /^[a-z]{2,3}(?:[-_][a-z]{4})?[-_](?:CN|HK|MO|TW)(?:[-_]|$)/i.test(tag);
  });
}

export function isChineseTimezone(timeZone) {
  return typeof timeZone === 'string' && CHINESE_TIMEZONES.has(timeZone);
}

export function detectOriginLocale({ referrer = '', languages = [], timeZone = '' } = {}) {
  if (isChineseReferrer(referrer)) return { locale: 'zh', reason: 'referrer' };
  if (isChineseLanguageList(languages)) return { locale: 'zh', reason: 'language' };
  if (isChineseTimezone(timeZone)) return { locale: 'zh', reason: 'timezone' };
  return { locale: DEFAULT_LOCALE, reason: 'default' };
}

export function readStoredLocale(storage = globalThis.localStorage) {
  try {
    return normalizeLocale(storage?.getItem?.(STORAGE_KEY));
  } catch {
    return null;
  }
}

export function saveStoredLocale(preference, storage = globalThis.localStorage) {
  try {
    if (!preference || preference === 'auto') {
      storage?.removeItem?.(STORAGE_KEY);
      return null;
    }
    const normalized = normalizeLocale(preference);
    if (!normalized) return null;
    storage?.setItem?.(STORAGE_KEY, normalized);
    return normalized;
  } catch {
    return normalizeLocale(preference);
  }
}

export function readBrowserEnv({
  locationRef = globalThis.location,
  documentRef = globalThis.document,
  navigatorRef = globalThis.navigator,
  storage = globalThis.localStorage,
} = {}) {
  let timeZone = '';
  try {
    timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
  } catch {
    timeZone = '';
  }
  const languages = navigatorRef?.languages?.length
    ? Array.from(navigatorRef.languages)
    : (navigatorRef?.language ? [navigatorRef.language] : []);
  return {
    search: locationRef?.search || '',
    stored: readStoredLocale(storage),
    referrer: documentRef?.referrer || '',
    languages,
    timeZone,
  };
}

export function resolveLocale(env = readBrowserEnv()) {
  const origin = detectOriginLocale(env);
  let queryLocale = null;
  if (typeof env.search === 'string' && env.search) {
    try {
      queryLocale = normalizeLocale(new URLSearchParams(env.search).get('lang'));
    } catch {
      queryLocale = null;
    }
  }
  const storedLocale = normalizeLocale(env.stored);
  if (queryLocale) {
    return { locale: queryLocale, source: 'query', stored: storedLocale, detected: origin.locale };
  }
  if (storedLocale) {
    return { locale: storedLocale, source: 'storage', stored: storedLocale, detected: origin.locale };
  }
  return { locale: origin.locale, source: origin.reason, stored: null, detected: origin.locale };
}

export function clearLangQueryParam(locationRef = globalThis.location, historyRef = globalThis.history) {
  if (!locationRef?.search || !historyRef?.replaceState) return;
  try {
    const params = new URLSearchParams(locationRef.search);
    if (!params.has('lang')) return;
    params.delete('lang');
    const query = params.toString();
    const nextUrl = locationRef.pathname + (query ? '?' + query : '') + (locationRef.hash || '');
    historyRef.replaceState(historyRef.state, '', nextUrl);
  } catch {
    /* Ignore history errors in restricted contexts. */
  }
}

export function applyDocumentLocale(locale, { documentRef = globalThis.document, ready = true } = {}) {
  const root = documentRef?.documentElement;
  if (!root) return;
  const resolved = normalizeLocale(locale) || DEFAULT_LOCALE;
  root.lang = resolved === 'zh' ? 'zh-CN' : 'en';
  root.dataset.locale = resolved;
  if (ready) root.dataset.i18nReady = '1';
}

export function createLocaleController({ onChange = () => {} } = {}) {
  let state = resolveLocale();

  function setPreference(preference) {
    const stored = saveStoredLocale(preference);
    clearLangQueryParam();
    const next = resolveLocale({ ...readBrowserEnv(), stored });
    const changed = next.locale !== state.locale || next.stored !== state.stored || next.source !== state.source;
    state = next;
    applyDocumentLocale(state.locale, { ready: true });
    if (changed) onChange(state);
    return state;
  }

  function toggle() {
    return setPreference(state.locale === 'zh' ? 'en' : 'zh');
  }

  function syncFromStorage(event) {
    if (event.key !== null && event.key !== STORAGE_KEY) return;
    const next = resolveLocale();
    if (next.locale !== state.locale || next.stored !== state.stored) {
      state = next;
      applyDocumentLocale(state.locale, { ready: true });
      onChange(state);
    }
  }

  if (typeof globalThis.addEventListener === 'function') {
    globalThis.addEventListener('storage', syncFromStorage);
  }

  applyDocumentLocale(state.locale, { ready: false });

  return {
    get state() { return state; },
    get locale() { return state.locale; },
    setPreference,
    toggle,
    markReady() { applyDocumentLocale(state.locale, { ready: true }); },
  };
}

// Keep this inline snippet in sync with resolveLocale() for zero-flash first paint.
export const INLINE_LOCALE_BOOT = `<script>(function(){try{var d=document.documentElement,q=new URLSearchParams(location.search).get('lang'),s=null,l=null,n=function(v){v=String(v||'').trim().toLowerCase();return/^(?:zh|cn)(?:[-_]|$)/.test(v)?'zh':/^en(?:[-_]|$)/.test(v)?'en':null;};try{s=localStorage.getItem('construct-lang');}catch(e){}l=n(q)||n(s);if(!l){var r=document.referrer,h='';try{if(r){var u=new URL(r);if(u.protocol==='http:'||u.protocol==='https:')h=u.hostname.toLowerCase().replace(/\\.$/,'');}}catch(e){}var rd=['baidu.com','sogou.com','so.com','cn.bing.com','zhihu.com','weibo.com','v2ex.com','xiaohongshu.com','xhslink.com','bilibili.com','b23.tv','douban.com','csdn.net','cnblogs.com','segmentfault.com','oschina.net','gitee.com','jianshu.com','sspai.com','ruanyifeng.com','qq.com','163.com','toutiao.com','douyin.com','nowcoder.com','yuque.com','linux.do','nodeseek.com'];var ref=!!h&&(h.slice(-3)==='.cn'||rd.some(function(x){return h===x||h.slice(-x.length-1)==='.'+x;}));var ls=navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language||''];var lg=Array.prototype.some.call(ls,function(x){return/^zh(?:[-_]|$)/i.test(x)||/^[a-z]{2,3}(?:[-_][a-z]{4})?[-_](?:CN|HK|MO|TW)(?:[-_]|$)/i.test(x);});var tz='';try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone||'';}catch(e){}var tzs={'Asia/Shanghai':1,'Asia/Chongqing':1,'Asia/Chungking':1,'Asia/Harbin':1,'Asia/Urumqi':1,'Asia/Kashgar':1,'Asia/Hong_Kong':1,'Asia/Macau':1,'Asia/Macao':1,'Asia/Taipei':1,'PRC':1,'ROC':1,'Hongkong':1};l=(ref||lg||tzs[tz])?'zh':'en';}d.lang=l==='zh'?'zh-CN':'en';d.dataset.locale=l;if(l==='zh')setTimeout(function(){d.dataset.i18nReady='1';},600);}catch(e){}})();</script>`;
