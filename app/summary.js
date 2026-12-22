'use strict';
/* หน้า 5: สรุป ทุกยอดคิดจากรายการชุดเดียวกับหน้าวันนี้ */
{
const FULL = ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์'];
const LONG = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'];
const NAME = { day: 'วัน', week: 'สัปดาห์', month: 'เดือน' };

function create(app) {
  const { db, sum, status, bar, money, whole, parse, key, shift, weekStart, shortDate, fullDate, DAYS, CATS, icon, lastDay, draw } = app;
  const st = { p: 'week', at: '', pick: null };
  const range = (p, k) => p === 'day' ? [k, k] : p === 'week' ? [weekStart(k), shift(weekStart(k), 6)] : [k.slice(0, 7) + '-01', key(new Date(Date.UTC(+k.slice(0, 4), +k.slice(5, 7), 0)))];
  const gap = (a, b) => Math.round((parse(b) - parse(a)) / 864e5);
  const between = (a, b) => sum((e) => e.date >= a && e.date <= b);
  const on = (k) => sum((e) => e.date === k);
  const dow = (k) => DAYS[parse(k).getUTCDay()];
  const year = (k) => parse(k).getUTCFullYear() + 543;

  function title(p, from, to) {
    if (p === 'day') return fullDate(from);
    if (p === 'month') return LONG[parse(from).getUTCMonth()] + ' ' + year(from);
    const sameMonth = from.slice(0, 7) === to.slice(0, 7), sameYear = from.slice(0, 4) === to.slice(0, 4);
    return `${dow(from)} ${sameMonth ? parse(from).getUTCDate() : shortDate(from) + (sameYear ? '' : ' ' + year(from))} – ${dow(to)} ${shortDate(to)} ${year(to)}`;
  }
  /* เทียบกับช่วงก่อนหน้าด้วยจำนวนวันเท่ากัน */
  function compare(p, from, to, spent) {
    const now = lastDay(), open = to > now && from <= now, [a, end] = range(p, shift(from, -1)), n = open ? gap(from, now) : 0;
    let b = open ? shift(a, n) : end; if (b > end) b = end;
    const what = p === 'day' ? 'วันก่อนหน้า' : p === 'week' ? (open ? ` ${n ? 'จ.–' + dow(now) : 'จ.'} สัปดาห์ก่อน` : 'สัปดาห์ก่อน') : open ? 'ช่วงเดียวกันของเดือนก่อน' : 'เดือนก่อน';
    if (!db.entries.some((e) => e.date >= a && e.date <= b)) return `ไม่มีรายการใน${what.trim()}ให้เทียบ`;
    const d = spent - between(a, b);
    return d ? `${d > 0 ? 'มากกว่า' : 'น้อยกว่า'}${what} ${money(Math.abs(d))} บาท` : `เท่ากับ${what}`;
  }
  function chart(from) {
    const now = lastDay(), b = db.budgets.day, days = Array.from({ length: 7 }, (_, i) => shift(from, i)), v = days.map((k) => k > now ? null : on(k));
    const max = Math.max(b, ...v.map((x) => x || 0), 1) * 1.08, pick = st.pick, h = (x) => (x / max * 100).toFixed(2) + '%', none = days.filter((k) => k > now);
    return `<section class="chart"><p class="read" aria-live="polite"><span>${pick ? dow(pick) + ' ' + shortDate(pick) : ''}</span><b class="amount">${pick ? money(on(pick)) + ' บาท' : ''}</b></p>
      <div class="plot">${b ? `<div class="line" style="bottom:${h(b)}"><span>งบ ${whole(b)}</span></div>` : ''}${days.map((k, i) => { const x = v[i], over = b && x > b; return `<button data-do="pick-day" data-arg="${k}"${x === null ? ' disabled' : ''}${k === pick ? ' aria-pressed="true"' : ''} aria-label="${dow(k)} ${shortDate(k)} ${x === null ? 'ยังไม่มีข้อมูล' : money(x) + ' บาท' + (over ? ' เกินงบ' : '')}">${over ? `<i class="red" style="height:calc(${h(x - b)} - 2px)"></i>` : ''}${x ? `<i${over ? '' : ' class="cap"'} style="height:${h(over ? b : x)}"></i>` : ''}</button>`; }).join('')}</div>
      <div class="ticks" aria-hidden="true">${days.map((k) => `<span${k === now ? ' class="now"' : ''}>${dow(k)}</span>`).join('')}</div>
      ${none.length ? `<p class="small muted">${none.length > 1 ? dow(none[0]) + '–' + dow(none[none.length - 1]) : dow(none[0])} ยังไม่มีข้อมูล</p>` : ''}</section>`;
  }
  function warning(from, to, spent) {
    const now = lastDay(), b = db.budgets.day, w = db.budgets.week, over = [];
    if (b) for (let k = from; k <= to && k <= now; k = shift(k, 1)) if (on(k) > b) over.push([FULL[parse(k).getUTCDay()], on(k) - b]);
    const extra = money(over.reduce((s, x) => s + x[1], 0)), left = to > now && from <= now ? gap(now, to) : 0;
    const first = over.length === 1 ? `${over[0][0]}เกินงบ ${extra} บาท` : over.length === 2 ? `${over[0][0]}และ${over[1][0]}เกินงบรวม ${extra} บาท` : over.length ? `เกินงบ ${over.length} วัน รวม ${extra} บาท` : '';
    const next = left && w ? (spent < w ? `อีก ${left} วันมีงบเหลือ ${money(w - spent)} บาท` : `อีก ${left} วัน งบสัปดาห์หมดแล้ว`) : '';
    return first || next ? `<section class="tell${first ? ' red' : ''}">${first ? icon('triangle-alert') : ''}<div>${first ? `<b>${first}</b>` : ''}${next ? `<p>${next}</p>` : ''}</div></section>` : '';
  }
  function eachDay(from, to) {
    const rows = []; for (let k = to < lastDay() ? to : lastDay(); k >= from; k = shift(k, -1)) {
      const t = on(k), n = db.entries.filter((e) => e.date === k).length, over = db.budgets.day && t > db.budgets.day;
      rows.push(`<button class="row" data-do="see" data-arg="${k}"><span class="grow">${dow(k)} ${shortDate(k)}<small>${n ? n + ' รายการ' : 'ไม่มีรายการ'}${over ? `<span class="overtext"> · เกินงบ ${money(t - db.budgets.day)} บาท</span>` : ''}</small></span><span class="amount">${money(t)}</span>${icon('chevron-right')}</button>`);
    }
    return `<section class="list"><header><h2>แต่ละวัน</h2></header><div class="rows">${rows.join('')}</div></section>`;
  }
  function calendar(from, to, act = 'pick-day', picked = st.pick) {
    const now = lastDay(), b = db.budgets.day, days = []; for (let k = from; k <= to; k = shift(k, 1)) days.push(k);
    const top = Math.max(1, ...days.map(on)), level = (x) => !x ? 0 : b ? (x <= b / 2 ? 1 : x <= b ? 2 : x < b * 2 ? 3 : 4) : Math.min(4, Math.ceil(x / top * 4));
    const key4 = b ? ['ไม่เกินครึ่งงบ', 'ในงบ', 'เกินงบ', '2 เท่าขึ้นไป'] : ['น้อย', '', '', 'มาก'];
    return `<section class="cal"><div class="grid" aria-hidden="true">${['จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส', 'อา'].map((d) => `<span class="muted">${d}</span>`).join('')}</div>
      <div class="grid">${'<span></span>'.repeat((parse(from).getUTCDay() + 6) % 7)}${days.map((k) => { const x = k > now ? null : on(k); return `<button class="day lv${x === null ? 'x' : level(x)}" data-do="${act}" data-arg="${k}"${x === null ? ' disabled' : ''}${k === picked ? ' aria-pressed="true"' : ''} aria-label="${shortDate(k)} ${x === null ? 'ยังไม่มีข้อมูล' : 'ใช้ ' + money(x) + ' บาท'}">${parse(k).getUTCDate()}<small>${x === null ? '' : Math.round(x / 100).toLocaleString('en-US')}</small></button>`; }).join('')}</div>
      <p class="legend small muted">${key4.map((t, i) => `<span><i class="lv${i + 1}"></i>${t}</span>`).join('')}</p></section>`;
  }
  function categories(from, to, spent) {
    const list = Object.keys(CATS).map((c) => [c, sum((e) => (CATS[e.category] ? e.category : 'other') === c && e.date >= from && e.date <= to)]).filter((x) => x[1]).sort((a, b) => b[1] - a[1]);
    if (!list.length) return '';
    return `<section class="list"><header><h2>ใช้กับอะไรบ้าง</h2></header><ul class="share">${list.map(([c, x]) => `<li><span class="cat" style="background:${CATS[c][1]}">${icon(CATS[c][2])}</span><div><p><span>${CATS[c][0]}</span><small class="muted">${Math.round(x / spent * 100)}%</small><b class="amount">${money(x)}</b></p><i style="width:${(x / list[0][1] * 100).toFixed(1)}%;background:${CATS[c][1]}"></i></div></li>`).join('')}</ul></section>`;
  }
  function view() {
    const { p } = st, [from, to] = range(p, st.at), now = lastDay(), spent = between(from, to), b = db.budgets[p], s = b ? status(spent, b) : null;
    if (st.pick && (st.pick < from || st.pick > to)) st.pick = null;
    if (!st.pick && p !== 'day') st.pick = now >= from && now <= to ? now : null;
    const skipped = db.entries.filter((e) => e.excluded && e.date >= from && e.date <= to), seen = p === 'day' ? st.at : p === 'month' ? st.pick : null, any = db.entries.some((e) => e.date >= from && e.date <= to);
    return `<h1>สรุป</h1>
    <fieldset class="switch"><legend class="hide">ช่วงเวลา</legend>${Object.entries(NAME).map(([id, t]) => `<label><input type="radio" name="period" value="${id}"${id === p ? ' checked' : ''}><span>${t}</span></label>`).join('')}</fieldset>
    <section class="total ${s ? s.tone : ''}">
      <div class="days"><button class="icon" data-do="sum-move" data-arg="-1" aria-label="${NAME[p]}ก่อนหน้า">${icon('chevron-left')}</button><h2 class="when" aria-live="polite">${title(p, from, to)}</h2><button class="icon" data-do="sum-move" data-arg="1" aria-label="${NAME[p]}ถัดไป"${to >= now ? ' disabled' : ''}>${icon('chevron-right')}</button></div>
      <p class="sum"><b>${money(spent)}</b> บาท</p>
      ${s ? `${bar(p, s)}<p class="left"><span class="state">${s.tone === 'over' ? s.left : [s.near, s.left + ' บาท'].filter(Boolean).join(' · ')}</span><span class="muted">งบ ${whole(b)}</span></p>` : `<div><button class="btn" data-do="set-budget" data-arg="${p}">ตั้งงบ${NAME[p]}</button></div>`}
      <p class="small muted">${compare(p, from, to, spent)}</p>
      ${skipped.length ? `<p class="small muted">ไม่รวม ${skipped.length} รายการที่ไม่นับเป็นรายจ่าย ${money(skipped.reduce((a, e) => a + e.amount, 0))} บาท</p>` : ''}
    </section>
    ${p === 'week' ? chart(from) + warning(from, to, spent) + eachDay(from, to) : ''}
    ${p === 'month' ? calendar(from, to) : ''}
    ${seen ? `<div class="jump"><span>${shortDate(seen)} ใช้ ${money(on(seen))} บาท</span><button class="btn text" data-do="see" data-arg="${seen}">ดูรายการ${icon('chevron-right')}</button></div>` : ''}
    ${p !== 'week' ? categories(from, to, spent) || (any ? '' : `<div class="empty">${icon('receipt-text', 32)}<h2>ไม่มีรายจ่ายในช่วงนี้</h2><p class="muted">เลือกช่วงอื่น หรือเพิ่มสลิปที่หน้าวันนี้</p></div>`) : ''}`;
  }
  const again = (sel) => { draw(); const el = document.querySelector(sel); if (el) el.focus({ preventScroll: true }); };
  return {
    view, state: st, calendar, range, monthName: (k) => LONG[parse(k).getUTCMonth()] + ' ' + year(k),
    open(k) { Object.assign(st, { p: 'week', at: k, pick: null }); },
    change(ev) { if (ev.target.name !== 'period') return; st.p = ev.target.value; st.at = st.pick || st.at; st.pick = null; again('.switch input:checked'); },
    act: {
      'pick-day': (k) => { st.pick = k; again(`[data-do=pick-day][data-arg="${k}"]`); },
      'sum-move': (n) => { const [from, to] = range(st.p, st.at), now = lastDay(); let k = shift(n < 0 ? from : to, Number(n)); const r = range(st.p, k); if (r[0] > now) return; if (r[0] <= now && r[1] >= now) k = now; st.at = k; st.pick = null; again(`[data-do=sum-move][data-arg="${n}"]:not(:disabled), [data-do=sum-move]`); }
    }
  };
}
window.SlipSummary = { create };
}
