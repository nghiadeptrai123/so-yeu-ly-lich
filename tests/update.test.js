// After an update: a phone must not mix old and new files, and a life hurt by such a mix must be playable again.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), os = require('os'), path = require('path');
const SY = require('../scripts/engine.js'), stamp = require('../scripts/stamp.js'), eq = assert.equal, copy = x => JSON.parse(JSON.stringify(x));
const GAME = path.join(__dirname, '..', 'game'), HOLE = /\{\w+\}|undefined|\bNaN\b/;

test('every file in the deployed page has a fingerprint that changes only with that file', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'syll-'));
  try {
    fs.cpSync(GAME, dir, { recursive: true });
    const html = () => { stamp(dir); return fs.readFileSync(path.join(dir, 'index.html'), 'utf8'); }, refs = h => Object.fromEntries([...h.matchAll(/(?:src|href)="(?!https?:)([^"?]+)(?:\?v=(\w+))?"/g)].map(m => [m[1], m[2]]));
    const a = html(), A = refs(a); assert.ok(Object.keys(A).length > 25);
    for (const f in A) assert.ok(A[f], f + ' has no fingerprint');
    assert.match(a, /<html lang="vi" data-v="\w{10}">/); eq(html(), a, 'stamping twice changes nothing');
    fs.appendFileSync(path.join(dir, 'life.js'), '\n// x'); const B = refs(html());
    for (const f in A) eq(B[f] === A[f], f !== 'life.js', f);
    fs.appendFileSync(path.join(dir, 'data', 'prov.json'), ' '); assert.notEqual(html().match(/data-v="(\w+)"/)[1], a.match(/data-v="(\w+)"/)[1]);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
  assert.ok(!/\?v=|data-v=/.test(fs.readFileSync(path.join(GAME, 'index.html'), 'utf8')), 'game/index.html itself stays unstamped');
});

test('a child who was shown stories meant for adults can go on, without {n} anywhere', () => {
  const chain = Object.values(SY.EV).filter(e => e.chain); assert.ok(chain.length > 20);
  let hurt = 0;
  for (let seed = 1; seed <= 25; seed++) {
    let S = SY.create({ seed }); const drain = () => { let k = 0; while (S.q.length && k++ < 40) { const v = SY.view(S); if (!v) break; SY.choose(S, v.choices.findIndex(c => !c.off)); } };
    while (S.age < 9) { drain(); SY.ageUp(S); } drain();
    /* what the old life.js did: draw sequels at random, with no one in them */
    for (let i = 0; i < 6; i++) { const e = chain[(seed * 7 + i * 5) % chain.length]; S.q = [{ id: e.id, p: {} }]; S.seen[e.id] = 1; try { const v = SY.view(S); if (v) SY.choose(S, 0); } catch (x) { S.q = []; } }
    S.rel.push(SY.person(S, 'sib', { n: undefined, sex: undefined, age: NaN, c: 58 })); S.q = [{ id: 'f_conrieng2', p: {} }, { id: 'f_nghe_hoc', p: {} }];
    S = copy(S); if (HOLE.test(JSON.stringify(S.log))) hurt++;
    SY.kinFix(S);
    assert.ok(!HOLE.test(JSON.stringify(S.log))); eq(S.q.length, 0); assert.ok(S.rel.every(r => r.n && Number.isFinite(r.age))); assert.ok(Number.isFinite(S.cash));
    while (S.alive && S.age < 25) { const a = S.age; SY.ageUp(S); if (S.alive) eq(S.age, a + 1); while (S.q.length) { const v = SY.view(S); if (!v) break; if (v.ui) { S.q.shift(); continue; } assert.ok(!HOLE.test(v.title + v.text), v.id + v.text); SY.choose(S, v.choices.findIndex(c => !c.off)); } }
  }
  assert.ok(hurt > 15, 'the test really damages lives: ' + hurt);
});

test('a healthy save is left exactly as it was, booked sequels included', () => {
  const { play } = require('../scripts/sim.js'); let booked = 0;
  const view = SY.ageUp; SY.ageUp = S => { if (S.age % 10 === 0) { const a = JSON.stringify(S); eq(SY.mend(S), 0); eq(JSON.stringify(S), a); booked += (S.fut || []).length; } return view(S); };
  try { for (let s = 1; s <= 40; s++) play(s, 'average'); } finally { SY.ageUp = view; }
  assert.ok(booked > 20, 'sequels were waiting: ' + booked);
});
