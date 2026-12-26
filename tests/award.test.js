/* International olympiad, student olympiad, ICPC, and what the prizes do for jobs and graduate school. */
const test = require('node:test'), assert = require('node:assert');
const SY = require('../scripts/engine.js'), D = SY.D, eq = assert.equal, ok = assert.ok;
const prov = n => D.prov.findIndex(p => p.vi === n), HN = prov('Hà Nội');
const at = (seed, age, o) => { const S = SY.create({ seed, prov: HN }); S.age = age; S.year += age; S.log.push({ a: age, y: S.year, i: [] }); S.q = []; S.st.iq = 88; S.me.p = HN; return Object.assign(S, o); };
const uniOf = (f, id) => { for (const [u, x] of D.uni.entries()) { if (id && x.id !== id) continue; const m = x.maj.findIndex(k => k.f === f && k.st !== undefined); if (m >= 0) return { u, m }; } return null; };
const student = (seed, f, y) => { const S = at(seed, 20), { u, m } = uniOf(f || 'it'); S.edu.lv = 'uni'; S.edu.grade = 0; S.edu.uni = { u, m, y: y === undefined ? 1 : y, len: 4, gs: [3.3], sch: 0, stip: 0, pt: 0 }; return S; };
const grad = (seed, fl, f, gpa) => { const S = at(seed, 23), { u, m } = uniOf(f || 'it'); S.edu.lv = 'done'; S.edu.grade = 0; S.edu.deg = [{ lv: 'dh', f: f || 'it', u, m, a: 22, gpa: gpa || 3, pr: 0.6 }]; Object.assign(S.fl, fl); return S; };
const oly = (s, k, m) => ({ oly: { s, k, m, a: 17 } });
const run = (S, pickC) => { let n = 0; while (S.q.length) { ok(n++ < 30); const v = SY.view(S); if (!v) break; ok(v.title[0] && v.title[1]); const r = SY.choose(S, pickC ? pickC(v) : n % v.choices.length); ok(r, v.id); if (r.text) for (const x of r.text) { ok(!/undefined|NaN|\{|[—–]/.test(x), x); } } };

test('every contest question has five parts, four different answers, both languages', () => {
  for (const k in SY.AWB) { ok(SY.AWB[k].length >= 2, k); for (const q of SY.AWB[k]) { eq(q.length, 5); for (const l of [0, 1]) eq(new Set(q.slice(1).map(a => a[l])).size, 4, q[0][1]); } }
  for (const s of ['toan', 'ly', 'hoa', 'sinh', 'tin']) ok(SY.AWB['q_' + s]); for (const s of SY.SVS) ok(SY.AWB['s_' + s] && SY.OLN[s]);
});
test('only science prizes lead to the Olympic selection, first prizes always', () => {
  const S = at(1, 17); eq(SY.awCall(S, 'van', 1), false); eq(S.q.length, 0); eq(SY.awCall(S, 'toan', 1), true); eq(S.q[0].id, 'aw_vongchon');
  const rate = k => { let n = 0; for (let s = 1; s <= 400; s++) if (SY.awCall(at(s, 17), 'hoa', k)) n++; return n / 400; }; ok(Math.abs(rate(2) - 0.6) < 0.08); ok(Math.abs(rate(3) - 0.15) < 0.07);
});
test('about one candidate in five makes the team; physics and informatics start at the Asian olympiad', () => {
  let made = 0, qt = 0, kv = 0, on = 0; const N = 1500;
  for (let s = 1; s <= N; s++) { const S = at(s, 17); S.st.iq = 76 + s % 14; const sub = ['toan', 'ly', 'hoa', 'sinh', 'tin'][s % 5]; SY.awCall(S, sub, 1); SY.choose(S, s % 4); if (!S.fl.oly) continue; made++; eq(S.fl.oly.k, ['ly', 'tin'].includes(sub) ? 'kv' : 'qt'); const k = S.fl.oly.k; run(S); if (k === 'qt') qt++; else { kv++; if (S.fl.oly.k === 'qt') on++; } }
  ok(made / N > 0.1 && made / N < 0.42, made / N + ''); ok(on > 0 && on < kv, on + '/' + kv);
});
test('medals follow the 2016 to 2025 totals and pay the state and provincial awards', () => {
  const c = [0, 0, 0, 0, 0]; let N = 3000;
  for (let s = 1; s <= N; s++) { const S = at(s, 17); S.fl.oly = { s: 'toan', k: 'qt', m: 0, a: 17 }; const b = S.cash; SY.enqueue(S, 'aw_thiqt', { s: 'toan', k: 'qt' }); SY.choose(S, 0); const m = S.fl.oly.m; c[m]++; eq(S.cash - b, m ? ([55, 35, 25, 10][m - 1] + [300, 200, 150, 100][m - 1]) * 1e6 : 0); eq(S.ach.includes('olyqt'), m > 0 && m < 4); }
  ok(Math.abs(c[1] / N - 112 / 373) < 0.04 && Math.abs(c[2] / N - 140 / 373) < 0.04 && c[0] / N < 0.06, c.join());
  const S = at(1, 17); S.me.p = prov('Quảng Ninh'); assert.deepEqual(SY.olyPay(S, 'qt', 1), { s: 55e6, p: 700e6 }); eq(SY.olyPay(S, 'kv', 1).p, 0); S.me.p = prov('Cao Bằng'); assert.deepEqual(SY.olyPay(S, 'qt', 2), { s: 35e6, p: 0 }); for (const n in SY.OLYP) ok(prov(n) >= 0, n);
});
test('a failed trip to the international olympiad keeps the Asian medal', () => { for (let s = 1; s < 400; s++) { const S = at(s, 17); S.fl.oly = { s: 'ly', k: 'kv', m: 1, a: 17 }; SY.enqueue(S, 'aw_thiqt', { s: 'ly', k: 'qt' }); SY.choose(S, 0); ok(S.fl.oly.m > 0); } });
test('team members are exempt from the graduation exam', () => {
  const go = fl => { const S = at(4, 18); S.edu.subs = ['ly', 'hoa']; S.edu.exam = { sc: { toan: 1, van: 1, ly: 1, hoa: 1 }, subs: ['toan', 'van', 'ly', 'hoa'], hb: 5, grad: 3, pass: false }; Object.assign(S.fl, fl); S.q = [{ id: 'm_diemthi', p: {} }]; SY.closeExam(S); return S; };
  eq(go({}).q[0].id, 'm_truottn'); const S = go(oly('toan', 'qt', 0)); eq(S.q[0].id, 'm_nguyenvong'); eq(S.edu.exam.pass, true);
});
test('student olympiad: choose a subject, answer, keep the best prize', () => {
  const c = [0, 0, 0, 0, 0]; for (let s = 1; s <= 600; s++) { const S = student(s); ok(SY.doAct(S, 'olpsv')); eq(SY.view(S).choices.length, 6); SY.choose(S, s % 6); eq(SY.view(S).choices.length, 4); run(S); c[S.fl.olpsv ? S.fl.olpsv.g : 0]++; if (S.fl.olpsv) eq(S.fl.olpsv.s, SY.SVS[s % 6]); }
  ok(c[1] < c[2] && c[2] < c[3] && c[3] < c[4] && c[1] > 0, c.join()); const S = student(1); S.fl.olpsv = { s: 'ly', g: 2, a: 19 }; for (let i = 0; i < 40; i++) SY.svEnd(S, SY.G(S), 'tin', 0.2); ok(S.fl.olpsv.g <= 2);
  eq(SY.doAct(at(2, 17), 'olpsv'), null);
});
test('ICPC: rounds in order, two World Finals at most, stronger teams go further', () => {
  const go = iq => { const c = [0, 0, 0, 0, 0, 0]; for (let s = 1; s <= 1200; s++) { const S = student(s); S.st.iq = iq; ok(SY.doAct(S, 'icpc')); run(S, v => s % v.choices.length); eq(S.fl.icpc.n, 1); c[S.fl.icpc.r]++; if (S.fl.icpc.r >= 4) { eq(S.fl.icpc.wf, 1); ok(S.ach.includes('icpc')); } } return c; };
  const a = go(72), b = go(94), top = c => c[3] + c[4] + c[5]; ok(b[0] < a[0] && top(b) > top(a) * 1.5, a.join() + ' | ' + b.join()); ok(b[4] > 0 && b[4] + b[5] < 1200 * 0.12, b.join()); ok(b[5] <= b[4]);
  const S = student(3); S.fl.icpc = { r: 4, n: 2, wf: 2, a: 21 }; eq(SY.icOff(S), true); eq(SY.doAct(S, 'icpc'), null); S.fl.icpc.wf = 1; eq(SY.icOff(S), false); S.edu.uni.y = 5; eq(SY.icOff(S), true);
});
test('every prize, on its own, raises the odds, the pay and the graduate score', () => {
  const all = [oly('tin', 'qt', 1), oly('tin', 'qt', 4), oly('tin', 'kv', 3), oly('toan', 'qt', 0), { hsg: { s: 'tin', g: 3, a: 17 } }, { hsgp: 1 }, ...[1, 2, 3, 4].map(g => ({ olpsv: { s: 'tin', g, a: 20 } })), ...[1, 2, 3, 4].map(r => ({ icpc: { r, a: 21, n: 1, wf: 0 } })), { icpc: { r: 5, m: 4, a: 21, n: 2, wf: 1 } }, { nckh: 1 }, { nckh: 1, nckhq: 1 }];
  const job = { o: D.occ.findIndex(o => o.id === 'software'), e: 29, prov: HN, lv: 0, gross: 1.5e7, rp: 1.22, diff: 0.4, k: 'private' }, z = grad(5, {}), s0 = D.occ[job.o];
  eq(SY.awP(z), 0); eq(SY.awOdds(z, job), 0); eq(SY.awPay(z, s0, 0), 1); eq(SY.askMax(z), 1);
  for (const f of all) { const S = grad(5, f), n = JSON.stringify(f); eq(SY.awList(S).length, 1, n); for (const x of SY.awList(S)[0].t) ok(x && !/undefined|\{/.test(x), n); ok(SY.jobOdds(S, job) > SY.jobOdds(z, job), n); ok(SY.awPay(S, s0, 0) > 1 && SY.awPay(S, s0, 0) <= 1.15, n); ok(SY.pgScore(S, 'ths') > SY.pgScore(z, 'ths'), n); eq(SY.awPay(S, s0, 3), 1); }
});
test('a prize is worth more in its own field, nothing in unskilled work, and less with experience', () => {
  const S = grad(6, { icpc: { r: 4, a: 21, n: 1, wf: 1 } }), o = id => D.occ.find(x => x.id === id), b = lv => ({ o: D.occ.indexOf(o('software')), lv, rp: 1 });
  ok(SY.awP(S, o('software')) > 2 * SY.awP(S, o('lawyer'))); ok(SY.awP(S, o('lawyer')) > 0); eq(SY.awP(S, o('cleaner')), 0); ok(SY.awOdds(S, b(1)) > SY.awOdds(S, b(2)) && SY.awOdds(S, b(2)) > SY.awOdds(S, b(4)));
  const two = grad(6, { icpc: { r: 4, a: 21, n: 1, wf: 1 }, olpsv: { s: 'tin', g: 1, a: 20 } }); ok(SY.awP(two) > SY.awP(S)); ok(SY.awP(two) <= 6);
});
test('prize winners may ask three companies a year, others one', () => {
  const l = SY.askable(grad(7, {})); for (const [f, n] of [[{}, 1], [{ olpsv: { s: 'tin', g: 3, a: 21 } }, 3]]) { const S = grad(7, f); let k = 0; for (const i of l.slice(0, 6)) if (SY.askEmp(S, i)) k++; eq(k, n); }
  const S = grad(7, {}); S.yr.ask = 1; eq(SY.askEmp(S, l[0]), null);
});
test('letters arrive on graduation: well-known companies, right field, and accepting skips the job hunt', () => {
  let got = 0; for (let s = 1; s <= 40; s++) { const S = grad(s, { icpc: { r: 3, a: 21, n: 1, wf: 0 } }); SY.enqueue(S, 'aw_moi'); SY.enqueue(S, 'm_ratruong'); const v = SY.view(S); if (v.id !== 'aw_moi') continue; got++; const l = S.q[0].p.l; ok(l.length <= 3); eq(new Set(l.map(x => x.e)).size, l.length); for (const x of l) { ok(D.emp[x.e].rp > 1); ok(D.occ[x.o].f.includes('it') && D.occ[x.o].id !== 'pilot'); } const r = SY.choose(S, 0); ok(r.text); ok(S.job && S.job.e === l[0].e); eq(S.q.length, 0); }
  ok(got > 35, got + ''); const S = grad(1, {}); SY.enqueue(S, 'aw_moi'); SY.enqueue(S, 'm_ratruong'); eq(SY.view(S).id, 'm_ratruong'); const R = grad(2, { olpsv: { s: 'tin', g: 1, a: 21 } }); SY.enqueue(R, 'aw_moi'); SY.enqueue(R, 'm_ratruong'); SY.choose(R, SY.view(R).choices.length - 1); eq(SY.view(R).id, 'm_ratruong');
});
test('graduate routes: direct entry, research group, STEM scholarship', () => {
  const v = (S, lv) => { S.q = []; SY.enqueue(S, 'm_sauhoc', { lv }); return SY.view(S).choices; }, has = (l, re) => l.find(c => re.test(c.label[0])), DT = /Tuyển thẳng/, LAB = /Nhóm nghiên cứu/, ST = /học bổng STEM/;
  const p3 = { olpsv: { s: 'tin', g: 3, a: 21 } }, kk = { olpsv: { s: 'tin', g: 4, a: 21 } }, ic = { icpc: { r: 4, a: 21, n: 1, wf: 1 } };
  ok(!has(v(grad(8, {}), 'ths'), DT)); ok(!has(v(grad(8, kk), 'ths'), DT)); ok(!has(v(grad(8, ic), 'ths'), DT)); const S = grad(8, p3), d = has(v(S, 'ths'), DT); ok(d && !d.off); SY.choose(S, v(S, 'ths').indexOf(has(v(S, 'ths'), DT)));
  const A = grad(8, p3), l = v(A, 'ths'); SY.choose(A, l.indexOf(has(l, DT))); eq(A.edu.pg.t, 32e6); ok(!A.edu.pg.ft); const old = grad(8, p3); old.age = 26; ok(has(v(old, 'ths'), DT).off);
  const T = grad(8, ic, 'it', 3.3), k = v(T, 'ts'); ok(!has(v(grad(8, p3, 'it', 3.3), 'ts'), LAB)); SY.choose(T, k.indexOf(has(k, LAB))); eq(T.edu.pg.t, 0); eq(T.edu.pg.st, SY.AWTS); ok(T.edu.pg.ft);
  const w = has(v(grad(9, {}), 'ths'), ST); if (w) { ok(w.off); ok(!has(v(grad(9, p3), 'ths'), ST).off); }
});
test('top-graduate scheme: student olympiad third prize or national research, not ICPC or a school prize alone', () => {
  const t = f => SY.talent(grad(10, f, 'it', 3.7)); eq(t({}), false); eq(t({ icpc: { r: 5, m: 4, a: 21, n: 1, wf: 1 } }), false); eq(t({ nckh: 1 }), false); eq(t({ nckh: 1, nckhq: 1 }), true); eq(t({ olpsv: { s: 'cohoc', g: 3, a: 21 } }), true); eq(t({ olpsv: { s: 'cohoc', g: 4, a: 21 } }), false); eq(t({ hsgp: 1 }), true); eq(t(oly('toan', 'qt', 4)), true); eq(SY.talent(grad(10, { hsgp: 1 }, 'it', 3.5)), false);
});
test('the university file and research prizes count; old saves without prizes still open', () => {
  const S = at(11, 18); S.edu.exam = { sc: {}, hb: 8.5, subs: [] }; const a = SY.fileScore(S); S.fl.hsg = { s: 'toan', g: 1, a: 17 }; const b = SY.fileScore(S); Object.assign(S.fl, oly('toan', 'qt', 1)); ok(a < b && b < SY.fileScore(S));
  let q = 0, n = 0; for (let s = 1; s <= 300; s++) { const S = student(s); SY.doAct(S, 'nckh'); if (S.fl.nckh) n++; if (S.fl.nckhq) { q++; ok(S.fl.nckh); } } ok(q > 0 && q < n / 2, q + '/' + n); assert.deepEqual(SY.awList({ fl: {} }), []);
});
