/* Bribes, crime, trials, prison and life afterwards. */
const test = require('node:test'), assert = require('node:assert'), eq = assert.strictEqual, SY = require('../scripts/engine.js');
const SRC = require('fs').readFileSync(__dirname + '/../game/events/crime.js', 'utf8');
const T = 1e6, life = (age, o) => { const S = SY.create(Object.assign({ seed: 8 }, o)); S.age = age; S.year += age; S.q = []; S.edu.lv = 'done'; S.edu.grade = 0; S.cash = 5e9; S.fl.moved = 1; S.log = [{ a: age, y: S.year, i: [] }]; return S; };
const civil = (S, post) => { S.job = { k: 'civil', ng: 'cvc', bac: 3, by: 0, vk: 0, lv: 'p', post, term: S.age, plan: 0, pol: 2, prov: S.me.p, rate: [3, 3, 3], perf: 60, y: 5, cp: 0, n: ['Sở', 'Department'] }; S.hist.push({ k: 'civil', a: S.age - 5, z: null, n: S.job.n }); return S; };
const clean = t => { assert.ok(Array.isArray(t) && t.length === 2, JSON.stringify(t)); for (const s of t) assert.ok(typeof s === 'string' && s.trim() && !/[{}\u2013\u2014]|undefined|NaN|\[object/.test(s), s); };
test('brackets follow the 2026 Penal Code', () => {
  eq(SY.sinTier('bribe', 4 * T, 1), -1); eq(SY.sinTier('bribe', 5 * T, 1), 0); eq(SY.sinTier('bribe', 200 * T, 1), 1); eq(SY.sinTier('bribe', 1e9, 1), 2); eq(SY.sinTier('embez', 2e9, 1), 3);
  eq(SY.sinTier('bribe', 10 * T, 2), 1, 'two offences move up a bracket'); eq(SY.sinTier('tax', 299 * T, 1), -1); eq(SY.sinTier('gamble', 19 * T, 1), -1); eq(SY.sinTier('fraud', 1e9, 1), 3); eq(SY.sinTier('smug', 20e9, 1), 4);
  for (const k in SY.CRIME) { const b = SY.CRIME[k].b; for (let i = 0; i < b.length; i++) { assert.ok(b[i][1] <= b[i][2]); if (i) assert.ok(b[i][0] > b[i - 1][0] && b[i][2] >= b[i - 1][2], k); clean(SY.sinLaw(k, b[i][0], 1)); } }
  assert.match(SY.sinLaw('bribe', 10 * T)[0], /Điều 346.*2 đến 7 năm/); assert.match(SY.sinLaw('bribe', 3e9)[0], /20 năm tù hoặc chung thân/); assert.match(SY.sinLaw('tax', 300 * T)[0], /3 tháng đến 1 năm/);
});
test('offers grow with the office', () => {
  const avg = post => { let s = 0; for (let i = 0; i < 200; i++) { const S = civil(life(45, { seed: i + 1 }), post); s += SY.briefcase(S, SY.G(S), 1); } return s / 200; };
  const a = [undefined, 'tp_so', 'pgd_so', 'vt', 'bo_truong'].map(avg); for (let i = 1; i < a.length; i++) assert.ok(a[i] > a[i - 1] * 1.8, a.join()); eq(SY.power(life(30)), -1);
});
test('confessing costs far less than denying, and only short terms are suspended', () => {
  const run = (mode, v) => { let y = 0, sus = 0, off = 0; for (let i = 0; i < 300; i++) { const S = civil(life(45, { seed: i + 1 }), 'tp_so'); SY.sin(S, 'bribe', v); clean(SY.trial(S, ['bribe'], mode)); if (S.jail) { y += S.jail.tot; assert.ok(!S.job && !S.party); assert.ok(S.jail.tot >= 1 && S.jail.tot <= 30); } else if (S.fl.treo) sus++; else off++; eq(S.sin.l.length, 0); assert.ok(S.cash >= 0); } return { y: y / 300, sus, off }; };
  const c = run('self', 50 * T), d = run('deny', 50 * T), big = run('confess', 3e9); assert.ok(c.y < d.y / 2, c.y + ' ' + d.y); assert.ok(c.sus > 150); assert.ok(d.off > 30 && d.off < 120); eq(big.sus + big.off, 0); assert.ok(big.y >= 20);
});
test('money is taken back, and what is missing makes it worse', () => {
  const S = civil(life(45), 'tp_so'); S.cash = 100 * T; S.inv.dep = 300 * T; SY.sin(S, 'bribe', 350 * T); SY.trial(S, ['bribe'], 'confess'); assert.ok(S.cash + S.inv.dep < 60 * T); assert.ok(S.jail); eq(S.loans.length, 0);
});
test('small sums end in discipline, not in court', () => { const S = civil(life(40), 'tp_so'); SY.sin(S, 'bribe', 3 * T); clean(SY.trial(S, ['bribe'], 'confess')); assert.ok(!S.jail && !S.fl.record && S.job); });
test('secrets come out more often the bigger they are, fade with time, and lapse', () => {
  const S = life(40); SY.sin(S, 'bribe', 10 * T); const a = SY.sinRisk(S); S.age += 10; const b = SY.sinRisk(S); assert.ok(b < a && b > 0); SY.sin(S, 'bribe', 3e9); assert.ok(SY.sinRisk(S) > a);
  const U = life(40); SY.sin(U, 'gamble', 30 * T, 0); U.age += 6; SY.sinYear(U); eq(U.sin.l.length, 0, 'five years on, a small gambling case lapses'); assert.equal(SY.sinRisk(life(30)), 0);
});
test('a record clears after the legal wait, but the past still bars the police', () => {
  const S = life(30); SY.jail(S, 4, ['x', 'x']); S.jail = null; S.age = 34; SY.sinYear(S); eq(S.fl.recEnd, 36); S.age = 36; SY.sinYear(S); assert.ok(S.fl.record === undefined && S.fl.con); assert.ok(!SY.acts(S).some(a => a.id === 'camtinh'));
  const O = life(40); O.fl.record = 30; SY.sinYear(O); eq(O.fl.recEnd, 42, 'an old save with a record starts its wait now');
});
test('on the run: no formal job, no business, and turning yourself in ends it', () => {
  const S = life(35); SY.sin(S, 'fraud', 300 * T); clean(SY.runAway(S, ['fraud'])); eq(SY.canWork(S), false); assert.ok(SY.bizList(S, 'hkd').every(x => x.why.length)); eq(SY.nowLine(S)[0], 'Đang trốn truy nã');
  const a = SY.acts(S).filter(x => x.cat === 'sin'); assert.deepEqual(a.map(x => x.id), ['x_tuthu']); clean(SY.doAct(S, 'x_tuthu').t); assert.ok(S.sin.run === undefined && S.fl.con); let caught = 0; for (let i = 0; i < 100; i++) { const U = life(35, { seed: i + 1 }); SY.sin(U, 'fraud', 300 * T); SY.runAway(U, ['fraud']); SY.sinYear(U); if (U.jail) caught++; } assert.ok(caught > 15 && caught < 60);
});
test('every shady activity runs, leaves a trace and reads well', () => {
  const seen = new Set();
  for (let s = 1; s <= 25; s++) for (const post of [null, undefined, 'tp_so', 'thu_truong']) { const mk = () => { const S = life(45, { seed: s }); if (post !== null) civil(S, post); else SY.openBiz(S, 'hkd', 0); S.q = []; return S; };
    for (const a of SY.acts(mk()).filter(x => x.cat === 'sin' && !x.off)) for (const o of a.opts || [{}]) { const S = mk(), r = SY.doAct(S, a.id, o.v); if (!r) continue; seen.add(a.id); clean(r.t); clean(a.l); clean(a.s); assert.ok(S.cash >= 0 || S.loans.length); assert.ok(a.id === 'x_vaynong' || (S.sin && S.sin.l.length), a.id); JSON.stringify(S.sin); } }
  eq(seen.size, 11, [...seen].join());
});
test('every new event runs every choice, and refusing builds a clean name', () => {
  const ids = Object.keys(SY.EV).filter(k => SRC.includes("'" + k + "'")); assert.ok(ids.length >= 32, ids.length); let ran = 0;
  for (const id of ids) for (let k = 0; k < 5; k++) for (let s = 1; s <= 6; s++) {
    const e = SY.EV[id], S = life(e.a ? Math.max(e.a[0], Math.min(45, e.a[1])) : 45, { seed: s }), g = SY.G(S);
    if (e.cat === 'gov' && !e.jl) civil(S, 'pgd_so'); if (['x_banh', 'x_boitron'].includes(id)) S.job.post = undefined; if (id === 'x_chotxe') S.job = { k: 'police', r: 3, cp: 1, ry: 0, y: 3, perf: 60, prov: 0, rate: [], n: ['CA', 'Police'] }; if (id === 'x_quantrang') S.job = { k: 'army', r: 8, cp: 4, ry: 0, y: 3, perf: 60, prov: 0, rate: [], n: ['QĐ', 'Army'] };
    if (id === 'x_kedon' || id === 'x_chaytruong') S.job = { k: 'unit', u: id === 'x_kedon' ? 'bs' : 'gv_th', hang: 3, bac: 3, by: 0, y: 3, perf: 60, rate: [], prov: 0, n: ['A', 'A'] };
    if (id === 'x_vochong') g.newRel('spouse', { age: 44, sex: S.me.sex === 'M' ? 'F' : 'M' }); if (id === 'x_vehuu') { S.job = null; S.age = 63; S.ret = { pen: 9e6 }; S.posts.push({ k: 'pgd_so', a: 50 }); } if (['x_nguongoc', 'x_doankiemtra', 'x_hoadon'].includes(id)) { SY.openBiz(S, 'hkd', 0); S.biz.y = 3; }
    if (e.jl) { S.jail = { left: 3, tot: 8 }; } if (['x_xinviec', 'x_hangxom'].includes(id)) { S.fl.con = S.age - 1; S.fl.record = S.age - 1; S.fl.recN = 3; S.job = null; } if (id === 'x_kelai') S.fl.con = S.age - 8; if (['x_moi', 'x_tuongdo'].includes(id)) { SY.sin(S, 'bribe', 90 * T); if (id === 'x_moi') SY.sin(S, 'tax', 400 * T); }
    S.q = []; assert.ok(!e.when || e.when(S, g, { k: ['bribe'] }), id + ' cannot happen'); SY.enqueue(S, id, id === 'x_moi' ? { k: ['bribe', 'tax'], w: ['a', 'a'], v: ['1', '1'] } : e.p ? undefined : {}); const v = SY.view(S); assert.ok(v && v.id === id, id);
    clean(v.title); clean(v.text); if (v.law) clean(v.law); if (k >= v.choices.length || v.choices[k].off) continue; clean(v.choices[k].label); const c0 = S.fl.clean || 0, r = SY.choose(S, k); assert.ok(r, id + k); clean(r.text); ran++; if (e.br && k === 0 && id !== 'x_dongnghiep') assert.ok(S.fl.clean > c0, id); assert.ok(Number.isFinite(S.cash));
  }
  assert.ok(ran > 400, ran);
});
test('an honest official meets offers too, and none of it touches the honest', () => {
  let offers = 0; for (let i = 1; i <= 30; i++) { const S = civil(life(38, { seed: i }), 'tp_so'); for (let y = 0; y < 20; y++) { S.age++; SY.sinYear(S); while (S.q.length) { const v = SY.view(S); if (!v) break; if (SY.EV[v.id].br) offers++; SY.choose(S, 0); } } assert.ok(!S.jail && !S.sin && !S.fl.con); } assert.ok(offers / 30 > 2 && offers / 30 < 8, offers / 30);
});
const DR = ['d_dung', 'd_giu', 'd_chuyen', 'd_ban', 'd_tochuc', 'd_sanxuat'], TH = ['t_sieuthi', 't_moctui', 't_xe', 't_nha', 't_dogian'], FOUR = ['hp', 'joy', 'iq', 'rep'];
test('banned drugs: one tap, always arrested, never a gain', () => {
  const list = SY.acts(life(30)).filter(a => a.cat === 'drug'); assert.deepEqual(list.map(a => a.id), DR); assert.ok(list.every(a => !a.opts));
  let lives = 0; const seen = {};
  for (const id of DR) for (let s = 1; s <= 120; s++) {
    const S = civil(life(35, { seed: s }), 'tp_so'), b = Object.assign({}, S.st), c = S.cash, r = SY.doAct(S, id); clean(r.t); assert.ok(S.cash < c, id); eq(S.job, null); eq(S.sin ? S.sin.l.length : 0, 0); eq(S.q.length, 0, 'no way out offered');
    for (const k of FOUR) assert.ok(S.st[k] < b[k], id + ' ' + k);
    if (id === 'd_dung') { assert.ok(!S.jail && S.fl.qlmt === 36 && !S.fl.con); S.yr = {}; S.age++; clean(SY.doAct(S, id).t); assert.ok(S.jail && S.jail.tot >= 2 && S.jail.tot <= 3); }
    else { assert.ok(S.jail && S.jail.tot >= 3 && S.fl.con, id); if (S.jail.life) lives++; seen[id + (S.jail.tot > 7)] = 1; }
  }
  assert.ok(lives > 5); eq(Object.keys(seen).length, 10);
  const Q = life(30); SY.doAct(Q, 'd_dung'); Q.age = 32; SY.sinYear(Q); eq(Q.fl.qlmt, undefined); Q.yr = {}; SY.doAct(Q, 'd_dung'); assert.ok(!Q.jail, 'a clean year resets it');
  for (const k of ['duse', 'dhold', 'dmove', 'dsell', 'dhost', 'dmake']) SY.CRIME[k].b.forEach((x, i) => { const l = SY.sinLaw(k, i + 1); clean(l); assert.ok(!/từ \d|đồng|undefined/.test(l[0])); });
  assert.match(SY.sinLaw('dsell', 4)[0], /Điều 237.*20 năm tù hoặc chung thân/); assert.match(SY.sinLaw('dhold', 1)[0], /3 đến 5 năm/);
});
test('theft can go unpunished, but every stat drops either way', () => {
  for (const id of TH) { let free = 0; for (let s = 1; s <= 150; s++) {
    const S = life(30, { seed: s }), b = Object.assign({}, S.st), c = S.cash, r = SY.doAct(S, id); clean(r.t); for (const k of FOUR) assert.ok(S.st[k] < b[k], id + ' ' + k);
    if (S.q.length) { eq(SY.view(S).id, 'x_moi'); eq(S.cash, c); clean(SY.view(S).text); } else { free++; assert.ok(S.cash > c && SY.sinRisk(S) > 0); } } assert.ok(free > 80 && free < 138, id + ' ' + free); }
});
test('petty theft is a fine the first time and a crime the second', () => {
  const S = life(30); SY.sin(S, 'steal', 1 * T); clean(SY.trial(S, ['steal'], 'confess')); assert.ok(!S.fl.con && !S.jail && S.fl.xptc === 30); SY.sin(S, 'steal', 1 * T); clean(SY.trial(S, ['steal'], 'confess')); eq(S.fl.con, 30);
  eq(SY.sinTier('steal', 5 * T, 1), 0); eq(SY.sinTier('steal', 1e9, 1), 3); eq(SY.sinTier('fence', 1 * T, 1), 0); assert.match(SY.sinLaw('steal', 5 * T)[0], /Điều 156.*tù 6 tháng đến 3 năm/);
});
