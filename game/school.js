/* Sơ Yếu Lý Lịch: education. School years, the national exam, wishes, university, colleges, postgraduate. */
(function (SY) {
  'use strict';
  const { clamp, rnd, ri, rn, chance, pick, wpick, X, M, log, num, law, LAW } = SY;
  const ECO = SY.ECO;

  const SUBJ = {
    toan: ['Toán', 'Maths'], van: ['Ngữ văn', 'Literature'], anh: ['Tiếng Anh', 'English'], ly: ['Vật lí', 'Physics'],
    hoa: ['Hóa học', 'Chemistry'], sinh: ['Sinh học', 'Biology'], su: ['Lịch sử', 'History'], dia: ['Địa lí', 'Geography'],
    ktpl: ['Kinh tế và pháp luật', 'Economics and law'], tin: ['Tin học', 'Informatics'], cncn: ['Công nghệ công nghiệp', 'Industrial technology'], cnnn: ['Công nghệ nông nghiệp', 'Agricultural technology']
  };
  const TAL = { toan: 'toan', van: 'van', anh: 'anh', ly: 'tn', hoa: 'tn', sinh: 'tn', tin: 'toan', cncn: 'tn', cnnn: 'tn', su: 'xh', dia: 'xh', ktpl: 'xh' };
  const EXFALL = { toan: [5.0, 1.75], van: [6.9, 1.2], anh: [5.4, 1.5], ly: [6.8, 1.6], hoa: [6.1, 1.8], sinh: [5.8, 1.6], su: [6.5, 1.65], dia: [6.6, 1.8], ktpl: [7.6, 1.2], tin: [6.8, 1.5], cncn: [5.8, 1.6], cnnn: [7.7, 1.2] };
  const COMBO = {
    A00: ['toan', 'ly', 'hoa'], A01: ['toan', 'ly', 'anh'], A02: ['toan', 'ly', 'sinh'], A03: ['toan', 'ly', 'su'], A04: ['toan', 'ly', 'dia'], A05: ['toan', 'hoa', 'su'], A06: ['toan', 'hoa', 'dia'], A07: ['toan', 'su', 'dia'],
    B00: ['toan', 'hoa', 'sinh'], B02: ['toan', 'sinh', 'dia'], B03: ['toan', 'sinh', 'van'], B08: ['toan', 'sinh', 'anh'],
    C00: ['van', 'su', 'dia'], C01: ['van', 'toan', 'ly'], C02: ['van', 'toan', 'hoa'], C03: ['van', 'toan', 'su'], C04: ['van', 'toan', 'dia'],
    D01: ['toan', 'van', 'anh'], D07: ['toan', 'hoa', 'anh'], D08: ['toan', 'sinh', 'anh'], D09: ['toan', 'su', 'anh'], D10: ['toan', 'dia', 'anh'], D11: ['van', 'ly', 'anh'], D12: ['van', 'hoa', 'anh'], D13: ['van', 'sinh', 'anh'], D14: ['van', 'su', 'anh'], D15: ['van', 'dia', 'anh'],
    X01: ['toan', 'van', 'ktpl'], X02: ['toan', 'van', 'tin'], X03: ['toan', 'van', 'cncn'], X04: ['toan', 'van', 'cnnn'], X05: ['toan', 'ly', 'ktpl'], X06: ['toan', 'ly', 'tin'], X07: ['toan', 'ly', 'cncn'], X08: ['toan', 'ly', 'cnnn'],
    X09: ['toan', 'hoa', 'ktpl'], X10: ['toan', 'hoa', 'tin'], X11: ['toan', 'hoa', 'cncn'], X12: ['toan', 'hoa', 'cnnn'], X13: ['toan', 'sinh', 'ktpl'], X14: ['toan', 'sinh', 'tin'], X15: ['toan', 'sinh', 'cncn'], X16: ['toan', 'sinh', 'cnnn'],
    X17: ['toan', 'su', 'ktpl'], X21: ['toan', 'dia', 'ktpl'], X25: ['toan', 'anh', 'ktpl'], X26: ['toan', 'anh', 'tin'], X27: ['toan', 'anh', 'cncn'], X28: ['toan', 'anh', 'cnnn'],
    X70: ['van', 'su', 'ktpl'], X74: ['van', 'dia', 'ktpl'], X78: ['van', 'anh', 'ktpl'], X79: ['van', 'anh', 'tin']
  };
  const DEFCB = {
    it: ['A00', 'A01', 'X06', 'X26'], electronics: ['A00', 'A01', 'X06'], engineering: ['A00', 'A01', 'D07'], construction: ['A00', 'A01', 'D01'], architecture: ['A00', 'A01', 'D01'],
    business: ['A00', 'A01', 'D01', 'D07'], finance: ['A00', 'A01', 'D01', 'D07'], logistics: ['A00', 'A01', 'D01', 'D07'], law: ['A00', 'C00', 'D01', 'C03'], medicine: ['B00', 'B08'], pharmacy: ['A00', 'B00', 'D07'], nursing: ['B00', 'B08', 'A00'],
    education: ['C00', 'D01', 'C03', 'C04'], language: ['D01', 'D14', 'D15'], media: ['C00', 'D01', 'D14', 'D15'], social: ['C00', 'D01', 'D14', 'D15'], publicadmin: ['C00', 'D01', 'C03'], science: ['A00', 'B00', 'A01'], agri: ['A00', 'B00', 'D01'], tourism: ['C00', 'D01', 'D14', 'D15'], arts: ['D01', 'C00', 'X02'], diplomacy: ['D01', 'C00', 'D14'], police: ['A00', 'A01', 'C03', 'D01'], military: ['A00', 'A01']
  };
  const FIELD = {
    it: ['Công nghệ thông tin', 'IT and AI'], electronics: ['Điện, điện tử, bán dẫn', 'Electronics and chips'], engineering: ['Kỹ thuật, cơ khí', 'Engineering'], construction: ['Xây dựng', 'Construction'], architecture: ['Kiến trúc', 'Architecture'],
    business: ['Kinh tế, kinh doanh', 'Economics and business'], finance: ['Tài chính, kế toán', 'Finance and accounting'], logistics: ['Logistics', 'Logistics'], law: ['Luật', 'Law'], medicine: ['Y khoa', 'Medicine'], pharmacy: ['Dược', 'Pharmacy'], nursing: ['Điều dưỡng, kỹ thuật y', 'Nursing and medical tech'],
    education: ['Sư phạm', 'Teaching'], language: ['Ngôn ngữ', 'Languages'], media: ['Báo chí, truyền thông', 'Media'], social: ['Xã hội, tâm lý', 'Social sciences'], publicadmin: ['Quản lý nhà nước', 'Public administration'], science: ['Khoa học cơ bản', 'Basic science'], agri: ['Nông, lâm, thủy sản', 'Agriculture'], tourism: ['Du lịch, khách sạn', 'Tourism'], arts: ['Mỹ thuật, thiết kế', 'Art and design'], diplomacy: ['Quan hệ quốc tế', 'International relations'], police: ['Công an', 'Public security'], military: ['Quân đội', 'Army']
  };
  Object.assign(SY, { SUBJ, COMBO, FIELD, DEFCB });
  /* tên trường THPT công lập trong hai thứ tiếng */
  SY.hsName = n => { const m = /^Trường (?:TH, THCS và |THCS - )?THPT (.+)$/.exec(n); return [n, m ? m[1] + ' High School' : n]; };

  /* Đợt xét tuyển: thông số quy chế, ghi đè từ dữ liệu */
  /* điểm cộng tối đa 3; điểm cộng cho giải thưởng bỏ hẳn từ 2028 nên chỉ còn chứng chỉ ngoại ngữ */
  const REG = { maxWish: 15, maxTeach: 5, bonusCap: 3, kv: { KV1: 0.75, 'KV2-NT': 0.5, KV2: 0.25, KV3: 0 } };
  SY.REG = REG;

  /* ---------- school years ---------- */
  const titleOf = g => g >= 9 ? ['Học sinh Xuất sắc', 'Outstanding pupil'] : g >= 8 ? ['Học sinh Giỏi', 'Excellent pupil'] : g >= 6.5 ? ['học lực Khá', 'a good result'] : g >= 5 ? ['học lực Đạt', 'a pass'] : ['học lực Chưa đạt', 'a fail'];
  function yearMark(S) {
    const e = S.edu;
    const m = 6.35 + (S.st.iq - 50) / 15 * 1.05 + [-0.5, 0, 0.45][S.eff] + (S.fl.extra ? 0.2 : 0) + rn(S) * 0.35;
    const v = Math.round(clamp(m, 2.5, 9.9) * 10) / 10;
    e.hb.push(v);
    return v;
  }
  SY.schoolYear = function (S) {
    const e = S.edu, a = S.age, g = SY.G(S);
    if (e.uni) return uniYear(S, g);
    if (e.voc) return vocYear(S, g);
    if (e.pg) pgYear(S, g);
    if (S.mil) return;
    if (a === 6) { e.lv = 'pri'; e.grade = 1; log(S, ['Bạn vào lớp 1, tập viết nét móc bằng mực tím.', 'You start grade 1 and practise hooks and loops in purple ink.'], 'edu'); return; }
    if (e.lv === 'none' || e.lv === 'out' || e.lv === 'done') return;
    if (a >= 7 && a <= 19 && e.grade) {
      const v = yearMark(S), t = titleOf(v);
      S.st.iq = clamp(S.st.iq + [-0.6, 0.35, 1.15][S.eff] + (e.ty === 'gifted' ? 0.6 : 0) + (S.fl.extra ? 0.35 : 0) + rn(S) * 0.7);
      if (e.cl) S.eng = (S.eng || 0) + (e.cl === 'anh' ? 0.4 : 0);
      if (e.grade > 1 || a === 7) log(S, X('Hết lớp {g}: điểm trung bình {v}, {t}.', 'End of grade {g}: average {v}, {t}.', { g: e.grade, v: num(v), t }), 'edu');
      if (v < 4.2 && e.grade < 12 && !S.fl.repeat && chance(S, 0.5)) { S.fl.repeat = 1; S.fl.lag = (S.fl.lag || 0) + 1; log(S, X('Bạn phải học lại lớp {g}.', 'You have to repeat grade {g}.', { g: e.grade }), 'edu'); S.st.joy = clamp(S.st.joy - 8); return; }
    }
    const at = a - (S.fl.lag || 0);
    if (at >= 7 && at <= 10) e.grade = at - 5;
    else if (at === 11) { e.lv = 'sec'; e.grade = 6; log(S, ['Bạn lên lớp 6, vào trường trung học cơ sở.', 'You move up to grade 6 at lower secondary school.'], 'edu'); }
    else if (at >= 12 && at <= 14) e.grade = at - 5;
    else if (at === 15 && e.lv === 'sec') { e.grade = 9; SY.enqueue(S, 'm_lop10'); }
    else if ((at === 16 || at === 17) && e.lv === 'high') { e.grade = at - 5; if (at === 17) { SY.enqueue(S, 'm_monthi'); SY.enqueue(S, 'm_sotuyen'); } }
    else if (at === 18 && e.lv === 'high') SY.examDay(S);
  };

  /* ---------- the national graduation exam ---------- */
  /* học lực 58 điểm ở tuổi 18 ứng với điểm trung bình cả nước của từng môn */
  const examBase = S => (S.st.iq - 59.5) / 14.5;
  SY.examBase = examBase;
  /* điểm xét tốt nghiệp: 50% điểm thi, 50% học bạ */
  const gradScore = e => { const g = (e.subs.reduce((x, s) => x + e.sc[s], 0) / 4 + e.hb) / 2; e.grad = Math.round(g * 100) / 100; e.pass = g >= 5 && e.subs.every(s => e.sc[s] > 1); return e; };
  SY.gradScore = gradScore;
  function sitExam(S) {
    const e = S.edu, D = SY.D;
    const subs = ['toan', 'van'].concat(e.subs || ['anh', 'su']);
    const base = examBase(S), prep = (S.fl.prep || 0) + [-0.25, 0, 0.3][S.eff] + (S.fl.extra ? 0.1 : 0);
    const sc = {};
    for (const s of subs) {
      const st = (D.exam && D.exam[s]) || EXFALL[s];
      let v = st[0] + st[1] * (0.88 * base + S.tal[TAL[s]] + (e.cl === s ? 0.3 : 0) + prep + rn(S) * 0.3);
      if (v > 8.6) v = 8.6 + 1.4 * (1 - Math.exp(-(v - 8.6) / 1.35));
      sc[s] = Math.round(clamp(v, 0, 10) * 20) / 20;
    }
    const hb = e.hb.slice(-3), ahb = hb.length ? hb.reduce((x, y) => x + y, 0) / hb.length : 6;
    e.exam = gradScore({ sc, subs, hb: Math.round(ahb * 100) / 100, y: S.year });
    e.lv = 'done12'; e.grade = 0;
    return e.exam;
  }
  function priority(S, total) {
    const ut = REG.kv[S.me.kv] || 0;
    return total >= 22.5 ? Math.max(0, (30 - total) / 7.5 * ut) : ut;
  }
  function bestCombo(S, m) {
    const sc = S.edu.exam && S.edu.exam.sc; if (!sc) return null;
    let best = null;
    const codes = m.cb && m.cb.length ? m.cb : DEFCB[m.f] || ['D01'];
    for (const c of codes) {
      let ss = COMBO[c];
      const any = /^(Toán|Văn) \+ 2/.exec(c);          // "Toán + 2 môn bất kì"
      if (any) { const h = any[1] === 'Toán' ? 'toan' : 'van'; ss = [h].concat(Object.keys(sc).filter(s => s !== h).sort((a, b) => sc[b] - sc[a]).slice(0, 2)); }
      if (!ss || !ss.every(s => sc[s] !== undefined)) continue;
      const pol = m.f === 'police' && S.edu.bca, raw = ss.reduce((x, s) => x + sc[s], 0) + (pol ? 0 : Math.min(REG.bonusCap, S.fl.bonus || 0));
      const tot = pol ? SY.policeTot(S, raw) : Math.min(30, raw + priority(S, raw));
      const cut = m.by && m.by[c] !== undefined ? m.by[c] : m.c30, gap = tot - (cut || 0);
      if (!best || gap > best.gap) best = { c, raw, cut, gap, tot: Math.round(tot * 100) / 100 };
    }
    return best;
  }
  /* trạng thái của một ngành đối với thí sinh */
  function chanceOf(S, u, m) {
    if (SY.cadet(u, m)) {                            // trường công an, quân đội: đúng giới tính, vùng tuyển, đạt sơ tuyển năm nay
      if (!SY.mine(S, m)) return { how: 'none', ok: false };
      const k = m.f === 'police' ? 'police' : 'army', s = S.edu.st; if (!s || s.k !== k || S.age - s.a > 1 || (k === 'police' && !S.edu.bca)) return { how: 'scr', k, ok: false };
    }
    if (SY.hsgOk(S) && SY.hsgFit(S.fl.hsg.s, u, m)) return { how: 'direct', ok: true };
    if (SY.hol(u)) {                                 // trường tự xét hồ sơ và phỏng vấn: phải nộp hồ sơ trước
      const o = SY.holApp(S, u); return !o ? { how: 'apply', ok: null } : o.ok && u.maj[o.m] === m ? { how: 'offer', ok: true, sch: o.sch, live: o.live } : { how: 'no', ok: false, bad: !o.ok };
    }
    if (m.c30 === null || m.c30 === undefined) {
      const p = 1 / (1 + Math.exp(-((S.st.iq - (u.hard || 74)) / 7 + (S.fl.ielts ? (S.fl.ielts - 6.5) * 0.9 : -1.2) + (S.fl.act || 0) * 0.35)));
      return { how: 'file', p, ok: null };
    }
    const b = bestCombo(S, m);
    if (!b) return { how: 'none', ok: false };
    return { how: 'score', b, ok: b.tot + 1e-9 >= b.cut, gap: Math.round((b.tot - b.cut) * 100) / 100 };
  }
  /* Xét tuyển: đỗ nguyện vọng cao nhất đủ điều kiện, đúng cách hệ thống của Bộ GD&ĐT lọc nguyện vọng */
  function submitWishes(S, list) {
    const D = SY.D, res = [];
    let hit = null, teach = 0;
    for (const w of list.slice(0, REG.maxWish)) {
      const u = D.uni[w.u], m = u.maj[w.m];
      if (m.f === 'education' && ++teach > REG.maxTeach) continue;
      const c = chanceOf(S, u, m);
      const ok = c.how === 'file' ? chance(S, c.p) : !!c.ok;
      res.push({ u: w.u, m: w.m, ok: !!ok, how: c.how, tot: c.b ? c.b.tot : null, cb: c.b ? c.b.c : null });
      if (ok && !hit) hit = { u: w.u, m: w.m, sch: c.sch, live: c.live };
    }
    S.edu.wish = { list: res, hit };
    if (hit) enrol(S, hit.u, hit.m, hit.sch, hit.live);
    else {
      S.st.joy = clamp(S.st.joy - 12);
      log(S, X('Bạn trượt cả {n} nguyện vọng.', 'None of your {n} wishes comes through.', { n: res.length }), 'edu');
    }
    return S.edu.wish;
  }
  /* học phí niêm yết; phần trường hỗ trợ và học bổng tính riêng ở u.sch */
  const tuit = m => m.t ? Math.round((m.t[0] + m.t[1]) / 2) : null;
  function enrol(S, ui, mi, sch, live) {
    const D = SY.D, u = D.uni[ui], m = u.maj[mi], g = SY.G(S);
    const free = SY.cadet(u, m), teach = m.f === 'education' && u.ty === 'public';
    S.edu.uni = { u: ui, m: mi, y: 0, len: Math.ceil(m.y || 4), gs: [], sch: sch || 0, free: free || teach, stip: teach ? 3.63e6 * 10 : 0, pt: 0 };
    if (live) S.edu.uni.live = 1;
    if (!free && SY.stemOk(S, m)) S.edu.uni.stem = SY.stemPay(m, 'dh');
    S.edu.lv = 'uni';
    if (u.prov !== undefined && u.prov !== null && u.prov !== S.me.p) { S.me.p = u.prov; S.fl.moved = 1; }
    g.fx({ joy: 10, rep: 2 });
    const e = S.edu.exam, w = S.edu.wish && S.edu.wish.list.find(x => x.u === ui && x.m === mi);
    log(S, w && w.how === 'direct' ? X('Nhờ giải {k} học sinh giỏi quốc gia môn {s}, bạn được tuyển thẳng vào ngành {m}, {u}.', 'Your {k} prize in the national {s} olympiad gives you direct entry to {m} at {u}.', { k: SY.PRIZE[S.fl.hsg.g], s: SY.low(SY.sname(S.fl.hsg.s)), m: [m.vi, m.en], u: [u.vi, u.en] }) : X('Bạn trúng tuyển ngành {m}, {u}.', 'You are admitted to {m} at {u}.', { m: [m.vi, m.en], u: [u.vi, u.en] }), 'edu',
      { k: 'admit', u: ui, m: mi, tot: w ? w.tot : null, cb: w ? w.cb : null, how: w ? w.how : 'file', sch: sch || 0 });
    if (S.edu.uni.stem) log(S, X('Ngành của bạn thuộc diện học bổng STEM: {v} một tháng, mười tháng một năm.', 'Your major comes with the STEM scholarship: {v} a month, ten months a year.', { v: M(S.edu.uni.stem) }), 'edu');
    if (free) log(S, X('Học viên không đóng học phí, được lo ăn ở, quân trang và nhận phụ cấp {v} một tháng ở năm đầu.', 'Cadets pay no tuition, get food, lodging and uniforms, and receive {v} a month in the first year.', { v: M(SY.cadetPay(0)) }), 'edu');
    if (sch >= 1) g.ach('hocbong');
    /* gia đình lo được bao nhiêu? */
    const need = uniCost(S), cap = famCap(S);
    if (need - cap > 8e6 && !S.edu.uni.free) SY.enqueue(S, 'm_vay', { need, cap });
  }
  const famCap = S => { const g = SY.G(S); return g.parent() ? S.fam.inc * 12 * [0.2, 0.24, 0.3, 0.38, 0.5, 0.55, 0.6, 0.6][S.fam.q - 1] : 0; };
  function stuLiving(S) {
    const p = SY.prov(S);
    const b = p.big ? ECO.stuBudget[0] : p.city ? ECO.stuBudget[1] : ECO.stuBudget[2];
    return Math.round(b * 12 * (S.me.p === S.me.bp && SY.G(S).parent() ? 0.4 : 1) * (S.fl.ktx ? 0.82 : 1));
  }
  /* phần học phí không phải đóng: học bổng, hoặc mức trường hỗ trợ mọi sinh viên */
  const schOf = u => Math.max(u.sch || 0, (SY.hol(SY.D.uni[u.u]) || { base: 0 }).base);
  SY.schOf = schOf;
  function uniCost(S) {
    if (SY.isCadet(S)) return 0;                     // nhà trường lo học phí, ăn ở, quân trang
    const u = S.edu.uni, m = SY.D.uni[u.u].maj[u.m];
    return (u.free ? 0 : Math.round((tuit(m) || 25e6) * (1 - schOf(u)))) + (u.live ? 0 : stuLiving(S)) - (u.stip || 0) - SY.stemYear(u);
  }
  Object.assign(SY, { sitExam, bestCombo, chanceOf, submitWishes, enrol, uniCost, famCap, tuit, priority });

  function rankOf(gpa) {
    return gpa >= 3.6 ? ['Xuất sắc', 'Excellent (highest honours)'] : gpa >= 3.2 ? ['Giỏi', 'Very good'] : gpa >= 2.5 ? ['Khá', 'Good'] : ['Trung bình', 'Average'];
  }
  SY.rankOf = rankOf;
  Object.assign(SY, { uniYear, pgYear });
  SY.gpa = u => u.gs.length ? u.gs.reduce((a, b) => a + b, 0) / u.gs.length : 0;

  function uniYear(S, g) {
    const u = S.edu.uni, U = SY.D.uni[u.u], m = U.maj[u.m];
    const costs = uniCost(S), stem = SY.stemYear(u);
    u.y++;
    const hard = m.c30 ? clamp((m.c30 - 21) / 8, 0, 1) * 0.3 : 0.15;
    let gp = 2.72 + (S.st.iq - 62) / 30 * 0.8 - hard + [-0.4, 0, 0.3][S.eff] - u.pt * 0.1 + rn(S) * 0.17;
    gp = Math.round(clamp(gp, 0.6, 4) * 100) / 100;
    u.gs.push(gp);
    S.st.iq = clamp(S.st.iq + [-0.3, 0.3, 0.8][S.eff] + rn(S) * 0.4);
    S.eng = (S.eng || 0) + (S.eff === 2 ? 0.3 : 0.12);
    const cost = costs, fam = Math.max(0, Math.min(cost, famCap(S))), hourly = LAW.minHour[SY.prov(S).zone - 1];
    const pt = u.pt && !SY.isCadet(S) ? Math.round(hourly * 1.1 * [0, 12, 22][u.pt] * 46) : 0;
    let bal = fam + pt - cost, borrowed = 0;
    S.tot.edu += u.free ? 0 : Math.round((tuit(m) || 25e6) * (1 - schOf(u)));
    if (bal < 0) {
      if (S.cash > 0) { const t = Math.min(S.cash, -bal); S.cash -= t; bal += t; }
      if (bal < 0 && u.loan) { const cap = u.loan === 'stem' ? (tuit(m) || 25e6) + 60e6 : 40e6; borrowed = Math.min(-bal, cap); const ex = S.loans.find(l => l.k === u.loan); if (ex) { ex.bal += borrowed; ex.yrs = Math.max(ex.yrs, u.len); } else SY.borrow(S, u.loan, borrowed, u.len); bal += borrowed; }
      if (bal < -3e6) { S.st.joy = clamp(S.st.joy - 6); S.st.hp = clamp(S.st.hp - 2); u.short = (u.short || 0) + 1; }
    } else S.cash += Math.round(bal);
    const parts = { y: u.y, g: num(gp, 2), c: M(cost) }, cad = SY.isCadet(S) ? SY.cadetPay(u.y - 1) : 0;
    if (cad) S.cash += cad * 12;
    log(S, cad ? X('Hết năm {y} ở học viện: GPA {g}/4. Ăn ở, quân trang được lo hết, phụ cấp {v} một tháng.', 'Academy year {y} done: GPA {g}/4. Food, lodging and uniforms are covered, and you receive {v} a month.', Object.assign(parts, { v: M(cad) })) : borrowed > 1e6 ? X('Hết năm {y} đại học: GPA {g}/4. Cả năm tốn {c}, bạn vay {b}.', 'University year {y} done: GPA {g}/4. The year costs {c} and you borrow {b}.', Object.assign(parts, { b: M(borrowed) }))
      : X('Hết năm {y} đại học: GPA {g}/4. Cả năm tốn {c}.', 'University year {y} done: GPA {g}/4. The year costs {c}.', parts), 'edu');
    if (stem) u.stemGot = (u.stemGot || 0) + stem;
    if (u.stem && !u.gone && SY.gpa(u) < SY.D.stem.gpa) { u.gone = 1; log(S, ['GPA tích lũy dưới loại khá, học bổng STEM tạm dừng tới khi bạn kéo điểm lên.', 'Your overall GPA drops below "good", so the STEM scholarship stops until you raise it.'], 'edu'); } else if (u.gone && SY.gpa(u) >= SY.D.stem.gpa) u.gone = 0;
    const mer = SY.merit(S, gp);
    if (mer) { const v = Math.round((tuit(m) || 25e6) * mer); S.cash += v; u.mer = (u.mer || 0) + 1; g.fx({ joy: 5, rep: 1 }); log(S, X('Bạn vào nhóm 10% đầu ngành, nhận học bổng khuyến khích học tập {v}, bằng {k} lần học phí.', 'You are in the top 10% of your major and receive a merit scholarship of {v}, {k} times your tuition.', { v: M(v), k: num(mer) }), 'edu'); }
    SY.holYear(S, g);
    if (gp < 1.2) {
      u.warn = (u.warn || 0) + 1;
      if (u.warn >= 2) { SY.stemBack(S); S.edu.uni = null; S.edu.lv = 'done'; g.fx({ joy: -18, rep: -4 }); log(S, X('Bị cảnh báo học vụ hai lần liên tiếp, bạn bị buộc thôi học.', 'After two academic warnings in a row you are dismissed.'), 'edu'); return; }
      log(S, ['Bạn nhận cảnh báo học vụ.', 'You receive an academic warning.'], 'edu');
    } else u.warn = 0;
    if (u.short >= 2 && !u.loan && !u.free) { u.short = 0; SY.enqueue(S, 'm_thieutien'); }
    if (u.y >= u.len) graduate(S, g);
  }
  function graduate(S, g) {
    const u = S.edu.uni, U = SY.D.uni[u.u], m = U.maj[u.m], gp = Math.round(SY.gpa(u) * 100) / 100;
    if (gp < 2) { u.len++; if (u.len > (m.y || 4) + 3) { SY.stemBack(S); S.edu.uni = null; S.edu.lv = 'done'; log(S, ['Hết thời gian đào tạo tối đa, bạn rời trường không có bằng.', 'You run out of allowed time and leave without a degree.'], 'edu'); g.fx({ joy: -14 }); } else log(S, ['GPA dưới 2,0 nên bạn chưa được xét tốt nghiệp, phải học thêm một năm.', 'Below a 2.0 GPA you cannot graduate, so you stay another year.'], 'edu'); return; }
    const xl = rankOf(gp);
    S.edu.deg.push({ lv: 'dh', u: u.u, m: u.m, f: m.f, gpa: gp, xl, a: S.age, pr: SY.prestige(U, m) });
    S.edu.uni = null; S.edu.lv = 'done'; S.gradAge = S.age; S.fl.ktx = 0;
    g.fx({ joy: 12, rep: 3 });
    log(S, X('Bạn tốt nghiệp {m}, {u}, loại {x} (GPA {g}).', 'You graduate in {m} from {u}: {x} (GPA {g}).', { m: [m.vi, m.en], u: [U.vi, U.en], x: xl, g: num(gp, 2) }), 'edu', { k: 'grad', u: u.u, m: u.m, gpa: gp, xl });
    if (gp >= 3.6) g.ach('thukhoa');
    if (SY.cadet(U, m)) SY.enqueue(S, 'm_lucluong', { k: m.f === 'police' ? 'police' : 'army' });
    else if (!S.job) { SY.enqueue(S, 'aw_moi'); SY.enqueue(S, 'm_ratruong'); }
  }
  SY.prestige = (u, m) => m.c30 ? clamp((m.c30 - 15) / 14.5, 0, 1) : u.ty === 'private' ? 0.72 : 0.5;

  /* ---------- colleges ---------- */
  function vocYear(S, g) {
    const v = S.edu.voc; v.y++;
    S.st.iq = clamp(S.st.iq + 0.3);
    const cost = (v.t || 0) + stuLiving(S) * 0.85, fam = Math.min(cost, famCap(S));
    S.cash = Math.max(0, Math.round(S.cash + fam - cost));
    S.tot.edu += v.t || 0;
    log(S, X('Hết năm {y} ở trường nghề: tay nghề {k}.', 'Year {y} at college done: your hands are getting {k}.', { y: v.y, k: S.eff === 2 ? ['cứng hẳn lên', 'properly skilled'] : ['quen việc dần', 'used to the work'] }), 'edu');
    if (v.y >= v.len) {
      S.edu.deg.push({ lv: v.lv || 'cd', f: v.f, n: v.n, sn: v.sn, a: S.age, gpa: 2.8, pr: 0.35 });
      S.edu.voc = null; S.gradAge = S.age;
      g.fx({ joy: 8, rep: 2 });
      log(S, X('Bạn tốt nghiệp {l} ngành {n}, {s}.', 'You earn a {l} in {n} from {s}.', { l: v.lv === 'tc' ? ['trung cấp', 'vocational certificate'] : ['cao đẳng', 'college diploma'], n: v.n, s: v.sn }), 'edu');
      if (v.lv === 'tc' && S.age < 18) S.edu.lv = 'out'; else S.edu.lv = 'done';
      if (!S.job) SY.enqueue(S, 'm_ratruong');
    }
  }
  function pgYear(S, g) {
    const p = S.edu.pg; p.y++;
    const fee = p.t === undefined ? 30e6 : p.t, st = SY.pgStipend(S, p);
    if (fee) g.pay(fee);
    S.st.iq = clamp(S.st.iq + 1.2); S.tot.edu += fee;
    if (st) log(S, X('Năm {y} {k}: học bổng cả năm {v}.', 'Year {y} of your {k} degree: {v} in scholarship for the year.', { y: p.y, k: p.lv === 'ts' ? ['tiến sĩ', 'doctoral'] : ['thạc sĩ', "master's"], v: M(st) }), 'edu');
    if (p.y >= p.len) {
      const d = S.edu.deg.find(x => x.lv === 'dh') || {};
      const ok = p.lv !== 'ts' || chance(S, clamp(0.25 + (S.st.iq - 60) / 50 + (S.eff - 1) * 0.15, 0.1, 0.95));
      if (!ok && p.len < 6) { p.len++; log(S, ['Luận án chưa đạt, bạn xin gia hạn thêm một năm.', 'Your thesis is not ready, so you ask for one more year.'], 'edu'); return; }
      S.edu.pg = null;
      if (!ok) { log(S, ['Hết hạn, bạn bỏ dở luận án tiến sĩ.', 'Time runs out and you abandon the doctorate.'], 'edu'); g.fx({ joy: -10 }); return; }
      S.edu.deg.push({ lv: p.lv, f: p.f || d.f, a: S.age, u: p.u, n: p.n });
      g.fx({ joy: 9, rep: p.lv === 'ts' ? 9 : 4 });
      log(S, X('Bạn bảo vệ thành công luận {k}. Từ nay trên danh thiếp có thêm chữ {t}.', 'You defend your {k}. Your card now says {t}.', { k: p.lv === 'ts' ? ['án tiến sĩ', 'doctoral thesis'] : ['văn thạc sĩ', "master's thesis"], t: p.lv === 'ts' ? ['TS.', 'Dr.'] : ['ThS.', 'MSc'] }), 'edu');
      if (p.lv === 'ts') g.ach('tiensi');
      if (p.ft && !S.job) { SY.enqueue(S, 'aw_moi'); SY.enqueue(S, 'm_ratruong'); }
    }
  }
  SY.topDeg = S => { const o = { tc: 1, cd: 2, dh: 3, ths: 4, ts: 5 }; return S.edu.deg.slice().sort((a, b) => o[b.lv] - o[a.lv])[0] || null; };
  SY.hasDeg = (S, lv) => { const o = { tc: 1, cd: 2, dh: 3, ths: 4, ts: 5 }; return S.edu.deg.some(d => o[d.lv] >= o[lv]); };
  SY.degName = d => ({ tc: ['Trung cấp', 'Vocational certificate'], cd: ['Cao đẳng', 'College diploma'], dh: ['Đại học', "Bachelor's degree"], ths: ['Thạc sĩ', "Master's degree"], ts: ['Tiến sĩ', 'Doctorate'] })[d.lv];
})(globalThis.SY = globalThis.SY || {});
