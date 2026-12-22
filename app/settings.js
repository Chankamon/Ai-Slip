'use strict';
/* หน้างบ หน้าตั้งค่า และล็อกแอป
   PIN เป็นตัวกันคนหยิบเครื่องไปเปิดดู เก็บเฉพาะค่าที่แปลงแล้ว (PBKDF2) ไม่เก็บตัวเลข
   ข้อมูลในเครื่องไม่ได้เข้ารหัสด้วย PIN */
{
const $ = (id) => document.getElementById(id);
const KEY = 'slip-today:lock', TRIES = 5, WAIT = 30, LEN = 6, CODE = 8;
const b64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))), raw = (t) => Uint8Array.from(atob(t), (c) => c.charCodeAt(0));
const can = !!(window.crypto && crypto.subtle);
async function digest(text, salt) {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(text), 'PBKDF2', false, ['deriveBits']);
  return b64(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: raw(salt), iterations: 200000 }, k, 256));
}
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } };
const write = (v) => { try { if (v) localStorage.setItem(KEY, JSON.stringify(v)); else localStorage.removeItem(KEY); return true; } catch (e) { return false; } };

/* สแกนใบหน้า ลายนิ้วมือ หรือรหัสของเครื่อง ผ่านระบบของเครื่อง (WebAuthn) */
const allowed = () => { if (window.self === window.top) return true; const p = document.permissionsPolicy || document.featurePolicy; return !!(p && p.allowsFeature && p.allowsFeature('publickey-credentials-get') && p.allowsFeature('publickey-credentials-create')); };
const bioReady = (async () => { try { return !!window.PublicKeyCredential && allowed() && await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable(); } catch (e) { return false; } })();
const random = (n) => crypto.getRandomValues(new Uint8Array(n));
async function enroll() {
  const c = await navigator.credentials.create({ publicKey: { challenge: random(32), rp: { name: 'สลิปวันนี้' }, user: { id: random(16), name: 'slip-today', displayName: 'สลิปวันนี้' }, pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }], authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required' }, timeout: 60000 } });
  return b64(c.rawId);
}
const verify = (id) => navigator.credentials.get({ publicKey: { challenge: random(32), allowCredentials: [{ type: 'public-key', id: raw(id) }], userVerification: 'required', timeout: 60000 } });

function create(app) {
  const { db, icon, money, whole, status, bar, totals, today, shift, weekStart, parse, key, flag, ask, draw } = app;
  const NAME = { day: 'วัน', week: 'สัปดาห์', month: 'เดือน' };

  /* ---------- หน้างบ ---------- */
  function budgetView() {
    const now = today(), t = totals(now), end = { day: now, week: shift(weekStart(now), 6), month: key(new Date(Date.UTC(+now.slice(0, 4), +now.slice(5, 7), 0))) };
    return `<div><h1>งบ</h1><p class="muted">ตั้งแยกกันได้ทั้งวัน สัปดาห์ และเดือน</p></div>${Object.keys(NAME).map((p) => {
      const b = db.budgets[p], spent = t[p], s = b ? status(spent, b) : null, left = Math.round((parse(end[p]) - parse(now)) / 864e5);
      return `<section class="purse ${s ? s.tone : ''}"><header><h2>งบ${NAME[p]}</h2>${b ? `<button class="btn text" data-do="set-budget" data-arg="${p}" aria-label="แก้งบ${NAME[p]}">แก้ไข</button>` : ''}</header>
      ${b ? `<p><b class="big-num">${whole(b)}</b> บาท</p>${bar(p, s)}<p class="left"><span class="state">${s.tone === 'over' ? s.left : [s.near, s.left + ' บาท'].filter(Boolean).join(' · ')}</span><span class="muted">ใช้ ${money(spent)}</span></p>${left > 0 && spent < b ? `<p class="pace">อีก ${left} วัน ใช้ได้เฉลี่ยวันละ ${money(Math.floor((b - spent) / left))} บาท</p>` : ''}`
        : `<p>ใช้ไป ${money(spent)} บาท ยังไม่ได้ตั้งงบ</p><button class="btn" data-do="set-budget" data-arg="${p}">ตั้งงบ</button>`}</section>`;
    }).join('')}`;
  }

  /* ---------- หน้าตั้งค่า ---------- */
  let st = null, clock = 0, left = 0, bioOk = false; bioReady.then((v) => { bioOk = v; if (app.screen() === 'settings') draw(); if (v && st && st.mode === 'unlock' && !st.digits) { paint(); useBio(); } });
  const THEMES = [['', 'ตามเครื่อง'], ['light', 'สว่าง'], ['dark', 'มืด']];
  /* ---------- Claude API key ของผู้ใช้ (ไม่แสดงเมื่อเปิดผ่าน claude.ai เพราะใช้บัญชี Claude อยู่แล้ว) ---------- */
  let keyNote = null, keyBusy = false, keyDraft = ''; // { tone: 'good' | 'bad' | 'muted', text }
  const SAID = { ok: ['good', 'คีย์ใช้ได้ พร้อมอ่านสลิป'], bad_key: ['bad', 'คีย์ไม่ถูกต้อง หมดอายุ หรือถูกลบแล้ว'], rate_limited: ['muted', 'Claude ไม่ว่างตอนนี้ ลองตรวจอีกครั้งภายหลัง'], offline: ['muted', 'ตรวจคีย์ไม่ได้ตอนนี้ ตรวจอินเทอร์เน็ตแล้วลองใหม่'], other: ['muted', 'ตรวจคีย์ไม่ได้ตอนนี้ ลองใหม่ภายหลัง'] };
  const tail = (k) => 'sk-ant-•••• ' + k.slice(-4);
  function keyView() {
    if (SlipReader.hosted) return '';
    const k = SlipReader.userKey(), note = keyNote ? `<p class="small ${keyNote.tone === 'bad' ? 'redtext' : keyNote.tone === 'good' ? 'goodtext' : 'muted'}" id="key-note" role="status">${keyNote.text}</p>` : '<p id="key-note" role="status" hidden></p>';
    const about = `<p class="small muted">ใช้รุ่น Claude Sonnet 5.5 อ่านรูปสลิป · คีย์เก็บในเครื่องนี้ และส่งไปที่ api.anthropic.com เท่านั้น · ค่าอ่านคิดกับบัญชีของคุณ ควรตั้งวงเงินใน Claude Console</p>`;
    if (k) return `<section class="group"><h2>อ่านสลิปด้วย Claude</h2><div class="card words"><p class="keyline"><span>Claude API key</span><b class="mono">${tail(k)}</b></p>${note}${about}
      <div class="pair"><button class="btn" data-do="key-test"${keyBusy ? ' disabled' : ''}>${keyBusy ? 'กำลังตรวจ…' : 'ตรวจคีย์'}</button><button class="btn text redtext" data-do="key-drop">ลบคีย์</button></div></div></section>`;
    return `<section class="group"><h2>อ่านสลิปด้วย Claude</h2><form class="card words" id="key-form" novalidate><label for="api-key">Claude API key</label>
      <div class="box${keyNote && keyNote.tone === 'bad' ? ' badbox' : ''}"><input id="api-key" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" value="${keyDraft.replace(/[&"<>]/g, (c) => `&#${c.charCodeAt(0)};`)}" placeholder="sk-ant-…" aria-describedby="key-note key-about"${keyBusy ? ' disabled' : ''}></div>${note}
      <div id="key-about">${about}<p class="small muted">ยังไม่มีคีย์ สร้างได้ที่ <a href="https://platform.claude.com/settings/keys" target="_blank" rel="noopener">platform.claude.com</a> ถ้าไม่ใส่ แอปยังใช้ได้ แต่ต้องจดยอดเอง</p></div>
      <button class="btn primary" type="submit"${keyBusy ? ' disabled' : ''}>${keyBusy ? 'กำลังตรวจคีย์…' : 'บันทึกคีย์'}</button></form></section>`;
  }
  async function saveKey(ev) {
    ev.preventDefault(); if (keyBusy) return;
    const v = $('api-key').value.trim(); keyDraft = v;
    if (!v) keyNote = { tone: 'bad', text: 'ใส่คีย์ก่อน' };
    else if (/^sk-(proj-|svcacct-)?(?!ant-)/.test(v)) keyNote = { tone: 'bad', text: 'นี่เป็นคีย์ของ OpenAI แอปนี้ใช้คีย์ของ Claude ซึ่งขึ้นต้นด้วย sk-ant-' };
    else if (!/^sk-ant-[A-Za-z0-9_-]{20,}$/.test(v)) keyNote = { tone: 'bad', text: 'คีย์ของ Claude ขึ้นต้นด้วย sk-ant- ตรวจว่าคัดลอกมาครบ' };
    else {
      keyBusy = true; keyNote = null; draw();
      const r = await SlipReader.checkKey(v);
      keyBusy = false;
      if (r === 'bad_key') keyNote = { tone: 'bad', text: SAID.bad_key[1] + ' ยังไม่ได้บันทึก' };
      else { app.flag('apikey', v); keyDraft = ''; keyNote = r === 'ok' ? { tone: 'good', text: SAID.ok[1] } : { tone: 'muted', text: 'บันทึกแล้ว แต่' + SAID[r][1].replace('ตรวจคีย์', 'ยังตรวจคีย์') }; }
    }
    draw(); const f = $('api-key') || document.querySelector('[data-do=key-test]'); if (f) f.focus();
  }
  async function testKey() {
    keyBusy = true; keyNote = null; draw();
    const r = await SlipReader.checkKey(SlipReader.userKey()); keyBusy = false;
    keyNote = { tone: SAID[r][0], text: SAID[r][1] }; draw(); const b = document.querySelector('[data-do=key-test]'); if (b) b.focus();
  }
  async function dropKey() {
    if (!await app.ask('ลบคีย์ออกจากเครื่องนี้?', 'หลังลบ แอปจะอ่านสลิปไม่ได้จนกว่าจะใส่คีย์ใหม่ คีย์ยังใช้ได้ในบัญชี Claude ของคุณ ถ้าคิดว่าคีย์หลุด ให้ลบใน Claude Console ด้วย', 'ลบคีย์', 'ยกเลิก', true)) return;
    app.flag('apikey', ''); keyNote = { tone: 'muted', text: 'ลบคีย์แล้ว' }; draw(); const i = $('api-key'); if (i) i.focus();
  }
  function settingsView() {
    const lock = read(), on = flag('claude') === '1', theme = flag('theme') || '';
    const flip = (id, title, note, checked, off) => `<label class="flip"><span>${title}<small>${note}</small></span><input type="checkbox" role="switch" id="${id}"${checked ? ' checked' : ''}${off ? ' disabled' : ''}></label>`;
    return `<div class="back"><button class="icon" data-do="go" data-arg="today" aria-label="กลับหน้าวันนี้">${icon('chevron-left')}</button><h1>ตั้งค่า</h1></div>
    ${keyView()}
    <section class="group"><h2>ล็อกแอป</h2><div class="card">${flip('set-pin', 'ล็อกด้วย PIN', can ? 'ถามรหัส 6 หลักทุกครั้งที่เปิดแอป' : 'ใช้ได้เมื่อเปิดแอปผ่าน https', !!lock, !can)}
      ${flip('set-bio', 'สแกนใบหน้าหรือลายนิ้วมือ', !bioOk ? 'หน้านี้หรือเครื่องนี้ใช้ไม่ได้' : lock ? 'ใช้แทนการใส่ PIN' : 'ตั้ง PIN ก่อนจึงเปิดได้', !!(lock && lock.bio && bioOk), !lock || !bioOk)}</div>
      ${lock ? '<div class="pair ends"><button class="btn" data-do="change-pin">เปลี่ยน PIN</button><button class="btn" data-do="lock-now">ล็อกตอนนี้</button></div>' : ''}</section>
    <section class="group"><h2 id="theme-name">ธีม</h2><fieldset class="switch" aria-labelledby="theme-name">${THEMES.map(([v, t]) => `<label><input type="radio" name="theme" value="${v}"${v === theme ? ' checked' : ''}><span>${t}</span></label>`).join('')}</fieldset></section>
    <section class="group"><h2>ข้อมูลเก็บที่ไหน</h2><div class="card words"><p><strong>เก็บในเครื่องนี้เท่านั้น</strong> ทั้งรายการ รูปสลิป งบ PIN${SlipReader.hosted ? '' : ' และ API key'}</p>
      <p>${on ? 'รูปสลิปที่เพิ่มใหม่จะถูกส่งให้ Claude อ่าน' : 'แอปจะถามก่อนส่งรูปสลิปให้ Claude อ่าน'}</p>${on ? '<button class="btn" data-do="stop-claude">เลิกส่งรูปให้ Claude</button>' : ''}
      <p>ถ้าลบแอป ล้างข้อมูลเบราว์เซอร์ เปลี่ยนเครื่อง หรือเครื่องหาย ข้อมูลจะหายไปด้วยและ<span class="nb">กู้คืนไม่ได้</span></p>
      <p>PIN กันคนอื่นเปิดแอปดู แต่ไม่ได้เข้ารหัสข้อมูลในเครื่อง${SlipReader.hosted ? '' : ' ถ้าใส่ API key ไว้ ควรตั้ง PIN และอย่าใส่คีย์ในเครื่องที่ใช้ร่วมกับคนอื่น'}</p>
      <p>การสแกนใบหน้าหรือลายนิ้วมือใช้ระบบของเครื่อง แอปไม่ได้เก็บใบหน้าหรือลายนิ้วมือ</p></div></section>
    ${app.sample() ? '<section class="group"><h2>ข้อมูลตัวอย่าง</h2><button class="btn" data-do="drop-sample">ลบข้อมูลตัวอย่าง เริ่มใช้จริง</button></section>' : ''}
    <button class="btn text" data-do="replay">ดูหน้าเปิดแอปครั้งแรกอีกครั้ง</button>
    <img class="logo sun" src="logo/logo-on-light.svg" alt="สลิปวันนี้" width="134" height="45"><img class="logo night" src="logo/logo-on-dark.svg" alt="สลิปวันนี้" width="134" height="45">`;
  }
  async function change(ev) {
    const t = ev.target;
    if (t.name === 'theme') { flag('theme', t.value); window.slipTheme(); return; }
    if (t.id === 'set-pin') { t.checked = !t.checked; open(read() ? 'off' : 'set'); }
    if (t.id === 'set-bio') {
      const lock = read(); if (!lock) return;
      if (lock.bio) { delete lock.bio; write(lock); return draw(); }
      t.disabled = true; try { lock.bio = await enroll(); write(lock); } catch (e) { /* ผู้ใช้ยกเลิก */ } draw();
    }
  }

  /* ---------- แผงใส่ PIN ---------- */
  const TITLE = { unlock: 'ใส่ PIN', set: 'ตั้ง PIN 6 หลัก', confirm: 'ใส่ PIN อีกครั้ง', off: 'ใส่ PIN เพื่อปิดล็อก', change: 'ใส่ PIN เดิม', code: 'ใส่รหัสกู้คืน 8 หลัก' };
  const size = () => st.mode === 'code' ? CODE : LEN;
  const must = () => !!st && st.gate; // กำลังล็อก ปิดแผงไม่ได้
  const FACE = '<path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/><path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><path d="M9 9h.01"/><path d="M15 9h.01"/>', DEL = '<path d="M10 5a2 2 0 0 0-1.344.519l-6.328 5.74a1 1 0 0 0 0 1.481l6.328 5.741A2 2 0 0 0 10 19h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2z"/><path d="m12 9 6 6"/><path d="m18 9-6 6"/>';
  const glyph = (p) => `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  function open(mode, gate) {
    st = { mode, gate: !!gate, digits: '', error: '', busy: false }; paint();
    if (!$('pad').open) $('pad').showModal(); hold(); $('pad').focus();
    if (mode === 'unlock' && bioOk && (read() || {}).bio) useBio();
  }
  function shut() { st = null; clearInterval(clock); document.documentElement.classList.remove('locked'); if ($('pad').open) $('pad').close(); if (app.screen() === 'settings') draw(); }
  function paint() {
    const d = $('pad'), lock = read() || {}, waiting = lock.until > Date.now() && ['unlock', 'off', 'change', 'code'].includes(st.mode);
    d.setAttribute('aria-label', TITLE[st.mode] || 'ล็อกแอป');
    if (st.mode === 'note') { d.innerHTML = `<div class="padtext"><h1>จดรหัสกู้คืนไว้</h1><p>ถ้าลืม PIN ใช้รหัสนี้ตั้ง PIN ใหม่ได้ เก็บไว้<span class="nb">นอกเครื่องนี้</span> แอปจะไม่แสดงรหัสนี้อีก</p><p class="recovery">${st.code.slice(0, 4)} ${st.code.slice(4)}</p></div><div class="padfoot"><button class="btn primary" data-pad="noted">จดแล้ว</button>${must() ? "" : `<button class="btn" data-pad="cancel">ยกเลิก</button>`}</div>`; return; }
    if (st.mode === 'forgot') { d.innerHTML = `<div class="padtext"><h1>ลืม PIN</h1><p>เลือกวิธียืนยัน แล้วตั้ง PIN ใหม่ รายการและรูปสลิปทั้งหมดยังอยู่</p></div><div class="padfoot">${lock.bio && bioOk ? '<button class="btn primary" data-pad="device">ยืนยันด้วยระบบของเครื่อง</button>' : ''}<button class="btn${lock.bio && bioOk ? '' : ' primary'}" data-pad="code">ใส่รหัสกู้คืน</button><button class="btn" data-pad="back">กลับไปใส่ PIN</button><button class="btn text redtext" data-pad="wipe">ไม่มีรหัสกู้คืน ล้างข้อมูลแล้วเริ่มใหม่</button></div>`; return; }
    const n = size(), note = waiting ? `ใส่ผิดหลายครั้ง รออีก ${Math.ceil((lock.until - Date.now()) / 1000)} วินาที` : st.error || (st.mode === 'unlock' ? 'สลิปวันนี้ล็อกอยู่' : '');
    d.innerHTML = `<div class="padtop">${must() && st.mode !== 'code' ? '' : `<button class="icon" data-pad="${st.mode === 'code' ? 'back' : 'cancel'}" aria-label="ยกเลิก">${icon('chevron-left')}</button>`}</div>
      <div class="padtext">${st.mode === 'unlock' ? '<img src="logo/app-icon.svg" alt="" width="72" height="72">' : ''}<h1>${TITLE[st.mode]}</h1><p class="${waiting || st.error ? 'redtext' : 'muted'}" role="status">${note}</p></div>
      <div class="dots" role="img" aria-label="ใส่แล้ว ${st.digits.length} จาก ${n} หลัก">${Array.from({ length: n }, (_, i) => `<i${i < st.digits.length ? ' class="on"' : ''}></i>`).join('')}</div>
      <div class="keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((k) => `<button data-key="${k}"${waiting ? ' disabled' : ''}>${k}</button>`).join('')}${st.mode === 'unlock' && lock.bio && bioOk ? `<button data-pad="bio" aria-label="สแกนใบหน้าหรือลายนิ้วมือ">${glyph(FACE)}</button>` : '<span></span>'}<button data-key="0"${waiting ? ' disabled' : ''}>0</button><button data-pad="del" aria-label="ลบตัวสุดท้าย">${glyph(DEL)}</button></div>
      <div class="padend">${st.mode === 'unlock' ? '<button class="btn text" data-pad="forgot">ลืม PIN</button>' : ''}</div>`;
  }
  const say = (error) => { st.digits = ''; st.error = error; st.busy = false; paint(); };
  function hold() { // นับถอยหลังเมื่อใส่ผิดครบ
    clearInterval(clock); const lock = read(); if (!lock || !(lock.until > Date.now())) return;
    clock = setInterval(() => { const l = read() || {}; if (!st) return clearInterval(clock); if (!(l.until > Date.now())) clearInterval(clock); if (!['note', 'forgot'].includes(st.mode)) paint(); }, 1000);
  }
  async function matches(field) {
    const lock = read(); if (!lock) return true; const me = st, ok = await digest(st.digits, lock.salt) === lock[field]; if (st !== me) return null;
    if (ok) { lock.fails = 0; delete lock.until; write(lock); return true; }
    lock.fails = (lock.fails || 0) + 1; if (lock.fails >= TRIES) { lock.fails = 0; lock.until = Date.now() + WAIT * 1000; } write(lock); hold(); return false;
  }
  async function press(k) {
    const lock = read() || {}; if (!st || st.busy || !TITLE[st.mode] || lock.until > Date.now() && !['set', 'confirm'].includes(st.mode)) return;
    st.digits += k; st.error = ''; const focus = document.activeElement && document.activeElement.dataset.key; paint(); if (focus) { const b = $('pad').querySelector(`[data-key="${focus}"]`); if (b) b.focus(); }
    if (st.digits.length < size()) return;
    st.busy = true;
    if (st.mode === 'set') { st.first = st.digits; st.mode = 'confirm'; return say(''); }
    if (st.mode === 'confirm') {
      if (st.digits !== st.first) { st.mode = 'set'; return say('PIN ไม่ตรงกัน ตั้งใหม่อีกครั้ง'); }
      st.code = Array.from(random(CODE), (x) => x % 10).join(''); st.mode = 'note'; st.busy = false; paint(); $('pad').querySelector('button').focus(); return;
    }
    const ok = await matches(st.mode === 'code' ? 'code' : 'pin'); if (ok === null) return;
    if (!ok) return say(st.mode === 'code' ? 'รหัสไม่ถูก ลองอีกครั้ง' : 'PIN ไม่ถูก ลองอีกครั้ง');
    if (st.mode === 'unlock') return shut();
    if (st.mode === 'off') { write(null); return shut(); }
    st.mode = 'set'; say('');
  }
  async function noted() {
    const old = read() || {}, salt = b64(random(16)), me = st; if (st.busy) return; st.busy = true;
    const next = { salt, pin: await digest(st.first, salt), code: await digest(st.code, salt), fails: 0 }; if (st !== me) return; if (old.bio) next.bio = old.bio;
    const ok = write(next); shut(); if (!ok) ask('เปิดล็อกไม่สำเร็จ', 'เครื่องนี้ไม่ให้แอปเก็บข้อมูล', 'ตกลง', 'ปิด');
  }
  async function useBio(then) {
    const lock = read(), me = st; if (!lock || !lock.bio || st.busy) return; st.busy = true;
    try { await verify(lock.bio); if (st === me) { lock.fails = 0; delete lock.until; write(lock); if (then) { st.mode = 'set'; say(''); } else shut(); } } catch (e) { if (st === me) { st.busy = false; } }
  }
  async function wipe() {
    if (!await ask('ล้างข้อมูลทั้งหมด?', 'รายการ รูปสลิป งบ และ PIN ในเครื่องนี้จะถูกลบและกู้คืนไม่ได้', 'ล้างข้อมูล', 'ยกเลิก', true)) return;
    write(null); shut(); app.wipe();
  }
  const cancel = () => { if (!must()) shut(); };
  const pad = { cancel, noted, wipe, forgot: () => { st.mode = 'forgot'; paint(); $('pad').querySelector('button').focus(); }, code: () => { st.mode = 'code'; say(''); }, back: () => { st.mode = 'unlock'; say(''); }, bio: () => useBio(), device: () => useBio(true), del: () => { if (!st.busy) { st.digits = st.digits.slice(0, -1); st.error = ''; paint(); } } };
  $('pad').addEventListener('click', (ev) => { const b = ev.target.closest('button'); if (!b || !st) return; if (b.dataset.key) press(b.dataset.key); else if (b.dataset.pad) pad[b.dataset.pad](); });
  $('pad').addEventListener('keydown', (ev) => { if (!st) return; if (/^\d$/.test(ev.key)) press(ev.key); else if (ev.key === 'Backspace' && TITLE[st.mode]) pad.del(); });
  $('pad').addEventListener('cancel', (ev) => { ev.preventDefault(); cancel(); });
  $('pad').addEventListener('close', () => { if (must()) $('pad').showModal(); });

  const lockNow = () => { if (read() && !must()) { document.documentElement.classList.add('locked'); open('unlock', true); } };
  /* ออกจากแอปเกิน 1 นาทีแล้วกลับมา ให้ใส่ PIN ใหม่ */
  document.addEventListener('visibilitychange', () => { if (document.hidden) left = Date.now(); else if (left && Date.now() - left > 60000) lockNow(); });
  return { budgetView, settingsView, change, lockNow, act: { 'change-pin': () => open('change'), 'lock-now': lockNow, 'key-test': testKey, 'key-drop': dropKey }, saveKey };
}
window.SlipSettings = { create };
}
