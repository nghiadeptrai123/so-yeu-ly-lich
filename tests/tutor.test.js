/* Local extra pay, researchers by degree, teachers who tutor, tutoring centres. */
const test = require('node:test'), assert = require('node:assert');
const SY = require('../scripts/engine.js');
const prov = n => SY.D.prov.findIndex(p => p.vi === n), HN = prov('Hà Nội'), HCM = prov('TP. Hồ Chí Minh'), HP = prov('Hải Phòng'), DN = prov('Đà Nẵng'), far = SY.D.prov.findIndex(p => !p.big && !SY.LOX[p.vi]);
const life = (seed, p) => { const S = SY.create({ seed, prov: p }); S.q = []; S.age = 35; S.me.p = p; S.edu.lv = 'done'; S.edu.grade = 0; S.fl.moved = 1; S.log = [{ a: 35, y: 2030, i: [] }]; S.cash = 1e9; S.edu.deg = [{ lv: 'dh', f: 'education', a: 22 }]; return S; };
const teach = (seed, p, u, o) => { const S = life(seed, p); S.job = Object.assign({ k: 'unit', u: u || 'gv_pt', n: ['Trường', 'A school'], prov: p, hs: 1, bac: 1, by: 0, vk: 0, hang: 3, y: 5, perf: 60, rate: [3] }, o); S.hist.push({ k: 'unit', u: S.job.u, n: S.job.n, a: 23, z: null }); return S; };
const civil = (p, o) => { const S = life(1, p); S.job = Object.assign({ k: 'civil', lv: 'p', n: ['Sở', 'Department'], prov: p, ng: 'cv', bac: 1, by: 0, vk: 0, post: null, y: 0, perf: 58, rate: [3], tal: 0, plan: 0 }, o); return S; };
const wed = S => { const id = 900; S.rel.push({ id, role: 'spouse', n: 'Nguyễn Thị An', sex: 'F', age: 33, b: 0, alive: true, c: 80, hp: 80 }); return id; };
const near = (a, b) => assert.ok(Math.abs(a - b) <= 2, a + ' vs ' + b), base = 2.34 * 2530000, lx = S => SY.statePay(S).parts.lx;

test('council extra pay follows each resolution and the rating', () => {
  near(lx(civil(HN)), base * 0.8); near(lx(civil(HN, { rate: [4] })), base); near(lx(civil(HN, { rate: [2] })), base * 0.5); assert.equal(lx(civil(HN, { rate: [1] })), 0);
  for (const r of [1, 2, 3, 4]) assert.equal(lx(civil(HCM, { rate: [r] })), lx(civil(HN, { rate: [r] })), 'both cities pay the same'); near(lx(civil(HP)), base * 0.8); near(lx(teach(1, HP)), base * 0.6); near(lx(civil(DN)), base * 0.5); assert.equal(lx(civil(far)), 0);
  near(lx(civil(HN, { post: 'tp_so', ng: 'cvc', rate: [4] })), 4.4 * 2530000);
});
test('a ministry pays more than a department or a commune at the same rating and rank', () => {
  const g = (p, o) => SY.grossMonth(civil(p, o)), ok = (a, b, m) => assert.ok(a > b, m + ': ' + a + ' vs ' + b);
  for (const p of [HN, HCM, HP, DN, far]) for (const r of [2, 3, 4]) for (const bac of [1, 5]) for (const lv of ['p', 'x']) ok(g(HN, { lv: 'c', rate: [r], bac }), g(p, { lv, rate: [r], bac }), [p, r, bac, lv].join());
  for (const [c, l] of [['pho_tp_bo', 'pho_tp_so'], ['tp_bo', 'tp_so'], ['pvt', 'pgd_so'], ['vt', 'gd_so'], ['thu_truong', 'pct_tinh'], ['pho_tt', 'ct_tinh']]) for (const p of [HN, HCM]) ok(g(HN, { lv: 'c', post: c, ng: 'cvcc' }), g(p, { post: l, ng: 'cvcc' }), c);
  for (const bac of [1, 3]) for (const rate of [[2], [3], [4]]) { let last = 0; for (const c of ['pho_tp_bo', 'tp_bo', 'pvt', 'vt', 'thu_truong', 'bo_truong', 'pho_tt', 'thu_tuong']) { const v = g(HN, { lv: 'c', post: c, ng: 'cvcc', bac, rate }); ok(v, last, c + bac + rate); last = v; } }
  const S = civil(HN, { lv: 'c' }), q = SY.statePay(S); near(q.parts.pl, base * 0.3); assert.equal(g(HN, { post: 'ct_tinh' }), g(HN, { post: 'ct_tinh', vk: 13 }), 'no over-scale'); ok(g(HN, { lv: 'c', post: 'bo_truong' }), g(HN, { post: 'ct_tinh' }), 'minister'); const away = civil(HN, { post: 'ct_tinh' }); away.me.p = far; assert.equal(SY.statePay(away).parts.pc, 0, 'the workplace decides, not the home'); assert.equal(q.p.free, q.parts.pl); assert.equal(SY.lawPay({ k: 'civil', lv: 'p' }), 0);
});
test('institutes and lecturers get none; the commune duty rate depends on it', () => {
  assert.equal(lx(teach(1, HN, 'ncv')), 0); assert.equal(lx(teach(1, HN, 'gvdh')), 0);
  assert.equal(SY.statePay(civil(HN, { lv: 'x' })).parts.cvr, 0.25); assert.equal(SY.statePay(civil(far, { lv: 'x' })).parts.cvr, 0.55); assert.equal(SY.statePay(civil(HN, { lv: 'x', rate: [1] })).parts.cvr, 0.55);
});
test('a new teacher in Ho Chi Minh City gets the same as in Hanoi', () => {
  const g = p => SY.grossMonth(teach(1, p, 'gv_cs')); assert.equal(g(HCM), g(HN)); assert.ok(g(HN) > 12.5e6 && g(HN) < 13.5e6); assert.ok(SY.grossMonth(teach(1, far, 'gv_cs')) < 8.5e6);
});
test('researchers are paid by degree', () => {
  const r = d => { const S = teach(1, HN, 'ncv'); S.edu.deg = [{ lv: d, f: 'science' }]; return SY.grossMonth(S); };
  assert.ok(r('dh') < r('ths') && r('ths') < r('ts')); assert.ok(r('ts') > 9.5e6 && r('ts') < 15e6);
});
test('teaching at a centre is legal, taxed and capped at 200 hours', () => {
  const S = teach(3, HN); assert.ok(SY.setTut(S, 'tt', 9)); assert.equal(S.tut.h, 3); const v = SY.tutEst(S, 'tt', 3), c = S.cash; assert.ok(v > 35e6 && v < 80e6);
  for (let i = 0; i < 40; i++) { SY.tutYear(S, SY.G(S)); } assert.equal(S.tut.bad, 0); assert.ok(S.job); assert.ok(S.cash - c >= 40 * v * 0.89); assert.ok(S.tut.f > 60 && S.tut.f <= 100);
  assert.ok(SY.tutRate(teach(1, HN, 'gv_th')) < SY.tutRate(teach(1, HN))); assert.equal(SY.isTut(civil(HN)), null); assert.equal(SY.isTut(teach(1, HN, 'gvdh')), null);
});
test('illegal tutoring gets caught often, first a warning, then dismissal', () => {
  let caught = 0, fired = 0; for (let i = 1; i <= 300; i++) {
    const S = teach(i, HN); SY.setTut(S, i % 2 ? 'nha' : 'lop'); SY.tutYear(S, SY.G(S));
    if (S.tut.bad) { caught++; assert.ok(S.job && S.job.disc); assert.equal(S.tut.m, ''); assert.equal(S.tut.last.v, 0); S.tut.bad = 1; S.tut.m = 'lop'; SY.tutCaught(S, SY.G(S), 0); if (!S.job && S.fl.dismissed) fired++; }
  } assert.ok(caught > 80 && caught < 145, 'caught ' + caught); assert.equal(fired, caught);
});
test('a public teacher opens a centre by leaving, or lets the spouse run one', () => {
  const ty = SY.BIZ.findIndex(b => b.id === 'daythem'), A = teach(5, HN); A.tut = { m: 'tt', h: 1, f: 90, y: 5, bad: 0, sum: 0 }; const b = SY.openBiz(A, 'hkd', ty); assert.equal(A.job, null); assert.equal(A.biz, b); assert.ok(b.q > 50); assert.equal(A.hist[A.hist.length - 2].z, 35);
  const S = teach(6, HN); assert.ok(SY.tutSpOff(S, 'hkd', ty)); assert.equal(SY.tutSpOpen(S, 'hkd', ty), null); const id = wed(S); assert.equal(SY.tutSpOff(S, 'hkd', 0) !== null, true); const x = SY.tutSpOpen(S, 'hkd', ty);
  assert.ok(x); assert.ok(S.job); assert.equal(x.sp, id); assert.equal(S.hist[S.hist.length - 1].z, null); assert.equal(S.hist[S.hist.length - 1].k, 'unit'); assert.ok(SY.tutSpOff(S, 'hkd', ty)); assert.deepEqual(SY.bizActs(S, x), []);
  SY.bizYears(S, SY.G(S)); assert.ok(x.last); assert.equal(SY.tutTake(S), null, 'not while teaching at a public school'); SY.leaveJob(S, 'quit'); assert.ok(SY.tutTake(S)); assert.equal(S.biz, x); assert.equal(x.sp, undefined); assert.ok(!x.off);
  JSON.parse(JSON.stringify(S));
});
test('divorce splits the spouse\'s centre', () => {
  const S = teach(7, HN), ty = SY.BIZ.findIndex(b => b.id === 'lopthem'); wed(S); SY.tutSpOpen(S, 'hkd', ty); const c = S.cash; S.rel.find(r => r.id === 900).role = 'ex'; SY.tutYear(S, SY.G(S)); assert.equal(SY.allBiz(S).length, 0); assert.ok(S.cash > c);
});
test('every tutoring event runs with every choice', () => {
  const ids = Object.keys(SY.EV).filter(k => /^dt_/.test(k)); assert.equal(ids.length, 10);
  for (const id of ids) for (let i = 0; i < 4; i++) for (let seed = 1; seed <= 12; seed++) {
    const S = teach(seed, HN), g = () => SY.G(S); SY.setTut(S, 'tt', 2);
    if (id === 'dt_dungsau') { wed(S); SY.tutSpOpen(S, 'hkd', SY.BIZ.findIndex(b => b.id === 'daythem')); }
    else if (!SY.EV[id].when(S, g())) { SY.openBiz(S, 'hkd', SY.BIZ.findIndex(b => b.id === 'daythem')); S.biz.y = 2; }
    assert.ok(SY.EV[id].when(S, g()), id); SY.enqueue(S, id); const v = SY.view(S); assert.equal(v.id, id); if (i >= v.choices.length) continue;
    const r = SY.choose(S, i); assert.ok(r, id + i); assert.ok(!/[{}]|undefined/.test(JSON.stringify([v.title, v.text, r.text])), id + i + JSON.stringify(r.text));
  }
});
