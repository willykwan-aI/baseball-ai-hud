// 將 gemini-code-baseball-AI.html 的 <style> 與 <body> 原樣移植為 Astro 頁面。
// 保留所有 is:inline 的 JavaScript，功能與單檔版完全一致；更新時重跑此腳本即可。
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const source = path.resolve(root, '../gemini-code-baseball-AI.html');
const target = path.resolve(root, 'src/pages/hud/index.astro');

const html = fs.readFileSync(source, 'utf8');
const style = html.match(/<style>([\s\S]*?)<\/style>/);
// 用貪心匹配到檔案最後的 </body>，避免JS字串中的 </body> 造成提前截斷
const body = html.match(/<body>([\s\S]*)<\/body>\s*<\/html>\s*$/);
if (!style || !body) throw new Error('找不到 <style> 或 <body>');

const bodyInner = body[1].replace(/<script>/g, '<script is:inline>');

const page = [
  '---',
  '---',
  '',
  '<!DOCTYPE html>',
  '<html lang="zh-Hant">',
  '<head>',
  '  <meta charset="UTF-8" />',
  '  <meta name="viewport" content="width=device-width, initial-scale=1.0" />',
  '  <meta name="generator" content={Astro.generator} />',
  '  <title>棒球運動科學影片分析 HUD｜AI 姿态追蹤 · 數據匯出</title>',
  "  <link rel=\"icon\" type=\"image/svg+xml\" href={import.meta.env.BASE_URL.replace(/\\/?$/, '/') + 'favicon.svg'} />",
  '  <style is:inline>',
  style[1],
  '  </style>',
  '</head>',
  '<body>',
  bodyInner,
  '</body>',
  '</html>',
  ''
].join('\n');

fs.mkdirSync(path.dirname(target), { recursive: true });
fs.writeFileSync(target, page);
console.log(`wrote ${path.relative(root, target)} (${page.length} chars)`);
