// ============================================================
// Карточки серии WB/Ozon — сборка исходника в Figma
// Плагин создаёт: переменные палитры (2 режима SKU), текстовые
// стили, компоненты (Надзаголовок, Заголовок, Чип), карточки
// 01 и 06 с auto-layout (900×1200 + 750×1000) и шаблоны слоёв
// для пяти типов карточек.
// ============================================================

const SVG_SEK = "<svg viewBox=\"0 0 780 690\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\" aria-label=\"Секатор под углом 45 градусов\"> <defs> <linearGradient id=\"steel\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"> <stop offset=\"0\" stop-color=\"#F4F8FA\"/> <stop offset=\".42\" stop-color=\"#CBD5DA\"/> <stop offset=\"1\" stop-color=\"#7C888E\"/> </linearGradient> <linearGradient id=\"steelDark\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"> <stop offset=\"0\" stop-color=\"#B3BEC3\"/> <stop offset=\"1\" stop-color=\"#5C666B\"/> </linearGradient> <linearGradient id=\"gripTop\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"> <stop offset=\"0\" stop-color=\"#565E4C\"/> <stop offset=\".45\" stop-color=\"#343B2C\"/> <stop offset=\"1\" stop-color=\"#1A1E15\"/> </linearGradient> <linearGradient id=\"gripBot\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"> <stop offset=\"0\" stop-color=\"#454C3D\"/> <stop offset=\".5\" stop-color=\"#2A2F24\"/> <stop offset=\"1\" stop-color=\"#15180F\"/> </linearGradient> <linearGradient id=\"bolt\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"> <stop offset=\"0\" stop-color=\"#E7EDF0\"/> <stop offset=\".5\" stop-color=\"#9AA5AA\"/> <stop offset=\"1\" stop-color=\"#5A6469\"/> </linearGradient> </defs> <g transform=\"translate(390 345) rotate(-45) scale(1.28) translate(-326 -330)\"> <!-- нижняя ручка --> <path d=\"M300 348 C352 364 404 382 458 394 C508 404 552 410 580 408 L578 456 C552 458 508 452 458 442 C404 430 352 412 300 396 Z\" fill=\"url(#gripBot)\"/> <circle cx=\"578\" cy=\"432\" r=\"25\" fill=\"url(#gripBot)\"/> <!-- верхняя ручка --> <path d=\"M300 272 C352 258 404 246 458 238 C508 231 552 229 580 234 L582 282 C552 276 508 278 458 286 C404 295 352 307 300 320 Z\" fill=\"url(#gripTop)\"/> <circle cx=\"580\" cy=\"258\" r=\"25\" fill=\"url(#gripTop)\"/> <!-- тефлоновая накладка (акцент) --> <path d=\"M430 244 C470 238 512 234 552 234 L553 250 C512 250 470 254 431 260 Z\" fill=\"#D9A05B\" opacity=\".95\"/> <!-- пружина (акцент) --> <path d=\"M432 288 C454 302 454 342 432 356\" stroke=\"#D9A05B\" stroke-width=\"5\" stroke-linecap=\"round\" opacity=\".95\"/> <path d=\"M424 292 C444 306 444 338 424 352\" stroke=\"#D9A05B\" stroke-width=\"3.4\" stroke-linecap=\"round\" opacity=\".6\"/> <!-- контрлезвие --> <path d=\"M50 312 C58 340 76 356 100 360 L300 354 L298 320 L100 326 C78 324 60 320 50 312 Z\" fill=\"url(#steelDark)\"/> <!-- режущее лезвие --> <path d=\"M46 296 C120 272 212 262 300 258 L300 300 C212 296 122 300 48 306 Z\" fill=\"url(#steel)\"/> <!-- блик по кромке --> <path d=\"M62 292 C132 274 216 266 296 262\" stroke=\"#FFFFFF\" stroke-width=\"3\" opacity=\".5\" stroke-linecap=\"round\"/> <!-- храповик --> <circle cx=\"302\" cy=\"306\" r=\"46\" stroke=\"url(#steelDark)\" stroke-width=\"11\" stroke-dasharray=\"7 9\" opacity=\".95\"/> <!-- пивот --> <circle cx=\"302\" cy=\"306\" r=\"26\" fill=\"url(#bolt)\"/> <circle cx=\"302\" cy=\"306\" r=\"26\" stroke=\"#3B4348\" stroke-width=\"2\" opacity=\".55\"/> <circle cx=\"302\" cy=\"306\" r=\"9\" fill=\"#4C555A\"/> <circle cx=\"302\" cy=\"306\" r=\"3.4\" fill=\"#EAF0F3\"/> </g> </svg>";
const SVG_FIT = "<svg viewBox=\"0 0 780 700\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\" aria-label=\"Фитолампа над рассадой\"> <defs> <linearGradient id=\"lampBody\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"> <stop offset=\"0\" stop-color=\"#F0F1F5\"/> <stop offset=\".5\" stop-color=\"#C3C6D0\"/> <stop offset=\"1\" stop-color=\"#7E828F\"/> </linearGradient> <linearGradient id=\"lampInner\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"> <stop offset=\"0\" stop-color=\"#5A4B86\"/> <stop offset=\"1\" stop-color=\"#2A1C4E\"/> </linearGradient> <linearGradient id=\"beam\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"> <stop offset=\"0\" stop-color=\"#C46BFF\" stop-opacity=\".62\"/> <stop offset=\".55\" stop-color=\"#A347E8\" stop-opacity=\".22\"/> <stop offset=\"1\" stop-color=\"#8B3AD6\" stop-opacity=\"0\"/> </linearGradient> <linearGradient id=\"leafA\" x1=\"0\" y1=\"1\" x2=\"0\" y2=\"0\"> <stop offset=\"0\" stop-color=\"#2F7A3E\"/> <stop offset=\"1\" stop-color=\"#77C86F\"/> </linearGradient> <linearGradient id=\"leafB\" x1=\"0\" y1=\"1\" x2=\"0\" y2=\"0\"> <stop offset=\"0\" stop-color=\"#276634\"/> <stop offset=\"1\" stop-color=\"#5FB05C\"/> </linearGradient> <linearGradient id=\"pot\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"> <stop offset=\"0\" stop-color=\"#8A6A52\"/> <stop offset=\"1\" stop-color=\"#4E3826\"/> </linearGradient> <radialGradient id=\"pool\" cx=\".5\" cy=\".5\" r=\".5\"> <stop offset=\"0\" stop-color=\"#C46BFF\" stop-opacity=\".55\"/> <stop offset=\"1\" stop-color=\"#C46BFF\" stop-opacity=\"0\"/> </radialGradient> </defs> <!-- шнур --> <path d=\"M390 34 L390 12\" stroke=\"#7E828F\" stroke-width=\"7\" stroke-linecap=\"round\"/> <rect x=\"374\" y=\"8\" width=\"32\" height=\"18\" rx=\"7\" fill=\"#7E828F\"/> <!-- плафон --> <path d=\"M228 118 C228 84 290 62 390 62 C490 62 552 84 552 118 L534 156 L246 156 Z\" fill=\"url(#lampBody)\"/> <path d=\"M228 118 C228 84 290 62 390 62 C490 62 552 84 552 118\" stroke=\"#FFFFFF\" stroke-width=\"3\" opacity=\".45\"/> <rect x=\"238\" y=\"152\" width=\"304\" height=\"26\" rx=\"13\" fill=\"url(#lampInner)\"/> <!-- диодная линейка --> <g> <circle cx=\"278\" cy=\"165\" r=\"7\" fill=\"#5B7CFF\"/> <circle cx=\"334\" cy=\"165\" r=\"7\" fill=\"#FF4D6D\"/> <circle cx=\"390\" cy=\"165\" r=\"7\" fill=\"#C46BFF\"/> <circle cx=\"446\" cy=\"165\" r=\"7\" fill=\"#FF4D6D\"/> <circle cx=\"502\" cy=\"165\" r=\"7\" fill=\"#5B7CFF\"/> </g> <!-- световой поток --> <path d=\"M252 178 L150 560 L630 560 L528 178 Z\" fill=\"url(#beam)\"/> <ellipse cx=\"390\" cy=\"562\" rx=\"252\" ry=\"40\" fill=\"url(#pool)\"/> <!-- рассада --> <g> <path d=\"M330 556 L342 640 C344 654 352 660 366 660 L414 660 C428 660 436 654 438 640 L450 556 Z\" fill=\"url(#pot)\"/> <rect x=\"320\" y=\"536\" width=\"140\" height=\"26\" rx=\"9\" fill=\"#9C7A5E\"/> <path d=\"M390 540 L390 452\" stroke=\"#4E9B4E\" stroke-width=\"9\" stroke-linecap=\"round\"/> <path d=\"M390 486 C352 486 322 462 318 424 C360 420 388 444 390 486 Z\" fill=\"url(#leafB)\"/> <path d=\"M390 486 C428 486 458 462 462 424 C420 420 392 444 390 486 Z\" fill=\"url(#leafA)\"/> <path d=\"M390 452 C364 444 348 420 350 392 C378 398 392 422 390 452 Z\" fill=\"url(#leafA)\"/> <path d=\"M390 452 C416 444 432 420 430 392 C402 398 388 422 390 452 Z\" fill=\"url(#leafB)\"/> <path d=\"M390 424 C378 404 380 380 392 364 C404 380 404 404 390 424 Z\" fill=\"#8FD97F\"/> </g> <!-- блик света на листьях --> <path d=\"M390 486 C352 486 322 462 318 424\" stroke=\"#D79BFF\" stroke-width=\"3\" opacity=\".5\"/> <path d=\"M390 486 C428 486 458 462 462 424\" stroke=\"#D79BFF\" stroke-width=\"3\" opacity=\".5\"/> </svg>";

const PALETTE = {
  'bg/1':        ['#757A5E', '#241640'],
  'bg/2':        ['#464B38', '#100A1E'],
  'ink':         ['#FFFFFF', '#FFFFFF'],
  'ink/soft':    ['#FFFFFF', '#FFFFFF'],       // + opacity 0.70
  'kicker':      ['#FFFFFF', '#B45CFF'],       // у секатора opacity 0.75
  'accent':      ['#D9A05B', '#B45CFF'],
  'accent/soft': ['#EDE7D3', '#D6B4FF'],
  'accent/2':    ['#D9A05B', '#5B7CFF'],
  'accent/3':    ['#D9A05B', '#FF4D6D'],
  'surface':     ['#FFFFFF', '#B45CFF'],       // + opacity 0.10 / 0.08
  'border':      ['#FFFFFF', '#B45CFF'],       // + opacity 0.20 / 0.35
  'cream':       ['#EDE7D3', '#F3E9FF'],
};

const HEX_OPACITY = {
  'bg/1': [1, 1], 'bg/2': [1, 1], 'ink': [1, 1],
  'ink/soft': [0.70, 0.70], 'kicker': [0.75, 1],
  'accent': [1, 1], 'accent/soft': [1, 1], 'accent/2': [1, 1], 'accent/3': [1, 1],
  'surface': [0.10, 0.08], 'border': [0.20, 0.35], 'cream': [1, 1],
};

function rgb(hex) {
  const h = hex.replace('#', '');
  return {
    r: parseInt(h.slice(0, 2), 16) / 255,
    g: parseInt(h.slice(2, 4), 16) / 255,
    b: parseInt(h.slice(4, 6), 16) / 255,
  };
}

let FONT = {
  xbold: { family: 'Manrope', style: 'ExtraBold' },
  bold: { family: 'Manrope', style: 'Bold' },
  semi: { family: 'Manrope', style: 'SemiBold' },
  medium: { family: 'Manrope', style: 'Medium' },
  hand: { family: 'Caveat', style: 'SemiBold' },
};

async function loadFonts() {
  const list = Object.values(FONT);
  for (const f of list) {
    try { await figma.loadFontAsync(f); } catch (e) { /* fallback ниже */ }
  }
  try { await figma.loadFontAsync(FONT.xbold); } catch (e) {
    FONT = {
      xbold: { family: 'Inter', style: 'ExtraBold' },
      bold: { family: 'Inter', style: 'Bold' },
      semi: { family: 'Inter', style: 'SemiBold' },
      medium: { family: 'Inter', style: 'Medium' },
      hand: { family: 'Inter', style: 'Medium' },
    };
    for (const f of Object.values(FONT)) await figma.loadFontAsync(f);
  }
}

// ---------- переменные палитры ----------
function makePalette() {
  const col = figma.variables.createVariableCollection('Палитра SKU');
  const sekId = col.modes[0].modeId;
  col.renameMode(sekId, 'Секатор');
  const fitId = col.addMode('Фитолампа');

  const vars = {};
  for (const [name, hexes] of Object.entries(PALETTE)) {
    const v = figma.variables.createVariable(name, col, 'COLOR');
    const op = HEX_OPACITY[name];
    v.setValueForMode(sekId, { ...rgb(hexes[0]), a: op[0] });
    v.setValueForMode(fitId, { ...rgb(hexes[1]), a: op[1] });
    vars[name] = v;
  }
  return { col, sekId, fitId, vars };
}

function paint(palette, name, modeId) {
  const v = palette.vars[name];
  const val = v.valuesByMode[modeId];
  const base = { type: 'SOLID', color: { r: val.r, g: val.g, b: val.b }, opacity: val.a };
  try { return figma.variables.setBoundVariableForPaint(base, 'color', v); }
  catch (e) { return base; }
}

// ---------- текстовые стили ----------
function makeStyles() {
  const defs = [
    ['H1 / 78 ExtraBold', FONT.xbold, 78, 98, -3],
    ['H2 / 62 ExtraBold', FONT.xbold, 62, 104, -2.5],
    ['H3 / 32 ExtraBold', FONT.xbold, 32, 108, -2],
    ['Body / 25 Medium', FONT.medium, 25, 128, 0],
    ['Chip / 29 SemiBold', FONT.semi, 29, 100, -1.5],
    ['Kicker / 22 Bold', FONT.bold, 22, 120, 16],
    ['Hand / 38 SemiBold', FONT.hand, 38, 100, 0],
  ];
  const styles = {};
  for (const [name, font, size, lh, ls] of defs) {
    try {
      const s = figma.createTextStyle();
      s.name = 'Карточки / ' + name;
      s.fontName = font;
      s.fontSize = size;
      s.lineHeight = { unit: 'PERCENT', value: lh };
      s.letterSpacing = { unit: 'PERCENT', value: ls };
      styles[name.split(' /')[0]] = s;
    } catch (e) { styles[name.split(' /')[0]] = null; }
  }
  return styles;
}

function text(content, font, size, lh, ls, opts = {}) {
  const t = figma.createText();
  t.fontName = font;
  t.fontSize = size;
  t.lineHeight = { unit: 'PERCENT', value: lh };
  t.letterSpacing = { unit: 'PERCENT', value: ls };
  t.characters = content;
  t.name = opts.name || content.slice(0, 24);
  if (opts.width) {
    t.textAutoResize = 'HEIGHT';
    t.resize(opts.width, 10);
  } else {
    t.textAutoResize = 'WIDTH_AND_HEIGHT';
  }
  if (opts.fill) t.fills = [opts.fill];
  return t;
}

// ---------- иконки чипов ----------
const ICONS = {
  drop: '<svg viewBox="0 0 26 26" fill="none" stroke="#FFFFFF" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M13 3.5c4.2 5.2 6.2 8.2 6.2 11a6.2 6.2 0 1 1-12.4 0c0-2.8 2-5.8 6.2-11Z"/></svg>',
  ratchet: '<svg viewBox="0 0 26 26" fill="none" stroke="#FFFFFF" stroke-width="1.9" stroke-linecap="round"><circle cx="13" cy="13" r="7.2" stroke-dasharray="2.6 2.9"/><circle cx="13" cy="13" r="2.6"/></svg>',
  weight: '<svg viewBox="0 0 26 26" fill="none" stroke="#FFFFFF" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M8.4 10.5c0-2.6 2-4.6 4.6-4.6s4.6 2 4.6 4.6"/><path d="M6.6 10.5h12.8l1.4 9.4H5.2Z"/></svg>',
  bolt: '<svg viewBox="0 0 26 26" fill="none" stroke="#FFFFFF" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14.6 3 6.8 14.4h5.2L11.4 23l7.8-11.4H14Z"/></svg>',
  clock: '<svg viewBox="0 0 26 26" fill="none" stroke="#FFFFFF" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="13" cy="13" r="8.6"/><path d="M13 8.4V13l3.2 2.2"/></svg>',
};

// ---------- компоненты ----------
function makeComponents(page, palette) {
  figma.currentPage = page;

  // Чип: авто-лэйаут, иконка-слот + текст
  const chips = {};
  for (const mode of ['sek', 'fit']) {
    const c = figma.createComponent();
    c.name = 'SKU=' + (mode === 'sek' ? 'Секатор' : 'Фитолампа');
    c.layoutMode = 'HORIZONTAL';
    c.primaryAxisSizingMode = 'FIXED';
    c.counterAxisSizingMode = 'FIXED';
    c.resize(248, 62);
    c.primaryAxisAlignItems = 'CENTER';
    c.counterAxisAlignItems = 'CENTER';
    c.itemSpacing = 8;
    c.paddingLeft = c.paddingRight = 8;
    c.paddingTop = c.paddingBottom = 14;
    c.cornerRadius = 31;
    c.fills = [paint(palette, 'surface', mode === 'sek' ? palette.sekId : palette.fitId)];
    c.strokes = [paint(palette, 'border', mode === 'sek' ? palette.sekId : palette.fitId)];
    c.strokeWeight = 1;

    const slot = figma.createFrame();
    slot.name = 'Иконка';
    slot.resize(24, 24);
    slot.fills = [];
    slot.clipsContent = false;
    c.appendChild(slot);

    const label = text('Чип', FONT.semi, 29, 100, -1.5, {
      name: 'Текст',
      fill: paint(palette, 'cream', mode === 'sek' ? palette.sekId : palette.fitId),
    });
    c.appendChild(label);

    const prop = c.addComponentProperty('Текст', 'TEXT', 'Чип');
    label.componentPropertyReferences = { characters: prop };
    c.setPluginData('labelProp', prop);
    chips[mode] = c;
  }

  const chipSet = figma.combineAsVariants([chips.sek, chips.fit], page);
  chipSet.name = 'Чип';

  // Надзаголовок
  const kicker = figma.createComponent();
  kicker.name = 'Надзаголовок';
  kicker.layoutMode = 'HORIZONTAL';
  kicker.primaryAxisSizingMode = 'AUTO';
  kicker.counterAxisSizingMode = 'AUTO';
  kicker.itemSpacing = 12;
  kicker.counterAxisAlignItems = 'CENTER';
  kicker.fills = [];
  const dash = figma.createRectangle();
  dash.name = 'Линия';
  dash.resize(34, 2);
  dash.fills = [paint(palette, 'kicker', palette.sekId)];
  kicker.appendChild(dash);
  const kText = text('НАДЗАГОЛОВОК', FONT.bold, 22, 120, 16, {
    name: 'Текст',
    fill: paint(palette, 'kicker', palette.sekId),
  });
  kicker.appendChild(kText);
  const kProp = kicker.addComponentProperty('Текст', 'TEXT', 'НАДЗАГОЛОВОК');
  kText.componentPropertyReferences = { characters: kProp };
  kicker.setPluginData('labelProp', kProp);

  // Заголовок
  const title = figma.createComponent();
  title.name = 'Заголовок';
  title.layoutMode = 'VERTICAL';
  title.primaryAxisSizingMode = 'AUTO';
  title.counterAxisSizingMode = 'FIXED';
  title.resize(780, 100);
  title.fills = [];
  const tText = text('Заголовок карточки', FONT.xbold, 78, 98, -3, {
    name: 'Текст',
    width: 780,
    fill: paint(palette, 'ink', palette.sekId),
  });
  title.appendChild(tText);
  const tProp = title.addComponentProperty('Текст', 'TEXT', 'Заголовок карточки');
  tText.componentPropertyReferences = { characters: tProp };
  title.setPluginData('labelProp', tProp);

  return { chips, chipSet, kicker, title };
}

function chipInstance(comp, label, iconKey, palette, modeId) {
  const inst = comp.createInstance();
  const prop = comp.getPluginData('labelProp');
  if (prop) inst.setProperties({ [prop]: label });
  inst.layoutGrow = 1;
  inst.primaryAxisSizingMode = 'FIXED';
  if (iconKey && ICONS[iconKey]) {
    const slot = inst.findOne((n) => n.name === 'Иконка');
    if (slot) {
      try {
        const svg = figma.createNodeFromSvg(ICONS[iconKey]);
        svg.name = 'icon';
        svg.resize(24, 24);
        slot.appendChild(svg);
      } catch (e) {}
    }
  }
  return inst;
}

// ---------- карточка «Главная» ----------
function buildMain(page, palette, comps, sku) {
  figma.currentPage = page;
  const isSek = sku === 'sek';
  const modeId = isSek ? palette.sekId : palette.fitId;

  const card = figma.createFrame();
  card.name = isSek ? 'wb-01-main-sekator' : 'wb-06-main-fit';
  card.resize(900, 1200);
  card.layoutMode = 'VERTICAL';
  card.primaryAxisSizingMode = 'FIXED';
  card.counterAxisSizingMode = 'FIXED';
  card.primaryAxisAlignItems = 'MIN';
  card.paddingTop = card.paddingBottom = card.paddingLeft = card.paddingRight = 60;
  card.itemSpacing = 0;
  card.clipsContent = true;
  card.fills = [{
    type: 'GRADIENT_LINEAR',
    gradientTransform: [[0, 1, 0], [-1, 0, 1]],
    gradientStops: [
      { position: 0, color: { ...rgb(isSek ? '#757A5E' : '#241640'), a: 1 } },
      { position: 1, color: { ...rgb(isSek ? '#464B38' : '#100A1E'), a: 1 } },
    ],
  }];
  try { card.setExplicitVariableModeForCollection(palette.col, modeId); } catch (e) {}
  card.exportSettings = [
    { format: 'PNG', constraint: { type: 'SCALE', value: 1 }, suffix: '' },
    { format: 'JPG', constraint: { type: 'SCALE', value: 1 }, suffix: '', imageQuality: 90 },
  ];

  // Header
  const head = figma.createFrame();
  head.name = 'Header';
  head.layoutMode = 'VERTICAL';
  head.primaryAxisSizingMode = 'AUTO';
  head.counterAxisSizingMode = 'FIXED';
  head.resize(780, 100);
  head.fills = [];
  head.itemSpacing = 18;
  card.appendChild(head);

  const kick = comps.kicker.createInstance();
  kick.name = 'Kicker';
  const kp = comps.kicker.getPluginData('labelProp');
  if (kp) kick.setProperties({ [kp]: isSek ? 'СЕКАТОР ПРИВИВОЧНЫЙ' : 'ФИТОЛАМПА 15 ВТ' });
  head.appendChild(kick);

  const title = comps.title.createInstance();
  title.name = 'Title';
  const tp = comps.title.getPluginData('labelProp');
  if (tp) {
    title.setProperties({
      [tp]: isSek ? 'Режет ветки\nдо 25 мм' : 'Полный спектр\nдля крепкой рассады',
    });
  }
  const titleText = title.findOne((n) => n.type === 'TEXT');
  if (titleText) titleText.fontSize = isSek ? 78 : 68;
  head.appendChild(title);

  // Hero
  const hero = figma.createFrame();
  hero.name = 'Hero';
  hero.layoutMode = 'VERTICAL';
  hero.primaryAxisSizingMode = 'FIXED';
  hero.counterAxisSizingMode = 'FIXED';
  hero.layoutGrow = 1;
  hero.resize(780, 600);
  hero.fills = [];
  hero.primaryAxisAlignItems = 'CENTER';
  hero.counterAxisAlignItems = 'CENTER';
  card.appendChild(hero);

  const art = figma.createNodeFromSvg(isSek ? SVG_SEK : SVG_FIT);
  art.name = 'Illustration';
  hero.appendChild(art);

  // Chips
  const chips = figma.createFrame();
  chips.name = 'Chips';
  chips.layoutMode = 'HORIZONTAL';
  chips.primaryAxisSizingMode = 'FIXED';
  chips.counterAxisSizingMode = 'AUTO';
  chips.resize(780, 62);
  chips.itemSpacing = 14;
  chips.fills = [];
  card.appendChild(chips);

  const items = isSek
    ? [['Тефлон', 'drop'], ['Храповик', 'ratchet'], ['180 г', 'weight']]
    : [['15 Вт', 'bolt'], ['IP44', 'drop'], ['Таймер 12/12', 'clock']];

  const comp = isSek ? comps.chips.sek : comps.chips.fit;
  for (const [label, icon] of items) {
    const chip = chipInstance(comp, label, icon, palette, modeId);
    chip.name = 'Chip / ' + label;
    chips.appendChild(chip);
  }

  // Ozon-кадр 750×1000
  try {
    const oz = card.clone();
    oz.name = (isSek ? 'oz-01-main-sekator' : 'oz-06-main-fit');
    oz.rescale(750 / 900);
    oz.x = card.x + 960;
    oz.exportSettings = [
      { format: 'PNG', constraint: { type: 'SCALE', value: 1 }, suffix: '' },
      { format: 'JPG', constraint: { type: 'SCALE', value: 1 }, suffix: '', imageQuality: 90 },
    ];
  } catch (e) {}

  return card;
}

// ---------- шаблоны слоёв по типам ----------
function placeholder(name, w, h, fillHex, opacity) {
  const r = figma.createFrame();
  r.name = name;
  r.resize(w, h);
  r.fills = [{ type: 'SOLID', color: rgb(fillHex), opacity }];
  r.cornerRadius = 24;
  return r;
}

function buildTypeTemplate(page, name, structure, fillHex) {
  figma.currentPage = page;
  const frame = figma.createFrame();
  frame.name = name;
  frame.resize(900, 1200);
  frame.layoutMode = 'VERTICAL';
  frame.primaryAxisSizingMode = 'FIXED';
  frame.counterAxisSizingMode = 'FIXED';
  frame.paddingTop = frame.paddingBottom = frame.paddingLeft = frame.paddingRight = 60;
  frame.itemSpacing = 24;
  frame.fills = [{ type: 'SOLID', color: rgb(fillHex), opacity: 0.35 }];
  frame.clipsContent = true;

  for (const block of structure) {
    const el = placeholder(block.name, block.w, block.h, '#FFFFFF', 0.10);
    if (block.grow) el.layoutGrow = 1;
    if (block.row) {
      el.layoutMode = 'HORIZONTAL';
      el.itemSpacing = 16;
      el.paddingLeft = el.paddingRight = el.paddingTop = el.paddingBottom = 0;
      el.fills = [];
      for (const cell of block.row) {
        const c = placeholder(cell, (780 - 16 * (block.row.length - 1)) / block.row.length, block.h, '#FFFFFF', 0.10);
        c.layoutGrow = 1;
        el.appendChild(c);
      }
    }
    frame.appendChild(el);
  }
  return frame;
}

// ---------- запуск ----------
async function main() {
  await loadFonts();

  const mainPage = figma.currentPage;
  mainPage.name = '01 · Главная';

  const palette = makePalette();
  makeStyles();

  const compPage = figma.createPage();
  compPage.name = '03 · Компоненты';
  const comps = makeComponents(compPage, palette);

  const cardSek = buildMain(mainPage, palette, comps, 'sek');
  cardSek.x = 0; cardSek.y = 0;
  const cardFit = buildMain(mainPage, palette, comps, 'fit');
  cardFit.x = 0; cardFit.y = 1320;

  // Панель образцов палитры
  figma.currentPage = compPage;
  let y = 0;
  for (const mode of ['sek', 'fit']) {
    const row = figma.createFrame();
    row.name = 'Палитра / ' + (mode === 'sek' ? 'Секатор' : 'Фитолампа');
    row.layoutMode = 'HORIZONTAL';
    row.primaryAxisSizingMode = 'AUTO';
    row.counterAxisSizingMode = 'AUTO';
    row.itemSpacing = 16;
    row.fills = [];
    row.y = 600 + y;
    for (const key of ['bg/1', 'bg/2', 'accent', 'accent/soft', 'cream', 'ink']) {
      const sw = figma.createRectangle();
      sw.name = key;
      sw.resize(120, 120);
      sw.cornerRadius = 16;
      sw.fills = [paint(palette, key, mode === 'sek' ? palette.sekId : palette.fitId)];
      sw.strokes = [{ type: 'SOLID', color: { r: 1, g: 1, b: 1 }, opacity: 0.15 }];
      row.appendChild(sw);
    }
    compPage.appendChild(row);
    y += 150;
  }

  const typePage = figma.createPage();
  typePage.name = '02 · Типы карточек';

  buildTypeTemplate(typePage, 'Тип · Главная', [
    { name: 'Header', w: 780, h: 190 },
    { name: 'Hero', w: 780, h: 700, grow: true },
    { name: 'Chips', w: 780, h: 62 },
  ], '#757A5E').x = 0;

  buildTypeTemplate(typePage, 'Тип · Выгоды', [
    { name: 'Header', w: 780, h: 190 },
    { name: 'Grid 2×2', w: 780, h: 720, grow: true, row: ['Benefit 1', 'Benefit 2'] },
    { name: 'HandNote', w: 780, h: 44 },
  ], '#757A5E').x = 960;

  buildTypeTemplate(typePage, 'Тип · Параметры', [
    { name: 'Header', w: 780, h: 190 },
    { name: 'Stage', w: 780, h: 640, grow: true },
    { name: 'Specs', w: 780, h: 130, row: ['Spec 1', 'Spec 2', 'Spec 3'] },
  ], '#757A5E').x = 1920;

  buildTypeTemplate(typePage, 'Тип · Сценарии', [
    { name: 'Header', w: 780, h: 190 },
    { name: 'Scenes', w: 780, h: 760, grow: true, row: ['Scene 1', 'Scene 2'] },
  ], '#757A5E').x = 0;

  buildTypeTemplate(typePage, 'Тип · Комплект', [
    { name: 'Header', w: 780, h: 190 },
    { name: 'Kit', w: 780, h: 720, grow: true, row: ['KitItem 1', 'KitItem 2', 'KitItem 3'] },
    { name: 'HandNote', w: 780, h: 44 },
  ], '#757A5E').x = 960;

  figma.currentPage = mainPage;
  figma.viewport.scrollAndZoomIntoView([cardSek, cardFit]);
}

main()
  .then(() => figma.closePlugin('Готово: карточки 01 и 06, компоненты, переменные и шаблоны типов собраны'))
  .catch((e) => figma.closePlugin('Ошибка сборки: ' + (e && e.message ? e.message : e)));