import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';

const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
assert.match(html, /<html lang="zh-CN">/);
assert.match(html, /PCDOCK — The Smart Hub for Your Desk/);

const requiredIds = [
  'top', 'main', 'products', 'scenes', 'companion', 'ecosystem',
  'pcdock3', 'pcdock4', 'pcdock5', 'support', 'business'
];
for (const id of requiredIds) assert.match(html, new RegExp('id="' + id + '"'), 'missing section: ' + id);

const hrefs = [...html.matchAll(/href="#([^"]+)"/g)].map(m => m[1]);
const ids = new Set([...html.matchAll(/id="([^"]+)"/g)].map(m => m[1]));
for (const href of hrefs) assert.ok(ids.has(href), 'broken in-page link: #' + href);

assert.match(html, /120W/);
assert.match(html, /PD 36W/);
assert.match(html, /设计约束/);
assert.match(html, /结构方案阶段/);
assert.match(html, /不模拟提交成功/);
assert.match(html, /非产品实拍/);
console.log('PASS: homepage metadata, 11 section targets, in-page links, model-specific claims and non-production disclaimers');
