#!/usr/bin/env node
/* ============================================================
   Иллюстекст · прототип (CLI), ревизия 7
   Текст → обложка + иллюстрации к главам. Node.js 18+, 0 зависимостей.
   Провайдеры:
     · horde (основной): Stable Horde / AI Horde — анонимный ключ, без
       регистрации, без водяных знаков; очередь 1–7 минут на кадр;
     · pollinations (запасной): токен из --token / env / pollinations.token;
     · hf (заморожен): Router API даёт free-токену пустой список image-моделей.
   Запуск:  node cli.js example.txt --prompts-file prompts.example.json
            node cli.js example.txt --provider pollinations --cover-only
   ВАЖНО: токены/ключи хранятся только локально, в артефакты не пишутся.
   ============================================================ */
'use strict';
const fs = require('fs');
const path = require('path');

/* ---------- аргументы ---------- */
function parseArgs(argv) {
  const a = {
    _: [], out: null, style: 'watercolor', provider: 'horde',
    chapters: 3, seed: 20261222, seedGiven: false,
    coverOnly: false, listStyles: false, token: null, promptsFile: null, model: null,
  };
  for (let i = 0; i < argv.length; i++) {
    const t = argv[i];
    if (t === '--out') a.out = argv[++i];
    else if (t === '--style') a.style = argv[++i];
    else if (t === '--provider') a.provider = argv[++i];
    else if (t === '--chapters') a.chapters = Math.max(2, parseInt(argv[++i], 10) || 3);
    else if (t === '--seed') { a.seed = parseInt(argv[++i], 10) || a.seed; a.seedGiven = true; }
    else if (t === '--token') a.token = argv[++i];
    else if (t === '--prompts-file') a.promptsFile = argv[++i];
    else if (t === '--model') a.model = argv[++i];
    else if (t === '--cover-only') a.coverOnly = true;
    else if (t === '--list-styles') a.listStyles = true;
    else a._.push(t);
  }
  return a;
}

/* ---------- токены: флаг → env → локальные файлы ---------- */
function readToken(a, provider) {
  if (a.token) return String(a.token).trim();
  if (provider === 'hf') {
    if (process.env.HF_TOKEN) return process.env.HF_TOKEN.trim();
    for (const f of [path.join(__dirname, 'hf.token'), path.join(process.cwd(), 'hf.token')]) {
      try { const v = fs.readFileSync(f, 'utf8').trim(); if (v) return v; } catch (e) {}
    }
  } else if (provider === 'pollinations') {
    if (process.env.POLLINATIONS_TOKEN) return process.env.POLLINATIONS_TOKEN.trim();
    for (const f of [path.join(__dirname, 'pollinations.token'), path.join(process.cwd(), 'pollinations.token')]) {
      try { const v = fs.readFileSync(f, 'utf8').trim(); if (v) return v; } catch (e) {}
    }
  }
  return null;
}

/* ---------- стили и правила промпта ---------- */
const STYLES = {
  watercolor: 'soft watercolor book illustration, gentle washes, paper texture, muted palette, hand-painted feel',
  flat: 'flat vector illustration, clean geometric shapes, limited harmonious palette, modern editorial style',
  comic: 'comic book illustration, bold ink outlines, halftone shading, dynamic composition',
  engraving: 'vintage engraving book plate, fine hatching lines, antique paper, monochrome with subtle warm tint',
  gouache: 'gouache painting, matte opaque colors, folk book illustration, warm directional light',
};
const NO_TEXT = 'no text, no letters, no captions, no watermark, no signature';
const NO_FRAME = 'full-bleed composition: no border, no frame, no vignette, no paper edges';
const COMPOSE = 'composition: medium or long shot; if people are present show them full-body at a distance, faces and hands never focal, hands hidden or naturally occupied';
const SCENE_RULE = 'paint the scene itself as a full-frame picture: no books, no pages, no frames, no borders';
const K_NEGATIVE_EN = 'text, letters, captions, watermark, signature, border, frame, vignette, book, pages, collage, multiple scenes, close-up of hands, close-up of face';

/* ---------- курированные промпты ---------- */
function loadOverrides(file) {
  if (!file) return null;
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); }
  catch (e) { console.error('Не читается файл промптов: ' + file + ' (' + e.message + ')'); return null; }
}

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

/* ---------- извлечение сцены ---------- */
const STOP = new Set(('который которая которое которые своей своих свою через потом только после перед между около возле над под без или же бы ещё еще вот там тут здесь очень самый самая самое самые всего всей всем всех всю всё все вся кем чем кого кому ком него нее них ним ней им их его её ее мой моя мое мои твой твоя свое свои эта это эти этой этом тому том той тех тем теми кто что как когда где почему зачем откуда куда если пока лишь даже ведь вдруг опять снова теперь затем потому поэтому зато однако например кажется конечно наконец однажды какой какая какие какое время место дело сторона была были было быть есть будет будут стал стала стало стать день ночи ночь утра утро вечера вечер руки руку голова дверей двери окна окно дома дом улице улицы путь дороги глава часть страница номер').split(' ')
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
function coverPrompt(title, kws, style, over) {
  if (over && over.cover) return over.cover;
  return `${STYLES[style]}. ${SCENE_RULE}. Scene built from the story motifs: ${kws.slice(0, 5).join(', ')}. Atmospheric light, single focal image, no people or only tiny distant figures. ${NO_FRAME}. ${NO_TEXT}.`;
}
function chapterPrompt(title, scene, kws, style, over, i) {
  if (over && over.chapters && over.chapters[i]) return over.chapters[i];
  return `${STYLES[style]}. ${SCENE_RULE}. Scene: ${scene} Objects to show: ${kws.join(', ')}. No people close-up; if a person is unavoidable - tiny distant figure from behind. ${COMPOSE}. ${NO_FRAME}. ${NO_TEXT}.`;
}

/* ---------- провайдеры ---------- */
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* Stable Horde / AI Horde: анонимно, без ключа, без водяных знаков */
const HORDE_BASES = ['https://aihorde.net/api/v2', 'https://stablehorde.net/api/v2'];
const HORDE_KEY = '0000000000';
const HORDE_AGENT = 'illustext-prototype:1.0:github.com/sgubanov99-glitch';
async function fetchStableHorde(prompt, { width, height, seed }, model) {
  const body = {
    prompt,
    params: {
      width, height, n: 1, steps: 22, cfg_scale: 7, karras: true,
      sampler_name: 'k_euler_a', negative_prompt: K_NEGATIVE_EN,
      seed: seed ? String(seed) : undefined,
    },
    models: model ? [model] : ['AlbedoBase XL (SDXL)'],
    nsfw: false, trusted_workers: false, slow_workers: true,
  };
  let lastErr;
  for (const base of HORDE_BASES) {
    try {
      const run = await fetch(base + '/generate/async', {
        method: 'POST',
        headers: { apikey: HORDE_KEY, 'Client-Agent': HORDE_AGENT, 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(60000),
      });
      if (run.status === 429) throw new Error('Horde 429: анонимный rate-limit — подождите минуту и повторите');
      if (run.status === 403) throw new Error('Horde 403: модель закрыта для анонимов — попробуйте --model "SDXL 1.0"');
      if (!run.ok) throw new Error('Horde HTTP ' + run.status + ': ' + (await run.text().catch(() => '')).slice(0, 200));
      const j = await run.json();
      if (!j.id) throw new Error('Horde: не получен id задачи');
      console.log('    Horde: задача ' + String(j.id).slice(0, 8) + '… в очереди (анонимный приоритет, минуты — это норма)');
      const t0 = Date.now();
      for (;;) {
        if (Date.now() - t0 > 420000) throw new Error('Horde: 7 минут в очереди — таймаут');
        await sleep(6000);
        let st;
        try {
          st = await fetch(base + '/generate/status/' + j.id, { headers: { apikey: HORDE_KEY, 'Client-Agent': HORDE_AGENT }, signal: AbortSignal.timeout(30000) });
        } catch (e) { continue; }
        if (!st.ok) continue;
        const s = await st.json();
        if (s.done && s.generations && s.generations.length) {
          const g = s.generations[0];
          if (!g.img) throw new Error('Horde: генерация без base64-поля img');
          return { buf: Buffer.from(g.img, 'base64'), ext: 'png' };
        }
        if (s.faulted) throw new Error('Horde: задача faulted — повторите с другим сидом');
      }
    } catch (e) {
      lastErr = e;
      if (/429|403|faulted|таймаут/i.test(String(e.message))) throw e;
      continue;   // следующий базовый домен
    }
  }
  throw lastErr;
}

async function fetchPollinations(prompt, { width, height, seed, token, tries = 2 }) {
  let url = 'https://image.pollinations.ai/prompt/' + encodeURIComponent(prompt) +
    `?width=${width}&height=${height}&seed=${seed}&nologo=true&model=flux`;
  if (token) url += '&token=' + encodeURIComponent(token);
  let lastErr;
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(120000) });
      if (res.status === 402) throw new Error('HTTP 402: квота Pollinations исчерпана');
      if (res.status === 429) throw new Error('HTTP 429: слишком частые запросы');
      if (res.status === 401 || res.status === 403) throw new Error('HTTP ' + res.status + ': токен отклонён');
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const ct = res.headers.get('content-type') || '';
      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.length < 4096) throw new Error('пустой ответ: ' + buf.length + ' байт');
      return { buf, ext: ct.includes('png') ? 'png' : 'jpg' };
    } catch (e) {
      lastErr = e;
      if (/402|429|401|403|квота|token/i.test(String(e.message))) throw e;
      if (i < tries - 1) await sleep(5000);
    }
  }
  throw lastErr;
}

const HF_ROUTER = 'https://router.huggingface.co/v1/images/generations';
async function fetchHuggingFace(prompt, { width, height, seed }, token, model, tries = 2) {
  model = model || 'black-forest-labs/FLUX.1-schnell';
  const sizes = [`${width}x${height}`, '1024x1024'];
  let lastErr;
  for (let attempt = 0; attempt < tries; attempt++) {
    for (const size of sizes) {
      try {
        const res = await fetch(HF_ROUTER, {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({ model, prompt, size, seed }),
          signal: AbortSignal.timeout(180000),
        });
        if (res.status === 401) throw new Error('HF 401: токен отклонён');
        if (res.status === 402) throw new Error('HF 402: кредиты Inference Providers исчерпаны');
        if (res.status === 429) throw new Error('HF 429: rate limit');
        if (!res.ok) {
          const bodyTxt = (await res.text().catch(() => '')).slice(0, 300);
          if ((res.status === 400 || res.status === 422) && /size|dimension/i.test(bodyTxt) && size !== '1024x1024') {
            lastErr = new Error('HF: размер ' + size + ' не поддержан');
            continue;
          }
          throw new Error('HF HTTP ' + res.status + ' (' + model + '): ' + bodyTxt);
        }
        const j = await res.json();
        const item = j && j.data && j.data[0];
        if (!item) throw new Error('HF: пустой массив data[]');
        if (item.b64_json) return { buf: Buffer.from(item.b64_json, 'base64'), ext: 'png' };
        if (item.url) {
          const img = await fetch(item.url, { signal: AbortSignal.timeout(120000) });
          if (!img.ok) throw new Error('HF url HTTP ' + img.status);
          return { buf: Buffer.from(await img.arrayBuffer()), ext: 'png' };
        }
        throw new Error('HF: в data[] нет ни b64_json, ни url');
      } catch (e) {
        lastErr = e;
        if (/не поддержан/i.test(String(e.message))) continue;
        if (/401|402|429/i.test(String(e.message))) throw e;
        break;
      }
    }
    if (attempt < tries - 1) await sleep(5000);
  }
  throw lastErr;
}

async function fetchImage(prompt, opts, a) {
  if (a.provider === 'horde') return fetchStableHorde(prompt, opts, a.model);
  if (a.provider === 'hf') {
    if (!a.token) throw new Error('Hugging Face: нет токена (hf.token или HF_TOKEN)');
    return fetchHuggingFace(prompt, opts, a.token, a.model);
  }
  return fetchPollinations(prompt, { width: opts.width, height: opts.height, seed: opts.seed, token: a.token });
}

/* ---------- служебное ---------- */
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
function contactSheet(meta) {
  const items = [meta.cover, ...meta.chapters].filter((x) => x && x.file);
  return `<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><title>Иллюстекст · контактный лист · ${esc(meta.title)}</title>
<style>body{margin:0;font:14px/1.5 system-ui,sans-serif;background:#F4F5F7;color:#20242E;padding:24px}
h1{font-size:22px;margin:0 0 4px}p.meta{color:#6A7180;margin:0 0 20px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:18px}
figure{margin:0;background:#fff;border:1px solid rgba(32,36,46,.1);border-radius:12px;overflow:hidden}
figure img{width:100%;display:block}figcaption{padding:10px 12px;font-size:12.5px;color:#6A7180}
figcaption b{display:block;color:#20242E;font-size:13.5px;margin-bottom:4px}</style></head><body>
<h1>${esc(meta.title)}</h1><p class="meta">стиль: ${esc(meta.style)} · сид: ${meta.seed} · провайдер: ${esc(meta.provider)} · доступ: ${esc(meta.access)} · промпты: ${meta.promptsFile ? 'курированные (' + esc(meta.promptsFile) + ')' : 'авто'} · глав: ${meta.chapters.length} · ${esc(meta.generatedAt)}</p>
<div class="grid">${items.map((x) => `<figure><img src="${esc(x.file)}" alt="${esc(x.title || 'обложка')}"><figcaption><b>${esc(x.title || 'Обложка')}</b>${esc((x.prompt || '').slice(0, 220))}…</figcaption></figure>`).join('')}</div>
</body></html>`;
}

/* ---------- запуск ---------- */
async function main() {
  const a = parseArgs(process.argv.slice(2));
  if (a.listStyles) {
    console.log('Доступные стили (--style):');
    for (const k of Object.keys(STYLES)) console.log('  ' + k.padEnd(11) + STYLES[k].slice(0, 64) + '…');
    return;
  }
  const input = a._[0];
  if (!input) {
    console.error('Иллюстекст · прототип\nИспользование: node cli.js <текст.txt> [--provider horde|pollinations|hf] [--style watercolor|flat|comic|engraving|gouache] [--chapters N] [--seed N] [--out папка] [--cover-only] [--token <токен>] [--model <модель>] [--prompts-file override.json] [--list-styles]');
    process.exit(1);
  }
  if (!STYLES[a.style]) { console.error('Неизвестный стиль: ' + a.style + '. Смотрите --list-styles.'); process.exit(1); }

  a.token = readToken(a, a.provider);
  const over = loadOverrides(a.promptsFile);
  if (!a.seedGiven) a.seed = 100000 + Math.floor(Math.random() * 900000);
  const access = a.provider === 'horde' ? 'Stable Horde, анонимно'
    : a.provider === 'hf' ? (a.token ? 'токен Hugging Face' : 'НЕТ ТОКЕНА HF')
    : (a.token ? 'токен Pollinations' : 'БЕЗ ТОКЕНА (возможны 402)');

  const raw = fs.readFileSync(input, 'utf8');
  const lines = raw.split(/\r?\n/);
  const firstLine = (lines.find((l) => l.trim()) || '').trim();
  const title = (firstLine && firstLine.length <= 80 && !isHeading(firstLine)) ? firstLine : path.parse(input).name;
  const chapters = splitChapters(raw, a.chapters);
  const slug = path.parse(input).name.replace(/[^\wа-яё-]+/gi, '-').toLowerCase();
  const outDir = a.out || path.join('output', slug);
  fs.mkdirSync(outDir, { recursive: true });

  console.log(`Иллюстекст · ${title}`);
  console.log(`Глав: ${chapters.length} · стиль: ${a.style} · провайдер: ${a.provider} · доступ: ${access} · сид: ${a.seed}${a.seedGiven ? '' : ' (случайный)'}`);
  if (over) console.log(`Промпты: курированные из ${a.promptsFile}`);
  console.log(`Выход: ${outDir}/`);
  if (a.provider === 'horde') console.log('Очередь Horde может держать кадр 1–7 минут — не прерывайте прогон.');

  const meta = {
    title, input: path.basename(input), style: a.style, provider: a.provider, access,
    seed: a.seed, promptsFile: a.promptsFile || null, generatedAt: new Date().toISOString(),
    words: (raw.match(/\S+/g) || []).length, chapters: [], cover: null,
  };

  /* обложка: 3:4 */
  const allKws = keywords(raw, 8);
  const cPrompt = coverPrompt(title, allKws, a.style, over);
  let t0 = Date.now();
  try {
    const img = await fetchImage(cPrompt, { width: 896, height: 1152, seed: a.seed }, a);
    const file = 'cover.' + img.ext;
    fs.writeFileSync(path.join(outDir, file), img.buf);
    meta.cover = { title: 'Обложка', prompt: cPrompt, file, ms: Date.now() - t0 };
    console.log(`  ✓ обложка   ${file}  ${(img.buf.length / 1024).toFixed(0)} КБ  ${((Date.now() - t0) / 1000).toFixed(1)} с`);
  } catch (e) {
    meta.cover = { title: 'Обложка', prompt: cPrompt, file: null, error: String(e.message || e) };
    console.log(`  ✗ обложка   ошибка: ${e.message || e}`);
  }
  await sleep(2000);

  /* главы: 4:3 */
  if (!a.coverOnly) {
    for (let i = 0; i < chapters.length; i++) {
      const ch = chapters[i];
      const kws = keywords(ch.body, 6);
      const scene = firstSentence(ch.body);
      const prompt = chapterPrompt(ch.title, scene, kws, a.style, over, i);
      const num = String(i + 1).padStart(2, '0');
      const t1 = Date.now();
      try {
        const img = await fetchImage(prompt, { width: 1152, height: 896, seed: a.seed + i + 1 }, a);
        const file = `ch-${num}.${img.ext}`;
        fs.writeFileSync(path.join(outDir, file), img.buf);
        meta.chapters.push({ title: ch.title, words: (ch.body.match(/\S+/g) || []).length, keywords: kws, prompt, file, ms: Date.now() - t1 });
        console.log(`  ✓ глава ${num}  ${file}  ${(img.buf.length / 1024).toFixed(0)} КБ  ${((Date.now() - t1) / 1000).toFixed(1)} с  «${ch.title.slice(0, 40)}»`);
      } catch (e) {
        meta.chapters.push({ title: ch.title, keywords: kws, prompt, file: null, error: String(e.message || e) });
        console.log(`  ✗ глава ${num}  ошибка: ${e.message || e}`);
      }
      await sleep(2000);
    }
  }

  fs.writeFileSync(path.join(outDir, 'metadata.json'), JSON.stringify(meta, null, 2));
  fs.writeFileSync(path.join(outDir, 'prompts.md'),
    `# Промпты · ${title}\n\nстиль: ${a.style} · провайдер: ${a.provider} · сид: ${a.seed} · промпты: ${a.promptsFile ? 'курированные (' + a.promptsFile + ')' : 'авто-эвристика'}\n\n## Обложка\n\n\`\`\`\n${meta.cover.prompt}\n\`\`\`\n\n` +
    meta.chapters.map((c, i) => `## Глава ${String(i + 1).padStart(2, '0')} · ${c.title}\n\nключевые слова: ${(c.keywords || []).join(', ')}\n\n\`\`\`\n${c.prompt}\n\`\`\`\n`).join('\n'));
  fs.writeFileSync(path.join(outDir, 'contact-sheet.html'), contactSheet(meta));

  const ok = [meta.cover, ...meta.chapters].filter((x) => x && x.file).length;
  const total = 1 + (a.coverOnly ? 0 : chapters.length);
  console.log(`Готово: ${ok}/${total} изображений · контактный лист: ${path.join(outDir, 'contact-sheet.html')}`);
  if (ok === 0) process.exit(2);
}
main().catch((e) => { console.error('Фатальная ошибка: ' + (e && e.stack ? e.stack : e)); process.exit(1); });