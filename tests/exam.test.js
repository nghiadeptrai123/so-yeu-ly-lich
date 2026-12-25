/* Exam-room questions, police and military admission, cadet pay, turning points, accidents. */
const test = require('node:test'), assert = require('node:assert');
const SY = require('../scripts/engine.js'), D = SY.D, eq = assert.equal;
const uni = id => D.uni.findIndex(u => u.id === id);
const HN = D.prov.findIndex(p => p.vi === 'Hà Nội'), HCM = D.prov.findIndex(p => p.vi === 'TP. Hồ Chí Minh');
const teen = (seed, o) => { const S = SY.create({ seed }); S.age = 18; S.year += 18; S.log.push({ a: 18, y: S.year, i: [] }); S.q = []; S.edu.lv = 'high'; S.edu.hb = [8, 8.2, 8.4]; S.edu.subs = ['ly', 'anh']; S.st.iq = 80; S.st.hp = 90; S.me.sex = 'M'; S.me.bp = HN; return Object.assign(S, o); };
const answer = (S, id, right) => { let n = 0; while (S.q[0] && S.q[0].id === id && n++ < 9) { const v = SY.view(S), p = S.q[0].p; if (p.i < p.l.length) SY.choose(S, right ? p.l[p.i].o.indexOf(1) : p.l[p.i].o.indexOf(2)); else SY.choose(S, 0); assert.ok(v); } };
const file = (S, right) => { SY.examDay(S); SY.view(S); SY.choose(S, 0); if (!S.edu.st) return null; answer(S, 'm_phongthi', right); answer(S, 'm_cathi', right); return S.edu.bca; };

test('question bank: every subject, five texts each, no repeated answer', () => {
  for (const s of [...Object.keys(D.exam), 'l10']) { assert.ok(SY.BANK[s] && SY.BANK[s].length >= 3, s); for (const q of SY.BANK[s]) { eq(q.length, 5, s); for (const k of [0, 1]) { eq(new Set(q.slice(1).map(a => a[k])).size, 4, q[0][1]); q.forEach(t => assert.ok(t[k] && !/[\u2014\u2013]/.test(t[k]))); } } }
});
test('right answers raise the marks, wrong ones lower them, and the graduation score follows', () => {
  let up = 0, down = 0; for (let s = 1; s <= 20; s++) for (const r of [true, false]) { const S = teen(s); S.edu.ask = 18; SY.examDay(S); const a = Object.assign({}, S.edu.exam.sc), g0 = S.edu.exam.grad; let k = 0; while (k++ < 4) { const p = S.q[0].p; SY.choose(S, p.l[p.i].o.indexOf(r ? 1 : 3)); } const b = S.edu.exam.sc; for (const x in a) r ? assert.ok(b[x] >= a[x] && b[x] <= 10) : assert.ok(b[x] < a[x]); r ? up += S.edu.exam.grad - g0 : down += S.edu.exam.grad - g0; }
  assert.ok(up > 0 && down < 0); const S = teen(1); S.edu.ask = 18; SY.examDay(S); assert.deepEqual(S.q.map(q => q.id), ['m_phongthi', 'm_diemthi']);
});
test('grade 10: the right answer helps', () => { const S = teen(2); S.st.iq = 74; assert.ok(SY.odds10(S, 'gifted', 2.5) > SY.odds10(S, 'gifted') && SY.odds10(S, 'gifted', -1.2) < SY.odds10(S, 'gifted')); });
test('police: no screening, no place; the score is 40% exam and 60% ministry test', () => {
  const S = teen(3), u = D.uni[uni('CSH')], m = u.maj.find(x => x.sx === 'M'); SY.sitExam(S); eq(SY.chanceOf(S, u, m).how, 'scr');
  S.me.kv = 'KV3'; S.edu.st = { k: 'police', a: 18 }; eq(SY.chanceOf(S, u, m).how, 'scr'); S.edu.bca = { v: 60, a: 18 }; S.edu.exam.sc = { toan: 9, van: 8, ly: 8, anh: 9 }; S.fl.bonus = 1;
  const c = SY.chanceOf(S, u, m); eq(c.how, 'score'); eq(c.b.tot, 21.2); eq(c.ok, false); S.edu.bca.v = 63; eq(SY.chanceOf(S, u, m).b.tot, 21.74); eq(SY.chanceOf(S, u, m).ok, true);
  eq(SY.chanceOf(S, D.uni[uni('KQH')], D.uni[uni('KQH')].maj[0]).how, 'scr', 'police screening does not open the army');
});
test('places are for one sex and one half of the country, and everyone has a police school to apply to', () => {
  for (const sex of ['M', 'F']) for (const bp of [HN, HCM]) { const S = teen(4); S.me.sex = sex; S.me.bp = bp; const l = D.uni.flatMap(u => u.maj.filter(m => SY.cadet(u, m) && SY.mine(S, m))); assert.ok(l.length >= 3); assert.ok(l.every(m => m.sx === sex && (!m.rg || m.rg === (bp === HN ? 'N' : 'S')))); }
  const A = D.uni[uni('ANH')], civ = A.maj.filter(m => /dân sự/.test(m.vi)); eq(civ.length, 2); civ.forEach(m => { eq(SY.cadet(A, m), false); eq(m.f, 'it'); assert.ok(m.t[0] > 0); });
});
test('the ministry test runs after the graduation exam and rewards right answers', () => {
  let a = 0, b = 0, n = 0; for (let s = 1; s <= 60; s++) { const x = file(teen(s), true), y = file(teen(s), false); if (x && y) { a += x.v; b += y.v; n++; assert.ok(x.v >= 5 && x.v <= 97); } } assert.ok(n > 25, n + ''); assert.ok(a / n > b / n + 12, a / n + ' ' + b / n);
  const S = teen(9); S.edu.hb = [6, 6, 6]; SY.examDay(S); eq(!!SY.view(S).choices[0].off, true); eq(!!SY.view(S).choices[2].off, false);
});
test('cadets pay nothing, are paid by rank, and hold no other scholarship', () => {
  assert.deepEqual([0, 1, 2, 3, 4].map(SY.cadetPay), [1012000, 1138500, 1265000, 1518000, 1771000]);
  const S = teen(5), u = uni('CSH'); SY.sitExam(S); SY.enrol(S, u, 0); eq(SY.uniCost(S), 0); eq(S.edu.uni.stem, undefined); const c = S.cash; SY.uniYear(S, SY.G(S)); eq(S.cash - c, 1012000 * 12); eq(SY.merit(S, 4), 0); eq(S.loans.length, 0);
});
test('turning points: at least fourteen, a few in every life, none twice', () => {
  const l = Object.values(SY.EV).filter(e => e.turn && !e.milestone); assert.ok(l.length >= 14); l.forEach(e => { assert.ok(e.c.length >= 2, e.id); [e.t, e.d].forEach(f => assert.ok(typeof f === 'function')); });
  let tot = 0; for (let s = 1; s <= 12; s++) { const S = SY.create({ seed: s * 31 }); let g = 0; while (S.alive && g++ < 110) { SY.ageUp(S); let k = 0; while (S.q.length && k++ < 40) { const v = SY.view(S), i = v && v.choices ? v.choices.findIndex(c => !c.off) : -1; if (i < 0 || !SY.choose(S, i)) S.q.shift(); } } for (const e of l) assert.ok((S.seen[e.id] || 0) <= 1, e.id); tot += l.filter(e => S.seen[e.id]).length; } assert.ok(tot / 12 >= 4, tot / 12 + '');
});
test('most fatal traffic accidents are survived', () => {
  eq(SY.ACC, 0.25); const keep = SY.CAUSE.map(c => c.w); SY.CAUSE.forEach(c => { c.w = () => c.id === 'giaothong' ? 1 : 0; }); const q = SY.MORT; SY.MORT = { M: 400, F: 400 };
  try { let dead = 0; for (let s = 1; s <= 200; s++) { const S = teen(s); S.fl.noSib = 1; S.edu.lv = 'done'; S.age = 25; SY.ageUp(S); if (!S.alive) dead++; } assert.ok(dead > 15 && dead < 90, dead + ''); } finally { SY.MORT = q; SY.CAUSE.forEach((c, i) => { c.w = keep[i]; }); }
});
