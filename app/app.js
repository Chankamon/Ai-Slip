'use strict';
{
/* ---------- ค่าคงที่ ---------- */
const ICONS = { // Lucide 0.460
  "x": "<path d=\"M18 6 6 18\" /> <path d=\"m6 6 12 12\" />",
  "triangle-alert": "<path d=\"m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3\" /> <path d=\"M12 9v4\" /> <path d=\"M12 17h.01\" />",
  "calendar": "<path d=\"M8 2v4\" /> <path d=\"M16 2v4\" /> <rect width=\"18\" height=\"18\" x=\"3\" y=\"4\" rx=\"2\" /> <path d=\"M3 10h18\" /> <path d=\"M8 14h.01\" /><path d=\"M12 14h.01\" /><path d=\"M16 14h.01\" /><path d=\"M8 18h.01\" /><path d=\"M12 18h.01\" /><path d=\"M16 18h.01\" />",
  "clock": "<circle cx=\"12\" cy=\"12\" r=\"10\" /> <polyline points=\"12 6 12 12 16 14\" />",
  "check": "<path d=\"M20 6 9 17l-5-5\" />",
  "camera": "<path d=\"M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z\" /> <circle cx=\"12\" cy=\"13\" r=\"3\" />",
  "zap": "<path d=\"M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z\" />",
  "zap-off": "<path d=\"M10.513 4.856 13.12 2.17a.5.5 0 0 1 .86.46l-1.377 4.317\" /> <path d=\"M15.656 10H20a1 1 0 0 1 .78 1.63l-1.72 1.773\" /> <path d=\"M16.273 16.273 10.88 21.83a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14H4a1 1 0 0 1-.78-1.63l4.507-4.643\" /> <path d=\"m2 2 20 20\" />",
  "file-text": "<path d=\"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z\" /> <path d=\"M14 2v4a2 2 0 0 0 2 2h4\" /> <path d=\"M10 9H8\" /> <path d=\"M16 13H8\" /> <path d=\"M16 17H8\" />",
  "settings": "<path d=\"M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z\" /> <circle cx=\"12\" cy=\"12\" r=\"3\" />",
  "chevron-left": "<path d=\"m15 18-6-6 6-6\" />",
  "chevron-right": "<path d=\"m9 18 6-6-6-6\" />",
  "upload": "<path d=\"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4\" /> <polyline points=\"17 8 12 3 7 8\" /> <line x1=\"12\" x2=\"12\" y1=\"3\" y2=\"15\" />",
  "pencil": "<path d=\"M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z\" /> <path d=\"m15 5 4 4\" />",
  "house": "<path d=\"M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8\" /> <path d=\"M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z\" />",
  "chart-column": "<path d=\"M3 3v16a2 2 0 0 0 2 2h16\" /> <path d=\"M18 17V9\" /> <path d=\"M13 17V5\" /> <path d=\"M8 17v-3\" />",
  "wallet": "<path d=\"M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1\" /> <path d=\"M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4\" />",
  "utensils": "<path d=\"M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2\" /> <path d=\"M7 2v20\" /> <path d=\"M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7\" />",
  "train-front": "<path d=\"M8 3.1V7a4 4 0 0 0 8 0V3.1\" /> <path d=\"m9 15-1-1\" /> <path d=\"m15 15 1-1\" /> <path d=\"M9 19c-2.8 0-5-2.2-5-5v-4a8 8 0 0 1 16 0v4c0 2.8-2.2 5-5 5Z\" /> <path d=\"m8 19-2 3\" /> <path d=\"m16 19 2 3\" />",
  "shopping-basket": "<path d=\"m15 11-1 9\" /> <path d=\"m19 11-4-7\" /> <path d=\"M2 11h20\" /> <path d=\"m3.5 11 1.6 7.4a2 2 0 0 0 2 1.6h9.8a2 2 0 0 0 2-1.6l1.7-7.4\" /> <path d=\"M4.5 15.5h15\" /> <path d=\"m5 11 4-7\" /> <path d=\"m9 11 1 9\" />",
  "receipt-text": "<path d=\"M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z\" /> <path d=\"M14 8H8\" /> <path d=\"M16 12H8\" /> <path d=\"M13 16H8\" />",
  "heart-pulse": "<path d=\"M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z\" /> <path d=\"M3.22 12H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27\" />",
  "shapes": "<path d=\"M8.3 10a.7.7 0 0 1-.626-1.079L11.4 3a.7.7 0 0 1 1.198-.043L16.3 8.9a.7.7 0 0 1-.572 1.1Z\" /> <rect x=\"3\" y=\"14\" width=\"7\" height=\"7\" rx=\"1\" /> <circle cx=\"17.5\" cy=\"17.5\" r=\"3.5\" />",
  "hammer": "<path d=\"m15 12-8.373 8.373a1 1 0 1 1-3-3L12 9\" /> <path d=\"m18 15 4-4\" /> <path d=\"m21.5 11.5-1.914-1.914A2 2 0 0 1 19 8.172V7l-2.26-2.26a6 6 0 0 0-4.202-1.756L9 2.96l.92.82A6.18 6.18 0 0 1 12 8.4V10l2 2h1.172a2 2 0 0 1 1.414.586L18.5 14.5\" />"
};
const CATS = {
  food: ['อาหาร', 'var(--cat-food)', 'utensils'], travel: ['เดินทาง', 'var(--cat-travel)', 'train-front'], goods: ['ของใช้', 'var(--cat-goods)', 'shopping-basket'],
  bills: ['บิล', 'var(--cat-bills)', 'receipt-text'], health: ['สุขภาพ', 'var(--cat-health)', 'heart-pulse'], other: ['อื่น ๆ', 'var(--cat-other)', 'shapes']
};
const DAYS = ['อา.', 'จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.'];
const MONTHS = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
const PERIOD = { day: 'วัน', week: 'สัปดาห์', month: 'เดือน' };

/* ---------- วันที่ (เวลาไทย สัปดาห์เริ่มวันจันทร์) ---------- */
const pad = (n) => String(n).padStart(2, '0');
const parse = (k) => { const [y, m, d] = k.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d)); };
const key = (d) => d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate());
const shift = (k, n) => { const d = parse(k); d.setUTCDate(d.getUTCDate() + n); return key(d); };
const weekStart = (k) => shift(k, -((parse(k).getUTCDay() + 6) % 7));
const shortDate = (k) => parse(k).getUTCDate() + ' ' + MONTHS[parse(k).getUTCMonth()];
const fullDate = (k) => DAYS[parse(k).getUTCDay()] + ' ' + shortDate(k) + ' ' + (parse(k).getUTCFullYear() + 543);
const flag = (k, v) => { try { if (v === undefined) return localStorage.getItem('slip-today:' + k); if (v) localStorage.setItem('slip-today:' + k, v); else localStorage.removeItem('slip-today:' + k); } catch (e) { /* ใช้ต่อได้ แต่ไม่จำ */ } return null; };
let SAMPLE = flag('real') ? null : window.SLIP_SAMPLE || null; // กดลบข้อมูลตัวอย่างในแอปแล้วจะไม่ใช้อีก
/* เวลาแบบไทย 24 ชั่วโมง: เก็บเป็น 13:05 แสดงเป็น 13.05 น. */
const th = (t) => (t ? String(t).replace(':', '.') + ' น.' : '');
window.slipTime = th;
const realToday = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Bangkok', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
const today = () => SAMPLE ? SAMPLE.today : realToday();

/* ---------- เงิน (เก็บเป็นสตางค์จำนวนเต็ม) ---------- */
const money = (s) => (s / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const whole = (s) => (s / 100).toLocaleString('en-US', { maximumFractionDigits: 2 });
const toSatang = (t) => { const v = String(t).replace(/[,\s]/g, ''); return /^\d{1,9}(\.\d{1,2})?$/.test(v) ? Math.round(Number(v) * 100) : 0; };
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const icon = (n, z = 20) => `<svg width="${z}" height="${z}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n] || ''}</svg>`;

/* ---------- เก็บในเครื่องนี้เท่านั้น ข้อมูลตัวอย่างแยกคนละช่องกับข้อมูลจริง ---------- */
const slot = () => SAMPLE ? 'slip-today:sample' : 'slip-today:data';
const load = () => { try { return JSON.parse(localStorage.getItem(slot())) || {}; } catch (e) { return {}; } };
const save = () => { try { localStorage.setItem(slot(), JSON.stringify({ budgets: db.budgets, entries: db.entries })); return true; } catch (e) { return false; } };
const kept = load();
const db = {
  entries: Array.isArray(kept.entries) ? kept.entries : SAMPLE ? [...SAMPLE.entries] : [],
  budgets: { day: 0, week: 0, month: 0, ...(SAMPLE ? SAMPLE.budgets : {}), ...kept.budgets }
};
/* รูปสลิปเก็บใน IndexedDB ของเครื่องนี้ คู่กับรายการตาม id */
const pictures = () => new Promise((ok, no) => { const q = indexedDB.open('slip-today', 2); q.onupgradeneeded = () => ['slips', 'pending'].forEach((n) => { if (!q.result.objectStoreNames.contains(n)) q.result.createObjectStore(n); }); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); });
async function vault(store, mode, work) {
  const base = await pictures();
  try { return await new Promise((ok, no) => { const t = base.transaction(store, mode), q = work(t.objectStore(store)); t.oncomplete = () => ok(q && q.result); t.onerror = t.onabort = () => no(t.error); }); } finally { base.close(); }
}
const keepPicture = (id, data) => vault('slips', 'readwrite', (o) => o.put(data, id));
/* สลิปที่ยังไม่ได้อ่านเพราะเน็ตหลุด */
let pending = [];
const keepPending = (id, item) => { pending.push({ ...item, pid: id }); vault('pending', 'readwrite', (o) => o.put({ ...item, pid: id }, id)).catch(() => { /* ยังอยู่จนกว่าจะปิดแอป */ }); };
const dropPending = (ids) => { pending = pending.filter((p) => !ids.includes(p.pid)); vault('pending', 'readwrite', (o) => { ids.forEach((id) => o.delete(id)); }).catch(() => {}); };
const newId = () => 'p-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const ui = { screen: 'today', viewed: today(), sheet: null, notice: null };
/* วันล่าสุดที่เลื่อนดูได้: วันนี้ หรือวันของสลิปจริงที่ใหม่กว่าวันของข้อมูลตัวอย่าง */
const lastDay = () => db.entries.reduce((m, e) => e.date > m ? e.date : m, today());

/* ---------- ทุกยอดคิดจากรายการชุดเดียว ---------- */
const sum = (test) => db.entries.reduce((s, e) => s + (!e.excluded && test(e) ? e.amount : 0), 0);
const totals = (k) => {
  const from = weekStart(k), to = shift(from, 6), month = k.slice(0, 7);
  return { day: sum((e) => e.date === k), week: sum((e) => e.date >= from && e.date <= to), month: sum((e) => e.date.startsWith(month)) };
};
const status = (spent, budget) => {
  if (spent > budget) return { tone: 'over', width: 100, near: '', left: 'เกินงบ ' + money(spent - budget) + ' บาท' };
  const near = spent * 100 >= budget * 80;
  return { tone: near ? 'near' : 'ok', width: spent / budget * 100, near: near ? 'ใกล้เต็มงบ' : '', left: 'เหลือ ' + money(budget - spent) };
};
const bar = (p, s) => `<div class="bar" role="meter" aria-label="งบ${PERIOD[p]}ที่ใช้ไป" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(s.width)}" aria-valuetext="${[s.near, s.left].filter(Boolean).join(' ')}"><i style="width:${s.width}%"></i></div>`;

/* ---------- หน้า 2: วันนี้ ---------- */
function dayBudget(spent) {
  const b = db.budgets.day;
  if (!b) return `<div><button class="btn" data-do="set-budget" data-arg="day">ตั้งงบวัน</button></div>`;
  const s = status(spent, b), text = s.tone === 'over' ? s.left : [s.near, s.left + ' บาท'].filter(Boolean).join(' · ');
  return `<div class="total ${s.tone}">${bar('day', s)}<p class="left"><span class="state">${text}</span><span class="muted">งบ ${whole(b)}</span></p></div>`;
}
function mini(p, label, spent) {
  const b = db.budgets[p], head = `<h2>${label}</h2><b>${money(spent)} บาท</b>`;
  if (!b) return `<section class="mini">${head}<button class="btn" data-do="set-budget" data-arg="${p}" aria-label="ตั้งงบ${PERIOD[p]}">ตั้งงบ</button></section>`;
  const s = status(spent, b);
  return `<section class="mini ${s.tone}">${head}${bar(p, s)}${s.near ? `<span class="state">${s.near}</span>` : ''}<span class="state">${s.left}</span><span class="muted">งบ ${whole(b)}</span></section>`;
}
function row(e) {
  const [name, color, ic] = CATS[e.category] || CATS.other;
  const meta = e.excluded ? 'ไม่นับเป็นรายจ่าย' : [th(e.time), name, e.source === 'slip' ? 'จากสลิป' : 'จดเอง'].filter(Boolean).join(' · ');
  return `<button class="row" data-do="open" data-arg="${esc(e.id)}"><span class="cat" style="background:${color}">${icon(ic)}</span><span>${esc(e.name)}<small>${esc(meta)}</small></span><span class="amount${e.excluded ? ' cut' : ''}">${money(e.amount)}</span></button>`;
}
function waiting() {
  return pending.length ? `<section class="notice">${icon('receipt-text')}<div><b>สลิปรออ่าน ${pending.length} ใบ</b><p>รูปเก็บอยู่ในเครื่องนี้</p><div class="links"><button class="btn text" data-do="resume">อ่านต่อ</button><button class="btn text" data-do="drop-pending">ลบรูป</button></div></div></section>` : '';
}
function notice() {
  const n = ui.notice; if (!n) return '';
  return `<section class="notice" role="status">${icon('check')}<div><b>${esc(n.title)}</b>${n.lines.map((t) => `<p>${esc(t)}</p>`).join('')}<div class="links">${n.date ? `<button class="btn text" data-do="see" data-arg="${n.date}">ดูวันที่ ${shortDate(n.date)}</button>` : ''}${SAMPLE ? '<button class="btn text" data-do="drop-sample">ลบข้อมูลตัวอย่าง</button>' : ''}</div></div><button class="icon" data-do="hide-notice" aria-label="ปิดข้อความ">${icon('x')}</button></section>`;
}
function viewToday() {
  const k = ui.viewed, now = k === today(), t = totals(k), from = weekStart(k), to = shift(from, 6);
  const week = from === weekStart(today()) ? 'สัปดาห์นี้' : (from.slice(0, 7) === to.slice(0, 7) ? parse(from).getUTCDate() : shortDate(from)) + '–' + shortDate(to);
  const month = k.slice(0, 7) === today().slice(0, 7) ? 'เดือนนี้' : MONTHS[parse(k).getUTCMonth()] + ' ' + (parse(k).getUTCFullYear() + 543);
  const list = db.entries.filter((e) => e.date === k).sort((a, b) => (b.time || '').localeCompare(a.time || ''));
  return `${notice()}${waiting()}<div class="top"><h1>${now ? 'วันนี้' : shortDate(k) + ' '}ใช้ไปเท่าไหร่</h1><button class="icon" data-do="go" data-arg="settings" aria-label="ตั้งค่า">${icon('settings', 24)}</button></div>
  <section class="total">
    <div class="days"><button class="icon" data-do="move" data-arg="-1" aria-label="วันก่อนหน้า">${icon('chevron-left')}</button><button class="btn text date" data-do="calendar" aria-label="เลือกวันที่ ตอนนี้ ${fullDate(k)}">${icon('calendar')}${fullDate(k)}</button><button class="icon" data-do="move" data-arg="1" aria-label="วันถัดไป"${k >= lastDay() ? ' disabled' : ''}>${icon('chevron-right')}</button>${now ? '' : '<button class="btn text" data-do="now">กลับวันนี้</button>'}</div>
    <p class="sum"><b>${money(t.day)}</b> บาท</p>
    ${dayBudget(t.day)}
  </section>
  <section class="add">
    <div><h2>เพิ่มรายจ่าย</h2><p class="small muted">ถ่ายใหม่ หรือเลือกรูปและ PDF ได้หลายใบ</p></div>
    <div class="trio"><button class="btn primary" data-do="shoot">${icon('camera', 26)}ถ่ายสลิป</button><button class="btn primary" data-do="pick">${icon('upload', 26)}เลือกสลิป</button><button class="btn" data-do="write">${icon('pencil', 26)}จดเอง</button></div>
  </section>
  <div class="pair">${mini('week', week, t.week)}${mini('month', month, t.month)}</div>
  ${list.length ? `<section class="list"><header><h2>${now ? 'รายการวันนี้' : 'รายการ ' + shortDate(k)}</h2><span class="amount">${money(t.day)}</span></header><div class="rows">${list.map(row).join('')}</div></section>` : `<div class="empty">${icon('receipt-text', 32)}<h2>${now ? 'วันนี้ยังไม่มีรายจ่าย' : shortDate(k) + ' ไม่มีรายจ่าย'}</h2><p class="muted">รายการที่บันทึกจะขึ้นที่นี่</p></div>`}`;
}

/* ---------- ถามยืนยัน: คืนค่า true เมื่อกดปุ่มหลัก ---------- */
function ask(title, text, yes, no, danger, tick) {
  const d = document.getElementById('ask');
  d.innerHTML = `<h2 id="ask-title">${esc(title)}</h2>${[].concat(text).map((t) => `<p>${esc(t)}</p>`).join('')}${tick ? `<label class="tick"><input type="checkbox" id="ask-tick" checked><span>${esc(tick)}</span></label>` : ''}<div class="pair"><button class="btn" value="no">${esc(no)}</button><button class="btn ${danger ? 'danger' : 'primary'}" value="yes">${esc(yes)}</button></div>`;
  d.returnValue = ''; d.showModal();
  return new Promise((ok) => { d.onclick = (ev) => { const b = ev.target.closest('button'); if (b || ev.target === d) d.close(b ? b.value : ''); }; d.onclose = () => ok(d.returnValue === 'yes' && { tick: !!tick && $('ask-tick').checked }); });
}

/* ---------- เพิ่มรายการ และเช็กสลิปซ้ำ ---------- */
const same = (a, b) => String(a || '').replace(/\s+/g, '').toLowerCase() === String(b || '').replace(/\s+/g, '').toLowerCase();
const review = SlipReview.create({
  esc, icon, money, whole, toSatang, CATS, parse, MONTHS, realToday, ask, draw, newId, keepPending, dropPending,
  lastCategory: (name) => { const e = db.entries.filter((x) => same(x.name, name)).pop(); return e && e.category; },
  findDup: (f) => {
    const amount = toSatang(f.amount);
    return db.entries.find((e) => f.ref && e.ref ? same(f.ref, e.ref) : amount && f.date && f.payee && e.amount === amount && e.date === f.date && (e.time || '') === (f.time || '') && same(e.name, f.payee));
  },
  capture: (use) => SlipCamera.open({ icon, photos: [], onClose: () => draw(), onDone: use }),
  choose: (use) => { chosen = use; $('slip-file').click(); },
  peek: async (e) => {
    if (!e) return; const d = $('peek'), cell = (k, v) => `<dt>${k}</dt><dd>${esc(v)}</dd>`;
    d.innerHTML = `<h2 id="peek-title">รายการเดิม</h2><dl>${cell('ชื่อ', e.name)}${cell('ยอด', money(e.amount) + ' บาท')}${cell('วันที่', fullDate(e.date))}${cell('เวลา', e.time ? th(e.time) : 'ไม่มี')}${cell('หมวด', (CATS[e.category] || CATS.other)[0])}${cell('เลขอ้างอิง', e.ref || 'ไม่มี')}</dl><div id="peek-picture"></div><button class="btn">ปิด</button>`;
    const urls = []; d.onclick = (ev) => { if (ev.target === d || ev.target.closest('button')) d.close(); }; d.onclose = () => urls.forEach((u) => URL.revokeObjectURL(u)); d.showModal();
    if (!e.picture) return;
    const p = await vault('slips', 'readonly', (o) => o.get(e.id)).catch(() => null);
    if (p && d.open) $('peek-picture').innerHTML = p.pages.map((b) => { const u = URL.createObjectURL(b); urls.push(u); return `<img src="${u}" alt="รูปสลิปของรายการเดิม">`; }).join('');
  },
  edited: () => { save(); ui.screen = 'detail'; draw(true); },
  addEntry: (e, picture) => {
    if (picture && picture.pages.length) { e.picture = true; keepPicture(e.id, picture).catch(() => { delete e.picture; save(); warnNotice('เก็บรูปสลิปในเครื่องไม่สำเร็จ แต่บันทึกรายการแล้ว'); }); }
    db.entries.push(e); if (!save()) lost = true;
  },
  done: (list) => {
    ui.screen = 'today'; ui.viewed = today(); ui.notice = null;
    if (list.length) {
      const by = {}; list.forEach((e) => { if (e.date !== today()) by[e.date] = (by[e.date] || 0) + 1; });
      const days = Object.keys(by).sort().reverse();
      ui.notice = { title: `บันทึก ${list.length} รายการแล้ว`, lines: days.length ? ['ไม่ใช่ของวันนี้: ' + days.map((d) => `${shortDate(d)} ${by[d]} รายการ`).join(', ')] : [], date: days[0] };
      if (lost) ui.notice.lines.push('เครื่องนี้ไม่ให้แอปเก็บข้อมูล รายการจะหายเมื่อปิดแอป');
    }
    draw(true);
  }
});
let lost = false, chosen = null;
const summary = SlipSummary.create({ db, sum, status, bar, money, whole, parse, key, shift, weekStart, shortDate, fullDate, DAYS, CATS, icon, lastDay, draw: () => draw() });
const settings = SlipSettings.create({ db, icon, money, whole, status, bar, totals, today, shift, weekStart, parse, key, flag, ask, draw: () => draw(), screen: () => ui.screen, sample: () => !!SAMPLE, wipe });
const detail = SlipDetail.create({
  db, CATS, icon, esc, money, shortDate, fullDate, parse, save, vault, ask, newId, keepPending, dropPending, draw: () => draw(), go: (s) => act.go(s, true),
  choose: (use) => { chosen = use; $('slip-file').click(); },
  edit: (e) => { ui.screen = 'edit'; review.change(e); draw(true); },
  toast: (t) => { ui.toast = t; $('toast').hidden = !t; $('toast-text').textContent = t; }
});
const warnNotice = (t) => { if (ui.notice) ui.notice.lines.push(t); else ui.notice = { title: 'บันทึกแล้ว', lines: [t] }; if (ui.screen === 'today') draw(); };

/* ล้างทุกอย่างในเครื่องแล้วเริ่มใหม่ */
function wipe() {
  const real = !SAMPLE;
  try { Object.keys(localStorage).filter((k) => k.startsWith('slip-today:')).forEach((k) => localStorage.removeItem(k)); } catch (e) { /* ไม่มีอะไรให้ล้าง */ }
  if (real) flag('real', '1');
  ['slips', 'pending'].forEach((n) => vault(n, 'readwrite', (o) => { o.clear(); }).catch(() => {}));
  pending = []; db.entries = SAMPLE ? [...SAMPLE.entries] : []; db.budgets = { day: 0, week: 0, month: 0, ...(SAMPLE ? SAMPLE.budgets : {}) };
  review.clear(); window.slipTheme(); act.replay();
}
/* ---------- ปฏิทินเลือกวัน ---------- */
let calAt = '';
function drawCalendar() {
  const [from, to] = summary.range('month', calAt);
  $('calendar').innerHTML = `<header><h2>${summary.monthName(calAt)}</h2><button class="icon" data-do="cal-move" data-arg="-1" aria-label="เดือนก่อนหน้า">${icon('chevron-left')}</button><button class="icon" data-do="cal-move" data-arg="1" aria-label="เดือนถัดไป"${to >= lastDay() ? ' disabled' : ''}>${icon('chevron-right')}</button><button class="icon" data-do="cal-close" aria-label="ปิดปฏิทิน">${icon('x')}</button></header><p class="small muted">กำลังดู ${fullDate(ui.viewed)}</p>${summary.calendar(from, to, 'cal-pick', ui.viewed)}`;
}

/* ---------- เริ่มตรวจสลิป: แจ้งก่อนส่งรูปให้ Claude ครั้งแรก ---------- */
async function startReview(list) {
  let ok = flag('claude') === '1';
  if (!ok) {
    ok = await ask('ส่งรูปไปอ่านที่ Claude?', [`รูปสลิปจะถูกส่ง${SlipReader.hosted ? 'ผ่าน claude.ai ' : SlipReader.userKey() ? 'ตรงจากเครื่องนี้ด้วยคีย์ของคุณ ' : 'ผ่านเซิร์ฟเวอร์ของแอป '}ไปอ่านที่ Claude ซึ่งเป็นบริการ AI ของบริษัท Anthropic ในรูปอาจมีชื่อและเลขบัญชีบางส่วน`, 'รายการและรูปที่บันทึกแล้วเก็บในเครื่องนี้เท่านั้น' + (SlipReader.hosted ? ' การอ่านใช้โควตา Claude ของคุณ' : SlipReader.userKey() ? ' ค่าอ่านคิดกับบัญชี Claude API ของคุณ' : '')], 'ยินยอมให้อ่าน', 'จดเอง');
    if (ok) flag('claude', '1');
  }
  ui.notice = null; ui.screen = 'review'; review.open(list, ok); draw(true);
}
const openCamera = () => SlipCamera.open({ icon, photos: [], onClose: () => act.go('today'), onDone: startReview });

const TABS = [['today', 'วันนี้', 'house'], ['summary', 'สรุป', 'chart-column'], ['budget', 'งบ', 'wallet']];
const isTab = (s) => TABS.some((t) => t[0] === s);
/* ---------- วาดหน้าจอ ---------- */
const $ = (id) => document.getElementById(id);
const isNew = () => !document.documentElement.classList.contains('seen');
function draw(top) {
  $('app').hidden = isNew();
  $('view').innerHTML = ui.screen === 'today' ? viewToday() : ui.screen === 'summary' ? summary.view() : ui.screen === 'detail' ? detail.view() : ['review', 'write', 'edit'].includes(ui.screen) ? review.view() : ui.screen === 'budget' ? settings.budgetView() : settings.settingsView();
  if (ui.screen === 'detail') detail.paint();
  $('tabs').hidden = !isTab(ui.screen);
  $('tabs').innerHTML = TABS.map(([id, label, ic]) => `<button data-do="go" data-arg="${id}"${ui.screen === id ? ' aria-current="page"' : ''}>${icon(ic, 22)}${label}</button>`).join('');
  if (top) { $('view').scrollTop = 0; $('view').focus({ preventScroll: true }); }
}
function enter() {
  try { localStorage.setItem('slip-today:seen', '1'); } catch (e) { /* จะแสดงอีกครั้งเมื่อเปิดใหม่ */ }
  document.documentElement.classList.add('seen'); draw(true);
}
function openBudget(p, text) {
  const has = db.budgets[p], first = isNew(), d = db.budgets.day;
  ui.sheet = p;
  $('budget-title').textContent = first ? 'ตั้งงบรายวัน' : (has ? 'แก้งบ' : 'ตั้งงบ') + PERIOD[p]; $('budget-label').textContent = 'งบ';
  $('budget-hint').textContent = !d || p === 'day' ? '' : p === 'week' ? `งบวัน 7 วันรวม ${whole(d * 7)} บาท` : `งบวันทั้งเดือนรวม ${whole(d * new Date(Date.UTC(+today().slice(0, 4), +today().slice(5, 7), 0)).getUTCDate())} บาท`;
  $('budget-clear').hidden = first || !has;
  $('budget-input').value = text ?? (has ? String(has / 100) : ''); $('budget-note').textContent = '';
  if (!$('budget').open) $('budget').showModal();
  $('budget-input').focus(); $('budget-input').select();
}

const act = {
  start: enter,
  'start-budget': () => openBudget('day'),
  'set-budget': (p) => openBudget(p),
  'close-budget': () => $('budget').close(),
  ...review.act, ...summary.act, ...detail.act, ...settings.act,
  calendar: () => { calAt = ui.viewed; drawCalendar(); $('calendar').showModal(); },
  'cal-move': (n) => { const [a, b] = summary.range('month', calAt), k = shift(n < 0 ? a : b, Number(n)); if (k > lastDay()) return; calAt = k; drawCalendar(); ($('calendar').querySelector(`[data-do=cal-move][data-arg="${n}"]:not(:disabled)`) || $('calendar').querySelector('[data-do=cal-move]')).focus(); },
  'cal-pick': (k) => { $('calendar').close(); ui.viewed = k; draw(true); },
  'cal-close': () => $('calendar').close(),
  'clear-budget': () => { db.budgets[ui.sheet] = 0; save(); $('budget').close(); draw(); },
  resume: () => startReview(pending.map((p) => ({ ...p, url: p.pdf ? '' : URL.createObjectURL(p.blob) }))),
  'drop-pending': async () => { if (await ask('ลบรูปที่รออ่าน?', `สลิป ${pending.length} ใบนี้ยังไม่ได้บันทึก`, 'ลบรูป', 'เก็บไว้', true)) { dropPending(pending.map((p) => p.pid)); draw(); } },
  go: (s, keep) => { if (s === 'summary' && keep !== true) summary.open(ui.viewed); if (s !== 'today') ui.notice = null; ui.screen = s; if (s === 'today') ui.viewed = ui.viewed > lastDay() ? today() : ui.viewed; draw(true); },
  open: (id) => { detail.open(id, ui.screen); act.go('detail'); },
  shoot: openCamera,
  write: () => { ui.notice = null; ui.screen = 'write'; review.write(ui.viewed); draw(true); },
  see: (d) => { ui.notice = null; ui.screen = 'today'; ui.viewed = d; draw(true); },
  'hide-notice': () => { ui.notice = null; draw(true); },
  'stop-claude': () => { flag('claude', ''); draw(); },
  'drop-sample': async () => {
    if (!await ask('ลบข้อมูลตัวอย่าง?', 'แอปจะใช้วันที่จริง รายการที่คุณเพิ่มเองและงบที่ตั้งไว้ยังอยู่', 'ลบข้อมูลตัวอย่าง', 'ยกเลิก', true)) return;
    const mine = db.entries.filter((e) => !String(e.id).startsWith('sample-'));
    db.entries = mine; SAMPLE = null; summary.state.at = ''; flag('real', '1'); save(); ui.notice = null; ui.viewed = lastToday = today(); act.go('today');
  },
  pick: () => { chosen = null; $('slip-file').click(); },
  move: (n) => {
    const k = shift(ui.viewed, Number(n)); if (k > lastDay()) return;
    ui.viewed = k; draw();
    (document.querySelector(`[data-do=move][data-arg="${n}"]:not(:disabled)`) || document.querySelector('[data-do=move]')).focus({ preventScroll: true });
  },
  now: () => { ui.viewed = today(); draw(true); },
  replay: () => { document.documentElement.classList.remove('seen'); ui.screen = 'today'; ui.viewed = today(); draw(); }
};
document.addEventListener('click', (ev) => { const b = ev.target.closest('[data-do]'); if (b) act[b.dataset.do](b.dataset.arg); });
$('slip-file').addEventListener('change', (ev) => {
  const ok = [...ev.target.files].filter((f) => f.type.startsWith('image/') || f.type === 'application/pdf');
  ev.target.value = ''; if (!ok.length) return;
  const list = ok.map((f) => ({ blob: f, name: f.name, pdf: f.type === 'application/pdf', url: f.type === 'application/pdf' ? '' : URL.createObjectURL(f) })), use = chosen; chosen = null;
  if (use) use(list); else startReview(list);
});
$('view').addEventListener('input', review.edit);
$('view').addEventListener('change', (ev) => { if (ui.screen === 'summary') summary.change(ev); else if (ui.screen === 'detail') detail.change(ev); else if (ui.screen === 'settings') settings.change(ev); else review.recheck(ev); });
$('view').addEventListener('submit', (ev) => ui.screen === 'settings' ? settings.saveKey(ev) : review.submit(ev));
$('calendar').addEventListener('click', (ev) => { if (ev.target === $('calendar')) $('calendar').close(); });
$('budget').addEventListener('click', (ev) => { if (ev.target === $('budget')) $('budget').close(); });
$('budget').addEventListener('close', () => { ui.sheet = null; });
$('budget-form').addEventListener('submit', (ev) => {
  ev.preventDefault();
  const v = toSatang($('budget-input').value);
  if (!v) { $('budget-note').textContent = 'ใส่จำนวนเงินที่มากกว่า 0'; $('budget-input').focus(); return; }
  db.budgets[ui.sheet] = v; save(); $('budget').close();
  if (isNew()) enter(); else draw();
});

/* ข้ามเที่ยงคืนขณะเปิดค้างไว้: ถ้ากำลังดู "วันนี้" ให้เลื่อนไปวันใหม่ */
let lastToday = today();
document.addEventListener('visibilitychange', () => {
  const t = today(); if (document.hidden || t === lastToday) return;
  if (ui.viewed === lastToday) ui.viewed = t;
  lastToday = t; if (ui.screen === 'today') draw();
});

/* กลับมาที่เดิมเมื่อแอปมีเวอร์ชันใหม่ */
const hot = window.claude && window.claude.hot;
const boot = (d) => {
  if (d && d.screen && (['today', 'summary', 'budget', 'settings'].includes(d.screen) || d.screen === 'detail' && detail.exists(d.detail))) { ui.screen = d.screen; if (d.viewed <= lastDay()) ui.viewed = d.viewed; if (d.sum && d.sum.at) Object.assign(summary.state, d.sum); if (d.screen === 'detail') detail.open(d.detail, d.back); }
  draw(); if (d && d.sheet) openBudget(d.sheet, d.text);
};
draw();
settings.lockNow();
vault('pending', 'readonly', (o) => o.getAll()).then((list) => { if (list && list.length) { const have = pending.map((p) => p.pid); pending.push(...list.filter((p) => !have.includes(p.pid))); if (ui.screen === 'today') draw(); } }).catch(() => {});
/* รูปที่ไม่มีรายการแล้ว เช่น ปิดแอปก่อนหมดเวลาเลิกทำ */
vault('slips', 'readonly', (o) => o.getAllKeys()).then((keys) => { const extra = (keys || []).filter((k) => !db.entries.some((e) => e.id === k)); if (extra.length) return vault('slips', 'readwrite', (o) => { extra.forEach((k) => o.delete(k)); }); }).catch(() => {});
summary.state.at = today();
if (hot && hot.snapshot) hot.snapshot(() => ({ ...ui, notice: null, toast: '', sum: summary.state, detail: detail.id(), back: detail.from(), text: ui.sheet ? $('budget-input').value : '' }));
if (hot && hot.ready) hot.ready(boot); else boot(hot && hot.data);
}
