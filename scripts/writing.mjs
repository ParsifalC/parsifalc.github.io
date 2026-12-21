import { readFile } from 'node:fs/promises';
import { marked, Renderer } from 'marked';
import { renderMermaidSVG } from 'beautiful-mermaid';
import { parse, serialize, defaultTreeAdapter as tree } from 'parse5';
import { INLINE_LOCALE_BOOT } from '../src/i18n.js';

const docs = new URL('../docs/', import.meta.url);
const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const safeJson = value => JSON.stringify(value).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026');
const UMAMI_SCRIPT = '<script async src="https://stats.moyuday.com/script.js" data-website-id="afc3c7d8-b751-4482-8682-1ab97b26685f" data-domains="izmw.me" data-exclude-search="true" data-exclude-hash="true"></script>';

function page({ title, description, path, reader = false, actions, content }) {
  const canonical = 'https://izmw.me' + path;
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="theme-color" content="#03090a">
  <meta name="description" content="${escape(description)}">
  <meta property="og:type" content="${reader ? 'article' : 'website'}">
  <meta property="og:title" content="${escape(title)} — Parsifal">
  <meta property="og:description" content="${escape(description)}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:image" content="https://izmw.me/assets/reading-room.webp">
  <link rel="canonical" href="${canonical}">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  ${INLINE_LOCALE_BOOT}
  <link rel="stylesheet" href="/src/writing.css">
  <script type="module" src="/src/writing.js"></script>
  <title>${escape(title)} — Parsifal</title>
  ${UMAMI_SCRIPT}
</head>
<body class="${reader ? 'reader' : 'room'}" id="top">
  <header class="masthead">
    <a class="brand" href="/" aria-label="Parsifal, back to gallery">
      <img class="mark" src="/favicon.svg#mark" width="38" height="38" alt="">
      <span class="brand-name">PARSIFAL</span> <span class="division">/</span> <span class="space">${reader ? 'READING ROOM' : 'CONSTRUCT'}</span>
    </a>
    <nav aria-label="Page navigation">${actions}</nav>
    ${reader ? '<div class="progress" aria-hidden="true"></div>' : ''}
  </header>
  ${content}
</body>
</html>`;
}

function meta(date, minutes) {
  return `<div class="metadata"><time datetime="${date}">${date.replaceAll('-', '.')}</time><span class="read-time" data-minutes="${minutes}">~${minutes} min read</span></div>`;
}

function room([latest, ...earlier]) {
  const entries = earlier.map(post => `
    <a class="entry" href="${post.path}" data-slug="${escape(post.slug)}">
      ${meta(post.date, post.en.minutes)}
      <h2>${escape(post.en.title)}</h2>
      <span aria-hidden="true">↗</span>
    </a>`).join('');
  const shelfData = Object.fromEntries([latest, ...earlier].map(post => [
    post.slug,
    {
      en: { title: post.en.title, summary: post.en.summary, minutes: post.en.minutes },
      zh: post.zh
        ? { title: post.zh.title, summary: post.zh.summary, minutes: post.zh.minutes }
        : { title: post.en.title, summary: post.en.summary, minutes: post.en.minutes },
    },
  ]));
  return page({
    title: 'Reading Room',
    path: '/writing/',
    description: 'Essays and notes by Parsifal. ' + latest.en.summary,
    actions: `${entries ? '<a href="#earlier" data-nav-earlier>Earlier</a>' : ''}<button class="lang-toggle" type="button" data-action="toggle-lang" aria-label="Switch to Chinese">中文</button><a href="/" data-nav-gallery><span aria-hidden="true">←</span> <span class="nav-text">Back to Gallery</span></a>`,
    content: `<main>
      <section class="shelf" aria-labelledby="room-title">
        <div class="book" aria-hidden="true">
          <img src="/assets/reading-room.webp" width="2000" height="1600" fetchpriority="high" alt="">
          <div class="dust"></div>
        </div>
        <div class="intro">
          <h1 id="room-title"><span class="kicker" id="room-kicker">WRITING</span>READING<br><em>ROOM.</em></h1>
          <a class="feature" href="${latest.path}" data-slug="${escape(latest.slug)}" aria-labelledby="featured-title read">
            ${meta(latest.date, latest.en.minutes)}
            <h2 id="featured-title">${escape(latest.en.title)}</h2>
            <p id="featured-summary">${escape(latest.en.summary)}</p>
            <span class="open" id="read"><span class="open-label">Read essay</span> <span aria-hidden="true">↗</span></span>
          </a>
        </div>
      </section>
      ${entries ? `<section id="earlier"><h2 class="kicker" id="earlier-kicker">Earlier Essays</h2>${entries}</section>` : ''}
    </main>
    <script type="application/json" id="writing-i18n">${safeJson({ latest: latest.slug, posts: shelfData })}</script>`,
  });
}

function readingPage(post) {
  const primary = post.en;
  const chapters = primary.sections.map(({ id, title }) => `<a href="#${encodeURIComponent(id)}">${escape(title)}</a>`).join('');
  const localizedPayload = post.zh
    ? `<script type="application/json" id="article-i18n">${safeJson({
        en: primary,
        zh: post.zh,
      })}</script>`
    : '';
  return page({
    reader: true,
    title: primary.title,
    path: post.path,
    description: primary.summary,
    actions: `<a href="/writing/" data-nav-room><span aria-hidden="true">←</span> <span class="nav-text">Reading Room</span></a>
      ${chapters ? '<button class="toggle" aria-controls="chapters" aria-expanded="false" hidden>Contents</button>' : ''}
      <button class="lang-toggle" type="button" data-action="toggle-lang" aria-label="Switch to Chinese">中文</button>`,
    content: `<main>
      <article data-slug="${escape(post.slug)}">
        <header class="heading">
          <div class="kicker">Parsifal ${meta(post.date, primary.minutes)}</div>
          <h1>${escape(primary.title)}</h1>
          <p id="article-summary">${escape(primary.summary)}</p>
        </header>
        <div class="paper">
          ${chapters ? `<nav aria-label="Table of contents" id="chapters"><div class="kicker" id="chapters-kicker">Contents</div>${chapters}</nav>` : ''}
          <div class="text">
            <div class="prose">${primary.body}</div>
            <footer><a href="/writing/" data-footer-room>← Back to Reading Room</a><a href="#top" data-footer-top>Back to top ↑</a></footer>
          </div>
        </div>
      </article>
    </main>
    <dialog aria-label="Inspect illustration">
      <form method="dialog"><button aria-label="Close illustration">×</button></form>
      <div class="zoom"><img alt=""></div>
    </dialog>
    ${localizedPayload}`,
  });
}

function markdown(postPath, source, files, diagramState, locale) {
  const renderer = new Renderer();
  renderer.code = function (token) {
    if (token.lang !== 'mermaid') return Renderer.prototype.code.call(this, token);
    const key = token.text.trim();
    let entry = diagramState.cache.get(key);
    if (!entry) {
      const index = ++diagramState.count;
      const path = `${postPath}diagram-${index}.svg`;
      const svg = renderMermaidSVG(token.text, {
        bg: '#0c1918', fg: '#dfebe6', accent: '#b5f9a9', font: 'Arial', transparent: true,
      }).replace(/@import [^\n]+/g, '');
      files.set(path.slice(1), () => Buffer.from(svg));
      const dimensions = svg.match(/width="[\d.]+" height="[\d.]+"/)?.[0] ?? '';
      entry = { index, path, dimensions };
      diagramState.cache.set(key, entry);
    }
    const alt = locale === 'zh' ? `架构示意图 ${entry.index}` : `Architecture diagram ${entry.index}`;
    return `<img class="diagram" src="${entry.path}" alt="${alt}" ${entry.dimensions} loading="lazy">`;
  };
  return marked.parse(source, { renderer });
}

function* elements(node) {
  for (const child of node.childNodes ?? []) {
    if (!child.tagName) continue;
    yield child;
    yield* elements(child);
  }
}

function textContent(node) {
  if (node.nodeName === '#text') return node.value;
  if (node.tagName === 'script' || node.tagName === 'style') return '';
  return (node.childNodes ?? []).map(textContent).join('');
}

function parseVariant({ file, summary }, postPath, source, files, diagramState, locale) {
  const doc = parse(/\.md$/i.test(file) ? markdown(postPath, source, files, diagramState, locale) : source);
  const nodes = [...elements(doc)];
  const body = nodes.find(node => node.tagName === 'article') ?? nodes.find(node => node.tagName === 'body');
  const heading = [...elements(body)].find(node => node.tagName === 'h1');
  const titleNode = heading ?? nodes.find(node => node.tagName === 'title');
  const title = titleNode && textContent(titleNode).trim();
  if (!title) throw new Error('Missing article title in ' + file);
  if (heading) tree.detachNode(heading);

  const sections = [];
  for (const node of elements(body)) {
    for (const attr of node.attrs) {
      if (!['src', 'href', 'poster'].includes(attr.name) || /^(?:[a-z][\w+.-]*:|\/|#|\?)/i.test(attr.value)) continue;
      const url = new URL(attr.value, 'https://izmw.me/docs/');
      attr.value = url.pathname + url.search + url.hash;
    }
    if (node.tagName !== 'h2') continue;
    const id = node.attrs.find(attr => attr.name === 'id')?.value || 'section-' + (sections.length + 1);
    tree.adoptAttributes(node, [{ name: 'id', value: id }]);
    sections.push({ id, title: textContent(node).trim().split(/ (?:——|—) /)[0] });
  }
  const text = textContent(body);
  const han = (text.match(/\p{Script=Han}/gu) ?? []).length;
  const latin = (text.match(/[a-zA-Z0-9]+/gu) ?? []).length;
  const minutes = Math.max(1, Math.ceil(han / 350 + latin / 220));
  return { title, summary, minutes, sections, body: serialize(body) };
}

function validateArticleEntry(entry, label) {
  if (!/^[^./\\][^/\\]*\.(md|html)$/i.test(entry?.file ?? '')) {
    throw new Error('Invalid article file: ' + (entry?.file ?? label));
  }
  if (typeof entry?.summary !== 'string') {
    throw new Error('Missing summary for ' + entry.file);
  }
}

export async function writingFiles(directory = docs) {
  const rawPosts = JSON.parse(await readFile(new URL('writing.json', directory), 'utf8'));
  const files = new Map();
  rawPosts.sort((a, b) => b.date.localeCompare(a.date));
  const posts = [];
  for (const entry of rawPosts) {
    if (!/^[a-z0-9-]+$/.test(entry.slug ?? '') || files.has(`writing/${entry.slug}/index.html`)) {
      throw new Error('Invalid or duplicate writing slug: ' + entry.slug);
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(entry.date ?? '')) {
      throw new Error('Missing date for ' + entry.file);
    }
    validateArticleEntry(entry, entry.slug);
    const postPath = '/writing/' + entry.slug + '/';
    const diagramState = { count: 0, cache: new Map() };
    const source = await readFile(new URL(encodeURIComponent(entry.file), directory), 'utf8');
    const enVariant = parseVariant(entry, postPath, source, files, diagramState, 'en');
    let zhVariant = null;
    if (entry.zh) {
      validateArticleEntry(entry.zh, entry.slug + '.zh');
      const zhSource = await readFile(new URL(encodeURIComponent(entry.zh.file), directory), 'utf8');
      zhVariant = parseVariant(entry.zh, postPath, zhSource, files, diagramState, 'zh');
    }
    const post = {
      slug: entry.slug,
      date: entry.date,
      path: postPath,
      en: enVariant,
      zh: zhVariant,
    };
    const html = readingPage(post);
    files.set(post.path.slice(1) + 'index.html', () => Buffer.from(html));
    posts.push(post);
  }
  const index = room(posts);
  files.set('writing/index.html', () => Buffer.from(index));
  return files;
}
