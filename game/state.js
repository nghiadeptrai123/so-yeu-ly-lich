/* Sơ Yếu Lý Lịch: working for the State. Civil servants, public employees, officers, elections. */
(function (SY) {
  'use strict';
  const { clamp, rnd, ri, rn, chance, pick, wpick, X, M, log, num, law, LAW } = SY;

  /* Bảng lương theo Nghị định 204/2004/NĐ-CP, còn áp dụng tới hết 2026 */
  const A1 = [2.34, 2.67, 3.00, 3.33, 3.66, 3.99, 4.32, 4.65, 4.98];
  const A21 = [4.40, 4.74, 5.08, 5.42, 5.76, 6.10, 6.44, 6.78];
  const A22 = [4.00, 4.34, 4.68, 5.02, 5.36, 5.70, 6.04, 6.38];
  const A31 = [6.20, 6.56, 6.92, 7.28, 7.64, 8.00];
  const A0 = [2.10, 2.41, 2.72, 3.03, 3.34, 3.65, 3.96, 4.27, 4.58, 4.89];
  const NG = {
    cs: { t: ['Cán sự', 'Cán sự (junior officer)'], c: A0, y: 3 },
    cv: { t: ['Chuyên viên', 'Chuyên viên (specialist)'], c: A1, y: 3 },
    cvc: { t: ['Chuyên viên chính', 'Chuyên viên chính (principal specialist)'], c: A21, y: 3 },
    cvcc: { t: ['Chuyên viên cao cấp', 'Chuyên viên cao cấp (senior specialist)'], c: A31, y: 3 }
  };
  const POL = [['chưa học', 'none'], ['sơ cấp', 'elementary'], ['trung cấp', 'intermediate'], ['cao cấp', 'advanced']];

  /* Chức vụ lãnh đạo. pc = phụ cấp chức vụ [Hà Nội và TP.HCM, nơi khác]; hs = hệ số lương riêng.
     ng = ngạch xếp theo chức vụ; pol = trình độ lý luận chính trị; from = chức vụ liền dưới; yrs = hoặc số năm công tác trong lĩnh vực */
  const POST = {
    pho_tp_xa: { lv: 'x', o: 1, t: ['Phó Trưởng phòng cấp xã', 'Deputy head, commune division'], pc: [0.20, 0.15], pol: 2, from: [], yrs: 3, by: ['Chủ tịch UBND cấp xã bổ nhiệm', 'Appointed by the commune chair'] },
    tp_xa: { lv: 'x', o: 2, t: ['Trưởng phòng cấp xã', 'Head, commune division'], pc: [0.35, 0.25], pol: 2, from: ['pho_tp_xa'], yrs: 4, by: ['Chủ tịch UBND cấp xã bổ nhiệm', 'Appointed by the commune chair'] },
    pct_xa: { lv: 'x', o: 3, t: ['Phó Chủ tịch UBND cấp xã', "Vice chair, commune People's Committee"], pc: [0.60, 0.50], pol: 2, from: ['tp_xa', 'tp_so'], by: ['HĐND cấp xã bầu, Chủ tịch UBND cấp tỉnh phê chuẩn', "Elected by the commune People's Council, approved by the provincial chair"], elect: 1, pa: 1 },
    ct_xa: { lv: 'x', o: 4, t: ['Chủ tịch UBND cấp xã', "Chair, commune People's Committee"], pc: [0.70, 0.60], pol: 3, ng: 'cvc', from: ['pct_xa', 'tp_so', 'pgd_so'], by: ['HĐND cấp xã bầu, Chủ tịch UBND cấp tỉnh phê chuẩn', "Elected by the commune People's Council, approved by the provincial chair"], elect: 1, pa: 1 },
    pho_tp_so: { lv: 'p', o: 1, t: ['Phó Trưởng phòng thuộc Sở', 'Deputy division head, provincial department'], pc: [0.40, 0.30], pol: 2, from: ['pho_tp_xa'], yrs: 3, by: ['Giám đốc Sở bổ nhiệm', 'Appointed by the department director'] },
    tp_so: { lv: 'p', o: 2, t: ['Trưởng phòng thuộc Sở', 'Division head, provincial department'], pc: [0.60, 0.50], pol: 2, from: ['pho_tp_so', 'tp_xa'], yrs: 5, by: ['Giám đốc Sở bổ nhiệm', 'Appointed by the department director'] },
    pgd_so: { lv: 'p', o: 3, t: ['Phó Giám đốc Sở', 'Deputy director, provincial department'], pc: [0.80, 0.70], pol: 3, ng: 'cvc', from: ['tp_so', 'ct_xa'], yrs: 7, by: ['Chủ tịch UBND cấp tỉnh bổ nhiệm', 'Appointed by the provincial chair'], pa: 1 },
    gd_so: { lv: 'p', o: 4, t: ['Giám đốc Sở', 'Director, provincial department'], pc: [1.00, 0.90], pol: 3, ng: 'cvcc', from: ['pgd_so', 'ct_xa'], by: ['Chủ tịch UBND cấp tỉnh bổ nhiệm', 'Appointed by the provincial chair'], pa: 1 },
    pct_tinh: { lv: 'p', o: 5, t: ['Phó Chủ tịch UBND cấp tỉnh', "Vice chair, provincial People's Committee"], pc: [1.20, 1.05], pol: 3, ng: 'cvcc', from: ['gd_so', 'thu_truong', 'vt'], by: ['HĐND cấp tỉnh bầu, Thủ tướng phê chuẩn', "Elected by the provincial People's Council, approved by the Prime Minister"], elect: 1, pa: 1 },
    ct_tinh: { lv: 'p', o: 6, t: ['Chủ tịch UBND cấp tỉnh', "Chair, provincial People's Committee"], pc: [0, 1.25], hsBig: [9.7, 10.3], pol: 3, ng: 'cvcc', from: ['pct_tinh', 'thu_truong'], by: ['HĐND cấp tỉnh bầu, Thủ tướng phê chuẩn', "Elected by the provincial People's Council, approved by the Prime Minister"], elect: 1, pa: 1 },
    pho_tp_bo: { lv: 'c', o: 1, t: ['Phó Trưởng phòng thuộc Bộ', 'Deputy division head, ministry'], pc: [0.40, 0.40], pol: 2, from: ['pho_tp_so', 'pho_tp_xa'], yrs: 3, by: ['Bộ trưởng hoặc người được phân cấp bổ nhiệm', 'Appointed by the minister or a delegate'] },
    tp_bo: { lv: 'c', o: 2, t: ['Trưởng phòng thuộc Bộ', 'Division head, ministry'], pc: [0.60, 0.60], pol: 2, from: ['pho_tp_bo', 'pho_tp_so'], yrs: 5, by: ['Bộ trưởng hoặc người được phân cấp bổ nhiệm', 'Appointed by the minister or a delegate'] },
    pvt: { lv: 'c', o: 3, t: ['Phó Vụ trưởng', 'Deputy director, ministry department'], pc: [0.80, 0.80], pol: 3, ng: 'cvc', from: ['tp_bo', 'tp_so'], yrs: 7, by: ['Bộ trưởng bổ nhiệm', 'Appointed by the minister'], pa: 1 },
    vt: { lv: 'c', o: 4, t: ['Vụ trưởng', 'Director, ministry department'], pc: [1.00, 1.00], pol: 3, ng: 'cvcc', from: ['pvt', 'pgd_so'], by: ['Bộ trưởng bổ nhiệm', 'Appointed by the minister'], pa: 1 },
    thu_truong: { lv: 'c', o: 5, t: ['Thứ trưởng', 'Deputy minister'], pc: [1.30, 1.30], pol: 3, ng: 'cvcc', from: ['vt', 'gd_so', 'pct_tinh'], by: ['Thủ tướng bổ nhiệm', 'Appointed by the Prime Minister'], pa: 1 },
    bo_truong: { lv: 'c', o: 6, t: ['Bộ trưởng', 'Minister'], hs: [9.7, 10.3], pol: 3, from: ['thu_truong', 'ct_tinh'], by: ['Thủ tướng đề nghị, Quốc hội phê chuẩn', 'Proposed by the Prime Minister, approved by the National Assembly'], pa: 1 },
    pho_tt: { lv: 'c', o: 7, t: ['Phó Thủ tướng Chính phủ', 'Deputy Prime Minister'], hs: [10.4, 11.0], pol: 3, from: ['bo_truong'], by: ['Thủ tướng đề nghị, Quốc hội phê chuẩn', 'Proposed by the Prime Minister, approved by the National Assembly'], pa: 1, dep: 1 },
    thu_tuong: { lv: 'c', o: 8, t: ['Thủ tướng Chính phủ', 'Prime Minister'], hs: [12.5], pol: 3, from: ['pho_tt'], by: ['Chủ tịch nước đề nghị, Quốc hội bầu trong số đại biểu Quốc hội', 'Proposed by the State President, elected by the National Assembly from among its deputies'], pa: 1, dep: 1 }
  };
  const LV = { x: ['Cấp xã', 'Commune'], p: ['Cấp tỉnh', 'Province'], c: ['Trung ương', 'Central'] };
  /* sĩ quan */
  const SQ = [
    ['Thiếu úy', 'Second lieutenant', 4.20, 2], ['Trung úy', 'First lieutenant', 4.60, 3], ['Thượng úy', 'Senior lieutenant', 5.00, 3], ['Đại úy', 'Captain', 5.40, 4],
    ['Thiếu tá', 'Major', 6.00, 4], ['Trung tá', 'Lieutenant colonel', 6.60, 4], ['Thượng tá', 'Senior lieutenant colonel', 7.30, 4], ['Đại tá', 'Colonel', 8.00, 4],
    ['Thiếu tướng', 'Major general', 8.60, 4], ['Trung tướng', 'Lieutenant general', 9.20, 4], ['Thượng tướng', 'Senior lieutenant general', 9.80, 4], ['Đại tướng', 'General', 10.40, 99]
  ];
  /* hạn tuổi phục vụ cao nhất theo quân hàm; công an có mức riêng cho nam và nữ */
  const ARMY = [50, 50, 50, 50, 52, 54, 56, 58, 60, 60, 60, 60];
  const SQAGE = { army: { M: ARMY, F: ARMY }, police: { M: [55, 55, 55, 55, 57, 57, 60, 62, 62, 62, 62, 62], F: [55, 55, 55, 55, 55, 55, 58, 60, 60, 60, 60, 60] } };
  /* những con số là thông số trò chơi chứ không phải luật */
  const PACE = { cvc: 9, cvcc: 6 };
  Object.assign(SY, { NG, POL, POST, SQ, SQAGE, PACE, CIVLV: LV });
  for (const k of ['pct_xa', 'ct_xa', 'pct_tinh', 'ct_tinh']) POST[k].asm = 1;   // tiêu chuẩn riêng không có trong Nghị định 334/2025, điều kiện ở đây là giả định

  /* ngành đào tạo phù hợp với từng cơ quan */
  const BF = {
    'Quốc phòng': ['military'], 'Công an': ['police'], 'Ngoại giao': ['diplomacy', 'language', 'law', 'business'], 'Ngoại vụ': ['diplomacy', 'language', 'law'],
    'Nội vụ': ['publicadmin', 'law', 'social', 'it'], 'Tư pháp': ['law'], 'Tài chính': ['finance', 'business', 'it', 'law'], 'Công Thương': ['business', 'logistics', 'engineering', 'electronics', 'law'],
    'Nông nghiệp và Môi trường': ['agri', 'science', 'engineering', 'law'], 'Xây dựng': ['construction', 'architecture', 'engineering'], 'Văn hóa, Thể thao và Du lịch': ['social', 'media', 'tourism', 'arts'],
    'Khoa học và Công nghệ': ['it', 'electronics', 'science', 'engineering'], 'Giáo dục và Đào tạo': ['education', 'language', 'science', 'social'], 'Y tế': ['medicine', 'pharmacy', 'nursing'],
    'Dân tộc và Tôn giáo': ['social', 'law', 'publicadmin'], 'Ngân hàng Nhà nước': ['finance', 'business', 'it'], 'Thanh tra': ['law', 'finance', 'construction'], 'Văn phòng': ['publicadmin', 'law', 'media', 'it'],
    'Du lịch': ['tourism', 'business', 'language'], 'Quy hoạch': ['architecture', 'construction']
  };
  const bodyFields = n => { for (const k in BF) if (n.includes(k)) return BF[k]; return []; };
  SY.bodyFields = bodyFields;

  /* ---------- openings ---------- */
  SY.civilBoard = function (S) {
    if (!SY.canWork(S) || S.ret || S.age > 57) return [];
    if (S.cboard && S.cboard.y === S.age) return S.cboard.l;
    const D = SY.D, l = [], deg = S.edu.deg.filter(d => ['dh', 'ths', 'ts'].includes(d.lv)), fs = deg.map(d => d.f);
    if (!deg.length || S.fl.record || (S.fl.dismissed && S.age - S.fl.dismissed < 1)) return [];
    const fit = n => bodyFields(n).some(f => fs.includes(f));
    const cent = D.state.min.filter(m => !m[0].includes('Quốc phòng') && !m[0].includes('Công an'));
    const cf = cent.filter(m => fit(m[0]));
    const add = (lv, name, prov, f) => l.push({ lv, n: name, prov, slots: lv === 'x' ? ri(S, 1, 4) : lv === 'p' ? ri(S, 1, 8) : ri(S, 2, 30), ratio: Math.round((lv === 'x' ? 3 + rnd(S) * 6 : lv === 'p' ? 5 + rnd(S) * 10 : 8 + rnd(S) * 22)), f });
    const hn = D.prov.findIndex(p => p.vi === 'Hà Nội');
    for (const m of cf.slice().sort(() => rnd(S) - 0.5).slice(0, 2)) add('c', m, hn, 1);
    const provs = [S.me.p, S.me.bp].filter((x, i, a) => a.indexOf(x) === i);
    for (const p of provs) {
      const so = D.state.dep.filter(m => fit(m[0]) && (!m[2] || D.prov[p].big));
      for (const m of so.slice().sort(() => rnd(S) - 0.5).slice(0, 2)) add('p', m, p, 1);
      const cs = (D.prov[p].com || []), nm = cs.length ? pick(S, cs) : null;
      add('x', nm ? ['UBND ' + nm, 'UBND ' + nm] : ['UBND một xã ở ' + D.prov[p].vi, 'A commune in ' + D.prov[p].en], p, 1);
    }
    S.cboard = { y: S.age, l };
    return l;
  };
  /* Thi công chức: vòng 1 trắc nghiệm kiến thức chung (đúng từ 50%), vòng 2 chuyên môn (từ 50/100), lấy từ cao xuống */
  SY.talent = S => S.edu.deg.some(d => d.lv === 'dh' && d.gpa >= 3.6) && S.age <= 30 && SY.awTalent(S);
  SY.civilExam = function (S, i, right, total) {
    const b = SY.civilBoard(S)[i]; if (!b || b.done) return null;
    b.done = 1; S.yr.civ = (S.yr.civ || 0) + 1;
    const r1 = total ? right / total : 1, deg = SY.topDeg(S);
    const nm = [b.n[0], b.n[1]], P = SY.D.prov[b.prov];
    const res = { r1, pass1: r1 >= 0.5, b };
    if (!res.pass1) {
      S.st.joy = clamp(S.st.joy - 4);
      log(S, X('Thi công chức vào {b}: vòng 1 đúng {r}/{t} câu, chưa đủ 50% nên dừng ở đây.', 'Civil service exam for {b}: {r}/{t} right in round 1, below the 50% needed.', { b: nm, r: right, t: total }), 'gov');
      res.t = S.log[S.log.length - 1].i.slice(-1)[0].t; return res;
    }
    const sp = clamp(46 + (S.st.iq - 50) * 0.62 + ((deg && deg.gpa ? deg.gpa : 2.6) - 2.6) * 9 + r1 * 8 + (S.fl.civprep || 0) * 5 + rn(S) * 6.5, 18, 98);
    const ut = S.fl.vet ? 2.5 : 0;
    const need = clamp(56 + Math.log2(b.ratio) * 5.2 - Math.log2(b.slots + 1) * 1.6 + rn(S) * 3.5, 50, 92);
    Object.assign(res, { sp: Math.round(sp * 4) / 4, ut, need: Math.round(need * 4) / 4 });
    res.ok = sp >= 50 && sp + ut >= need;
    if (res.ok) SY.joinCivil(S, b, res);
    else {
      S.st.joy = clamp(S.st.joy - 5);
      log(S, X('Thi công chức vào {b}: vòng 2 được {s} điểm{u}, người cuối cùng trúng tuyển {n}.', 'Civil service exam for {b}: {s} in round 2{u}; the last person hired had {n}.', { b: nm, s: num(res.sp, 2), u: ut ? [' (cộng 2,5 điểm ưu tiên)', ' (plus 2.5 priority points)'] : ['', ''], n: num(res.need, 2) }), 'gov');
    }
    res.t = S.log[S.log.length - 1].i.slice(-1)[0].t;
    return res;
  };
  SY.joinCivil = function (S, b, res) {
    if (S.job) SY.leaveJob(S, 'switch');
    const tal = SY.talent(S), yrs = Math.floor(Math.min(12, S.si.y));
    /* kinh nghiệm phù hợp có đóng BHXH bắt buộc được tính khi xếp lương: cứ 3 năm một bậc */
    const bac = Math.min(5, 1 + Math.floor(yrs / 3));
    S.job = { k: 'civil', lv: b.lv, n: b.n, prov: b.prov, ng: 'cv', bac, by: yrs % 3, vk: 0, post: null, y: 0, perf: 58, rate: [], tal: tal ? 5 : 0, plan: 0 };
    S.me.p = b.prov; if (S.me.p !== S.me.bp) S.fl.moved = 1;
    S.hist.push({ k: 'civil', n: b.n, a: S.age, z: null });
    S.st.joy = clamp(S.st.joy + 9);
    const s = law.payslip(SY.statePay(S).p);
    log(S, X('Bạn trúng tuyển công chức, làm chuyên viên ở {b}. Xếp bậc {k}, hệ số {h}.{t}', 'You pass and join {b} as a chuyên viên (specialist): step {k}, coefficient {h}.{t}', {
      b: b.n, k: bac, h: num(NG.cv.c[bac - 1], 2), t: tal ? [' Thuộc diện sinh viên xuất sắc, bạn được phụ cấp thêm 150% lương trong 5 năm.', ' As a top graduate you get an extra 150% of salary for five years.'] : ['', ''] }), 'gov', { k: 'pay', s, n: b.n, civ: 1 });
    SY.G(S).ach('congchuc');
  };

  /* ---------- public employees: teachers, doctors, nurses, lecturers ---------- */
  const UNIT = {
    gv_th: { t: ['Giáo viên tiểu học', 'Primary school teacher'], f: ['education', 'language', 'arts'], at: ['Trường tiểu học công lập', 'Public primary school'], c: A1, s: 1, pc: 0.45, occ: 'teacher' },
    gv_cs: { t: ['Giáo viên THCS', 'Lower secondary teacher'], f: ['education', 'science', 'language', 'it'], at: ['Trường THCS công lập', 'Public lower secondary school'], c: A1, s: 1, pc: 0.40, occ: 'teacher' },
    gv_pt: { t: ['Giáo viên THPT', 'Upper secondary teacher'], f: ['education', 'science', 'language', 'it'], at: ['Trường THPT công lập', 'Public upper secondary school'], c: A1, s: 1, pc: 0.40, occ: 'teacher' },
    gvdh: { t: ['Giảng viên đại học', 'University lecturer'], f: null, need: 'ths', at: null, c: A1, s: 1, pc: 0.25, occ: 'lecturer' },
    gvtu: { t: ['Giảng viên trường tư', 'Private university lecturer'], f: null, need: 'ths', at: null, c: A1, s: 1, pc: 0, occ: 'lecturer', tu: 1 },
    bs: { t: ['Bác sĩ', 'Doctor'], f: ['medicine'], at: ['Bệnh viện đa khoa tỉnh', 'Provincial general hospital'], c: A1, s: 2, pc: 0.40, occ: 'doctor', add: [0.35, 1.4] },
    ds: { t: ['Dược sĩ', 'Pharmacist'], f: ['pharmacy'], at: ['Bệnh viện đa khoa tỉnh', 'Provincial general hospital'], c: A1, s: 2, pc: 0.40, occ: 'pharmacist', add: [0.2, 0.8] },
    dd: { t: ['Điều dưỡng', 'Nurse'], f: ['nursing'], at: ['Bệnh viện đa khoa tỉnh', 'Provincial general hospital'], c: A1, s: 1, pc: 0.40, occ: 'nurse', add: [0.2, 0.7] },
    ncv: { t: ['Nghiên cứu viên', 'Researcher'], f: ['science', 'agri', 'engineering', 'electronics', 'social'], at: ['Viện nghiên cứu công lập', 'Public research institute'], c: A1, s: 1, pc: 0, occ: 'researcher', add: [0.2, 0.9] },
    pv: { t: ['Phóng viên', 'Reporter'], f: ['media', 'language', 'social'], at: ['Báo và đài phát thanh, truyền hình tỉnh', 'Provincial newspaper and broadcaster'], c: A1, s: 1, pc: 0, occ: 'journalist', add: [0.4, 1.2] }
  };
  SY.UNIT = UNIT;
  SY.unitBoard = function (S) {
    if (!SY.canWork(S) || S.ret || S.fl.record || S.age > 57) return [];
    if (S.uboard && S.uboard.y === S.age) return S.uboard.l;
    const D = SY.D, fs = S.edu.deg.filter(d => ['cd', 'dh', 'ths', 'ts'].includes(d.lv)).map(d => d.f), l = [];
    for (const k in UNIT) {
      const u = UNIT[k];
      if (u.need && !SY.hasDeg(S, u.need)) continue;
      if (u.f && !u.f.some(f => fs.includes(f))) continue;
      if (['gv_th', 'gv_cs', 'gv_pt'].includes(k) && !fs.includes('education') && !S.fl.supham) continue;
      const provs = [S.me.p, S.me.bp].filter((x, i, a) => a.indexOf(x) === i);
      for (const p of provs.slice(0, 2)) {
        let nm;
        /* giảng viên: tối đa hai trường mỗi loại ở mỗi tỉnh */
        if (k === 'gvdh' || k === 'gvtu') { const us = D.uni.filter(x => x.prov === p && x.ty === (u.tu ? 'private' : 'public')); for (let i = 0; i < 2 && us.length; i++) { const x = us.splice(Math.floor(SY.rnd(S) * us.length), 1)[0]; l.push({ u: k, n: [x.vi, x.en], prov: p, un: x.id }); } continue; }
        if (k === 'gv_pt' && (D.high || []).some(h => h.p === p)) { const h = pick(S, D.high.filter(h => h.p === p)); nm = SY.hsName(h.n); }
        else if (['bs', 'ds', 'dd'].includes(k)) { const hs = D.emp.filter(e => e.k === 'unit' && e.prov === p && /viện/i.test(e.n) && /bệnh viện|viện/i.test(e.sec || e.n)); nm = hs.length && chance(S, 0.6) ? (e => [e.n, e.en])(pick(S, hs)) : [u.at[0] + ' ' + D.prov[p].vi, D.prov[p].en + ' General Hospital']; }
        else nm = [u.at[0] + ' ở ' + D.prov[p].vi, u.at[1] + ' in ' + D.prov[p].en];
        l.push({ u: k, n: nm, prov: p });
      }
    }
    S.uboard = { y: S.age, l: l.slice(0, 12) };
    return S.uboard.l;
  };
  SY.unitOdds = (S, b) => { const d = SY.topDeg(S); return clamp(0.46 + (S.st.iq - 60) / 120 + (d && d.gpa ? (d.gpa - 2.8) * 0.2 : 0) + (S.st.rep - 50) / 300 + (b.prov === S.me.bp ? 0.06 : 0) - (b.un ? SY.lecHard(S, b) : 0) + SY.awUnit(S, b.u), 0.08, 0.93); };
  /* lương nếu trúng tuyển, tính bằng bằng cấp hiện có */
  SY.unitPrev = function (S, b) { const o = S.job; S.job = { k: 'unit', u: b.u, n: b.n, un: b.un, prov: b.prov, hs: 1, bac: UNIT[b.u].s, by: 0, vk: 0, hang: 3, y: 0, perf: 58, rate: [] }; const v = SY.grossMonth(S), q = SY.payOf(S).parts || {}; S.job = o; return { v, est: !!(q.est || (q.add && q.by === undefined)) }; };
  /* lương khởi điểm của chuyên viên mới, trước thuế */
  SY.civilPrev = function (S, b) { const o = S.job; S.job = { k: 'civil', lv: b.lv, n: b.n, prov: b.prov, ng: 'cv', bac: 1, by: 0, vk: 0, post: null, y: 0, perf: 58, rate: [], tal: 0, plan: 0 }; const v = SY.grossMonth(S); S.job = o; return v; };
  SY.applyUnit = function (S, i) {
    const b = SY.unitBoard(S)[i]; if (!b || b.done || S.q.length || (b.un && SY.lecOff(S, b))) return null;
    b.done = 1; S.yr.app = (S.yr.app || 0) + 1;
    const u = UNIT[b.u];
    if (!chance(S, SY.unitOdds(S, b))) { S.st.joy = clamp(S.st.joy - 3); log(S, X(u.tu ? 'Bạn trượt vòng tuyển giảng viên ở {n}.' : 'Bạn trượt kỳ tuyển dụng viên chức ở {n}.', 'You miss out in the recruitment round at {n}.', { n: b.n }), 'work'); return { ok: false, t: S.log[S.log.length - 1].i.slice(-1)[0].t }; }
    if (S.job) SY.leaveJob(S, 'switch');
    S.job = { k: 'unit', u: b.u, n: b.n, prov: b.prov, hs: 1, bac: u.s, by: 0, vk: 0, hang: 3, y: 0, perf: 58, rate: [] }; if (b.un) S.job.un = b.un;
    S.me.p = b.prov; if (S.me.p !== S.me.bp) S.fl.moved = 1;
    S.hist.push({ k: 'unit', u: b.u, n: b.n, a: S.age, z: null });
    S.st.joy = clamp(S.st.joy + 8);
    log(S, X(u.tu ? 'Bạn được nhận làm {t}, {n}.' : 'Bạn trúng tuyển viên chức, làm {t} ở {n}.', u.tu ? 'You are hired: {t}, {n}.' : 'You are hired as a public {t} at {n}.', { t: [u.t[0].toLowerCase(), u.t[1].toLowerCase()], n: b.n }), 'work', { k: 'pay', s: law.payslip(SY.statePay(S).p), n: b.n, civ: 1 });
    return { ok: true, t: S.log[S.log.length - 1].i.slice(-1)[0].t };
  };
  /* bảng hệ số của viên chức theo hạng: hạng III = A1, hạng II = A2, hạng I = A3 */
  const HANG0 = { 3: A1, 2: A21, 1: A31 }, HANGT = { 3: A1, 2: A22, 1: A21 };   // giáo viên phổ thông: hạng II A2.2, hạng I A2.1
  const hangOf = j => ['gv_th', 'gv_cs', 'gv_pt'].includes(j.u) ? HANGT : HANG0;
  SY.hangOf = hangOf;
  SY.hsOf = function (j) {
    if (j.k === 'civil') { const p = j.post && POST[j.post]; if (p && p.hs) return p.hs[Math.min(p.hs.length - 1, j.nk || 0)]; if (p && p.hsBig && SY.D.prov[j.prov].big) return p.hsBig[Math.min(1, j.nk || 0)]; return NG[j.ng].c[j.bac - 1]; }
    if (j.k === 'unit') return hangOf(j)[j.hang][j.bac - 1];
    return SQ[j.r][2];
  };

  /* ---------- pay by coefficient ---------- */
  /* Phụ cấp công vụ: cấp xã 55% từ 1/7/2026; 25% khi đã có thu nhập tăng thêm theo nghị quyết của HĐND; tỉnh và trung ương 25% */
  SY.dutyRate = (lv, loc) => lv === 'x' && !loc ? 0.55 : 0.25;
  /* Thu nhập tăng thêm theo nghị quyết HĐND, tính theo lần lương ngạch bậc và theo xếp loại 4, 3, 2, 1. u: mức riêng của viên chức; pc: tính cả phụ cấp chức vụ; vk: tính cả vượt khung.
     Hà Nội 52/2026, Hải Phòng 29/2025, Đà Nẵng 134/2026 (từ 2027). TP.HCM để bằng Hà Nội: thiết kế của trò chơi, nằm trong trần 1,8 của nghị quyết 27/2025 (năm 2026 thành phố chi 1,5).
     Chỉ dành cho người của địa phương: công chức cấp tỉnh, cấp xã, giáo viên trường công. Viện nghiên cứu trung ương không có.
     CEN: cơ quan trung ương chi từ kinh phí tiết kiệm, trần 1,0 lần lương (nghị định 75/2026), mức theo xếp loại là ước tính */
  const LOX = { 'Hà Nội': { r: [0, 0.5, 0.8, 1] }, 'Hải Phòng': { r: [0, 0.6, 0.8, 0.8], u: [0, 0.4, 0.6, 0.6] }, 'Đà Nẵng': { r: [0, 0.3, 0.5, 0.7], pc: 1, vk: 1 }, 'TP. Hồ Chí Minh': { r: [0, 0.5, 0.8, 1] } }, CEN = { r: [0, 0.5, 0.8, 1] };
  /* hỗ trợ 100% lương hệ số cho người làm chính sách, xây dựng pháp luật (nghị quyết 197/2025), miễn thuế, không tính bảo hiểm, không áp dụng từ thứ trưởng trở lên.
     Không phải ai ở bộ cũng được, nên trò chơi tính bình quân 30% (ước tính).
     Từ thứ trưởng trở lên: thù lao chủ trì xây dựng chính sách, cũng 30%, là thiết kế của trò chơi để lên chức không bị giảm lương */
  SY.lawPay = j => { return j.k === 'civil' && j.lv === 'c' ? 0.3 : 0; };
  const GVPT = SY.GVPT = ['gv_th', 'gv_cs', 'gv_pt'];
  SY.LOX = LOX;
  SY.locPay = function (j, pc) {
    const cen = j.k === 'civil' && j.lv === 'c', own = j.k === 'civil' || (j.k === 'unit' && GVPT.includes(j.u)), x = cen ? CEN : own && LOX[(SY.D.prov[j.prov] || {}).vi]; if (!x) return { v: 0, r: 0 };
    const last = j.rate && j.rate.length ? j.rate[j.rate.length - 1] : 3, r = (j.k === 'unit' && x.u || x.r)[last - 1];
    return { r, v: Math.round(SY.hsOf(j) * (1 + (x.vk ? (j.vk || 0) / 100 : 0)) * LAW.ref * r + (x.pc ? (pc || 0) * LAW.ref * r : 0)) };
  };
  /* tiền đề tài của nghiên cứu viên theo học vị, lần lương hệ số, từ người mới tới 15 năm trong nghề: ước tính */
  const RSX = { dh: [0.15, 0.55], ths: [0.25, 0.85], ts: [0.7, 1.4] };
  SY.statePay = function (S) {
    const j = S.job, B = LAW.ref, z = SY.prov(S).zone, hs = SY.hsOf(j), big = !!SY.prov(S).big, deps = SY.deps0(S);
    const last = (j.rate || [])[j.rate ? j.rate.length - 1 : 0], bf = last === 4 ? 1.7 : last === 2 ? 0.5 : last === 1 ? 0 : 1;
    if (j.k === 'civil') {
      const p = j.post && POST[j.post], at = !!(SY.D.prov[j.prov] || SY.prov(S)).big, own = p && (p.hs || (p.hsBig && at));   // tính theo nơi làm việc, không theo nơi ở
      const pc = p && !own ? p.pc[at ? 0 : 1] : 0;
      /* lương chức vụ lãnh đạo xếp riêng không có phụ cấp vượt khung */
      const vk = own ? 0 : j.vk || 0, si = Math.round((hs * (1 + vk / 100) + pc) * B);
      const lx = SY.locPay(j, pc), cvr = SY.dutyRate(j.lv, lx.v > 0), cv = Math.round(si * cvr), tal = j.tal > 0 ? Math.round(hs * B * 1.5) : 0, pl = Math.round(hs * B * SY.lawPay(j));
      return { p: { si, extra: cv + tal + lx.v, free: pl, zone: z, deps, bhtn: false }, parts: { hs, pc, vk, cv, cvr, tal, lx: lx.v, lxr: lx.r, cen: j.lv === 'c', pl, top: !!(p && j.lv === 'c' && p.o > 4) }, bonus: Math.round(si * 12 * 0.10 * bf + si * 0.8) };
    }
    if (j.k === 'unit') {
      const u = UNIT[j.u], lp = u.occ === 'lecturer' ? SY.lecPay(S) : null;
      /* trường tư: lương theo hợp đồng, theo học vị; một tháng thưởng nằm trong thu nhập bình quân */
      if (u.tu) { const si = Math.round(lp.all * 12 / 13 / 1e5) * 1e5 + Math.round(SY.labPC(j) * B) + Math.round(lp.all * 12 / 13 * SY.chTu(j) / 1e5) * 1e5; return { p: { si, extra: 0, free: 0, zone: z, deps }, parts: { by: lp.l, est: lp.est || !!j.ch }, bonus: Math.round(si * (0.6 + (j.perf || 55) / 140)) }; }
      const ch = SY.chPC(j), lab = SY.labPC(j) + ch, si = Math.round((hs * (1 + (j.vk || 0) / 100) + lab) * B), ud = Math.round((hs + ch) * B * u.pc);
      const lx = SY.locPay(j, ch), ad = j.u === 'ncv' ? RSX[SY.hasDeg(S, 'ts') ? 'ts' : SY.hasDeg(S, 'ths') ? 'ths' : 'dh'] : u.add;
      const add = ad ? Math.round(hs * B * (ad[0] + (ad[1] - ad[0]) * Math.min(1, (S.xp[u.occ] || 0) / 15) * (big ? 1.25 : 0.8) * (1 + 0.12 * (j.ch || 0)))) : lp ? Math.round(lp.vt * ({ 4: 1.1, 2: 0.8, 1: 0.5 }[last] || 1) / 1e5) * 1e5 : 0;
      return { p: { si, extra: add + lx.v, free: ud, zone: z, deps }, parts: Object.assign({ hs, ud, udr: u.pc, vk: j.vk || 0, add, pc: lab, lx: lx.v, lxr: lx.r, prj: j.u === 'ncv' }, lp ? { by: lp.l, est: lp.est } : {}), bonus: Math.round(si * 12 * 0.10 * bf + si * 0.8) };
    }
    /* sĩ quan: phụ cấp thâm niên 5% khi đủ 5 năm, mỗi năm thêm 1% */
    const tn = j.y >= 5 ? j.y : 0, pc = SY.armsPC(j), si = Math.round((hs + pc) * (1 + tn / 100) * B), cv = Math.round(si * 0.25);
    return { p: { si, extra: 0, free: cv, zone: z, deps, bhtn: false }, parts: { hs, pc, tn, tnb: hs + pc, cv }, bonus: Math.round(si * 1.6) };
  };
  SY.deps0 = function (S) {
    const g = SY.G(S), sp = g.spouse; let n = 0;
    const mine = S.job ? SY.hsOf(S.job) * LAW.ref * 1.25 : 0;
    if (!sp || !(sp.gross > mine * 1.4)) n += g.kids.filter(c => c.age < 18 || (c.age < 22 && c.stu)).length;
    if (S.fl.depPar) n += S.rel.filter(r => r.alive && (r.role === 'father' || r.role === 'mother') && r.age >= 60).length;
    return n;
  };

  /* ---------- a year in the service ---------- */
  const RATE = { 4: ['Hoàn thành xuất sắc nhiệm vụ', 'Excellent'], 3: ['Hoàn thành tốt nhiệm vụ', 'Good'], 2: ['Hoàn thành nhiệm vụ', 'Satisfactory'], 1: ['Không hoàn thành nhiệm vụ', 'Unsatisfactory'] };
  SY.RATE = RATE;
  SY.stateYear = function (S, g) {
    const j = S.job;
    const r = j.perf >= 66 && chance(S, 0.55) ? 4 : j.perf >= 46 ? 3 : j.perf >= 27 ? 2 : 1;
    j.rate = (j.rate || []).concat(r).slice(-5);
    if (j.k === 'army' || j.k === 'police') return SY.armsYear(S, g, r);
    j.by++;
    const tbl = j.k === 'civil' ? NG[j.ng].c : hangOf(j)[j.hang], stepY = r === 1 ? 99 : 3;
    if (j.disc) { j.disc--; }
    if (j.k === 'unit') { const o = UNIT[j.u].occ; S.xp[o] = (S.xp[o] || 0) + 1; } else S.xp['_civ'] = (S.xp['_civ'] || 0) + 1;
    if (j.tal > 0) j.tal--;
    if (j.post) { j.py = (j.py || 0) + 1; const p = POST[j.post]; if ((p.hs || p.hsBig) && j.py % 5 === 0) j.nk = 1; }
    const early = r === 4 && j.rate.slice(-2).every(x => x === 4) && j.by >= 2 && chance(S, 0.35);
    const tu = j.k === 'unit' && UNIT[j.u].tu;
    if ((j.by >= stepY || early) && !j.disc && !tu) {
      if (j.bac < tbl.length) {
        j.bac++; j.by = 0;
        log(S, X('{e} Bạn lên bậc {k}, hệ số {h}.', '{e} You move to step {k}, coefficient {h}.', { e: early ? ['Có thành tích xuất sắc nên được nâng lương trước hạn.', 'Early raise for outstanding work.'] : ['Đủ 3 năm giữ bậc.', 'Three years on the step.'], k: j.bac, h: num(tbl[j.bac - 1], 2) }), 'gov');
      } else { j.vk = j.vk ? j.vk + 1 : 5; if (j.vk === 5) log(S, ['Đã ở bậc cuối đủ 3 năm, bạn bắt đầu hưởng phụ cấp vượt khung 5%.', 'Three years on the top step: you start to receive the 5% over-scale allowance.'], 'gov'); }
    }
    if (r === 4) { g.fx({ rep: 2 }); S.d = null; }
    if (r === 1) {
      log(S, ['Bạn bị xếp loại không hoàn thành nhiệm vụ.', 'You are rated unsatisfactory this year.'], 'gov');
      if (j.rate.slice(-2).filter(x => x === 1).length === 2) { log(S, ['Hai năm liền không hoàn thành nhiệm vụ, bạn bị cho thôi việc.', 'After two unsatisfactory years in a row you are dismissed.'], 'gov'); SY.leaveJob(S, 'fired'); g.fx({ joy: -14, rep: -5 }); S.d = null; return; }
    }
    /* viên chức: thăng hạng */
    if (j.k === 'unit' && j.hang > 1 && !j.disc && !tu) {
      const need = j.hang === 3 ? 9 : 6;
      if ((j.hy = (j.hy || 0) + 1) >= need && r >= 3 && (j.hang === 3 || SY.hasDeg(S, 'ths')) && chance(S, 0.28)) {
        const T = hangOf(j), old = T[j.hang][j.bac - 1]; j.hang--; j.hy = 0; j.bac = T[j.hang].findIndex(c => c >= old) + 1 || T[j.hang].length; j.by = 0; j.vk = 0;
        log(S, X('Bạn được thăng hạng chức danh nghề nghiệp lên hạng {h}, hệ số {c}.', 'You are promoted to professional grade {h}, coefficient {c}.', { h: ['III', 'II', 'I'][3 - j.hang], c: num(T[j.hang][j.bac - 1], 2) }), 'work'); g.fx({ joy: 6, rep: 3 }); S.d = null;
      }
    }
    if (j.k === 'unit' && j.u === 'bs' && !S.fl.lic) S.fl.prac = (S.fl.prac || 0) + 1;
    if (SY.isLec(S)) SY.schYear(S, g);
    if (S.job === j && j.k === 'unit') SY.climb(S);
    if (j.k === 'civil') { SY.civilCareer(S, g); SY.termReview(S, g); }
    if (S.job && S.age >= LAW.retire[S.me.sex]) SY.retireCheck(S);
  };

  /* ---------- the leadership ladder ---------- */
  const LADDER = { x: ['pho_tp_xa', 'tp_xa', 'pct_xa', 'ct_xa'], p: ['pho_tp_so', 'tp_so', 'pgd_so', 'gd_so', 'pct_tinh', 'ct_tinh'], c: ['pho_tp_bo', 'tp_bo', 'pvt', 'vt', 'thu_truong', 'bo_truong', 'pho_tt', 'thu_tuong'] };
  SY.LADDER = LADDER;
  /* Chức vụ kế tiếp và danh sách điều kiện, theo Nghị định 170/2025 (Điều 29) và Nghị định 334/2025 */
  SY.nextPosts = function (S) {
    const j = S.job; if (!j || j.k !== 'civil') return [];
    const lad = LADDER[j.lv], i = j.post ? lad.indexOf(j.post) : -1, out = [];
    if (i + 1 < lad.length) out.push(lad[i + 1]);
    /* chuyển cấp công tác: từ xã lên sở, từ sở lên bộ */
    for (const k in POST) if (POST[k].lv !== j.lv && j.post && POST[k].from.includes(j.post) && !out.includes(k)) out.push(k);
    return out.slice(0, 3).map(k => ({ k, p: POST[k], c: SY.postChecks(S, k) }));
  };
  SY.postChecks = function (S, k) {
    const j = S.job, p = POST[k], c = [], yrs = S.xp['_civ'] || 0, lim = LAW.retire[S.me.sex];
    const add = (ok, t) => c.push({ ok: !!ok, t });
    add(SY.hasDeg(S, 'dh'), ['Tốt nghiệp đại học trở lên', "Bachelor's degree or higher"]);
    /* Nghị định 334/2025: giữ chức vụ liền dưới HOẶC đủ số năm công tác trong lĩnh vực */
    const below = !!j.post && p.from.includes(j.post) && (j.py || 0) >= 1;
    if (p.from.length && p.yrs) add(below || yrs >= p.yrs, X('Giữ chức vụ liền dưới ít nhất 12 tháng, hoặc có ít nhất {n} năm công tác trong lĩnh vực', 'At least 12 months in the post below, or at least {n} years of work in the field', { n: p.yrs }));
    else if (p.yrs) add(yrs >= p.yrs, X('Ít nhất {n} năm công tác trong lĩnh vực', 'At least {n} years of work in the field', { n: p.yrs }));
    else if (j.post) add(below, ['Giữ chức vụ liền dưới ít nhất 12 tháng', 'At least 12 months in the post below']);
    else add(false, X('Từng giữ chức {t}', 'Has served as {t}', { t: POST[p.from[0]].t }));
    add(S.pol >= p.pol, X('Lý luận chính trị {l} trở lên', 'Political theory: {l} level or higher', { l: POL[p.pol] }));
    const last = (j.rate || []).slice(-3);
    add(last.length >= Math.min(3, yrs) && last.length > 0 && last.every(x => x >= 3), ['3 năm gần nhất đạt từ hoàn thành tốt nhiệm vụ', 'Rated good or better in each of the last 3 years']);
    add((j.plan || 0) >= p.o || j.planFor === k, ['Có tên trong quy hoạch chức danh', 'Named in the succession plan for the post']);
    add(S.age + 5 <= lim, X('Còn đủ tuổi làm trọn nhiệm kỳ 5 năm (tới {l} tuổi)', 'Enough years left for a full 5-year term (up to {l})', { l: lim }));
    if (p.pa) add(S.party && S.party.st === 'ct', ['Là đảng viên chính thức', 'Full Party member']);
    if (p.dep) add(!!S.dep, ['Là đại biểu Quốc hội', 'Deputy of the National Assembly']);
    if (j.disc) add(false, ['Không trong thời hạn kỷ luật', 'Not under discipline']);
    return c;
  };
  /* Đủ điều kiện chưa phải là được bổ nhiệm: còn phải có chỗ trống và được chọn. Khả năng mỗi năm là thông số trò chơi */
  const VAC = { pho_tp_xa: 0.2, tp_xa: 0.16, pct_xa: 0.12, ct_xa: 0.1, pho_tp_so: 0.16, tp_so: 0.13, pgd_so: 0.06, gd_so: 0.05, pct_tinh: 0.02, ct_tinh: 0.03, pho_tp_bo: 0.14, tp_bo: 0.12, pvt: 0.05, vt: 0.05, thu_truong: 0.018, bo_truong: 0.012, pho_tt: 0.02, thu_tuong: 0.02 };
  SY.postChance = (S, k) => clamp(VAC[k] * clamp(1 + (S.st.rep - 55) / 45 + ((S.job.perf || 55) - 55) / 60, 0.25, 2.4), 0.005, 0.5);
  SY.civilCareer = function (S, g) {
    const j = S.job;
    /* bố trí vào vị trí việc làm ngạch cao hơn */
    const up = { cv: ['cvc', PACE.cvc], cvc: ['cvcc', PACE.cvcc] }[j.ng];
    if (up && !j.disc && (j.ny = (j.ny || 0) + 1) >= up[1] && (j.rate || []).slice(-1)[0] >= 3 && chance(S, 0.26 + (S.st.rep - 50) / 200)) setRank(S, up[0], 1);
    /* cơ hội bổ nhiệm */
    const open = SY.nextPosts(S).filter(n => n.c.every(x => x.ok));
    for (const n of open) {
      if (chance(S, SY.postChance(S, n.k))) { SY.enqueue(S, 'm_bonhiem', { k: n.k }); break; }
    }
  };
  function setRank(S, ng, say) {
    const j = S.job, old = NG[j.ng].c[j.bac - 1]; if (ng === j.ng) return;
    const c = NG[ng].c; let b = c.findIndex(x => x >= old) + 1; if (!b) b = c.length;
    j.ng = ng; j.bac = b; j.by = 0; j.vk = 0; j.ny = 0;
    if (say) log(S, X('Bạn được bố trí vào vị trí việc làm xếp ngạch {n}, bậc {k}, hệ số {h}.', 'You are placed in a position ranked {n}: step {k}, coefficient {h}.', { n: [NG[ng].t[0].toLowerCase(), NG[ng].t[1]], k: b, h: num(c[b - 1], 2) }), 'gov');
  }
  SY.appoint = function (S, k) {
    const j = S.job, p = POST[k], g = SY.G(S);
    if (p.lv !== j.lv) {
      const D = SY.D;
      if (p.lv === 'p') j.n = pick(S, D.state.dep.filter(m => !m[2]).map(m => m));
      if (p.lv === 'c') { j.n = pick(S, D.state.min.slice(2)); j.prov = D.prov.findIndex(x => x.vi === 'Hà Nội'); S.me.p = j.prov; S.fl.moved = 1; }
      if (p.lv === 'x') { const cs = D.prov[j.prov].com || []; const nm = cs.length ? pick(S, cs) : 'xã ' + D.prov[j.prov].vi; j.n = ['UBND ' + nm, 'UBND ' + nm]; }
      j.lv = p.lv;
    }
    j.post = k; j.py = 0; j.nk = 0; j.plan = Math.max(j.plan || 0, p.o); j.planFor = null; j.term = S.age;
    if (p.ng && ['cs', 'cv', 'cvc', 'cvcc'].indexOf(p.ng) > ['cs', 'cv', 'cvc', 'cvcc'].indexOf(j.ng)) setRank(S, p.ng, 0);
    S.posts.push({ k, a: S.age, n: j.n });
    g.fx({ joy: 9, rep: 5 }); S.d = null;
    const s = law.payslip(SY.statePay(S).p);
    log(S, X('Bạn giữ chức {t}, {n}. {b}.', 'You become {t}, {n}. {b}.', { t: p.t, n: ['pct_tinh', 'ct_tinh'].includes(k) ? [SY.D.prov[j.prov].vi, SY.D.prov[j.prov].en] : ['pho_tt', 'thu_tuong'].includes(k) ? ['Chính phủ', 'the Government'] : j.n, b: p.by }), 'gov', { k: 'post', post: k, n: j.n, s, a: S.me.n });
    g.ach('lanhdao'); if (['bo_truong', 'pho_tt', 'thu_tuong', 'ct_tinh', 'thu_truong'].includes(k)) g.ach('caocap');
  };
  /* Thôi giữ chức: giữ nguyên ngạch, bậc và số năm công tác; người từng là sĩ quan không mất dữ liệu quân hàm */
  SY.stepDown = function (S, t) {
    const j = S.job; if (!j || !j.post) return;
    const p = POST[j.post];
    j.was = j.post; j.post = null; j.py = 0; j.nk = 0; j.plan = Math.max(0, p.o - 1); j.term = null;
    log(S, t || X('Bạn thôi giữ chức {t} và trở lại làm chuyên môn.', 'You leave the post of {t} and return to specialist work.', { t: p.t }), 'gov');
  };
  /* Bổ nhiệm có thời hạn 5 năm; còn dưới 24 tháng tới tuổi nghỉ hưu thì được kéo dài */
  SY.termReview = function (S, g) {
    const j = S.job; if (!j || !j.post || j.term === undefined || S.age - j.term < 5) return;
    const p = POST[j.post], lim = LAW.retire[S.me.sex];
    j.term = S.age;
    if (S.age + 2 >= lim) { log(S, X('Hết nhiệm kỳ, bạn được kéo dài chức vụ {t} tới khi nghỉ hưu.', 'Your term ends and is extended until retirement as {t}.', { t: p.t }), 'gov'); return; }
    const ok = (j.rate || []).slice(-3).every(x => x >= 3) && !j.disc && chance(S, (p.elect || p.o >= 6 ? 0.72 : 0.9) + (S.st.rep - 60) / 250);
    if (ok) log(S, X('Hết nhiệm kỳ 5 năm, bạn được {b} lại chức {t}.', 'Five years on, you are {b} again as {t}.', { b: p.elect ? ['bầu', 'elected'] : ['bổ nhiệm', 'appointed'], t: p.t }), 'gov');
    else { SY.stepDown(S, X('Hết nhiệm kỳ, bạn không được giữ lại chức {t}.', 'Your term as {t} ends and is not renewed.', { t: p.t })); g.fx({ joy: -9, rep: -3 }); S.d = null; }
  };
  /* Kỷ luật công chức, viên chức: khiển trách, cảnh cáo, cách chức (chỉ với lãnh đạo), buộc thôi việc */
  const DISC = { 1: ['khiển trách', 'a reprimand'], 2: ['cảnh cáo', 'a formal warning'], 3: ['cách chức', 'removal from post'], 4: ['buộc thôi việc', 'dismissal'] };
  SY.discipline = function (S, n) {
    const j = S.job, g = SY.G(S); if (!j || !g.state()) return;
    if (n === 3 && !j.post) n = 2;
    log(S, X('Bạn bị kỷ luật {d}.', 'You are given {d}.', { d: DISC[n] }), 'gov');
    g.fx({ joy: -6 * n, rep: -4 * n });
    if (n === 3) SY.stepDown(S);
    if (n === 4) { S.fl.dismissed = S.age; SY.leaveJob(S, 'fired'); } else { j.disc = 1; g.perf(-12); }
  };
  SY.politics = function (S, lv) { S.pol = Math.max(S.pol, lv); };

  /* việc có thể làm trong năm ở cơ quan nhà nước */
  SY.civilActs = function (S) {
    const j = S.job, a = [], y = S.yr; if (!j || j.k !== 'civil') return a;
    const ct = S.party && S.party.st === 'ct';
    if ((j.plan || 0) < 8 && !y.plan) a.push({ id: 'plan', l: ['Xin rà soát, bổ sung quy hoạch', 'Ask to be added to the succession plan'], s: ['Cần uy tín và xếp loại tốt', 'Needs standing and a good rating'] });
    if (S.pol < 2) a.push({ id: 'tc', l: ['Học trung cấp lý luận chính trị', 'Take the intermediate political theory course'], s: ['Yêu cầu với chức danh cấp phòng', 'Required for division-level posts'], off: !!y.pol });
    else if (S.pol < 3) a.push({ id: 'cc', l: ['Học cao cấp lý luận chính trị', 'Take the advanced political theory course'], s: ct && (j.plan || 0) >= 3 ? ['Yêu cầu từ phó giám đốc sở, phó vụ trưởng trở lên', 'Required from deputy director level up'] : ['Cần là đảng viên và có quy hoạch chức danh tương ứng', 'Needs Party membership and a matching succession plan'], off: !!y.pol || !(ct && (j.plan || 0) >= 3) });
    return a;
  };
  SY.doCivil = function (S, id) {
    const j = S.job, g = SY.G(S); let t; S.d = {};
    if (id === 'plan') {
      S.yr.plan = 1;
      const nx = (j.plan || 0) + 1, p = clamp(0.42 + (S.st.rep - 50) / 80 + (j.perf - 55) / 120 - nx * 0.05, 0.05, 0.85);
      if (chance(S, p)) { j.plan = nx; const lad = LADDER[j.lv], tgt = POST[lad[Math.min(lad.length - 1, nx - 1)]]; t = X('Bạn được đưa vào quy hoạch chức danh {t}.', 'You are added to the succession plan for {t}.', { t: tgt.t }); g.fx({ joy: 4, rep: 1 }); }
      else { t = ['Đợt rà soát quy hoạch năm nay chưa có tên bạn.', 'Your name is not on the succession plan this year.']; g.fx({ joy: -3 }); }
    } else { S.yr.pol = 1; const lv = id === 'tc' ? 2 : 3; S.pol = lv; g.fx({ joy: -1, rep: 1 }); g.perf(-2); t = X('Bạn hoàn thành lớp {l} lý luận chính trị, vừa học vừa làm.', 'You finish the {l} political theory course while working.', { l: POL[lv] }); }
    const d = S.d; S.d = null; log(S, t, 'gov'); return { t, d };
  };

  /* ---------- officers ---------- */
  SY.joinArms = function (S, k) {
    if (S.job) SY.leaveJob(S, 'switch');
    const d = S.edu.deg.slice(-1)[0], r = d && d.gpa >= 3.2 ? 1 : 0;
    S.job = { k, r, ry: 0, y: 0, perf: 60, prov: S.me.p, rate: [], cp: 0, cy: 0, cc: 0, n: k === 'army' ? ['Quân đội nhân dân Việt Nam', "Vietnam People's Army"] : ['Công an nhân dân Việt Nam', "Vietnam People's Public Security"] };
    S.hist.push({ k, a: S.age, z: null, n: S.job.n });
    S.pol = Math.max(S.pol, 2);
    log(S, X('Tốt nghiệp học viện, bạn được phong quân hàm {r}.', 'You leave the academy with the rank of {r}.', { r: k === 'army' ? [SQ[r][0], SQ[r][1].toLowerCase()] : [SQ[r][0], SQ[r][1].toLowerCase()] }), 'gov', { k: 'pay', s: law.payslip(SY.statePay(S).p), n: S.job.n, civ: 1 });
  };
  /* ---------- elections: every five years, 2026, 2031, 2036... ---------- */
  SY.electionYear = S => (S.year - 2026) % 5 === 0 && S.year > 2026;
  SY.runFor = function (S, what, self) {
    const g = SY.G(S);
    const base = { x: -0.2, p: -1.5, q: -3 }[what] - (self && what === 'q' ? 3.2 : self && what === 'p' ? 1.4 : 0) + (S.st.rep - 58) / 9 + (S.party && S.party.st === 'ct' ? 0.7 : 0) + (S.job && S.job.k === 'civil' && S.job.post ? 1.1 : 0) + (SY.hasDeg(S, 'ths') ? 0.4 : 0) - (self ? 1.9 : 0) - (S.fl.record ? 4 : 0);
    const p1 = 1 / (1 + Math.exp(-(base + 0.9))), p2 = 1 / (1 + Math.exp(-(base + 0.5)));
    const nm = { x: ['HĐND cấp xã', "the commune People's Council"], p: ['HĐND cấp tỉnh', "the provincial People's Council"], q: ['Quốc hội', 'the National Assembly'] }[what];
    if (!chance(S, p1)) { g.fx({ joy: -3 }); S.d = null; return X('Bạn {s} vào {n} nhưng dừng lại ở vòng hiệp thương.', 'You {s} for {n} but are dropped during the consultative conferences.', { s: self ? ['tự ứng cử', 'nominate yourself'] : ['được giới thiệu ứng cử', 'are nominated'], n: nm }); }
    if (!chance(S, p2)) { g.fx({ joy: -4, rep: 2 }); S.d = null; return X('Bạn có tên trong danh sách chính thức ứng cử {n} nhưng không đủ phiếu.', 'You make the official ballot for {n} but do not get enough votes.', { n: nm }); }
    S.dep = S.dep || null;
    if (what === 'q') S.dep = { a: S.age }; else S.fl['hd' + what] = S.age;
    g.fx({ joy: 9, rep: 8 }); S.d = null; g.ach('daibieu');
    S.posts.push({ k: 'dep_' + what, a: S.age, t: X('Đại biểu {n}', 'Deputy of {n}', { n: nm }) });
    return X('Bạn trúng cử đại biểu {n}, nhiệm kỳ 5 năm.', 'You are elected to {n} for a five-year term.', { n: nm });
  };
})(globalThis.SY = globalThis.SY || {});
