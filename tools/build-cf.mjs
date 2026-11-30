import { cpSync, existsSync, mkdirSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';

const root = resolve('.');
const dist = join(root, 'dist');

// 只複製正式網站會用到的檔案與資料夾，排除 comfyui、docs、tools、output 等開發檔案
const FILES = [
  'index.html',
  'library.html',
  'style.css',
  'script.js',
  'curriculum.js',
  'annotate.css',
  'annotate.js',
  'concept-tabs.css',
  'concept-tabs.js',
  'lesson-nav.css',
  'lesson-nav.js',
  'header-logo.png',
  'background.png',
  'homepage-qr.svg',
];

const DIRS = [
  'materials',
  'animated-solutions',
];

rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });

for (const file of FILES) {
  const src = join(root, file);
  if (existsSync(src)) {
    cpSync(src, join(dist, file));
  }
}

for (const dir of DIRS) {
  const src = join(root, dir);
  if (existsSync(src)) {
    cpSync(src, join(dist, dir), { recursive: true });
  }
}

console.log('已打包正式靜態網站至 dist/');
