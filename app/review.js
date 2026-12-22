'use strict';
/* หน้า 3: ตรวจสลิปทีละใบ และหน้าจดเอง (ใช้ช่องกรอกชุดเดียวกัน)
   SlipReview.create(app) รับเครื่องมือกลางจาก app.js */
{
const $ = (id) => document.getElementById(id);
const WHY = {
  unreadable: ['อ่านสลิปไม่ได้', 'ถ่ายใหม่ หรือจดเอง', 'retake'],
  not_slip: ['ไม่พบสลิปในรูปนี้', 'เลือกรูปอื่น', 'repick'],
  multiple: ['มีหลายใบในรูปเดียว', 'ถ่ายทีละใบ', 'retake'],
  offline: ['ไม่มีอินเทอร์เน็ต', 'เก็บรูปไว้ในเครื่องแล้ว ลองใหม่หรือจดเอง', 'read-again'],
  image: ['เปิดรูปนี้ไม่ได้', 'ลองบันทึกเป็น JPG หรือ PNG แล้วเลือกใหม่', 'repick'],
  image_rejected: ['ส่งรูปนี้ให้อ่านไม่ได้', 'ดูจากรูปแล้วจดเองได้'],
  pdf: ['เปิด PDF นี้ไม่ได้', 'ลองถ่ายภาพหน้าจอของไฟล์แล้วเลือกใหม่', 'repick'],
  locked: ['PDF นี้มีรหัสผ่าน', 'เปิดไฟล์ด้วยรหัส ถ่ายภาพหน้าจอ แล้วเลือกใหม่', 'repick'],
  refused: ['Claude อ่านรูปนี้ให้ไม่ได้', 'ดูจากรูปแล้วจดเองได้'],
  rate_limited: ['ใช้ Claude ถึงขีดจำกัดแล้ว', 'รอสักพักแล้วอ่านอีกครั้ง หรือจดเอง', 'read-again'],
  session_expired: ['ต้องเข้าสู่ระบบ Claude ใหม่', 'เข้าสู่ระบบแล้วอ่านอีกครั้ง หรือจดเอง', 'read-again'],
  bad_key: ['คีย์ Claude ใช้ไม่ได้', 'คีย์อาจผิด หมดอายุ หรือถูกลบ แก้ได้ในหน้าตั้งค่า หรือจดเอง'],
  no_credit: ['เครดิต Claude API หมด', 'เติมเครดิตใน Claude Console แล้วอ่านอีกครั้ง หรือจดเอง', 'read-again'],
  other: ['อ่านไม่สำเร็จ', 'การเชื่อมต่ออาจมีปัญหา อ่านอีกครั้งหรือจดเอง', 'read-again']
};
const AGAIN = ['rate_limited', 'session_expired', 'offline', 'other', 'no_credit'];
const BUTTON = { retake: ['camera', 'ถ่ายใหม่'], repick: ['upload', 'เลือกรูปอื่น'], 'read-again': ['', 'ลองใหม่'] };
const OFF = ['unavailable', 'not_granted', 'sampling_disabled', 'not_declared', 'capability_disabled', 'capability_removed', 'images_unavailable'];

function create(app) {
  const { esc, icon, money, whole, toSatang, CATS, parse, MONTHS } = app;
  let slips = [], at = 0, saved = [], run = 0, off = '', reading = false, pageUrls = [];
  const cur = () => slips[at];
  const thaiDate = (k) => k ? parse(k).getUTCDate() + ' ' + MONTHS[parse(k).getUTCMonth()] + ' ' + (parse(k).getUTCFullYear() + 543) : '';
  const blank = () => ({ amount: '', payee: '', date: '', time: '', ref: '', category: 'other', counts: '', fee: 0, self: false, type: null, raw: '', check: {}, error: {} });

  /* ---------- คิวอ่าน ครั้งละ 2 ใบ ---------- */
  function pump() {
    while (slips.filter((s) => s.busy).length < 2) { const s = slips.find((x) => x.state === 'wait' && !x.busy); if (!s) break; work(s); }
  }
  async function work(s) {
    const mine = run; s.busy = true; s.stop = new AbortController(); const stop = s.stop;
    const live = () => mine === run && s.stop === stop && s.state === 'wait';
    try {
      if (!s.pages) {
        s.pages = await SlipReader.prepare(s.blob, s.pdf);
        if (mine !== run) return;
        if (s.pdf) { s.url = URL.createObjectURL(s.pages[0]); s.thumb = true; paintThumb(s); }
      }
      if (live()) {
        if (off) toForm(s); else fill(s, await SlipReader.read(s.pages, app.realToday(), stop.signal), live);
      }
    } catch (e) {
      if (!live()) return;
      const code = e && e.code;
      if (code === 'offline') { // เน็ตหลุด: หยุดทั้งคิว เก็บรูปที่ยังไม่ได้อ่านไว้ในเครื่อง
        for (const x of slips.slice(at)) if (x.state === 'wait') { x.state = 'stop'; x.why = 'offline'; if (x !== s) { if (x.stop) x.stop.abort(); x.stop = null; x.busy = false; } if (!x.pid) { x.pid = app.newId(); app.keepPending(x.pid, { blob: x.blob, name: x.name, pdf: x.pdf }); } }
        if (s !== cur() && cur().state === 'stop') app.draw();
        return;
      }
      if (OFF.includes(code)) { off = SlipReader.hosted ? 'ให้ Claude อ่านไม่ได้ในตอนนี้ ดูจากรูปแล้วกรอกเองได้' : 'ยังอ่านสลิปไม่ได้ ใส่ Claude API key ในหน้าตั้งค่าก่อน หรือดูจากรูปแล้วกรอกเอง'; toForm(s); }
      else { s.state = 'stop'; s.why = WHY[code] ? code : 'other'; }
    } finally {
      if (mine === run && s.stop === stop) { s.busy = false; settle(s); pump(); }
    }
  }
  function fill(s, r, live) {
    if (!live()) return;
    if (r.status !== 'ok') { s.state = 'stop'; s.why = r.status; return; }
    const f = s.form = Object.assign(blank(), { amount: r.amount ? ((r.amount + r.fee) / 100).toFixed(2) : '', payee: r.payee || '', date: r.date || '', time: r.time || '', ref: r.ref || '', category: r.category, fee: r.amount ? r.fee : 0, self: r.self, type: r.type, raw: r.raw, check: { ...r.check } });
    if (!f.amount) f.check.amount = 'อ่านยอดไม่ออก กรอกจากสลิป';
    if (!f.date) f.check.date = 'อ่านวันที่ไม่ออก เลือกจากสลิป';
    if (!f.payee) f.check.payee = f.check.payee || 'อ่านชื่อไม่ออก กรอกจากสลิป';
    if (!f.time) f.check.time = f.check.time || 'ไม่พบเวลา';
    if (s.pages.more) f.more = true;
    const known = f.payee && app.lastCategory(f.payee); if (known) { f.category = known; delete f.check.category; }
    s.state = 'form';
  }
  const toForm = (s) => { s.form = s.form || blank(); s.state = 'form'; };
  const settle = (s) => { if (s === cur() && !s.manual) app.draw(); };
  const paintThumb = (s) => { if (s === cur() && $('slip-thumb')) $('slip-thumb').innerHTML = thumb(s); };
  const thumb = (s) => s.url && (!s.pdf || s.thumb) ? `<img src="${s.url}" alt="">` : icon('file-text', 24);

  /* ---------- หน้าจอ ---------- */
  const warn = (id, t) => `<p class="why" id="${id}">${icon('triangle-alert', 18)}<span>${esc(t)}</span></p>`;
  function field(f, name, label, input, cls = '') {
    const why = f.check[name], bad = f.error[name];
    return `<div class="f ${cls}${why ? ' check' : ''}${bad ? ' bad' : ''}" data-f="${name}"><label for="f-${name}">${label}</label>${input(why || bad ? ` aria-describedby="w-${name}"` : '')}${bad || why ? warn('w-' + name, bad || why) : ''}</div>`;
  }
  const picker = (f, name, type, shown, empty, ic, extra = '') => (d) => `<div class="box pick"><span${shown ? '' : ' class="muted"'}>${shown || empty}</span>${icon(ic)}<input id="f-${name}" type="${type}" value="${esc(f[name])}"${extra}${d}></div>`;
  function form(s) {
    const f = s.form, dup = s.manual ? null : app.findDup(f), money2 = f.amount;
    const notes = [];
    if (off && !s.manual) notes.push(`<p class="tip">${esc(off)}</p>`);
    else if (s.byHand) notes.push('<p class="tip">ดูจากรูปแล้วจดเอง แตะรูปเพื่อขยาย</p>');
    if (f.more) notes.push('<p class="tip">ไฟล์นี้มีมากกว่า 5 หน้า อ่านเฉพาะ 5 หน้าแรก</p>');
    if (f.check.status) notes.push(`<div class="alarm">${icon('triangle-alert')}<p>${esc(f.check.status)}</p></div>`);
    if (f.type === 'bill') notes.push(`<div class="alarm">${icon('triangle-alert')}<p>ใบแจ้งหนี้ ยังไม่เห็นว่าจ่ายแล้ว</p></div>`);
    if (dup) notes.push(`<div class="alarm">${icon('triangle-alert')}<p><b>สลิปนี้อาจซ้ำ</b><br>${esc(dup.name)} ${money(dup.amount)} บาท ${thaiDate(dup.date)}${dup.time ? ' ' + window.slipTime(dup.time) : ''}<br><button type="button" class="btn" data-do="see-dup">ดูรายการเดิม</button></p></div>`);
    return `${notes.join('')}
    ${field(f, 'amount', 'จำนวนเงิน', (d) => `<div class="box big"><input id="f-amount" inputmode="decimal" autocomplete="off" value="${esc(money2)}" placeholder="0.00"${d}><span>บาท</span></div>`)}
${f.fee ? `<p class="fee" id="fee-note">รวมค่าธรรมเนียม ${money(f.fee)} บาท</p>` : ''}
    ${field(f, 'payee', 'จ่ายให้', (d) => `<div class="box"><input id="f-payee" autocomplete="off" maxlength="120" value="${esc(f.payee)}"${d}></div>`)}
    <div class="two">${field(f, 'date', s.manual && !(s.entry && s.entry.source === 'slip') ? 'วันที่' : 'วันที่ในสลิป', picker(f, 'date', 'date', thaiDate(f.date), 'เลือกวันที่', 'calendar', ` max="${app.realToday()}"`))}
    ${field(f, 'time', 'เวลา', (d) => `<button type="button" class="box pick clockbtn" id="f-time" data-do="time-wheel"${d}><span${f.time ? '' : ' class="muted"'}>${f.time ? window.slipTime(f.time) : 'ไม่มี'}</span>${icon('clock')}</button>`)}</div>
    ${s.entry ? field(f, 'ref', 'เลขอ้างอิง', (d) => `<div class="box"><input id="f-ref" class="inbox" autocomplete="off" maxlength="80" value="${esc(f.ref)}" placeholder="ไม่มี"${d}></div>`) : ''}
    <fieldset class="f${f.check.category ? ' check' : ''}" data-f="category"><legend>หมวด</legend><div class="chips">${Object.entries(CATS).map(([id, [name, color, ic]]) => `<label class="chip"><input type="radio" name="category" value="${id}"${f.category === id ? ' checked' : ''}><i style="background:${color}">${icon(ic, 16)}</i>${name}</label>`).join('')}</div>${f.check.category ? warn('w-category', f.check.category) : ''}</fieldset>
    ${f.self ? `<fieldset class="f${f.error.counts ? ' bad' : ''}" data-f="counts"><legend>โอนเข้าบัญชีตัวเอง ไม่นับเป็นรายจ่ายไหม</legend><div class="two even">${[['no', 'ไม่นับ'], ['yes', 'นับเป็นรายจ่าย']].map(([v, t]) => `<label class="chip mid"><input type="radio" name="counts" id="f-counts${v === 'no' ? '' : '-yes'}" value="${v}"${f.counts === v ? ' checked' : ''}>${t}</label>`).join('')}</div>${f.error.counts ? warn('w-counts', f.error.counts) : ''}</fieldset>` : ''}
    <div class="pair ends"><button type="button" class="btn" data-do="${s.manual ? 'close-review' : 'skip-slip'}">${s.manual ? 'ยกเลิก' : 'ไม่บันทึก'}</button><button type="submit" class="btn primary">${s.entry ? 'บันทึกการแก้ไข' : dup ? 'บันทึกอยู่ดี' : 'บันทึกรายจ่าย'}</button></div>`;
  }
  function body(s) {
    if (s.state === 'form') return form(s);
    if (s.state === 'wait') return `<div class="wait" role="status"><h2>กำลังอ่านสลิป${slips.length > 1 ? ` ${at + 1} จาก ${slips.length}` : ''}</h2><p class="small muted">อาจใช้เวลาถึง 1 นาที</p><div class="ghosts" aria-hidden="true"><i></i><i></i><i></i></div></div>
      <div class="pair ends"><button type="button" class="btn" data-do="skip-slip">ไม่บันทึก</button><button type="button" class="btn" data-do="by-hand">จดเองเลย</button></div>`;
    const [title, tip, go] = WHY[s.why];
    return `<div class="wait" role="status">${icon('triangle-alert', 32)}<h2>${title}</h2><p class="muted">${tip}</p></div>
      ${go ? `<button type="button" class="btn primary" data-do="${go}">${BUTTON[go][0] ? icon(BUTTON[go][0]) : ''}${BUTTON[go][1]}</button>` : ''}
      <div class="pair ends"><button type="button" class="btn" data-do="skip-slip">ไม่บันทึก</button><button type="button" class="btn${go ? '' : ' primary'}" data-do="by-hand">จดเอง</button></div>`;
  }
  function view() {
    const s = cur(), n = slips.length;
    const head = `<div class="top"><h1>${s.entry ? 'แก้ไขรายการ' : s.manual ? 'จดเอง' : 'ตรวจสลิป'}</h1><button class="icon" data-do="close-review" aria-label="ปิด">${icon('x', 24)}</button></div>`;
    if (s.manual) return `${head}<form class="paper" id="slip-form" novalidate>${body(s)}</form>`;
    return `${head}<div class="steps"><div aria-hidden="true">${slips.map((_, i) => `<i${i <= at ? ' class="on"' : ''}></i>`).join('')}</div><p class="small muted">ใบที่ ${at + 1} จาก ${n}</p></div>
    <form class="paper" id="slip-form" novalidate>
      <div class="ident"><button type="button" class="mini-slip" id="slip-thumb" data-do="zoom" aria-label="ขยายรูปสลิป">${thumb(s)}</button><div><b>ตรวจแล้วบันทึก</b>${s.state === 'form' ? `<label for="f-ref" class="small muted">เลขอ้างอิง</label><input id="f-ref" autocomplete="off" maxlength="80" value="${esc(s.form.ref)}" placeholder="ไม่มี"${s.form.check.ref ? ' class="check" aria-describedby="w-ref"' : ''}>${s.form.check.ref ? warn('w-ref', s.form.check.ref) : ''}` : ''}</div></div>
      ${body(s)}
    </form>`;
  }

  /* ---------- แก้ไขและบันทึก ---------- */
  function edit(ev) {
    const s = cur(), t = ev.target; if (!s || s.state !== 'form') return;
    const f = s.form, name = t.name === 'category' || t.name === 'counts' ? t.name : (t.id || '').replace('f-', '');
    if (!(name in f)) return;
    if (name === 'time') { const n = t.value.replace(/\D/g, '').slice(0, 4), v = n.length > 2 ? n.slice(0, 2) + '.' + n.slice(2) : n; if (t.value !== v) t.value = v; t.nextElementSibling.hidden = !v; }
    f[name] = name === 'time' ? t.value.replace('.', ':') : t.value; const had = f.check[name] || f.error[name]; delete f.check[name]; delete f.error[name];
    if (name === 'amount' && f.fee) { f.fee = 0; const n = $('fee-note'); if (n) n.remove(); }
    if (had) { const box = t.closest('[data-f]') || t.parentElement; box.classList.remove('check', 'bad'); t.classList.remove('check'); t.removeAttribute('aria-describedby'); const w = $('w-' + name); if (w) w.remove(); }
    if (name === 'date') { const sp = t.parentElement.querySelector('span'), v = name === 'date' ? thaiDate(t.value) : t.value && t.value + ' น.'; sp.textContent = v || (name === 'date' ? 'เลือกวันที่' : 'ไม่มี'); sp.className = v ? '' : 'muted'; }
  }
  /* ตรวจว่าซ้ำอีกครั้งเมื่อแก้ช่องเสร็จ */
  function recheck(ev) {
    const s = cur(); if (!s || s.manual || s.state !== 'form' || !/^f-(amount|payee|date|time|ref)$/.test(ev.target.id)) return;
    const d = app.findDup(s.form), was = !!document.querySelector('#slip-form .primary') && document.querySelector('#slip-form .primary').textContent === 'บันทึกอยู่ดี';
    if (!!d === was) return;
    setTimeout(() => { if (cur() !== s) return; const id = document.activeElement && document.activeElement.id; app.draw(); if (id && $(id)) $(id).focus({ preventScroll: true }); }, 200);
  }
  function submit(ev) {
    ev.preventDefault();
    const s = cur(); if (!s || s.state !== 'form') return;
    const f = s.form, amount = toSatang(f.amount); f.error = {};
    if (!amount) f.error.amount = 'ใส่จำนวนเงินที่มากกว่า 0';
    if (!f.date) f.error.date = 'เลือกวันที่'; else if (f.date > app.realToday()) f.error.date = 'วันที่ต้องไม่เกินวันนี้';
    if (f.time && !/^([01]\d|2[0-3]):[0-5]\d$/.test(f.time)) f.error.time = 'เวลาไม่ถูก เช่น 13.05';
    if (f.self && !f.counts) f.error.counts = 'เลือกว่าจะนับหรือไม่นับ';
    const bad = Object.keys(f.error)[0];
    if (bad) { app.draw(); $('f-' + bad).focus(); return; }
    if (s.entry) {
      const e = s.entry; if (e.amount !== amount) delete e.fee;
      Object.assign(e, { date: f.date, time: f.time || '', name: f.payee.trim() || 'ไม่ได้ใส่ชื่อ', category: f.category, amount });
      if (f.ref.trim()) e.ref = f.ref.trim(); else delete e.ref;
      clear(); return app.edited();
    }
    const e = { id: 'e-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8), date: f.date, time: f.time || '', name: f.payee.trim() || 'ไม่ได้ใส่ชื่อ', category: f.category, amount, source: s.manual ? 'manual' : 'slip' };
    if (f.ref.trim()) e.ref = f.ref.trim(); if (f.fee) e.fee = f.fee; if (f.self && f.counts === 'no') e.excluded = true;
    app.addEntry(e, s.manual ? null : { pages: s.pages || [], raw: f.raw }); saved.push(e); next();
  }
  function next() {
    const s = cur(); if (s.pid) app.dropPending([s.pid]); if (s.stop) s.stop.abort(); if (s.state === 'wait') s.state = 'gone';
    if (s.url) URL.revokeObjectURL(s.url);
    if (at + 1 < slips.length) { at++; app.draw(true); pump(); } else finish();
  }
  function finish() { const list = saved; clear(); app.done(list); }
  function clear() { run++; slips.forEach((s) => { if (s.stop) s.stop.abort(); if (s.url) URL.revokeObjectURL(s.url); }); slips = []; at = 0; saved = []; off = ''; }
  async function close() {
    const s = cur(), left = slips.slice(at).filter((x) => !x.pid).length, dirty = s && (s.entry ? s.was !== JSON.stringify([s.form.amount, s.form.payee, s.form.date, s.form.time, s.form.ref, s.form.category]) : s.manual ? s.form.amount || s.form.payee : left);
    if (dirty && !await app.ask(s.manual ? 'ออกโดยไม่บันทึก?' : `ออกโดยไม่บันทึก ${left} ใบ?`, s.manual ? 'ข้อมูลที่กรอกไว้จะหายไป' : saved.length ? `บันทึกไปแล้ว ${saved.length} รายการ ใบที่เหลือต้องเพิ่มใหม่` : 'ต้องเพิ่มสลิปใหม่อีกครั้ง', 'ออก', s.manual ? 'กรอกต่อ' : 'ตรวจต่อ', true)) return;
    if (cur() !== s) return;
    if (s.entry) { clear(); app.edited(); } else finish();
  }
  return {
    view, edit, recheck, submit, clear,
    open(list, useClaude) { clear(); reading = useClaude; slips = list.map((p) => ({ ...p, state: 'wait' })); if (!useClaude) { off = ''; slips.forEach((s) => { s.byHand = true; toForm(s); s.busy = false; }); prep(); } else pump(); },
    write(date) { clear(); slips = [{ manual: true, state: 'form', form: Object.assign(blank(), { date }) }]; },
    change(e) {
      clear(); const f = Object.assign(blank(), { amount: (e.amount / 100).toFixed(2), payee: e.name, date: e.date, time: e.time || '', ref: e.ref || '', category: CATS[e.category] ? e.category : 'other' });
      slips = [{ manual: true, entry: e, state: 'form', form: f, was: JSON.stringify([f.amount, f.payee, f.date, f.time, f.ref, f.category]) }];
    },
    act: {
      'skip-slip': next, 'close-review': close,
      'by-hand': () => { const s = cur(); s.byHand = true; if (s.stop && s.state === 'wait') { s.stop.abort(); s.stop = null; s.busy = false; } toForm(s); app.draw(); $('f-amount').focus({ preventScroll: true }); if (!s.pages) prep(); pump(); },
      'read-again': () => { slips.forEach((s) => { if (s.state === 'stop' && AGAIN.includes(s.why)) s.state = 'wait'; }); app.draw(); pump(); },
      'see-dup': () => app.peek(app.findDup(cur().form)),
      retake: () => app.capture(swap), repick: () => app.choose(swap),
      zoom,
      'time-wheel': () => openWheel(),
      turn: async () => { const s = cur(); if (!s.pages) return; s.pages = Object.assign(await Promise.all(s.pages.map(SlipReader.turn)), { more: s.pages.more }); if (cur() !== s) return; URL.revokeObjectURL(s.url); s.url = URL.createObjectURL(s.pages[0]); s.thumb = true; s.turned = true; paintThumb(s); showPages(); },
      'read-turned': () => { const s = cur(); $('zoom').close(); if (s.stop) s.stop.abort(); s.stop = null; s.busy = false; s.byHand = false; s.turned = false; s.state = 'wait'; app.draw(true); pump(); }
    }
  };
  /* ---------- เลือกเวลาแบบเลื่อน 24 ชั่วโมง ---------- */
  function pad2(n) { return String(n).padStart(2, '0'); }
  function openWheel() {
    const s = cur(), f = s.form, d = $('wheel');
    const now = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Bangkok', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date());
    const [h, m] = (f.time || now).split(':').map(Number);
    const col = (id, n, at, name) => `<div class="col" id="${id}" role="listbox" tabindex="0" aria-label="${name}">${Array.from({ length: n }, (_, i) => `<button type="button" role="option" tabindex="-1" data-i="${i}"${i === at ? ' aria-selected="true"' : ''}>${pad2(i)}</button>`).join('')}</div>`;
    d.innerHTML = `<h2 id="wheel-title">เวลาในสลิป</h2><p class="small muted">เลื่อนขึ้นลงเพื่อเลือก แบบ 24 ชั่วโมง</p>
      <div class="wheels">${col('wh', 24, h, 'ชั่วโมง')}<b aria-hidden="true">.</b>${col('wm', 60, m, 'นาที')}<span aria-hidden="true">น.</span></div>
      <div class="pair"><button type="button" class="btn" data-w="clear">ไม่มีเวลา</button><button type="button" class="btn primary" data-w="ok">ตกลง</button></div>`;
    d.showModal();
    ['wh', 'wm'].forEach((id) => {
      const c = $(id), at = Number(c.querySelector('[aria-selected]').dataset.i); c.scrollTop = at * 44; let t = 0;
      c.addEventListener('scroll', () => { clearTimeout(t); t = setTimeout(() => mark(c, Math.round(c.scrollTop / 44)), 60); });
      c.addEventListener('click', (ev) => { const b = ev.target.closest('[data-i]'); if (b) go(c, Number(b.dataset.i)); });
      c.addEventListener('keydown', (ev) => { const k = { ArrowUp: -1, ArrowDown: 1, PageUp: -5, PageDown: 5 }[ev.key]; if (!k) return; ev.preventDefault(); go(c, pick(c) + k); });
    });
    $('wh').focus();
    d.onclick = (ev) => {
      const w = ev.target.dataset && ev.target.dataset.w; if (ev.target === d) return d.close(); if (!w) return;
      if (!cur() || cur() !== s) return d.close();
      f.time = w === 'ok' ? pad2(pick($('wh'))) + ':' + pad2(pick($('wm'))) : '';
      delete f.check.time; delete f.error.time; d.close(); app.draw(); $('f-time').focus({ preventScroll: true });
    };
  }
  function pick(c) { return Number((c.querySelector('[aria-selected]') || c.firstElementChild).dataset.i); }
  function mark(c, i) { const n = c.children.length; i = Math.max(0, Math.min(n - 1, i)); c.querySelectorAll('[aria-selected]').forEach((b) => b.removeAttribute('aria-selected')); c.children[i].setAttribute('aria-selected', 'true'); return i; }
  function go(c, i) { i = mark(c, i); c.scrollTo({ top: i * 44, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }

  /* แทนใบนี้ด้วยรูปใหม่จากกล้องหรือที่เลือก แล้วอ่านใหม่ */
  function swap(list) {
    const s = cur(); if (!s || !list.length) return;
    if (s.pid) app.dropPending([s.pid]); if (s.stop) s.stop.abort(); if (s.url) URL.revokeObjectURL(s.url);
    slips.splice(at, 1, ...list.map((p) => ({ ...p, state: 'wait' }))); app.draw(true); pump();
  }
  function freePages() { pageUrls.forEach((u) => URL.revokeObjectURL(u)); pageUrls = []; $('zoom-view').innerHTML = ''; }
  function showPages() {
    const s = cur(), can = !!s.pages; freePages();
    pageUrls = (s.pages || (s.pdf ? [] : [s.blob])).map((b) => URL.createObjectURL(b));
    $('zoom-view').innerHTML = pageUrls.map((u, i) => `<img src="${u}" alt="สลิปหน้า ${i + 1}">`).join('');
    $('zoom-turn').hidden = !can; $('zoom-read').hidden = !(s.turned && reading && !off);
  }
  function zoom() { showPages(); if (!pageUrls.length) return; $('zoom').onclose = freePages; $('zoom').showModal(); }
  /* กรอกเอง: เตรียมรูปในเครื่องไว้เก็บคู่กับรายการ ไม่ส่งออก */
  async function prep() {
    const mine = run;
    for (const s of slips) {
      if (s.pages || s.manual || s.state !== 'form') continue;
      try { const p = await SlipReader.prepare(s.blob, s.pdf); if (mine !== run) return; if (s.pages) continue; s.pages = p; if (s.pdf) { s.url = URL.createObjectURL(p[0]); s.thumb = true; paintThumb(s); } } catch (e) { /* ยังกรอกเองได้ */ }
    }
  }
}
window.SlipReview = { create };
}
