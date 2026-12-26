// Wrong turns, class streams, the closing message and the life score
const test = require('node:test'), assert = require('node:assert');
const { SY, play } = require('../scripts/sim.js');
const adult = (seed, o) => { const S = SY.create({ seed }); S.q = []; S.age = 25; S.year = 2051; S.edu.lv = 'done'; S.edu.grade = 0; S.fl.moved = 1; S.cash = 5e8; S.log = [{ a: 25, y: 2051, i: [] }]; return Object.assign(S, o); };
const year = S => { S.q = []; SY.ageUp(S); };

test('a temptation moves the whole life, for years', () => {
  let gone = 0;
  for (let i = 1; i <= 60; i++) { const S = adult(i); SY.goWay(S, 'gang'); assert.equal(SY.canWork(S), false); year(S); if (S.alive) { assert.equal(S.way.k, 'gang'); assert.equal(S.way.n, 1); } for (let j = 0; j < 8 && S.alive; j++) year(S); if (!S.alive) { gone++; assert.ok(S.cause); } }
  assert.ok(gone > 12 && gone < 45, 'deaths in 9 years: ' + gone);
});
test('dropping out for a gang, then going back to school', () => {
  const S = SY.create({ seed: 5 }); S.q = []; S.age = 16; S.year = 2042; S.edu.lv = 'high'; S.edu.grade = 10; S.log = [{ a: 16, y: 2042, i: [] }];
  SY.goWay(S, 'gang'); assert.equal(S.edu.lv, 'out'); assert.ok(!SY.acts(S).some(a => a.id === 'hoclai')); SY.endWay(S);
  assert.ok(SY.acts(S).some(a => a.id === 'hoclai')); SY.doAct(S, 'hoclai'); assert.equal(S.edu.grade, 10); year(S); assert.equal(S.edu.grade, 11); year(S); assert.equal(S.edu.grade, 12);
});
test('held abroad: not a prison record, and it ends', () => {
  let home = 0;
  for (let i = 1; i <= 80; i++) { const S = adult(i); SY.goWay(S, 'camp'); assert.equal(S.jail.w, 'camp'); assert.match(SY.nowLine(S)[1], /scam compound/); for (let j = 0; j < 3 && S.alive; j++) year(S); assert.ok(!S.fl.record && !S.fl.con); if (S.alive) { assert.equal(S.jail, null); assert.equal(S.way, null); home++; } }
  assert.ok(home > 50 && home < 80, 'home: ' + home);
});
test('rehab takes 24 months, then 36, and nobody dies of the habit inside', () => {
  const S = adult(3); SY.goWay(S, 'drug'); SY.rehab(S); assert.equal(S.jail.left, 2); assert.equal(SY.wayRisk(S), 0); SY.endWay(S); SY.goWay(S, 'drug'); SY.rehab(S); assert.equal(S.jail.left, 3);
});
test('trying a drug is still an arrest, and starts the drug road', () => { const S = adult(9); SY.drugUse(S, SY.G(S)); assert.ok(S.fl.qlmt > S.age); assert.equal(S.way.k, 'drug'); });
test('prison ends the road', () => { const S = adult(4); SY.goWay(S, 'bet'); SY.jail(S, 2, ['x', 'x']); assert.equal(S.way, null); assert.equal(S.jail.w, undefined); });
test('nobody dies of a wrong turn before 16', () => { const S = adult(4, { age: 15 }); SY.goWay(S, 'gang'); assert.equal(SY.wayRisk(S), 0); });
test('a weak class meets more temptation, a gifted school less', () => {
  const S = adult(2, { age: 16 }); S.edu.lv = 'high'; S.edu.grade = 10; const at = c => { S.edu.cg = c; return SY.lure(S); };
  assert.ok(at(2) > 2 * at(1) && at(1) > 2 * at(0));
});
test('a message at the end', () => {
  const S = adult(6); assert.equal(SY.lesson(S), null); SY.goWay(S, 'camp'); assert.match(SY.lesson(S)[0], /111/); SY.endWay(S); assert.match(SY.lesson(S)[1], /came back/);
  const T = adult(7); T.fl.smoke = 1; SY.die(T, SY.CAUSE.find(c => c.id === 'phoi').t); assert.match(SY.lesson(T)[0], /Hút thuốc lá có hại cho sức khỏe/); assert.match(SY.formText(T, 0), /Điểm cuộc đời: \d+\/1000/);
});
test('every smoking cause named in the message still exists', () => { for (const c of ['bệnh phổi mạn tính', 'ung thư', 'bệnh tim mạch', 'đột quỵ', 'bệnh gan']) assert.ok(SY.CAUSE.some(x => x.t[0] === c), c); });
test('the score stays between 0 and 1000 and vice lowers it', () => {
  for (let i = 1; i <= 25; i++) { const { S } = play(i, i % 2 ? 'random' : 'average'), z = SY.score(S); assert.ok(z.n >= 0 && z.n <= 1000 && Number.isInteger(z.n)); if (!S.way) { SY.goWay(S, 'bet'); assert.ok(SY.score(S).n <= z.n); } }
});
test('every road has events and a way out', () => {
  for (const k in SY.WAY) { const l = Object.values(SY.EV).filter(e => e.wy === k); assert.ok(l.length >= 3, k); assert.ok(SY.WAY[k].m[0] && SY.WAY[k].m[1]); }
  assert.ok(Object.values(SY.EV).filter(e => e.lu).length >= 10);
});
test('old saves without the new fields keep running', () => { const S = adult(12); delete S.way; delete S.edu.cg; for (let i = 0; i < 5 && S.alive; i++) year(S); assert.ok(S.age > 25); });
