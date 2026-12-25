// Family living standards: eight classes, sized from published figures, that work in every part of a life.
const test = require('node:test'), assert = require('node:assert');
const SY = require('../scripts/engine.js'), { play } = require('../scripts/sim.js'), eq = assert.equal;
const prov = vi => SY.D.prov.findIndex(p => p.vi === vi), HN = prov('Hà Nội'), near = (a, b, r) => assert.ok(Math.abs(a / b - 1) < r, a + ' vs ' + b);

test('each class earns more than the one below, and matches the published figures', () => {
  eq(SY.CLASS.length, 8); eq(SY.ECO.q.length, 8);
  for (let q = 2; q <= 8; q++) assert.ok(SY.ECO.q[q - 1] > SY.ECO.q[q - 2] * 1.2, 'class ' + q);
  near(SY.ECO.q[4], 11.8e6, 0.01); near(SY.famPer(5, HN), 16.085e6, 0.05); near(SY.famPer(5, prov('Quảng Ninh')), 12.545e6, 0.1);
  /* the three top classes together give the top 5% the share of income they come from */
  const top1 = 0.9 * SY.ECO.q[6] + 0.1 * SY.ECO.q[7]; near(top1, 15.74 * SY.ECO.natInc, 0.02);
  for (const [n, v] of [['Điện Biên', 2.583e6], ['Cao Bằng', 2.69e6], ['Lai Châu', 2.92e6], ['Sơn La', 3.052e6], ['Tuyên Quang', 3.306e6]]) { eq(SY.D.prov[prov(n)].inc, v); eq(SY.D.prov[prov(n)].incE, 0); }
});
test('a random life can start in any class, the rich ones rarely', () => {
  const n = Array(9).fill(0); for (let s = 1; s <= 6000; s++) n[SY.create({ seed: s }).fam.q]++;
  for (let q = 1; q <= 4; q++) near(n[q], 1200, 0.12); near(n[5] + n[6] + n[7] + n[8], 1200, 0.12); near(n[6], 240, 0.3); near(n[7], 54, 0.5); assert.ok(n[8] < 25);
});
test('whole lives run in every class, in the poorest and the richest province', () => {
  for (let q = 1; q <= 8; q++) for (const p of [HN, prov('Điện Biên')]) for (let s = 1; s <= 4; s++) { const S = SY.create({ seed: s * 31 + q, prov: p, q }); eq(S.fam.q, q); assert.ok(S.rel[0].job && S.fam.inc > 0); play(s, s % 2 ? 'average' : 'random', { S }); assert.ok(!S.alive); assert.ok(Number.isFinite(S.cash)); }
});
test('questions about money at home only come up in well-off families with a parent alive', () => {
  const L = Object.values(SY.EV).filter(e => /^gi_/.test(e.id)); eq(L.length, 8);
  for (const e of L) { const S = SY.create({ seed: 3, prov: HN, q: 8 }); S.age = e.a[0] + 1; S.edu.grade = 8; const g = SY.G(S); assert.ok(e.when(S, g), e.id); S.fam.q = 5; assert.ok(!e.when(S, g), e.id); S.fam.q = 8; S.rel.forEach(r => { r.alive = false; }); assert.ok(!e.when(S, SY.G(S)), e.id); }
});
test('a family that loses its money really earns less, but stays above the poor classes', () => {
  const S = SY.create({ seed: 3, prov: HN, q: 7 }), a = S.fam.inc; SY.famFall(S, 1); eq(S.fam.q, 6); near(S.fam.inc, a * SY.ECO.q[5] / SY.ECO.q[6], 0.01);
  SY.famFall(S, 2); SY.famFall(S, 2); eq(S.fam.q, 3);
});
