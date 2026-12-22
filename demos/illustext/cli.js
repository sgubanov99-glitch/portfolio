#!/usr/bin/env node
/* ============================================================
   Иллюстекст · прототип (Шаг 1)
   Текст → обложка + иллюстрации к главам. Node.js 18+, 0 зависимостей.
   Провайдер по умолчанию: Pollinations (бесплатно, без ключа).
   Запуск:  node cli.js example.txt
            node cli.js my.txt --style gouache --seed 7 --out output/my
   ============================================================ */
'use strict';
const fs = require('fs');
const path = require('path');

/* ---------- аргументы ---------- */
function parseArgs(argv) {
  const a = { _: [], out: null, style: 'watercolor', provider: 'pollinations', chapters: 3, seed: 20261222, coverOnly: false, listStyles: false };
  for (let i = 0; i < argv.length; i++) {
    const t = argv[i];
    if (t === '--out') a.out = argv[++i];
    else if (t === '--style') a.style = argv[++i];
    else if (t === '--provider') a.provider = argv[++i];
    else if (t === '--chapters') a.chapters = Math.max(2, parseInt(argv[++i], 10) || 3);
    else if (t === '--seed') a.seed = parseInt(argv[++i], 10) || a.seed;
    else if (t === '--cover-only') a.coverOnly = true;
    else if (t === '--list-styles') a.listStyles = true;
    else a._.push(t);
  }
  return a;
}

/* ---------- стили (префикс промпта = единый художник серии) ---------- */
const STYLES = {
  watercolor: 'soft watercolor book illustration, gentle washes, paper texture, muted palette, hand-painted feel',
  flat: 'flat vector illustration, clean geometric shapes, limited harmonious palette, modern editorial style',
  comic: 'comic book illustration, bold ink outlines, halftone shading, dynamic composition',
  engraving: 'vintage engraving book plate, fine hatching lines, antique paper, monochrome with subtle warm tint',
  gouache: 'gouache painting, matte opaque colors, folk book illustration, warm directional light',
};
const NO_TEXT = 'no text, no letters, no captions, no watermark, no signature';

/* ---------- разбиение на главы ---------- */
const HEAD_RE = [
  /^(?:глава|chapter)\s+\d+[.:]?\s*\S*/i,
  /^#{1,3}\s+\S.*/,
  /^\d{1,2}[.)]\s+[А-ЯA-ZЁ].{3,60}$/,
  /^(?:часть|part)\s+\d+[.:]?\s*\S*/i,
];
const isHeading = (line) => {
  const s = line.trim();
  return !!s && s.length <= 80 && HEAD_RE.some((re) => re.test(s));
};
const MAX_CH = 12;

function splitChapters(text, fallbackN) {
  const lines = text.split(/\r?\n/);
  const chapters = [];
  let cur = null, prelude = '';
  for (const line of lines) {
    if (isHeading(line)) {
      if (cur && cur.body.trim()) chapters.push(cur);
      cur = { title: line.trim().replace(/^#+\s*/, ''), body: '' };
    } else if (cur) cur.body += line + '\n';
    else prelude += line + '\n';
  }
  if (cur && cur.body.trim()) chapters.push(cur);
  if (prelude.trim().split(/\s+/).length > 40) chapters.unshift({ title: 'Пролог', body: prelude });
  let real = chapters.filter((c) => c.body.trim().length > 120);
  if (real.length < 2) real = uniformSplit(text, fallbackN);
  if (real.length > MAX_CH) real = real.slice(0, MAX_CH);
  return real;
}
function uniformSplit(text, n) {
  const paras = text.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
  const total = paras.reduce((s, p) => s + p.length, 0);
  const per = total / n;
  const out = [];
  let buf = '', size = 0;
  for (const p of paras) {
    buf += p + '\n\n'; size += p.length;
    if (size >= per && out.length < n - 1) { out.push({ title: 'Часть ' + (out.length + 1), body: buf }); buf = ''; size = 0; }
  }
  if (buf.trim()) out.push({ title: 'Часть ' + (out.length + 1), body: buf });
  return out;
}

/* ---------- извлечение сцены (эвристика без LLM) ---------- */
const STOP = new Set(('который которая которое которые своей своих свою через потом только после перед между около возле над под без или же бы ещё еще вот там тут здесь очень самый самая самое самые всего всей всем всех всю всё все вся кем чем кого кому ком кем-то него нее них ним ней им их его её ее мой моя мое мои твой твоя свое свои эта это эти этой этом тому том той тех тем теми кто что как когда где почему зачем откуда куда если пока лишь даже ведь вдруг опять снова теперь затем потому поэтому зато однако например кажется конечно наконец однажды какой какая какие какое время место дело сторона была были было быть есть будет будут стал стала стало стать идти идёт идет шли день ночи ночь утра утро вечера вечер руках руки руку голова руку дверей двери окна окно дома дом улице улицы путь дороги дороги путь').split(' ')
  .concat('the and was were that this with from into onto over under then than when while which their there here about against between through during before after above below very just also some such only same because until again once upon every each other another more most much many few little been being have has had will would could should might must shall can cannot not nor for but yet you your he she him her his hers its it they them we us our i me my mine am is are of to in on at by or as if so no yes off out up down'.split(' ')));
function keywords(body, top = 6) {
  const words = body.toLowerCase().match(/[a-zа-яё]{4,}/gi) || [];
  const freq = {};
  for (const w of words) if (!STOP.has(w)) freq[w] = (freq[w] || 0) + 1;
  return Object.entries(freq).sort((a, b) => b[1] - a[1]).slice(0, top).map(([w]) => w);
}
function firstSentence(body) {
  const m = body.trim().match(/[^.!?…]{20,220}[.!?…]?/);
  return m ? m[0].trim() : body.trim().slice(0, 200);
}

/* ---------- промпты ---------- */
function coverPrompt(title, kws, style) {
  return `${STYLES[style]}. Book cover illustration for "${title}". Main motif: ${kws.slice(0, 4).join(', ')}. Single strong focal image, atmospheric light, consistent palette. ${NO_TEXT}.`;
}
function chapterPrompt(title, scene, kws, style) {
  return `${STYLES[style]}. Chapter illustration "${title}". Scene: ${scene} Key details: ${kws.join(', ')}. Same palette, light and hand as companion images of the series. ${NO_TEXT}.`;
}

/* ---------- провайдер Pollinations ---------- */
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function fetchImage(prompt, { width, height, seed, tries = 2 }) {
  const url = 'https://image.pollinations.ai/prompt/' + encodeURIComponent(prompt) +
    `?width=${width}&height=${height}&seed=${seed}&nologo=true&model=flux`;
  let lastErr;
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(120000) });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const ct = res.headers.get('content-type') || '';
      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.length < 4096) throw new Error('пустой ответ: ' + buf.length + ' байт');
      return { buf, ext: ct.includes('png') ? 'png' : 'jpg' };
    } catch (e) {
      lastErr = e;
      if (i < tries - 1) await sleep(5000);
    }
  }
  throw lastErr;
}

/* ---------- служебное ---------- */
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
function contactSheet(meta, files) {
  const items = [meta.cover, ...meta.chapters].filter((x) => x && x.file);
  return `<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><title>Иллюстекст · контактный лист · ${esc(meta.title)}</title>
<style>body{margin:0;font:14px/1.5 system-ui,sans-serif;background:#F4F5F7;color:#20242E;padding:24px}
h1{font-size:22px;margin:0 0 4px}p.meta{color:#6A7180;margin:0 0 20px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:18px}
figure{margin:0;background:#fff;border:1px solid rgba(32,36,46,.1);border-radius:12px;overflow:hidden}
figure img{width:100%;display:block}figcaption{padding:10px 12px;font-size:12.5px;color:#6A7180}
figcaption b{display:block;color:#20242E;font-size:13.5px;margin-bottom:4px}</style></head><body>
<h1>${esc(meta.title)}</h1><p class="meta">стиль: ${esc(meta.style)} · сид: ${meta.seed} · провайдер: ${esc(meta.provider)} · глав: ${meta.chapters.length} · ${esc(meta.generatedAt)}</p>
<div class="grid">${items.map((x) => `<figure><img src="${esc(x.file)}" alt="${esc(x.title || 'обложка')}"><figcaption><b>${esc(x.title || 'Обложка')}</b>${esc((x.prompt || '').slice(0, 220))}…</figcaption></figure>`).join('')}</div>
</body></html>`;
}

/* ---------- запуск ---------- */
async function main() {
  const a = parseArgs(process.argv.slice(2));
  if (a.listStyles) { console.log('Доступные стили (--style):'); for (const k of Object.keys(STYLES)) console.log('  ' + k.padEnd(11) + STYLES[k].slice(0, 64) + '…'); return; }
  const input = a._[0];
  if (!input) { console.error('Иллюстекст · прототип\nИспользование: node cli.js <текст.txt> [--style watercolor|flat|comic|engraving|gouache] [--chapters N] [--seed N] [--out папка] [--cover-only] [--list-styles]'); process.exit(1); }
  if (!STYLES[a.style]) { console.error('Неизвестный стиль: ' + a.style + '. Смотрите --list-styles.'); process.exit(1); }
  const raw = fs.readFileSync(input, 'utf8');
  const lines = raw.split(/\r?\n/);
  const firstLine = (lines.find((l) => l.trim()) || '').trim();
  const title = (firstLine && firstLine.length <= 80 && !isHeading(firstLine)) ? firstLine : path.parse(input).name;
  const chapters = splitChapters(raw, a.chapters);
  const slug = path.parse(input).name.replace(/[^\wа-яё-]+/gi, '-').toLowerCase();
  const outDir = a.out || path.join('output', slug);
  fs.mkdirSync(outDir, { recursive: true });

  console.log(`Иллюстекст · ${title}`);
  console.log(`Глав: ${chapters.length} · стиль: ${a.style} · сид: ${a.seed} · выход: ${outDir}/`);

  const meta = { title, input: path.basename(input), style: a.style, provider: a.provider, seed: a.seed, generatedAt: new Date().toISOString(), words: (raw.match(/\S+/g) || []).length, chapters: [], cover: null };

  /* обложка */
  const allKws = keywords(raw, 8);
  const cPrompt = coverPrompt(title, allKws, a.style);
  const t0 = Date.now();
  try {
    const img = await fetchImage(cPrompt, { width: 896, height: 1152, seed: a.seed });
    const file = 'cover.' + img.ext;
    fs.writeFileSync(path.join(outDir, file), img.buf);
    meta.cover = { title: 'Обложка', prompt: cPrompt, file, ms: Date.now() - t0 };
    console.log(`  ✓ обложка   ${file}  ${(img.buf.length / 1024).toFixed(0)} КБ  ${((Date.now() - t0) / 1000).toFixed(1)} с`);
  } catch (e) {
    meta.cover = { title: 'Обложка', prompt: cPrompt, file: null, error: String(e.message || e) };
    console.log(`  ✗ обложка   ошибка: ${e.message || e}`);
  }
  await sleep(1500);

  /* главы */
  if (!a.coverOnly) {
    for (let i = 0; i < chapters.length; i++) {
      const ch = chapters[i];
      const kws = keywords(ch.body, 6);
      const scene = firstSentence(ch.body);
      const prompt = chapterPrompt(ch.title, scene, kws, a.style);
      const num = String(i + 1).padStart(2, '0');
      const t1 = Date.now();
      try {
        const img = await fetchImage(prompt, { width: 1152, height: 896, seed: a.seed + i + 1 });
        const file = `ch-${num}.${img.ext}`;
        fs.writeFileSync(path.join(outDir, file), img.buf);
        meta.chapters.push({ title: ch.title, words: (ch.body.match(/\S+/g) || []).length, keywords: kws, prompt, file, ms: Date.now() - t1 });
        console.log(`  ✓ глава ${num}  ${file}  ${(img.buf.length / 1024).toFixed(0)} КБ  ${((Date.now() - t1) / 1000).toFixed(1)} с  «${ch.title.slice(0, 40)}»`);
      } catch (e) {
        meta.chapters.push({ title: ch.title, keywords: kws, prompt, file: null, error: String(e.message || e) });
        console.log(`  ✗ глава ${num}  ошибка: ${e.message || e}`);
      }
      await sleep(1500);
    }
  }

  /* метаданные, промпты, контактный лист */
  fs.writeFileSync(path.join(outDir, 'metadata.json'), JSON.stringify(meta, null, 2));
  fs.writeFileSync(path.join(outDir, 'prompts.md'),
    `# Промпты · ${title}\n\nстиль: ${a.style} · сид: ${a.seed}\n\n## Обложка\n\n\`\`\`\n${meta.cover.prompt}\n\`\`\`\n\n` +
    meta.chapters.map((c, i) => `## Глава ${String(i + 1).padStart(2, '0')} · ${c.title}\n\nключевые слова: ${(c.keywords || []).join(', ')}\n\n\`\`\`\n${c.prompt}\n\`\`\`\n`).join('\n'));
  fs.writeFileSync(path.join(outDir, 'contact-sheet.html'), contactSheet(meta));

  const ok = [meta.cover, ...meta.chapters].filter((x) => x && x.file).length;
  const total = 1 + (a.coverOnly ? 0 : chapters.length);
  console.log(`Готово: ${ok}/${total} изображений · контактный лист: ${path.join(outDir, 'contact-sheet.html')}`);
  if (ok === 0) process.exit(2);
}
main().catch((e) => { console.error('Фатальная ошибка: ' + (e && e.stack ? e.stack : e)); process.exit(1); });