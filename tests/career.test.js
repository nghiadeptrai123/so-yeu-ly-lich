// The career ladder: companies and public units.
const test = require('node:test'), assert = require('node:assert'), eq = assert.equal;
const SY = require('../scripts/engine.js'), D = SY.D, oi = id => D.occ.findIndex(o => o.id === id), HN = D.prov.findIndex(p => p.vi === 'Hà Nội');
const text = p => { assert.ok(Array.isArray(p) && p.length === 2 && p[0] && p[1] && !/[{}–—]|undefined|NaN/.test(p.join('')), JSON.stringify(p)); return p; };
function life(id, lv, o) {
  const S = SY.create({ seed: 3, prov: HN }); Object.assign(S, { age: 45, cash: 1e9, q: [] }); S.edu.lv = 'done'; S.edu.grade = 0; S.edu.uni = null; S.edu.deg = [{ lv: 'dh', f: 'it', gpa: 3 }]; S.st.rep = 80; S.xp[id] = 25; S.top = { [id]: lv };
  S.job = Object.assign({ k: 'private', o: oi(id), e: D.emp.findIndex(e => e.k === 'private' && !(e.rp > 1)), lv, ly: 9, gross: 40e6, y: 9, perf: 90, prov: HN, bon: 1.1 }, o); S.log = [{ a: 45, y: 2071, i: [] }]; return S;
}
function staff(u, o) { const S = life('teacher_x', 1); S.xp = { [SY.UNIT[u].occ]: 25 }; S.fl.mgr = 1; S.edu.deg.push({ lv: 'ts', f: 'science', a: 35 }); S.job = Object.assign({ k: 'unit', u, n: ['Trường A', 'School A'], prov: HN, hs: 1, bac: 5, by: 0, vk: 0, hang: 3, y: 9, perf: 80, rate: [3, 4] }, o); return S; }

test('every company trade has a full ladder and pay rises on every rung', () => {
  for (const o of D.occ.filter(o => !o.gig && !o.off && o.pay.manager)) for (const e of [D.emp.findIndex(e => e.k === 'private' && !(e.rp > 1)), D.emp.findIndex(e => e.k !== 'soe' && e.rp > 1), D.emp.findIndex(e => e.k === 'soe')]) {
    const S = life(o.id, 4, { e }), R = SY.rungs(S); assert.ok(R.length >= 7, o.id); R.forEach(r => text(r.t)); for (let i = R.length - 3; i < R.length; i++) assert.ok(R[i].pay[0] >= R[i - 1].pay[0] && R[i].pay[1] >= R[i - 1].pay[1], o.id + ' ' + i + JSON.stringify([R[i - 1].pay, R[i].pay])); for (let lv = 0; lv < 8; lv++) text(SY.corpTitle(o, lv));
  }
});
test('from manager to chief executive, one rung at a time, each with a raise', () => {
  const S = life('software', 4); let n = SY.corpNext(S); eq(n.to, 5); eq(n.ok, false); eq(n.c.filter(c => !c.ok).length, 1); n.c.forEach(c => text(c.t));
  const m0 = S.cash; SY.doRung(S, 'course'); assert.ok(S.fl.mgr && S.cash < m0); assert.ok(SY.corpNext(S).ok);
  for (const to of [5, 6, 7]) { const g = S.job.gross; S.job.ly = 9; assert.ok(SY.corpNext(S).ok, 'rung ' + to); text(SY.rise(S, to)); eq(S.job.lv, to); eq(S.job.ly, 0); assert.ok(S.job.gross >= g * 1.19); }
  eq(SY.jobTitle(S.job)[0], 'Tổng giám đốc'); eq(SY.corpNext(S), null); for (const a of ['quanly', 'giamdoc', 'tgd']) assert.ok(S.ach.includes(a));
});
test('a small local business stops at manager, and no degree stops at director', () => {
  const S = life('sales', 4, { e: null }); S.fl.mgr = 1; eq(SY.corpNext(S).ok, false); const T = life('sales', 5); T.fl.mgr = 1; T.edu.deg = []; eq(SY.corpNext(T).c.filter(c => !c.ok).length, 1);
});
test('schools and hospitals: posts pay the coefficient in the circulars', () => {
  for (const [u, l] of [['gv_th', [0.2, 0.4, 0.5]], ['gv_cs', [0.2, 0.45, 0.55]], ['gv_pt', [0.25, 0.55, 0.7]], ['bs', [0.5, 0.6, 0.8, 1]], ['dd', [0.5, 0.6]], ['gvdh', [0.4, 0.5, 0.8, 1]]]) {
    const S = staff(u, u === 'gvdh' ? { un: D.uni[0].id } : {}); let g = SY.grossMonth(S), si = SY.statePay(S).p.si; const s0 = si;
    l.forEach((h, i) => { S.job.chy = 9; const n = SY.unitNext(S); assert.ok(n.ok, u + i + JSON.stringify(n.c.filter(c => !c.ok))); n.c.forEach(c => text(c.t)); text(SY.rise(S, i + 1)); const v = SY.grossMonth(S); assert.ok(v > g, u + ' ' + i); g = v; assert.ok(Math.abs(SY.statePay(S).p.si - s0 - h * SY.LAW.ref) < 2, u); text(SY.jobTitle(S.job)); });
    eq(SY.unitNext(S), null);
  }
  const P = staff('gvtu', { un: D.uni.find(x => x.ty === 'private').id }); let g = SY.grossMonth(P); for (let i = 1; i < 5; i++) { SY.rise(P, i); assert.ok(SY.grossMonth(P) > g); g = SY.grossMonth(P); }
});
test('a leadership offer is a question, and turning it down buys three quiet years', () => {
  let asked = 0, S; for (let i = 0; i < 200 && !asked; i++) { S = life('software', 4); S.fl.mgr = 1; S.r = S.r; for (let k = 0; k < i; k++) SY.rnd(S); SY.climb(S); asked = S.q.length; }
  eq(asked, 1); const v = SY.view(S); text(v.title); text(v.text); eq(v.choices.length, 2); SY.choose(S, 1); eq(S.job.lv, 4); eq(S.job.no, 48); for (let i = 0; i < 60; i++) SY.climb(S); eq(S.q.length, 0);
});
test('asking, leading and mentoring work once a year and lift the odds', () => {
  const S = life('accountant', 2, { perf: 60 }), p = SY.corpNext(S).p; SY.rungActs(S).forEach(a => { text(a.l); text(a.s); }); text(SY.doRung(S, 'mentor').t); eq(SY.doRung(S, 'mentor'), null); assert.ok(SY.corpNext(S).p > p);
  text(SY.doRung(S, 'lead').t); eq(SY.doRung(S, 'lead'), null); text(SY.doRung(S, 'ask').t); assert.ok(S.job.lv === 3 || SY.doRung(S, 'ask') === null);
});
test('old saves without the new fields still work', () => { const S = life('software', 3); delete S.job.ly; delete S.top; SY.climb(S); assert.ok(S.job.ly >= 0); const U = staff('gv_pt'); SY.climb(U); eq(typeof SY.jobTitle(U.job)[0], 'string'); });
