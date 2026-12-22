'use strict';
/* อ่านสลิป: เตรียมรูปในเครื่อง ส่งให้ Claude แล้วตรวจคำตอบก่อนใช้ทุกช่อง
   เรียกหลังผู้ใช้อนุญาตในแอปแล้วเท่านั้น */
{
const MAX_PAGES = 5;
const fail = (code) => Object.assign(new Error(code), { code });

/* ---------- เตรียมรูปในเครื่อง: หมุนตามข้อมูลของกล้อง ย่อ และแปลงเป็น JPEG ---------- */
const jpeg = (canvas, q = 0.88) => new Promise((ok, no) => canvas.toBlob((b) => b ? ok(b) : no(fail('image')), 'image/jpeg', q));
async function photo(blob) {
  let bmp; try { bmp = await createImageBitmap(blob); } catch (e) { throw fail('image'); }
  const k = Math.min(1, Math.max(2400 / Math.max(bmp.width, bmp.height), 1080 / Math.min(bmp.width, bmp.height))), c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(bmp.width * k)); c.height = Math.max(1, Math.round(bmp.height * k));
  const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(bmp, 0, 0, c.width, c.height); bmp.close();
  return [await jpeg(c)];
}
async function turn(blob) { // หมุนตามเข็มนาฬิกา 90 องศา
  const bmp = await createImageBitmap(blob), c = document.createElement('canvas'); c.width = bmp.height; c.height = bmp.width;
  const g = c.getContext('2d'); g.translate(c.width, 0); g.rotate(Math.PI / 2); g.drawImage(bmp, 0, 0); bmp.close(); return jpeg(c);
}
/* ใบเสร็จยาวถ้าย่อทั้งใบตัวหนังสือจะเล็กเกินอ่าน จึงตัดเป็นท่อนซ้อนกันเล็กน้อย แล้วย่อแต่ละท่อนไม่เกิน 1.2 ล้านจุด */
async function forReading(pages, most, q, px = 1.2e6) {
  const out = [];
  for (const [i, blob] of pages.entries()) {
    if (out.length >= most) break;
    const bmp = await createImageBitmap(blob), { width: w, height: h } = bmp, room = Math.max(1, most - out.length - (pages.length - i - 1));
    const n = h / w > 2.4 ? Math.min(room, Math.ceil(h / (w * 1.6))) : 1, part = h / n, over = n > 1 ? part * 0.06 : 0;
    for (let k = 0; k < n; k++) {
      const y = Math.max(0, k * part - over), ph = Math.min(h, (k + 1) * part + over) - y, z = Math.min(1, Math.sqrt(px / (w * ph))), c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(w * z)); c.height = Math.max(1, Math.round(ph * z));
      const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(bmp, 0, y, w, ph, 0, 0, c.width, c.height); out.push(await jpeg(c, q));
    }
    bmp.close();
  }
  return out;
}
let pdfjs = null;
const script = (src) => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(fail('pdf')); document.head.append(s); });
const loadPdf = () => pdfjs || (pdfjs = script('pdf/pdf.worker.min.js').then(() => script('pdf/pdf.min.js')).then(() => window.pdfjsLib).catch((e) => { pdfjs = null; throw e; }));
async function pdf(blob) {
  const lib = await loadPdf(); let doc;
  try { doc = await lib.getDocument({ data: new Uint8Array(await blob.arrayBuffer()), isEvalSupported: false, disableFontFace: true }).promise; }
  catch (e) { throw fail(e && e.name === 'PasswordException' ? 'locked' : 'pdf'); }
  try {
    const out = [];
    for (let n = 1; n <= Math.min(doc.numPages, MAX_PAGES); n++) {
      const page = await doc.getPage(n), base = page.getViewport({ scale: 1 }), v = page.getViewport({ scale: Math.min(3, 1800 / Math.max(base.width, base.height)) });
      const c = document.createElement('canvas'); c.width = Math.ceil(v.width); c.height = Math.ceil(v.height);
      await page.render({ canvasContext: c.getContext('2d'), viewport: v }).promise; out.push(await jpeg(c));
    }
    return Object.assign(out, { more: doc.numPages > MAX_PAGES });
  } catch (e) { throw fail('pdf'); } finally { doc.destroy(); }
}

/* ---------- ตรวจคำตอบ: ผิดรูปแบบให้เป็นช่องว่าง ไม่เดาแทน ---------- */
const FIELDS = ['amount', 'fee', 'payee', 'date', 'time', 'ref', 'category', 'selfTransfer', 'type', 'status'];
const text = (v, n) => typeof v === 'string' || typeof v === 'number' ? String(v).replace(/\s+/g, ' ').trim().slice(0, n) || null : null;
const satang = (v) => { const t = String(v ?? '').replace(/[,\s]/g, ''); return /^\d{1,9}(\.\d{1,2})?$/.test(t) ? Math.round(Number(t) * 100) : 0; };
const realDate = (v) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || ''); if (!m) return null;
  const d = new Date(Date.UTC(+m[1], m[2] - 1, +m[3])); return d.toISOString().slice(0, 10) === v && +m[1] >= 2000 && +m[1] < 2400 ? v : null;
};
const mask = (t, ref) => t.replace(/\d(?:[- ]?\d){8,18}/g, (s) => ref && ref.includes(s.replace(/[- ]/g, '')) ? s : 'x'.repeat(4) + s.replace(/\D/g, '').slice(-4));
/* ครบทุกช่องและรูปแบบถูกหรือไม่ */
const KEYS = ['status', 'type', 'amount', 'fee', 'payee', 'date', 'time', 'ref', 'category', 'selfTransfer', 'check', 'rawText'];
function wellFormed(r) {
  if (!r || typeof r !== 'object' || Array.isArray(r) || KEYS.some((k) => !(k in r))) return false;
  const or = (v, ok) => v === null || ok(v), str = (v) => typeof v === 'string', cash = (v) => str(v) && /^\d{1,9}\.\d{2}$/.test(v);
  return ['ok', 'partial', 'unreadable', 'not_slip', 'multiple'].includes(r.status) && or(r.type, (v) => ['transfer', 'receipt', 'bill'].includes(v)) &&
    or(r.amount, cash) && or(r.fee, cash) && or(r.payee, str) && or(r.date, (v) => str(v) && !!realDate(v)) && or(r.time, (v) => /^([01]\d|2[0-3]):[0-5]\d$/.test(v)) &&
    or(r.ref, str) && or(r.category, (v) => ['food', 'travel', 'goods', 'bills', 'health', 'other'].includes(v)) && or(r.selfTransfer, (v) => typeof v === 'boolean') &&
    Array.isArray(r.check) && r.check.every((c) => c && str(c.field) && str(c.reason)) && or(r.rawText, str);
}
function normalize(r, today) {
  if (!r || typeof r !== 'object' || Array.isArray(r)) throw fail('invalid_json');
  if (['unreadable', 'not_slip', 'multiple'].includes(r.status)) return { status: r.status };
  const check = {};
  (Array.isArray(r.check) ? r.check : []).forEach((c) => { const why = c && text(c.reason, 160); if (why && FIELDS.includes(c.field)) check[c.field] = check[c.field] ? check[c.field] + ' ' + why : why; });
  const out = {
    status: 'ok', type: ['transfer', 'receipt', 'bill'].includes(r.type) ? r.type : null,
    amount: satang(r.amount), fee: satang(r.fee), payee: text(r.payee, 120), date: realDate(r.date),
    time: /^([01]\d|2[0-3]):[0-5]\d$/.test(r.time || '') ? r.time : null, ref: text(r.ref, 80),
    category: ['food', 'travel', 'goods', 'bills', 'health', 'other'].includes(r.category) ? r.category : 'other',
    self: r.selfTransfer === true, check
  };
  out.raw = typeof r.rawText === 'string' ? mask(r.rawText.slice(0, 8000), (out.ref || '').replace(/[- ]/g, '')) : '';
  if (out.date && out.date > today) check.date = 'วันที่อยู่ในอนาคต เทียบกับสลิปอีกครั้ง';
  if (!out.amount && !out.date && !out.payee && !out.ref) return { status: 'unreadable' };
  return out;
}

/* ---------- ส่งอ่าน: ใน claude.ai ใช้ช่องทางของแพลตฟอร์ม ที่อื่นใช้เซิร์ฟเวอร์ของแอป ทั้งสองทางไม่มี API key ในตัวแอป ---------- */
const hosted = !!(window.claude && window.claude.use);
const using = hosted ? Promise.resolve(window.claude.use('sample')).catch(() => null) : Promise.resolve(null);
const parseJson = (t) => { try { return JSON.parse(t); } catch (e) { const a = t.indexOf('{'), b = t.lastIndexOf('}'); try { return JSON.parse(t.slice(a, b + 1)); } catch (e2) { throw fail('invalid_json'); } } };
const base64 = (blob) => new Promise((ok, no) => { const f = new FileReader(); f.onload = () => ok(f.result.split(',')[1]); f.onerror = () => no(fail('image')); f.readAsDataURL(blob); });

async function viaClaude(pages, today, signal) {
  const sample = await using; if (!sample) throw fail('unavailable');
  const lim = await sample.limits().catch(() => null); if (!lim || !lim.images) throw fail('unavailable');
  const images = await forReading(pages, Math.min(6, lim.images.maxCount));
  return (retry) => sample.json(slipPrompt(today, images.length, retry), { images, signal, cache: !retry });
}
async function viaServer(pages, today, signal) {
  // เซิร์ฟเวอร์บางแบบ เช่น Vercel รับได้ไม่เกิน 4.5 MB ต่อครั้ง ถ้ารูปรวมกันใหญ่เกินจะย่อลงก่อนส่ง
  let images = [];
  for (const [q, px] of [[0.88, 1.2e6], [0.75, 9e5], [0.65, 6e5]]) {
    images = await Promise.all((await forReading(pages, 6, q, px)).map(base64));
    if (images.reduce((n, i) => n + i.length, 0) < 4e6) break;
  }
  return async (retry) => {
    let res; try { res = await fetch('api/read-slip', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ images, retry }), signal }); }
    catch (e) { throw fail(signal.aborted ? 'cancelled' : 'offline'); }
    if ([404, 405, 501].includes(res.status)) throw fail('unavailable');
    const body = await res.json().catch(() => null);
    if (!res.ok || !body) throw fail(body && body.error || 'server');
    return parseJson(String(body.text || ''));
  };
}
/* คีย์ของผู้ใช้เอง: เก็บในเครื่องนี้ และส่งตรงไปที่ api.anthropic.com เท่านั้น */
const MODEL = 'claude-sonnet-5-5', API = 'https://api.anthropic.com/v1/';
const userKey = () => { try { return localStorage.getItem('slip-today:apikey') || ''; } catch (e) { return ''; } };
const headers = (key) => ({ 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' });
const why = async (res) => {
  if (res.status === 401 || res.status === 403) return 'bad_key';
  if (res.status === 429 || res.status === 529) return 'rate_limited';
  const b = await res.json().catch(() => null), m = String(b && b.error && b.error.message || '');
  return /credit|billing|balance/i.test(m) ? 'no_credit' : 'other';
};
async function checkKey(key, signal) { // ดูรายชื่อรุ่น ไม่เสียค่าใช้จ่าย
  let res; try { res = await fetch(API + 'models?limit=1', { headers: headers(key), signal }); } catch (e) { return 'offline'; }
  return res.ok ? 'ok' : why(res);
}
async function viaKey(pages, today, signal, key) {
  const images = await Promise.all((await forReading(pages, 6)).map(base64));
  return async (retry) => {
    let res; try {
      res = await fetch(API + 'messages', { method: 'POST', signal, headers: headers(key),
        body: JSON.stringify({ model: MODEL, max_tokens: 8000, messages: [{ role: 'user', content: [...images.map((data) => ({ type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data } })), { type: 'text', text: slipPrompt(today, images.length, retry) }] }] }) });
    } catch (e) { throw fail(signal.aborted ? 'cancelled' : 'offline'); }
    if (!res.ok) throw fail(await why(res));
    const a = await res.json().catch(() => null); if (!a) throw fail('other');
    if (a.stop_reason === 'refusal') throw fail('refused');
    return parseJson((a.content || []).filter((c) => c.type === 'text').map((c) => c.text).join(''));
  };
}
async function read(pages, today, signal) {
  if (navigator.onLine === false) throw fail('offline');
  try {
    const key = hosted ? '' : userKey(), ask = await (hosted ? viaClaude : key ? viaKey : viaServer)(pages, today, signal, key); if (signal.aborted) throw fail('cancelled');
    const once = async (retry) => { try { return await ask(retry); } catch (e) { if (e && e.code === 'invalid_json') return null; throw e; } };
    let r = await once(false);
    if (!wellFormed(r)) r = await once(true) || r; // ลองใหม่ครั้งเดียว ถ้ายังผิด ช่องที่ผิดจะถูกเว้นว่าง
    return normalize(r, today);
  } catch (e) { throw navigator.onLine === false && !signal.aborted ? fail('offline') : e; }
}
window.SlipReader = { prepare: (blob, isPdf) => isPdf ? pdf(blob) : photo(blob), read, turn, hosted, wellFormed, normalize, checkKey, userKey, MODEL };
}
