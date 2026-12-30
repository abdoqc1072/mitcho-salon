// Mitcho Salon - Apps Script. احفظ ثم: Deploy > New deployment > Web app > Execute as: Me > Who has access: Anyone
const SHEET_ID = '__SHEET__';
const KEY = '__KEY__'; // مفتاح سري: ماتشاركوش مع حد
const TZ = 'Africa/Cairo';
const HEAD = ['c', 'id', 'json', 'rev'];

function ss_() { return SpreadsheetApp.openById(SHEET_ID); }
function db_() {
  const ss = ss_();
  let sh = ss.getSheetByName('_DB');
  if (!sh) { sh = ss.insertSheet('_DB'); sh.getRange(1, 1, 1, 4).setValues([HEAD]); }
  const n = sh.getLastRow() - 1;
  const rows = n > 0 ? sh.getRange(2, 1, n, 4).getValues().map(r => [String(r[0]), String(r[1]), String(r[2]), Number(r[3])]) : [];
  const idx = {};
  rows.forEach((r, i) => { idx[r[0] + '|' + r[1]] = i; });
  let rev = rows.reduce((m, r) => Math.max(m, r[3]), 0);
  const list = c => rows.filter(r => r[0] === c && r[2]).map(r => JSON.parse(r[2]));
  const put = (c, id, obj) => {
    rev++;
    const row = [c, String(id), obj === null ? '' : JSON.stringify(obj), rev];
    const k = c + '|' + id;
    if (k in idx) rows[idx[k]] = row; else { idx[k] = rows.length; rows.push(row); }
  };
  const flush = () => {
    if (!rows.length) return;
    const g = sh.getRange(2, 1, rows.length, 4);
    g.setNumberFormat('@');
    g.setValues(rows.map(r => [r[0], r[1], r[2], String(r[3])]));
  };
  return { rows, list, put, flush, rev: () => rev };
}
function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function doGet() { return out_({ ok: true, app: 'mitcho' }); }
function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const p = JSON.parse(e.postData.contents || '{}');
    lock.waitLock(25000);
    const fn = { sync: sync_, catalog: catalog_, book: book_, punch: punch_ }[p.action];
    if (!fn) throw new Error('unknown action');
    if (p.action === 'sync' && (KEY.length < 20 || p.key !== KEY)) return out_({ ok: false, error: 'bad key' });
    return out_(Object.assign({ ok: true }, fn(p)));
  } catch (err) {
    return out_({ ok: false, error: String(err.message || err) });
  } finally { lock.releaseLock(); }
}
function sync_(p) {
  const db = db_(), since = Number(p.rev) || 0, ch = p.changes || [];
  const sent = {};
  ch.forEach(x => { db.put(x.c, x.id, x.j); sent[x.c + '|' + x.id] = 1; });
  if (ch.length) { db.flush(); tabs_(db, new Set(ch.map(x => x.c))); }
  const rows = db.rows.filter(r => r[3] > since && !sent[r[0] + '|' + r[1]]).map(r => ({ c: r[0], id: r[1], j: r[2] ? JSON.parse(r[2]) : null }));
  return { rev: db.rev(), rows: rows };
}
function catalog_() {
  const db = db_(), st = db.list('settings')[0] || {}, svc = db.list('services'), today = Utilities.formatDate(new Date(Date.now() - 864e5), TZ, 'yyyy-MM-dd');
  const staff = db.list('barbers').filter(b => b.status !== 'موقوف');
  const bz = biz_(st);
  return {
    settings: { shopName: st.shopName, phone: st.phone, address: st.address },
    branches: db.list('branches').map(b => ({ id: b.id, name: b.name, address: b.address, phone: b.phone, open: b.open, close: b.close })),
    services: svc,
    staff: staff.filter(b => b.bookable).map(b => ({ id: b.id, name: b.name, branchId: b.branchId, specialty: b.specialty })),
    crew: staff.filter(b => !b.isSuperAdmin).map(b => ({ id: b.id, name: b.name, role: b.role, branchId: b.branchId })),
    att: db.list('attendance').filter(a => a.date === bz).map(a => ({ staffId: a.staffId, branchId: a.branchId, checkIn: a.checkIn, checkOut: a.checkOut })),
    leaves: db.list('leaveRequests').filter(l => l.status === 'approved' && l.type === 'إجازة' && l.date >= today).map(l => ({ staffId: l.staffId, date: l.date })),
    busy: busy_(db, svc).filter(a => a.date >= today)
  };
}
function busy_(db, svc) {
  return db.list('appointments').filter(a => a.status === 'waiting' || a.status === 'in_progress').map(a => {
    const s = svc.find(x => x.id === a.serviceId);
    return { barberId: a.barberId, date: a.date, time: a.time, dur: s ? s.duration : 30 };
  });
}
function clean_(v, n) { return String(v == null ? '' : v).slice(0, n); }
function min_(d, t) { const a = d.split('-').map(Number), b = t.split(':').map(Number); return Date.UTC(a[0], a[1] - 1, a[2], b[0], b[1]) / 60000; }
function biz_(st) { return Utilities.formatDate(new Date(Date.now() - (st.dayCut == null ? 5 : Number(st.dayCut)) * 36e5), TZ, 'yyyy-MM-dd'); }
function book_(p) {
  const db = db_(), b = p.apt || {}, svc = db.list('services'), s = svc.find(x => x.id === b.serviceId);
  const barber = db.list('barbers').find(x => x.id === b.barberId && x.bookable && x.branchId === b.branchId);
  if (!s || !barber || !/^\d{4}-\d\d-\d\d$/.test(b.date) || !/^\d\d:\d\d$/.test(b.time) || !/^01[0125]\d{8}$/.test(b.phone) || !clean_(b.customer, 60).trim()) throw new Error('invalid');
  const now = Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd HH:mm').split(' ');
  const at = min_(b.date, b.time), n = min_(now[0], now[1]);
  if (at < n || at > n + 60 * 24 * 31) throw new Error('invalid');
  const br = db.list('branches').find(x => x.id === b.branchId), m = x => { const q = x.split(':'); return q[0] * 60 + Number(q[1]); };
  const o = m((br && br.open) || '12:00'), c = m((br && br.close) || '00:00'), t = m(b.time);
  const open = c > o ? (t >= o && t + s.duration <= c) : ((t >= o && t + s.duration <= 1440 + c) || (t < c && t + s.duration <= c));
  if (!open) throw new Error('invalid');
  const apts = db.list('appointments');
  if (apts.filter(a => a.phone === b.phone && a.status === 'waiting').length >= 3) throw new Error('too many');
  if (busy_(db, svc).some(x => x.barberId === b.barberId && min_(x.date, x.time) < at + s.duration && min_(x.date, x.time) + x.dur > at)) throw new Error('taken');
  if (db.list('leaveRequests').some(l => l.staffId === b.barberId && l.status === 'approved' && l.type === 'إجازة' && l.date === b.date)) throw new Error('taken');
  const code = 'W-' + (Math.max.apply(null, [100].concat(apts.map(a => /^W-/.test(a.code || '') ? Number(a.code.slice(2)) : 0))) + 1);
  const id = 'w_' + Utilities.getUuid();
  db.put('appointments', id, { id: id, code: code, branchId: b.branchId, customer: clean_(b.customer, 60).trim(), phone: b.phone, serviceId: s.id, barberId: barber.id, date: b.date, time: b.time, status: 'waiting', notes: clean_(b.notes, 200), src: 'online' });
  db.flush(); tabs_(db, new Set(['appointments']));
  return { code: code };
}
function punch_(p) {
  const db = db_(), u = db.list('barbers').find(b => b.id === p.staffId && !b.isSuperAdmin);
  const cache = CacheService.getScriptCache(), k = 'pin_' + p.staffId, bad = Number(cache.get(k) || 0);
  if (bad >= 5) throw new Error('locked');
  if (!u || !u.pin || String(u.pin) !== String(p.pin)) { cache.put(k, String(bad + 1), 600); throw new Error('bad pin'); }
  const st = db.list('settings')[0] || {}, day = biz_(st), time = Utilities.formatDate(new Date(), TZ, 'HH:mm');
  const rec = db.list('attendance').find(a => a.staffId === u.id && a.date === day && !a.checkOut);
  if (p.dir === 'in') {
    if (rec) throw new Error('already in');
    const id = 'att_' + Utilities.getUuid();
    db.put('attendance', id, { id: id, staffId: u.id, branchId: u.branchId, date: day, checkIn: time, checkOut: '' });
  } else {
    if (!rec) throw new Error('not in');
    rec.checkOut = time; db.put('attendance', rec.id, rec);
  }
  db.flush(); tabs_(db, new Set(['attendance']));
  return { time: time };
}
// تابات مقروءة للمتابعة من الشيت (للعرض فقط: التعديل يتم من السيستم)
function tabs_(db, cols) {
  const nm = c => { const m = {}; db.list(c).forEach(x => { m[x.id] = x.name; }); return id => m[id] || ''; };
  const br = nm('branches'), st = nm('barbers'), sv = nm('services');
  const T = {
    branches: ['Branches', ['الفرع', 'العنوان', 'التليفون', 'المدير', 'يفتح', 'يقفل'], b => [b.name, b.address, b.phone, b.manager, b.open, b.close]],
    barbers: ['Staff', ['الاسم', 'الفرع', 'الصلاحية', 'الموبايل', 'نظام المرتب', 'الراتب', 'النسبة %', 'الحالة'], b => [b.name, br(b.branchId), b.role, b.phone, b.payType, b.salary, b.commission, b.status]],
    services: ['Services', ['الخدمة', 'التصنيف', 'السعر', 'المدة'], s => [s.name, s.category, s.price, s.duration]],
    products: ['Products', ['المنتج', 'الفرع', 'السعر', 'التكلفة', 'المخزون'], s => [s.name, br(s.branchId), s.price, s.cost, s.stock]],
    appointments: ['Appointments', ['الكود', 'الفرع', 'العميل', 'الموبايل', 'الخدمة', 'الحلاق', 'التاريخ', 'الوقت', 'الحالة', 'ملاحظات'], a => [a.code, br(a.branchId), a.customer, a.phone, sv(a.serviceId), st(a.barberId), a.date, a.time, a.status, a.notes]],
    invoices: ['Invoices', ['رقم', 'الفرع', 'التاريخ', 'الوقت', 'العميل', 'الموبايل', 'الحلاق', 'البنود', 'الخصم', 'الإجمالي', 'الدفع', 'ملغية'], i => [i.id, br(i.branchId), i.date, i.time, i.customer, i.phone, st(i.barberId), (i.items || []).map(x => x.name + ' x' + x.qty).join(' | '), i.discount, i.total, i.payment, i.void ? i.void.reason : '']],
    expenses: ['Expenses', ['التاريخ', 'الفرع', 'البند', 'ملاحظة', 'المبلغ'], x => [x.date, br(x.branchId), x.category, x.note, x.amount]],
    attendance: ['Attendance', ['الموظف', 'الفرع', 'التاريخ', 'حضور', 'انصراف'], a => [st(a.staffId), br(a.branchId), a.date, a.checkIn, a.checkOut]],
    cameras: ['Cameras', ['الكاميرا', 'الفرع', 'المنطقة', 'البروتوكول', 'الحالة'], c => [c.name, br(c.branchId), c.zone, c.protocol, c.status]]
  };
  const ss = ss_();
  // نص يبدأ بـ = أو + قد يتنفذ كمعادلة، فبنكتبه كنص عادي
  const safe = v => v == null ? '' : (typeof v === 'number' ? v : (/^[=+\-@]/.test(String(v)) || /^0\d/.test(String(v)) ? "'" + v : String(v)));
  cols.forEach(c => {
    if (!T[c]) return;
    const t = T[c], sh = ss.getSheetByName(t[0]) || ss.insertSheet(t[0]);
    const data = [t[1]].concat(db.list(c).map(o => t[2](o).map(safe)));
    sh.clearContents();
    sh.getRange(1, 1, data.length, t[1].length).setValues(data);
  });
}
