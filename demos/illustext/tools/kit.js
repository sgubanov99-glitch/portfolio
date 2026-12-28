#!/usr/bin/env node
/* Иллюстекст · автоматизация шага 7: сборка комплекта из prompts.json и кадров.
   Использование: node tools/kit.js <папка заказа> [--frames delivery] [--out delivery] */
'use strict';
const fs = require('fs'), path = require('path');
const args = process.argv.slice(2);
const orderDir = args[0];
if (!orderDir) { console.error('Использование: node tools/kit.js <папка заказа> [--frames папка] [--out папка]'); process.exit(1); }
let framesDir = 'delivery', outDir = 'delivery';
for (let i = 1; i < args.length; i++) { if (args[i] === '--frames') framesDir = args[++i]; else if (args[i] === '--out') outDir = args[++i]; }
const base = path.resolve(orderDir);
const pjPath = path.join(base, 'prompts.json');
if (!fs.existsSync(pjPath)) { console.error('В папке заказа нет prompts.json'); process.exit(1); }
const pj = JSON.parse(fs.readFileSync(pjPath, 'utf8'));
pj.style_prefix = pj.style_prefix || pj.style_note || 'painterly (gouache-watercolor)';
pj.series = pj.series || path.basename(base);
const fDir = path.join(base, framesDir), oDir = path.join(base, outDir);
fs.mkdirSync(oDir, { recursive: true });
const files = fs.readdirSync(fDir).filter(f => /\.(jpe?g|png)$/i.test(f));
const list = [];
const cover = files.find(f => /^cover\./i.test(f)); if (cover) list.push(cover);
files.filter(f => /^ch-\d+/i.test(f)).sort().forEach(f => list.push(f));
if (!list.length) { console.error('В ' + fDir + ' нет cover/ch-кадров'); process.exit(1); }
const kb = f => Math.round(fs.statSync(path.join(fDir, f)).size / 1024);
const total = list.reduce((s, f) => s + kb(f), 0);
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const captionFor = k => pj['caption_' + k] || (pj.captions && pj.captions[k]) || '';
const devFor = k => (pj.deviations && pj.deviations[k] && pj.deviations[k] !== 'нет') ? pj.deviations[k] : '';
const prompts = [{ key: 'cover', title: 'Обложка', text: pj.cover }]
  .concat((pj.chapters || []).map((t, i) => ({ key: 'ch-' + String(i + 1).padStart(2, '0'), title: 'Глава ' + (i + 1), text: t })));
const provider = pj.provider || 'Kandinsky 6.5 Image Pro (ГигаЧат, веб)';

/* контактный лист */
const figures = list.map(f => {
  const key = f.replace(/\.(jpe?g|png)$/i, '');
  const p = prompts.find(x => x.key === key);
  const cap = captionFor(key), dev = devFor(key);
  return `<figure><img src="${esc(f)}" alt="${esc(p ? p.title : key)}"><figcaption><b>${esc(p ? p.title : key)}</b>${esc(cap)}${dev ? ` <em>Отклонение: ${esc(dev)}</em>` : ''}</figcaption></figure>`;
}).join('\n');
const sheet = `<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><title>Иллюстекст · контактный лист · ${esc(pj.series || path.basename(base))}</title>
<style>body{margin:0;font:14px/1.5 system-ui,sans-serif;background:#F4F5F7;color:#20242E;padding:24px}h1{font-size:22px;margin:0 0 4px}p.meta{color:#6A7180;margin:0 0 20px}.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:18px}figure{margin:0;background:#fff;border:1px solid rgba(32,36,46,.1);border-radius:12px;overflow:hidden}figure img{width:100%;display:block}figcaption{padding:10px 12px;font-size:12.5px;color:#6A7180}figcaption b{display:block;color:#20242E;font-size:13.5px;margin-bottom:4px}figcaption em{display:block;margin-top:4px;color:#B3402E;font-style:normal}</style></head><body>
<h1>${esc(pj.series || path.basename(base))}</h1>
<p class="meta">стиль: ${esc(pj.style_prefix || '')} · провайдер: ${esc(provider)} · кадров: ${list.length} · ${total} КБ</p>
<div class="grid">
${figures}
</div></body></html>`;
fs.writeFileSync(path.join(oDir, 'contact-sheet.html'), sheet);

/* prompts.md */
const rights = pj.rights_note || 'Кадры сгенерированы нейросетью по промптам серии. Кадры передаются для использования с этим текстом без ограничений. Публичные примеры портфолио используют только тексты общественного достояния или авторские тексты исполнителя.';
let md = `# Промпты · серия ${pj.series || ''}\n\nСтиль серии: ${pj.style_prefix || ''}.\nПровайдер: ${provider}.\n\n`;
for (const p of prompts) {
  const cap = captionFor(p.key), dev = devFor(p.key);
  md += `## ${p.title}${p.key === 'cover' ? '' : ' · ' + p.key}\n\n${p.text}\n\n`;
  if (cap) md += `Подпись: ${cap}\n\n`;
  if (dev) md += `Отклонение: ${dev}\n\n`;
}
md += `## Nota bene о правах\n\n${rights}\n`;
fs.writeFileSync(path.join(oDir, 'prompts.md'), md);

console.log(`kit: кадров ${list.length}, сумма ${total} КБ (бюджет серии ≤1024 КБ)`);
list.forEach(f => console.log(`  ${f}  ${kb(f)} КБ ${kb(f) <= 250 ? 'ok' : '>250!'}`));
console.log(`записано: ${path.join(oDir, 'contact-sheet.html')}, ${path.join(oDir, 'prompts.md')}`);
if (total > 1024) console.log('ВНИМАНИЕ: сумма выше бюджета серии 1 МБ');