import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createAnalytics } from '../src/analytics.js';
import { archiveFiles } from '../scripts/archives.mjs';
import { isPublishablePath } from '../scripts/build.mjs';
import { writingFiles } from '../scripts/writing.mjs';

const EXPECTED_UMAMI_ATTRS = [
  /async/,
  /src="https:\/\/stats\.moyuday\.com\/script\.js"/,
  /data-website-id="afc3c7d8-b751-4482-8682-1ab97b26685f"/,
  /data-domains="izmw\.me"/,
  /data-exclude-search="true"/,
  /data-exclude-hash="true"/,
];

function createScriptStub() {
  const listeners = new Map();
  return {
    addEventListener(type, fn) {
      if (!listeners.has(type)) listeners.set(type, []);
      listeners.get(type).push(fn);
    },
    emit(type) {
      for (const fn of listeners.get(type) ?? []) fn();
      listeners.delete(type);
    },
  };
}

function createClock(start = 1000) {
  let current = start;
  const timers = new Map();
  let nextId = 1;
  return {
    now: () => current,
    advance(ms) {
      current += ms;
      for (const [id, entry] of [...timers]) {
        if (entry.at <= current) {
          timers.delete(id);
          entry.fn();
        }
      }
    },
    setTimer(fn, ms) {
      const id = nextId++;
      timers.set(id, { fn, at: current + ms });
      return id;
    },
    clearTimer(id) {
      timers.delete(id);
    },
    pendingTimers: () => timers.size,
  };
}

test('queues early events until the async tracker loads and flushes them in order', () => {
  const script = createScriptStub();
  const clock = createClock();
  const sent = [];
  const target = {};
  const analytics = createAnalytics({
    target,
    documentRef: { querySelector: () => script },
    now: clock.now,
    setTimer: clock.setTimer,
    clearTimer: clock.clearTimer,
  });

  assert.equal(analytics.trackOnce('enter', 'gallery_enter', { source: 'entrance', unused: undefined }), true);
  assert.equal(analytics.track('project_view', { id: 'ahda', count: 1, hidden: null }), true);
  assert.equal(sent.length, 0);
  assert.equal(clock.pendingTimers(), 1);

  target.umami = { track: (event, data) => sent.push({ event, data }) };
  script.emit('load');

  assert.equal(clock.pendingTimers(), 0);
  assert.deepEqual(sent, [
    { event: 'gallery_enter', data: { source: 'entrance' } },
    { event: 'project_view', data: { id: 'ahda', count: 1 } },
  ]);

  analytics.track('contact_click', { method: 'copy_email' });
  assert.deepEqual(sent.at(-1), { event: 'contact_click', data: { method: 'copy_email' } });
});

test('deduplicates one-shot events and rapid duplicate track calls within cooldown', () => {
  const clock = createClock();
  const sent = [];
  const analytics = createAnalytics({
    target: { umami: { track: (event, data) => sent.push({ event, data }) } },
    now: clock.now,
    cooldownMs: 1000,
  });

  assert.equal(analytics.trackOnce('music:01', 'music_play', { track: 'hidden-celesta' }), true);
  assert.equal(analytics.trackOnce('music:01', 'music_play', { track: 'hidden-celesta' }), false);
  assert.equal(analytics.track('project_view', { id: 'flowpilot', source: 'index' }), true);
  assert.equal(analytics.track('project_view', { source: 'index', id: 'flowpilot' }), false);
  assert.equal(analytics.track('project_view', { id: 'ai-relay', source: 'index' }), true);

  clock.advance(1000);
  assert.equal(analytics.track('project_view', { id: 'flowpilot', source: 'index' }), true);

  assert.equal(sent.length, 4);
});

test('degrades silently on script failure, timeout, missing script, or tracker errors', async () => {
  const script = createScriptStub();
  const clock = createClock();
  const failing = createAnalytics({
    target: {},
    documentRef: { querySelector: () => script },
    now: clock.now,
    setTimer: clock.setTimer,
    clearTimer: clock.clearTimer,
  });
  assert.equal(failing.track('panel_open', { panel: 'index' }), true);
  script.emit('error');
  assert.equal(clock.pendingTimers(), 0);
  assert.equal(failing.track('panel_open', { panel: 'about' }), false);

  const timedOutScript = createScriptStub();
  const timedOutClock = createClock();
  const timedOutTarget = {};
  const timedOut = createAnalytics({
    target: timedOutTarget,
    documentRef: { querySelector: () => timedOutScript },
    now: timedOutClock.now,
    setTimer: timedOutClock.setTimer,
    clearTimer: timedOutClock.clearTimer,
    queueTimeoutMs: 5000,
  });
  assert.equal(timedOut.track('panel_open', { panel: 'map' }), true);
  timedOutClock.advance(5000);
  const lateSent = [];
  timedOutTarget.umami = { track: (event, data) => lateSent.push({ event, data }) };
  timedOutScript.emit('load');
  assert.equal(lateSent.length, 0);
  assert.equal(timedOut.track('panel_open', { panel: 'settings' }), true);
  assert.equal(lateSent.length, 1);

  const throwing = createAnalytics({
    target: { umami: { track() { throw new Error('network down'); } } },
  });
  assert.equal(throwing.track('contact_click', { method: 'github' }), false);

  const rejecting = createAnalytics({
    target: { umami: { track: () => Promise.reject(new Error('offline')) } },
  });
  assert.equal(rejecting.track('contact_click', { method: 'email_link' }), true);
  await new Promise((resolve) => setImmediate(resolve));

  const noScript = createAnalytics({
    target: {},
    documentRef: { querySelector: () => null },
  });
  assert.equal(noScript.track('panel_open', { panel: 'index' }), false);
});

test('all site HTML pages mount the deployed Umami tracker asynchronously', async () => {
  const writing = await writingFiles();
  const archives = await archiveFiles(isPublishablePath);
  const pages = [
    ['index.html', await readFile(new URL('../index.html', import.meta.url), 'utf8')],
    ['music/index.html', await readFile(new URL('../music/index.html', import.meta.url), 'utf8')],
    ['archive/index.html', await readFile(new URL('../archive/index.html', import.meta.url), 'utf8')],
    ['writing/index.html', writing.get('writing/index.html')().toString()],
    ['writing/ai-api/index.html', writing.get('writing/ai-api/index.html')().toString()],
    ['archive/v1/index.html', (await archives.get('archive/v1/index.html')()).toString()],
  ];

  for (const [name, html] of pages) {
    const match = html.match(/<script\b[^>]*stats\.moyuday\.com\/script\.js[^>]*><\/script>/);
    assert.ok(match, name + ' must include the Umami script tag');
    for (const pattern of EXPECTED_UMAMI_ATTRS) {
      assert.match(match[0], pattern, name + ' Umami tag must match ' + pattern);
    }
  }
  assert.match(pages[4][1], /<article data-slug="ai-api">/);
  assert.match(pages[4][1], /<script type="module" src="\/src\/writing\.js"><\/script>/);
});
