// Family stories: every answer of every story works, sequels come back years later about the same person, and nobody dead turns up.
const test = require('node:test'), assert = require('node:assert');
const SY = require('../scripts/engine.js'), eq = assert.equal, copy = x => JSON.parse(JSON.stringify(x));
const ST = Object.values(SY.EV).filter(e => /^fq?_/.test(e.id)), BAD = /\{\w+\}|undefined|\bNaN\b|\[object|[\u2014\u2013]|  /u;
const clean = (t, w) => { assert.ok(Array.isArray(t) && t.length === 2, w); for (const s of t) assert.ok(s.trim() && !BAD.test(s), w + ': ' + s); };
const dad = { n: 'Lê Văn Cha', sex: 'M' };
/* an heir's life with everything in it: a dead father who was played, a mother, brothers and sisters, children, a grandchild, an inherited shop and house */
function rich(age) {
  const S = SY.create({ seed: 9 }); S.age = age; S.year = 2070; S.log = [1, 2].map(i => ({ a: age, y: 2069 + i, i: [] })); S.cash = 5e9; S.inv.dep = 4e8; S.rel = []; S.pid = 0; S.gen = 2; S.fut = []; S.edu.grade = 0;
  S.line = [{ g: 1, n: dad.n, sex: 'M', b: 1990, d: 2068, e: SY.ENDINGS[0].id, via: 0, pa: [], sib: [], sp: null, k: [] }]; S.got = { v: 1e9, h: 1, less: 1, more: 1 };
  const add = (role, a, o) => { const r = SY.person(S, role, Object.assign({ n: 'Lê ' + role + (S.pid || 0), age: a, c: 50 }, o)); S.rel.push(r); return r; };
  add('father', age + 25, { n: dad.n, sex: 'M', alive: false, bl: 1, dy: 2068 }); add('mother', Math.max(age + 24, 74), { sex: 'F' });
  add('sib', age + 4, { sex: 'M', c: 30 }); add('sib', age - 3, { sex: 'F', c: 30 });
  add('child', 5); add('child', 12); add('child', 16); add('child', 24); add('child', 35, { wed: 1, sp: { n: 'Trần Dâu', sex: 'F', age: 33 }, gc: [{ n: 'Lê Bé', sex: 'F', age: 0 }, { n: 'Lê Cháu', sex: 'M', age: 9 }] });
  S.assets.push({ k: 'home', v: 3e9, n: 'x', p: S.me.p }); return S;
}
const live = () => { let S; for (let i = 1; i < 60; i++) { S = rich(40); if (SY.openBiz) break; } return S; };
/* parameters a sequel or a scheduled story gets in play */
function params(e, S) {
  const g = SY.G(S); if (e.p) return e.p(S, g);
  if (!e.chain) return {};
  const all = {}; const sib = S.rel.find(r => r.role === 'sib'), mum = S.rel.find(r => r.role === 'mother'), kid = S.rel.find(r => r.role === 'child' && r.age === 24);
  const who = SY.clanWho, base = /f_lan|f_luan|f_dibuoc/.test(e.id) ? mum : /f_nghe|f_tiec|f_noi/.test(e.id) ? kid : sib;
  if (/f_(chaulon)/.test(e.id)) return SY.EV.f_chaukin.p(S, g);
  if (/f_(gio1)/.test(e.id)) return { w: 'bố', w2: ['', 'your father'] };
  if (/f_conrieng/.test(e.id)) return { m: 'Vy', f: 'Lê Thảo Vy', sx: 'F', dg: -3, a: 37, W: ['Bác ấy', 'He'] };
  if (/f_(tiem|giamho|less)/.test(e.id)) return Object.assign(SY.EV.f_tiem3.p(S, g), { x: 1e7, X: SY.M(1e7), g: ['mẹ', 'your mother'], G: ['Mẹ', 'Your mother'] });
  return Object.assign(all, who(S, base), { v: 1e8, V: SY.M(1e8), y: 4e7, Y: SY.M(4e7), m: 'Vy', f: 'Trần Thảo Vy', b: ['quán ăn', 'food stall'] });
}

test('there are at least 60 family questions, about half of them sequels, and sequels are never drawn at random', () => {
  const q = ST.filter(e => e.c), ch = q.filter(e => e.chain); assert.ok(q.length >= 60, q.length + ''); assert.ok(ch.length >= 25);
  for (let s = 1; s <= 60; s++) { const S = rich(44); S.rel[1].alive = false; S.r = s * 7919; SY.ageUp(S); for (const x of S.q) assert.ok(!SY.EV[x.id].chain, x.id + ' drawn at random'); }
});
test('every answer of every story: clean text in both languages, a save that survives JSON, sequels that exist', () => {
  let n = 0; const met = new Set();
  for (const e of ST) for (const age of [40, 12, 60, 30, 75]) {
    if (e.a[0] > age || e.a[1] < age) continue;
    const S0 = rich(age); if (SY.testBiz) SY.testBiz(S0); S0.biz = S0.biz || { k: 'ho', i: 0, cap: 1e8, val: 2e8, y: 3, q: 50, hr: 1, h: [] }; S0.job = null; S0.will = { p: { 8: 80, 7: 20 }, ch: 0 };
    if (/f_gioxa|f_cainhau/.test(e.id)) S0.job = { k: 'private', t: 'x', lv: 2, y: 3, perf: 50 };
    if (/f_dibuoc/.test(e.id)) S0.rel[1].age = 65;
    const g = SY.G(S0), P = params(e, S0);
    if (e.when && !e.when(S0, g, P)) continue; met.add(e.id);
    if (!e.c) { clean(e.f(S0, g, P), e.id); continue; }
    for (let i = 0; i < e.c.length; i++) for (let k = 0; k < 3; k++) {
      const S = copy(S0); S.r = S.r + k * 104729; SY.enqueue(S, e.id, copy(P)); const v = SY.view(S); assert.ok(v && v.id === e.id, e.id + ' not shown');
      clean(v.title, e.id + '.t'); clean(v.text, e.id + '.d'); if (v.law) clean(v.law, e.id + '.law');
      v.choices.forEach(c => { clean(c.label, e.id + '.l'); if (c.sub) clean(c.sub, e.id + '.s'); }); assert.ok(!v.choices[i].off, e.id + ' off ' + i);
      const r = SY.choose(S, i); clean(r.text, e.id + '.r' + i); assert.deepEqual(copy(S), S, e.id + ' JSON'); assert.ok(Number.isFinite(S.cash) && S.cash >= 0, e.id + ' cash');
      for (const f of S.fut) { assert.ok(SY.EV[f.id] && SY.EV[f.id].chain, e.id + ' -> ' + f.id); assert.ok(f.a >= S.age); if (f.p && f.p.id !== undefined) eq(f.p.id, P.id); }
      n++;
    }
  }
  const miss = ST.filter(e => !met.has(e.id)).map(e => e.id); assert.deepEqual(miss, [], 'never tried'); assert.ok(n > 300, n + '');
});
test('a kept secret at 10 comes back as an adult, from the same person', () => {
  const S = SY.create({ seed: 3 }); S.age = 10; S.rel.push(SY.person(S, 'sib', { n: 'Lê Hà My', sex: 'F', age: 13, c: 50 })); const id = S.rel.at(-1).id;
  S.q = []; S.fut = []; SY.enqueue(S, 'f_machleo'); eq(S.q[0].p.id, id); SY.choose(S, 1); eq(S.fut.length, 1); const f = S.fut[0]; eq(f.id, 'f_machleo_k'); assert.ok(f.a >= 23 && f.a <= 27);
  const run = dead => { const T = copy(S); T.edu.grade = 0; T.st.hp = 95; T.age = f.a - 1; T.rel.forEach(r => { r.c = 60; }); if (dead) T.rel.find(r => r.id === id).alive = false; SY.ageUp(T); return T; };
  const A = run(0); if (A.alive && A.rel.find(r => r.id === id).alive) { assert.ok(A.q.some(x => x.id === 'f_machleo_k')); }
  const B = run(1); assert.ok(!B.q.some(x => x.id === 'f_machleo_k'), 'the dead do not call'); assert.ok(!B.fut.some(x => x.id === 'f_machleo_k'));
});
test('a story due while in jail waits, and only one sequel comes in a year', () => {
  const S = rich(40); S.st.hp = 95; const a = { w: 'bố', w2: ['', 'your father'] }; S.fut = [{ a: 41, id: 'f_gio1', p: a }, { a: 41, id: 'f_congthuc2', p: {} }]; const T = copy(S); T.jail = { left: 3, y: 3 };
  SY.ageUp(S); eq(S.q.filter(x => SY.EV[x.id].chain).length, 1); eq(S.fut.length, 1); SY.ageUp(T); if (T.alive) eq(T.fut.length, 2);
});
test('money lent on a story moves once out and once back', () => {
  const S = rich(40), p = Object.assign(SY.clanWho(S, S.rel[2]), { v: 1e8, V: SY.M(1e8) }); S.fut = []; let c = S.cash;
  SY.enqueue(S, 'f_nha1', p); SY.choose(S, 1); eq(S.cash, c - 1e8); eq(S.fut.length, 1); S.q = []; c = S.cash; SY.enqueue(S, 'f_nha_tra', S.fut[0].p); SY.choose(S, 1); eq(S.cash, c + 1e8);
});
test('a half-brother or half-sister never claims a parent the player used to be, and is born when the father was at least 20', () => {
  let hit = 0;
  for (let s = 1; s <= 400; s++) for (const bl of [0, 1]) {
    const S = rich(30); S.gen = 1; S.got = null; S.r = s * 7919; const r = S.rel[0]; r.bl = bl; r.age = 50; SY.mourn(S, r, 0); const f = S.fut.find(x => x.id === 'f_conrieng1');
    if (f) { hit++; eq(bl, 0); assert.ok(r.age - f.p.a >= 20 && f.p.a >= 1); }
  }
  assert.ok(hit > 10, hit + '');
});
/* a 61-year-old with one shop, a son and a daughter */
function owner(cash) {
  const S = SY.create({ seed: 21 }); S.age = 61; S.year = 2087; S.log.push({ a: 61, y: 2087, i: [] }); S.edu.grade = 0; S.edu.lv = 'done'; S.cash = 5e9; S.rel = []; S.pid = 0; S.fut = [];
  for (const [n, sex] of [['Lê Văn Nối', 'M'], ['Lê Thị Khác', 'F']]) S.rel.push(SY.person(S, 'child', { n, sex, age: 32, iq: 55, c: 60 }));
  assert.ok(SY.openBiz(S, "hkd", 0, 5e8), 'opens a shop'); S.cash = cash; S.q = []; S.ret = null; S.job = null; return S;
}
test('a shop promised to a child is kept at retirement, pays half, and passes on; without a promise it is sold', () => {
  const S = owner(0), T = copy(S), kid = S.rel[0].id; S.fl.succ = kid; const c = S.cash; SY.leaveBiz(S); eq(S.biz, null); eq(S.more.length, 1); eq(S.more[0].by, kid); eq(S.cash, c, 'nothing sold');
  SY.leaveBiz(T); eq(SY.allBiz(T).length, 0); assert.ok(T.cash > 0, 'sold');
  S.ret = { pen: 0, a: 61 }; const r = S.r, A = copy(S), B = copy(S); delete B.more[0].by; A.r = B.r = r; const ca = A.cash, cb = B.cash; SY.bizYears(A, SY.G(A)); SY.bizYears(B, SY.G(B)); const pa = A.cash - ca, pb = B.cash - cb; if (pb > 0) assert.ok(Math.abs(pa * 2 - pb) <= 2, pa + ' ' + pb);
  const D = copy(S); D.fl.succ = 999; D.biz = D.more.pop(); D.biz.off = 0; delete D.biz.by; SY.leaveBiz(D); eq(SY.allBiz(D).length, 0, 'the child is gone, so it is sold');
});
test('an heir whose share covers most of the shop takes it and borrows the rest to pay the others', () => {
  const S = owner(4e8), b = SY.allBiz(S)[0]; b.val = 6e8; S.alive = false; const E = SY.estate(S), row = E.rows.find(x => x.id === S.rel[0].id), sh = row.v - row.tax; assert.ok(sh < 6e8 && sh > 3.6e8, sh + '');
  const N = SY.heirLife(S, row.key), h = SY.heirBiz(N); assert.ok(h, 'has the shop'); eq(N.loans.reduce((s, l) => s + (l.k === 'biz' ? l.bal : 0), 0), 6e8 - sh);
  b.val = 2e9; const U = SY.heirLife(S, row.key), r2 = SY.estate(S).rows.find(x => x.key === row.key); if (r2.v < 1.2e9) assert.ok(!SY.heirBiz(U), 'too dear'); 
});
