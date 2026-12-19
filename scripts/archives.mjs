import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const run = promisify(execFile);
const root = new URL('../', import.meta.url);
// A moved tag must never silently change an existing public URL.
const versions = {
  v1: '4240ca9b29bbd1a83628886b60899c6c58b0f375',
};
const siteFiles = ['index.html', 'src', 'vendor', 'assets', 'music', 'favicon.svg', 'site.webmanifest'];
const UMAMI_SCRIPT = '<script async src="https://stats.moyuday.com/script.js" data-website-id="afc3c7d8-b751-4482-8682-1ab97b26685f" data-domains="izmw.me" data-exclude-search="true" data-exclude-hash="true"></script>';

async function git(...args) {
  const { stdout } = await run('git', args, { cwd: root, encoding: 'buffer', maxBuffer: 64 * 1024 * 1024 });
  return stdout;
}

function archivePage(source, version) {
  const base = 'https://izmw.me/archive/' + version + '/';
  const controls = '<div class="footer-controls">';
  if (!source.includes(controls)) throw new Error('Missing return link target in ' + version);
  return source
    .replace('<title>', '<meta name="robots" content="noindex,follow">\n  <title>' + version.toUpperCase() + ' / ')
    .replace('rel="canonical" href="https://izmw.me/"', 'rel="canonical" href="' + base + '"')
    .replace('property="og:url" content="https://izmw.me/"', 'property="og:url" content="' + base + '"')
    .replace('https://izmw.me/assets/', base + 'assets/')
    .replace('</head>', '  <link rel="stylesheet" href="../return.css">\n  ' + UMAMI_SCRIPT + '\n</head>')
    .replace(controls, controls + '<a class="return-now" href="../../">' + version.toUpperCase() + ' · 返回现在 ↗</a>');
}

async function readSnapshot(blob, path, version) {
  const content = await git('cat-file', 'blob', blob);
  if (path === 'index.html') return Buffer.from(archivePage(content.toString(), version));
  if (path === 'site.webmanifest') {
    const manifest = JSON.parse(content.toString());
    manifest.start_url = './';
    manifest.scope = './';
    manifest.name += ' / ' + version.toUpperCase();
    return Buffer.from(JSON.stringify(manifest, null, 2));
  }
  return content;
}

// Development and production read the same Git blobs without running archived build scripts.
export async function archiveFiles(isPublishablePath) {
  const files = new Map();
  for (const [version, commit] of Object.entries(versions)) {
    const tag = 'refs/tags/archive/' + version;
    const revision = await git('rev-parse', '--verify', tag + '^{commit}');
    if (revision.toString().trim() !== commit) throw new Error('Unexpected commit for ' + tag);
    const tree = await git('ls-tree', '-rz', commit, '--', ...siteFiles);
    const prefix = 'archive/' + version + '/';
    for (const entry of tree.toString().split('\0').filter(Boolean)) {
      const tab = entry.indexOf('\t');
      const [mode, type, blob] = entry.slice(0, tab).split(' ');
      const path = entry.slice(tab + 1);
      if (!isPublishablePath(path)) continue;
      if (type !== 'blob' || !mode.startsWith('100')) throw new Error('Invalid archive entry: ' + path);
      files.set(prefix + path, () => readSnapshot(blob, path, version));
    }
    if (!files.has(prefix + 'index.html')) throw new Error('Missing homepage in ' + tag);
  }
  return files;
}
