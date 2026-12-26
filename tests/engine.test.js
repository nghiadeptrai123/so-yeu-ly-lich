// Hand-worked numbers for everything section 5 of HANDOFF.md corrected.
const test = require('node:test'), assert = require('node:assert');
const SY = require('../scripts/engine.js');
const { LAW, law } = SY, eq = assert.equal;
const life = (o, age) => { const S = SY.create(Object.assign({ seed: 5 }, o)); S.age = age || 30; S.log.push({ a: S.age, y: 2026 + S.age, i: [] }); return S; };
const prov = vi => SY.D.prov.findIndex(p => p.vi === vi);
const civil = (S, o) => { S.job = Object.assign({ k: 'civil', lv: 'x', n: ['UBND', 'UBND'], prov: S.me.p, ng: 'cv', bac: 1, by: 0, vk: 0, post: null, y: 0, perf: 58, rate: [], tal: 0, plan: 0 }, o); return S; };
const small = SY.D.prov.findIndex(p => !p.big && !SY.LOX[p.vi]), HN = prov('Hà Nội');

test('1. junior officer scale has ten steps', () => { eq(SY.NG.cs.c.length, 10); eq(SY.NG.cs.c[8], 4.58); eq(SY.NG.cs.c[9], 4.89); });
test('2. commune specialist, step 1, outside the big cities: 55% duty allowance', () => {
  const S = civil(life({ prov: small })), p = SY.statePay(S), s = law.payslip(p.p);
  eq(p.p.si, 5920200);                    // 2.34 x 2,530,000
  eq(p.p.extra, 3256110);                 // 55%
  eq(s.ins, 473616 + 88803);              // 8% and 1.5%, no unemployment insurance
  eq(s.tax, 0); eq(s.net, 5920200 + 3256110 - 562419);
});
test('2. duty allowance is 25% in Hà Nội and at province or central level', () => {
  eq(SY.statePay(civil(life({ prov: HN }))).p.extra, 1480050 + 4736160);   // plus 0.8 times salary, Hà Nội resolution 52/2026
  eq(SY.statePay(civil(life({ prov: small }), { lv: 'p' })).p.extra, 1480050);
});
test('3 and 4. teachers and doctors: professional allowance, no seniority', () => {
  eq(SY.UNIT.gv_th.pc, 0.45); eq(SY.UNIT.gv_cs.pc, 0.40); eq(SY.UNIT.gv_pt.pc, 0.40); eq(SY.UNIT.gvdh.pc, 0.25);
  for (const k of ['bs', 'dd', 'ds']) eq(SY.UNIT[k].pc, 0.40);
  const S = life({ prov: small }); S.job = { k: 'unit', u: 'gv_th', n: ['', ''], prov: small, bac: 1, by: 0, vk: 0, hang: 3, y: 12, hs: 1, perf: 58, rate: [] };
  const s = law.payslip(SY.statePay(S).p);
  eq(s.gross, 5920200 + 2664090); eq(s.net, 5920200 + 2664090 - 621621);   // 10.5% of the base salary
});
test('officers: seniority 5% after five years, one more point a year', () => {
  const S = life(); S.job = { k: 'army', r: 2, y: 10, rate: [], prov: S.me.p };
  eq(SY.statePay(S).p.si, Math.round(5.00 * 1.10 * 2530000)); S.job.y = 4; eq(SY.statePay(S).p.si, 12650000);
});
test('5. police service ages depend on sex', () => {
  const p = SY.SQAGE.police; eq(p.M[3], 55); eq(p.M[4], 57); eq(p.F[5], 55); eq(p.M[6], 60); eq(p.F[6], 58); eq(p.M[7], 62); eq(p.F[8], 60);
});
test('7. years in the field are an alternative to the post below', () => {
  const S = civil(life({ prov: small }, 35)); S.edu.deg.push({ lv: 'dh', f: 'law', gpa: 3 }); S.pol = 2; S.job.rate = [3, 3, 3]; S.job.plan = 2;
  S.xp._civ = 4; const c = SY.postChecks(S, 'tp_xa'); assert.ok(c.every(x => x.ok), JSON.stringify(c.filter(x => !x.ok)));
  S.xp._civ = 3; eq(SY.postChecks(S, 'tp_xa').filter(x => !x.ok).length, 1);
  S.job.post = 'pho_tp_xa'; S.job.py = 1; assert.ok(SY.postChecks(S, 'tp_xa').every(x => x.ok));
  for (const k of ['pct_xa', 'ct_xa', 'pct_tinh', 'ct_tinh']) eq(SY.POST[k].asm, 1);
});
test('promotion: Prime Minister needs a National Assembly seat and full membership', () => {
  const S = civil(life({}, 50), { lv: 'c', post: 'pho_tt', py: 2, plan: 8, rate: [4, 4, 4], ng: 'cvcc' }); S.edu.deg.push({ lv: 'dh', f: 'law', gpa: 3 }); S.pol = 3; S.xp._civ = 25;
  eq(SY.postChecks(S, 'thu_tuong').filter(x => !x.ok).length, 2); S.party = { st: 'ct', a: 25 };
  const bad = SY.postChecks(S, 'thu_tuong').filter(x => !x.ok); eq(bad.length, 1); assert.match(bad[0].t[1], /National Assembly/);
  S.dep = { a: 50 }; assert.ok(SY.postChecks(S, 'thu_tuong').every(x => x.ok)); assert.ok(SY.postChance(S, 'thu_tuong') < 0.06);
});
test('civil raise after three years on the step: 2.34 to 2.67', () => {
  const S = civil(life({ prov: small })); S.job.perf = 50; for (let i = 0; i < 3; i++) { S.job.perf = 50; SY.stateYear(S, SY.G(S)); }
  eq(S.job.bac, 2); eq(SY.hsOf(S.job), 2.67);
});
test('8. soldiers: first-year allowance and 25.3m on discharge', () => {
  eq(SY.soldierPay(1), 12903000);         // six months at 0.40 and six at 0.45
  eq(LAW.soldier[0] * LAW.ref, 1012000); eq(LAW.ref * LAW.discharge, 25300000);
  const S = life({ sex: 'M' }, 20); SY.enlist(S); SY.workYear(S); const c = S.cash; SY.workYear(S); eq(S.cash - c, SY.soldierPay(2) + 25300000); eq(S.mil, null);
});
test('9. pension', () => {
  const S = life({ sex: 'M' }, 62); S.si = { y: 20, sum: 20 * 10e6, un: 0, unBase: 0 }; eq(SY.pensionCalc(S).pen, 4500000);
  S.si = { y: 37, sum: 37 * 10e6, un: 0, unBase: 0 }; eq(SY.pensionCalc(S).pen, 7500000); eq(SY.pensionCalc(S).lump, 10000000);  // two years over: 2 x 0.5 month
  S.me.sex = 'F'; S.si = { y: 15, sum: 15 * 8e6, un: 0, unBase: 0 }; eq(SY.pensionCalc(S).pen, 3600000);
});
test('10. social pension of 540,000 a month from 75', () => {
  const S = life({}, 75); S.ret = { pen: 0, a: 62 }; const c = S.cash; SY.workYear(S); eq(S.cash - c, 6480000);
  const T = life({}, 74); T.ret = { pen: 0, a: 62 }; const d = T.cash; SY.workYear(T); eq(T.cash, d);
});
test('11. a medical degree is not enough without a licence', () => {
  const S = life({}, 26), o = SY.D.occ.find(x => x.id === 'doctor'), u = SY.D.uni.findIndex(x => x.maj.some(m => m.vi === 'Y khoa')), m = SY.D.uni[u].maj.findIndex(x => x.vi === 'Y khoa');
  S.edu.deg.push({ lv: 'dh', f: 'medicine', u, m, gpa: 3 }); eq(SY.qualifies(S, o), false); S.fl.lic = 26; eq(SY.qualifies(S, o), true);
  eq(SY.qualifies(S, SY.D.occ.find(x => x.id === 'dentist')), false);
});
test('12. pilots have very low odds', () => {
  const S = life(); S.st.iq = 95; S.st.rep = 95; assert.ok(SY.jobOdds(S, { o: SY.D.occIx.pilot, lv: 0, diff: 0, k: 'soe', rp: 1 }) <= 0.04);
});
test('14. household business tax', () => {
  const pho = SY.BIZ.find(b => b.id === 'pho');
  eq(SY.hkdTax(9e8, 2e8, pho).total, 0); eq(SY.hkdTax(1e9, 2e8, pho).total, 0);
  assert.deepEqual(SY.hkdTax(2e9, 4.8e8, pho), { vat: 60e6, pit: 15e6, total: 75e6 });      // 3% VAT; 1.5% of the billion above the threshold beats 15% of profit
  assert.deepEqual(SY.hkdTax(5e9, 1e9, pho), { vat: 150e6, pit: 170e6, total: 320e6 });      // above 3bn: 17% of profit
  eq(SY.citTax(2e9, 1e8), 15e6); eq(SY.citTax(20e9, 1e9), 170e6); eq(SY.citTax(60e9, 1e9), 200e6);
});
test('15. working abroad', () => { const A = SY.ABROAD; eq(A.kr.dep, 100e6); eq(A.kr.max, 39); eq(A.kr.pay, 40e6); eq(A.tw.pay, 27e6); eq(A.jp.bonus, 600000 * 170); assert.ok(A.de.pay >= 77e6 && A.de.pay <= 90e6); });
test('16 and 17. admission: best margin over its own cutoff, priority tapering, 15 wishes', () => {
  const S = life({}, 18); S.me.kv = 'KV1'; S.edu.exam = { sc: { toan: 9, ly: 9, hoa: 9, van: 8 } };
  eq(SY.bestCombo(S, { cb: ['A00'], c30: 27 }).tot, 27.3);            // (30 - 27) / 7.5 x 0.75
  S.me.kv = 'KV3'; const b = SY.bestCombo(S, { cb: ['A00', 'C01'], c30: 27, by: { A00: 28, C01: 25 } }); eq(b.c, 'C01'); eq(b.gap, 1);
  eq(SY.priority(Object.assign({}, S, { me: { kv: 'KV1' } }), 20), 0.75);
  S.fl.bonus = 9; eq(SY.bestCombo(S, { cb: ['A00'], c30: 27 }).tot, 30); eq(SY.REG.maxWish, 15); eq(SY.REG.maxTeach, 5); eq(SY.REG.bonusCap, 3);
});
test('wishes: the highest one you qualify for wins', () => {
  const S = life({}, 18); S.me.kv = 'KV3'; S.edu.exam = { sc: { toan: 8, ly: 8, hoa: 8, van: 8 }, pass: true };
  const r = SY.D.rows.filter(x => { const m = SY.D.uni[x.u].maj[x.m]; return m.c30 && !m.by && (m.cb || []).includes('A00'); });
  const c = x => SY.D.uni[x.u].maj[x.m].c30, hi = r.find(x => c(x) > 26), ok = r.find(x => c(x) < 23 && c(x) > 20), low = r.find(x => c(x) < 18);
  const w = SY.submitWishes(S, [hi, ok, low]); eq(w.hit.u, ok.u); eq(w.hit.m, ok.m); assert.deepEqual(w.list.map(x => x.ok), [false, true, true]);
});
test('Computer Science at HUST: 29.27, open to top marks only', () => {
  const u = SY.D.uni.findIndex(x => x.id === 'hust'), U = SY.D.uni[u < 0 ? 0 : u], m = U.maj.find(x => /IT1|Khoa học máy tính/.test(x.c + x.vi)); eq(m.c30, 29.27);
  const S = life({}, 18); S.me.kv = 'KV3'; S.edu.exam = { sc: { toan: 9.8, ly: 9.75, hoa: 9.75, van: 8 } }; eq(SY.chanceOf(S, U, m).ok, true);
  S.edu.exam.sc = { toan: 6, ly: 6, hoa: 6, van: 7 }; eq(SY.chanceOf(S, U, m).ok, false);
});
test('18. economy and births', () => { const E = SY.ECO; assert.deepEqual(E.q.map(x => Math.round(x / 1e4)), [213, 384, 527, 697, 1182, 2500, 6700, 34000]); eq(E.depNom.toFixed(4), '0.0569'); eq(E.homeNom, 0.13); eq(E.nhxhNom, 0.054); eq(SY.BOY, 0.523); });
test('19. birth leave and the two-child payment', () => {
  eq(SY.birthLeave('F', 1, 1), 6); eq(SY.birthLeave('F', 2, 1), 7); eq(SY.birthLeave('F', 3, 1), 6); eq(SY.birthLeave('F', 2, 2), 7);
  eq(SY.birthLeave('M', 1, 1), 5); eq(SY.birthLeave('M', 2, 1), 10); eq(SY.birthLeave('M', 3, 1), 5); eq(LAW.twoKids, 2000000);
  const S = life({ sex: 'F' }, 30); S.rel.push({ id: 90, role: 'child', n: 'A B', sex: 'M', age: 3, alive: true, c: 80, iq: 50 }); const c = S.cash; SY.baby(S); eq(S.cash - c, 2 * 2530000 + 2000000);
});
test('unemployment benefit, prizes, voluntary insurance', () => {
  assert.deepEqual(law.dole(10e6, 24, 1), { month: 6e6, n: 3, total: 18e6 }); eq(law.dole(10e6, 48, 1).n, 4); eq(law.dole(100e6, 24, 1).month, 28500000); eq(law.dole(10e6, 11, 1).total, 0);
  eq(law.prizeTax(2e9), 198e6); eq(law.prizeTax(20e6), 0);
  const S = life({}, 40); S.fl.vsi = 3e6; const c = S.cash; SY.workYear(S); eq(c - S.cash, 594000 * 12); eq(S.si.y, 1);
});
test('home sale: 2% tax unless it is the only home', () => {
  const S = life({}, 40); S.assets = [{ k: 'home', n: ['', ''], v: 1e9, y: 3 }]; eq(SY.saleOf(S, 0).tax, 0); S.assets.push({ k: 'home', n: ['', ''], v: 1e9, y: 3 }); eq(SY.saleOf(S, 0).tax, 19600000);
  S.assets = [{ k: 'home', n: ['', ''], v: 1e9, y: 3, noxh: 1 }]; assert.ok(SY.saleOf(S, 0).off);
});
test('self-nominated National Assembly candidates almost never win', () => {
  let w = 0; for (let i = 0; i < 2000; i++) { const S = life({ seed: i }, 45); S.st.rep = 70; SY.runFor(S, 'q', true); if (S.dep) w++; } assert.ok(w < 20, w + ' of 2000');
});
test('the same seed gives the same life', () => {
  const { play } = require('../scripts/sim.js'); eq(JSON.stringify(play(77, 'average').S), JSON.stringify(play(77, 'average').S));
});

test('property: centre costs more, prices follow the district table, land is taxed like a home', () => {
  for (const P of SY.D.prov) { const Z = P.z.filter(z => 'cnvo'.includes(z[7])), last = P.z[P.z.length - 1]; assert.ok(Z.length >= 2); for (let i = 1; i < Z.length; i++) { assert.ok(Z[i][3] < Z[i - 1][3], P.vi); assert.ok(Z[i][4] < Z[i - 1][4], P.vi); } assert.ok(P.z.every(z => z === last || z[4] > last[4]), P.vi + ': countryside is cheapest'); }
  const S = life({ prov: HN }, 35), by = id => SY.shop(S).find(x => x.id === id);
  eq(SY.D.prov[HN].z[0][4], 393e6); eq(by('ngo@0').v, 40 * 393e6); eq(by('ch70@2').v, 70 * 60e6); eq(by('dat@3').v, Math.round(80 * 62e6 * 0.8 / 1e5) * 1e5); assert.ok(!by('dat@0'));
  S.cash = 20e9; const r = SY.buy(S, 'dat@3', 'cash'); assert.ok(r.ok); eq(S.assets[S.assets.length - 1].k, 'land'); assert.ok(!SY.ownHome(S)); assert.match(r.t[1], /an 80 m²/);
  assert.ok(SY.buy(S, 'ch45@3', 'cash').ok); assert.ok(SY.ownHome(S)); assert.ok(SY.saleOf(S, S.assets.length - 1).tax > 0);
});
