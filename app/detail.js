'use strict';
/* หน้า 4: รายละเอียดรายจ่าย ดูสลิป แก้ไข ไม่นับ แนบสลิป และลบ */
{
const $ = (id) => document.getElementById(id);
function create(app) {
  const { db, CATS, icon, esc, money, shortDate, parse, draw, save, vault, ask } = app;
  let id = null, from = 'today', undo = null, timer = 0;
  const entry = () => db.entries.find((e) => e.id === id);
  const sample = (e) => String(e.id).startsWith('sample-') && e.source === 'slip' && !e.picture;
  const hasSlip = (e) => !!e.picture || sample(e);

  /* ข้อมูลตัวอย่างไม่มีรูปจริง จึงวาดสลิปตัวอย่างในเครื่อง */
  async function drawSample(e) {
    await document.fonts.ready; const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 720; c.height = 960;
    g.fillStyle = '#fff'; g.fillRect(0, 0, 720, 960); g.fillStyle = '#15182B';
    const put = (t, y, f) => { g.font = f; g.fillText(t, 56, y, 610); }, small = '500 28px "IBM Plex Sans Thai Looped"', big = '400 34px "IBM Plex Sans Thai Looped"';
    put('สลิปตัวอย่าง · โอนเงินสำเร็จ', 90, small); put(money(e.amount) + ' บาท', 190, '700 64px "Bai Jamjuree"');
    [['ถึง', e.name], ['บัญชี', 'xxx-x-x0000-x'], ['วันที่และเวลา', `${shortDate(e.date)} ${parse(e.date).getUTCFullYear() + 543} ${window.slipTime(e.time)}`], ['เลขอ้างอิง', e.ref || 'ไม่มี']].forEach(([k, v], i) => { put(k, 300 + i * 150, small); put(v, 350 + i * 150, big); });
    return new Promise((ok) => c.toBlob(ok, 'image/jpeg', 0.9));
  }
  const pages = async (e) => sample(e) ? [await drawSample(e)] : ((await vault('slips', 'readonly', (o) => o.get(e.id)).catch(() => null)) || {}).pages || [];

  function view() {
    const e = entry(); if (!e) return '';
    const [cat, color, ic] = CATS[e.category] || CATS.other, slip = hasSlip(e);
    const facts = [[e.source === 'slip' ? 'วันที่ในสลิป' : 'วันที่', app.fullDate(e.date)], ['เวลา', e.time ? window.slipTime(e.time) : 'ไม่มี'], ['เลขอ้างอิง', e.ref || 'ไม่มี']];
    if (e.fee) facts.push(['ค่าธรรมเนียมที่รวมแล้ว', money(e.fee) + ' บาท']);
    return `<div class="back"><button class="icon" data-do="leave-detail" aria-label="ย้อนกลับ">${icon('chevron-left')}</button><h1>รายละเอียดรายจ่าย</h1></div>
    <section class="who"><span class="cat">${icon(ic)}</span><div><h2>${esc(e.name)}</h2><p class="small muted">${cat} · ${e.source === 'slip' ? 'จากสลิป' : 'จดเอง'}</p></div><p class="much"><b>${money(e.amount)}</b> บาท</p></section>
    ${slip ? `<button class="peekslip" data-do="open-slip"><span><b>เปิดดูสลิป</b><small>ซ่อนชื่อและเลขบัญชีไว้</small></span><span class="veil" id="veil">${icon('receipt-text', 24)}</span></button>` : `<button class="btn" data-do="attach">${icon('upload')}แนบสลิป</button>`}
    <dl class="facts">${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
    <label class="tick"><input type="checkbox" id="not-counted"${e.excluded ? ' checked' : ''}><span>ไม่นับเป็นรายจ่าย<small>ใช้กับเงินที่โอนเข้าบัญชีตัวเองหรือออกแทนเพื่อน</small></span></label>
    <div class="ends foot"><button class="btn" data-do="delete">ลบ</button><button class="btn primary" data-do="edit">${icon('pencil')}แก้ไขรายการ</button></div>`.replace('<span class="cat">', `<span class="cat" style="background:${color}">`);
  }
  let veilUrl = '';
  async function paint() { // ภาพย่อเบลอไว้ จนกว่าจะแตะเปิด
    const e = entry(), box = $('veil'); if (!e || !box) return;
    const p = await pages(e); if (!box.isConnected) return;
    if (veilUrl) URL.revokeObjectURL(veilUrl);
    if (p[0]) { veilUrl = URL.createObjectURL(p[0]); box.innerHTML = `<img src="${veilUrl}" alt="">`; }
    else { const b = box.closest('button'); b.disabled = true; b.querySelector('b').textContent = 'ไม่พบรูปสลิปในเครื่องนี้'; b.querySelector('small').remove(); }
  }
  async function show() {
    const e = entry(), p = await pages(e); if (!p.length) return;
    const urls = p.map((b) => URL.createObjectURL(b));
    $('zoom-turn').hidden = $('zoom-read').hidden = true;
    $('zoom-view').innerHTML = urls.map((u, i) => `<img src="${u}" alt="สลิปหน้า ${i + 1}">`).join('');
    $('zoom').onclose = () => { urls.forEach((u) => URL.revokeObjectURL(u)); $('zoom-view').innerHTML = ''; }; $('zoom').showModal();
  }
  function attach() {
    const e = entry();
    app.choose(async (list) => {
      const f = list[0]; list.forEach((x) => x.url && URL.revokeObjectURL(x.url));
      try { const p = await SlipReader.prepare(f.blob, f.pdf); await vault('slips', 'readwrite', (o) => o.put({ pages: [...p], raw: '' }, e.id)); e.picture = true; save(); draw(); }
      catch (err) { await ask('แนบสลิปไม่สำเร็จ', err && err.code === 'locked' ? 'PDF นี้มีรหัสผ่าน ลองถ่ายภาพหน้าจอแล้วเลือกใหม่' : 'เปิดไฟล์นี้ไม่ได้ ลองเลือกรูปอื่น', 'ตกลง', 'ปิด'); }
    });
  }

  /* ---------- ลบ: ถามเรื่องภาพ แล้วให้เลิกทำได้ 5 วินาที ---------- */
  async function remove() {
    const e = entry(), slip = hasSlip(e), yes = await ask('ลบรายการนี้?', [`${e.name} ${money(e.amount)} บาท`, ...(slip ? ['ถ้าเก็บภาพไว้ ภาพจะไปอยู่ใน "สลิปรออ่าน" ที่หน้าวันนี้'] : [])], 'ลบรายการ', 'ยกเลิก', true, slip ? 'ลบภาพสลิปด้วย' : '');
    if (!yes) return;
    settle(); const p = slip && !yes.tick ? await pages(e) : [], at = db.entries.indexOf(e);
    db.entries.splice(at, 1); save();
    undo = { e, at, pid: '' };
    if (p.length) { undo.pid = app.newId(); app.keepPending(undo.pid, { blob: p[0], pages: p, name: e.name, pdf: false }); }
    timer = setTimeout(() => { settle(); app.toast(''); }, 5000);
    id = null; app.go(from); app.toast(`ลบ ${e.name} แล้ว`);
  }
  function settle() { // หมดเวลาเลิกทำ จึงลบภาพในเครื่องจริง
    clearTimeout(timer); if (!undo) return;
    if (undo.e.picture) { const k = undo.e.id; vault('slips', 'readwrite', (o) => o.delete(k)).catch(() => {}); } undo = null;
  }
  function restore() {
    if (!undo) return; clearTimeout(timer); const u = undo; undo = null;
    db.entries.splice(Math.min(u.at, db.entries.length), 0, u.e); save(); if (u.pid) app.dropPending([u.pid]); app.toast(''); draw();
  }
  return {
    view, paint, exists: (k) => db.entries.some((e) => e.id === k), id: () => id, from: () => from,
    open(k, back) { id = k; if (back) from = back; },
    change(ev) { if (ev.target.id !== 'not-counted') return; const e = entry(); if (ev.target.checked) e.excluded = true; else delete e.excluded; save(); },
    act: { 'leave-detail': () => app.go(from), 'open-slip': show, attach, delete: remove, undo: restore, edit: () => app.edit(entry()) }
  };
}
window.SlipDetail = { create };
}
