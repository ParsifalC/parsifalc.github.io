import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { archiveFiles } from '../scripts/archives.mjs';
import { isPublishablePath } from '../scripts/build.mjs';

test('V1 links to the tagged gallery, including its own scripts and music', async () => {
  const index = await readFile(new URL('../archive/index.html', import.meta.url), 'utf8');
  assert.match(index, /href="v1\/"/);
  const files = await archiveFiles(isPublishablePath);
  const home = (await files.get('archive/v1/index.html')()).toString();
  assert.match(home, /href="https:\/\/izmw\.me\/archive\/v1\/"/);
  assert.match(home, /class="return-now" href="\.\.\/\.\.\/"/);
  assert.match(home, /src="src\/main\.js/);

  for (const path of ['src/main.js', 'src/world.js', 'music/index.html', 'assets/audio/01-hidden-celesta-legato.mp3']) {
    const original = execFileSync('git', ['show', 'archive/v1:' + path]);
    const archived = await files.get('archive/v1/' + path)();
    assert.ok(archived.equals(original), path + ' must match the V1 tag');
  }
});
