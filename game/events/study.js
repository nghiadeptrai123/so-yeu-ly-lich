/* Sơ Yếu Lý Lịch: private universities with their own admission, interviews, scholarships, and graduate programmes. */
(function (SY) {
  'use strict';
  const { clamp, X, M, log, num, rn, pick, chance } = SY;
  const E = o => { o.milestone = true; SY.EV[o.id] = o; };
  const pc = p => Math.round(p * 100) + '%';
  const uName = u => [u.vi, u.en], mName = m => [m.vi, m.en];
  const shuffle = (S, l) => { const a = l.slice(), out = []; while (a.length) out.push(a.splice(SY.ri(S, 0, a.length - 1), 1)[0]); return out; };

  /* ---------- schools that read files and interview: VinUni, Fulbright, RMIT, BUV ---------- */
  /* D.hol đến từ research/extra.json, mục holistic. Tỷ lệ học bổng là số thật; thang điểm hồ sơ là ước tính của trò chơi */
  SY.hol = u => (SY.D.hol || {})[u.id] || null;
  const mark = S => S.edu.exam ? S.edu.exam.hb : (l => l.length ? l.reduce((a, b) => a + b, 0) / l.length : 6)(S.edu.hb.slice(-3));
  /* điều kiện nộp hồ sơ */
  SY.holChecks = function (S, u) {
    const h = SY.hol(u), l = [];
    if (h.gpa) l.push({ t: X('Điểm trung bình từ {v}', 'Average mark of {v} or more', { v: num(h.gpa) }), ok: mark(S) >= h.gpa });
    if (h.ielts) l.push({ t: X('IELTS từ {v}', 'IELTS {v} or more', { v: num(h.ielts) }), ok: (S.fl.ielts || 0) >= h.ielts });
    return l;
  };
  /* điểm hồ sơ: học bạ, tiếng Anh, SAT, giải học sinh giỏi, hoạt động tình nguyện, trường chuyên */
  SY.fileScore = function (S) {
    const e = S.fl.ielts || SY.engBand(S) - 0.3, h = S.fl.hsg;
    return clamp((mark(S) - 8) * 12, -20, 22) + clamp((e - 6.5) * 10, -20, 20) + (S.fl.sat ? clamp((S.fl.sat - 1200) / 15, -5, 25) : 0)
      + Math.max(SY.awFile(S), h ? [0, 40, 34, 28][h.g] : S.fl.hsgp ? 8 : 0) + Math.min(4, S.fl.act || 0) * 3 + (S.edu.ty === 'gifted' ? 3 : 0);
  };
  /* hồ sơ đã nộp trong năm nay ở trường này */
  SY.holApp = (S, u) => { const o = (S.edu.hol || {})[u.id]; return o && o.a === S.age ? o : null; };
  SY.applyHol = function (S, ui, mi) {
    const u = SY.D.uni[ui]; if (!S.q[0] || S.q[0].id !== 'm_nguyenvong' || !SY.hol(u) || SY.holApp(S, u) || SY.holChecks(S, u).some(c => !c.ok)) return false;
    (S.edu.hol = S.edu.hol || {})[u.id] = { a: S.age, m: mi, ok: 0, sch: 0 };
    ask(S, 'dh', ui, mi); return true;
  };
  function ask(S, k, ui, mi) {
    const n = k === 'dh' ? ASK.length : LAB.length, q = shuffle(S, Array.from({ length: n }, (_, i) => i)).slice(0, 3);
    S.q.unshift({ id: 'm_phongvan', p: { k, u: ui, m: mi, q, o: q.map(() => shuffle(S, [0, 1, 2])), i: 0, sc: 0 } });
  }
  /* câu hỏi phỏng vấn: [câu hỏi, [trả lời, điểm]...]. Câu hỏi và cách chấm do trò chơi đặt ra */
  const ASK = [
    [['Vì sao em chọn trường này?', 'Why this university?'],
      [['Nói về một môn học của trường và việc mình muốn làm với nó', 'Name one course here and what you would do with it'], 1], [['Khen khuôn viên đẹp, thư viện mát', 'Praise the campus and the cool library'], 0.35], [['Đọc thuộc trang giới thiệu của trường', 'Recite the "About us" page'], 0.2]],
    [['Kể về một lần em thất bại.', 'Tell us about a time you failed.'],
      [['Kể thật, và điều mình làm khác đi sau đó', 'Tell it straight, and what you changed afterwards'], 1], [['Nhược điểm của em là quá cầu toàn', 'My weakness is being a perfectionist'], 0.25], [['Kể thật, rồi giải thích đó là lỗi của cả nhóm', 'Tell it, then explain it was the whole team\'s fault'], 0.4]],
    [['Có bao nhiêu xe máy đang chạy ở Hà Nội lúc này?', 'How many motorbikes are moving in Hanoi right now?'],
      [['Ước lượng từng bước từ số dân, vừa tính vừa nói', 'Estimate step by step from the population, thinking aloud'], 1], [['Nói ngay một con số tròn thật tự tin', 'Give one round number with great confidence'], 0.3], [['Xin phép tra điện thoại', 'Ask to check your phone'], 0.45]],
    [['Một bạn trong nhóm không làm gì cả. Em xử lý sao?', 'One teammate does nothing. What do you do?'],
      [['Hỏi riêng xem bạn ấy vướng gì, rồi chia lại việc', 'Ask them privately what is wrong, then share the work again'], 1], [['Tự làm hết cho nhanh', 'Do it all yourself, it is faster'], 0.45], [['Bỏ tên bạn ấy khỏi trang bìa', 'Take their name off the cover'], 0.3]],
    [['Cuốn sách nào gần đây làm em đổi ý?', 'Which recent book changed your mind?'],
      [['Kể một cuốn mỏng nhưng đã đọc hết, và chỗ mình không đồng ý', 'A thin one you did finish, and where you disagreed'], 1], [['Nêu tên một cuốn rất dày chưa đọc', 'Name a very thick one you have not read'], 0.15], [['Nói thật là dạo này toàn xem video tóm tắt', 'Admit you mostly watch summary videos'], 0.5]],
    [['Nếu có 100 triệu để giúp quê mình, em làm gì?', 'You get 100 million to help your home town. What do you do?'],
      [['Hỏi người ở đó cần gì trước, rồi làm thử một việc nhỏ', 'Ask people what they need first, then try something small'], 1], [['Lập ngay một quỹ lớn, đặt tên mình', 'Start a big fund at once, named after yourself'], 0.35], [['Làm một ứng dụng', 'Build an app'], 0.5]],
    [['Em làm gì khi không biết câu trả lời?', 'What do you do when you do not know the answer?'],
      [['Nói là không biết, rồi thử suy luận to thành tiếng', 'Say so, then try to reason it out loud'], 1], [['Đổi sang chủ đề mình biết', 'Move to a subject you do know'], 0.35], [['Mỉm cười và gật đầu thật lâu', 'Smile and nod for a long time'], 0.15]],
    [['Em có câu hỏi nào cho hội đồng không?', 'Do you have a question for us?'],
      [['Hỏi sinh viên năm nhất ở đây thường vấp chỗ nào', 'Ask where first-year students here usually stumble'], 1], [['Hỏi căng tin có gì ngon', 'Ask what is good in the canteen'], 0.5], [['Hỏi mình có đỗ không', 'Ask whether you got in'], 0.3]]
  ];
  const LAB = [
    [['Em tóm tắt khóa luận đại học trong một phút.', 'Sum up your undergraduate thesis in one minute.'],
      [['Vấn đề, cách làm, kết quả, và một điểm yếu', 'Problem, method, result, and one weakness'], 1], [['Mở 48 trang trình chiếu', 'Open 48 slides'], 0.3], [['Kể về buổi bảo vệ và tiệc trà', 'Describe the defence and the tea party'], 0.2]],
    [['Kết quả thí nghiệm ngược với giả thuyết. Em làm gì?', 'The experiment contradicts your hypothesis. What now?'],
      [['Kiểm tra lại quy trình, rồi báo cáo đúng như vậy', 'Check the procedure, then report it as it is'], 1], [['Chạy lại tới khi ra đúng', 'Run it again until it agrees'], 0.15], [['Đổi giả thuyết và im lặng', 'Change the hypothesis and keep quiet'], 0.2]],
    [['Vì sao em muốn làm nghiên cứu?', 'Why do you want to do research?'],
      [['Có một câu hỏi cụ thể chưa ai trả lời gọn', 'There is one specific question nobody has answered well'], 1], [['Trợ cấp hằng tháng rất hợp lý', 'The monthly stipend is very reasonable'], 0.4], [['Chưa muốn đi làm', 'You are not ready for a job'], 0.25]],
    [['Bài báo nào gần đây em không đồng ý?', 'Which recent paper do you disagree with?'],
      [['Nêu một bài, chỉ ra cỡ mẫu quá nhỏ', 'Name one and point out its tiny sample'], 1], [['Bài của người đang phỏng vấn', 'The interviewer\'s own'], 0.6], [['Đồng ý với tất cả', 'Agree with all of them'], 0.15]],
    [['Giáo sư hướng dẫn bận suốt ba tháng. Em làm gì?', 'Your supervisor is busy for three months. What do you do?'],
      [['Tự đặt lịch, gửi báo cáo một trang mỗi tuần', 'Set your own schedule and send one page a week'], 1], [['Đợi', 'Wait'], 0.2], [['Nhờ bạn cùng phòng thí nghiệm góp ý', 'Ask your labmates for comments'], 0.75]]
  ];
  SY.ASK = ASK; SY.LAB = LAB;
  E({ id: 'm_phongvan', cat: 'edu', when: (S, g, p) => !!p.q, t: (S, g, p) => X('Phỏng vấn {u}, câu {i}/3', '{u} interview, question {i}/3', { u: SY.D.uni[p.u].sh, i: p.i + 1 }),
    d: (S, g, p) => (p.k === 'dh' ? ASK : LAB)[p.q[p.i]][0],
    c: (S, g, p) => p.o[p.i].map(j => { const a = (p.k === 'dh' ? ASK : LAB)[p.q[p.i]][1 + j]; return { l: a[0], f: (S, g, p) => {
      const n = Object.assign({}, p, { i: p.i + 1, sc: p.sc + a[1] }); if (n.i < 3) { S.q.unshift({ id: 'm_phongvan', p: n }); return null; }
      return p.k === 'dh' ? holResult(S, n) : pgResult(S, n); } }; }) });

  function holResult(S, p) {
    const u = SY.D.uni[p.u], m = u.maj[p.m], h = SY.hol(u), g = SY.G(S), hb = mark(S), F = SY.fileScore(S) + (p.sc / 3 - 0.5) * 30 + rn(S) * 5;
    const o = S.edu.hol[u.id] = { a: S.age, m: p.m, ok: F >= h.adm ? 1 : 0, sch: h.base, live: 0 }, n = { u: uName(u), m: mName(m) };
    if (!o.ok) { o.sch = 0; g.fx({ joy: -6 }); return X('{u} cảm ơn bạn đã quan tâm và chúc bạn may mắn. Thư từ chối viết rất đẹp.', '{u} thanks you for your interest and wishes you luck. It is a beautifully written rejection.', n); }
    for (const [v, need, hbMin, ie] of h.tiers) if (F >= need && hb >= (hbMin || 0) && (S.fl.ielts || 0) >= (ie || 0)) o.sch = Math.max(o.sch, v);
    if (h.live && F >= h.live) o.live = 1;
    n.p = pc(o.sch); n.t = M(Math.round((m.t ? SY.tuit(m) : 25e6) * (1 - o.sch)));
    g.fx({ joy: o.sch >= 0.5 ? 12 : 6, rep: o.sch >= 0.8 ? 4 : 1 });
    return o.live ? X('{u} nhận bạn vào ngành {m}, học bổng toàn phần: miễn học phí và lo cả sinh hoạt phí. Trường đã nằm trong danh sách nguyện vọng của bạn.', '{u} admits you to {m} with a full scholarship: no tuition, and living costs covered. It is now on your list of wishes.', n)
      : o.sch >= 1 ? X('{u} nhận bạn vào ngành {m} với học bổng 100% học phí. Trường đã nằm trong danh sách nguyện vọng của bạn.', '{u} admits you to {m} with a 100% tuition scholarship. It is now on your list of wishes.', n)
      : o.sch > h.base ? X('{u} nhận bạn vào ngành {m}, học bổng {p} học phí. Bạn còn phải đóng {t} một năm. Trường đã nằm trong danh sách nguyện vọng của bạn.', '{u} admits you to {m} with a {p} scholarship. You would still pay {t} a year. It is now on your list of wishes.', n)
      : o.sch ? X('{u} nhận bạn vào ngành {m}, không có học bổng tài năng. Trường hỗ trợ {p} học phí cho mọi sinh viên, bạn còn phải đóng {t} một năm.', '{u} admits you to {m} without a merit scholarship. The {p} support every student gets leaves {t} a year to pay.', n)
      : X('{u} nhận bạn vào ngành {m}, không có học bổng. Học phí {t} một năm.', '{u} admits you to {m} without a scholarship. Tuition is {t} a year.', n);
  }
  /* giữ học bổng của trường: GPA tích lũy dưới mức thì về lại mức hỗ trợ chung */
  SY.holKeep = u => { const h = SY.hol(SY.D.uni[u.u]); return h && u.sch > h.base ? h.keep[u.sch >= 1 ? 1 : 0] : 0; };
  SY.holYear = function (S, g) {
    const u = S.edu.uni, need = SY.holKeep(u); if (!need || SY.gpa(u) >= need) return;
    const h = SY.hol(SY.D.uni[u.u]); u.sch = h.base; u.live = 0; g.fx({ joy: -10, rep: -1 });
    log(S, X('GPA tích lũy dưới {n}, bạn mất học bổng của trường. Từ năm sau học phí là {t} một năm.', 'Your overall GPA is below {n} and you lose the school scholarship. From next year tuition is {t} a year.', { n: num(need), t: M(Math.round(SY.tuit(SY.D.uni[u.u].maj[u.m]) * (1 - u.sch))) }), 'edu');
  };

  /* ---------- merit scholarship at every other university ---------- */
  /* Nhóm 10% đầu: GPA năm từ TOP10 trở lên, là bách phân vị 90 của sinh viên trong trò chơi (ước tính). Mức 1, 1,2 và 1,5 lần học phí theo quy định của Đại học Bách khoa Hà Nội */
  SY.TOP10 = 3.36;
  SY.merit = (S, gp) => { const U = SY.D.uni[S.edu.uni.u]; if (SY.isCadet(S) || SY.hol(U) || gp < SY.TOP10) return 0; return gp >= 3.6 ? 1.5 : gp >= 3.2 ? 1.2 : 1; };

  /* ---------- STEM scholarship, Decree 179/2026 ---------- */
  const T = () => SY.D.stem;
  /* mức một tháng theo bậc học, 0 nếu ngành không thuộc nhóm được cấp */
  SY.stemPay = (m, lv) => m && m.st ? T()[lv][m.sb ? 1 : 0] : 0;
  SY.stemScore = function (S) {
    const e = S.edu.exam, ok = ['ly', 'hoa', 'sinh', 'anh']; if (!e || !e.sc) return null;
    const l = Object.keys(e.sc).filter(s => ok.includes(s)).map(s => e.sc[s]).sort((a, b) => b - a); return l.length < 2 || e.sc.toan === undefined ? null : Math.round((e.sc.toan + l[0] + l[1]) * 100) / 100;
  };
  SY.stemOk = (S, m) => { if (!m || !m.st) return false; if (S.fl.hsg) return true; const v = SY.stemScore(S); return v !== null && v + 1e-9 >= T().cut[m.st]; };
  SY.stemYear = u => u.stem && u.y < 5 && (!u.gs.length || SY.gpa(u) >= T().gpa) ? u.stem * T().months[0] : 0;
  /* bị buộc thôi học hoặc tự ý bỏ học thì hoàn trả toàn bộ */
  SY.stemBack = function (S) {
    const u = S.edu.uni; if (!u || !u.stemGot) return; const v = u.stemGot, t = Math.min(Math.max(0, S.cash), v); u.stemGot = 0; S.cash -= t; if (v > t) SY.borrow(S, 'stu', v - t, 5);
    log(S, X('Bỏ dở chương trình, bạn phải hoàn trả {v} học bổng nhà nước.', 'You leave the programme and must pay back {v} of state scholarship.', { v: M(v) }), 'money');
  };

  /* ---------- graduate study ---------- */
  const VIN = () => SY.D.uni.findIndex(u => u.id === 'VIN');
  const LVN = { ths: ['thạc sĩ', "master's"], ts: ['tiến sĩ', 'doctoral'] };
  const PG = { ths: { len: 2, t: 40e6, f: ['it', 'electronics', 'engineering'] }, ts: { len: 4, t: 65e6, f: ['it'] } };
  const base = (S, lv) => (lv === 'ts' && S.edu.deg.find(d => d.lv === 'ths')) || S.edu.deg.find(d => d.lv === 'dh') || SY.topDeg(S);
  const majOf = d => d && d.u !== undefined && d.m !== undefined ? SY.D.uni[d.u].maj[d.m] : null;
  const bach = S => S.edu.deg.filter(d => d.lv === 'dh').sort((a, b) => (b.gpa || 0) - (a.gpa || 0))[0] || {};
  /* học toàn thời gian thì nghỉ làm */
  function start(S, lv, o) { const d = base(S, lv); if (o.ft && S.job) SY.leaveJob(S, 'switch'); S.edu.pg = Object.assign({ lv, y: 0, len: PG[lv].len, t: PG[lv].t, f: d.f, u: d.u }, o); }
  const stemPg = (S, lv) => SY.stemPay(majOf(bach(S)), lv);
  E({ id: 'm_sauhoc', cat: 'edu', when: S => !S.edu.pg && !S.edu.uni && !S.abroad && !S.jail, t: (S, g, p) => p.lv === 'ts' ? ['Làm nghiên cứu sinh', 'Doctoral study'] : ['Học thạc sĩ', "Master's study"],
    d: ['Học tiếp có nhiều đường: vừa làm vừa học, học toàn thời gian lấy học bổng, hoặc thử một nơi rất khó vào.', 'There are several ways: study alongside work, study full time on a scholarship, or try somewhere very hard to get into.'],
    c: [
      { l: ['Vừa học vừa làm', 'Study alongside work'], s: (S, g, p) => X('{y} năm, học phí khoảng {t} một năm', '{y} years, tuition about {t} a year', { y: p.lv === 'ts' ? ['3 đến 4', '3 to 4'] : '2', t: M(PG[p.lv].t) }), f: (S, g, p) => { start(S, p.lv, {}); return p.lv === 'ts' ? ['Bạn trở thành nghiên cứu sinh. Câu hỏi "bao giờ xong" bắt đầu từ hôm nay.', 'You become a doctoral candidate. "When will you finish?" starts today.'] : ['Bạn đăng ký học thạc sĩ buổi tối và cuối tuần.', "You enrol in an evening and weekend master's."]; } },
      { l: ['Tuyển thẳng thạc sĩ nhờ giải thưởng', "Direct entry to a master's on your prize"], if: (S, g, p) => p.lv === 'ths' && SY.awDirect(S).has,
        s: () => X('2 năm, vừa làm vừa học. Trường giảm 20% học phí, còn khoảng {t} một năm (ước tính)', '2 years alongside work. The school takes 20% off tuition, leaving about {t} a year (estimate)', { t: M(PG.ths.t * 0.8) }), off: S => SY.awDirect(S).fresh ? null : ['Bằng đại học đã quá 24 tháng', 'Your degree is more than 24 months old'],
        f: (S, g, p) => { start(S, 'ths', { t: PG.ths.t * 0.8, dt: 1 }); g.fx({ joy: 6, rep: 2 }); return ['Bạn được tuyển thẳng thạc sĩ. Hội đồng xem giấy chứng nhận giải, gật đầu, rồi hỏi bạn có biết sửa máy chiếu không.', "You are admitted straight to the master's. The panel looks at your certificate, nods, and asks whether you can fix the projector."]; } },
      { l: ['Nhóm nghiên cứu mời bạn, miễn học phí', 'A research group invites you, tuition paid'], if: (S, g, p) => p.lv === 'ts' && SY.awP(S) >= 2,
        s: () => X('Toàn thời gian, miễn học phí, trợ cấp {v} một tháng, phải nghỉ làm (thông số trò chơi)', 'Full time, no tuition, {v} a month, and you leave your job (game setting)', { v: M(SY.AWTS) }), f: (S, g, p) => { start(S, 'ts', { ft: 1, t: 0, st: SY.AWTS, src: 'lab' }); g.fx({ joy: 8, rep: 3 }); return X('Một nhóm nghiên cứu nhận bạn làm nghiên cứu sinh vì giải thưởng của bạn, trả học phí và {v} một tháng. Bàn làm việc cạnh máy photocopy.', 'A research group takes you on for your prizes, paying tuition and {v} a month. Your desk is next to the photocopier.', { v: M(SY.AWTS) }); } },
      { l: ['Học toàn thời gian, nhận học bổng STEM', 'Study full time on the STEM scholarship'], if: (S, g, p) => !!stemPg(S, p.lv),
        s: (S, g, p) => X('{v} một tháng, phải nghỉ làm và vẫn đóng học phí khoảng {t} một năm. Cần bằng đại học GPA từ 3,2, giải nghiên cứu khoa học, hoặc giải ba học sinh giỏi quốc gia, Olympic sinh viên, vòng khu vực ICPC trở lên (ước tính)', '{v} a month; you leave your job and still pay about {t} a year in tuition. Needs a 3.2 GPA degree, a research prize, or a third prize or better in a national or student olympiad or an ICPC regional medal (estimate)', { v: M(stemPg(S, p.lv)), t: M(PG[p.lv].t) }),
        off: S => (bach(S).gpa || 0) >= 3.2 || S.fl.nckh || SY.awP(S) >= 1.5 ? null : ['Chưa đủ điều kiện', 'You do not qualify'],
        f: (S, g, p) => { start(S, p.lv, { ft: 1, st: stemPg(S, p.lv), src: 'stem' }); return X('Bạn học {k} toàn thời gian, nhận học bổng nhà nước {v} một tháng. Bữa trưa có thêm một món.', 'You study full time for a {k} degree on a state scholarship of {v} a month. Lunch gains a side dish.', { k: LVN[p.lv], v: M(S.edu.pg.st) }); } },
      { l: (S, g, p) => p.lv === 'ts' ? ['Nộp hồ sơ tiến sĩ VinUni', 'Apply for a VinUni doctorate'] : ['Nộp hồ sơ thạc sĩ VinUni', "Apply for a VinUni master's"], if: (S, g, p) => PG[p.lv].f.includes(base(S, p.lv).f) && !S.fl['v_' + p.lv],
        s: (S, g, p) => p.lv === 'ts' ? ['Miễn học phí, 25 đến 30 triệu một tháng, phải nghỉ làm. Xét rất kỹ, có phỏng vấn. Cần IELTS 6.5 (ước tính)', 'No tuition, 25m to 30m a month; you leave your job. Very selective, with an interview. Needs IELTS 6.5 (estimate)'] : ['Miễn học phí, 20 triệu một tháng, phải nghỉ làm. Xét rất kỹ, có phỏng vấn. Cần IELTS 6.5 (ước tính)', 'No tuition, 20m a month; you leave your job. Very selective, with an interview. Needs IELTS 6.5 (estimate)'],
        off: S => (S.fl.ielts || 0) >= 6.5 ? null : ['Cần IELTS 6.5', 'Needs IELTS 6.5'], f: (S, g, p) => { S.fl['v_' + p.lv] = S.age; ask(S, p.lv, VIN(), 0); return null; } },
      { l: ['Thôi, để sau', 'Not now'], f: () => ['Bạn gấp tờ thông báo tuyển sinh làm đôi, kẹp vào sổ.', 'You fold the admissions notice in half and keep it in your notebook.'] }
    ] });
  SY.pgScore = (S, lv) => { const d = bach(S); return ((d.gpa || 2.6) - 3.2) * 40 + (S.st.iq - 75) * 0.8 + ((S.fl.ielts || 5) - 6.5) * 8 + SY.awPg(S) + ((d.pr === undefined ? 0.5 : d.pr) - 0.5) * 20 + (lv === 'ts' && SY.hasDeg(S, 'ths') ? 6 : 0); };
  function pgResult(S, p) {
    const g = SY.G(S), F = SY.pgScore(S, p.k) + (p.sc / 3 - 0.5) * 30 + rn(S) * 4, need = p.k === 'ts' ? 50 : 40;
    if (F < need) { g.fx({ joy: -7 }); SY.enqueue(S, 'm_sauhoc', { lv: p.k }); S.q.unshift(S.q.pop()); return ['Hội đồng VinUni đánh giá cao nhiệt huyết của bạn và chọn người khác.', 'The VinUni panel admires your enthusiasm and picks someone else.']; }
    const st = p.k === 'ts' ? F >= need + 16 ? 30e6 : 25e6 : 20e6; start(S, p.k, { ft: 1, t: 0, st, src: 'vin', u: p.u });
    const pr = SY.D.uni[p.u].prov; if (pr !== S.me.p) { S.me.p = pr; S.fl.moved = 1; } g.fx({ joy: 14, rep: 6 });
    return X('VinUni nhận bạn vào chương trình {k}: miễn học phí, trợ cấp {v} một tháng. Bạn đọc lại thư ba lần để tìm chỗ nhầm.', 'VinUni takes you into its {k} programme: no tuition and {v} a month. You read the letter three times looking for the mistake.', { k: LVN[p.k], v: M(st) });
  }
  /* học bổng sau đại học của một năm; học bổng nhà nước tối đa 2 năm thạc sĩ, 3 năm tiến sĩ, và phải đạt kết quả học tập (xác suất do trò chơi đặt) */
  SY.pgStipend = function (S, p) {
    if (!p.st || (p.src === 'stem' && p.y > (p.lv === 'ts' ? 3 : 2)) || p.y > 4) return 0; const v = p.st * T().months[1]; S.cash += v;
    if (p.y < p.len && !chance(S, clamp(0.72 + (S.st.iq - 60) / 90 + (S.eff - 1) * 0.15, 0.3, 0.98))) { p.st = 0; S.st.joy = clamp(S.st.joy - 8); log(S, ['Kết quả học tập năm nay không đạt, bạn bị cắt học bổng.', 'Your results this year fall short and your scholarship is stopped.'], 'edu'); }
    return v;
  };
})(globalThis.SY = globalThis.SY || {});
