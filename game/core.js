/* Sơ Yếu Lý Lịch: core helpers. Random numbers, text pairs, people, character creation. */
(function (SY) {
  'use strict';
  const L = SY.law;
  SY.D = null;
  SY.BOY = 0.523;           // 109 to 110 boys per 100 girls at birth
  SY.EV = {};               // event library, filled by events/*.js
  SY.init = d => { SY.D = d; if (SY.index) SY.index(); };

  /* ---------- numbers ---------- */
  const clamp = (x, a = 0, b = 100) => Math.max(a, Math.min(b, x));
  function rnd(S) {
    S.r = (S.r + 0x6D2B79F5) | 0;
    let t = Math.imul(S.r ^ (S.r >>> 15), 1 | S.r);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  const ri = (S, a, b) => a + Math.floor(rnd(S) * (b - a + 1));
  const rn = S => Math.sqrt(-2 * Math.log(1 - rnd(S))) * Math.cos(2 * Math.PI * rnd(S));
  const chance = (S, p) => rnd(S) < p;
  const pick = (S, a) => a[Math.floor(rnd(S) * a.length)];
  function wpick(S, a, w) {
    let t = 0;
    const ws = a.map(x => { const v = Math.max(0, w(x) || 0); t += v; return v; });
    if (t <= 0) return null;
    let r = rnd(S) * t;
    for (let i = 0; i < a.length; i++) { r -= ws[i]; if (r < 0) return a[i]; }
    return a[a.length - 1];
  }

  /* ---------- text: every string is a pair [Vietnamese, English] ---------- */
  function X(vi, en, p) {
    const f = (s, k) => String(s).replace(/\{(\w+)\}/g, (m, n) => {
      if (!p || p[n] === undefined || p[n] === null) return m;
      const v = p[n];
      return Array.isArray(v) ? v[k] : String(v);
    });
    return [f(vi, 0), f(en, 1)];
  }
  const trim = s => s.replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, '');
  const group = (n, sep) => String(Math.round(Math.abs(n))).replace(/\B(?=(\d{3})+(?!\d))/g, sep);
  function M(v) {
    const s = v < 0 ? '-' : '', a = Math.abs(v);
    if (a >= 999.5e6) { const x = trim((a / 1e9).toFixed(a >= 1e11 ? 0 : a >= 1e10 ? 1 : 2)); return [s + x.replace('.', ',') + ' tỷ', s + x + 'bn ₫']; }
    if (a >= 1e6) { const x = trim((a / 1e6).toFixed(a >= 1e8 ? 0 : 1)); return [s + x.replace('.', ',') + ' triệu', s + x + 'm ₫']; }
    return [s + group(a, '.') + ' đ', s + group(a, ',') + ' ₫'];
  }
  const full = v => (v < 0 ? '-' : '') + group(v, '.') + ' ₫';
  const num = (v, d = 1) => { const x = trim(Number(v).toFixed(d)); return [x.replace('.', ','), x]; };

  /* số nguyên có dấu ngăn hàng nghìn */
  SY.grp = n => { const s = String(Math.round(n)); return [s.replace(/\B(?=(\d{3})+$)/g, '.'), s.replace(/\B(?=(\d{3})+$)/g, ',')]; };

  /* ---------- people ---------- */
  const FALLBACK = {
    sur: [['Nguyễn', 38], ['Trần', 11], ['Lê', 9.5], ['Phạm', 7], ['Hoàng', 5], ['Phan', 4.5], ['Vũ', 3.9], ['Đặng', 2.1], ['Bùi', 2], ['Đỗ', 1.4], ['Hồ', 1.3], ['Ngô', 1.3], ['Dương', 1], ['Lý', 0.5]],
    M: ['Minh Quân', 'Gia Bảo', 'Đức Anh', 'Tuấn Kiệt', 'Hoàng Long', 'Quang Huy', 'Bảo Khang', 'Nhật Nam', 'Thành Đạt', 'Hải Đăng', 'Anh Tuấn', 'Trung Kiên', 'Việt Hoàng', 'Đăng Khoa', 'Minh Trí'],
    F: ['Bảo Ngọc', 'Khánh Linh', 'Minh Châu', 'Thu Hà', 'Phương Anh', 'Thảo Vy', 'Ngọc Hân', 'Hà My', 'Quỳnh Chi', 'Thanh Trúc', 'Mai Anh', 'Tường Vy', 'Diệu Linh', 'Yến Nhi', 'Gia Hân']
  };
  const OLD = {
    M: ['Văn Hùng', 'Văn Dũng', 'Quốc Tuấn', 'Văn Thắng', 'Đức Mạnh', 'Văn Sơn', 'Hữu Phước', 'Văn Bình', 'Thanh Tùng', 'Văn Hải', 'Công Minh', 'Ngọc Sơn'],
    F: ['Thị Hương', 'Thị Lan', 'Thị Hoa', 'Thị Thủy', 'Thị Hồng', 'Thị Nga', 'Thị Mai', 'Thị Dung', 'Thanh Hà', 'Thị Hạnh', 'Kim Oanh', 'Thị Tuyết']
  };
  const nm = k => (SY.D && SY.D.names && SY.D.names[k] && SY.D.names[k].length ? SY.D.names[k] : FALLBACK[k]);
  const surname = S => wpick(S, nm('sur'), x => x[1])[0];
  const given = (S, sex, old) => pick(S, old ? OLD[sex] : nm(sex));
  const fullname = (S, sex, sur, old) => (sur || surname(S)) + ' ' + given(S, sex, old);
  const short = n => n.split(' ').pop();

  const PJOB = [
    [['làm ruộng', 'rice farmer'], ['phụ hồ', 'construction labourer'], ['bán hàng rong', 'street vendor'], ['làm thuê theo mùa', 'seasonal worker']],
    [['công nhân may', 'garment worker'], ['chạy xe ôm công nghệ', 'ride-hailing driver'], ['bảo vệ', 'security guard'], ['bán rau ngoài chợ', 'market vegetable seller'], ['nuôi tôm', 'shrimp farmer']],
    [['công nhân nhà máy điện tử', 'electronics factory worker'], ['thợ điện', 'electrician'], ['bán tạp hóa', 'corner-shop owner'], ['tài xế xe tải', 'truck driver'], ['nhân viên y tế xã', 'commune health worker']],
    [['giáo viên', 'teacher'], ['kế toán', 'accountant'], ['công chức', 'civil servant'], ['chủ quán ăn', 'restaurant owner'], ['kỹ sư', 'engineer'], ['điều dưỡng', 'nurse']],
    [['bác sĩ', 'doctor'], ['chủ doanh nghiệp', 'business owner'], ['trưởng phòng ngân hàng', 'bank manager'], ['quản lý công ty nước ngoài', 'manager at a foreign firm'], ['giảng viên đại học', 'university lecturer']],
    [['giám đốc chi nhánh', 'branch director'], ['chủ phòng khám', 'clinic owner'], ['chủ xưởng gỗ', 'furniture workshop owner'], ['luật sư điều hành', 'managing lawyer'], ['phi công', 'airline pilot']],
    [['chủ công ty xây dựng', 'construction company owner'], ['chủ chuỗi nhà hàng', 'restaurant chain owner'], ['giám đốc công ty xuất khẩu', 'export company director'], ['nhà đầu tư nhà đất', 'property investor']],
    [['chủ tập đoàn gia đình', 'head of a family group of companies'], ['chủ hệ thống nhà máy', 'owner of several factories'], ['cổ đông lớn của một công ty niêm yết', 'major shareholder in a listed company']]
  ];
  /* mức sống của gia đình: 1 đến 5 là năm nhóm thu nhập của Cục Thống kê, 6 đến 8 tách từ phần cao nhất (ước tính). t: tên, d: thuộc nhóm nào, est: ước tính */
  SY.CLASS = [
    { t: ['Khó khăn', 'Struggling'], d: ['20% có thu nhập thấp nhất', 'the lowest-earning 20%'] },
    { t: ['Chật vật', 'Getting by'], d: ['20% thứ hai, tính từ dưới lên', 'the second 20% from the bottom'] },
    { t: ['Trung bình', 'Average'], d: ['20% chính giữa', 'the middle 20%'] },
    { t: ['Ổn định', 'Comfortable'], d: ['20% thứ hai, tính từ trên xuống', 'the second 20% from the top'] },
    { t: ['Trung lưu', 'Middle class'], d: ['20% có thu nhập cao nhất', 'the highest-earning 20%'] },
    { t: ['Khá giả', 'Well off'], d: ['khoảng 5% cao nhất, chưa tới 1%', 'about the top 5%, below the top 1%'], est: 1 },
    { t: ['Giàu', 'Rich'], d: ['khoảng 1% cao nhất', 'about the top 1%'], est: 1 },
    { t: ['Rất giàu', 'Very rich'], d: ['khoảng 0,1% cao nhất', 'about the top 0.1%'], est: 1 }
  ];

  let uid = 1;
  function person(S, role, o) {
    S.pid = (S.pid || 0) + 1;
    return Object.assign({ id: S.pid, role, n: '', sex: 'M', age: 0, alive: true, c: 60 }, o);
  }

  /* ---------- character ---------- */
  function create(opt) {
    opt = opt || {};
    const D = SY.D;
    const S = { v: 1, r: (opt.seed !== undefined ? opt.seed : Math.floor(Math.random() * 2147483647)) | 0, seed: 0,
      year: 2026, age: 0, alive: true, cause: null, custom: !!opt.custom,
      me: {}, fam: {}, st: {}, cash: 0, inv: { dep: 0, stock: 0, gold: 0 }, loans: [], assets: [], life: 2, eff: 1,
      edu: { lv: 'none', grade: 0, ty: '', subs: null, exam: null, uni: null, deg: [], hb: [] },
      job: null, biz: null, mil: null, abroad: null, ret: null, party: null, pol: 0,
      xp: {}, hist: [], posts: [],
      si: { y: 0, sum: 0, un: 0, unBase: 0 },
      rel: [], fl: {}, seen: {}, last: {}, yr: {}, log: [], q: [], board: null,
      tot: { gross: 0, tax: 0, ins: 0, pens: 0, edu: 0 }, ach: [], old: opt.old || {} };
    S.seed = S.r;
    const sex = opt.sex || (chance(S, SY.BOY) ? 'M' : 'F');
    const prov = opt.prov !== undefined && opt.prov !== null ? opt.prov : D.prov.indexOf(wpick(S, D.prov, p => p.pop));
    let q = opt.q || ri(S, 1, 5);
    if (!opt.q && q === 5) { const x = SY.rnd(S); q = x < 0.005 ? 8 : x < 0.05 ? 7 : x < 0.25 ? 6 : 5; }   // 0,1%, 0,9% và 4% dân số
    const sur = opt.sur || surname(S);
    const name = opt.name || sur + ' ' + given(S, sex);
    const P = D.prov[prov];
    /* khu vực ưu tiên tuyển sinh */
    const kv = P.city ? wpick(S, [['KV3', 55], ['KV2', 35], ['KV2-NT', 6], ['KV1', 4]], x => x[1])[0]
      : wpick(S, [['KV2', 25], ['KV2-NT', 45], ['KV1', 30]], x => x[1])[0];
    const com = opt.com || (P.com && P.com.length ? pick(S, P.com) : '');
    S.me = { n: name, sex, bp: prov, p: prov, com, kv,
      look: { skin: ri(S, 0, 3), hair: ri(S, 0, 4), face: ri(S, 0, 2), brow: ri(S, 0, 2), glass: chance(S, 0.33) ? ri(S, 9, 22) : 99, nose: ri(S, 0, 1) } };
    S.fam = { q, inc: 0, size: 4 };
    S.st = { hp: clamp(78 + rn(S) * 9, 35, 98), joy: clamp(72 + rn(S) * 9, 30, 98), iq: clamp(50 + rn(S) * 15 + (Math.min(q, 6) - 3) * 2, 12, 95), rep: 50 };
    S.tal = { toan: rn(S) * 0.35, van: rn(S) * 0.35, anh: rn(S) * 0.4 + (Math.min(q, 6) - 3) * 0.12, tn: rn(S) * 0.35, xh: rn(S) * 0.35 };
    const mAge = Math.round(L.cl(27.5 + rn(S) * 4.2, 19, 42)), fAge = Math.round(L.cl(mAge + 3 + rn(S) * 2.5, 21, 55));
    const pj = PJOB[q - 1];
    S.rel.push(person(S, 'father', { n: (sex && name.split(' ')[0]) + ' ' + given(S, 'M', true), sex: 'M', age: fAge, c: ri(S, 60, 88), job: pick(S, pj) }));
    S.rel.push(person(S, 'mother', { n: fullname(S, 'F', null, true), sex: 'F', age: mAge, c: ri(S, 68, 95), job: pick(S, pj) }));
    const older = wpick(S, [[0, 50], [1, 38], [2, 12]], x => x[1])[0];
    for (let i = 0; i < older; i++) {
      const sx = chance(S, SY.BOY) ? 'M' : 'F', a = ri(S, 2 + i * 3, 4 + i * 3);
      if (mAge - a >= 18) S.rel.push(person(S, 'sib', { n: name.split(' ')[0] + ' ' + given(S, sx), sex: sx, age: a, c: ri(S, 45, 80) }));
    }
    S.fam.size = 3 + S.rel.filter(r => r.role === 'sib').length;
    S.fam.inc = SY.famIncome(S);
    const mom = S.rel[1], dad = S.rel[0];
    S.log.push({ a: 0, y: S.year, i: [] });
    log(S, X('Bạn chào đời ở {c}{p}, là {s} của ông {f} ({fj}) và bà {m} ({mj}).', 'You are born in {c}{p}, {s} of {f} ({fj}) and {m} ({mj}).', {
      c: com ? com + ', ' : '', p: [P.vi, P.en], s: sex === 'M' ? ['con trai', 'a son'] : ['con gái', 'a daughter'], f: dad.n, fj: dad.job, m: mom.n, mj: mom.job }), 'life');
    log(S, X('Nhà có {n} người, tổng thu nhập khoảng {i} một tháng. Mức sống: {q}, thuộc {d} trong tỉnh, thành phố.', 'A household of {n}, earning about {i} a month in total. Living standard: {q}, {d} in the province or city.', {
      n: S.fam.size, i: M(S.fam.inc), q: SY.CLASS[q - 1].t.map(x => x.toLowerCase()), d: SY.CLASS[q - 1].d }), 'money');
    if (P.cv) log(S, [P.cv, P.ce], 'place');
    return S;
  }

  /* ---------- log ---------- */
  function log(S, t, k, s) {
    const cur = S.log[S.log.length - 1];
    const it = { t, k: k || 'life' };
    if (s) it.s = s;
    cur.i.push(it);
  }

  Object.assign(SY, { clamp, rnd, ri, rn, chance, pick, wpick, X, M, full, num, group, surname, given, fullname, short, person, create, log, PJOB });
})(globalThis.SY = globalThis.SY || {});
