'use strict';
/* หน้ากล้อง: SlipCamera.open() ขอสิทธิ์ตอนกด "ถ่ายสลิป" เท่านั้น
   หน้านี้ไม่ส่งรูปออกไปไหน การส่งให้ Claude อ่านอยู่ใน reader.js */
{
const $ = (id) => document.getElementById(id);
const HELP = {
  normal: 'วางสลิปให้อยู่ในกรอบ', ready: 'เห็นครบทั้งใบแล้ว กดถ่ายได้',
  dark: 'แสงน้อย ลองเปิดแฟลช', darkNoFlash: 'แสงน้อย ลองย้ายไปที่สว่างกว่านี้', lit: 'แสงน้อย ถือให้นิ่งแล้วกดถ่าย'
};
/* กล้องสดเปิดไม่ได้ แต่ละเหตุผลแก้คนละวิธี */
const STOP = {
  denied: 'เปิดสิทธิ์กล้องในการตั้งค่า<br>หรือเลือกรูปจากเครื่อง',
  blocked: 'หน้านี้เปิดกล้องสดไม่ได้<br>กดปุ่มถ่ายเพื่อใช้กล้องของเครื่องแทน',
  none: 'ไม่พบกล้องในเครื่องนี้<br>เลือกรูปจากเครื่องแทนได้',
  busy: 'กล้องถูกแอปอื่นใช้อยู่<br>ปิดแอปนั้นแล้วลองอีกครั้ง'
};
let opts = null, stream = null, track = null, state = 'off', torch = false, hasTorch = false;
let photos = [], picked = -1, retake = -1, timer = 0, streak = 0, session = 0;

/* ---------- เปิด ปิด และสิทธิ์ ---------- */
const framed = () => { try { return window.self !== window.top; } catch (e) { return true; } };
const policyBlocks = () => {
  const p = document.permissionsPolicy || document.featurePolicy;
  return p && p.allowsFeature ? !p.allowsFeature('camera') : framed();
};
async function start() {
  const mine = ++session;
  stop(); set('starting');
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return set('blocked');
  try {
    const s = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1440 } } });
    if (mine !== session || $('camera').hidden) { s.getTracks().forEach((t) => t.stop()); return; }
    stream = s; track = s.getVideoTracks()[0];
    hasTorch = !!(track.getCapabilities && track.getCapabilities().torch);
    track.addEventListener('ended', () => { if (track && mine === session) { stop(); set('busy'); } });
    $('cam-video').srcObject = s;
    await $('cam-video').play().catch(() => {});
    if (mine !== session) return;
    set('live'); streak = 0; timer = setInterval(look, 300);
  } catch (e) {
    if (mine !== session) return;
    const n = e && e.name;
    set(n === 'NotFoundError' || n === 'OverconstrainedError' ? 'none' : n === 'NotReadableError' || n === 'AbortError' ? 'busy' : policyBlocks() ? 'blocked' : 'denied');
  }
}
function stop() {
  clearInterval(timer); timer = 0; torch = false; hasTorch = false;
  if (stream) stream.getTracks().forEach((t) => t.stop());
  stream = track = null; $('cam-video').srcObject = null;
}
function set(s) { state = s; draw(); }

async function flash() {
  if (!hasTorch) return;
  try { await track.applyConstraints({ advanced: [{ torch: !torch }] }); torch = !torch; } catch (e) { hasTorch = false; }
  draw();
}

/* ---------- ช่วยเล็ง: ดูความสว่าง และหาแผ่นสว่างที่อยู่ในกรอบครบทั้งใบ ---------- */
const eye = document.createElement('canvas'); eye.width = 60; eye.height = 80;
const pen = eye.getContext('2d', { willReadFrequently: true });
function look() {
  const v = $('cam-video'); if (state !== 'live' || !v.videoWidth) return;
  const box = v.getBoundingClientRect(), f = $('cam-frame').getBoundingClientRect();
  const k = Math.max(box.width / v.videoWidth, box.height / v.videoHeight);           // object-fit: cover
  const ox = (v.videoWidth - box.width / k) / 2, oy = (v.videoHeight - box.height / k) / 2;
  pen.drawImage(v, ox + (f.left - box.left) / k, oy + (f.top - box.top) / k, f.width / k, f.height / k, 0, 0, 60, 80);
  const found = judge(pen.getImageData(0, 0, 60, 80).data, 60, 80);
  streak = found === 'ready' ? streak + 1 : 0;
  say(found === 'dark' ? (torch ? 'lit' : hasTorch ? 'dark' : 'darkNoFlash') : streak >= 2 ? 'ready' : 'normal');
}
/* ไม่มั่นใจให้ตอบ normal เสมอ */
function judge(px, w, h) {
  const g = new Float32Array(w * h); let mean = 0;
  for (let i = 0; i < g.length; i++) { g[i] = px[i * 4] * .299 + px[i * 4 + 1] * .587 + px[i * 4 + 2] * .114; mean += g[i]; }
  mean /= g.length; if (mean < 40) return 'dark';
  let edge = 0, n = 0, max = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = g[y * w + x]; if (v > max) max = v; if (x < 2 || y < 2 || x >= w - 2 || y >= h - 2) { edge += v; n++; } }
  edge /= n; if (max - edge < 50) return 'normal';
  const cut = (max + edge) / 2; let l = w, r = -1, t = h, b = -1, on = 0;
  const rows = new Array(h).fill(0), cols = new Array(w).fill(0);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (g[y * w + x] > cut) { rows[y]++; cols[x]++; }
  rows.forEach((c, y) => { if (c > w * .3) { t = Math.min(t, y); b = y; } });
  cols.forEach((c, x) => { if (c > h * .3) { l = Math.min(l, x); r = x; } });
  if (r < 0 || b < 0) return 'normal';
  for (let y = t; y <= b; y++) for (let x = l; x <= r; x++) if (g[y * w + x] > cut) on++;
  const bw = r - l + 1, bh = b - t + 1, inside = l >= 1 && t >= 1 && r <= w - 2 && b <= h - 2;
  return inside && bw > w * .45 && bh > h * .5 && on / (bw * bh) > .7 ? 'ready' : 'normal';
}
function say(k) { const p = $('cam-help'); if (p.textContent !== HELP[k]) p.textContent = HELP[k]; }

/* ---------- รูป ---------- */
const add = (blob, name) => {
  const item = { blob, name: name || '', pdf: blob.type === 'application/pdf', url: URL.createObjectURL(blob) };
  if (retake >= 0) { URL.revokeObjectURL(photos[retake].url); photos[retake] = item; picked = retake; retake = -1; }
  else { photos.push(item); picked = photos.length - 1; }
};
function shoot() {
  if (state === 'blocked') return $('cam-native').click();
  const v = $('cam-video'); if (state !== 'live' || !v.videoWidth) return;
  const k = Math.min(1, 2400 / Math.max(v.videoWidth, v.videoHeight)), c = document.createElement('canvas');
  c.width = Math.round(v.videoWidth * k); c.height = Math.round(v.videoHeight * k);
  c.getContext('2d').drawImage(v, 0, 0, c.width, c.height);
  c.toBlob((b) => { if (b && !$('camera').hidden) { add(b); draw(); } }, 'image/jpeg', .92);
}
function clear() { photos.forEach((p) => URL.revokeObjectURL(p.url)); photos = []; picked = retake = -1; }

/* ---------- วาด ---------- */
function draw() {
  const i = opts.icon, n = photos.length, live = state === 'live', stopText = STOP[state];
  $('cam-live').hidden = !!stopText;
  $('cam-flash').innerHTML = i(torch ? 'zap' : 'zap-off', 24);
  $('cam-flash').disabled = !hasTorch; $('cam-flash').setAttribute('aria-pressed', torch);
  $('cam-flash').setAttribute('aria-label', hasTorch ? (torch ? 'ปิดแฟลช' : 'เปิดแฟลช') : 'ใช้แฟลชไม่ได้ในเครื่องนี้');
  $('cam-stop').hidden = !stopText;
  if (stopText) {
    $('cam-stop').innerHTML = `${i('camera', 40)}<p>${stopText}</p>` +
      (state === 'denied' ? '<button class="btn" data-cam="steps">ไปที่การตั้งค่า</button><button class="btn ghost" data-cam="pick">เลือกรูป</button><div id="cam-steps" hidden></div>' : '') +
      (state === 'none' ? '<button class="btn" data-cam="pick">เลือกรูป</button>' : '') +
      (state === 'busy' ? '<button class="btn" data-cam="again">ลองอีกครั้ง</button><button class="btn ghost" data-cam="pick">เลือกรูป</button>' : '');
  }
  if (state === 'starting') $('cam-help').textContent = 'กำลังเปิดกล้อง'; else if (live && retake < 0) say('normal');
  $('cam-shoot').disabled = !(live || state === 'blocked');
  $('cam-shoot').setAttribute('aria-label', retake >= 0 ? `ถ่ายใบที่ ${retake + 1} ใหม่` : 'ถ่ายสลิป');
  $('cam-tray').hidden = !n;
  $('cam-thumbs').innerHTML = photos.map((p, x) => `<button class="thumb" data-cam="choose" data-i="${x}" aria-pressed="${x === picked}" aria-label="ใบที่ ${x + 1}">${p.pdf ? i('file-text', 24) : `<img src="${p.url}" alt="">`}<b>${x + 1}</b></button>`).join('');
  $('cam-retake').textContent = retake >= 0 ? 'ไม่ถ่ายใหม่' : 'ถ่ายใหม่';
  $('cam-retake').setAttribute('aria-label', retake >= 0 ? `ใช้รูปเดิมของใบที่ ${retake + 1}` : `ถ่ายใบที่ ${picked + 1} ใหม่`);
  $('cam-retake').disabled = !(live || state === 'blocked');
  $('cam-note').textContent = retake >= 0 ? `กดถ่ายเพื่อแทนใบที่ ${retake + 1}` : `ใบที่ ${picked + 1}`;
  $('cam-done').hidden = !n; $('cam-done').textContent = `ตรวจ ${n} ใบ`;
  const cur = $('cam-thumbs').children[picked]; if (cur) $('cam-thumbs').scrollLeft = cur.offsetLeft - 80;
}

/* ---------- ปุ่ม ---------- */
const STEPS = `<p><b>iPhone (Safari)</b> แตะปุ่มเมนูข้างที่อยู่เว็บ เลือกตั้งค่าเว็บไซต์ แล้วอนุญาตกล้อง</p><p><b>Android (Chrome)</b> แตะไอคอนหน้าที่อยู่เว็บ เลือกสิทธิ์ แล้วเปิดกล้อง</p><button class="btn" data-cam="again">เปิดสิทธิ์แล้ว ลองอีกครั้ง</button>`;
const shut = () => { session++; stop(); $('camera').hidden = true; $('app').inert = false; if ($('cam-ask').open) $('cam-ask').close(); };
const leave = () => { shut(); clear(); opts.onClose(); };
const on = {
  close: () => { if (!photos.length) return leave(); $('cam-ask-title').textContent = `ทิ้งรูป ${photos.length} ใบ?`; $('cam-ask').showModal(); },
  stay: () => $('cam-ask').close(),
  discard: leave,
  flash, shoot, again: start,
  steps: () => { const s = $('cam-steps'); s.hidden = false; s.innerHTML = STEPS; s.scrollIntoView({ block: 'nearest' }); },
  pick: () => $('cam-file').click(),
  choose: (b) => { picked = Number(b.dataset.i); if (retake >= 0) retake = picked; draw(); },
  retake: () => { retake = retake >= 0 ? -1 : picked; draw(); if (retake >= 0 && state === 'blocked') $('cam-native').click(); },
  done: () => { const list = photos; shut(); opts.onDone(list); }
};
$('camera').addEventListener('click', (e) => { const b = e.target.closest('[data-cam]'); if (b) on[b.dataset.cam](b); });
$('camera').addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('cam-ask').open) { e.preventDefault(); on.close(); } });
$('cam-file').addEventListener('change', (e) => { retake = -1; for (const f of e.target.files) if (f.type.startsWith('image/')) add(f, f.name); e.target.value = ''; draw(); });
$('cam-native').addEventListener('change', (e) => { const f = e.target.files[0]; if (f && f.type.startsWith('image/')) add(f, f.name); e.target.value = ''; draw(); });
document.addEventListener('visibilitychange', () => {
  if ($('camera').hidden) return;
  if (document.hidden && state === 'live') { session++; stop(); state = 'paused'; } else if (!document.hidden && state === 'paused') start();
});

window.SlipCamera = {
  /* photos: รูปที่ถ่ายไว้แล้ว (กลับมาจากหน้าตรวจสลิป) */
  open(o) { opts = o; photos = o.photos || []; picked = photos.length - 1; retake = -1; $('camera').hidden = false; $('app').inert = true; $('camera').focus({ preventScroll: true }); start(); },
  judge
};
}
