// Wills, estates, carrying on as an heir, the family tree. Shares are worked by hand from the 2015 Civil Code.
const test = require('node:test'), assert = require('node:assert');
const { SY, family } = require('../scripts/sim.js'), eq = assert.equal, near = (a, b) => assert.ok(Math.abs(a - b) <= 2, a + ' is not ' + b);
const FUN = SY.FUNERAL;
/* a 60-year-old with cash only, so there is no tax unless a test adds one */
function life(cash, rel) {
  const S = SY.create({ seed: 5 }); S.age = 60; S.year = 2086; S.log.push({ a: 60, y: 2086, i: [] }); S.cash = cash; S.rel = []; S.pid = 0;
  for (const [role, age, o] of rel) S.rel.push(SY.person(S, role, Object.assign({ n: 'Lê ' + role + (S.pid || 0), age, iq: 55 }, o)));
  return S;
}
const got = E => Object.fromEntries(E.rows.map(x => [x.key, x.v]));

test('no will: half to the spouse first, then equal shares for spouse, mother and children', () => {
  const S = life(2 * (900e6 + FUN), [['spouse', 58, { sex: 'F', reg: true }], ['mother', 85, { sex: 'F' }], ['child', 30], ['child', 12], ['sib', 50], ['friend', 60]]), E = SY.estate(S);
  eq(E.sp.v, 900e6 + FUN); eq(E.net, 900e6); eq(E.rows.length, 4); E.rows.forEach(x => { eq(x.v, 225e6); eq(x.tax, 0); eq(x.by, 'law'); });
});
test('a will cannot cut minors, parents or the spouse below two thirds of a legal share', () => {
  const S = life(2 * (900e6 + FUN), [['spouse', 58, { sex: 'F', reg: true }], ['child', 30], ['child', 12]]); S.will = { p: { 2: 100 }, ch: 0 };
  const E = SY.estate(S), g = got(E); near(g[1], 200e6); near(g[3], 200e6); near(g[2], 500e6); eq(E.rows.find(x => x.id === 1).by, 'floor');   // 900 / 3 x 2/3
  S.will = { p: {}, ch: 100 }; const F = SY.estate(S); near(F.ch, 500e6); eq(got(F)[2], undefined);                                               // the grown child gets nothing
});
test('what the will leaves out is divided by law, and a gift to someone who died first lapses', () => {
  const S = life(900e6 + FUN, [['child', 30], ['child', 28], ['child', 25], ['friend', 60, { alive: false }]]); S.will = { p: { 1: 40 }, ch: 0 };
  near(got(SY.estate(S))[1], 360e6 + 180e6); near(got(SY.estate(S))[2], 180e6); S.will = { p: { 4: 100 }, ch: 0 }; near(got(SY.estate(S))[3], 300e6);
});
test('grandchildren take the share of a parent who died; siblings only when the first rank is empty; then the State', () => {
  const gc = [{ n: 'Lê A', sex: 'M', age: 9 }, { n: 'Lê B', sex: 'F', age: 5 }];
  let g = got(SY.estate(life(600e6 + FUN, [['child', 40, { alive: false, gc }], ['child', 35], ['sib', 50]]))); eq(g['1g0'], 150e6); eq(g['1g1'], 150e6); eq(g[2], 300e6); eq(g[3], undefined);
  const E = SY.estate(life(600e6 + FUN, [['sib', 50], ['sib', 55], ['friend', 60]])); eq(E.rank, 2); g = got(E); eq(g[1], 300e6); eq(g[3], undefined);
  eq(SY.estate(life(600e6 + FUN, [['friend', 60]])).st, 600e6);
});
test('an unregistered same-sex partner inherits only through a will', () => {
  const S = life(600e6 + FUN, [['spouse', 58, { reg: false }], ['child', 30]]), E = SY.estate(S); eq(E.sp, null); eq(got(E)[1], undefined); eq(got(E)[2], 600e6);
  S.will = { p: { 1: 50 }, ch: 0 }; eq(got(SY.estate(S))[1], 300e6);
});
test('debts stop at the estate; funeral comes first', () => {
  const S = life(100e6, [['child', 30]]); S.loans = [{ k: 'cons', bal: 500e6, rate: 0.1, yrs: 3 }]; const E = SY.estate(S); eq(E.fun, FUN); eq(E.paid, 100e6 - FUN); eq(E.net, 0); eq(E.rows.length, 0);
});
test('tax: 10% of shares above 20m for a child, homes free for family but not for a friend', () => {
  const S = life(FUN, [['child', 30], ['friend', 60]]); S.assets = [{ k: 'home', n: ['', ''], v: 1e9, y: 3 }]; S.inv.stock = 1e9;
  S.will = { p: { 1: 50, 2: 50 }, ch: 0 }; const E = SY.estate(S), a = E.rows.find(x => x.id === 1), b = E.rows.find(x => x.id === 2), k = 1e9 / E.gross;
  near(a.tax, (a.v * k - 20e6) * 0.1); near(b.tax, (b.v * 2 * k - 20e6) * 0.1);
});
test('writing a will: fee, limits, revoking', () => {
  const S = life(100e6, [['child', 30], ['ex', 50]]); eq(SY.setWill(S, { p: { 1: 80 }, ch: 30 }), null); eq(SY.setWill(S, { p: { 2: 10 }, ch: 0 }), null);
  assert.ok(SY.setWill(S, { p: { 1: 80 }, ch: 20 })); eq(S.cash, 100e6 - SY.WILLFEE); eq(S.will.p[1], 80); assert.ok(SY.setWill(S, { p: {}, ch: 0 })); eq(S.will, null); S.age = 17; eq(SY.setWill(S, { p: { 1: 50 }, ch: 0 }), null);
});
test('the heir keeps the year, name, parents and money, and gets the home when the share covers it', () => {
  const S = life(1e9 + FUN, [['spouse', 58, { n: 'Trần Thị Mai', sex: 'F', reg: false }], ['child', 30, { n: 'Lê An', sex: 'M', indep: 1, job: ['lao động', 'worker'], sp: { n: 'Vũ Hà', sex: 'F', age: 29 }, gc: [{ n: 'Lê Bi', sex: 'M', age: 3 }] }], ['child', 12, { n: 'Lê Tí', sex: 'M' }]]);
  S.assets = [{ k: 'home', n: ['Nhà', 'House'], v: 6e8, y: 3, p: S.me.p }]; SY.die(S, ['tuổi già', 'old age']); eq(SY.heirs(S).length, 3);
  const N = SY.heirLife(S, '2'); eq(N.year, 2086); eq(N.age, 30); eq(N.me.n, 'Lê An'); eq(N.gen, 2); eq(N.assets.length, 1); assert.ok(N.cash >= 2e8 - 2); eq(N.edu.lv, 'done'); assert.ok(N.job && N.si.y >= 10);
  const r = k => N.rel.filter(x => x.role === k); eq(r('spouse')[0].n, 'Vũ Hà'); eq(r('child')[0].n, 'Lê Bi'); eq(r('sib')[0].n, 'Lê Tí'); eq(r(S.me.sex === 'M' ? 'father' : 'mother')[0].alive, false);
  const K = SY.heirLife(S, '3'); eq(K.edu.grade, 7); eq(K.job, null); eq(K.cash, 0); assert.ok(K.inv.dep > 0 || K.assets.length); eq(SY.heirLife(S, '99'), null);
});
test('tree: grandparents, parents, siblings, me, children, grandchildren, each once', () => {
  let seen = 0; for (let i = 1; i <= 25; i++) for (const S of family(7000 + i, 'average', 3)) if (S.gen > 1) { seen++; const T = SY.tree(S); assert.ok(T.root.k.length); eq(T.gen, S.gen); }
  assert.ok(seen > 15, seen + ' heirs');
});
test('60 families over four generations: no crash, estates add up, saves reload', () => {
  const bad = []; let gen = 0; for (let i = 1; i <= 60; i++) try { gen = Math.max(gen, family(i, ['average', 'random', 'owner', 'civil'][i % 4], 4).length); } catch (e) { bad.push(i + ' ' + e.stack.split('\n').slice(0, 3).join('|')); }
  assert.deepEqual(bad, []); eq(gen, 4);
});
test('an old save that only counted grandchildren gets names for them', () => { const S = life(1e6, [['child', 40, { wed: 1, gk: 2 }]]); SY.kinFix(S); eq(S.rel[0].gc.length, 2); assert.ok(S.rel[0].sp.n); });
