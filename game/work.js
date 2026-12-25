/* Sơ Yếu Lý Lịch: work outside the state. Job board, pay, promotion, business, working abroad, retirement. */
(function (SY) {
  'use strict';
  const { clamp, rnd, ri, rn, chance, pick, wpick, X, M, log, num, law, LAW } = SY;
  const ECO = SY.ECO;

  const LVS = ['fresher', 'junior', 'middle', 'senior', 'manager'];
  const LVN = [['Nhân viên mới', 'Entry level'], ['Nhân viên', 'Associate'], ['Nhân viên kinh nghiệm', 'Experienced'], ['Trưởng nhóm', 'Senior, team lead'], ['Quản lý', 'Manager']];
  const HAND = [['Học việc', 'Trainee'], ['Thợ', 'Worker'], ['Thợ lành nghề', 'Skilled worker'], ['Tổ trưởng', 'Crew leader'], ['Quản đốc', 'Foreman']];
  const KIND = { private: ['Doanh nghiệp tư nhân', 'Private company'], fdi: ['Doanh nghiệp nước ngoài', 'Foreign-invested company'], soe: ['Doanh nghiệp có vốn nhà nước', 'State-invested company'], unit: ['Đơn vị sự nghiệp công lập', 'Public service unit'], civil: ['Cơ quan nhà nước', 'Government agency'], army: ['Quân đội nhân dân', "People's Army"], police: ['Công an nhân dân', "People's Public Security"], gig: ['Lao động tự do', 'Self-employed'] };
  Object.assign(SY, { LVS, LVN, KIND });
  SY.lvName = (o, lv) => (['none', 'thpt', 'vocational'].includes(o.ed) ? HAND : LVN)[lv];

  const lvOf = y => y < 1 ? 0 : y < 3 ? 1 : y < 7 ? 2 : y < 12 ? 3 : 4;
  SY.lvOf = lvOf;

  /* ---------- who can apply for what ---------- */
  SY.isDental = d => d.u !== undefined && d.m !== undefined && /Răng/.test(SY.D.uni[d.u].maj[d.m].vi);
  const MEDIC = ['doctor', 'dentist', 'nurse', 'medical_technician', 'physiotherapist'];
  SY.medEmp = e => /y tế|bệnh viện/.test(e.sec || '');
  function qualifies(S, o) {
    const E = S.edu, has = (lvs) => E.deg.some(d => lvs.includes(d.lv) && (!o.f.length || o.f.includes(d.f)));
    const any = (lvs) => E.deg.some(d => lvs.includes(d.lv));
    const xp = (S.xp[o.id] || 0) >= 2;
    switch (o.ed) {
      case 'none': return S.age >= 15;
      case 'thpt': return S.age >= 18 && (!!(E.exam && E.exam.pass) || any(['tc', 'cd', 'dh']) || xp);
      case 'vocational': return S.age >= 18 && (has(['tc', 'cd', 'dh']) || xp);
      case 'college': return has(['cd', 'dh', 'ths', 'ts']) || xp;
      case 'medical': return !!S.fl.lic && E.deg.some(d => d.f === 'medicine' && SY.isDental(d) === (o.id === 'dentist'));
      default: return o.f.length ? has(['dh', 'ths', 'ts']) : any(['dh', 'ths', 'ts']);
    }
  }
  SY.qualifies = qualifies;

  function range(o, lv) {
    for (let k = lv; k >= 0; k--) if (o.pay[LVS[k]]) return { r: o.pay[LVS[k]], lv: k };
    for (let k = lv; k < 5; k++) if (o.pay[LVS[k]]) return { r: o.pay[LVS[k]], lv: k };
    return null;
  }
  const NEAR = { it: ['electronics', 'science'], electronics: ['it', 'engineering'], finance: ['business'], business: ['finance', 'logistics'] };

  /* đang học toàn thời gian, tại ngũ hoặc ở nước ngoài thì không nhận việc trong nước */
  SY.canWork = S => S.alive && S.age >= 15 && !S.edu.uni && !S.edu.voc && !S.mil && !S.abroad && !S.jail && S.edu.lv !== 'high' && S.edu.lv !== 'sec';
  /* tin tuyển dụng thường ghi cao hơn lương thực trả: hệ số 0,85 là ước tính, chọn để lương trung vị gần với thống kê lao động */
  const PAYK = 0.78; SY.PAYK = PAYK;
  /* hệ số lương theo địa phương so với Hà Nội và TP.HCM, nơi lấy số liệu tuyển dụng (ước tính) */
  SY.payK = P => P.big ? 1 : P.city ? 0.82 : 0.7;
  /* Bảng tuyển dụng của năm */
  SY.makeBoard = function (S) {
    if (!SY.canWork(S)) return [];
    if (S.board && S.board.y === S.age) return S.board.l;
    const D = SY.D, out = [], occs = D.occ.filter(o => !o.off && o.id !== 'farmer' && qualifies(S, o));
    const deg = SY.topDeg(S), used = {};
    const wt = o => {
      let w = 1;
      if (deg && o.f.includes(deg.f)) w *= 9;
      if (S.xp[o.id]) w *= 6;
      if (deg && ['dh', 'ths', 'ts'].includes(deg.lv) && ['none', 'thpt'].includes(o.ed)) w *= 0.16;
      if (used[o.id]) w *= 0.25 / used[o.id];
      return w;
    };
    let guard = 0;
    while (out.length < 9 && guard++ < 80 && occs.length) {
      const o = wpick(S, occs, wt); if (!o) break;
      const emps = D.empBy[o.id] || [];
      const e = emps.length ? wpick(S, emps, i => { const x = D.emp[i]; if (x.k === 'unit' || (MEDIC.includes(o.id) && !SY.medEmp(x))) return 0; const here = x.prov === S.me.p, home = x.prov === S.me.bp; return (here ? 5 : home ? 3 : D.prov[x.prov] && D.prov[x.prov].big ? 1.6 : 0.6) * (out.some(b => b.e === i) ? 0.1 : 1); }) : null;
      const loc = e === null ? S.me.p : D.emp[e].prov;
      const P = D.prov[loc];
      const lv = Math.min(lvOf(S.xp[o.id] || 0), (S.top || {})[o.id] === undefined ? 1 : S.top[o.id]), rg = range(o, lv); if (!rg) { guard += 3; continue; }
      const [lo, hi] = rg.r, k = e === null ? 0.95 : { fdi: 1.05, private: 1, soe: 0.97 }[D.emp[e].k] || 1;
      const pr = deg && deg.pr !== undefined && lv <= 1 ? 0.94 + deg.pr * 0.14 : 1;
      const rp = e === null ? 1 : D.emp[e].rp || 1, est = (o.est || []).includes(rg.lv) || (e !== null && !!D.emp[e].gk) || rp !== 1;
      let gross = (lo + (hi - lo) * (0.05 + rnd(S) * 0.55)) * PAYK * k * pr * rp * (SY.payK(P));
      gross = Math.max(LAW.minWage[P.zone - 1] * (['none', 'thpt'].includes(o.ed) ? 1.02 : 1.12), gross);
      gross = Math.round(gross / 1e5) * 1e5;
      const diff = (gross / PAYK / pr / k / rp - lo) / Math.max(1, hi - lo);
      used[o.id] = (used[o.id] || 0) + 1;
      out.push({ o: D.occ.indexOf(o), e, prov: loc, lv: rg.lv, gross, est, rp, diff: clamp(diff, 0, 1), k: e === null ? 'private' : D.emp[e].k });
    }
    S.board = { y: S.age, l: out.sort((a, b) => b.gross - a.gross) };
    return S.board.l;
  };
  SY.jobOdds = function (S, b) {
    const o = SY.D.occ[b.o], deg = SY.topDeg(S);
    let p = 0.62 + (S.st.iq - 55) / 130 + (S.st.rep - 50) / 250 - b.diff * 0.32;
    if (deg && deg.gpa) p += (deg.gpa - 2.9) * 0.16;
    if (deg && deg.pr !== undefined && b.lv < 2) p += (deg.pr - 0.5) * 0.22;
    if (b.k === 'fdi') p += S.fl.ielts ? 0.06 : -0.09;
    if (b.k === 'soe') p -= 0.1;
    if (S.fl.intern && o.f.length) p += 0.08;
    if (S.fl.record) p -= 0.25;
    if (S.age > 45 && b.lv < 3) p -= 0.2;
    if (['none', 'thpt'].includes(o.ed)) p += 0.2;
    if (b.rp > 1) p -= (b.rp - 1) * 0.7;            // nơi có tiếng thì đông người nộp
    if (o.id === 'pilot') return clamp(p * 0.05, 0.005, 0.04);
    if (o.id === 'flight_attendant') p -= 0.35;
    return clamp(p, 0.05, 0.96);
  };
  SY.applyJob = function (S, i) {
    const b = SY.makeBoard(S)[i]; if (!b || b.done || S.q.length) return null;
    S.yr.app = (S.yr.app || 0) + 1; b.done = true;
    const o = SY.D.occ[b.o], en = SY.empName(b);
    if (!chance(S, SY.jobOdds(S, b))) {
      S.st.joy = clamp(S.st.joy - 2);
      const t = X('{e} từ chối hồ sơ {o} của bạn.', '{e} turns down your application for {o}.', { e: en, o: [o.vi, o.en] });
      log(S, t, 'work'); return { ok: false, t };
    }
    SY.takeJob(S, b);
    return { ok: true, t: S.log[S.log.length - 1].i.slice(-1)[0].t };
  };
  SY.empName = b => b.e === null || b.e === undefined ? ['một cơ sở địa phương', 'a local business'] : [SY.D.emp[b.e].n, SY.D.emp[b.e].en || SY.D.emp[b.e].n];

  SY.takeJob = function (S, b) {
    if (S.job) SY.leaveJob(S, 'switch');
    const o = SY.D.occ[b.o];
    S.job = { k: b.k, o: b.o, e: b.e, lv: b.lv, gross: b.gross, y: 0, perf: 55, prov: b.prov, bon: b.k === 'soe' ? 2.2 : b.k === 'fdi' ? 1.5 : 1.1 };
    if (o.gig) { S.job.k = 'gig'; S.job.bon = 0; }
    if (b.prov !== S.me.p) { S.me.p = b.prov; }
    if (S.me.p !== S.me.bp) S.fl.moved = 1;
    S.hist.push({ k: S.job.k, o: b.o, e: b.e, a: S.age, z: null });
    const p = SY.payOf(S), s = law.payslip(p.p);
    S.st.joy = clamp(S.st.joy + 6);
    log(S, X('Bạn vào làm {o} ở {e}, lương {g} một tháng trước thuế.', 'You start as a {o} at {e} on {g} a month before tax.', { o: [o.vi.toLowerCase(), o.en.toLowerCase()], e: SY.empName(b), g: M(b.gross) }), 'work', { k: 'pay', s, o: b.o, e: b.e });
  };

  /* ---------- pay ---------- */
  SY.deps = function (S) {
    const g = SY.G(S), sp = g.spouse, mine = S.job ? SY.grossMonth(S) : 0;
    let n = 0;
    if (!sp || !(sp.gross > mine)) n += g.kids.filter(c => c.age < 18 || (c.age < 22 && c.stu)).length;
    if (S.fl.depPar) n += S.rel.filter(r => r.alive && (r.role === 'father' || r.role === 'mother') && r.age >= 60).length;
    return n;
  };
  SY.grossMonth = function (S) {
    const j = S.job; if (!j) return 0;
    if (j.k === 'civil' || (j.k === 'unit' && j.hs !== undefined) || j.k === 'army' || j.k === 'police') { const p = SY.statePay(S).p; return p.si + p.extra + p.free; }
    return j.gross;
  };
  SY.payOf = function (S) {
    const j = S.job, z = SY.prov(S).zone;
    if (['civil', 'army', 'police'].includes(j.k) || (j.k === 'unit' && j.hs !== undefined)) return SY.statePay(S);
    if (j.k === 'gig') return { p: { si: 0, extra: 0, free: j.gross, zone: z, deps: 0, noSI: true }, bonus: 0 };
    return { p: { si: j.gross, extra: 0, free: 0, zone: z, deps: SY.deps(S) }, bonus: Math.round(j.gross * j.bon * (0.6 + (j.perf || 55) / 140)) };
  };
  SY.siAdd = function (S, base, yrs, un) {
    S.si.y += yrs; S.si.sum += base * yrs;
    if (un) { S.si.un += Math.round(12 * yrs); S.si.unBase = un; }
  };

  SY.workYear = function (S) {
    const g = SY.G(S);
    /* bảo hiểm xã hội tự nguyện: 22% mức thu nhập tự chọn, Nhà nước hỗ trợ 20% mức đóng tối thiểu, tối đa 10 năm */
    if (S.fl.vsi && !S.job && !S.biz && !S.ret && !S.mil) {
      const v = Math.round((S.fl.vsi * LAW.voluntary - ((S.fl.vsiY || 0) < 10 ? LAW.voluntaryMin * LAW.voluntary * LAW.voluntaryAid : 0)) * 12);
      S.cash -= v; S.tot.ins += v; S.fl.vsiY = (S.fl.vsiY || 0) + 1; SY.siAdd(S, S.fl.vsi, 1, 0);
    }
    if (S.jail) {
      if (--S.jail.left <= 0) { S.jail = null; g.fx({ joy: 12 }); S.d = null; log(S, ['Bạn chấp hành xong án phạt tù và trở về. Người nhà ra đón từ sáng sớm.', 'You finish your sentence and come home. Your family has been waiting since dawn.'], 'gov'); }
      else { g.fx({ joy: -6, hp: -2 }); S.d = null; log(S, ['Một năm trong trại giam. Bạn học đóng bàn ghế và đếm ngày.', 'A year in prison. You learn to make furniture and count days.'], 'gov'); return; }
    }
    if (S.mil) return milYear(S, g);
    if (S.abroad) return abroadYear(S, g);
    if (S.ret) { const v = S.ret.pen * 12; if (v) { S.cash += v; S.tot.pens += v; } }
    if (S.age >= LAW.socialAge && !(S.ret && S.ret.pen >= LAW.socialPension)) {
      const v = LAW.socialPension * 12; S.cash += v; S.tot.pens += v;
      if (!S.fl.social) { S.fl.social = S.age; log(S, X('Đủ 75 tuổi và không có lương hưu, bạn được nhận trợ cấp hưu trí xã hội {v} một tháng.', 'At 75 with no pension, you start to receive the social pension of {v} a month.', { v: M(LAW.socialPension) }), 'money'); }
    }
    if (S.biz) bizYear(S, g);
    const j = S.job; if (!j) { if (S.dole) S.dole = null; return; }
    /* lương của năm vừa qua */
    const P = SY.payOf(S), y = law.payYear(P.p, P.bonus);
    S.cash += y.net; S.tot.gross += y.gross; S.tot.tax += y.tax; S.tot.ins += y.ins; S.lastPay = { y, a: S.age };
    if (!P.p.noSI) SY.siAdd(S, y.month.base || Math.min(P.p.si, LAW.ref * 20), 1, P.p.bhtn === false ? 0 : y.month.baseTN);
    if (P.bonus > 0) log(S, X('Lương cả năm thực nhận {n}, trong đó thưởng Tết {b} trước thuế. Thuế thu nhập cá nhân: {t}.', 'Take-home for the year: {n}, including a {b} Tết bonus before tax. Personal income tax: {t}.', { n: M(y.net), b: M(P.bonus), t: M(y.tax) }), 'work');
    else log(S, X('Thu nhập cả năm thực nhận {n}. Thuế thu nhập cá nhân: {t}.', 'Take-home for the year: {n}. Personal income tax: {t}.', { n: M(y.net), t: M(y.tax) }), 'work');
    j.y++;
    j.perf = clamp((j.perf === undefined ? 55 : j.perf) * 0.72 + (52 + (S.st.iq - 58) * 0.35 + [-16, 0, 13][S.eff] + (S.st.joy - 55) * 0.12) * 0.28 + rn(S) * 5);
    if (['civil', 'army', 'police'].includes(j.k) || (j.k === 'unit' && j.hs !== undefined)) return SY.stateYear(S, g);

    const o = SY.D.occ[j.o], before = lvOf(S.xp[o.id] || 0);
    S.xp[o.id] = (S.xp[o.id] || 0) + 1; (S.top = S.top || {})[o.id] = Math.max(S.top[o.id] || 0, j.lv);
    const cap = lvOf(S.xp[o.id]);
    if (j.k === 'gig') { j.gross = Math.round(j.gross * (0.94 + rnd(S) * 0.13) / 1e5) * 1e5; return; }
    /* tăng lương thực tế */
    let r = -0.005 + (j.perf - 45) / 900 + rnd(S) * 0.02;
    const top = range(o, j.lv).r[1] * 0.95;
    if (j.gross > top) r = Math.min(r, 0);
    j.gross = Math.round(j.gross * (1 + r) / 1e5) * 1e5;
    /* thăng tiến */
    if (cap > j.lv && o.pay[LVS[j.lv + 1]]) {
      const need = [0, 42, 47, 53, 62][j.lv + 1];
      if (j.perf >= need && chance(S, [0, 0.7, 0.3, 0.1, clamp(0.035 + (S.st.rep - 50) / 700 + (j.perf - 62) / 700, 0.01, 0.12)][j.lv + 1])) {
        j.lv++; S.top[o.id] = Math.max(S.top[o.id], j.lv);
        const rg = range(o, j.lv).r, P2 = SY.prov(S), want = (rg[0] + (rg[1] - rg[0]) * (0.1 + rnd(S) * 0.3)) * PAYK * SY.payK(P2);
        j.gross = Math.round(Math.max(j.gross * 1.1, want) / 1e5) * 1e5;
        g.fx({ joy: 7, rep: 3 });
        log(S, X('Bạn được lên {l} {o} ở {e}. Lương mới: {g} một tháng.', 'You are promoted to {l} {o} at {e}. New salary: {g} a month.', { l: [SY.lvName(o, j.lv)[0].toLowerCase(), SY.lvName(o, j.lv)[1].toLowerCase()], o: [o.vi.toLowerCase(), o.en.toLowerCase()], e: SY.empName(j), g: M(j.gross) }), 'work', { k: 'pay', s: law.payslip(SY.payOf(S).p), o: j.o, e: j.e });
        if (j.lv === 4) g.ach('quanly');
      }
    }
    /* mất việc */
    const risk = { private: 0.022, fdi: 0.018, soe: 0.005 }[j.k] || 0.02;
    if (chance(S, risk + (j.perf < 28 ? 0.25 : 0) + (S.age > 50 ? 0.01 : 0))) {
      const fired = j.perf < 28;
      log(S, X(fired ? '{e} chấm dứt hợp đồng vì bạn không hoàn thành công việc.' : '{e} cắt giảm nhân sự và bạn có tên trong danh sách.', fired ? '{e} ends your contract for poor performance.' : '{e} cuts staff and your name is on the list.', { e: SY.empName(j) }), 'work');
      SY.leaveJob(S, fired ? 'fired' : 'laid');
      g.fx({ joy: -14, rep: fired ? -4 : 0 });
      return;
    }
    SY.retireCheck(S);
  };

  /* thôi việc và trợ cấp thất nghiệp */
  SY.leaveJob = function (S, why) {
    const j = S.job; if (!j) return;
    const h = S.hist[S.hist.length - 1]; if (h && h.z === null) h.z = S.age;
    S.job = null; S.lastJob = { k: j.k, o: j.o, a: S.age };
    if ((why === 'laid' || why === 'fired' || why === 'quit') && S.si.un >= 12 && !['civil', 'army', 'police'].includes(j.k)) {
      const d = law.dole(S.si.unBase || 0, S.si.un, SY.prov(S).zone);
      if (d.total > 0 && S.age < LAW.retire[S.me.sex]) {
        S.cash += d.total; S.si.un = 0;
        log(S, X('Trợ cấp thất nghiệp: {m} một tháng trong {n} tháng.', 'Unemployment benefit: {m} a month for {n} months.', { m: M(d.month), n: d.n }), 'money', { k: 'dole', d });
      }
    }
  };

  /* ---------- retirement ---------- */
  SY.retireCheck = function (S) {
    const lim = LAW.retire[S.me.sex];
    if (S.age >= lim && !S.ret && !(S.fl.workOn && S.age < S.fl.workOn + 3) && !S.q.some(q => q.id === 'm_nghihuu')) SY.enqueue(S, 'm_nghihuu');
  };
  SY.pensionCalc = function (S) {
    const y = Math.floor(S.si.y), avg = S.si.y ? S.si.sum / S.si.y : 0, rate = law.pensionRate(S.me.sex, y);
    const full = S.me.sex === 'F' ? 30 : 35, over = Math.max(0, y - full);
    return { y, avg: Math.round(avg), rate, pen: Math.round(avg * rate / 1e3) * 1e3, lump: Math.round(over * 0.5 * avg), once: Math.round(2 * avg * y) };
  };
  SY.retire = function (S, how) {
    const c = SY.pensionCalc(S), g = SY.G(S);
    if (S.job) SY.leaveJob(S, 'retire');
    if (how === 'once') {
      S.cash += c.once; S.ret = { pen: 0, a: S.age }; S.si = { y: 0, sum: 0, un: 0, unBase: 0 };
      log(S, X('Bạn rút bảo hiểm xã hội một lần, nhận {v}.', 'You withdraw your social insurance in one go: {v}.', { v: M(c.once) }), 'money');
    } else {
      S.ret = { pen: c.pen, rate: c.rate, avg: c.avg, y: c.y, a: S.age };
      if (c.lump) S.cash += c.lump;
      log(S, X('Bạn nghỉ hưu với {y} năm đóng bảo hiểm xã hội. Lương hưu: {p} một tháng.', 'You retire after {y} years of social insurance. Pension: {p} a month.', { y: c.y, p: M(c.pen) }), 'work', { k: 'pension', c });
      g.ach('luonghuu');
    }
    g.fx({ joy: 5 });
  };

  /* ---------- business ---------- */
  const BIZ = [
    { id: 'pho', t: ['Quán phở', 'Phở shop'], cap: 180e6, turn: 6.2, mar: 0.24, vat: 0.03, pit: 0.015, fail: 0.13 },
    { id: 'cafe', t: ['Quán cà phê', 'Coffee shop'], cap: 320e6, turn: 3.0, mar: 0.26, vat: 0.03, pit: 0.015, fail: 0.2 },
    { id: 'taphoa', t: ['Tạp hóa', 'Corner shop'], cap: 220e6, turn: 7.0, mar: 0.12, vat: 0.01, pit: 0.005, fail: 0.09 },
    { id: 'online', t: ['Shop thời trang trên sàn', 'Online fashion shop'], cap: 90e6, turn: 9.0, mar: 0.13, vat: 0.01, pit: 0.005, fail: 0.24 },
    { id: 'toc', t: ['Tiệm tóc', 'Hair salon'], cap: 150e6, turn: 3.4, mar: 0.38, vat: 0.05, pit: 0.02, fail: 0.14 },
    { id: 'homestay', t: ['Homestay', 'Homestay'], cap: 900e6, turn: 0.75, mar: 0.42, vat: 0.05, pit: 0.02, fail: 0.12 },
    { id: 'suaxe', t: ['Tiệm sửa xe máy', 'Motorbike repair shop'], cap: 140e6, turn: 3.6, mar: 0.33, vat: 0.05, pit: 0.02, fail: 0.08 },
    { id: 'farm', t: ['Trại nuôi trồng', 'Farm'], cap: 250e6, turn: 2.2, mar: 0.28, vat: 0, pit: 0, fail: 0.12, farm: true }
  ];
  const CO = [
    { id: 'phanmem', t: ['Công ty phần mềm', 'Software company'], cap: 500e6, turn: 3.2, mar: 0.18, fail: 0.24, f: ['it', 'electronics'] },
    { id: 'xaydung', t: ['Công ty xây dựng', 'Construction company'], cap: 1500e6, turn: 3.6, mar: 0.09, fail: 0.18, f: ['construction', 'architecture', 'engineering'] },
    { id: 'xuatkhau', t: ['Công ty xuất nhập khẩu', 'Trading company'], cap: 1000e6, turn: 7.5, mar: 0.05, fail: 0.18, f: ['business', 'logistics', 'finance'] },
    { id: 'trungtam', t: ['Trung tâm ngoại ngữ', 'Language centre'], cap: 700e6, turn: 2.2, mar: 0.2, fail: 0.17, f: ['language', 'education'] },
    { id: 'truyenthong', t: ['Công ty truyền thông', 'Media agency'], cap: 350e6, turn: 3.8, mar: 0.14, fail: 0.23, f: ['media', 'arts'] },
    { id: 'thucpham', t: ['Công ty chế biến thực phẩm', 'Food company'], cap: 2000e6, turn: 3.0, mar: 0.1, fail: 0.15, f: ['agri', 'science', 'engineering'] }
  ];
  Object.assign(SY, { BIZ, CO });
  /* Thuế hộ kinh doanh từ 2026: tới 1 tỷ doanh thu/năm không phải nộp GTGT và TNCN.
     Trên ngưỡng: GTGT theo tỷ lệ trên doanh thu; TNCN theo tỷ lệ trên phần vượt 1 tỷ, hoặc 15-17-20% trên lãi, lấy cách có lợi hơn nếu doanh thu tới 3 tỷ. */
  SY.hkdTax = function (rev, profit, t) {
    const free = 1e9;
    if (rev <= free || t.farm) return { vat: 0, pit: 0, total: 0 };
    const vat = Math.round(rev * t.vat);
    const byProfit = Math.max(0, profit) * (rev <= 3e9 ? 0.15 : rev <= 50e9 ? 0.17 : 0.20);
    const byRev = (rev - free) * t.pit;
    const pit = Math.round(rev <= 3e9 ? Math.min(byProfit, byRev) : byProfit);
    return { vat, pit, total: vat + pit };
  };
  SY.citTax = (rev, profit) => profit <= 0 || rev <= 1e9 ? 0 : Math.round(profit * (rev <= 3e9 ? 0.15 : rev <= 50e9 ? 0.17 : 0.20));

  SY.openBiz = function (S, kind, i) {
    const t = (kind === 'hkd' ? BIZ : CO)[i], g = SY.G(S), k = SY.costK(S.me.p);
    const cap = Math.round(t.cap * (0.7 + 0.3 * k) / 1e6) * 1e6;
    if (!g.can(cap)) { const lack = cap - S.cash - S.inv.dep; SY.borrow(S, 'biz', lack, 5); S.cash += lack; }
    g.pay(cap); S.d = null;
    if (S.job) SY.leaveJob(S, 'switch');
    S.biz = { k: kind, i, cap, val: Math.round(cap * 0.8), y: 0, q: clamp(48 + rn(S) * 12 + (S.st.iq - 55) * 0.2 + (kind === 'cty' && S.edu.deg.some(d => t.f.includes(d.f)) ? 8 : 0)), g: 1, perf: 55 };
    S.hist.push({ k: kind, b: i, a: S.age, z: null });
    log(S, X(kind === 'hkd' ? 'Bạn đăng ký hộ kinh doanh và mở {t} với {c} vốn.' : 'Bạn thành lập {t} với {c} vốn.', kind === 'hkd' ? 'You register a household business and open a {t} with {c}.' : 'You set up a {t} with {c}.', { t: [t.t[0].toLowerCase(), t.t[1].toLowerCase()], c: M(cap) }), 'work');
    g.fx({ joy: 5 }); S.d = null;
  };
  function bizYear(S, g) {
    const b = S.biz, t = (b.k === 'hkd' ? BIZ : CO)[b.i];
    b.y++;
    b.q = clamp(b.q + rn(S) * 7 + [-5, 0, 3][S.eff] + (S.st.rep - 50) * 0.04);
    b.g = clamp(b.g * (1 + (b.q - 47) / 230 + rn(S) * 0.08), 0.35, b.k === 'hkd' ? 4.5 : 60);
    const rev = Math.round(b.cap * t.turn * b.g * (0.8 + b.q / 250) / 1e6) * 1e6;
    const mar = t.mar * (0.35 + b.q / 77) - (b.y === 1 ? 0.06 : 0);
    const profit = Math.round(rev * mar);
    let tax, note;
    if (b.k === 'hkd') { const x = SY.hkdTax(rev, profit, t); tax = x.total; } else tax = SY.citTax(rev, profit);
    /* chủ hộ có đăng ký kinh doanh và chủ công ty đóng BHXH bắt buộc theo mức tự chọn */
    const base = Math.min(LAW.ref * 20, Math.max(LAW.ref, b.k === 'cty' ? 10e6 : 6e6)), si = profit > 40e6 ? Math.round(base * (0.25 + 0.045) * 12) : 0;
    if (si) SY.siAdd(S, base, 1, 0);
    const net = profit - tax - si;
    S.cash += net; S.tot.gross += Math.max(0, profit); S.tot.tax += tax; S.tot.ins += si;
    b.last = { rev, profit, tax, si, net }; b.val = Math.round(Math.max(b.cap * 0.25, profit * 2.6));
    S.xp['_biz'] = (S.xp['_biz'] || 0) + 1;
    const nm = [t.t[0], t.t[1]];
    log(S, X('{t}: doanh thu {r}, lãi {p}, thuế {x}.', '{t}: revenue {r}, profit {p}, tax {x}.', { t: nm, r: M(rev), p: M(profit), x: M(tax) }), 'work', { k: 'biz', b: b.last, h: b.k, t: b.i });
    if (chance(S, t.fail * (b.q < 38 ? 2.6 : b.q < 50 ? 1.1 : 0.3) / (1 + b.y * 0.12))) {
      const back = Math.round(b.cap * (0.08 + rnd(S) * 0.2)); S.cash += back; SY.closeBiz(S);
      log(S, X('{t} thua lỗ kéo dài, bạn đóng cửa và chỉ thu lại được {b}.', 'After months of losses you close the {t} and recover only {b}.', { t: nm, b: M(back) }), 'work');
      g.fx({ joy: -16, rep: -2 }); S.d = null; return;
    }
    if (b.k === 'cty' && rev > 30e9) g.ach('doanhnhan');
    if (!S.ret) SY.retireCheck(S);
  }
  SY.closeBiz = function (S) { const h = S.hist[S.hist.length - 1]; if (h && h.z === null) h.z = S.age; S.biz = null; };
  SY.sellBiz = function (S) {
    const b = S.biz; if (!b) return null;
    const v = b.val, tax = Math.round(b.k === 'hkd' ? 0 : Math.max(0, v - b.cap) * 0.2);
    S.cash += v - tax; S.tot.tax += tax; SY.closeBiz(S);
    log(S, X('Bạn sang nhượng cơ sở kinh doanh, thu về {v} sau thuế.', 'You sell the business and take {v} after tax.', { v: M(v - tax) }), 'work');
    return v - tax;
  };

  /* ---------- working abroad ---------- */
  SY.goAbroad = function (S, c) {
    const D = SY.ABROAD[c], g = SY.G(S);
    if (D.fee) g.pay(D.fee);
    let dep = D.dep;
    if (dep) { if (g.can(dep)) g.pay(dep); else { SY.borrow(S, 'policy', dep, D.yrs); } }
    S.d = null;
    if (S.job) SY.leaveJob(S, 'switch');
    S.abroad = { c, left: D.yrs, y: 0, dep };
    S.hist.push({ k: 'abroad', c, a: S.age, z: null });
    log(S, X('Bạn sang {n} làm việc theo hợp đồng {y} năm, chi phí trước khi đi {f}{q}.', 'You leave for {n} on a {y}-year contract. Costs before departure: {f}{q}.', { n: D.t, y: D.yrs, f: M(D.fee), q: D.dep ? X(', ký quỹ hoặc tạm ứng {d}', ', plus a refundable {d}', { d: M(D.dep) }) : ['', ''] }), 'work');
    S.fl.moved = 1;
  };
  SY.ABROAD = {
    /* fee: chi phí mất đi; dep: ký quỹ hoặc tạm ứng được trả lại; bonus: nhận khi về nước. Quy đổi 1 yên = 170 đ, 1 USD = 26.400 đ là ước tính.
       save (phần để dành được) và tuổi trần của Nhật, Đài Loan, Đức là thông số trò chơi. */
    jp: { t: ['Nhật Bản', 'Japan'], pg: ['Thực tập sinh IM Japan', 'IM Japan trainee'], fee: 15e6, dep: 0, pay: 23.4e6, bonus: 102e6, save: 0.5, yrs: 3, min: 18, max: 30, pass: 0.5 },
    kr: { t: ['Hàn Quốc', 'South Korea'], pg: ['Chương trình EPS', 'EPS programme'], fee: 16.6e6, dep: 100e6, pay: 40e6, bonus: 0, save: 0.55, yrs: 5, min: 18, max: 39, pass: 0.4 },
    tw: { t: ['Đài Loan', 'Taiwan'], pg: ['Tuyển dụng trực tiếp phi lợi nhuận', 'Non-profit direct hiring'], fee: 0, dep: 11.15e6, pay: 27e6, bonus: 0, save: 0.5, yrs: 3, min: 18, max: 40, pass: 0.6 },
    de: { t: ['Đức', 'Germany'], pg: ['Điều dưỡng, học tiếng miễn phí', 'Nursing, with free language training'], fee: 10e6, dep: 0, pay: 80e6, bonus: 0, save: 0.35, yrs: 5, min: 18, max: 38, pass: 0.6, f: ['nursing'] }
  };
  function abroadYear(S, g) {
    const a = S.abroad, D = SY.ABROAD[a.c];
    const sv = Math.round(D.pay * D.save * 12 * (0.85 + rnd(S) * 0.3) / 1e6) * 1e6;
    S.cash += sv; S.tot.gross += D.pay * 12; S.fl.abroadYrs = (S.fl.abroadYrs || 0) + 1; a.left--; a.y++;
    g.fx({ joy: -4, hp: -1 }); S.d = null;
    log(S, X('Một năm ở {n}: bạn gửi về được {v}.', 'A year in {n}: you save and send home {v}.', { n: D.t, v: M(sv) }), 'work');
    if (a.left <= 0) {
      const h = S.hist[S.hist.length - 1]; if (h && h.z === null) h.z = S.age;
      const back = (a.dep || 0) + D.bonus; S.cash += back;
      S.abroad = null; S.fl.back = a.c; S.me.p = S.me.bp; S.fl.lang = a.c;
      log(S, back ? X('Hết hợp đồng, bạn về nước và nhận {b} tiền hoàn ký quỹ hoặc hỗ trợ về nước.', 'The contract ends and you come home, with {b} back from your deposit or as a return bonus.', { b: M(back) }) : ['Hết hợp đồng, bạn về nước.', 'The contract ends and you come home.'], 'work');
      g.fx({ joy: 9, rep: 2 }); S.d = null;
    }
  }

  /* ---------- prison ---------- */
  SY.jail = function (S, yrs, why) {
    const g = SY.G(S); S.fl.record = S.age;
    if (S.job) SY.leaveJob(S, 'jail'); if (S.biz) SY.closeBiz(S);
    if (S.edu.uni) { S.edu.uni = null; S.edu.lv = 'done'; } S.edu.pg = null; if (S.party) S.party = null; S.dep = null;
    S.jail = { left: yrs }; g.fx({ joy: -30, rep: -25 });
    for (const r of S.rel) if (r.alive && ['spouse', 'partner', 'friend'].includes(r.role)) r.c = clamp(r.c - 15);
    return X('Tòa tuyên phạt bạn {n} năm tù vì {w}.', 'The court sentences you to {n} years in prison for {w}.', { n: yrs, w: why });
  };

  /* ---------- military service ---------- */
  /* phụ cấp quân hàm: 6 tháng binh nhì, 6 tháng binh nhất, năm hai hạ sĩ rồi trung sĩ */
  SY.soldierPay = y => { const c = LAW.soldier; return Math.round(LAW.ref * 6 * (y <= 1 ? c[0] + c[1] : c[2] + c[3])); };
  function milYear(S, g) {
    S.mil.y++;
    S.cash += Math.round(SY.soldierPay(S.mil.y));
    g.fx({ hp: 4, joy: -2 }); S.d = null;
    if (S.mil.y >= 2) {
      const end = LAW.ref * LAW.discharge;
      S.cash += end; S.fl.vet = 1; S.mil = null;
      log(S, X('Bạn hoàn thành nghĩa vụ quân sự, xuất ngũ với {v} trợ cấp một lần và thẻ học nghề.', 'You finish military service and are discharged with a {v} lump sum and a vocational training card.', { v: M(end) }), 'gov');
      g.fx({ joy: 7, rep: 4 }); S.d = null; g.ach('xuatngu');
      if (S.fl.reserve) { const r = S.fl.reserve; S.fl.reserve = null; S.edu.uni = r; S.edu.lv = 'uni'; log(S, ['Trường vẫn giữ kết quả trúng tuyển, bạn vào học tiếp.', 'Your university place was kept for you and you go back to study.'], 'edu'); }
    } else log(S, ['Năm đầu trong quân ngũ: gấp chăn vuông, dậy 5 giờ, ăn cơm đúng 10 phút.', 'First year in the army: square blankets, up at five, meals in ten minutes.'], 'gov');
  }
  SY.enlist = function (S) {
    if (S.job) SY.leaveJob(S, 'switch');
    S.mil = { y: 0 };
    log(S, ['Bạn lên đường nhập ngũ, thời hạn 24 tháng.', 'You report for 24 months of military service.'], 'gov');
  };
})(globalThis.SY = globalThis.SY || {});
