/* Sơ Yếu Lý Lịch: an officer's career. A rank can never pass the ceiling of the post held, so the road to general runs through posts. */
(function (SY) {
  'use strict';
  const { clamp, X, log, chance, num, LAW, SQ, SQAGE } = SY;
  /* Trần quân hàm (cap) từ Thượng tướng trở lên theo Điều 15 Luật Sĩ quan (sửa đổi 2024) và Điều 25 Luật Công an nhân dân. Từ Trung tướng trở xuống, luật giao Chính phủ, Bộ trưởng quy định
     chi tiết nên mức ở đây là ước tính theo cách sắp xếp quen thuộc. t2 là chức danh tương đương khi công tác ở cơ quan Bộ. pc: hệ số phụ cấp chức vụ (công an tính như quân đội, ước tính).
     r: quân hàm thấp nhất để được xét; y: số năm ở chức vụ trước; cr: lớp đào tạo cần có. r, y, cr là thông số trò chơi */
  const CAP = [2, 3, 5, 6, 7, 8, 9, 10, 11], PC = [0.2, 0.3, 0.5, 0.7, 0.9, 1.1, 1.25, 1.3, 1.4], NEED = [0, 1, 3, 5, 6, 7, 8, 9, 10], YRS = [0, 2, 3, 3, 3, 3, 2, 2, 2], CR = [0, 0, 0, 0, 1, 2, 2, 2, 2];
  const T = {
    army: [
      [['Trung đội trưởng', 'Platoon commander']], [['Đại đội trưởng', 'Company commander']], [['Tiểu đoàn trưởng', 'Battalion commander']], [['Trung đoàn trưởng', 'Regiment commander']],
      [['Sư đoàn trưởng', 'Division commander'], ['Phó Cục trưởng, cơ quan Bộ Quốc phòng', 'Deputy department director, Ministry of National Defence']],
      [['Phó Tư lệnh Quân khu', 'Deputy commander, military region'], ['Cục trưởng, cơ quan Bộ Quốc phòng', 'Department director, Ministry of National Defence']],
      [['Tư lệnh Quân khu', 'Commander, military region'], ['Chủ nhiệm Tổng cục', 'Head of a general department']],
      [['Thứ trưởng Bộ Quốc phòng', 'Deputy Minister of National Defence']], [['Tổng Tham mưu trưởng', 'Chief of the General Staff']]
    ],
    police: [
      [['Cán bộ nghiệp vụ', 'Police officer']], [['Phó Đội trưởng', 'Deputy team leader']], [['Trưởng Công an xã', 'Commune police chief']], [['Trưởng phòng, Công an tỉnh', 'Division head, provincial police']],
      [['Phó Giám đốc Công an tỉnh', 'Deputy provincial police director'], ['Phó Cục trưởng, Bộ Công an', 'Deputy department director, Ministry of Public Security']],
      [['Giám đốc Công an tỉnh', 'Provincial police director'], ['Cục trưởng, Bộ Công an', 'Department director, Ministry of Public Security']],
      [['Giám đốc Công an thành phố lớn', 'Police director of a major city'], ['Cục trưởng cục trọng điểm, Bộ Công an', 'Director of a key department, Ministry of Public Security']],
      [['Thứ trưởng Bộ Công an', 'Deputy Minister of Public Security']], [['Bộ trưởng Bộ Công an', 'Minister of Public Security']]
    ]
  };
  const MIN = { army: ['Bộ Quốc phòng', 'Ministry of National Defence'], police: ['Bộ Công an', 'Ministry of Public Security'] };
  const CENTRAL = 7, TOP = 8;
  const arms = S => !!S.job && (S.job.k === 'army' || S.job.k === 'police'), low = r => [SQ[r][0], SQ[r][1].toLowerCase()];
  /* ván cũ chưa có chức vụ: xếp vào chức vụ thấp nhất có trần quân hàm đủ cho quân hàm đang mang */
  const fix = j => {
    if (j.cp === undefined) { j.cp = Math.max(0, CAP.findIndex(x => x >= j.r)); j.cy = 3; j.cc = j.r >= 8 ? 2 : j.r >= 6 ? 1 : 0; j.plan = Math.max(j.plan || 0, j.cp); if (j.cp >= CENTRAL) { j.ctr = 1; j.cty = 3; } }
    return j;
  };
  SY.isArms = arms; SY.armsFix = fix;
  SY.armsPost = (k, n, ctr) => { const q = T[k][n]; return ctr && q[1] ? q[1] : q[0]; };
  SY.armsTitle = j => SY.armsPost(j.k, j.cp, j.ctr);
  SY.armsCap = j => CAP[j.cp]; SY.armsPC = j => j.cp === undefined ? 0 : j.k === 'police' && j.cp === TOP ? 1.5 : PC[j.cp];
  /* Điều 13 Luật Sĩ quan cho kéo dài tuổi tại ngũ không quá 5 năm khi có nhu cầu. Trò chơi dùng cho chức vụ từ thứ trưởng trở lên; với công an là giả định */
  SY.armsLimit = S => SQAGE[S.job.k][S.me.sex][S.job.r] + (S.job.cp >= CENTRAL ? 5 : 0);

  /* ---------- conditions for the next post ---------- */
  SY.armsChecks = function (S) {
    const j = fix(S.job), n = j.cp + 1, c = [], add = (ok, t) => c.push({ ok: !!ok, t }); if (n > TOP) return [];
    add(j.r >= NEED[n], X('Quân hàm từ {r} trở lên', 'Rank of {r} or higher', { r: low(NEED[n]) }));
    add(j.cy >= YRS[n], X('Đã giữ chức vụ hiện tại ít nhất {n} năm', 'At least {n} years in the current post', { n: YRS[n] }));
    const last = (j.rate || []).slice(-2); add(last.length > 1 && last.every(x => x >= 3), ['2 năm gần nhất đạt từ hoàn thành tốt nhiệm vụ', 'Rated good or better in each of the last 2 years']);
    if (n >= 4) { add(S.party && S.party.st === 'ct', ['Là đảng viên chính thức', 'Full Party member']); add((j.plan || 0) >= n, ['Có tên trong quy hoạch chức vụ', 'Named in the succession plan for the post']); }
    if (CR[n]) add((j.cc || 0) >= CR[n], CR[n] === 1 ? ['Đã học lớp chỉ huy cấp trung', 'Mid-level command course completed'] : ['Đã học lớp chỉ huy cấp cao', 'Senior command course completed']);
    if (n >= CENTRAL) add(j.ctr && j.cty >= 2, X('Đã công tác ở cơ quan {b} ít nhất 2 năm', 'At least 2 years at the {b}', { b: MIN[j.k] }));
    if (n === 5) add(S.age <= 57, ['Không quá 57 tuổi để còn được xét lên cấp tướng', 'No older than 57, so promotion to general is still possible']);
    if (j.disc) add(false, ['Không trong thời hạn kỷ luật', 'Not under discipline']);
    return c;
  };
  /* khả năng mỗi năm khi đã đủ điều kiện: thông số trò chơi */
  const VAC = [0, 0.75, 0.5, 0.34, 0.2, 0.05, 0.06, 0.06, 0.05];
  SY.armsChance = S => { const j = S.job; return clamp(VAC[j.cp + 1] * clamp(1 + (S.st.rep - 60) / 50 + ((j.perf || 55) - 55) / 60 + Math.min(3, j.hard || 0) * 0.1, 0.25, 2.4), 0.01, 0.9); };
  SY.command = function (S, n) {
    const j = fix(S.job), g = SY.G(S); j.cp = n; j.cy = 0; j.plan = Math.max(j.plan || 0, n);
    if (n >= CENTRAL && !j.ctr) SY.toMinistry(S);
    const t = SY.armsTitle(j); S.posts.push({ k: 'cmd', a: S.age, t });
    g.fx({ joy: 8, rep: 4 }); S.d = null; g.ach('lanhdao'); if (n >= CENTRAL) g.ach('caocap');
    log(S, X('Bạn giữ chức {t}. Trần quân hàm của chức vụ này là {r}.', 'You become {t}. The highest rank for this post is {r}.', { t, r: low(CAP[n]) }), 'gov', { k: 'pay', s: SY.law.payslip(SY.statePay(S).p), n: j.n, civ: 1 });
  };
  SY.toMinistry = function (S) {
    const j = fix(S.job), hn = SY.D.prov.findIndex(x => x.vi === 'Hà Nội'); j.ctr = 1; j.cty = 0; j.n = MIN[j.k]; j.prov = hn; if (S.me.p !== hn) { S.me.p = hn; S.fl.moved = 1; }
  };
  SY.armsDown = function (S) { const j = fix(S.job); j.disc = 2; j.plan = 0; SY.G(S).perf(-15); if (j.cp > 0 && CAP[j.cp - 1] >= j.r) { j.cp--; j.cy = 0; } };

  /* ---------- one year ---------- */
  SY.armsYear = function (S, g, r) {
    const j = fix(S.job); j.ry++; j.cy++; if (j.ctr) j.cty++;
    S.xp['_arms'] = (S.xp['_arms'] || 0) + 1;
    const need = SQ[j.r][3] - (j.early && j.r < 7 ? 1 : 0), room = j.r < CAP[j.cp];
    if (j.disc) j.disc--;
    /* Đại tá lên Thiếu tướng: quân đội phải còn ít nhất 3 năm công tác, công an không quá 57 tuổi. Trò chơi dùng chung mốc 57 */
    else if (j.ry >= need && r >= 3 && room && !(j.r === 7 && S.age > 57) && chance(S, j.r >= 7 ? 0.5 : j.r >= 5 ? 0.6 : 0.88)) {
      j.r++; j.ry = 0; if (j.early && j.r < 8) j.early = 0; g.fx({ joy: 6, rep: 3 }); S.d = null;
      log(S, X('Bạn được thăng quân hàm {r}, hệ số {h}.', 'You are promoted to {r}, coefficient {h}.', { r: low(j.r), h: num(SQ[j.r][2], 2) }), 'gov');
      if (j.r >= 8) { g.ach('tuong'); SY.enqueue(S, 'm_captuong', { r: j.r }); }
    }
    if (j.r === 4 && !j.cc || j.r > 4 && !j.cc && j.cy % 3 === 0) { if (j.cp >= 2 && chance(S, 0.4)) SY.enqueue(S, 'm_lopchihuy', { n: 1 }); }
    if (j.cp >= 3 && r === 4 && (j.plan || 0) < j.cp + 1 && chance(S, 0.15)) { j.plan = j.cp + 1; if (j.cp < TOP) log(S, X('Bạn được đưa vào quy hoạch chức vụ {t}.', 'You are added to the succession plan for {t}.', { t: SY.armsPost(j.k, j.cp + 1, j.ctr) }), 'gov'); }
    const lim = SY.armsLimit(S), c = SY.armsChecks(S);
    if (S.age >= lim) { SY.enqueue(S, 'm_nghihuu', { arms: 1 }); return; }
    if (j.cp < TOP && !(S.age < j.no) && c.every(x => x.ok) && chance(S, SY.armsChance(S))) SY.enqueue(S, 'm_chihuy', { n: j.cp + 1 });
    else if (!j.ctr && j.r >= 7 && j.cp >= 4 && S.st.rep >= 72 && chance(S, 0.08)) SY.enqueue(S, 'm_vebo');
  };

  /* ---------- things to do, once a year each ---------- */
  const c2 = S => clamp(0.4 + (S.st.iq - 60) / 80 + (S.st.rep - 60) / 120, 0.1, 0.92), planP = S => clamp(0.42 + (S.st.rep - 50) / 80 + ((S.job.perf || 55) - 55) / 120 - S.job.cp * 0.04, 0.05, 0.85), ctrP = S => clamp(0.2 + (S.st.rep - 65) / 90, 0.05, 0.6);
  const P = v => [Math.round(v * 100) + '%', Math.round(v * 100) + '%'];
  SY.armsActs = function (S) {
    if (!arms(S)) return []; const j = fix(S.job), a = [], y = S.yr, ct = S.party && S.party.st === 'ct', odds = v => X('Khả năng khoảng {p} (thông số trò chơi)', 'About {p} (game setting)', { p: P(v) });
    if (j.cp >= 2 && j.cp < TOP && (j.plan || 0) < j.cp + 1) a.push({ id: 'plan', l: ['Xin rà soát, bổ sung quy hoạch', 'Ask to be added to the succession plan'], s: odds(planP(S)), off: !!y.plan });
    if (!(j.cc >= 1)) a.push({ id: 'c1', l: ['Đi học lớp chỉ huy cấp trung', 'Take the mid-level command course'], s: j.r >= 4 ? ['Một năm học tập trung, xa nhà', 'A year of full-time study away from home'] : ['Cần từ Thiếu tá trở lên', 'Needs the rank of major or higher'], off: j.r < 4 || !!y.crs });
    else if (j.cc < 2) a.push({ id: 'c2', l: ['Thi vào lớp chỉ huy cấp cao', 'Apply for the senior command course'], s: j.r >= 6 && ct ? odds(c2(S)) : ['Cần từ Thượng tá trở lên và là đảng viên chính thức', 'Needs the rank of senior lieutenant colonel or higher and full Party membership'], off: !(j.r >= 6 && ct) || !!y.crs });
    if (!j.ctr) a.push({ id: 'ctr', l: X('Xin về cơ quan {b}', 'Ask to move to the {b}', { b: MIN[j.k] }), s: j.r >= 6 ? X('Chuyển ra Hà Nội. Từ Thượng tướng trở lên bắt buộc phải qua cơ quan Bộ. {o}', 'You move to Hanoi. Senior lieutenant general and above requires time at the ministry. {o}', { o: odds(ctrP(S)) }) : ['Cần từ Thượng tá trở lên', 'Needs the rank of senior lieutenant colonel or higher'], off: j.r < 6 || !!y.ctr });
    a.push({ id: 'hard', l: ['Nhận nhiệm vụ ở nơi khó khăn', 'Volunteer for a hard assignment'], s: (j.hard || 0) >= 3 ? ['Uy tín tăng, xa nhà nhiều tháng', 'Better standing, months away from home'] : ['Uy tín tăng, dễ được bổ nhiệm hơn, xa nhà nhiều tháng', 'Better standing and better odds of a post, months away from home'], off: !!y.hard });
    return a;
  };
  SY.doArms = function (S, id) {
    const x = SY.armsActs(S).find(a => a.id === id); if (!x || x.off || S.q.length) return null;
    const j = S.job, g = SY.G(S); let t; S.d = {};
    if (id === 'plan') {
      S.yr.plan = 1; const tt = SY.armsPost(j.k, j.cp + 1, j.ctr);
      if (chance(S, planP(S))) { j.plan = j.cp + 1; t = X('Bạn được đưa vào quy hoạch chức vụ {t}.', 'You are added to the succession plan for {t}.', { t: tt }); g.fx({ joy: 4, rep: 1 }); }
      else { t = ['Đợt rà soát quy hoạch năm nay chưa có tên bạn.', 'Your name is not on the succession plan this year.']; g.fx({ joy: -3 }); }
    } else if (id === 'c1') { S.yr.crs = 1; SY.armsCourse(S, 1); t = ['Bạn học xong lớp chỉ huy cấp trung. Sổ tay dày thêm ba quyển.', 'You finish the mid-level command course with three more notebooks full.']; }
    else if (id === 'c2') {
      S.yr.crs = 1;
      if (chance(S, c2(S))) { SY.armsCourse(S, 2); t = ['Bạn trúng tuyển và học xong lớp chỉ huy cấp cao, kèm cao cấp lý luận chính trị.', 'You are admitted to the senior command course and finish it, along with advanced political theory.']; }
      else { t = ['Năm nay bạn chưa được cử đi học lớp cấp cao.', 'You are not picked for the senior course this year.']; g.fx({ joy: -3 }); }
    } else if (id === 'ctr') {
      S.yr.ctr = 1;
      if (chance(S, ctrP(S))) { SY.toMinistry(S); g.bond('mother', -3).fx({ joy: 3, rep: 2 }); t = X('Bạn được điều về {b}, làm việc ở Hà Nội.', 'You are transferred to the {b} in Hanoi.', { b: MIN[j.k] }); }
      else { t = X('{b} chưa có vị trí phù hợp cho bạn.', 'The {b} has no suitable place for you yet.', { b: MIN[j.k] }); g.fx({ joy: -2 }); }
    } else { S.yr.hard = 1; j.hard = (j.hard || 0) + 1; g.fx({ rep: 4, joy: -4, hp: -2 }).perf(6); if (g.partner) g.bond(g.partner, -4); t = j.k === 'army' ? ['Bạn đi đảo xa bốn tháng. Rau xanh ở đó quý hơn huân chương.', 'You spend four months on a remote island, where fresh greens outrank medals.'] : ['Bạn tăng cường vùng biên giới bốn tháng, thuộc tên từng con dốc.', 'You reinforce a border district for four months and learn every slope by name.']; }
    const d = S.d; S.d = null; log(S, t, 'gov'); return { t, d };
  };
  SY.armsCourse = function (S, n) { const j = fix(S.job), g = SY.G(S); j.cc = Math.max(j.cc || 0, n); if (n === 2) S.pol = 3; g.fx({ iq: 1, joy: -2, rep: n }); if (g.partner) g.bond(g.partner, -3); };
  SY.CMD = { CAP, PC, NEED, YRS, CR, VAC, CENTRAL, TOP };
})(globalThis.SY = globalThis.SY || {});
