/* The stock exchange and businesses: taxes, trading, the rules on owning and listing a business. */
const test = require('node:test'), assert = require('node:assert'), eq = assert.equal;
const SY = require('../scripts/engine.js');
const life = (age, seed) => { const S = SY.create({ seed: seed || 3 }); S.age = age; S.year += age; S.st.iq = 65; S.st.rep = 60; S.log = [{ a: age, y: S.year, i: [] }]; S.q = []; SY.market(S); return S; };
const year = S => { S.age++; S.year++; S.yr = {}; SY.marketYear(S); };

test('invented tickers have four letters, so they can never be a real three-character code', () => {
  assert.equal(SY.STK.length, 12); for (const c of SY.STK) assert.match(c.id, /^[A-Z]{4}$/);
});
test('buying and selling shares: fees, 0.1% tax on the sale, nothing for free', () => {
  const S = life(30); S.cash = 100e6; const n = SY.canBuy(S, 'TRAU', 1), p = S.ex.c.TRAU.p;
  assert.ok(SY.trade(S, 'TRAU', n + 1) === null); assert.ok(SY.trade(S, 'TRAU', n).ok); assert.ok(S.cash >= 0 && S.cash < p * 1.01);
  const before = S.cash, tax = S.tot.tax, r = SY.trade(S, 'TRAU', -n); eq(r.tax, Math.round(n * p * 0.001)); eq(S.tot.tax - tax, r.tax); assert.ok(S.cash - before < n * p && S.cash < 100e6); eq(S.ex.h.TRAU, undefined);
  assert.equal(SY.trade(life(17), 'TRAU', 1), null);
});
test('dividends are paid after 5% tax', () => {
  const S = life(30); S.ex.h.MAYS = [1000, 62800000]; S.ex.off = []; S.ex.c.MAYS.d = 2000; S.ex.c.MAYS.h.push(62800); S.cash = 0; SY.portfolioYear(S); eq(S.cash, 1900000);
});
test('the index stays believable over eighty years and averages 4 to 7% a year', () => {
  let sum = 0, n = 0; for (let s = 1; s <= 200; s++) { const S = life(0, s); for (let i = 0; i < 80; i++) { year(S); sum += S.mk.stock; n++; } const e = S.ex.ix[80]; assert.ok(e > 400 && e < 40000, 'index ' + e); }
  assert.ok(sum / n > 0.04 && sum / n < 0.07, String(sum / n));
});
test('one household business per person, companies on top, three in all', () => {
  const S = life(30); S.cash = 1e11; SY.openBiz(S, 'hkd', 0); assert.ok(SY.bizList(S, 'cty')[0].why.length);
  S.biz.y = 1; assert.ok(SY.bizList(S, 'hkd')[0].why.length); eq(SY.bizList(S, 'cty')[0].why.length, 0);
  assert.ok(SY.doBiz(S, S.biz, 'up')); eq(SY.isCo(S.biz), true); eq(SY.bizList(S, 'hkd')[1].why.length, 0);
  SY.openBiz(S, 'hkd', 1); S.more[0].y = 1; SY.openBiz(S, 'cty', 0); S.more[1].y = 1; eq(SY.allBiz(S).length, 3); assert.ok(SY.bizList(S, 'cty')[0].why.length);
});
test('civil servants may not run a business, and a listed stake survives retirement', () => {
  const S = life(40); S.cash = 1e10; SY.openBiz(S, 'cty', 0); S.job = { k: 'civil' }; assert.ok(SY.bizList(S, 'cty')[0].why.length); SY.leaveBiz(S); eq(S.biz, null); eq(SY.allBiz(S).length, 0);
  const T = life(60); T.cash = 1e10; const b = SY.openBiz(T, 'cty', 0); Object.assign(b, { eq: 4e10, np: [1e10, 1e10], acc: 1e10, y: 5, last: { profit: 1.2e10, tax: 2e9 } });
  assert.ok(SY.ipo(T, b, 0.2)); SY.leaveBiz(T); eq(T.biz, null); eq(SY.allBiz(T).length, 1); assert.ok(b.off && b.val > 0); eq(SY.bizActs(T, b).length, 0);
});
test('listing needs 30bn of capital, two profitable years, a 5% return and no accumulated loss', () => {
  const S = life(40); S.cash = 1e10; const b = SY.openBiz(S, 'cty', 0), ok = { eq: 30e9, np: [2e9, 2e9], acc: 1, y: 4, last: { profit: 2e9, tax: 0 } };
  const pass = o => { Object.assign(b, ok, o); return SY.ipoChecks(b).every(c => c.ok); };
  eq(pass({}), true); eq(pass({ eq: 29.9e9 }), false); eq(pass({ np: [2e9] }), false); eq(pass({ np: [-1, 2e9] }), false); eq(pass({ last: { profit: 1.4e9, tax: 0 } }), false); eq(pass({ acc: -1 }), false);
  pass({}); const c = S.cash, r = SY.ipo(S, b, 0.35); assert.ok(r && S.cash > c); eq(b.own, 0.65); assert.ok(S.ach.includes('lensan')); assert.ok(SY.stakeOff(S, b, -1), 'locked in the first year'); eq(SY.ipo(S, b, 0.2), null);
});
test('karaoke pays 30% excise inside the price; a pharmacy without a qualified owner hires one', () => {
  eq(SY.sctTax(1.3e9, 0.3), 0.3e9); const t = SY.BIZ.find(b => b.id === 'nhathuoc'), S = life(35); eq(SY.ownLic(S, t), false);
  S.edu.deg.push({ lv: 'dh', f: 'pharmacy' }); eq(SY.ownLic(S, t), false); S.hist.push({ k: 'unit', u: 'ds', a: 30, z: 32 }); eq(SY.ownLic(S, t), true);
});
test('a save from before the exchange still opens', () => {
  const S = life(40); delete S.ex; S.inv.stock = 5e7; S.biz = { k: 'hkd', i: 0, cap: 180e6, val: 3e8, y: 4, q: 60, g: 1.4, perf: 55 }; S.hist.push({ k: 'hkd', b: 0, a: 36, z: null });
  assert.ok(SY.netWorth(S) > 0); SY.ageUp(S); assert.ok(S.biz === null || S.biz.own === 1); eq(S.ex.ix.length, 2); const l = S.hist.filter(h => h.k === 'hkd')[0]; if (S.biz) { SY.sellBiz(S); assert.ok(l.z >= 40); }
});
