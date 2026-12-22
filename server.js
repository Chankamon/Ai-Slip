'use strict';
/* เซิร์ฟเวอร์ของแอปสลิปวันนี้ (Node 18 ขึ้นไป ไม่ต้องติดตั้งแพ็กเกจ)
   - เสิร์ฟไฟล์แอปจากโฟลเดอร์ app
   - POST /api/read-slip รับรูป ส่งให้ Claude แล้วคืนคำตอบ
   API key อยู่ในตัวแปร ANTHROPIC_API_KEY ของเซิร์ฟเวอร์เท่านั้น
   รูปและคำตอบอยู่ในหน่วยความจำระหว่างทำงาน ไม่เขียนลงไฟล์ และไม่ลง log */
const http = require('http'), fs = require('fs'), path = require('path');
const prompt = require('./app/prompt.js');
const env = process.env, KEY = env.ANTHROPIC_API_KEY, PORT = Number(env.PORT) || 3000;
const MODEL = env.SLIP_MODEL || 'claude-sonnet-5-5', API = env.ANTHROPIC_API_URL || 'https://api.anthropic.com/v1/messages';
const PER_HOUR = Number(env.READS_PER_HOUR) || 60, PER_DAY = Number(env.READS_PER_DAY) || 500; // ต่อผู้ใช้หนึ่ง IP / รวมทั้งเซิร์ฟเวอร์
const MAX_BODY = 12 * 1024 * 1024, MAX_IMAGES = 6, ROOT = path.join(__dirname, 'app');
if (!KEY) { console.error('ยังไม่ได้ตั้ง ANTHROPIC_API_KEY'); process.exit(1); }

const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Bangkok', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
const json = (res, status, body) => { res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }); res.end(JSON.stringify(body)); };
const note = (status) => console.log(new Date().toISOString(), 'read-slip', status); // เวลาและสถานะเท่านั้น

let hour = 0, day = '', byIp = new Map(), total = 0;
function allowed(ip) {
  const h = Math.floor(Date.now() / 36e5); if (h !== hour) { hour = h; byIp = new Map(); }
  if (day !== today()) { day = today(); total = 0; }
  const n = byIp.get(ip) || 0; if (n >= PER_HOUR || total >= PER_DAY) return false;
  byIp.set(ip, n + 1); total++; return true;
}
const body = (req) => new Promise((ok, no) => {
  const parts = []; let size = 0;
  req.on('data', (c) => { size += c.length; if (size > MAX_BODY) no(413); else parts.push(c); });
  req.on('end', () => ok(Buffer.concat(parts))); req.on('error', () => no(400));
});

async function readSlip(req, res) {
  const done = (status, out) => { note(status); json(res, status, out); };
  const origin = req.headers.origin; let same = true;
  if (origin) { try { same = new URL(origin).host === req.headers.host; } catch (e) { same = false; } }
  if (!same || !/^application\/json/.test(req.headers['content-type'] || '')) return done(403, { error: 'server' });
  const ip = env.TRUST_PROXY ? String(req.headers['x-forwarded-for'] || '').split(',').pop().trim() : req.socket.remoteAddress;
  if (!allowed(ip)) return done(429, { error: 'rate_limited' });
  let input; try { input = JSON.parse(await body(req)); } catch (e) { return done(e === 413 ? 413 : 400, { error: 'image_rejected' }); }
  const images = input && input.images;
  if (!Array.isArray(images) || !images.length || images.length > MAX_IMAGES || images.some((i) => typeof i !== 'string' || !/^\/9j\/[A-Za-z0-9+/]+=*$/.test(i))) return done(400, { error: 'image_rejected' });
  const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 90000);
  res.on('close', () => stop.abort());
  try {
    const r = await fetch(API, {
      method: 'POST', signal: stop.signal, headers: { 'content-type': 'application/json', 'x-api-key': KEY, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({ model: MODEL, max_tokens: 8000, messages: [{ role: 'user', content: [...images.map((data) => ({ type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data } })), { type: 'text', text: prompt(today(), images.length, input.retry === true) }] }] })
    });
    if (!r.ok) return done(r.status === 429 || r.status === 529 ? 429 : 502, { error: r.status === 429 || r.status === 529 ? 'rate_limited' : 'server' });
    const a = await r.json();
    if (a.stop_reason === 'refusal') return done(422, { error: 'refused' });
    done(200, { text: (a.content || []).filter((c) => c.type === 'text').map((c) => c.text).join('') });
  } catch (e) { if (!res.destroyed) done(504, { error: 'server' }); } finally { clearTimeout(timer); }
}

const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8', '.png': 'image/png' };
function file(req, res) {
  let p; try { p = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch (e) { p = '/'; }
  const f = path.join(ROOT, p === '/' ? 'index.html' : p);
  if (!f.startsWith(ROOT + path.sep) || !TYPES[path.extname(f)]) { res.writeHead(404); return res.end(); }
  fs.readFile(f, (e, data) => { if (e) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'content-type': TYPES[path.extname(f)], 'x-content-type-options': 'nosniff', 'cache-control': 'no-cache' }); res.end(req.method === 'HEAD' ? undefined : data); });
}
http.createServer((req, res) => {
  if (req.url === '/api/read-slip') return req.method === 'POST' ? readSlip(req, res) : json(res, 405, { error: 'server' });
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); return res.end(); }
  file(req, res);
}).listen(PORT, () => console.log('สลิปวันนี้ เปิดที่ http://localhost:' + PORT));
