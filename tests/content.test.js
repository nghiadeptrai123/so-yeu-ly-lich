/* Every event, method note, title and achievement: both languages present, no placeholder, no em dash, no emoji. */
const test = require('node:test'), assert = require('node:assert');
const SY = require('../scripts/engine.js');
const BAD = /[\u2014\u2013]|[\u{1F000}-\u{1FAFF}]|undefined|\bNaN\b|\[object/u;
const pair = (t, w) => { assert.ok(Array.isArray(t) && t.length === 2, w); for (const s of t) { assert.ok(typeof s === 'string' && s.trim(), w + ' empty'); assert.ok(!BAD.test(s), w + ': ' + s); } };

test('there are at least 120 random events, across all life stages', () => {
  const ev = Object.values(SY.EV).filter(e => !e.milestone);
  assert.ok(ev.length >= 120, 'only ' + ev.length);
  for (const [a, b] of [[1, 5], [6, 10], [11, 14], [15, 17], [18, 24], [25, 40], [41, 60], [61, 90]]) assert.ok(ev.filter(e => e.a[0] <= b && e.a[1] >= a).length >= 6, 'too few for ' + a + '-' + b);
});
test('every choice of every random event has a result, in both languages', () => {
  for (const e of Object.values(SY.EV)) {
    if (e.milestone || !Array.isArray(e.c)) continue;
    assert.ok(e.c.length >= 2, e.id + ' needs a real choice'); pair(e.law || ['a', 'a'], e.id + '.law');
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
