/* Private universities with interviews, scholarships, the STEM scholarship and graduate study. */
const test = require('node:test'), assert = require('node:assert');
const SY = require('../scripts/engine.js'), D = SY.D;
const uni = id => D.uni.findIndex(u => u.id === id), maj = (u, f) => D.uni[u].maj.findIndex(m => m.f === f);
const teen = (seed, o) => { const S = SY.create({ seed }); S.age = 18; S.year += 18; S.q = [{ id: 'm_nguyenvong', p: {} }]; S.edu.lv = 'done'; S.st.iq = 92; S.edu.exam = { hb: 9.5, sc: { toan: 9.5, van: 8, ly: 9, anh: 9 }, subs: ['toan', 'van', 'ly', 'anh'], grad: 9, pass: true, y: S.year }; Object.assign(S.fl, { ielts: 7.5, sat: 1500, act: 4 }, o); return S; };
const talk = (S, j) => { while (S.q[0] && S.q[0].id === 'm_phongvan') { SY.view(S); const p = S.q[0].p; SY.choose(S, p.o[p.i].indexOf(j)); } };
const student = (id, f, o) => { const S = teen(5), u = uni(id), m = maj(u, f); S.q = []; S.edu.lv = 'uni'; S.edu.uni = Object.assign({ u, m, y: 0, len: 4, gs: [], sch: 0, free: false, stip: 0, pt: 0 }, o); return S; };

test('the four schools admit by application only, and their minimums hold', () => {
  for (const id of ['VIN', 'FUV', 'RMU', 'BUV']) {
    const S = teen(1), u = uni(id); assert.ok(u >= 0, id); assert.equal(SY.chanceOf(S, D.uni[u], D.uni[u].maj[0]).how, 'apply');
    SY.doWishes(S, [{ u, m: 0 }]); assert.ok(!S.edu.uni, id + ' cannot be entered without applying');
  }
  const S = teen(1, { ielts: 5 }); for (const id of ['VIN', 'RMU', 'BUV']) assert.equal(SY.applyHol(S, uni(id), 0), false, id);
  assert.equal(SY.applyHol(S, uni('FUV'), 0), true);
});
test('strong files and good interviews earn more; every award is a real tier; the interview comes before the wishes', () => {
  const sum = {}, tiers = id => [D.hol[id].base, ...D.hol[id].tiers.map(t => t[0])];
  for (const [k, o, j] of [['weak', { sat: 0, act: 0, ielts: 6.5 }, 1], ['strong', {}, 0], ['olympiad', { hsg: { s: 'toan', g: 1 } }, 0]]) { sum[k] = 0; for (let s = 1; s <= 30; s++) for (const id of ['VIN', 'FUV', 'RMU', 'BUV']) {
    const S = teen(s, o); assert.ok(SY.applyHol(S, uni(id), 0)); assert.equal(S.q[0].id, 'm_phongvan'); assert.equal(SY.applyHol(S, uni(id), 0), false); talk(S, j); assert.equal(S.q[0].id, 'm_nguyenvong');
    const a = SY.holApp(S, D.uni[uni(id)]); if (a.ok) { assert.ok(tiers(id).includes(a.sch), id + a.sch); sum[k] += a.sch; } else assert.equal(a.sch, 0);
    if (a.ok) { SY.doWishes(S, [{ u: uni(id), m: 0 }]); assert.equal(S.edu.uni.sch, a.sch); assert.equal(D.uni[S.edu.uni.u].id, id); }
  } }
  assert.ok(sum.strong > sum.weak * 1.5 && sum.olympiad > sum.strong, JSON.stringify(sum));
});
test('VinUni students pay 65% of the list price, and a lost scholarship falls back to that', () => {
  const S = student('VIN', 'it', { sch: 1, gs: [2.4] }), u = S.edu.uni; assert.equal(SY.tuit(D.uni[u.u].maj[u.m]), 815850000);
  SY.holYear(S, SY.G(S)); assert.equal(u.sch, 0.35); delete u.sch; assert.equal(SY.schOf(u), 0.35);
  const R = student('RMU', 'it', { sch: 0.5, gs: [3] }); SY.holYear(R, SY.G(R)); assert.equal(R.edu.uni.sch, 0.5);
});
test('merit scholarship: top marks earn 1.5 times tuition, never at military schools or the four private ones', () => {
  const S = student('BKA', 'it'); assert.equal(SY.merit(S, 3.7), 1.5); assert.equal(SY.merit(S, 3.45), 1.2); assert.equal(SY.merit(S, 3.1), 0); assert.equal(SY.merit(student('VIN', 'it'), 3.9), 0);
  let got = 0; for (let s = 1; s <= 40; s++) { const T = student('BKA', 'it'); T.r = s * 999; T.st.iq = 99; T.eff = 2; const c = T.cash; SY.uniYear(T, SY.G(T)); if (T.edu.uni.mer) { got++; assert.ok(T.cash > c); } } assert.ok(got > 5, 'merit ' + got);
});
test('STEM scholarship: right majors, right subjects, right score, right money', () => {
  assert.deepEqual([D.stem.dh, D.stem.ths, D.stem.ts], [[3.7e6, 4.2e6], [5.5e6, 6.3e6], [7.4e6, 8.4e6]]);
  const S = teen(3), u = D.uni[uni('BKA')], it = u.maj.find(m => m.f === 'it'), biz = u.maj.find(m => m.f === 'business'); assert.ok(SY.stemOk(S, it)); assert.ok(!SY.stemOk(S, biz));
  S.edu.exam.sc.toan = 5; assert.ok(!SY.stemOk(S, it)); S.fl.hsg = { s: 'toan', g: 3 }; assert.ok(SY.stemOk(S, it));
  const V = teen(3); V.edu.exam.sc = { toan: 10, van: 10, su: 10, ly: 10 }; assert.ok(!SY.stemOk(V, it), 'needs two qualifying electives');
  assert.equal(SY.stemYear({ stem: 3.7e6, y: 1, gs: [3] }), 37e6); assert.equal(SY.stemYear({ stem: 3.7e6, y: 1, gs: [2.2] }), 0);
  for (const x of D.uni) for (const m of x.maj) if (m.st) { assert.ok(D.stem.cut[m.st], m.vi); assert.ok(['it', 'electronics', 'engineering', 'science', 'construction'].includes(m.f), m.vi); }
});
test('dropping out means paying the STEM money back', () => {
  const S = student('BKA', 'it', { stem: 3.7e6, stemGot: 74e6, y: 2 }); S.cash = 10e6; S.loans = []; SY.stemBack(S); assert.equal(S.cash, 0); assert.equal(S.loans[0].bal, 64e6); SY.stemBack(S); assert.equal(S.loans.length, 1);
});
test('graduate study: three routes, no tuition on a full stipend, no job while full time', () => {
  const mk = (iq, gpa) => { const S = teen(7); S.age = 23; S.q = []; S.st.iq = iq; const u = uni('BKA'), m = maj(u, 'it'); S.edu.deg = [{ lv: 'dh', f: 'it', u, m, gpa, pr: 0.8 }]; S.fl.nckh = gpa > 3 ? 1 : 0; S.q = [{ id: 'm_sauhoc', p: { lv: 'ths' } }]; return S; };
  let S = mk(80, 3.4), v = SY.view(S); assert.equal(v.choices.length, 4); SY.choose(S, 1); assert.equal(S.edu.pg.st, 5.5e6); assert.equal(SY.canWork(S), false);
  S.cash = 0; SY.pgYear(S, SY.G(S)); assert.ok(S.cash > 0 && S.loans.every(l => l.k !== 'cons') || S.cash === 5.5e6 * 12 - 40e6);
  S = mk(80, 3.4); SY.view(S); SY.choose(S, 0); assert.ok(!S.edu.pg.st && SY.canWork(S));
  let hi = 0, lo = 0; for (let i = 1; i <= 40; i++) for (const [iq, g, w] of [[95, 3.8, 1], [68, 2.7, 0]]) { const T = mk(iq, g); T.r = i * 7331; SY.view(T); SY.choose(T, 2); talk(T, 0); if (T.edu.pg) { assert.deepEqual([T.edu.pg.t, T.edu.pg.st], [0, 20e6]); const c = T.cash; SY.pgYear(T, SY.G(T)); assert.equal(T.cash - c, 240e6); w ? hi++ : lo++; } }
  assert.ok(hi > 30 && lo === 0, hi + ' ' + lo);
});
test('interview questions: three answers each, one best, both languages', () => {
  for (const q of [...SY.ASK, ...SY.LAB]) { assert.equal(q.length, 4); assert.equal(q.slice(1).filter(a => a[1] === 1).length, 1); for (const s of [q[0], ...q.slice(1).map(a => a[0])]) { assert.equal(s.length, 2); s.forEach(x => assert.ok(x && !/[\u2014\u2013]/.test(x))); } }
});
