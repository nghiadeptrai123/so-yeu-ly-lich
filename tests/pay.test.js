// Pay for IT and AI jobs, and internship pay by major.
const test = require('node:test'), assert = require('node:assert');
const SY = require('../scripts/engine.js'), eq = assert.equal;
const HN = SY.D.prov.findIndex(p => p.vi === 'Hà Nội'), occ = id => SY.D.occ.find(o => o.id === id);
const major = re => { for (let u = 0; u < SY.D.uni.length; u++) { const m = SY.D.uni[u].maj.findIndex(x => re.test(x.vi)); if (m >= 0) return { u, m }; } };
const mid = l => l.sort((a, b) => a - b)[l.length >> 1];
/* every offer for one occupation on the boards of many graduates living in Hanoi */
function offers(id, xp) {
  const out = [], i = SY.D.occ.indexOf(occ(id));
  for (let s = 1; s <= 500; s++) {
    const S = SY.create({ seed: s, prov: HN }); S.age = 23 + xp; S.edu.lv = 'done'; S.edu.uni = null; S.edu.deg = [{ lv: 'dh', f: 'it', gpa: 3 }]; if (xp) { S.xp[id] = xp; S.top = { [id]: 4 }; }
    out.push(...SY.makeBoard(S).filter(b => b.o === i && SY.D.prov[b.prov].big));
  }
  assert.ok(out.length > 20, id + ' ' + xp + ': only ' + out.length + ' offers'); return out;
}

test('new graduates: software about 8 to 12m, AI about 10 to 15m and more than software', () => {
  const sw = offers('software', 0).map(b => b.gross), ai = offers('ai_data', 0);
  assert.ok(mid(sw) > 8e6 && mid(sw) < 12.5e6, 'software ' + mid(sw)); const a = mid(ai.map(b => b.gross)); assert.ok(a > 10e6 && a < 16e6, 'ai ' + a); assert.ok(a > mid(sw) * 1.1);
  assert.ok(ai.every(b => b.est), 'AI starting pay is labelled as an estimate');
});
/* before the premium that well-known companies pay (b.rp) */
test('experienced pay is close to the survey medians', () => {
  for (const [id, xp, v] of [['software', 4, 28e6], ['software', 8, 40e6], ['ai_data', 2, 23.5e6], ['ai_data', 4, 34e6], ['devops_security', 4, 32.5e6]]) {
    const g = mid(offers(id, xp).map(b => b.gross / b.rp)); assert.ok(Math.abs(g / v - 1) < 0.13, id + ' after ' + xp + ' years: ' + g + ' vs ' + v); }
});
test('only IT levels with worker surveys skip the job-ad factor', () => {
  assert.deepEqual(SY.D.occ.filter(o => o.sv).map(o => o.id).sort(), ['ai_data', 'devops_security', 'software', 'tester']);
  eq(SY.adK(occ('software'), 0), 1); eq(SY.adK(occ('tester'), 0), SY.PAYK); eq(SY.adK(occ('tester'), 2), 1); eq(SY.adK(occ('hr'), 2), SY.PAYK);
});
test('internship pay depends on the major', () => {
  for (const [re, k, v] of [[/^Kỹ thuật phần mềm$/, 'it', 5e6], [/^Trí tuệ nhân tạo$/, 'ai', 7e6], [/^Khoa học dữ liệu$/, 'ai', 7e6], [/^Mạng máy tính và truyền thông dữ liệu$/, 'it', 5e6], [/^Kế toán$/, 'other', 3.5e6]]) {
    const S = SY.create({ seed: 5, prov: HN }), w = major(re); assert.ok(w, re); S.age = 21; S.edu.lv = 'uni'; S.edu.uni = Object.assign({ y: 3, len: 4, gpa: 3, t: 0 }, w);
    eq(SY.internKind(S), k); const c = S.cash, r = SY.doAct(S, 'thuctap'); eq(S.cash - c, v * 3); assert.ok(r.t[0].includes('triệu') && !/[{}–—]/.test(r.t.join(''))); eq(/ước tính/.test(r.t[0]), k !== 'it'); eq(S.fl.intern, 1); }
});
