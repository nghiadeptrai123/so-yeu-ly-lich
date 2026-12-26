/* Sơ Yếu Lý Lịch: wills, dividing an estate by law, carrying on as a child or grandchild, and the family tree. */
(function (SY) {
  'use strict';
  const { clamp, rnd, ri, rn, chance, pick, X, M, log, person, short, law, LAW } = SY;
  const FUN = 60e6, FEE = 2e6;                       // chi phí mai táng và lệ phí, công soạn di chúc: ước tính
  Object.assign(SY, { FUNERAL: FUN, WILLFEE: FEE });
  const isPa = r => r.role === 'father' || r.role === 'mother', of = (S, role) => S.rel.filter(r => r.role === role), sum = (a, f) => a.reduce((s, x) => s + f(x), 0);
  const gkName = r => r.sex === 'M' ? ['Cháu nội', 'Grandchild'] : ['Cháu ngoại', 'Grandchild'];
  SY.gkKin = gkName;

  /* ---------- the estate ---------- */
  /* Bộ luật Dân sự 2015: Điều 651 (hàng thừa kế), 652 (thế vị), 644 (hai phần ba suất), 650 (phần di chúc không nói tới), 615 và 658 (nghĩa vụ, mai táng), 622 (thuộc về Nhà nước).
     Luật Hôn nhân và gia đình 2014, Điều 66: tài sản chung chia đôi. Trò chơi coi mọi tài sản của người đã đăng ký kết hôn là tài sản chung. */
  SY.estate = function (S) {
    if (S.age < 18) return null;
    const sp = S.rel.find(r => r.alive && r.role === 'spouse' && r.reg !== false) || null, half = sp ? 0.5 : 1;
    const land = sum(S.assets.filter(SY.isProp), a => a.v), reg = sum(S.assets.filter(a => !SY.isProp(a)), a => a.v) + S.inv.stock + SY.exVal(S) + sum(SY.allBiz(S), b => b.val || 0);
    const gross = Math.round(land + reg + Math.max(0, S.cash) + S.inv.dep + S.inv.gold), debt = Math.round(sum(S.loans, l => l.bal) + Math.max(0, -S.cash));
    const own = gross * half, fun = Math.min(own, FUN), owe = debt * half, paid = Math.min(own - fun, owe), net = Math.round(own - fun - paid);
    const out = { gross, sp: sp ? { id: sp.id, n: sp.n, v: Math.round(gross - own) } : null, fun: Math.round(fun), owe: Math.round(owe), paid: Math.round(paid), net, rank: 1, rows: [], ch: 0, st: 0, will: !!S.will };
    if (net < 1) return out;
    /* mỗi suất là một người, hoặc các cháu cùng hưởng suất của cha mẹ chúng đã mất */
    let st = [];
    if (sp) st.push([{ r: sp }]);
    for (const r of S.rel) if (r.alive && isPa(r)) st.push([{ r }]);
    for (const r of of(S, 'child')) if (r.alive) st.push([{ r }]); else if ((r.gc || []).length) st.push(r.gc.map((g, i) => ({ r, g, i })));
    const first = st.length > 0;
    if (!first) { st = of(S, 'sib').filter(r => r.alive).map(r => [{ r }]); out.rank = 2; }
    const H = {}, key = x => x.r.id + (x.g ? 'g' + x.i : ''), at = x => H[key(x)] = H[key(x)] || { key: key(x), id: x.r.id, i: x.g ? x.i : null, n: (x.g || x.r).n, k: x.g ? gkName(x.r) : SY.kinX(x.r), r: x.r, v: 0, w: 0, l: 0, f: 0 };
    let left = net;
    if (S.will) {
      for (const id in S.will.p) { const r = S.rel.find(q => q.id === +id), v = net * S.will.p[id] / 100; if (r && r.alive && v > 0) { const h = at({ r }); h.v += v; h.w = 1; left -= v; } }
      out.ch = net * (S.will.ch || 0) / 100; left -= out.ch;
    }
    if (left < 1) left = 0;
    if (left && !st.length) { out.st = left; left = 0; }
    for (const s of st) for (const x of s) { const h = at(x); if (left) { h.v += left / st.length / s.length; h.l = 1; } }
    /* người thừa kế không phụ thuộc di chúc: cha, mẹ, vợ, chồng, con chưa thành niên được ít nhất 2/3 suất theo luật */
    if (S.will && first) {
      const floor = net / st.length * 2 / 3, all = Object.values(H), must = h => h.i === null && (h.r === sp || isPa(h.r) || (h.r.role === 'child' && h.r.age < 18)) ? floor : 0;
      const lack = sum(all, h => Math.max(0, must(h) - h.v)), spare = sum(all, h => Math.max(0, h.v - must(h))) + out.ch;
      if (lack > 1 && spare > 0) {
        for (const h of all) { const m = must(h); if (h.v < m) { h.v = m; h.f = 1; } else h.v -= (h.v - m) * lack / spare; }
        out.ch -= out.ch * lack / spare;
      }
    }
    /* thuế: phần chứng khoán, vốn góp, xe trên 20 triệu chịu 10%; nhà đất chỉ miễn giữa người thân theo luật; tiền và vàng không chịu thuế */
    for (const h of Object.values(H)) {
      h.v = Math.round(h.v); if (!h.v) continue;
      const kin = h.i !== null || h.r === sp || isPa(h.r) || h.r.role === 'child' || h.r.role === 'sib';
      h.tax = law.prizeTax(h.v * (reg + (kin ? 0 : land)) / gross); h.by = h.f ? 'floor' : h.w && h.l ? 'both' : h.w ? 'will' : 'law';
      out.rows.push({ key: h.key, id: h.id, i: h.i, n: h.n, k: h.k, v: h.v, tax: h.tax, by: h.by });
    }
    out.rows.sort((a, b) => b.v - a.v); out.ch = Math.round(out.ch); out.st = Math.round(out.st);
    return out;
  };
  SY.BY = { law: ['theo luật', 'by law'], will: ['theo di chúc', 'by will'], both: ['di chúc và luật', 'will and law'], floor: ['hai phần ba suất luật định', 'two thirds of a legal share'] };

  /* ---------- the will ---------- */
  const ORD = ['spouse', 'partner', 'child', 'father', 'mother', 'sib', 'friend', 'ex'];
  SY.willWho = S => S.rel.filter(r => r.alive && (r.role !== 'ex' || (S.will && S.will.p[r.id]))).sort((a, b) => ORD.indexOf(a.role) - ORD.indexOf(b.role) || b.age - a.age);
  SY.willOff = S => !S.alive || S.age < 18 ? ['Cần đủ 18 tuổi', 'You must be 18'] : S.cash + S.inv.dep < FEE ? X('Cần {v}', 'Needs {v}', { v: M(FEE) }) : null;
  SY.evenWill = S => { const k = of(S, 'child').filter(r => r.alive), p = {}; k.forEach(r => { p[r.id] = 100 / k.length; }); return { p, ch: 0, a: S.age }; };
  SY.setWill = function (S, w) {
    const p = {}; let tot = 0;
    for (const id in w.p || {}) { const v = +w.p[id]; if (!(v > 0)) continue; if (!SY.willWho(S).some(r => r.id === +id)) return null; p[id] = v; tot += v; }
    const ch = Math.max(0, +w.ch || 0); tot += ch;
    if (!(tot <= 100.001)) return null;
    if (!tot) { if (!S.will) return null; S.will = null; const t = ['Bạn hủy di chúc. Di sản sẽ chia theo luật.', 'You revoke your will. The estate will be divided by law.']; log(S, t, 'life'); return { t }; }
    if (SY.willOff(S)) return null;
    SY.G(S).pay(FEE); const d = S.d; S.d = null; const re = !!S.will; S.will = { p, ch, a: S.age };
    const t = re ? ['Bạn sửa di chúc ở phòng công chứng. Bản cũ hết hiệu lực.', 'You rewrite your will at the notary. The old one no longer counts.'] : ['Bạn lập di chúc ở phòng công chứng và ký từng trang.', 'You make a will at the notary and sign every page.'];
    log(S, t, 'life'); return { t, d };
  };

  /* ---------- names and years ---------- */
  const EX = r => r.sex === 'M' ? ['Chồng cũ, người yêu cũ', 'Ex'] : ['Vợ cũ, người yêu cũ', 'Ex'];
  SY.kinX = r => r.role === 'ex' ? EX(r) : SY.kin(r);
  /* gương mặt của một người trong nhà, suy từ mã số nên không đổi */
  SY.relLook = (S, r) => { if (r.look) return r.look; const n = (r.id * 2654435761) >>> 0; return { skin: ['father', 'mother', 'sib', 'child'].includes(r.role) ? S.me.look.skin : (n >>> 3) % 4, hair: (n >>> 5) % 5, face: (n >>> 8) % 3, brow: (n >>> 11) % 3, glass: (n >>> 13) % 4 ? 99 : 14, nose: (n >>> 17) % 2 }; };
  /* dâu, rể, cháu chưa có mã số: gương mặt suy từ tên và năm sinh; own: cùng nước da với nhà mình */
  const nameId = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h % 99991; };
  const lookAs = SY.lookAs = (S, x, own) => SY.relLook(S, { id: nameId(x.n + (S.year - x.age)), role: own ? 'child' : 'friend' });
  /* bản lưu cũ chỉ đếm số cháu: đặt tên cho đủ */
  SY.mate = function (S, r) { const sex = r.sex === 'M' ? 'F' : 'M'; return r.sp = { n: SY.fullname(S, sex), sex, age: Math.max(LAW.marry[sex], r.age + ri(S, -4, 4)) }; };
  SY.grandkid = function (S, r, age) { const sex = chance(S, SY.BOY) ? 'M' : 'F', dad = r.sex === 'M' || !r.sp ? r.n : r.sp.n, g = { n: SY.kidName(S, dad.split(' ')[0], sex), sex, age: age || 0 }; (r.gc = r.gc || []).push(g); return g; };
  /* Sửa bản lưu từng chạy lẫn tệp cũ với tệp mới sau một lần cập nhật: chuyện nối tiếp hiện ra khi chưa có nhân vật, để lại chữ {n} và người không tên không tuổi */
  const HOLE = /\{\w+\}|undefined|\bNaN\b/, torn = t => !!t && HOLE.test(t[0] + t[1]);
  SY.mend = function (S) {
    const g = SY.G(S); let n = 0;
    const keep = (l, f) => { const k = l.filter(f); n += l.length - k.length; return k; };
    const whole = q => { const e = SY.EV[q.id]; return !e || !e.chain || !torn(e.t(S, g, q.p || {})) && !torn(e.d(S, g, q.p || {})); };
    S.rel = keep(S.rel, r => !!r.n && Number.isFinite(r.age));
    S.q = keep(S.q, whole); if (S.fut) S.fut = keep(S.fut, whole);
    for (const y of S.log) y.i = keep(y.i, x => !torn(x.t));
    if (!Number.isFinite(S.cash)) { S.cash = 0; n++; }
    if (n) { for (const id in S.seen) if (SY.EV[id] && SY.EV[id].chain) delete S.seen[id]; if (S.fl.half && !S.rel.some(r => r.id === S.fl.half)) delete S.fl.half; }
    return n;
  };
  SY.kinFix = function (S) {
    SY.mend(S);
    for (const r of of(S, 'child')) { if (r.wed && !r.sp) SY.mate(S, r); while ((r.gc || []).length < (r.gk || 0)) SY.grandkid(S, r, Math.max(0, r.age - 28 - 3 * (r.gc || []).length)); }
  };

  /* ---------- who can be played next ---------- */
  SY.heirs = function (S) {
    if (S.alive) return [];
    const E = SY.estate(S), got = k => { const h = E && E.rows.find(x => x.key === k); return h ? h.v - h.tax : 0; }, L = [];
    const ok = (a, home) => a <= 70 && (a >= 6 || home);
    const kids = of(S, 'child').slice().sort((a, b) => b.age - a.age);
    for (const r of kids) if (r.alive && ok(r.age, S.rel.some(x => x.alive && (x.id === r.co || x.role === 'spouse')))) L.push({ key: String(r.id), r, i: null, n: r.n, sex: r.sex, age: r.age, k: SY.kin(r), v: got(String(r.id)) });
    for (const r of kids) (r.gc || []).forEach((g, i) => { if (ok(g.age, r.alive || !!r.sp)) L.push({ key: r.id + 'g' + i, r, i, n: g.n, sex: g.sex, age: g.age, k: gkName(r), v: got(r.id + 'g' + i) }); });
    return L;
  };

  /* ---------- a grown person's record, rebuilt from what the last life knew about them ---------- */
  /* Bằng cấp, chỗ làm, số năm đóng bảo hiểm và tiền dành dụm của người lớn được dựng lại: ước tính của trò chơi */
  function major(N, fs, only) {
    const D = SY.D, want = clamp(17 + (N.st.iq - 50) * 0.35, 16, 28), mj = x => D.uni[x.u].maj[x.m];
    const L = D.rows.filter(x => { const m = mj(x); return D.uni[x.u].ty !== 'armed' && m.c30 && (!fs.length || fs.includes(m.f)) && (only ? only(m) : (m.y || 4) < 5.5); });
    return L.length ? pick(N, L.sort((a, b) => Math.abs(mj(a).c30 - want) - Math.abs(mj(b).c30 - want)).slice(0, 12)) : null;
  }
  const gpaOf = N => Math.round(clamp(2.75 + (N.st.iq - 62) / 30 * 0.6 + rn(N) * 0.2, 2.05, 3.95) * 100) / 100;
  const occOf = r => { if (r.o !== undefined) return r.o; const i = r.job ? SY.D.occ.findIndex(o => o.vi.toLowerCase() === r.job[0]) : -1; return i < 0 ? null : i; };
  function school(N) {
    const e = N.edu, a = N.age, mark = () => Math.round(clamp(6.35 + (N.st.iq - 50) / 15 * 1.05 + rn(N) * 0.35, 4.3, 9.9) * 10) / 10;
    if (a < 6) return;
    for (let i = 7; i <= Math.min(a, 18); i++) e.hb.push(mark());
    if (a < 11) { e.lv = 'pri'; e.grade = a - 5; return; }
    if (a < 15) { e.lv = 'sec'; e.grade = a - 5; return; }
    if (a === 15) { e.lv = 'sec'; e.grade = 9; SY.enqueue(N, 'm_lop10'); return; }
    const P = SY.D.prov[N.me.bp], H = SY.D.high.filter(x => x.p === N.me.bp); e.ty = 'public';
    if (H.length) { const h = pick(N, H).n; e.hs = [h, h]; } else e.hs = X('một trường THPT công lập ở {p}', 'a public high school in {p}', { p: [P.vi, P.en] });
    if (a < 18) { e.lv = 'high'; e.grade = a - 5; if (a === 17) SY.enqueue(N, 'm_monthi'); return; }
    e.subs = ['anh', 'su']; SY.sitExam(N); e.exam.y = N.year - (a - 18); e.exam.pass = true; e.exam.grad = Math.max(5, e.exam.grad); e.lv = 'done';
  }
  function career(N, r) {
    const D = SY.D, a = N.age; if (a < 18) return;
    if (r.stu && a < 22) {
      const x = major(N, []); if (!x) return;
      const U = D.uni[x.u], m = U.maj[x.m], teach = m.f === 'education' && U.ty === 'public';
      N.edu.uni = { u: x.u, m: x.m, y: a - 18, len: Math.ceil(m.y || 4), gs: Array.from({ length: a - 18 }, () => gpaOf(N)), sch: 0, free: teach, stip: teach ? 3.63e6 * 10 : 0, pt: 0 };
      N.edu.lv = 'uni'; N.gradAge = undefined; delete N.gradAge;
      if (U.prov !== undefined && U.prov !== null && U.prov !== N.me.p) { N.me.p = U.prov; N.fl.moved = 1; }
      return;
    }
    let oi = occOf(r); const high = oi !== null && ['university', 'college', 'medical'].includes(D.occ[oi].ed), from = high || r.stu ? 22 : 19;
    if (oi === null) { const L = D.occ.map((o, i) => i).filter(i => !D.occ[i].gig && (r.stu ? ['university', 'college'].includes(D.occ[i].ed) && D.occ[i].id !== 'pilot' : ['none', 'thpt'].includes(D.occ[i].ed) && D.occ[i].id !== 'flight_attendant')); oi = pick(N, L); }
    const o = D.occ[oi], med = o.ed === 'medical';
    if (high || r.stu) {
      const x = major(N, o.f, med ? (m => /Răng/.test(m.vi) === (o.id === 'dentist') && (o.id === 'dentist' || m.vi === 'Y khoa')) : null);
      if (x) { const U = D.uni[x.u], m = U.maj[x.m], g = gpaOf(N); N.edu.deg.push({ lv: 'dh', u: x.u, m: x.m, f: m.f, gpa: g, xl: SY.rankOf(g), a: 22, pr: SY.prestige(U, m) }); N.gradAge = 22; }
      if (med) { N.fl.prac = 1; N.fl.lic = Math.min(a, 26); }
    } else if (o.ed === 'vocational') N.edu.deg.push({ lv: 'tc', f: o.f[0], n: [o.vi, o.en], sn: ['trường nghề của tỉnh', 'the provincial vocational college'], a: 19, gpa: 2.8, pr: 0.35 });
    if (!high && !r.stu && a < 19) return;                    // vừa xong lớp 12, chưa đi làm
    const end = Math.min(a, LAW.retire[N.me.sex]), yrs = Math.max(0, end - from), ks = SY.LVS; let lv = Math.min(3, SY.lvOf(yrs)); while (lv > 0 && !o.pay[ks[lv]]) lv--;
    const w = o.pay[ks[lv]] || o.pay.junior || o.pay.fresher || [8e6, 12e6], P = SY.prov(N), gross = Math.round((w[0] + (w[1] - w[0]) * rnd(N)) * (P.big ? 1 : 0.85) / 1e5) * 1e5;
    const em = (D.empBy[o.id] || []).filter(i => D.emp[i].k !== 'unit' && D.emp[i].prov === N.me.p && (!med || SY.medEmp(D.emp[i]))), e = em.length ? pick(N, em) : null, k = e === null ? 'private' : D.emp[e].k;
    N.job = { k, o: oi, e, lv, gross, y: yrs, perf: 55, prov: N.me.p, bon: k === 'soe' ? 2.2 : k === 'fdi' ? 1.5 : 1.1 };
    N.hist.push({ k, o: oi, e, a: from, z: null }); N.xp[o.id] = yrs; N.top = { [o.id]: lv };
    N.si = { y: yrs, sum: Math.round(yrs * gross * 0.75), un: Math.min(144, 12 * yrs), unBase: gross };
    N.cash = Math.round(gross * 12 * yrs * 0.1 * (0.5 + rnd(N) * 1.5) / 1e6) * 1e6;
    if (a > LAW.retire[N.me.sex]) SY.retire(N, 'pen');
  }
  /* mức sống của gia đình một đứa trẻ, từ thu nhập của người còn lại */
  function group(S) {
    const sp = S.rel.find(r => r.alive && r.role === 'spouse'), inc = (sp ? sp.gross || 0 : 0) + (S.lastPay ? S.lastPay.y.gross / 12 * (sp ? 0.5 : 1) : 0) + Math.max(0, SY.netWorth(S)) * 0.002, per = inc / (2 + of(S, 'child').filter(r => r.alive && r.age < 18).length);
    return 1 + SY.ECO.q.slice(1).filter((x, i) => per > (SY.ECO.q[i] + x) / 2 * SY.provInc(S.me.p)).length;
  }

  /* ---------- family records ---------- */
  const born = (S, r) => r.alive === false ? r.dy ? r.dy - r.age : null : S.year - r.age, gone = r => r.alive === false ? r.dy || -1 : null;
  const pn = (S, r, o) => Object.assign({ n: r.n, sex: r.sex, b: born(S, r), d: gone(r), look: SY.relLook(S, r) }, o);
  /* chỉ đời ngay trước cần đủ người để vẽ cây; các đời xa hơn giữ một dòng */
  const brief = x => ({ g: x.g, n: x.n, sex: x.sex, b: x.b, d: x.d, e: x.e });
  function record(S, r, i) {
    return { g: S.gen || 1, n: S.me.n, sex: S.me.sex, b: S.year - S.age, d: S.year, e: SY.ending(S).id, look: S.me.look, via: i === null ? 0 : 1, pa: S.rel.filter(isPa).map(x => pn(S, x)), sib: of(S, 'sib').map(x => pn(S, x)),
      sp: S.rel.filter(x => x.role === 'spouse' || (x.role === 'ex' && of(S, 'child').some(c => c.co === x.id))).map(x => pn(S, x, x.role === 'ex' ? { x: 1 } : null)), k: of(S, 'child').map(x => pn(S, x, x === r ? { on: 1 } : null)) };
  }

  /* ---------- the next life ---------- */
  SY.heirLife = function (S, key, opt) {
    const h = SY.heirs(S).find(x => x.key === String(key)); if (!h) return null;
    SY.kinFix(S);
    const D = SY.D, r = h.r, kid = h.i === null, me = kid ? r : r.gc[h.i], E = SY.estate(S), bp = me.bp !== undefined ? me.bp : r.bp !== undefined && kid ? r.bp : S.me.p;
    const N = SY.create({ seed: Math.floor(rnd(S) * 2147483647), sex: h.sex, prov: bp, com: bp === S.me.bp ? S.me.com : undefined, name: h.n, q: group(S), old: (opt || {}).old });
    const a = h.age, g = SY.G(N);
    N.year = S.year; N.age = a; N.gen = (S.gen || 1) + (kid ? 1 : 2); N.line = (S.line || []).map(brief).concat(record(S, r, h.i));
    N.rel = []; N.pid = 0; N.log = [{ a, y: N.year, i: [] }];
    N.me.look = kid ? SY.relLook(S, r) : lookAs(S, me, 1);
    const iq = clamp((kid ? r.iq : 50 + ((r.iq || 50) - 50) * 0.45 + rn(N) * 11) + 0.65 * clamp(a - 6, 0, 14), 12, 96);
    N.st = { hp: clamp(SY.expHp(a) + rn(N) * 7, 25, 98), joy: clamp(kid ? 46 + rn(N) * 6 : 55 + rn(N) * 6, 25, 90), iq, rep: clamp(50 + (S.st.rep - 50) * 0.3) };
    N.fl.noSib = 1; if (a >= 1) N.seen.m_thoinoi = 1;

    /* nhà: cha mẹ, anh chị em, vợ chồng, con */
    const add = (role, x, o) => { const p = person(N, role, Object.assign({ n: x.n, sex: x.sex, age: x.age, c: ri(N, 55, 85) }, o)); if (x.alive === false) { p.alive = false; p.dy = x.dy; } N.rel.push(p); return p; };
    const co = kid ? S.rel.find(x => x.id === r.co) || S.rel.find(x => x.role === 'spouse') || S.rel.find(x => x.role === 'ex' && x.wed) : r.sp, paR = x => x.sex === 'M' ? 'father' : 'mother';
    if (kid) {
      const p = add(paR(S.me), { n: S.me.n, sex: S.me.sex, age: S.age, alive: false, dy: S.year }, { look: S.me.look, bl: 1, job: null });
      if (co) { const q = add(paR(co) === p.role ? (p.role === 'father' ? 'mother' : 'father') : paR(co), co, { look: SY.relLook(S, co), job: co.job, sex: co.sex });
        if (co.alive && E) { const row = E.rows.find(x => x.id === co.id && x.i === null); q.est = (E.sp && E.sp.id === co.id ? E.sp.v - Math.min(E.sp.v, E.owe) : 0) + (row ? row.v - row.tax : 0); } }
      for (const x of of(S, 'child')) if (x !== r) add('sib', x, { look: SY.relLook(S, x), job: x.job });
    } else {
      add(paR(r), r, { look: SY.relLook(S, r), bl: 1, job: r.job });
      if (r.sp) add(paR(r.sp), r.sp, { look: lookAs(S, r.sp), job: ['lao động', 'worker'] });
      r.gc.forEach((x, i) => { if (i !== h.i) add('sib', x, { look: lookAs(S, x, 1) }); });
    }
    N.fam.size = 1 + N.rel.filter(x => x.alive && (isPa(x) || x.age < 18)).length; N.fam.inc = SY.famIncome(N);

    school(N); career(N, me);
    const sp = me.sp && a >= LAW.marry[N.me.sex] ? add('spouse', me.sp, { look: lookAs(S, me.sp), wed: Math.max(20, Math.min(a, 26)), reg: me.sp.sex !== N.me.sex }) : null;
    if (sp) { const j = SY.rollJob(N, Math.max(22, sp.age), 1); sp.job = j.t; sp.gross = j.g; if (sp.age >= LAW.retire[sp.sex]) { sp.ret = 1; sp.gross = Math.round(j.g * 0.55); sp.job = ['hưu trí', 'retired']; } sp.net = sp.ret ? sp.gross * 12 : SY.netYear(N, sp.gross); N.fl.weds = 1; }
    for (const x of me.gc || []) { const c = add('child', x, { look: lookAs(S, x, 1), iq: clamp(50 + (iq - 50) * 0.45 + rn(N) * 13), bp: N.me.p, co: sp ? sp.id : undefined }); if (x.age >= 18) { const u = chance(N, 0.45); if (x.age < 22 && u) { c.stu = 1; c.job = ['sinh viên', 'student']; } else { c.indep = 1; c.job = ['lao động', 'worker']; if (u) { const j = SY.rollJob(N, x.age, 2, 1); c.job = j.t; c.o = j.o; } } } }
    if (a >= 18 && !N.edu.uni && (sp || N.me.p !== bp || !g.parent() || a >= 30)) N.fl.moved = 1;

    /* thị trường đi tiếp từ chỗ cũ */
    if (S.ex) N.ex = Object.assign(JSON.parse(JSON.stringify(S.ex)), { h: {}, dv: 0 });
    const row = E && E.rows.find(x => x.key === h.key), take = [], nm = []; let owe = 0, left = row ? row.v - row.tax : 0; const got = left;
    if (left) {
      N.tot.tax += row.tax;
      /* người lớn nhận cơ sở kinh doanh trước, rồi mới tới nhà đất. Phần của mình đủ từ 60% giá trị cơ sở lớn nhất thì vay thêm để trả phần cho những người thừa kế khác (thiết kế của trò chơi) */
      if (a >= 18) for (const b of SY.allBiz(S).filter(b => !b.off || b.ls || b.by !== undefined || b.sp !== undefined).sort((x, y) => y.val - x.val)) if (b.val > 0 && (b.val <= left || !N.biz && !b.ls && b.val * 0.6 <= left)) {
        left -= b.val; if (left < 0) { owe = Math.round(-left); SY.borrow(N, 'biz', owe, 12); left = 0; } const z = JSON.parse(JSON.stringify(b)); N.hist.push({ k: z.k, b: z.i, a, z: null }); z.h = N.hist.length - 1; z.y = Math.max(1, z.y); if (z.ls) z.off = z.off || 0; else { z.off = 0; delete z.by; delete z.sp; } if (z.off) N.hist[z.h].z = a;
        if (N.biz || z.off && N.biz) (N.more = N.more || []).push(z); else N.biz = z; z.hr = 1; take.push(SY.low(SY.bizName(z)));
      }
      for (const b of S.assets.filter(SY.isProp).sort((x, y) => y.v - x.v)) if (b.v <= left) { left -= b.v; const c = JSON.parse(JSON.stringify(b)); delete c.u; delete c.let; delete c.ry; N.assets.push(c); take.push(b.n); }
      if (a >= 18) N.cash += Math.round(left); else N.inv.dep += Math.round(left);
    }

    /* mở sổ */
    const who = S.me.sex === 'M' ? ['Bố bạn', 'Your father'] : ['Mẹ bạn', 'Your mother'], old = kid ? who : S.me.sex === 'M' ? ['Ông bạn', 'Your grandfather'] : ['Bà bạn', 'Your grandmother'];
    log(N, X('Bạn là {n}, đời thứ {g} trong nhà. {w}, {p}, vừa qua đời ở tuổi {a} vì {c}.', 'You are {n}, generation {g} of the family. {w}, {p}, has just died at {a} of {c}.', { n: h.n, g: N.gen, w: old, p: S.me.n, a: S.age, c: S.cause || ['tuổi già', 'old age'] }), 'loss');
    if (got) { const list = [0, 1].map(k => take.map(x => x[k]).join(', ')); log(N, X(row.by === 'floor' ? 'Di chúc cho bạn ít hơn, nhưng luật bảo đảm cho bạn {v}{t}.' : 'Bạn được chia {v} di sản{t}.', row.by === 'floor' ? 'The will left you less, but the law guarantees you {v}{t}.' : 'Your share of the estate is {v}{t}.', { v: M(got), t: take.length ? X(', gồm {l}', ', including {l}', { l: list }) : a < 18 ? [', người giám hộ gửi tiết kiệm giúp', ', kept in savings by your guardian'] : ['', ''] }), 'money'); }
    else if (kid) log(N, S.will && E && E.net > 0 ? ['Di chúc không có tên bạn. Bạn đọc lại hai lần cho chắc.', 'Your name is not in the will. You read it twice to be sure.'] : ['Không có tài sản nào để chia. Bạn giữ lại cuốn sổ ghi chép và cái đồng hồ.', 'There is nothing to divide. You keep the notebook and the watch.'], 'money');
    const k = g.kids.length, now = SY.nowLine(N), lw = sp ? k ? X(' Bạn đã lập gia đình với {n}, có {k} con.', ' You are married to {n} with {k} {w}.', { n: sp.n, k, w: k > 1 ? ['con', 'children'] : ['con', 'child'] }) : X(' Bạn đã lập gia đình với {n}.', ' You are married to {n}.', { n: sp.n }) : ['', ''];
    log(N, X('Năm nay bạn {a} tuổi. {j}.{l}', 'You are {a} this year. {j}.{l}', { a, j: now, l: lw }), 'life');
    g.ach('noitiep');
    /* chuyện nhà của đời mới: những gì vừa nhận sẽ còn quay lại */
    const mates = E ? E.rows.filter(x => x.i === null && x.key !== h.key && S.rel.find(q => q.id === x.id).role === 'child').map(x => x.v) : [], mine = row ? row.v : 0;
    N.got = { v: got, h: N.assets.length ? 1 : 0, less: S.will && kid && mates.length && mine < 0.6 * Math.max(...mates) ? 1 : 0, more: S.will && kid && mates.length && mine > 1.6 * Math.min(...mates) ? 1 : 0 };
    SY.mourn(N, N.rel.find(x => x.bl && !x.alive) || null, got);
    return N;
  };

  /* cơ sở nhận từ đời trước, còn đang chạy */
  SY.heirBiz = S => SY.allBiz(S).find(b => b.hr && !b.off) || null;

  /* ---------- the tree ---------- */
  const node = (x, rel, o) => Object.assign({ n: x.n, sex: x.sex, b: x.b, d: x.d, look: x.look, rel, sp: [], k: [] }, o);
  SY.tree = function (S) {
    const P = r => pn(S, r), link = r => ({ id: r.alive && r.role !== 'ex' ? r.id : undefined, rid: r.id, role: r.role });
    const line = S.line || [], L = line[line.length - 1], pa = S.rel.filter(isPa), blood = pa.find(r => r.bl) || pa.find(r => r.role === 'father') || pa[0];
    const me = node({ n: S.me.n, sex: S.me.sex, b: S.year - S.age, d: S.alive ? null : S.year }, ['Bạn', 'You'], { me: 1, look: S.me.look });
    for (const r of S.rel) if (r.role === 'spouse' || (r.role === 'ex' && of(S, 'child').some(c => c.co === r.id))) me.sp.push(node(P(r), SY.kinX(r), link(r)));
    const inl = x => x.sex === 'M' ? ['Con rể', 'Son-in-law'] : ['Con dâu', 'Daughter-in-law'], yr = x => S.year - x.age, byB = (a, b) => (a.b || 0) - (b.b || 0);
    me.k = of(S, 'child').map(r => node(P(r), SY.kin(r), Object.assign(link(r), { sp: r.sp ? [node({ n: r.sp.n, sex: r.sp.sex, b: yr(r.sp), d: null, look: lookAs(S, r.sp) }, inl(r.sp))] : [], k: (r.gc || []).map(x => node({ n: x.n, sex: x.sex, b: yr(x), d: null, look: lookAs(S, x, 1) }, gkName(r))) }))).sort(byB);
    let root = me;
    if (blood) {
      const el = r => { const o = (born(S, r) || 9999) < me.b; return r.sex === 'M' ? o ? ['Anh trai', 'Older brother'] : ['Em trai', 'Younger brother'] : o ? ['Chị gái', 'Older sister'] : ['Em gái', 'Younger sister']; };
      const B = root = node(P(blood), SY.kin(blood), Object.assign(link(blood), { sp: pa.filter(r => r !== blood).map(r => node(P(r), SY.kin(r), link(r))), k: of(S, 'sib').map(r => node(P(r), el(r), link(r))).concat(me).sort(byB) }));
      const dad = blood.sex === 'M', gp = x => x.sex === 'M' ? [dad ? 'Ông nội' : 'Ông ngoại', 'Grandfather'] : [dad ? 'Bà nội' : 'Bà ngoại', 'Grandmother'];
      const un = x => { const o = (x.b || 9999) < (B.b || 0); return x.sex === 'M' ? [dad ? o ? 'Bác' : 'Chú' : 'Cậu', 'Uncle'] : [dad ? o ? 'Bác' : 'Cô' : 'Dì', 'Aunt']; };
      if (L && !L.via && L.pa.length) root = node(L.pa[0], gp(L.pa[0]), { sp: L.pa.slice(1).map(x => node(x, gp(x))), k: L.sib.map(x => node(x, un(x))).concat(B).sort(byB) });
      if (L && L.via) root = node(L, gp(L), { sp: L.sp.map(x => node(x, x.x ? EX(x) : gp(x))), k: L.k.map(x => x.on ? B : node(x, un(x))).sort(byB) });
    }
    const seen = new Set(); (function walk(x) { seen.add(x.n + x.b); x.sp.forEach(walk); x.k.forEach(walk); })(root);
    return { root, gen: S.gen || 1, old: line.filter(x => !seen.has(x.n + x.b)), line };
  };
})(globalThis.SY = globalThis.SY || {});
