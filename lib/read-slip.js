'use strict';
/* รับรูปสลิป ส่งให้ Claude แล้วคืนคำตอบ ใช้ร่วมกันทั้ง server.js และ Vercel (api/read-slip.js)
   API key อยู่ในตัวแปร ANTHROPIC_API_KEY ของเซิร์ฟเวอร์เท่านั้น
   รูปและคำตอบอยู่ในหน่วยความจำระหว่างทำงาน ไม่เขียนลงไฟล์ และไม่ลง log */
const prompt = require('../app/prompt.js');
const env = process.env;
const MODEL = env.SLIP_MODEL || 'claude-sonnet-5-5', API = env.ANTHROPIC_API_URL || 'https://api.anthropic.com/v1/messages';
const PER_HOUR = Number(env.READS_PER_HOUR) || 60, PER_DAY = Number(env.READS_PER_DAY) || 500; // ต่อผู้ใช้หนึ่ง IP / รวมทั้งเซิร์ฟเวอร์
const MAX_BODY = 12 * 1024 * 1024, MAX_IMAGES = 6;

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
const clientIp = (req) => {
  if (env.VERCEL) return String(req.headers['x-real-ip'] || req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  if (env.TRUST_PROXY) return String(req.headers['x-forwarded-for'] || '').split(',').pop().trim();
  return req.socket.remoteAddress;
};
const readBody = (req) => new Promise((ok, no) => {
  if (req.body !== undefined) { // Vercel อ่านตัวข้อความไว้ให้แล้ว
    if (Buffer.isBuffer(req.body) || typeof req.body === 'string') return ok(JSON.parse(String(req.body)));
    return ok(req.body);
  }
  const parts = []; let size = 0;
  req.on('data', (c) => { size += c.length; if (size > MAX_BODY) no(413); else parts.push(c); });
  req.on('end', () => { try { ok(JSON.parse(Buffer.concat(parts))); } catch (e) { no(400); } }); req.on('error', () => no(400));
});

module.exports = async function readSlip(req, res) {
  const done = (status, out) => { note(status); json(res, status, out); };
  if (req.method !== 'POST') return done(405, { error: 'server' });
  if (!env.ANTHROPIC_API_KEY) return done(503, { error: 'unavailable' }); // ไม่มี key: แอปให้ผู้ใช้จดเอง
  const origin = req.headers.origin; let same = true;
  if (origin) { try { same = new URL(origin).host === req.headers.host; } catch (e) { same = false; } }
  if (!same || !/^application\/json/.test(req.headers['content-type'] || '')) return done(403, { error: 'server' });
  if (!allowed(clientIp(req))) return done(429, { error: 'rate_limited' });
  let input; try { input = await readBody(req); } catch (e) { return done(e === 413 ? 413 : 400, { error: 'image_rejected' }); }
  const images = input && input.images;
  if (!Array.isArray(images) || !images.length || images.length > MAX_IMAGES || images.some((i) => typeof i !== 'string' || !/^\/9j\/[A-Za-z0-9+/]+=*$/.test(i))) return done(400, { error: 'image_rejected' });
  const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 90000);
  res.on('close', () => { if (!res.writableEnded) stop.abort(); });
  try {
    const r = await fetch(API, {
      method: 'POST', signal: stop.signal, headers: { 'content-type': 'application/json', 'x-api-key': env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({ model: MODEL, max_tokens: 8000, messages: [{ role: 'user', content: [...images.map((data) => ({ type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data } })), { type: 'text', text: prompt(today(), images.length, input.retry === true) }] }] })
    });
    if (!r.ok) return done(r.status === 429 || r.status === 529 ? 429 : 502, { error: r.status === 429 || r.status === 529 ? 'rate_limited' : 'server' });
    const a = await r.json();
    if (a.stop_reason === 'refusal') return done(422, { error: 'refused' });
    done(200, { text: (a.content || []).filter((c) => c.type === 'text').map((c) => c.text).join('') });
  } catch (e) { if (!res.destroyed) done(504, { error: 'server' }); } finally { clearTimeout(timer); }
};
