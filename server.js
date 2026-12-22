'use strict';
/* เซิร์ฟเวอร์ของแอปสลิปวันนี้ (Node 18 ขึ้นไป ไม่ต้องติดตั้งแพ็กเกจ)
   - เสิร์ฟไฟล์แอปจากโฟลเดอร์ app
   - POST /api/read-slip รับรูป ส่งให้ Claude แล้วคืนคำตอบ (โค้ดอยู่ใน lib/read-slip.js)
   ขึ้น Vercel ไม่ต้องใช้ไฟล์นี้ ดู vercel.json และ api/read-slip.js
   API key อยู่ในตัวแปร ANTHROPIC_API_KEY ของเซิร์ฟเวอร์เท่านั้น
   รูปและคำตอบอยู่ในหน่วยความจำระหว่างทำงาน ไม่เขียนลงไฟล์ และไม่ลง log */
const http = require('http'), fs = require('fs'), path = require('path');
const readSlip = require('./lib/read-slip.js');
const PORT = Number(process.env.PORT) || 3000, ROOT = path.join(__dirname, 'app');
if (!process.env.ANTHROPIC_API_KEY) console.warn('ยังไม่ได้ตั้ง ANTHROPIC_API_KEY: แอปเปิดได้และจดเองได้ แต่อ่านสลิปอัตโนมัติไม่ได้');
const json = (res, status, body) => { res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }); res.end(JSON.stringify(body)); };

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
