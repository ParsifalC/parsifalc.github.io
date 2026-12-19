const DEFAULT_MAX_QUEUE = 30;
const DEFAULT_COOLDOWN_MS = 1000;
const DEFAULT_QUEUE_TIMEOUT_MS = 15000;
const MAX_RECENT_ENTRIES = 100;

function sanitizeData(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return undefined;
  const clean = {};
  let hasEntry = false;
  for (const [key, value] of Object.entries(data)) {
    if (typeof value === 'string' || typeof value === 'boolean' || (typeof value === 'number' && Number.isFinite(value))) {
      clean[key] = value;
      hasEntry = true;
    }
  }
  return hasEntry ? clean : undefined;
}

function signatureFor(event, data, dedupeKey) {
  if (dedupeKey) return String(dedupeKey);
  if (!data) return event;
  const pairs = Object.keys(data).sort().map((key) => key + '=' + String(data[key]));
  return event + '\0' + pairs.join('&');
}

export function createAnalytics({
  target = globalThis,
  documentRef = globalThis.document,
  now = () => Date.now(),
  setTimer = (fn, ms) => setTimeout(fn, ms),
  clearTimer = (id) => clearTimeout(id),
  maxQueue = DEFAULT_MAX_QUEUE,
  cooldownMs = DEFAULT_COOLDOWN_MS,
  queueTimeoutMs = DEFAULT_QUEUE_TIMEOUT_MS,
} = {}) {
  const queue = [];
  const onceKeys = new Set();
  const recent = new Map();
  let watching = false;
  let queueClosed = false;
  let expireTimer = null;

  function hasTracker() {
    return typeof target?.umami?.track === 'function';
  }

  function clearExpireTimer() {
    if (expireTimer === null) return;
    clearTimer(expireTimer);
    expireTimer = null;
  }

  function send(event, data) {
    if (!hasTracker()) return false;
    try {
      const result = data ? target.umami.track(event, data) : target.umami.track(event);
      if (result && typeof result.catch === 'function') result.catch(() => {});
      return true;
    } catch {
      return false;
    }
  }

  function flush() {
    clearExpireTimer();
    queueClosed = true;
    if (!hasTracker()) {
      queue.length = 0;
      return;
    }
    while (queue.length > 0) {
      const item = queue.shift();
      send(item.event, item.data);
    }
  }

  function dropQueue() {
    clearExpireTimer();
    queueClosed = true;
    queue.length = 0;
  }

  function watchTracker() {
    if (watching || queueClosed) return;
    const script = documentRef?.querySelector?.('script[data-website-id]');
    if (!script) {
      queueClosed = true;
      return;
    }
    watching = true;
    script.addEventListener?.('load', flush, { once: true });
    script.addEventListener?.('error', dropQueue, { once: true });
    expireTimer = setTimer(() => {
      expireTimer = null;
      if (hasTracker()) flush();
      else dropQueue();
    }, queueTimeoutMs);
    expireTimer?.unref?.();
  }

  function dispatch(event, data) {
    if (hasTracker()) {
      if (queue.length > 0) flush();
      return send(event, data);
    }
    if (queueClosed) return false;
    watchTracker();
    if (queueClosed) return false;
    if (queue.length < maxQueue) queue.push({ event, data });
    return true;
  }

  function pruneRecent(currentTime) {
    if (recent.size <= MAX_RECENT_ENTRIES) return;
    for (const [key, timestamp] of recent) {
      if (currentTime - timestamp >= cooldownMs) recent.delete(key);
    }
  }

  function track(event, data, options = {}) {
    if (typeof event !== 'string' || !event.trim()) return false;
    const name = event.trim();
    const cleanData = sanitizeData(data);
    const windowMs = options.cooldownMs ?? cooldownMs;
    if (windowMs > 0) {
      const currentTime = now();
      const signature = signatureFor(name, cleanData, options.dedupeKey);
      const lastTime = recent.get(signature);
      if (lastTime !== undefined && currentTime - lastTime < windowMs) return false;
      recent.set(signature, currentTime);
      pruneRecent(currentTime);
    }
    return dispatch(name, cleanData);
  }

  function trackOnce(key, event, data) {
    if (!key || typeof event !== 'string' || !event.trim()) return false;
    const onceKey = String(key);
    if (onceKeys.has(onceKey)) return false;
    onceKeys.add(onceKey);
    return dispatch(event.trim(), sanitizeData(data));
  }

  return { track, trackOnce };
}

const analytics = createAnalytics();

export const track = analytics.track;
export const trackOnce = analytics.trackOnce;
