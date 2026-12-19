import { readFile } from 'node:fs/promises';
import { marked, Renderer } from 'marked';
import { renderMermaidSVG } from 'beautiful-mermaid';
import { parse, serialize, defaultTreeAdapter as tree } from 'parse5';

const docs = new URL('../docs/', import.meta.url);
const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const UMAMI_SCRIPT = '<script async src="https://stats.moyuday.com/script.js" data-website-id="afc3c7d8-b751-4482-8682-1ab97b26685f" data-domains="izmw.me" data-exclude-search="true" data-exclude-hash="true"></script>';

function page({ title, description, path, reader = false, actions, content }) {
  const canonical = 'https://izmw.me' + path;
  return `<!doctype html>
<html lang="zh-CN">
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
  <link rel="stylesheet" href="/src/writing.css">
  <script type="module" src="/src/writing.js"></script>
  <title>${escape(title)} — Parsifal</title>
  ${UMAMI_SCRIPT}
</head>
<body class="${reader ? 'reader' : 'room'}" id="top">
  <header class="masthead">
    <a class="brand" href="/" aria-label="Parsifal，返回展馆">
      <img class="mark" src="/favicon.svg#mark" width="38" height="38" alt="">
      PARSIFAL <span class="division">/</span> <span class="space">${reader ? 'READING ROOM' : 'CONSTRUCT'}</span>
    </a>
    <nav aria-label="页面导航">${actions}</nav>
    ${reader ? '<div class="progress" aria-hidden="true"></div>' : ''}
  </header>
  ${content}
</body>
</html>`;
}

function meta(post) {
  return `<div class="metadata"><time datetime="${post.date}">${post.date.replaceAll('-', '.')}</time><span>约 ${post.minutes} 分钟</span></div>`;
}

function room([latest, ...earlier]) {
  const entries = earlier.map(post => `
    <a class="entry" href="${post.path}">
      ${meta(post)}
      <h2>${escape(post.title)}</h2>
      <span aria-hidden="true">↗</span>
    </a>`).join('');
  return page({
    title: '阅览室', path: '/writing/', description: 'Parsifal 的文章与随笔。' + latest.summary,
    actions: `${entries ? '<a href="#earlier">往期文章</a>' : ''}<a href="/"><span aria-hidden="true">←</span> 返回展馆</a>`,
    content: `<main>
      <section class="shelf" aria-labelledby="room-title">
        <div class="book" aria-hidden="true">
          <img src="/assets/reading-room.webp" width="2000" height="1600" fetchpriority="high" alt="">
          <div class="dust"></div>
        </div>
        <div class="intro">
          <h1 id="room-title"><span class="kicker">阅览室</span>READING<br><em>ROOM.</em></h1>
          <a class="feature" href="${latest.path}" aria-labelledby="featured-title read">
            ${meta(latest)}
            <h2 id="featured-title">${escape(latest.title)}</h2>
            <p>${escape(latest.summary)}</p>
            <span class="open" id="read">开始阅读 <span aria-hidden="true">↗</span></span>
          </a>
        </div>
      </section>
      ${entries ? `<section id="earlier"><h2 class="kicker">往期文章</h2>${entries}</section>` : ''}
    </main>`,
  });
}

function readingPage(post, sections, body) {
  const chapters = sections.map(({ id, title }) => `<a href="#${encodeURIComponent(id)}">${escape(title)}</a>`).join('');
  return page({
    reader: true, title: post.title, path: post.path, description: post.summary,
    actions: `<a href="/writing/"><span aria-hidden="true">←</span> 阅览室</a>
      ${chapters ? '<button class="toggle" aria-controls="chapters" aria-expanded="false" hidden>目录</button>' : ''}`,
    content: `<main>
      <article data-slug="${escape(post.slug)}">
        <header class="heading">
          <div class="kicker">Parsifal ${meta(post)}</div>
          <h1>${escape(post.title)}</h1>
          <p>${escape(post.summary)}</p>
        </header>
        <div class="paper">
          ${chapters ? `<nav aria-label="文章目录" id="chapters"><div class="kicker">文章目录</div>${chapters}</nav>` : ''}
          <div class="text">
            <div class="prose">${body}</div>
            <footer><a href="/writing/">← 返回阅览室</a><a href="#top">回到开头 ↑</a></footer>
          </div>
        </div>
      </article>
    </main>
    <dialog aria-label="查看插图">
      <form method="dialog"><button aria-label="关闭插图">×</button></form>
      <div class="zoom"><img alt=""></div>
    </dialog>`,
  });
}

function markdown(post, source, files) {
  const renderer = new Renderer();
  let diagrams = 0;
  renderer.code = function (token) {
    if (token.lang !== 'mermaid') return Renderer.prototype.code.call(this, token);
    const path = `${post.path}diagram-${++diagrams}.svg`;
    const svg = renderMermaidSVG(token.text, {
      bg: '#0c1918', fg: '#dfebe6', accent: '#b5f9a9', font: 'Arial', transparent: true,
    }).replace(/@import [^\n]+/g, '');
    files.set(path.slice(1), () => Buffer.from(svg));
    const dimensions = svg.match(/width="[\d.]+" height="[\d.]+"/)?.[0] ?? '';
    return `<img class="diagram" src="${path}" alt="架构示意图 ${diagrams}" ${dimensions} loading="lazy">`;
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

// Both source formats share one title, outline and set of document-relative links.
function renderPost(post, source, files) {
  post.path = '/writing/' + post.slug + '/';
  const doc = parse(/\.md$/i.test(post.file) ? markdown(post, source, files) : source);
  const nodes = [...elements(doc)];
  const body = nodes.find(node => node.tagName === 'article') ?? nodes.find(node => node.tagName === 'body');
  const heading = [...elements(body)].find(node => node.tagName === 'h1');
  const title = heading ?? nodes.find(node => node.tagName === 'title');
  post.title = title && textContent(title).trim();
  if (!post.title) throw new Error('Missing article title in ' + post.file);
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
    sections.push({ id, title: textContent(node).trim().split(' —— ')[0] });
  }
  const words = textContent(body).match(/\p{Script=Han}|[a-zA-Z0-9]+/gu);
  post.minutes = Math.max(1, Math.ceil((words?.length ?? 0) / 350));
  const html = readingPage(post, sections, serialize(body));
  files.set(post.path.slice(1) + 'index.html', () => Buffer.from(html));
}

export async function writingFiles(directory = docs) {
  const posts = JSON.parse(await readFile(new URL('writing.json', directory), 'utf8'));
  const files = new Map();
  posts.sort((a, b) => b.date.localeCompare(a.date));
  for (const post of posts) {
    if (!/^[a-z0-9-]+$/.test(post.slug ?? '') || files.has(`writing/${post.slug}/index.html`)) {
      throw new Error('Invalid or duplicate writing slug: ' + post.slug);
    }
    if (!/^[^./\\][^/\\]*\.(md|html)$/i.test(post.file)) throw new Error('Invalid article file: ' + post.file);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(post.date) || typeof post.summary !== 'string') {
      throw new Error('Missing date or summary for ' + post.file);
    }
    const source = await readFile(new URL(encodeURIComponent(post.file), directory), 'utf8');
    renderPost(post, source, files);
  }
  const index = room(posts);
  files.set('writing/index.html', () => Buffer.from(index));
  return files;
}
