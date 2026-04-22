const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

global.hexo = {
  extend: {
    filter: {
      register() {},
    },
  },
};

const { createPost, normalizeFileName, parseCliArgs } = require('../scripts/new-post');
const { stripPostAssetPrefix } = require('../scripts/post-asset-paths');

test('normalizeFileName removes Windows-invalid characters', () => {
  assert.equal(normalizeFileName('Hello: World?'), 'Hello-World');
});

test('createPost writes a markdown template to the given posts directory', async () => {
  const tempRoot = await fs.mkdtemp(path.join(os.tmpdir(), 'hexo-post-'));
  const postsDir = path.join(tempRoot, 'source', '_posts');

  const result = await createPost({
    title: '测试 文章',
    postsDir,
  });

  const saved = await fs.readFile(result.filePath, 'utf8');
  const assetDirStat = await fs.stat(path.join(postsDir, '测试-文章'));

  assert.equal(path.basename(result.filePath), '测试-文章.md');
  assert.match(saved, /^---\ntitle: 测试 文章\ndate: /);
  assert.match(saved, /description: 请补充本文摘要/);
  assert.match(saved, /## 前言/);
  assert.match(saved, /## 正文/);
  assert.match(saved, /## 总结/);
  assert.equal(assetDirStat.isDirectory(), true);

  await fs.rm(tempRoot, { recursive: true, force: true });
});

test('createPost rejects duplicate file names', async () => {
  const tempRoot = await fs.mkdtemp(path.join(os.tmpdir(), 'hexo-post-'));
  const postsDir = path.join(tempRoot, 'source', '_posts');

  await createPost({ title: '重复文章', postsDir });

  await assert.rejects(
    () => createPost({ title: '重复文章', postsDir }),
    /文章已存在/
  );

  await fs.rm(tempRoot, { recursive: true, force: true });
});

test('cli supports path-only output for batch integration', async () => {
  const tempRoot = await fs.mkdtemp(path.join(os.tmpdir(), 'hexo-post-cli-'));
  const repoRoot = process.cwd();

  process.chdir(tempRoot);
  await fs.mkdir(path.join(tempRoot, 'source', '_posts'), { recursive: true });

  const result = spawnSync(
    process.execPath,
    [path.join(repoRoot, 'scripts', 'new-post.js'), '--path-only', 'CLI Test Post'],
    { encoding: 'utf8' }
  );

  process.chdir(repoRoot);

  assert.equal(result.status, 0);
  assert.match(result.stdout.trim(), /CLI-Test-Post\.md$/);

  await fs.rm(tempRoot, { recursive: true, force: true });
});

test('parseCliArgs reads editor path without corrupting Unicode titles', () => {
  const parsed = parseCliArgs([
    '--editor',
    'F:\\Typora\\Typora.exe',
    'XXE漏洞学习',
  ]);

  assert.equal(parsed.editorPath, 'F:\\Typora\\Typora.exe');
  assert.equal(parsed.title, 'XXE漏洞学习');
  assert.equal(parsed.outputPathOnly, false);
});

test('preview.bat launches npm server and opens localhost', async () => {
  const previewBat = await fs.readFile(path.join(process.cwd(), 'preview.bat'), 'utf8');

  assert.match(previewBat, /npm run server/);
  assert.match(previewBat, /start\s+""\s+"http:\/\/localhost:4000"/);
});

test('write.bat runs preview flow before post creation flow', async () => {
  const writeBat = await fs.readFile(path.join(process.cwd(), 'write.bat'), 'utf8');

  assert.match(writeBat, /call\s+preview\.bat/);
  assert.match(writeBat, /call\s+new-post\.bat/);
  assert.ok(writeBat.indexOf('call preview.bat') < writeBat.indexOf('call new-post.bat'));
});

test('publish.bat shows status, asks confirmation, then stages, commits, and pushes', async () => {
  const publishBat = await fs.readFile(path.join(process.cwd(), 'publish.bat'), 'utf8');

  assert.match(publishBat, /git status --short/);
  assert.match(publishBat, /set \/p CONFIRM=/);
  assert.match(publishBat, /if \/i not "%CONFIRM%"=="Y"/);
  assert.match(publishBat, /set \/p COMMIT_MESSAGE=/);
  assert.match(publishBat, /git add \./);
  assert.match(publishBat, /git commit -m "%COMMIT_MESSAGE%"/);
  assert.match(publishBat, /git push/);
});

test('XXE post uses article-local asset paths', async () => {
  const xxePost = await fs.readFile(
    path.join(process.cwd(), 'source', '_posts', 'XXE漏洞学习.md'),
    'utf8'
  );

  assert.match(xxePost, /!\[正常回显\]\(XXE漏洞学习\/normal-echo\.png\)/);
  assert.match(xxePost, /!\[读取 win\.ini\]\(XXE漏洞学习\/winini-read\.png\)/);
});

test('stripPostAssetPrefix removes article folder prefix for post asset images', () => {
  const source = 'source/_posts/XXE漏洞学习.md';
  const content = [
    '![正常回显](XXE漏洞学习/normal-echo.png)',
    '<img src="XXE漏洞学习/winini-read.png" alt="读取 win.ini">',
  ].join('\n');

  const rewritten = stripPostAssetPrefix(content, source);

  assert.match(rewritten, /!\[正常回显\]\(normal-echo\.png\)/);
  assert.match(rewritten, /<img src="winini-read\.png" alt="读取 win\.ini">/);
});
