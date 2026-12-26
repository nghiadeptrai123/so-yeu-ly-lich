/* Every event, method note, title and achievement: both languages present, no placeholder, no em dash, no emoji. */
const test = require('node:test'), assert = require('node:assert');
const SY = require('../scripts/engine.js');
const BAD = /[\u2014\u2013]|[\u{1F000}-\u{1FAFF}]|undefined|\bNaN\b|\[object/u;
const pair = (t, w) => { assert.ok(Array.isArray(t) && t.length === 2, w); for (const s of t) { assert.ok(typeof s === 'string' && s.trim(), w + ' empty'); assert.ok(!BAD.test(s), w + ': ' + s); } };

test('there are at least 220 random events, across all life stages', () => {
  const ev = Object.values(SY.EV).filter(e => !e.milestone);
  assert.ok(ev.length >= 220, 'only ' + ev.length);
  for (const [a, b] of [[1, 5], [6, 10], [11, 14], [15, 17], [18, 24], [25, 40], [41, 60], [61, 90]]) assert.ok(ev.filter(e => e.a[0] <= b && e.a[1] >= a).length >= 10, 'too few for ' + a + '-' + b);
});
test('every choice of every random event has a result, in both languages', () => {
  for (const e of Object.values(SY.EV)) {
    if (e.milestone || !Array.isArray(e.c)) continue;
    assert.ok(e.c.length >= 2, e.id + ' needs a real choice'); if (typeof e.law !== 'function') pair(e.law || ['a', 'a'], e.id + '.law');
    e.c.forEach((c, i) => { pair(c.l, e.id + '.l' + i); assert.equal(typeof c.f, 'function', e.id + ' choice ' + i); });
  }
});
test('method notes, titles and achievements are complete', () => {
  SY.METHOD.forEach(g => { pair(g[0], 'method'); g[1].forEach(x => pair(x, 'method')); });
  SY.ENDINGS.forEach(e => { pair(e.t, e.id); pair(e.d, e.id); });
  for (const k in SY.ACH) pair(SY.ACH[k], k);
});
test('a save survives JSON and plays on the same way', () => {
  const run = cut => { let S = SY.create({ seed: 77 }); for (let i = 0; i < 60 && S.alive; i++) { SY.ageUp(S); let k = 0; while (S.q.length && k++ < 20) { const v = SY.view(S); if (!v) break; if (v.ui) { S.q.shift(); continue; } SY.choose(S, v.choices.findIndex(c => !c.off)); } if (i === cut) S = JSON.parse(JSON.stringify(S)); } return JSON.stringify(S); };
  assert.equal(run(20), run(-1));
});
test('questions rarely repeat in a life, and a new life favours ones not met lately', () => {
  const live = (seed, old) => { const S = SY.create({ seed, old }); let g = 0; while (S.alive && g++ < 130) { SY.ageUp(S); while (S.q.length) { const v = SY.view(S), i = v && v.choices ? v.choices.findIndex(c => !c.off) : -1; if (i < 0 || !SY.choose(S, i)) S.q.shift(); } } return S; };
  const ids = S => Object.keys(S.seen).filter(k => !SY.EV[k].milestone); let tot = 0, again = 0, a = 0, b = 0, n = 0, m = 0;
  for (let i = 1; i <= 40; i++) { const S = live(i), l = ids(S); for (const k of l) { tot += S.seen[k]; again += S.seen[k] - 1; } const old = Object.fromEntries(l.map(k => [k, 1])), x = ids(live(i + 500, {})), y = ids(live(i + 500, old)); n += x.length; m += y.length; a += x.filter(k => old[k]).length; b += y.filter(k => old[k]).length; }
  assert.ok(again / tot < 0.05, 'repeats ' + again / tot); assert.ok(b / m < a / n * 0.85, `carried over ${b / m} against ${a / n}`);
});
test('asking a company by name adds one fitting opening a year', () => {
  const i = SY.D.emp.findIndex(e => /Disney/.test(e.n)), S = SY.create({ seed: 5 }); assert.equal(i, SY.D.emp.length - 1, 'new employers go last');
  S.age = 24; S.edu.lv = 'done'; S.edu.grade = 0; assert.equal(SY.askEmp(S, i).ok, false, 'no degree, no opening');
  S.yr = {}; S.edu.deg = [{ lv: 'dh', f: 'business', pr: 0.5 }]; const r = SY.askEmp(S, i); assert.ok(r.ok); assert.equal(S.board.l[0].e, i); assert.equal(SY.askEmp(S, i), null, 'once a year');
});
