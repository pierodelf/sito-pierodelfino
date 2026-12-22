import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

test('deploys and updates the Pages branch without overwriting the local build', t => {
  const folder = mkdtempSync(join(tmpdir(), 'pierodelfino-deploy-test-'));
  t.after(() => rmSync(folder, { recursive: true, force: true }));
  const site = join(folder, 'site'), remote = join(folder, 'remote.git');
  mkdirSync(site);
  const env = {
    ...process.env,
    GIT_AUTHOR_NAME: 'Pages test', GIT_AUTHOR_EMAIL: 'pages@example.test',
    GIT_COMMITTER_NAME: 'Pages test', GIT_COMMITTER_EMAIL: 'pages@example.test',
  };
  const run = (file, ...args) => execFileSync(file, args, { cwd: site, env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
  run('git', 'init', '--bare', remote);
  run('git', 'init');
  run('git', 'remote', 'add', 'origin', remote);
  writeFileSync(join(site, 'package.json'), JSON.stringify({ scripts: { build: 'node build.mjs' } }));
  writeFileSync(join(site, 'build.mjs'), `
    import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
    const out = process.argv[3];
    mkdirSync(out, { recursive: true });
    writeFileSync(out + '/index.html', process.env.BASE_PATH + readFileSync('version', 'utf8'));
    if (readFileSync('version', 'utf8') === 'first') writeFileSync(out + '/obsolete.txt', 'old');
  `);
  mkdirSync(join(site, 'dist'));
  writeFileSync(join(site, 'dist', 'index.html'), 'preview');

  const deploy = () => run(process.execPath, new URL('./deploy-pages.js', import.meta.url).pathname);
  const pages = (...args) => run('git', '--git-dir', remote, ...args);
  writeFileSync(join(site, 'version'), 'first');
  deploy();
  const first = pages('rev-parse', 'gh-pages');
  assert.equal(pages('show', 'gh-pages:index.html'), '/sito-pierodelfino/first');
  assert.equal(pages('show', 'gh-pages:404.html'), '/sito-pierodelfino/first');
  assert.equal(pages('show', 'gh-pages:.nojekyll'), '');

  writeFileSync(join(site, 'version'), 'second');
  deploy();
  assert.equal(pages('rev-parse', 'gh-pages^'), first);
  assert.equal(pages('show', 'gh-pages:index.html'), '/sito-pierodelfino/second');
  assert.equal(pages('ls-tree', '--name-only', 'gh-pages'), '.nojekyll\n404.html\nindex.html');
  assert.equal(readFileSync(join(site, 'dist', 'index.html'), 'utf8'), 'preview');
});
