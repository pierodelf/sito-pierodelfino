import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const branch = 'refs/heads/gh-pages';
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();
const gitDir = git('rev-parse', '--absolute-git-dir');
const folder = mkdtempSync(join(tmpdir(), 'pierodelfino-pages-'));

try {
  const dist = join(folder, 'dist');
  execFileSync('npm', ['run', 'build', '--', '--outDir', dist], {
    env: { ...process.env, BASE_PATH: '/sito-pierodelfino/' },
    stdio: 'inherit',
  });
  writeFileSync(join(dist, '.nojekyll'), '');
  copyFileSync(join(dist, 'index.html'), join(dist, '404.html'));

  const parent = git('ls-remote', 'origin', branch).split(/\s+/)[0];
  if (parent) git('fetch', '--no-tags', '--no-write-fetch-head', 'origin', parent);

  const indexGit = (...args) => execFileSync('git', ['--git-dir', gitDir, '--work-tree', dist, ...args], {
    cwd: dist,
    env: { ...process.env, GIT_INDEX_FILE: join(folder, 'index') },
    encoding: 'utf8',
  }).trim();
  indexGit('read-tree', '--empty');
  indexGit('add', '--', ...readdirSync(dist));
  const tree = indexGit('write-tree');
  if (parent && tree === git('rev-parse', `${parent}^{tree}`)) {
    console.log('GitHub Pages already has the current build.');
  } else {
    const commit = git('commit-tree', tree, ...(parent ? ['-p', parent] : []), '-m', 'Deploy GitHub Pages');
    execFileSync('git', ['push', 'origin', `${commit}:${branch}`], { stdio: 'inherit' });
  }
} finally {
  rmSync(folder, { recursive: true, force: true });
}
