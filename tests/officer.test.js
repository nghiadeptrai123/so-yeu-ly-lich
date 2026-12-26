/* officers, business after retirement, property anywhere */
const test = require('node:test'), assert = require('node:assert'), SY = require('../scripts/engine.js');
const eq = assert.strictEqual, C = SY.CMD, prov = n => SY.D.prov.findIndex(p => p.vi === n), HN = prov('Hà Nội'), HCM = prov('TP. Hồ Chí Minh');
function life(age, k) {
  const S = SY.create({ seed: 5, prov: prov('Nghệ An') }); S.q = []; S.age = age; S.year = 2026 + age; S.edu.lv = 'done'; S.edu.grade = 0; S.cash = 1e10; S.fl.moved = 1; S.party = { st: 'ct', a: 25 };
  if (k) { S.edu.deg = [{ lv: 'dh', f: k === 'army' ? 'military' : 'police', gpa: 3 }]; SY.joinArms(S, k); S.job.rate = [3, 3, 3]; S.job.perf = 60; } S.q = []; return S;
}
const set = (S, o) => { Object.assign(S.job, o); return S; };

test('a rank never passes the ceiling of the post, however long the wait', () => {
  for (const k of ['army', 'police']) for (let cp = 0; cp < 9; cp++) { const S = set(life(35, k), { cp, r: C.CAP[cp], ry: 20, no: 99, ctr: 1, cty: 9 }); for (let i = 0; i < 30; i++) { SY.armsYear(S, SY.G(S), 4); S.q = []; } eq(S.job.r, C.CAP[cp]); }
});
test('senior lieutenant general and above only in posts at the ministry, and only after time there', () => {
  for (const k of ['army', 'police']) {
    C.CAP.forEach((c, i) => { if (c >= 10) { assert.ok(i >= C.CENTRAL); assert.match(SY.armsPost(k, i, 1)[0], /Bộ|Tổng Tham mưu trưởng/); } else assert.ok(i < C.CENTRAL); });
    const S = set(life(54, k), { cp: 6, cy: 5, r: 9, cc: 2, plan: 8 }), bad = () => SY.armsChecks(S).filter(c => !c.ok).length; eq(bad(), 1); SY.toMinistry(S); eq(S.me.p, HN); eq(bad(), 1); S.job.cty = 2; eq(bad(), 0);
  }
});
test('past 57 a colonel can no longer become a general', () => {
  let up = 0; for (const age of [50, 58]) { up = 0; for (let i = 0; i < 40; i++) { const S = set(life(age, 'police'), { cp: 5, cy: 1, r: 7, ry: 6 }); S.r = i * 977 + 3; SY.armsYear(S, SY.G(S), 3); if (S.job.r === 8) up++; } assert.ok(age === 50 ? up > 8 : up === 0, age + ': ' + up); }
});
test('post allowance enters pay and seniority; saves from before posts existed keep working', () => {
  const S = set(life(40, 'army'), { cp: 3, r: 6, y: 10 }); eq(SY.statePay(S).p.si, Math.round((7.3 + 0.7) * 1.1 * 2530000));
  const O = life(52, 'army'); O.job = { k: 'army', r: 8, ry: 1, y: 30, perf: 60, prov: O.me.p, rate: [3, 3], n: O.job.n }; assert.ok(SY.statePay(O).p.si > 0); SY.armsYear(O, SY.G(O), 3); eq(O.job.cp, 5); assert.ok(SY.jobTitle(O.job)[0].includes('Phó Tư lệnh Quân khu'));
});
test('ministry leaders may serve five years past the age limit', () => {
  const S = set(life(60, 'army'), { cp: 7, r: 10, ry: 0, cy: 0, ctr: 1, cty: 4 }); eq(SY.armsLimit(S), 65); set(S, { cp: 6, r: 9 }); eq(SY.armsLimit(S), 60);
});
test('retired people can open and run a business, pay no insurance and keep the pension', () => {
  const S = life(60, 'army'); set(S, { cp: 4, r: 7 }); S.si = { y: 36, sum: 36 * 2e7, un: 0, unBase: 0 }; SY.retire(S, 'pension'); assert.ok(S.ret.pen > 0);
  assert.ok(SY.bizList(S, 'cty').every(x => x.why.length), 'company waits 12 months'); assert.ok(SY.bizList(S, 'hkd').some(x => !x.why.length), 'household business does not');
  S.age++; S.yr = {}; assert.ok(SY.bizList(S, 'cty').some(x => !x.why.length)); SY.openBiz(S, 'hkd', 0); const y = S.si.y, c = S.tot.pens; S.eff = 2; SY.workYear(S); assert.ok(S.biz.last.rev > 0); eq(S.biz.last.si, 0); eq(S.si.y, y); assert.ok(S.tot.pens > c); assert.ok(S.xp._biz >= 1, 'the owner leads');
  S.age = 80; assert.ok(SY.bizList(S, 'hkd').every(x => x.why.length)); const x = S.xp._biz; SY.workYear(S); eq(S.xp._biz, x);
});
test('an owner can take the pension and keep the business', () => {
  const S = life(61); S.me.sex = 'M'; SY.openBiz(S, 'hkd', 0); S.si = { y: 30, sum: 30 * 1e7, un: 0, unBase: 0 }; SY.enqueue(S, 'm_nghihuu'); const v = SY.view(S), i = v.choices.findIndex(c => /tiếp tục kinh doanh/.test(c.label[0])); assert.ok(i > 0); SY.choose(S, i); assert.ok(S.ret && S.ret.pen > 0 && S.biz && !S.biz.off);
});
test('property can be bought in any province; only a home where you live saves rent', () => {
  const S = life(40); S.cash = 1e12; const a = SY.shop(S, HCM).find(x => x.id === 'ngo@2'), b = SY.shop(S).find(x => x.id === 'ngo@1'); assert.ok(a.v > b.v); assert.ok(!SY.shop(S, HCM).some(x => x.noxh)); assert.ok(SY.shop(S).some(x => x.noxh));
  const rent = SY.costs(S).rent; assert.ok(rent > 0); const r = SY.buy(S, 'ngo@2', 'cash', HCM); assert.match(r.t[0], /TP\. Hồ Chí Minh/); eq(S.assets[0].p, HCM); eq(SY.costs(S).rent, rent); assert.ok(SY.isLet(S, S.assets[0]));
  SY.buy(S, 'ch70@1', 'cash'); eq(SY.costs(S).rent, 0); assert.ok(!SY.isLet(S, S.assets[1])); SY.setLet(S, 1, 1); assert.ok(SY.costs(S).rent > 0); SY.setLet(S, 1, 0); eq(SY.costs(S).rent, 0);
  for (let i = 0; i < 12; i++) SY.buy(S, 'dat@1', 'cash', i); eq(S.assets.length, SY.PROPMAX);
});
test('land can be let or built on, farmland cannot be built on and is always taxed', () => {
  const S = life(40); S.cash = 1e11; SY.buy(S, 'dat@1', 'cash'); SY.buy(S, 'nong@1', 'cash'); assert.ok(!SY.isLet(S, S.assets[0])); SY.setLet(S, 0, 1); assert.ok(SY.isLet(S, S.assets[0])); eq(SY.buildList(S, 1).length, 0);
  const land = S.assets[0].v, o = SY.buildList(S, 0).find(b => b.id === 'tro'), c = S.cash; SY.buildHouse(S, 0, 'tro'); eq(c - S.cash, o.c); eq(S.assets[0].k, 'home'); eq(S.assets[0].v, Math.round(land + o.c * 0.95)); eq(SY.rentYield(S.assets[0]), 0.055); assert.ok(SY.isLet(S, S.assets[0]), 'a boarding house is let from the start');
  S.assets.forEach(a => { a.y = 3; }); eq(SY.saleOf(S, 0).tax, 0); assert.ok(SY.saleOf(S, 1).tax > 0);
});
test('selling a mortgaged property clears its own loan and no other', () => {
  const S = life(35); S.cash = 1e12; S.assets.push({ k: 'home', id: 'x', u: 901, n: ['Nhà A', 'House A'], v: 2e9, y: 3, p: S.me.p }, { k: 'home', id: 'y', u: 902, n: ['Nhà B', 'House B'], v: 2e9, y: 3, p: S.me.p }); S.loans.push({ k: 'home', bal: 5e8, rate: 0.09, yrs: 9, as: 901 }, { k: 'home', bal: 7e8, rate: 0.09, yrs: 9, as: 902 });
  eq(SY.saleOf(S, 0).debt, 5e8); SY.sell(S, 0); eq(S.loans.length, 1); eq(S.loans[0].bal, 7e8);
});
test('whole officer careers play out to the end, with every officer event seen', () => {
  const { play } = require('../scripts/sim.js'), seen = {}; let top = 0;
  for (let i = 0; i < 60; i++) {
    const S = SY.create({ seed: 600 + i, prov: i % 34 }); S.q = []; S.age = 23; S.year = 2049; S.edu.lv = 'done'; S.edu.grade = 0; S.fl.moved = 1; S.log.push({ a: 23, y: 2049, i: [] }); if (i % 3 === 0) S.party = { st: 'ct', a: 22 };
    S.edu.deg = [{ lv: 'dh', f: i % 2 ? 'police' : 'military', gpa: 3.3, n: ['x', 'x'], xl: ['Giỏi', 'Good'] }]; SY.joinArms(S, i % 2 ? 'police' : 'army'); if (i % 5 === 0) Object.assign(S.job, { cp: 4, cy: 3, r: 7, cc: 2, plan: 5, ry: 3 });
    const r = play(600 + i, i % 2 ? 'average' : 'random', { S }); assert.ok(!r.S.alive); Object.assign(seen, r.stat.ev); top = Math.max(top, r.stat.top || 0);
  }
  for (const id of Object.keys(SY.EV).filter(k => /^a_/.test(k) && SY.EV[k].cat === 'gov').concat('m_chihuy', 'm_lopchihuy')) assert.ok(seen[id], id + ' never seen'); assert.ok(top >= 8, 'top ' + top);
});
