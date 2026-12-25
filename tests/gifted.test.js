/* Specialised classes at gifted schools, the national olympiad, direct entry by subject. */
const test = require('node:test'), assert = require('node:assert');
const SY = require('../scripts/engine.js'), D = SY.D, eq = assert.equal;
const at = (seed, age, o) => { const S = SY.create({ seed }); S.age = age; S.year += age; S.log.push({ a: age, y: S.year, i: [] }); S.q = []; S.st.iq = 85; return Object.assign(S, o); };
const prov = vi => D.prov.findIndex(p => p.vi === vi), school = (vi, p) => D.gif.find(g => g.n.endsWith(vi) && g.p === prov(p));
const all = f => D.uni.flatMap(u => u.maj.filter(m => f(u, m)).map(m => [u, m]));

test('each school opens its own classes', () => {
  assert.deepEqual(school('chuyên Khoa học Tự nhiên', 'Hà Nội').c, ['toan', 'tin', 'ly', 'hoa', 'sinh']); eq(school('chuyên Ngoại ngữ', 'Hà Nội').c.length, 7);
  assert.deepEqual(school('chuyên Khoa học Xã hội và Nhân văn', 'Hà Nội').c, ['van', 'su', 'dia']); eq(school('chuyên Lê Hồng Phong', 'TP. Hồ Chí Minh').c.length, 12); D.gif.forEach(g => (g.c || []).forEach(s => assert.ok(SY.SPEC[s], s)));
});
test('questions for the specialised papers are complete', () => { for (const s of SY.NINE) { const l = SY.BANK['c_' + s]; assert.ok(l.length >= 2); for (const q of l) { eq(q.length, 5); for (const k of [0, 1]) eq(new Set(q.slice(1).map(a => a[k])).size, 4, q[0][1]); } } });
test('grade 10: school, class, question, then the class is on record', () => {
  let ok = 0, second = 0; for (let s = 1; s <= 60; s++) {
    const S = at(s, 15); S.me.bp = prov('Hà Nội'); S.edu.lv = 'sec'; S.edu.grade = 9; SY.enqueue(S, 'm_lop10'); SY.view(S); SY.choose(S, 0); let v = SY.view(S); eq(v.id, 'm_chuyen');
    const i = v.choices.findIndex(c => /Khoa học Tự nhiên/.test(c.label[0])); assert.ok(i >= 0); SY.choose(S, i); v = SY.view(S); eq(v.choices.length, 6); SY.choose(S, 0); v = SY.view(S); eq(v.id, 'm_cau10'); SY.choose(S, 0);
    eq(S.edu.lv, 'high'); if (S.edu.ty === 'gifted') { ok++; assert.ok(['toan', 'sinh'].includes(S.edu.cl), S.edu.cl); if (S.edu.cl === 'sinh') second++; assert.match(SY.nowLine(S)[0], /Lớp 10 chuyên (Toán|Sinh)/); } else eq(S.edu.cl, undefined);
  } assert.ok(ok > 40, ok + ''); assert.ok(second > 0);
});
test('a class makes its own subject stronger in the exam and the olympiad', () => { const S = at(3, 17); S.edu.ty = 'gifted'; const a = SY.guess(S, 'hoa'), p = SY.hsgP(S, 'hoa'), q = SY.hsgP(S, 'ly'); S.edu.cl = 'hoa'; assert.ok(SY.guess(S, 'hoa') > a && SY.hsgP(S, 'hoa') > p); eq(SY.hsgP(S, 'ly'), q); });
test('class students compete in their own subject, others choose', () => {
  for (const [cl, first] of [['su', 'su'], ['han', ''], [undefined, '']]) { const S = at(5, 17); S.edu.lv = 'high'; S.edu.grade = 12; if (cl) { S.edu.ty = 'gifted'; S.edu.cl = cl; } SY.enqueue(S, 'm_doituyen'); eq(S.q[0].p.s, first); if (!first) { eq(SY.view(S).choices.length, 9); SY.choose(S, 5); eq(S.q[0].p.s, 'van'); } SY.view(S); const r = SY.choose(S, 0); assert.ok(r.text[0].length > 10); eq(S.q.length, 0); }
});
test('third prize is enough: direct entry whatever the marks, at public and private schools, for matching majors only', () => {
  const S = at(7, 18); S.edu.lv = 'done12'; S.edu.exam = { sc: { toan: 5, van: 5, ly: 5, anh: 5 }, subs: ['toan', 'van', 'ly', 'anh'], hb: 6, grad: 5.5, pass: true }; S.fl.hsg = { s: 'toan', g: 3, a: 17 };
  const d = all((u, m) => SY.chanceOf(S, u, m).how === 'direct'); eq(d.length, SY.directCount(S)); assert.ok(d.length > 40); assert.ok(d.some(x => x[0].ty === 'private') && d.some(x => x[0].id === 'BKA'));
  assert.ok(d.every(([u, m]) => !/sư phạm (ngữ văn|tiếng|lịch|h)/i.test(m.vi) && !SY.hol(u) && !SY.cadet(u, m))); assert.ok(d.some(x => /Sư phạm Toán/.test(x[1].vi)));
  const best = d.sort((a, b) => (b[1].c30 || 0) - (a[1].c30 || 0))[0], ui = D.uni.indexOf(best[0]), mi = best[0].maj.indexOf(best[1]); S.q = [{ id: 'm_nguyenvong', p: {} }]; const r = SY.doWishes(S, [{ u: ui, m: mi }]); assert.ok(r.hit); eq(S.edu.uni.u, ui); assert.match(S.log.at(-1).i.map(x => x.t[0]).join(), /tuyển thẳng/);
});
test('the prize runs out after three years; old saves keep theirs', () => { const S = at(8, 20); S.fl.hsg = { s: 'hoa', g: 3, a: 17 }; eq(SY.hsgOk(S), true); S.age = 21; eq(SY.hsgOk(S), false); delete S.fl.hsg.a; eq(SY.hsgOk(S), true); });
test('every olympiad subject opens something, and languages open their own language', () => {
  for (const s of ['toan', 'tin', 'ly', 'hoa', 'sinh', 'van', 'su', 'dia', 'anh', 'trung', 'nhat', 'phap', 'nga']) assert.ok(all((u, m) => SY.hsgFit(s, u, m)).length >= 1, s);
  assert.ok(!all((u, m) => SY.hsgFit('trung', u, m)).some(x => /Ngôn ngữ (Anh|Nhật|Hàn)/.test(x[1].vi)));
});
test('natural sciences and informatics open every university; social subjects open economics but not technology or medicine', () => {
  const open = D.uni.filter(u => !SY.hol(u) && u.maj.some(m => !SY.cadet(u, m)));
  for (const s of ['toan', 'tin', 'ly', 'hoa', 'sinh']) { for (const u of open) assert.ok(u.maj.some(m => SY.hsgFit(s, u, m)), s + ' ' + u.id); for (const f of ['medicine', 'it', 'business', 'law']) assert.ok(all((u, m) => m.f === f && !SY.hol(u)).every(x => SY.hsgFit(s, x[0], x[1])), s + ' ' + f); }
  for (const s of ['van', 'su', 'dia', 'anh', 'trung', 'nhat', 'phap', 'nga']) {
    assert.ok(all((u, m) => ['business', 'finance'].includes(m.f) && !SY.hol(u)).every(x => SY.hsgFit(s, x[0], x[1])), s);
    assert.ok(!all((u, m) => SY.hsgFit(s, u, m)).some(x => ['it', 'electronics', 'engineering', 'construction', 'medicine', 'pharmacy', 'nursing'].includes(x[1].f)), s); for (const id of ['KHA', 'NTH', 'KSA', 'TMU']) assert.ok(D.uni.find(u => u.id === id).maj.some(m => SY.hsgFit(s, 0 || D.uni.find(u => u.id === id), m)));
  }
});
