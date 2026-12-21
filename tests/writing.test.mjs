import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { pathToFileURL } from 'node:url';
import { writingFiles } from '../scripts/writing.mjs';

test('Markdown and HTML share the reading room, headings and relative media paths', async t => {
  const dir = await mkdtemp(join(tmpdir(), 'reading-room-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const posts = [
    { slug: 'one', file: '随笔.md', date: '2026-05-21', summary: 'First' },
    { slug: 'two', file: 'essay.html', date: '2026-06-01', summary: 'Second' },
  ];
  await writeFile(join(dir, 'writing.json'), JSON.stringify(posts));
  await writeFile(join(dir, '随笔.md'), [
    '# A & B', '', '## The **beginning**', '', '![image](./media/one.webp)', '',
    '~~~mermaid', 'graph LR', '    A --> B', '~~~',
  ].join('\n'));
  await writeFile(join(dir, 'essay.html'), `<!doctype html><title>Page</title>
    <nav>External navigation</nav><article><h1>Reading <i>room</i></h1>
    <h2 id="part">Part one</h2><a href="#part">Jump</a>
    <h2>Part two</h2><img src="media/two.webp"></article>`);

  const files = await writingFiles(pathToFileURL(dir + '/'));
  const read = path => files.get('writing/' + path)().toString();
  const shelf = read('index.html');
  assert.match(shelf, /class="feature" href="\/writing\/two\/"/);
  assert.match(shelf, /class="entry" href="\/writing\/one\/"/);
  const md = read('one/index.html');
  assert.match(md, /<h1>A &amp; B<\/h1>/);
  assert.match(md, /href="#section-1">The beginning<\/a>/);
  assert.match(md, /src="\/docs\/media\/one.webp"/);
  assert.match(md, /src="\/writing\/one\/diagram-1.svg"/);
  assert.doesNotMatch(read('one/diagram-1.svg'), /@import/);
  const html = read('two/index.html');
  assert.match(html, /<h1>Reading room<\/h1>/);
  assert.doesNotMatch(html, /External navigation/);
  assert.match(html, /href="#part">Part one<\/a>/);
  assert.match(html, /href="#part">Jump<\/a>/);
  assert.match(html, /<h2 id="section-2">Part two<\/h2>/);
  assert.match(html, /src="\/docs\/media\/two.webp"/);
});

test('bilingual articles default to English HTML, embed Chinese variant, and share identical Mermaid diagrams', async t => {
  const dir = await mkdtemp(join(tmpdir(), 'reading-room-i18n-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const posts = [
    {
      slug: 'bilingual',
      file: 'essay-en.md',
      date: '2026-06-26',
      summary: 'English summary',
      zh: {
        file: '随笔中文.md',
        summary: '中文摘要',
      },
    },
  ];
  await writeFile(join(dir, 'writing.json'), JSON.stringify(posts));
  await writeFile(join(dir, 'essay-en.md'), [
    '# English Title', '', '## Part 1 — Intro', '', 'Hello world.', '',
    '```mermaid', 'graph LR', '    A --> B', '```',
  ].join('\n'));
  await writeFile(join(dir, '随笔中文.md'), [
    '# 中文标题', '', '## 第一部分 —— 前言', '', '你好世界。', '',
    '```mermaid', 'graph LR', '    A --> B', '```',
  ].join('\n'));

  const files = await writingFiles(pathToFileURL(dir + '/'));
  const shelf = files.get('writing/index.html')().toString();
  const article = files.get('writing/bilingual/index.html')().toString();

  assert.match(shelf, /<html lang="en">/);
  assert.match(shelf, /English Title/);
  assert.match(shelf, /id="writing-i18n"/);
  assert.match(shelf, /中文标题/);

  assert.match(article, /<html lang="en">/);
  assert.match(article, /<h1>English Title<\/h1>/);
  assert.match(article, /href="#section-1">Part 1<\/a>/);
  assert.match(article, /id="article-i18n"/);
  assert.match(article, /中文标题/);
  assert.match(article, /第一部分/);
  assert.ok(files.has('writing/bilingual/diagram-1.svg'));
  assert.equal(files.has('writing/bilingual/diagram-2.svg'), false, 'identical Mermaid diagrams should be deduplicated');
});
