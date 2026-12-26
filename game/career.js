/* Sơ Yếu Lý Lịch: the career ladder outside the civil service. Companies: eight rungs, trainee to chief executive.
   Public schools, hospitals, institutes and media: leadership posts with a coefficient. Civil servants are in state.js, officers in officer.js. */
(function (SY) {
  'use strict';
  const { clamp, rnd, chance, X, M, log, num, law, LAW, LVS, lvOf } = SY, T = 1e6, r1 = v => Math.round(v / 1e5) * 1e5, P0 = v => v < 0.095 ? num(v * 100, 1).map(x => x + '%') : Math.round(v * 100) + '%';

  /* ---------- names of the rungs ---------- */
  const TOP = [['Phó tổng giám đốc', 'Deputy chief executive'], ['Tổng giám đốc', 'Chief executive']];
  const HOSP = [['Phó giám đốc bệnh viện', 'Deputy hospital director'], ['Giám đốc bệnh viện', 'Hospital director']];
  const TRACK = {
    office: { n: [['Nhân viên mới', 'Entry level'], ['Nhân viên', 'Associate'], ['Nhân viên kinh nghiệm', 'Experienced'], ['Trưởng nhóm', 'Team lead'], ['Trưởng phòng', 'Department head'], ['Giám đốc bộ phận', 'Division director'], ...TOP] },
    hand: { n: [['Học việc', 'Trainee'], ['Thợ', 'Worker'], ['Thợ lành nghề', 'Skilled worker'], ['Tổ trưởng', 'Crew leader'], ['Quản đốc', 'Foreman'], ['Giám đốc nhà máy', 'Plant director'], ...TOP],
      o: ['factory_worker', 'garment_worker', 'welder', 'electrician', 'construction_worker', 'general_labourer', 'warehouse_staff', 'auto_technician'] },
    shop: { n: [['Thử việc', 'On probation'], ['Nhân viên', 'Staff member'], ['Nhân viên lâu năm', 'Long-serving staff'], ['Trưởng nhóm', 'Team lead'], ['Quản lý', 'Manager'], ['Giám đốc khu vực', 'Regional director'], ...TOP],
      o: ['cleaner', 'security_guard', 'domestic_worker', 'insurance_advisor', 'sales', 'customer_service', 'retail_staff', 'real_estate_broker', 'content_creator', 'hotel_receptionist', 'barista_waiter', 'hairdresser', 'truck_driver', 'flight_attendant'] },
    /* own: tên bậc đã nói rõ nghề, không cần ghép thêm tên nghề */
    chef: { own: 1, n: [['Phụ bếp', 'Kitchen hand'], ['Đầu bếp', 'Cook'], ['Đầu bếp lâu năm', 'Senior cook'], ['Bếp phó', 'Sous chef'], ['Bếp trưởng', 'Head chef'], ['Giám đốc ẩm thực', 'Food and beverage director'], ...TOP], o: ['chef'] },
    pilot: { own: 1, n: [['Cơ phó mới', 'New first officer'], ['Cơ phó', 'First officer'], ['Cơ phó lâu năm', 'Senior first officer'], ['Cơ trưởng', 'Captain'], ['Cơ trưởng giáo viên', 'Training captain'], ['Giám đốc khai thác bay', 'Director of flight operations'], ...TOP], o: ['pilot'] },
    sea: { own: 1, n: [['Thủy thủ tập sự', 'Trainee seafarer'], ['Thủy thủ', 'Seafarer'], ['Sĩ quan boong', 'Deck officer'], ['Đại phó', 'Chief mate'], ['Thuyền trưởng', 'Ship captain'], ['Giám đốc đội tàu', 'Fleet director'], ...TOP], o: ['seafarer'] },
    audit: { own: 1, n: [['Trợ lý kiểm toán', 'Audit assistant'], ['Kiểm toán viên', 'Auditor'], ['Kiểm toán viên chính', 'Senior auditor'], ['Trưởng nhóm kiểm toán', 'Audit team lead'], ['Chủ nhiệm kiểm toán', 'Audit manager'], ['Giám đốc kiểm toán', 'Audit director'], ...TOP], o: ['auditor'] },
    doc: { n: [['Mới vào nghề', 'Newly qualified'], ['Chính thức', 'Full member'], ['Lâu năm', 'Experienced'], ['Phó trưởng khoa', 'Deputy head of department'], ['Trưởng khoa', 'Head of department'], ['Giám đốc chuyên môn', 'Medical director'], ...HOSP], o: ['doctor', 'dentist'] },
    care: { n: [['Mới vào nghề', 'Newly qualified'], ['Chính thức', 'Full member'], ['Lâu năm', 'Experienced'], ['Trưởng nhóm', 'Team lead'], ['Trưởng bộ phận', 'Head of unit'], ['Giám đốc chuyên môn', 'Clinical director'], ...HOSP], o: ['nurse', 'pharmacist', 'medical_technician', 'physiotherapist'] },
    teach: { n: [['Mới vào nghề', 'Newly qualified'], ['Chính thức', 'Full member'], ['Lâu năm', 'Experienced'], ['Tổ trưởng chuyên môn', 'Head of subject'], ['Phó hiệu trưởng', 'Deputy head teacher'], ['Hiệu trưởng', 'Head teacher'], ['Phó giám đốc hệ thống trường', 'Deputy director of the school group'], ['Giám đốc hệ thống trường', 'Director of the school group']], o: ['private_teacher', 'english_teacher'] }
  };
  const trackOf = o => Object.keys(TRACK).find(k => TRACK[k].o && TRACK[k].o.includes(o.id)) || 'office';
  SY.TRACK = TRACK; SY.LVTOP = 7;
  SY.lvName = (o, lv) => TRACK[trackOf(o)].n[lv];
  /* chức danh đầy đủ: "Kỹ sư phần mềm, trưởng nhóm"; từ giám đốc trở lên chỉ còn chức vụ */
  SY.corpTitle = function (o, lv) {
    const n = SY.lvName(o, lv), k = trackOf(o); if (TRACK[k].own || lv > 4) return n; if (!lv || lv === 1) return [o.vi, o.en];
    return [o.vi + ', ' + n[0].toLowerCase(), o.en + ', ' + n[1].toLowerCase()];
  };

  /* ---------- pay of the three top rungs ---------- */
  /* CareerLink 2026: giám đốc chi nhánh 40 đến 80 triệu, giám đốc chức năng 60 đến 150, tổng giám đốc công ty dưới 200 người 80 đến 200, tập đoàn 200 đến 500.
     Navigos 2026: giám đốc tài chính công ty lớn 130 đến 350. Doanh nghiệp có vốn nhà nước để ở nhóm nhỏ vì lương người quản lý bị khống chế (ước tính). */
  const EXE = [[[40, 80], [60, 150], [80, 200]], [[80, 150], [130, 350], [200, 500]]];
  const bigE = e => { const x = e === null || e === undefined ? null : SY.D.emp[e]; return !!x && x.k !== 'soe' && (x.rp || 1) > 1; };
  SY.exeRange = function (o, lv, e) {
    const b = EXE[bigE(e) ? 1 : 0][lv - 5], A = k => (o.pay[LVS[k]] || [0, 0]).map(v => v * SY.adK(o, k)), a4 = A(4), a3 = A(3), up = [1.15, 1.35, 1.6][lv - 5], q = SY.PAYK;
    /* số khảo sát đã gồm thưởng chia theo tháng nên nhân cùng hệ số với tin tuyển; không bao giờ thấp hơn cấp dưới */
    return [0, 1].map(i => Math.max(b[i] * T * q, Math.max(a4[i], a3[i]) * up));
  };
  /* khoảng lương trước thuế của một nấc ở nơi đang làm */
  SY.rungPay = function (S, lv) {
    const j = S.job, o = SY.D.occ[j.o], x = lv > 4 ? { r: SY.exeRange(o, lv, j.e) } : SY.payRange(o, lv); if (!x) return null;
    const k = SY.adK(o, lv) * SY.payK(SY.prov(S)); return x.r.map(v => Math.round(v * k / 5e5) * 5e5);
  };

  /* ---------- who may go up, and how likely ---------- */
  const corp = SY.isCorp = S => !!S.job && ['private', 'fdi', 'soe'].includes(S.job.k);
  const YRS = [0, 1, 3, 7, 12, 14, 17, 20], PERF = [0, 42, 47, 53, 62, 64, 67, 70], REPN = [0, 0, 0, 0, 0, 52, 58, 64], STAY = [0, 0, 0, 0, 0, 2, 3, 3];
  const UPK = [0, 1, 1, 0.5, 0.3, 0.2, 0.1, 0.04];   // phần cộng thêm từ việc khó, kèm người, khóa học: ghế càng cao càng ít tác dụng
  const since = j => j.ly === undefined ? j.y : j.ly;
  const mgr = S => !!S.fl.mgr || S.edu.deg.some(d => ['ths', 'ts'].includes(d.lv) && ['business', 'finance'].includes(d.f));
  const uniDeg = S => S.edu.deg.some(d => ['dh', 'ths', 'ts'].includes(d.lv));
  const add = (l, ok, vi, en, p) => l.push({ ok: !!ok, t: X(vi, en, p || {}) });
  /* nấc kế tiếp trong công ty: { to, c: điều kiện, p: khả năng mỗi năm }, null khi đã ở nấc cuối */
  SY.corpNext = function (S) {
    if (!corp(S)) return null; const j = S.job, o = SY.D.occ[j.o], to = j.lv + 1, c = [], xp = S.xp[o.id] || 0, pf = Math.round(j.perf === undefined ? 55 : j.perf);
    if (to > 7 || (to < 5 ? !o.pay[LVS[to]] : !o.pay.manager)) return null;
    add(c, xp >= YRS[to], 'Đủ {n} năm trong nghề', '{n} years in the trade', { n: YRS[to] }); add(c, (j.perf === undefined ? 55 : j.perf) >= PERF[to], 'Kết quả công việc từ {n} (đang là {v})', 'Performance of {n} or more (now {v})', { n: PERF[to], v: pf });
    if (to > 4) {
      add(c, j.e !== null && j.e !== undefined, 'Làm ở doanh nghiệp có bộ máy quản lý, không phải cơ sở nhỏ ở địa phương', 'Working for a company with a management structure, not a small local business');
      add(c, since(j) >= STAY[to], 'Giữ cấp hiện tại đủ {n} năm', '{n} years at the current level', { n: STAY[to] }); add(c, S.st.rep >= REPN[to], 'Uy tín từ {n}', 'Standing of {n} or more', { n: REPN[to] });
      add(c, mgr(S), 'Đã học khóa quản lý, hoặc có bằng thạc sĩ kinh tế', "A management course, or a master's in business or finance"); if (to > 5) add(c, uniDeg(S), 'Có bằng đại học', 'A university degree');
      add(c, !S.fl.record, 'Không có án tích', 'No criminal record');
    }
    const base = [0, 0.7, 0.3, 0.1, clamp(0.035 + (S.st.rep - 50) / 700 + (j.perf - 62) / 700, 0.01, 0.12), 0.04, 0.022, bigE(j.e) ? 0.008 : 0.012][to];
    return { to, t: SY.lvName(o, to), c, ok: c.every(x => x.ok), p: clamp((to > 4 ? base * clamp(1 + (S.st.rep - 60) / 50 + (j.perf - 66) / 50, 0.3, 1.7) : base) + (j.up || 0) * UPK[to], 0.003, 0.9) };
  };

  /* ---------- leadership posts in public units ---------- */
  /* hs: hệ số phụ cấp chức vụ. Trường học: Thông tư 33/2005/TT-BGDĐT, trường hạng I. Bệnh viện: Thông tư 06/2024/TT-BYT, bệnh viện hạng I. est: ước tính */
  const DOCS = [['Phó trưởng khoa', 'Deputy head of department', 0.5], ['Trưởng khoa', 'Head of department', 0.6], ['Phó giám đốc bệnh viện', 'Deputy hospital director', 0.8], ['Giám đốc bệnh viện', 'Hospital director', 1]];
  const school = (a, b, c) => ({ r: [['Tổ trưởng chuyên môn', 'Head of subject', a], ['Phó hiệu trưởng', 'Deputy head teacher', b], ['Hiệu trưởng', 'Head teacher', c]] });
  const UNI = [['Trưởng bộ môn', 'Head of section', 0.4], ['Trưởng khoa', 'Dean', 0.5], ['Phó hiệu trưởng', 'Vice rector', 0.8], ['Hiệu trưởng', 'Rector', 1]];
  const UL = SY.UL = {
    gv_th: school(0.2, 0.4, 0.5), gv_cs: school(0.2, 0.45, 0.55), gv_pt: school(0.25, 0.55, 0.7), bs: { r: DOCS },
    ds: { r: [['Phó trưởng khoa dược', 'Deputy head of pharmacy', 0.5], ['Trưởng khoa dược', 'Head of pharmacy', 0.6]] }, dd: { r: [['Điều dưỡng trưởng khoa', 'Head nurse', 0.5], ['Trưởng phòng điều dưỡng', 'Director of nursing', 0.6]] },
    gvdh: { r: UNI, ts: 2 }, gvtu: { r: UNI, ts: 2, est: 1 },
    ncv: { r: [['Phó trưởng phòng nghiên cứu', 'Deputy head of laboratory', 0.4], ['Trưởng phòng nghiên cứu', 'Head of laboratory', 0.6], ['Phó viện trưởng', 'Deputy institute director', 0.8], ['Viện trưởng', 'Institute director', 1]], ts: 3, est: 1 },
    pv: { r: [['Phó trưởng phòng', 'Deputy desk head', 0.3], ['Trưởng phòng', 'Desk head', 0.4], ['Phó tổng biên tập', 'Deputy editor-in-chief', 0.6], ['Tổng biên tập', 'Editor-in-chief', 0.8]], est: 1 }
  };
  const TUK = [0, 0.1, 0.2, 0.5, 0.9];   // trường tư: phần cộng thêm vào lương hợp đồng, ước tính
  SY.isUnit = S => !!S.job && S.job.k === 'unit' && S.job.hs !== undefined && !!UL[S.job.u];
  SY.chName = (u, n) => UL[u].r[n - 1].slice(0, 2);
  SY.chPC = j => j.ch && UL[j.u] && j.u !== 'gvtu' ? UL[j.u].r[j.ch - 1][2] : 0; SY.chTu = j => j.u === 'gvtu' ? TUK[j.ch || 0] : 0;
  const UY = [0, 5, 10, 14, 18], UR = [0, 50, 56, 62, 67], UP = [0, 0.11, 0.025, 0.009, 0.007], UPU = [0, 0.4, 0.08, 0.02, 0.02];
  SY.unitNext = function (S) {
    if (!SY.isUnit(S)) return null; const j = S.job, L = UL[j.u], to = (j.ch || 0) + 1, c = [], xp = S.xp[SY.UNIT[j.u].occ] || 0, rt = j.rate || [];
    if (to > L.r.length) return null; const y = to > 1 && L.r.length === 3 ? UY[to] + 1 : UY[to];
    add(c, xp >= y, 'Đủ {n} năm trong nghề', '{n} years in the profession', { n: y }); add(c, rt.length > 1 && rt.slice(-2).every(x => x >= 3), 'Hai năm liền xếp loại tốt trở lên', 'Rated good or better two years running');
    add(c, S.st.rep >= UR[to], 'Uy tín từ {n}', 'Standing of {n} or more', { n: UR[to] });
    if (to > 1) { add(c, (j.chy || 0) >= 3, 'Giữ chức vụ hiện tại đủ 3 năm', 'Three years in the current post'); add(c, mgr(S), 'Đã học lớp bồi dưỡng quản lý', 'A management course'); }
    if (L.ts && to >= L.ts) add(c, S.edu.deg.some(d => d.lv === 'ts'), 'Có bằng tiến sĩ', 'A doctorate');
    if (to > 1) add(c, S.age <= LAW.retire[S.me.sex] - 5, 'Còn ít nhất 5 năm trước tuổi nghỉ hưu', 'At least five years left before retirement');
    add(c, !j.disc && !S.fl.record, 'Không bị kỷ luật, không có án tích', 'No discipline and no criminal record');
    return { to, unit: 1, t: SY.chName(j.u, to), c, ok: c.every(x => x.ok), p: clamp(UP[to] * clamp(1 + (S.st.rep - 58) / 45 + ((j.perf || 55) - 58) / 50, 0.3, 1.7) + (j.up || 0) * UPU[to], 0.003, 0.9) };
  };
  SY.oddsT = v => { const x = P0(v); return Array.isArray(x) ? x : [x, x]; };
  SY.rungNext = S => corp(S) ? SY.corpNext(S) : SY.unitNext(S);

  /* ---------- going up ---------- */
  SY.rise = function (S, to) {
    const j = S.job, g = SY.G(S); if (!j) return null; const was = S.d; let t;
    if (corp(S)) {
      const o = SY.D.occ[j.o], x = to > 4 ? { r: SY.exeRange(o, to, j.e) } : SY.payRange(o, to), want = (x.r[0] + (x.r[1] - x.r[0]) * (0.1 + rnd(S) * 0.3)) * SY.adK(o, to) * SY.payK(SY.prov(S));
      j.lv = to; j.ly = 0; j.up = 0; (S.top = S.top || {})[o.id] = Math.max(S.top[o.id] || 0, to); j.gross = r1(Math.max(j.gross * (to > 4 ? 1.2 : 1.1), want));
      t = X('Bạn được thăng chức ở {e}: {l}. Lương mới {g} một tháng.', 'You are promoted at {e}: {l}. New salary: {g} a month.', { e: SY.empName(j), l: SY.lvName(o, to), g: M(j.gross) });
      g.fx({ joy: to > 4 ? 9 : 7, rep: to > 4 ? 5 : 3 }); S.d = was; log(S, t, 'work', { k: 'pay', s: law.payslip(SY.payOf(S).p), o: j.o, e: j.e });
      if (to >= 4) g.ach('quanly'); if (to >= 5) g.ach('giamdoc'); if (to === 7) g.ach('tgd');
    } else {
      const v0 = SY.grossMonth(S); j.ch = to; j.chy = 0; j.up = 0; const v = SY.grossMonth(S), h = SY.chPC(j), last = to === UL[j.u].r.length;
      t = X('Bạn được bổ nhiệm ở {n}: {l}.{h} Lương mới {g} một tháng.', 'You are appointed at {n}: {l}.{h} New salary: {g} a month.', { n: j.n, l: SY.chName(j.u, to), g: M(Math.max(v, v0)), h: h ? X(' Phụ cấp chức vụ hệ số {k}.', ' Post allowance coefficient {k}.', { k: num(h, 2) }) : ['', ''] });
      g.fx({ joy: 7, rep: 5 }); S.d = was; log(S, t, 'work', { k: 'pay', s: law.payslip(SY.payOf(S).p), n: j.n, civ: 1 });
      if (to >= 2) g.ach('quanly'); if (last && to >= 3) g.ach('dungdau');
    }
    return t;
  };
  /* mỗi năm: hội đủ điều kiện thì có thể được cất nhắc. Từ giám đốc trở lên, và mọi chức vụ ở đơn vị công, bạn được hỏi trước */
  SY.climb = function (S) {
    const j = S.job; if (!j) return; j.ly = since(j) + (j.ly === undefined ? 0 : 1); if (j.ch) j.chy = (j.chy || 0) + 1;
    const n = SY.rungNext(S); if (!n || !n.ok || (j.no || 0) > S.age) return;
    if (!chance(S, n.p)) return;
    if (corp(S) && n.to < 5) SY.rise(S, n.to); else SY.enqueue(S, 'm_thangchuc', { to: n.to, t: n.t });
  };

  /* ---------- what you can do about it: each once a year ---------- */
  const COST = 15 * T;                 // học phí khóa quản lý: ước tính
  const leadP = S => clamp(0.45 + (S.st.iq - 60) / 120 + ((S.job.perf || 55) - 55) / 150, 0.15, 0.85);
  SY.rungActs = function (S) {
    if (!corp(S) && !SY.isUnit(S)) return []; const j = S.job, y = S.yr, a = [], n = SY.rungNext(S), hi = (corp(S) ? j.lv : (j.ch || 0) + 2) >= 1;
    if (n) a.push({ id: 'ask', l: corp(S) ? X('Đề nghị lên {t}', 'Ask to become {t}', { t: SY.low(n.t) }) : X('Xin được xem xét bổ nhiệm {t}', 'Ask to be considered for {t}', { t: SY.low(n.t) }), s: n.ok ? X('Khả năng khoảng {p} (thông số trò chơi). Bị từ chối thì hơi buồn', 'About {p} (game setting). A refusal stings a little', { p: P0(n.p) }) : ['Chưa đủ điều kiện, xem danh sách bên dưới', 'Not eligible yet, see the list below'], off: !n.ok || !!y.rask });
    if (hi) a.push({ id: 'lead', l: ['Nhận phụ trách một việc khó', 'Take charge of a hard project'], s: X('Thành công {p} (thông số trò chơi). Được thì kết quả và cơ hội thăng chức tăng, hỏng thì giảm', 'Success {p} (game setting). It lifts your performance and your chance of promotion, or dents them', { p: P0(leadP(S)) }), off: !!y.rlead });
    if (hi) a.push({ id: 'mentor', l: ['Kèm người mới', 'Mentor a newcomer'], s: ['Uy tín và cơ hội thăng chức tăng nhẹ, mất thời gian', 'A little more standing and a better chance of promotion, at a cost in time'], off: !!y.rmen });
    if (!mgr(S) && (corp(S) ? j.lv >= 2 : (S.xp[SY.UNIT[j.u].occ] || 0) >= 3)) a.push({ id: 'course', l: X('Học khóa quản lý, {v}', 'Take a management course, {v}', { v: M(COST) }), s: corp(S) ? ['Cần có để lên giám đốc. Học phí là ước tính', 'Needed to become a director. The fee is an estimate'] : ['Cần có để lên cấp phó trở lên. Học phí là ước tính', 'Needed for the higher posts. The fee is an estimate'], off: S.cash < COST });
    return a;
  };
  SY.doRung = function (S, id) {
    const x = SY.rungActs(S).find(a => a.id === id); if (!x || x.off || S.q.length) return null;
    const j = S.job, g = SY.G(S), up = v => { j.up = clamp((j.up || 0) + v, 0, 0.15); }; let t; S.d = {};
    if (id === 'ask') {
      S.yr.rask = 1; const n = SY.rungNext(S);
      if (chance(S, n.p)) { S.d = null; return { t: SY.rise(S, n.to) }; }
      g.fx({ joy: -4 }); t = corp(S) ? ['Sếp ghi nhận nguyện vọng và hẹn năm sau. Bạn ghi nhận câu đó.', 'Your boss notes the request and says next year. You note that sentence.'] : ['Chức vụ chưa có chỗ trống, hoặc đã có người khác. Hồ sơ của bạn được giữ lại.', 'There is no vacancy, or someone else has it. Your file is kept.'];
    } else if (id === 'lead') {
      S.yr.rlead = 1;
      if (chance(S, leadP(S))) { g.fx({ joy: 2, rep: 2, hp: -2 }); g.perf(7); up(0.04); t = ['Việc xong trước hạn hai ngày. Tên bạn được nhắc trong cuộc họp mà bạn không dự.', 'It is done two days early. Your name comes up in a meeting you are not in.']; }
      else { g.fx({ joy: -5, hp: -2 }); g.perf(-5); t = ['Việc trễ một tháng. Bạn viết báo cáo rút kinh nghiệm dài hơn cả bản kế hoạch.', 'It runs a month late. Your lessons-learned report is longer than the plan was.']; }
    } else if (id === 'mentor') { S.yr.rmen = 1; g.fx({ rep: 2, joy: 1 }); g.perf(-1); up(0.02); t = ['Người mới làm được việc sau ba tháng, và bắt chước cả cách bạn thở dài.', 'After three months the newcomer can do the job, and copies the way you sigh.']; }
    else { S.fl.mgr = 1; g.pay(COST); g.fx({ iq: 1, joy: -2 }); up(0.02); t = ['Bạn học xong khóa quản lý vào các tối cuối tuần, có chứng chỉ và một tập slide dày.', 'You finish the management course on weekend evenings, with a certificate and a thick pile of slides.']; }
    const d = S.d; S.d = null; log(S, t, 'work'); return { t, d };
  };
  /* mọi nấc của nghề đang làm, cho màn đường thăng tiến */
  SY.rungs = function (S) {
    const j = S.job; if (corp(S)) { const o = SY.D.occ[j.o]; return Array.from({ length: 8 }, (_, i) => ({ t: SY.lvName(o, i), on: i <= j.lv, now: i === j.lv, pay: SY.rungPay(S, i) })).filter((x, i) => i > 4 ? !!o.pay.manager : !!o.pay[LVS[i]]); }
    if (!SY.isUnit(S)) return []; const L = UL[j.u];
    return [{ t: SY.UNIT[j.u].t, on: true, now: !j.ch }].concat(L.r.map((r, i) => ({ t: [r[0], r[1]], on: i < (j.ch || 0), now: i + 1 === j.ch, hs: j.u === 'gvtu' ? 0 : r[2], pct: j.u === 'gvtu' ? TUK[i + 1] : 0, est: !!L.est })));
  };
})(globalThis.SY = globalThis.SY || {});
