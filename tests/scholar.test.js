/* University lecturers: the title rules of Circular 116/2026, extra income, the lab, misconduct, leaving and late retirement. */
const test = require('node:test'), assert = require('node:assert');
const SY = require('../scripts/engine.js');
const lec = (seed, f, more) => {
  const S = SY.create({ seed }); S.q = []; S.age = 40; S.edu.lv = 'done'; S.edu.grade = 0; S.fl.moved = 1; S.log = [{ a: 40, y: 2030, i: [] }]; S.st.iq = 88; S.st.rep = 70; S.st.hp = 85;
  S.edu.deg = [{ lv: 'dh', f, a: 22 }, { lv: 'ths', f, a: 25 }, { lv: 'ts', f, a: 30 }];
  S.job = { k: 'unit', u: 'gvdh', n: ['Trường đại học', 'A university'], prov: S.prov || 0, hs: 1, bac: 4, by: 0, vk: 0, hang: 3, y: 10, perf: 70, rate: [3] }; S.xp.lecturer = 10; S.hist.push({ a: 30, z: null, k: 'unit', u: 'gvdh', t: ['x', 'x'] });
  S.sch = Object.assign({ n: rec(), p: rec(), c: rec(0), w: 0, st: [], prj: [], led: 1, sold: 0, sum: 0, dr: 1, open: 40 }, more); return S;
};
const rec = o => o === 0 ? { q1: 0, q2: 0, q3: 0, in: 0, d: 0, ths: 0, ts: 0, book: 0, prog: 0, lab: 0, pat: 0, teach: 0 } : Object.assign({ q1: 0, q2: 4, q3: 0, in: 4, d: 0, ths: 2, ts: 0, book: 1, prog: 0, lab: 0, pat: 0, teach: 6 }, o);
const all = S => SY.schChecks(S).every(c => c.ok), P = (f, o) => all(lec(1, f, { p: rec(o), n: rec(o) }));

test('associate professor: each minimum of the circular is needed', () => {
  assert.ok(P('it', {})); assert.ok(!P('it', { q2: 3, q3: 1 }), 'group I needs 4 in Q2 or better'); assert.ok(P('medicine', { q2: 2, q3: 2 }), 'group II needs 2 in Q2 and 2 more in Q3');
  assert.ok(!P('it', { in: 3 }), '8 papers'); assert.ok(!P('business', {}), 'group III needs 10'); assert.ok(P('business', { d: 2 })); assert.ok(P('arts', { q2: 0, in: 3, d: 7 }));
  assert.ok(!P('it', { ths: 1 })); assert.ok(P('it', { ths: 0, ts: 1 })); assert.ok(!P('it', { book: 0 })); assert.ok(!P('it', { teach: 2 }));
  assert.ok(P('it', { in: 2, pat: 2 }), 'two patents stand in for two papers'); assert.ok(!P('it', { in: 1, pat: 3 }), 'and no more than two');
  const a = lec(1, 'it'); a.edu.deg[2].a = 38; assert.ok(!all(a), 'doctorate for 3 years'); const b = lec(1, 'it', { ban: 43 }); assert.ok(!all(b)); const c = lec(1, 'it', { open: 39 }); assert.ok(!all(c), 'no post open');
});
test('professor counts only what came after associate professor', () => {
  const S = lec(2, 'it', { p: rec({ q1: 9, q2: 9, ts: 5 }), n: rec({ q1: 9, q2: 9, ts: 5 }) }); S.job.ti = 1; S.job.ty = 4; assert.ok(!all(S));
  S.sch.c = rec({ q1: 4, q2: 2, in: 6, ts: 2, teach: 3 }); assert.ok(all(S)); S.sch.c.q1 = 3; S.sch.c.q2 = 3; assert.ok(!all(S), '4 in Q1'); S.sch.c.q1 = 4; S.job.ty = 2; assert.ok(!all(S), '3 years as associate');
});
test('an appointment moves the lecturer to grade I without a pay cut, and is not guaranteed', () => {
  let yes = 0; for (let i = 1; i <= 200; i++) {
    const S = lec(i, 'it'), pay = SY.hsOf(S.job); assert.ok(SY.doSch(S, 'xet')); assert.equal(SY.doSch(S, 'xet'), null, 'once a year'); assert.equal(SY.view(S).id, 'm_hoidong'); SY.choose(S, 0);
    if (S.job.ti) { yes++; assert.equal(S.job.hang, 1); assert.ok(SY.hsOf(S.job) >= Math.max(6.2, pay)); assert.ok(S.ach.includes('pgs')); assert.equal(SY.jobTitle(S.job)[0], 'Phó giáo sư'); assert.equal(SY.schTotal(S, S.sch.c), 0); }
  } assert.ok(yes > 30 && yes < 150, 'appointed ' + yes);
});
test('extra work pays, is taxed and is limited by time', () => {
  const S = lec(3, 'it'); S.eff = 1; const cap = SY.schCap(S), c = S.cash, tax = S.tot.tax; let n = 0; while (SY.schActs(S).some(a => a.id === 'cons' && !a.off) && n < 9) { SY.doSch(S, 'cons'); n++; } assert.equal(n, 2);
  assert.ok(S.cash - c > 20e6); assert.ok(S.tot.tax > tax); assert.equal(S.cash - c, S.sch.inc.l.cons); assert.equal(SY.schLeft(S), cap - 2); assert.equal(SY.doSch(S, 'cons'), null);
  S.job.u = 'gv3'; assert.deepEqual(SY.schActs(S), [], 'lecturers only');
});
test('misconduct comes out: papers, awards, title and lab are lost, with a five-year bar', () => {
  let fired = 0; for (let i = 1; i <= 80; i++) {
    const S = lec(i, 'it'); S.job.ti = 1; S.job.ty = 3; S.job.hang = 1; S.job.bac = 1; S.job.lab = { lv: 2, a: 38, dry: 0 }; SY.schCheat(S, 'q2'); assert.ok(SY.schRisk(S) > 0.05); const q = S.sch.n.q2;
    SY.exposed(S, SY.G(S), 0); assert.equal(S.sch.n.q2, q - 1); assert.equal(S.sch.ban, 45); assert.equal(SY.schRisk(S), 0); if (!S.job) fired++; else { assert.ok(!S.job.ti && !S.job.lab); assert.equal(S.job.disc, 2); assert.ok(!all(S)); }
  } assert.ok(fired > 5 && fired < 40, 'dismissed ' + fired);
});
test('the title ends with the job; a new university can restore it within a year', () => {
  const S = lec(4, 'it', { p: rec(0) }), j = S.job; j.ti = 1; j.ty = 4; SY.leaveJob(S, 'quit'); assert.equal(S.job, null); assert.deepEqual(S.sch.was, { ti: 1, y: 4, a: 40 });
  S.job = { k: 'unit', u: 'gvdh', n: j.n, prov: j.prov, hs: 1, bac: 4, by: 0, vk: 0, hang: 2, y: 0, perf: 60, rate: [] }; assert.ok(all(S)); S.age = 42; S.sch.open = 42; assert.ok(!all(S));
});
test('late retirement: 5, 7 and 10 years, without a management post', () => {
  const S = lec(5, 'it'), r = SY.LAW.retire[S.me.sex]; assert.deepEqual([0, 1, 2].map(t => { S.job.ti = t; return SY.schExt(S) - r; }), [5, 7, 10]);
  S.age = r; S.year = (S.year || 2030); S.job.ti = 1; S.job.lab = { lv: 1, a: 50, dry: 0 }; SY.retireCheck(S); assert.equal(S.q[0] && S.q[0].id, 'm_nghihuu'); const v = SY.view(S), i = v.choices.findIndex(c => /university/.test(c.label[1])); assert.ok(i >= 0 && !v.choices[i].off); SY.choose(S, i);
  assert.equal(S.fl.ext, r + 7); assert.equal(S.job.lab, null); S.age = r + 3; S.q = []; SY.retireCheck(S); assert.equal(S.q.length, 0); assert.ok(SY.schActs(S).find(a => a.id === 'lab').off); S.age = r + 7; SY.retireCheck(S); assert.equal(S.q.length, 1);
});
test('an old save of a lecturer without a record gets a modest one', () => {
  const S = lec(6, 'it'); delete S.sch; SY.ageUp(S); assert.ok(S.sch.n.d >= 3 && S.sch.n.q1 === 0); JSON.parse(JSON.stringify(S.sch));
});
const at = (un, lv, y, ti) => {
  const S = lec(9, 'it'), u = SY.D.uni.find(x => x.id === un), tu = u.ty === 'private'; S.job = Object.assign(S.job, { u: tu ? 'gvtu' : 'gvdh', un, n: [u.vi, u.en], prov: u.prov, bac: [2, 2, 1, 2][ti ? 1 + ti : lv === 'ts' ? 1 : 0], hang: ti ? 1 : 3, ti: ti || 0, ty: y }); S.xp.lecturer = y;
  S.edu.deg = [{ lv: 'ths', f: 'it', a: 25 }].concat(lv === 'ts' ? [{ lv: 'ts', f: 'it', a: 40 - y }] : []); const P = SY.payOf(S), Y = SY.law.payYear(P.p, P.bonus); return Y.gross / 12 / 1e6;
};
const near = (v, a, b, w) => assert.ok(v >= a * 0.88 && v <= b * 1.12, `${w}: ${v.toFixed(1)} against ${a} to ${b}`);
test('lecturer income follows the published figures by degree and title', () => {
  near(at('KSA', 'ths', 1), 20, 25, 'UEH master'); near(at('KSA', 'ts', 1), 35, 38.3, 'UEH doctor'); near(at('KSA', 'ts', 5, 1), 45, 65, 'UEH PGS'); near(at('KSA', 'ts', 5, 2), 50, 70, 'UEH GS');
  near(at('QSB', 'ts', 1), 35, 38, 'HCMUT new doctor'); near(at('QSB', 'ts', 5), 45, 45, 'HCMUT doctor'); near(at('QSB', 'ts', 5, 1), 85, 85, 'HCMUT PGS'); near(at('QSK', 'ts', 5), 55, 55, 'UEL doctor');
  near(at('DHK', 'ths', 3), 11.7, 16.5, 'Hue master'); near(at('DHK', 'ts', 3), 18, 20.5, 'Hue doctor'); near(at('DHK', 'ts', 3, 1), 25.4, 29.8, 'Hue PGS'); near(at('DVL', 'ts', 0), 25, 30, 'Van Lang doctor'); near(at('DVL', 'ts', 0, 1), 45, 50, 'Van Lang PGS');
});
test('a higher degree or title always pays more, public or private, and every university has a level', () => {
  for (const u of SY.D.uni.filter(u => u.ty !== 'armed')) { const v = [at(u.id, 'ths', 2), at(u.id, 'ts', 2), at(u.id, 'ts', 2, 1), at(u.id, 'ts', 2, 2)]; for (let i = 1; i < 4; i++) assert.ok(v[i] > v[i - 1], u.id + ' ' + v.map(x => x.toFixed(1))); }
});
test('private lecturers have a contract, no pay steps, and can still earn a title', () => {
  const S = lec(3, 'it'), u = SY.D.uni.find(x => x.id === 'DVL'); Object.assign(S.job, { u: 'gvtu', un: 'DVL', n: [u.vi, u.en], prov: u.prov, by: 5 }); const P = SY.payOf(S); assert.equal(P.parts.hs, undefined); assert.equal(P.p.extra, 0);
  SY.stateYear(S, SY.G(S)); assert.equal(S.job.bac, 4); const b = SY.grossMonth(S); assert.ok(SY.schActs(S).length > 5); SY.setTitle(S, 1); assert.equal(S.job.hang, 3); assert.ok(SY.grossMonth(S) > b); assert.equal(SY.schExt(S), 0, 'Article 27 is for public universities');
  assert.ok(SY.lecOff(S, { u: 'gvtu', un: 'RMU' })); S.fl.ielts = 7.5; assert.equal(SY.lecOff(S, { u: 'gvtu', un: 'RMU' }), null);
});
