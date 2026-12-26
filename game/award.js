/* Sơ Yếu Lý Lịch: academic prizes and what they are worth to employers and graduate schools. Pure logic. */
(function (SY) {
  'use strict';
  const { X, M, clamp } = SY;

  /* ---------- prize money for international medals, from the province (millions: gold, silver, bronze, certificate) ---------- */
  /* Theo bảng tổng hợp mức thưởng của các tỉnh, thành năm 2026. Tỉnh không có trong bảng thì trò chơi chỉ tính tiền thưởng của Nhà nước */
  SY.OLYP = {
    'Quảng Ninh': [700, 500, 400, 200], 'Ninh Bình': [500, 400, 300, 100], 'Hải Phòng': [500, 400, 300, 100], 'Bắc Ninh': [500, 300, 200, 100], 'Đà Nẵng': [400, 240, 160, 80], 'Phú Thọ': [320, 240, 160, 120], 'Hà Nội': [300, 200, 150, 100], 'Huế': [300, 150, 100, 35],
    'Vĩnh Long': [300, 180, 120, 60], 'Hưng Yên': [250, 160, 110, 50], 'Tuyên Quang': [250, 200, 150, 50], 'TP. Hồ Chí Minh': [200, 160, 120, 50], 'An Giang': [120, 100, 80, 60], 'Hà Tĩnh': [100, 70, 50, 20], 'Nghệ An': [100, 90, 80, 70], 'Thanh Hóa': [100, 60, 40, 20],
    'Gia Lai': [80, 50, 30, 18], 'Lào Cai': [80, 70, 60, 50], 'Lâm Đồng': [80, 64, 40, 20], 'Thái Nguyên': [70, 50, 35, 0], 'Cà Mau': [63.25, 50.6, 43, 38], 'Quảng Trị': [60, 40, 20, 10], 'Lạng Sơn': [50, 40, 30, 20], 'Tây Ninh': [35, 25, 10, 8], 'Lai Châu': [20, 15, 10, 5]
  };
  /* Nghị định 110/2020: olympic quốc tế, olympic châu Á, thi học sinh giỏi quốc gia (triệu đồng) */
  SY.OLYS = { qt: [55, 35, 25, 10], kv: [35, 25, 10, 8], qg: [4, 2, 1] };
  /* tiền thưởng của một huy chương: Nhà nước, tỉnh. Mức của tỉnh trong bảng là cho kỳ thi quốc tế */
  SY.olyPay = function (S, k, m) {
    if (!m) return { s: 0, p: 0 };
    const t = SY.OLYP[SY.prov(S).vi]; return { s: SY.OLYS[k][m - 1] * 1e6, p: k === 'qt' && t ? t[m - 1] * 1e6 : 0 };
  };

  /* ---------- the prizes someone holds ---------- */
  /* p: sức nặng của giải trong hồ sơ, từ 0,5 đến 5 (thông số trò chơi). f: nhóm ngành mà giải có giá trị đầy đủ; không có f là đúng ngành đã học */
  const LAN = ['language', 'education', 'business', 'tourism', 'diplomacy', 'media'];
  const FLD = {
    toan: ['it', 'science', 'finance', 'education'], tin: ['it', 'electronics', 'science', 'education'], ly: ['engineering', 'electronics', 'science', 'construction', 'education'], hoa: ['science', 'pharmacy', 'engineering', 'agri', 'education'], sinh: ['medicine', 'nursing', 'pharmacy', 'agri', 'science', 'education'],
    cohoc: ['engineering', 'construction', 'electronics', 'automotive'], icpc: ['it', 'electronics', 'science', 'finance'], van: ['media', 'language', 'law', 'social', 'education', 'arts'], su: ['law', 'social', 'diplomacy', 'tourism', 'education'], dia: ['tourism', 'logistics', 'social', 'agri', 'education']
  };
  SY.awField = s => FLD[s] || LAN;
  SY.OLN = { toan: ['Toán', 'maths'], ly: ['Vật lý', 'physics'], hoa: ['Hóa học', 'chemistry'], sinh: ['Sinh học', 'biology'], tin: ['Tin học', 'informatics'], cohoc: ['Cơ học', 'mechanics'] };
  SY.MEDAL = { 0: ['không có huy chương', 'no medal'], 1: ['Huy chương vàng', 'Gold medal'], 2: ['Huy chương bạc', 'Silver medal'], 3: ['Huy chương đồng', 'Bronze medal'], 4: ['Bằng khen', 'Honourable mention'] };
  SY.OLG = { 1: ['Giải nhất', 'First prize'], 2: ['Giải nhì', 'Second prize'], 3: ['Giải ba', 'Third prize'], 4: ['Giải khuyến khích', 'Consolation prize'] };
  SY.ICR = { 1: ['Dự vòng khu vực châu Á ICPC', 'Reached the ICPC Asia regional'], 2: ['Huy chương vòng khu vực châu Á ICPC', 'Medal at the ICPC Asia regional'], 3: ['Dự ICPC Asia Pacific Championship', 'Reached the ICPC Asia Pacific Championship'], 4: ['Dự chung kết thế giới ICPC', 'ICPC World Finalist'], 5: ['Huy chương chung kết thế giới ICPC', 'Medal at the ICPC World Finals'] };
  SY.awList = function (S) {
    const f = S.fl, l = [], add = (id, t, p, fl, a) => l.push({ id, t, p, f: fl, a });
    if (f.oly) add('oly', f.oly.m ? X(f.oly.k === 'qt' ? '{m} Olympic quốc tế môn {s}' : '{m} Olympic châu Á môn {s}', f.oly.k === 'qt' ? '{m}, international olympiad in {s}' : '{m}, Asian olympiad in {s}', { m: SY.MEDAL[f.oly.m], s: SY.OLN[f.oly.s] }) : X('Thành viên đội tuyển Olympic môn {s}', 'Member of the national olympiad team in {s}', { s: SY.OLN[f.oly.s] }), (f.oly.k === 'qt' ? [2.5, 5, 4.5, 4, 3] : [2.5, 3.8, 3.4, 3, 2.6])[f.oly.m], FLD[f.oly.s], f.oly.a);
    if (f.icpc && f.icpc.r) add('icpc', f.icpc.r === 5 && f.icpc.m ? X('{t} ({m})', '{t} ({m})', { t: SY.ICR[5], m: SY.ICM[f.icpc.m] }) : SY.ICR[f.icpc.r], [0, 1, 2, 2.8, 4, 5][f.icpc.r], FLD.icpc, f.icpc.a);
    if (f.hsg) add('hsg', X('Giải {k} học sinh giỏi quốc gia môn {s}', '{k} prize, national olympiad in {s}', { k: [SY.PRIZE[f.hsg.g][0], SY.OLG[f.hsg.g][1].split(' ')[0]], s: [SY.sname(f.hsg.s)[0], SY.low(SY.sname(f.hsg.s))[1]] }), [0, 2.5, 2, 1.5][f.hsg.g], SY.awField(f.hsg.s), f.hsg.a);
    if (f.olpsv) add('olpsv', X('{g} Olympic sinh viên môn {s}', '{g}, student olympiad in {s}', { g: SY.OLG[f.olpsv.g], s: SY.OLN[f.olpsv.s] }), [0, 2.5, 2, 1.5, 0.5][f.olpsv.g], FLD[f.olpsv.s], f.olpsv.a);
    if (f.nckhq) add('nckhq', ['Giải nghiên cứu khoa học sinh viên cấp quốc gia', 'National student research prize'], 1.5);
    else if (f.nckh) add('nckh', ['Giải nghiên cứu khoa học cấp trường', 'University research prize'], 0.5);
    if (f.hsgp && !f.hsg) add('hsgp', ['Giải học sinh giỏi cấp tỉnh hoặc khuyến khích quốc gia', 'Provincial prize or national consolation prize'], 0.5);
    return l.sort((a, b) => b.p - a.p);
  };
  SY.ICM = { 1: ['vô địch', 'champions'], 2: ['vàng', 'gold'], 3: ['bạc', 'silver'], 4: ['đồng', 'bronze'] };

  /* sức nặng cho một nghề o: giải nặng nhất tính đủ, mỗi giải khác cộng một phần năm; khác ngành còn 35%. Không truyền o thì tính mọi giải là đúng ngành */
  SY.awP = function (S, o) {
    if (o && !o.f.length) return 0;
    const deg = o && SY.topDeg(S), hit = f => !o || (f ? o.f.some(x => f.includes(x)) : !!deg && o.f.includes(deg.f));
    const l = SY.awList(S).map(a => a.p * (hit(a.f) ? 1 : 0.35)).sort((a, b) => b - a);
    return l.length ? Math.min(6, l[0] + l.slice(1).reduce((x, y) => x + y, 0) * 0.2) : 0;
  };

  /* ---------- perks at work (game settings) ---------- */
  /* cộng vào khả năng trúng tuyển; giảm dần khi đã nhiều kinh nghiệm. Ở công ty có tiếng, giải thưởng còn bù phần cạnh tranh */
  const fade = lv => lv <= 1 ? 1 : lv === 2 ? 0.5 : 0.25;
  SY.awOdds = function (S, b) {
    const p = SY.awP(S, SY.D.occ[b.o]); if (!p) return 0;
    return Math.min(0.25, p * 0.045) * fade(b.lv) + (b.rp > 1 ? (b.rp - 1) * 0.7 * Math.min(1, p / 3) : 0);
  };
  /* lương đề nghị cho người mới ra trường: tối đa cao hơn 15% */
  SY.awPay = (S, o, lv) => lv <= 1 ? 1 + Math.min(0.15, SY.awP(S, o) * 0.03) : 1;
  /* số công ty được hỏi thẳng trong một năm */
  SY.askMax = S => SY.awP(S) >= 1.5 ? 3 : 1;
  /* viện, trường học tuyển người */
  SY.awUnit = (S, u) => /^(gv|ncv)/.test(u) ? Math.min(0.12, SY.awP(S) * 0.03) : 0;
  /* thư mời sau khi tốt nghiệp: ba nơi trả cao nhất trong số các công ty có tiếng, đúng ngành của giải */
  SY.awInvite = function (S) {
    if (!SY.canWork(S) || SY.awP(S) < 1.5) return [];
    const D = SY.D, l = SY.askable(S).filter(i => (D.emp[i].rp || 1) > 1), out = [];
    while (l.length && out.length < 9) {
      const i = l.splice(SY.ri(S, 0, l.length - 1), 1)[0], x = SY.offerAt(S, i, o => o.id !== 'pilot' && SY.awP(S, o) >= 1.5 && (!SY.topDeg(S) || o.f.includes(SY.topDeg(S).f)));
      if (x) out.push(x);
    }
    return out.sort((a, b) => b.gross - a.gross).slice(0, 3);
  };

  /* ---------- perks in graduate study ---------- */
  /* điểm cộng vào hồ sơ cao học VinUni, và hồ sơ đại học ở trường tự xét (ước tính) */
  SY.awPg = S => Math.max(S.fl.nckh ? 8 : 0, Math.min(18, SY.awP(S) * 4));
  SY.AWTS = 10e6;
  SY.awFile = S => { const o = S.fl.oly; return o ? (o.k === 'qt' ? [40, 52, 50, 47, 43] : [40, 46, 44, 42, 41])[o.m] : 0; };
  /* tuyển thẳng thạc sĩ: giải nhất, nhì, ba Olympic sinh viên hoặc giải nghiên cứu khoa học cấp quốc gia, bằng đại học trong vòng 24 tháng.
     Hai thông báo tuyển sinh năm 2026 mà trò chơi dựa vào không nêu tên ICPC */
  SY.awDirect = function (S) {
    const d = S.edu.deg.filter(x => x.lv === 'dh').sort((a, b) => b.a - a.a)[0], o = S.fl.olpsv;
    return { has: !!(o && o.g <= 3) || !!S.fl.nckhq, fresh: !!d && S.age - d.a <= 2 };
  };
  /* diện sinh viên tốt nghiệp xuất sắc, Nghị định 179/2024: giải cấp tỉnh trở lên ở phổ thông, giải ba Olympic sinh viên trở lên, giải nghiên cứu quốc gia. ICPC không có tên trong nghị định */
  SY.awTalent = S => { const f = S.fl; return !!(f.hsg || f.hsgp || (f.oly && f.oly.m) || f.nckhq || (f.olpsv && f.olpsv.g <= 3)); };
  /* thành viên đội tuyển quốc tế được miễn thi tốt nghiệp */
  SY.awExempt = S => !!S.fl.oly && S.age - S.fl.oly.a <= 2;

  /* ---------- odds in the contests (estimates) ---------- */
  const TL = { toan: 'toan', tin: 'toan', ly: 'tn', hoa: 'tn', sinh: 'tn', cohoc: 'tn' };
  /* vòng chọn đội tuyển: năm 2026 có 37 người được chọn trong 190 người dự, tức khoảng 19% */
  SY.olyP = (S, s, g) => clamp(0.19 + (SY.hsgP(S, s) - 0.1) * 0.6 + [0, 0.08, 0, -0.05][g], 0.03, 0.6);
  SY.svP = function (S, s) {
    const h = S.fl.hsg, u = S.edu.uni, f = u && SY.D.uni[u.u].maj[u.m].f;
    return clamp(0.3 + (S.st.iq - 70) / 70 + S.tal[TL[s]] * 0.08 + (f && FLD[s].includes(f) ? 0.1 : 0) + (h && h.s === s ? 0.15 : S.fl.hsgp ? 0.04 : 0) + (S.fl.oly && S.fl.oly.s === s ? 0.15 : 0) + (S.eff - 1) * 0.06, 0.05, 0.88);
  };
  /* sức đội ICPC, từ 0 đến 1,4: học lực, năng khiếu toán, ngành học, số mùa đã thi, cách ghép đội */
  SY.icK = function (S, tm) {
    const u = S.edu.uni, f = u && SY.D.uni[u.u].maj[u.m].f, h = S.fl.hsg || {}, c = S.fl.icpc || {};
    return clamp((S.st.iq - 72) / 45 + S.tal.toan * 0.08 + (f === 'it' ? 0.12 : 0) + Math.min(4, c.n || 0) * 0.07 + (h.s === 'tin' ? 0.15 : h.s === 'toan' ? 0.08 : 0) + (S.eff - 1) * 0.05 + (tm || 0), 0, 1.4);
  };
  SY.icP = (k, r) => clamp([0, 0.3 + 0.45 * k, 0.06 + 0.28 * k, 0.04 + 0.16 * k, 0.015 + 0.03 * k][r], 0.01, 0.92);
  SY.icOff = function (S) {
    const c = S.fl.icpc || {}, u = S.edu.uni;
    return !u || SY.isCadet(S) || u.y >= 5 || (c.wf || 0) >= 2;
  };
})(globalThis.SY = globalThis.SY || {});
