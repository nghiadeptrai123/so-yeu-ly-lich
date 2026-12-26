/* Money in and out of a business, and the owner's projects. */
const test = require('node:test'), assert = require('node:assert'), eq = assert.strictEqual, SY = require('../scripts/engine.js');
const co = (o, i) => { const S = SY.create({ seed: 4 }); S.age = 40; S.year += 40; S.q = []; S.st.rep = 60; S.log = [{ a: 40, y: S.year, i: [] }]; S.cash = 1e11; const b = SY.openBiz(S, 'cty', i || 0); Object.assign(b, { y: 4, q: 70, g: 2, eq: 4e9, val: 6e9, last: { rev: 5e9, profit: 1.5e9, tax: 2e8 } }, o); return [S, b]; };
test('putting in capital costs exactly that much, grows the business, and doubling capital is not doubling size', () => {
  const [S, b] = co(), c = S.cash, g = b.g, r = SY.capMove(S, b, 'in', 4e9); eq(c - S.cash, 4e9); eq(b.eq, 8e9); assert.ok(b.g / g > 1.4 && b.g / g < 1.5); assert.match(r.t[0], /góp thêm 4 tỷ/); eq(b.own, 1);
  eq(SY.capMove(S, b, 'in', 5e6), null); S.cash = 0; S.inv.dep = 0; eq(SY.capMove(S, b, 'in', 1e8), null);
});
test('a household business can take capital too, but not borrow in its own name', () => {
  const [S] = co(); S.more = []; S.biz = null; const b = SY.openBiz(S, 'hkd', 0); assert.ok(SY.capMove(S, b, 'in', 1e8)); assert.ok(SY.capLim(S, b, 'loan').off);
});
test('with co-owners, new money from you raises your share and never past 100%', () => {
  const [S, b] = co({ own: 0.6, val: 3.6e9 }); SY.capMove(S, b, 'in', 2e9); eq(b.own, 0.7); SY.capMove(S, b, 'in', 9e10); assert.ok(b.own > 0.9 && b.own <= 1);
});
test('company loans: limits, interest in the accounts, paid down from profit, cleared by the owner', () => {
  const [S, b] = co(), l = SY.capLim(S, b, 'loan'); assert.ok(l.max > 0 && l.max <= b.eq * 0.8); eq(S.loans.length, 0); const c = S.cash; SY.capMove(S, b, 'loan', 1e12); eq(b.debt, l.max); eq(S.cash, c); eq(S.loans.length, 0);
  S.age++; S.year++; S.yr = {}; const d = b.debt; SY.bizYears(S, SY.G(S)); if (S.biz) { assert.ok(b.last.int > 0); if (b.last.net > 0) assert.ok(b.debt < d); if (b.debt) { SY.capMove(S, b, 'pay', b.debt); eq(b.debt, undefined); } }
  const [T, x] = co({ last: { profit: -1, tax: 0 } }); assert.ok(SY.capLim(T, x, 'loan').off);
});
test('capital comes out only after two years, never below the starting capital, once a year', () => {
  const [S, b] = co({ y: 1 }); assert.match(SY.capLim(S, b, 'out').off[0], /2 năm/); b.y = 2; const c = S.cash, e = b.eq, r = SY.capMove(S, b, 'out', 1e12); eq(S.cash - c, r.v); eq(b.eq, e - r.v); assert.ok(b.eq >= b.cap); assert.ok(SY.capLim(S, b, 'out').off);
  const [T, x] = co(); SY.capMove(T, x, 'loan', 1e12); x.debt = x.eq * 0.8; assert.ok(SY.capLim(T, x, 'out').off, 'debts first');
});
test('putting money in and selling at once is never a profit', () => {
  for (const own of [1, 0.6]) { const [S, b] = co({ own, val: 6e9 * own }), [T, x] = co({ own, val: 6e9 * own }); SY.capMove(S, b, 'in', 5e9); SY.sellBiz(S, b); SY.sellBiz(T, x); assert.ok(S.cash <= T.cash + 2e7, own + ': ' + (S.cash - T.cash)); }
});
test('every project works once a year, charges what it says and leaves sane numbers', () => {
  const seen = {}; for (const i of SY.CO.keys()) for (const q of [40, 72]) for (const id of ['inv10', 'inv', 'inv30', 'back', 'tech', 'prod', 'train', 'tm', 'fr', 'ex', 'ma', 'ceo', 'esop', 'cut', 'swap', 'br']) {
    const [S, b] = co({ q, own: id === 'back' ? 0.7 : 1 }, i); if (id === 'swap') { SY.openBiz(S, 'hkd', 0); S.more[0].y = 1; }
    const x = id === 'swap' ? S.more[0] : b, a = SY.bizActs(S, x).find(k => k.id === id); if (!a || a.off) continue; const c = S.cash; assert.ok(SY.doBiz(S, x, id).t[1]); seen[id] = 1; assert.ok(S.cash <= c); for (const k of ['g', 'q', 'eq', 'own', 'val']) assert.ok(Number.isFinite(x[k]) && x[k] > 0, id + ' ' + k); assert.ok(x.own <= 1);
    const again = SY.bizActs(S, x).find(k => k.id === id); if (again && id !== 'swap') assert.ok(again.off, id + ' twice'); if (id === 'swap') { eq(S.biz, x); eq(SY.allBiz(S).length, 2); }
  }
  eq(Object.keys(seen).length, 16);
});
test('a listed company can issue shares; the owner keeps between 20% and 80%', () => {
  const [S, b] = co({ eq: 4e10, np: [5e9, 5e9], acc: 1e10, val: 6e10, last: { profit: 6e9, tax: 1e9 } }); assert.ok(SY.ipo(S, b, 0.2)); assert.ok(SY.capLim(S, b, 'in').off); S.year++; const o = b.own; assert.ok(SY.doBiz(S, b, 'iss')); assert.ok(b.own < o && b.own >= 0.2); SY.capMove(S, b, 'in', 1e12); assert.ok(b.own <= 0.8); assert.ok(SY.capLim(S, b, 'out').off);
});
test('a business never closes in a profitable year, and the first losing year gives the owner a choice', () => {
  let closed = 0, asked = 0;
  for (let i = 1; i <= 240; i++) {
    const S = SY.create({ seed: i * 7 }); S.age = 28; S.year += 28; S.q = []; S.edu.lv = 'done'; S.cash = 2e10; S.log = [{ a: 28, y: S.year, i: [] }];
    const b = SY.openBiz(S, i % 2 ? 'cty' : 'hkd', i % 8); b.q = 45;
    for (let y = 0; y < 15 && S.biz; y++) {
      S.age++; S.year++; S.yr = {}; S.log.push({ a: S.age, y: S.year, i: [] }); const c = S.cash; SY.bizYears(S, SY.G(S)); const own = b.k === 'hkd' && !b.up;
      if (!S.biz) { closed++; assert.ok(b.last.profit < 0 && (b.neg >= 2 || b.eq <= 0), 'closed while in profit, seed ' + i); }
      else if (b.last.profit < 0) { asked++; eq(SY.view(S).id, 'b_lo'); if (!own) assert.ok(S.cash >= c, 'a company absorbs its own loss'); SY.choose(S, y % 2 ? 0 : 3); }
      S.q = [];
    }
  }
  assert.ok(closed > 20 && asked > closed, closed + ' ' + asked);
});
test('each answer to a losing year does what it says', () => {
  for (const k of [0, 1, 2, 3]) {
    const [S, b] = co({ neg: 1, last: { profit: -5e8, tax: 0, net: -5e8, rev: 5e9 } }), c = S.cash, e = b.eq, g = b.g; SY.enqueue(S, 'b_lo', { h: b.h, n: ['a', 'a'], v: SY.M(5e8), raw: 5e8, y: 1 }); const v = SY.view(S); eq(v.choices ? v.choices.length : 4, 4); SY.choose(S, k);
    if (k === 0) { eq(c - S.cash, 3e8); eq(b.eq - e, 3e8); assert.ok(b.aid > 0.2); } if (k === 1) assert.ok(b.g < g && S.cash === c); if (k === 2) { eq(S.biz, null); assert.ok(S.cash > c); } if (k === 3) { eq(S.cash, c); eq(b.aid, undefined); }
  }
});
