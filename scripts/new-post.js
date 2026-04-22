const fs = require('node:fs/promises');
const path = require('node:path');
const { spawn } = require('node:child_process');

function pad(value) {
  return String(value).padStart(2, '0');
}

function formatDate(date = new Date()) {
  return [
    date.getFullYear(),
    pad(date.getMonth() + 1),
    pad(date.getDate()),
  ].join('-') + ` ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

function normalizeFileName(title) {
  return title
    .trim()
    .replace(/[<>:"/\\|?*\x00-\x1F]/g, '')
    .replace(/\s+/g, '-')
    .replace(/\.+$/g, '')
    .replace(/-+/g, '-');
}

function buildTemplate(title, date = formatDate()) {
  return `---
title: ${title}
date: ${date}
description: 请补充本文摘要
tags:
  - 
categories:
  - 
---

## 前言

## 正文

## 总结
`;
}

function parseCliArgs(args) {
  let outputPathOnly = false;
  let editorPath = '';
  const titleParts = [];

  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];

    if (arg === '--path-only') {
      outputPathOnly = true;
      continue;
    }

    if (arg === '--editor') {
      editorPath = args[index + 1] || '';
      index += 1;
      continue;
    }

    titleParts.push(arg);
  }

  return {
    editorPath: editorPath.trim(),
    outputPathOnly,
    title: titleParts.join(' ').trim(),
  };
}

function openEditor(editorPath, filePath) {
  return new Promise((resolve, reject) => {
    const child = spawn(editorPath, [filePath], {
      detached: true,
      shell: false,
      stdio: 'ignore',
    });

    child.once('error', reject);
    child.once('spawn', () => {
      child.unref();
      resolve();
    });
  });
}

async function createPost({ title, postsDir = path.join(process.cwd(), 'source', '_posts') }) {
  const trimmedTitle = String(title || '').trim();
  if (!trimmedTitle) {
    throw new Error('请提供文章标题');
  }

  const fileName = normalizeFileName(trimmedTitle);
  if (!fileName) {
    throw new Error('标题无法生成有效文件名');
  }

  await fs.mkdir(postsDir, { recursive: true });

  const filePath = path.join(postsDir, `${fileName}.md`);
  const assetDir = path.join(postsDir, fileName);

  try {
    await fs.access(filePath);
    throw new Error(`文章已存在: ${filePath}`);
  } catch (error) {
    if (error.code !== 'ENOENT') {
      throw error;
    }
  }

  const content = buildTemplate(trimmedTitle);
  await fs.writeFile(filePath, content, 'utf8');
  await fs.mkdir(assetDir, { recursive: true });

  return {
    assetDir,
    filePath,
    fileName: `${fileName}.md`,
    content,
  };
}

async function main() {
  const { editorPath, outputPathOnly, title } = parseCliArgs(process.argv.slice(2));

  try {
    const result = await createPost({ title });
    if (outputPathOnly) {
      console.log(result.filePath);
      return;
    }

    if (editorPath) {
      await openEditor(editorPath, result.filePath);
    }

    console.log(`文章已创建: ${result.filePath}`);
  } catch (error) {
    console.error(`创建失败: ${error.message}`);
    process.exitCode = 1;
  }
}

if (require.main === module) {
  main();
}

module.exports = {
  buildTemplate,
  createPost,
  formatDate,
  normalizeFileName,
  openEditor,
  parseCliArgs,
};
