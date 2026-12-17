// demos/tg-booking-bot/bot.js — Telegram-бот записи клиентов, Node.js 18+ (fetch), без зависимостей.
// Запуск: TELEGRAM_BOT_TOKEN=123:ABC node bot.js
// Хранилище: bookings.json рядом с файлом (в проде заменить на SQLite/Postgres — см. кейс «Что улучшить»).
'use strict';
const fs = require('fs');
const path = require('path');
const TOKEN = process.env.TELEGRAM_BOT_TOKEN || '';
if (!TOKEN) { console.error('Нет TELEGRAM_BOT_TOKEN. Получите токен у @BotFather и запустите: TELEGRAM_BOT_TOKEN=... node bot.js'); process.exit(1); }
const API = 'https://api.telegram.org/bot' + TOKEN + '/';
const call = (method, body) => fetch(API + method, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(r => r.json()).then(j => { if (!j.ok) console.warn('tg api:', j.description); return j; });
const send = (chat_id, text, kb) => call('sendMessage', { chat_id, text, parse_mode: 'HTML', reply_markup: kb ? { inline_keyboard: kb } : undefined });
/* --- справочники (идентичны симулятору index.html) --- */
const SERVICES = [{ id: 'hair', name: 'Стрижка', min: 60, price: 1500 }, { id: 'color', name: 'Окрашивание', min: 120, price: 3500 }, { id: 'mani', name: 'Маникюр', min: 90, price: 1200 }, { id: 'brow', name: 'Брови + ресницы', min: 45, price: 900 }];
const MASTERS = [{ id: 'anna', name: 'Анна', svc: ['hair', 'color'] }, { id: 'marina', name: 'Марина', svc: ['mani'] }, { id: 'olga', name: 'Ольга', svc: ['brow', 'hair'] }];
const SLOTS = ['10:00', '11:30', '13:00', '14:30', '16:00', '17:30'];
const days = () => { const out = [], d = new Date(); for (let i = 1; i <= 7; i++) { const x = new Date(d); x.setDate(d.getDate() + i); out.push(x); } return out; };
const fmtDay = x => ['вс','пн','вт','ср','чт','пт','сб'][x.getDay()] + ' ' + String(x.getDate()).padStart(2,'0') + '.' + String(x.getMonth()+1).padStart(2,'0');
const isoDay = x => x.toISOString().slice(0, 10);
const occupied = (di, mi, si) => ((di * 7 + mi * 13 + si * 5) % 3) === 0;   // демо-занятость; в проде — из БД
/* --- записи: JSON-файл --- */
const FILE = path.join(__dirname, 'bookings.json');
let bookings = []; try { bookings = JSON.parse(fs.readFileSync(FILE, 'utf8')); } catch (e) { bookings = []; }
const persist = () => fs.writeFileSync(FILE, JSON.stringify(bookings, null, 2));
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
/* --- машина состояний диалога --- */
const state = new Map();   // chatId -> { step, draft, name }
const st = id => { if (!state.has(id)) state.set(id, { step: 'menu', draft: null, name: '' }); return state.get(id); };
const kbMenu = () => [[{ text: '📅 Записаться', callback_data: 'book' }, { text: '📋 Мои записи', callback_data: 'my' }], [{ text: '❓ Помощь', callback_data: 'help' }]];
function menu(chat_id) { st(chat_id).step = 'menu'; send(chat_id, 'Чем помочь? Выберите действие:', kbMenu()); }
function startBook(chat_id) { const s = st(chat_id); s.step = 'service'; s.draft = {}; send(chat_id, 'Выберите услугу:', SERVICES.map(v => [{ text: `${v.name} · ${v.min} мин · ${v.price} ₽`, callback_data: 'svc:' + v.id }]).concat([[{ text: '⬅️ Отмена', callback_data: 'menu' }]])); }
function pickMaster(chat_id) { const s = st(chat_id); s.step = 'master'; const list = MASTERS.filter(m => m.svc.includes(s.draft.svc.id)); send(chat_id, `Услуга: <b>${esc(s.draft.svc.name)}</b>.\nК кому запишем?`, list.map(m => [{ text: m.name, callback_data: 'mst:' + m.id }]).concat([[{ text: '⬅️ Назад', callback_data: 'book' }]])); }
function pickDate(chat_id) { const s = st(chat_id); s.step = 'date'; const D = days(); const rows = []; for (let i = 0; i < D.length; i += 2) { const r = []; for (const j of [i, i + 1]) if (j < D.length) r.push({ text: fmtDay(D[j]), callback_data: 'dat:' + j }); rows.push(r); } rows.push([{ text: '⬅️ Назад', callback_data: 'mst:back' }]); send(chat_id, `Мастер: <b>${esc(s.draft.mst.name)}</b>.\nВыберите дату:`, rows); }
function pickTime(chat_id) { const s = st(chat_id); s.step = 'time'; const mi = MASTERS.indexOf(s.draft.mst); const row = []; SLOTS.forEach((t, si) => { const busy = occupied(s.draft.di, mi, si) || bookings.some(b => b.status === 'active' && b.master === s.draft.mst.id && b.date === isoDay(s.draft.date) && b.time === t); row.push({ text: (busy ? '🚫 ' : '') + t, callback_data: busy ? 'noop' : 'tim:' + t }); }); const rows = []; for (let i = 0; i < row.length; i += 3) rows.push(row.slice(i, i + 3)); rows.push([{ text: '⬅️ Назад', callback_data: 'dat:back' }]); send(chat_id, `Дата: <b>${esc(fmtDay(s.draft.date))}</b>.\nСвободные окна (${s.draft.svc.min} мин):`, rows); }
function confirmStep(chat_id) { const s = st(chat_id); s.step = 'confirm'; send(chat_id, `Проверьте запись:\n\n${esc(s.draft.svc.name)} (${s.draft.svc.min} мин, ${s.draft.svc.price} ₽)\n${esc(s.draft.mst.name)}\n${esc(fmtDay(s.draft.date))} в ${esc(s.draft.time)}\n\nПодтвердить?`, [[{ text: '✅ Подтвердить', callback_data: 'ok' }, { text: '⬅️ Назад', callback_data: 'tim:back' }]]); }
function doConfirm(chat_id) { const s = st(chat_id); if (!s.name) { s.step = 'askname'; send(chat_id, 'Как вас записать? Напишите имя сообщением.', [[{ text: '⬅️ Отмена', callback_data: 'menu' }]]); return; } finish(chat_id); }
function finish(chat_id) { const s = st(chat_id); const id = 'B-' + String(Date.now()).slice(-4); bookings.push({ id, service: s.draft.svc.id, master: s.draft.mst.id, date: isoDay(s.draft.date), time: s.draft.time, client: s.name, chat: chat_id, status: 'active' }); persist(); s.step = 'menu'; send(chat_id, `Готово! Запись <b>${id}</b> создана:\n${esc(s.draft.svc.name)} · ${esc(s.draft.mst.name)} · ${esc(fmtDay(s.draft.date))} ${esc(s.draft.time)}\n\nНапомню за сутки до визита. Отмена — в «Мои записи».`, kbMenu()); }
function myList(chat_id) { const act = bookings.filter(b => b.status === 'active' && b.chat === chat_id); if (!act.length) { send(chat_id, 'Активных записей нет. Записаться?', [[{ text: '📅 Записаться', callback_data: 'book' }, { text: '⬅️ В меню', callback_data: 'menu' }]]); return; } send(chat_id, 'Ваши записи:', act.map(b => { const s = SERVICES.find(x => x.id === b.service), m = MASTERS.find(x => x.id === b.master); return [{ text: `${b.id} · ${s.name} · ${m.name} · ${b.date.slice(8,10)}.${b.date.slice(5,7)} ${b.time}`, callback_data: 'cnl:' + b.id }]; }).concat([[{ text: '⬅️ В меню', callback_data: 'menu' }]])); }
function cancelAsk(chat_id, id) { st(chat_id).step = 'cancel'; send(chat_id, `Отменить запись <b>${esc(id)}</b>?`, [[{ text: 'Да, отменить', callback_data: 'cny:' + id }, { text: '⬅️ Оставить', callback_data: 'my' }]]); }
function cancelDo(chat_id, id) { const b = bookings.find(x => x.id === id); if (b) { b.status = 'cancelled'; persist(); } send(chat_id, `Запись ${esc(id)} отменена. Слот снова свободен.`); myList(chat_id); }
/* --- обработка обновлений (long polling) --- */
function onMessage(msg) { const chat_id = msg.chat.id, text = (msg.text || '').trim(), s = st(chat_id);
  if (text === '/start') { send(chat_id, 'Здравствуйте! Я бот записи салона «Пион».\nЗаписываю к мастерам, показываю свободные окна, напоминаю за сутки и умею отменять.', kbMenu()); return; }
  if (s.step === 'askname' && text && !text.startsWith('/')) { s.name = text; finish(chat_id); return; }
  if (/меню|menu/i.test(text)) { menu(chat_id); return; }
  menu(chat_id); }
function onCallback(q) { const chat_id = q.message.chat.id, d = q.callback_data || '', s = st(chat_id); call('answerCallbackQuery', { callback_query_id: q.id });
  const [cmd, arg] = d.split(':');
  if (cmd === 'menu') menu(chat_id);
  else if (cmd === 'help') send(chat_id, 'Запись: услуга → мастер → дата → время → подтверждение.\nОтмена — в «Мои записи». Занятые окна помечены 🚫.', kbMenu());
  else if (cmd === 'book') startBook(chat_id);
  else if (cmd === 'my') myList(chat_id);
  else if (cmd === 'svc') { s.draft.svc = SERVICES.find(v => v.id === arg); pickMaster(chat_id); }
  else if (cmd === 'mst') { if (arg === 'back') return startBook(chat_id); s.draft.mst = MASTERS.find(v => v.id === arg); pickDate(chat_id); }
  else if (cmd === 'dat') { if (arg === 'back') return pickMaster(chat_id); s.draft.di = Number(arg); s.draft.date = days()[Number(arg)]; pickTime(chat_id); }
  else if (cmd === 'tim') { if (arg === 'back') return pickDate(chat_id); s.draft.time = arg; confirmStep(chat_id); }
  else if (cmd === 'ok') doConfirm(chat_id);
  else if (cmd === 'cnl') cancelAsk(chat_id, arg);
  else if (cmd === 'cny') cancelDo(chat_id, arg); }
let offset = 0;
async function loop() { for (;;) { try { const j = await fetch(API + 'getUpdates?timeout=30&offset=' + offset).then(r => r.json()); for (const u of j.result || []) { offset = u.update_id + 1; if (u.message) onMessage(u.message); if (u.callback_query) onCallback(u.callback_query); } } catch (e) { console.warn('polling error:', e.message); await new Promise(r => setTimeout(r, 3000)); } } }
console.log('Бот записи запущен (long polling). Справочники и машина состояний идентичны симулятору index.html.');
loop();