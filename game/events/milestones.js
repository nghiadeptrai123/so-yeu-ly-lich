/* Sơ Yếu Lý Lịch: the fixed points of a life. Everything here is queued by the engine, never by the random picker. */
(function (SY) {
  'use strict';
  const { clamp, X, M, log, chance, pick, wpick, ri, law, LAW } = SY;
  const E = o => { o.milestone = true; SY.EV[o.id] = o; };
  const lw = s => s.split(' ').map(w => w.length > 1 && w === w.toUpperCase() ? w : w.toLowerCase()).join(' '), low = t => [lw(t[0]), lw(t[1])];     // giữ nguyên chữ viết tắt như SUV
  SY.low = low;
  const STEM = ['it', 'electronics', 'engineering', 'science', 'construction', 'agri'];

  /* ---------- the yearly check ---------- */
  SY.milestones = function (S) {
    const g = SY.G(S), a = S.age, male = S.me.sex === 'M', arms = S.job && ['army', 'police'].includes(S.job.k);
    if (a === 1) SY.enqueue(S, 'm_thoinoi');
    if (a === 14) log(S, ['Bạn đi làm thẻ căn cước lần đầu. Ảnh chụp không ai được cười.', 'You get your first ID card. Nobody is allowed to smile in the photo.'], 'gov');
    if (a === 18) log(S, ['Bạn đủ 18 tuổi: được bầu cử, thi bằng lái và tự ký giấy tờ.', 'You turn 18: you can vote, take a driving test and sign your own papers.'], 'gov');
    if (a === 25 || a === 40 || a === 60) log(S, X('Đủ {a} tuổi, bạn đi đổi thẻ căn cước.', 'At {a} you renew your ID card.', { a }), 'gov');

    /* nghĩa vụ quân sự: nam 18 đến 25 tuổi, tới 27 nếu từng tạm hoãn vì đi học. Tỷ lệ gọi 4% một năm là thông số trò chơi */
    if (male && a >= 18 && a <= (S.fl.defer ? 27 : 25) && !S.mil && !arms && !S.fl.vet && !S.abroad && !S.jail) {
      if (S.edu.uni || S.edu.voc) S.fl.defer = 1;
      else if (S.st.hp > 45 && a > 18 && chance(S, 0.04)) SY.enqueue(S, 'm_nghiavu');
    }
    /* bác sĩ: 12 tháng thực hành rồi mới được thi cấp giấy phép */
    if (S.edu.deg.some(d => d.f === 'medicine') && !S.fl.lic) {
      if (S.fl.pracNow) { S.fl.pracNow = 0; S.fl.prac = 1; S.cash += 24e6; log(S, ['Bạn hoàn thành 12 tháng thực hành ở bệnh viện, đủ điều kiện dự kỳ kiểm tra cấp phép.', 'You finish 12 months of hospital practice and may now sit the licensing test.'], 'work'); }
      if (S.fl.prac >= 1) SY.enqueue(S, 'm_chungchi');
    }
    /* Đảng: dự bị 12 tháng rồi mới chính thức */
    if (S.party && S.party.st === 'db' && a - S.party.a >= 1) {
      S.party.st = 'ct';
      log(S, ['Hết 12 tháng dự bị, chi bộ đề nghị công nhận bạn là đảng viên chính thức.', 'After 12 months on probation you become a full Party member.'], 'gov');
    }
    /* bầu cử 5 năm một lần */
    if (S.dep && a - S.dep.a >= 5) { S.dep = null; log(S, ['Nhiệm kỳ đại biểu Quốc hội của bạn kết thúc.', 'Your term in the National Assembly ends.'], 'gov'); }
    if (SY.electionYear(S) && a >= 18 && !S.abroad) {
      log(S, X('Ngày bầu cử nhiệm kỳ {y}, bạn cầm thẻ cử tri đi bỏ phiếu từ sáng sớm.', 'Election day for the {y} term: you take your voter card and vote early.', { y: S.year + '-' + (S.year + 5) }), 'gov');
      const lead = S.job && S.job.k === 'civil' && S.job.post ? SY.POST[S.job.post].o : 0;
      const p = a < 21 || a > 65 || S.fl.record ? 0 : lead >= 5 ? 0.85 : lead >= 3 ? 0.4 : S.st.rep >= 72 ? 0.1 : 0;
      if (chance(S, p)) SY.enqueue(S, 'm_ungcu', { w: lead >= 5 || (lead >= 4 && S.st.rep > 75) ? 'q' : lead >= 3 || S.st.rep > 88 ? 'p' : 'x' });
    }
    if (S.fl.retake && a >= 19 && !S.edu.uni && !S.edu.voc && !S.mil) { S.fl.retake = 0; SY.examDay(S, 1); }
    SY.turnYear(S, g);
    if (a >= LAW.retire[S.me.sex] && !S.ret && !S.job && !S.biz && !S.abroad) SY.retireCheck(S);
  };

  /* ---------- first birthday ---------- */
  const TRAY = [
    { l: ['Cây bút', 'The pen'], fx: { iq: 4 }, r: ['Bạn vồ cây bút. Cả nhà nhìn nhau, tự nhiên thấy có trách nhiệm.', 'You grab the pen. The whole family suddenly feels responsible.'] },
    { l: ['Cái lược', 'The comb'], fx: { rep: 4 }, r: ['Bạn cầm cái lược, quẹt vào đầu ông nội. Ông bảo: đứa này khéo.', 'You take the comb and run it over your grandfather\'s head. Good with people, he decides.'] },
    { l: ['Tờ tiền', 'The banknote'], fx: { cash: 100000 }, r: ['Bạn nắm tờ tiền, không ai gỡ ra được. Mẹ giữ hộ.', 'You grip the banknote and nobody can get it back. Mum keeps it for you.'] },
    { l: ['Quả bóng', 'The ball'], fx: { hp: 4 }, r: ['Bạn chọn quả bóng rồi ném trúng đĩa xôi.', 'You choose the ball and throw it straight into the sticky rice.'] },
    { l: ['Nắm xôi', 'The sticky rice'], fx: { joy: 5 }, r: ['Bạn bỏ qua mọi đồ nghề và ăn xôi. Một lựa chọn rất thực tế.', 'You ignore every tool on the tray and eat. A practical choice.'] }
  ];
  E({ id: 'm_thoinoi', cat: 'life', t: ['Thôi nôi', 'First birthday'], d: ['Tròn một tuổi, cả nhà bày một mâm đồ vật trước mặt bạn. Món nào bạn chộp trước, người lớn sẽ bàn về nó suốt mười năm.', 'You turn one. The family lays out a tray of objects; whichever you grab first will be discussed for ten years.'],
    c: TRAY.map(x => ({ l: x.l, f: (S, g) => { g.fx(x.fx); return x.r; } })) });

  /* ---------- grade 10 ---------- */
  /* Tỷ lệ chỗ công lập: Hà Nội 0,60; TP.HCM 0,78 theo số liệu 2026; nơi khác 0,85 là ước tính */
  const share10 = P => P.vi === 'Hà Nội' ? 0.60 : P.big ? 0.78 : 0.85;
  const cut10 = s => 54 - (s < 0.7 ? 4 : s < 0.8 ? 11.5 : 16);
  const lg = (x, k) => 1 / (1 + Math.exp(-x / k));
  SY.odds10 = (S, k, b) => k === 'gifted' ? clamp(lg(S.st.iq + (b || 0) - 76, 3.4), 0.01, 0.97) : clamp(lg(S.st.iq + (b || 0) - cut10(share10(SY.D.prov[S.me.bp])), 3.6), 0.03, 0.99);
  const pct = p => Math.round(p * 100) + '%';
  function toHigh(S, ty, nm) { S.edu.lv = 'high'; S.edu.grade = 10; S.edu.ty = ty; S.edu.hs = nm; }
  E({ id: 'm_lop10', cat: 'edu', t: ['Sau lớp 9', 'After grade 9'],
    p: (S, g) => {
      const D = SY.D, G = D.gif.filter(x => x.p === S.me.bp), H = D.high.filter(x => x.p === S.me.bp), P = D.prov[S.me.bp];
      const near = D.col.filter(c => P.reg === D.prov[c.p].reg), pool = near.length ? near : D.col, c = pick(S, pool), pr = pick(S, c.pr);
      return { G, g: G.length ? pick(S, G) : null, h: H.length ? pick(S, H).n : null, c: { n: c.n, en: c.en, v: pr[0], ve: pr[1], f: pr[2] } };
    },
    d: (S, g, p) => X('Bạn học xong trung học cơ sở. Kỳ thi lớp 10 lấy điểm Toán, Ngữ văn và Tiếng Anh. Không phải ai cũng có chỗ ở trường công.', 'You finish lower secondary school. The grade 10 exam covers maths, literature and English, and not everyone gets a public place.'),
    c: [
      { l: (S, g, p) => p.G && p.G.length > 1 ? ['Thi trường chuyên', 'Try for a gifted school'] : ['Thi ' + p.g.n, 'Try for ' + p.g.en], s: S => X('Khả năng đỗ khoảng {p}, tùy lớp chuyên. Trượt vẫn còn trường công', 'About {p}, depending on the class; a public school is the fallback', { p: pct(SY.odds10(S, 'gifted')) }), if: (S, g, p) => !!p.g && S.st.iq > 58,
        f: (S, g, p) => SY.goGifted(S, p) },
      { l: ['Thi trường công lập', 'Sit for a public school'], s: S => X('Khả năng đỗ {p}', 'Chance {p}', { p: pct(SY.odds10(S, 'pub')) }), f: (S, g, p) => SY.ask10(S, 'pub', p) },
      { l: ['Học trường tư', 'Go to a private school'], s: ['Học phí khoảng 36 triệu một năm (ước tính)', 'Fees about 36m a year (estimate)'], if: S => S.fam.q >= 3, f: (S, g) => { toHigh(S, 'private', ['trường THPT tư thục', 'a private high school']); S.fl.extra = 1; g.fx({ joy: 2 }); return ['Bạn vào lớp 10 trường tư. Bố mẹ xem lại sổ chi tiêu.', 'You start grade 10 at a private school. Your parents reopen the household accounts.']; } },
      { l: ['Học trung cấp nghề', 'Take a vocational course'], s: ['Tốt nghiệp THCS học trung cấp không phải đóng học phí', 'No tuition for lower-secondary graduates'], f: (S, g, p) => {
        S.edu.lv = 'voc'; S.edu.grade = 0; S.edu.voc = { lv: 'tc', y: 0, len: 3, t: 0, f: p.c.f, n: [p.c.v, p.c.ve], sn: [p.c.n, p.c.en] };
        return X('Bạn vào học {n} ở {s}, vừa học nghề vừa học văn hóa.', 'You enrol in {n} at {s}, learning a trade alongside school subjects.', { n: [p.c.v.toLowerCase(), p.c.ve.toLowerCase()], s: [p.c.n, p.c.en] }); } },
      { l: ['Nghỉ học, đi làm', 'Leave school and work'], s: ['Từ 15 tuổi được ký hợp đồng lao động', 'You can sign a labour contract from 15'], f: (S, g) => { S.edu.lv = 'out'; S.edu.grade = 0; g.fx({ joy: -4 }); g.bond('mother', -5).bond('father', -5); return ['Bạn nghỉ học. Mẹ cất chồng vở vào thùng, không vứt.', 'You leave school. Your mother puts the notebooks in a box and does not throw them away.']; } }
    ] });
  /* kết quả thi lớp 10; b là phần cộng hoặc trừ của câu quyết định */
  SY.lop10 = function (S, g, k, p, b) {
    if (k !== 'gifted') return pub(S, g, p, ['', ''], b);
    const cl = p.s ? SY.drawCl(S, p, b) : null;
    if (cl || (!p.s && g.chance(SY.odds10(S, 'gifted', b)))) {
      toHigh(S, 'gifted', [p.g.n, p.g.en]); if (cl) S.edu.cl = cl; g.fx({ joy: 10, rep: 4 });
      return cl && cl !== p.s ? X('Bạn trượt {a} nhưng đỗ nguyện vọng hai: {c}, {s}.', 'You miss {a} but your second choice takes you: {c}, {s}.', { a: SY.clName(p.s), c: SY.clName(cl), s: S.edu.hs }) : cl ? X('Bạn đỗ {c}, {s}. Tối đó cả xóm biết.', 'You get into {c} at {s}. The whole street knows by evening.', { c: SY.clName(cl), s: S.edu.hs }) : X('Bạn đỗ {s}. Tối đó cả xóm biết.', 'You get into {s}. The whole street knows by evening.', { s: S.edu.hs });
    }
    return pub(S, g, p, ['Bạn trượt trường chuyên. ', 'You miss the gifted school. '], b);
  };
  function pub(S, g, p, pre, b) {
    if (g.chance(SY.odds10(S, 'pub', b))) {
      toHigh(S, 'public', p.h ? SY.hsName(p.h) : X('một trường THPT công lập ở {p}', 'a public high school in {p}', { p: [SY.D.prov[S.me.bp].vi, SY.D.prov[S.me.bp].en] }));
      g.fx({ joy: 5 }); return X('{x}Bạn đỗ {s}.', '{x}You get into {s}.', { x: pre, s: S.edu.hs });
    }
    g.fx({ joy: -9 });
    if (S.fam.q >= 3) { toHigh(S, 'private', ['trường THPT tư thục', 'a private high school']); return X('{x}Không đủ điểm vào trường công, bạn học trường tư.', '{x}You miss the public cutoff and go to a private school.', { x: pre }); }
    toHigh(S, 'gdtx', ['trung tâm giáo dục thường xuyên', 'a continuing education centre']); S.st.iq = clamp(S.st.iq - 1);
    return X('{x}Không đủ điểm vào trường công, bạn học ở trung tâm giáo dục thường xuyên. Bằng tốt nghiệp như nhau.', '{x}You miss the public cutoff and study at a continuing education centre. The diploma is the same.', { x: pre });
  }

  /* ---------- exam, results, wishes ---------- */
  const ELECT = ['anh', 'ly', 'hoa', 'sinh', 'su', 'dia', 'ktpl', 'tin', 'cncn', 'cnnn'];
  SY.ELECT = ELECT;
  E({ id: 'm_monthi', ui: 'subjects', cat: 'edu', t: ['Chọn môn thi tốt nghiệp', 'Pick your exam subjects'], d: ['Toán và Ngữ văn là bắt buộc. Bạn chọn thêm hai môn, và hai môn đó quyết định bạn nộp được vào ngành nào.', 'Maths and literature are compulsory. You add two more, and those two decide which majors you can apply to.'] });
  SY.setSubjects = function (S, a, b) {
    if (!S.q[0] || S.q[0].id !== 'm_monthi' || a === b || !ELECT.includes(a) || !ELECT.includes(b)) return false;
    S.q.shift(); S.edu.subs = [a, b];
    log(S, X('Bạn đăng ký thi Toán, Ngữ văn, {a} và {b}.', 'You register for maths, literature, {a} and {b}.', { a: SY.SUBJ[a], b: SY.SUBJ[b] }), 'edu');
    return true;
  };
  /* điểm dự kiến khi chọn môn: năng lực thật cộng sai số, không tiết lộ điểm thi */
  SY.guess = (S, s) => { const st = SY.D.exam[s], T = { toan: 'toan', van: 'van', anh: 'anh', ly: 'tn', hoa: 'tn', sinh: 'tn', tin: 'toan', cncn: 'tn', cnnn: 'tn', su: 'xh', dia: 'xh', ktpl: 'xh' }; return clamp(st[0] + st[1] * (0.88 * SY.examBase(S) + S.tal[T[s]] + (S.edu.cl === s ? 0.3 : 0)), 0.5, 9.8); };
  E({ id: 'm_diemthi', ui: 'exam', cat: 'edu', t: ['Phiếu báo điểm', 'Exam results'], d: ['Điểm thi tốt nghiệp THPT đã có.', 'Your high school graduation exam results are in.'] });
  SY.closeExam = function (S) {
    if (!S.q[0] || S.q[0].id !== 'm_diemthi') return;
    S.q.shift();
    const e = S.edu.exam, free = SY.awExempt(S); if (free) e.pass = true;
    log(S, X('Thi tốt nghiệp THPT: {s}. Điểm xét tốt nghiệp {g}.', 'Graduation exam: {s}. Graduation score {g}.', { s: [0, 1].map(k => e.subs.map(s => SY.SUBJ[s][k] + ' ' + SY.num(e.sc[s], 2)[k]).join(', ')), g: SY.num(e.grad, 2) }), 'edu', { k: 'exam' });
    if (free) log(S, ['Là thành viên đội tuyển Olympic, bạn được miễn thi tốt nghiệp. Trò chơi vẫn cho bạn thi để có điểm nộp vào các trường.', 'As an Olympic team member you are exempt from the graduation exam. The game still lets you sit it so you have marks to apply with.'], 'edu');
    SY.enqueue(S, e.pass ? 'm_nguyenvong' : 'm_truottn'); S.q.unshift(S.q.pop());
  };
  E({ id: 'm_nguyenvong', ui: 'wishes', cat: 'edu', t: ['Đăng ký nguyện vọng', 'University wishes'], d: ['Tối đa 15 nguyện vọng, trong đó tối đa 5 nguyện vọng ngành sư phạm. Bạn trúng tuyển nguyện vọng cao nhất mà bạn đủ điểm.', 'Up to 15 wishes, at most 5 of them teacher training. You get the highest one you qualify for.'] });
  SY.doWishes = function (S, list) {
    if (!S.q[0] || S.q[0].id !== 'm_nguyenvong') return null;
    S.q.shift();
    if (!list.length) { SY.enqueue(S, 'm_truotdh', { no: 1 }); return null; }
    const r = SY.submitWishes(S, list);
    if (!r.hit) SY.enqueue(S, 'm_truotdh', { no: 0 });
    return r;
  };
  function collegeP(S, g) {
    const D = SY.D, P = D.prov[S.me.p], l = [];
    for (let i = 0; i < 12 && l.length < 4; i++) {
      const c = wpick(S, D.col, x => x.p === S.me.p ? 6 : D.prov[x.p].reg === P.reg ? 2 : 0.5), k = pick(S, c.pr);
      if (!l.some(x => x.n === c.n && x.v === k[0])) l.push({ n: c.n, en: c.en, p: c.p, v: k[0], ve: k[1], f: k[2], len: k[3], t: k[4], te: k[5] });
    }
    return { l };
  }
  E({ id: 'm_truongnghe', cat: 'edu', t: ['Chọn trường cao đẳng', 'Choose a college'], d: ['Thời gian học ngắn, học phí nhẹ, ra trường có việc làm sớm hơn các bạn cùng lớp.', 'Shorter, cheaper, and you start earning before your classmates.'], p: collegeP,
    c: (S, g, p) => p.l.map(k => ({ l: [k.v + ', ' + k.n, k.ve + ', ' + k.en], s: X('{y} năm, học phí {t} một năm{e}', '{y} years, tuition {t} a year{e}', { y: k.len, t: M(k.t), e: k.te ? [' (ước tính)', ' (estimate)'] : ['', ''] }),
      f: S => { S.edu.lv = 'voc'; S.edu.voc = { lv: 'cd', y: 0, len: k.len, t: k.t, f: k.f, n: [k.v, k.ve], sn: [k.n, k.en] }; if (k.p !== S.me.p) { S.me.p = k.p; S.fl.moved = 1; } if (S.job) SY.leaveJob(S, 'switch'); return X('Bạn nhập học ngành {n}, {s}.', 'You enrol in {n} at {s}.', { n: [k.v, k.ve], s: [k.n, k.en] }); } }))
      .concat([{ l: ['Thôi, để sau', 'Not now'], f: () => ['Bạn cất tờ rơi tuyển sinh vào ngăn kéo.', 'You put the brochures in a drawer.'] }]) });
  const retake = { l: ['Ôn thi lại năm sau', 'Study and retake next year'], s: ['Mất một năm, điểm thường khá hơn', 'Costs a year, scores usually improve'], f: (S, g) => { S.fl.retake = 1; S.fl.prep = Math.min(0.5, (S.fl.prep || 0) + 0.18); S.st.iq = clamp(S.st.iq + 1.5); g.fx({ joy: -4 }); return ['Bạn dán thời khóa biểu ôn thi lên tường. Mọi người hỏi thăm rất nhẹ nhàng.', 'You tape a revision timetable to the wall. Everyone asks about it very gently.']; } };
  const goWork = { l: ['Đi làm luôn', 'Start working'], s: ['Xem bảng tuyển dụng ở mục Học và việc', 'See the job board under School and work'], f: (S, g) => { S.edu.lv = 'done'; const r = SY.autoJob(S); return r || ['Bạn bắt đầu tìm việc.', 'You start looking for work.']; } };
  E({ id: 'm_truotdh', cat: 'edu', t: (S, g, p) => p.no ? ['Không đăng ký đại học', 'No university application'] : ['Trượt đại học', 'No university place'], d: ['Bạn bè chia nhau đi mua vali. Bạn cần một kế hoạch khác.', 'Your friends are shopping for suitcases. You need another plan.'],
    c: [{ l: ['Học cao đẳng', 'Go to college'], f: S => { S.q.unshift({ id: 'm_truongnghe', p: collegeP(S, SY.G(S)) }); return null; } }, retake, goWork] });
  E({ id: 'm_truottn', cat: 'edu', t: ['Trượt tốt nghiệp', 'You fail the graduation exam'], d: ['Điểm xét tốt nghiệp dưới 5 hoặc có môn bị điểm liệt. Hồ sơ của bạn dừng ở "đã học hết lớp 12".', 'Your graduation score is under 5, or one paper was at the disqualifying minimum. Your form stops at "completed grade 12".'], c: [retake, goWork] });

  /* ---------- paying for university ---------- */
  E({ id: 'm_vay', cat: 'money', t: ['Tiền đâu đi học?', 'How to pay for it?'],
    d: (S, g, p) => X('Một năm học và ăn ở hết khoảng {n}. Gia đình lo được chừng {c}.', 'A year of tuition and living costs about {n}. Your family can cover about {c}.', { n: M(p.need), c: M(p.cap) }),
    law: (S) => { const u = S.edu.uni; return u && STEM.includes(SY.D.uni[u.u].maj[u.m].f) ? ['Quyết định 29/2025/QĐ-TTg: sinh viên STEM vay toàn bộ học phí và tối đa 5 triệu đồng một tháng sinh hoạt phí, lãi 4,8% một năm.', 'Decision 29/2025: STEM students may borrow full tuition plus up to 5m a month for living costs at 4.8% a year.'] : null; },
    c: [
      { l: ['Vay chương trình STEM', 'Take the STEM loan'], s: ['Lãi 4,8% một năm', '4.8% a year'], if: S => S.edu.uni && STEM.includes(SY.D.uni[S.edu.uni.u].maj[S.edu.uni.m].f) && S.edu.exam && S.edu.exam.hb >= 6.5, f: (S, g) => { S.edu.uni.loan = 'stem'; return ['Bạn ký hồ sơ vay vốn STEM ở Ngân hàng Chính sách xã hội.', 'You sign up for the STEM loan at the Social Policy Bank.']; } },
      { l: ['Vay vốn sinh viên', 'Take a student loan'], s: ['Lãi 6,6% một năm, tối đa 40 triệu một năm (ước tính)', '6.6% a year, up to 40m a year (estimate)'], f: S => { S.edu.uni.loan = 'stu'; return ['Bạn vay vốn sinh viên. Chữ ký run hơn bình thường.', 'You take the student loan. Your signature is shakier than usual.']; } },
      { l: ['Đi làm thêm', 'Work part time'], s: ['12 giờ một tuần, điểm có thể giảm', '12 hours a week; grades may slip'], f: S => { S.edu.uni.pt = 1; return ['Bạn nhận việc chạy bàn buổi tối.', 'You take evening shifts waiting tables.']; } },
      { l: ['Làm thêm thật nhiều', 'Work a lot'], s: ['22 giờ một tuần', '22 hours a week'], f: (S, g) => { S.edu.uni.pt = 2; g.fx({ hp: -3 }); return ['Ban ngày bạn là sinh viên, ban đêm là nhân viên cửa hàng tiện lợi.', 'Student by day, convenience store clerk by night.']; } }
    ] });
  E({ id: 'm_thieutien', cat: 'money', t: ['Hết tiền giữa kỳ', 'Out of money mid-term'], d: ['Hai kỳ liền bạn ăn mì tôm từ ngày 20. Phòng tài vụ gửi email nhắc học phí.', 'Two terms in a row you live on instant noodles from the 20th. The finance office emails about tuition.'],
    c: [
      { l: ['Vay vốn sinh viên', 'Take a student loan'], s: ['Lãi 6,6% một năm', '6.6% a year'], f: S => { if (S.edu.uni) S.edu.uni.loan = 'stu'; return ['Bạn làm hồ sơ vay vốn sinh viên.', 'You apply for a student loan.']; } },
      { l: ['Tăng giờ làm thêm', 'Take more shifts'], f: (S, g) => { if (S.edu.uni) S.edu.uni.pt = Math.min(2, S.edu.uni.pt + 1); g.fx({ joy: -3 }); return ['Bạn xin thêm ca. Quản lý mừng ra mặt.', 'You ask for more shifts. The manager is delighted.']; } },
      { l: ['Bỏ học', 'Drop out'], f: (S, g) => { SY.stemBack(S); S.edu.uni = null; S.edu.lv = 'done'; g.fx({ joy: -12, rep: -3 }); return ['Bạn trả phòng, mang chồng giáo trình ra tiệm sách cũ.', 'You give up your room and take the textbooks to a second-hand shop.']; } }
    ] });

  /* ---------- after graduation ---------- */
  /* nhận việc có khả năng nhất trên bảng; dùng cho lựa chọn "đi làm luôn" */
  SY.autoJob = function (S) {
    const b = SY.makeBoard(S); if (!b.length) return null;
    const deg = SY.topDeg(S), sc = x => SY.jobOdds(S, x) * (deg && SY.D.occ[x.o].f.includes(deg.f) ? 1.6 : 1) * Math.sqrt(x.gross / 1e7);
    const o = b.map((x, i) => [i, sc(x)]).sort((x, y) => y[1] - x[1]).slice(0, 4);
    for (const [i] of o) { const r = SY.applyJob(S, i); if (r && r.ok) { S.log[S.log.length - 1].i.pop(); return r.t; } }
    return ['Bạn nộp bốn hồ sơ, chưa nơi nào nhận.', 'You send four applications and nobody takes you yet.'];
  };
  E({ id: 'm_ratruong', cat: 'edu', t: ['Ra trường', 'After graduation'], d: ['Tấm bằng còn thơm mùi mực. Họ hàng đã hỏi lương bao nhiêu.', 'The ink on your diploma is still fresh. Relatives are already asking about your salary.'],
    c: [
      { l: ['Rải hồ sơ, nhận việc phù hợp đầu tiên', 'Apply widely and take the first good fit'], f: S => SY.autoJob(S) },
      { l: ['Tự chọn trên bảng tuyển dụng', 'Choose from the job board myself'], s: ['Mở mục Học và việc', 'Open School and work'], f: () => ['Bạn mở bảng tuyển dụng, pha một ấm trà đặc.', 'You open the job board and make strong tea.'] },
      { l: ['Học tiếp thạc sĩ', "Go straight to a master's"], s: ['2 năm, có đường học bổng', '2 years, with scholarship routes'], if: S => SY.hasDeg(S, 'dh') && !SY.hasDeg(S, 'ths') && !S.edu.pg, f: S => { S.q.unshift({ id: 'm_sauhoc', p: { lv: 'ths' } }); return null; } },
      { l: ['Nghỉ một thời gian', 'Take some time off'], f: (S, g) => { g.fx({ joy: 7 }); g.bond('father', -3); return ['Bạn nghỉ vài tháng để "tìm bản thân". Bản thân chủ yếu nằm trên giường.', 'You take a few months to find yourself. You are mostly in bed.']; } }
    ] });
  E({ id: 'm_lucluong', cat: 'gov', t: ['Phân công công tác', 'Your first posting'], d: (S, g, p) => p.k === 'police' ? ['Bạn tốt nghiệp trường công an. Đơn vị hỏi nguyện vọng nơi công tác.', 'You graduate from the police academy. The unit asks where you would like to serve.'] : ['Bạn tốt nghiệp trường quân đội. Đơn vị hỏi nguyện vọng nơi công tác.', 'You graduate from the military academy. The unit asks where you would like to serve.'],
    c: [
      { l: ['Xin về gần nhà', 'Ask to be near home'], f: (S, g, p) => { S.me.p = S.me.bp; SY.joinArms(S, p.k); g.bond('mother', 6); return null; } },
      { l: ['Nhận nơi khó khăn', 'Volunteer for a hard posting'], s: ['Uy tín tăng, xa nhà', 'Better standing, far from home'], f: (S, g, p) => { const far = SY.D.prov.map((x, i) => i).filter(i => !SY.D.prov[i].city); S.me.p = pick(S, far); S.fl.moved = 1; SY.joinArms(S, p.k); g.fx({ rep: 6, joy: -3 }).perf(8); return X('Bạn nhận công tác ở {p}.', 'You are posted to {p}.', { p: [SY.prov(S).vi, SY.prov(S).en] }); } }
    ] });
  E({ id: 'm_chungchi', cat: 'work', t: ['Kỳ kiểm tra cấp phép hành nghề', 'Medical licensing test'], d: ['Đủ 12 tháng thực hành, bạn được dự kỳ kiểm tra đánh giá năng lực. Đỗ mới được tự mình khám bệnh, kê đơn.', 'With 12 months of practice done you may sit the national competency test. Only then can you treat patients on your own.'],
    law: ['Luật Khám bệnh, chữa bệnh 2023: bác sĩ thực hành 12 tháng, từ 2027 phải qua kỳ kiểm tra của Hội đồng Y khoa Quốc gia.', 'Medical Examination and Treatment Law 2023: doctors need 12 months of practice and, from 2027, a pass in the National Medical Council test.'],
    c: [
      { l: ['Nghỉ trực để ôn', 'Take leave to revise'], s: S => X('Khả năng đỗ {p}', 'Chance {p}', { p: pct(licP(S, 0.14)) }), f: (S, g) => lic(S, g, 0.14) },
      { l: ['Thi luôn', 'Just sit it'], s: S => X('Khả năng đỗ {p}', 'Chance {p}', { p: pct(licP(S, 0)) }), f: (S, g) => lic(S, g, 0) }
    ] });
  const licP = (S, b) => clamp(0.58 + (S.st.iq - 72) / 60 + b, 0.2, 0.97);
  function lic(S, g, b) {
    if (b) g.pay(6e6);
    if (g.chance(licP(S, b))) { S.fl.lic = S.age; g.fx({ joy: 9, rep: 4 }); return ['Bạn đỗ và được cấp giấy phép hành nghề.', 'You pass and receive your licence to practise.']; }
    g.fx({ joy: -8 }); return ['Bạn trượt kỳ kiểm tra. Năm sau thi lại.', 'You fail the test. You can try again next year.'];
  }

  /* ---------- military service ---------- */
  E({ id: 'm_nghiavu', cat: 'gov', t: ['Lệnh gọi nhập ngũ', 'Call-up papers'], d: ['Bạn khám sức khỏe đạt và nhận lệnh gọi nhập ngũ, 24 tháng. Cả xóm đã biết trước bạn.', 'You pass the medical and receive call-up papers for 24 months. The whole street knew before you did.'],
    law: ['Nam từ 18 đến hết 25 tuổi, tới hết 27 tuổi nếu từng tạm hoãn vì học đại học, cao đẳng. Không chấp hành lệnh gọi bị phạt tới 75 triệu đồng.', 'Men aged 18 to 25, or 27 if deferred for university or college. Refusing the call-up brings a fine of up to 75m.'],
    c: [
      { l: ['Lên đường', 'Report for duty'], s: ['24 tháng, xuất ngũ nhận khoảng 25,3 triệu', '24 months; about 25.3m on discharge'], f: S => { SY.enlist(S); return null; } },
      { l: ['Xin tạm hoãn vì là lao động duy nhất', 'Ask for deferral as sole breadwinner'], if: (S, g) => g.kids.length > 0 || (!!g.parent() && S.fam.q <= 2), f: (S, g) => { if (g.chance(0.55)) return ['Hội đồng nghĩa vụ quân sự đồng ý cho bạn tạm hoãn.', 'The military service council grants your deferral.']; SY.enlist(S); return ['Đơn tạm hoãn không được chấp nhận.', 'Your deferral request is refused.']; } },
      { l: ['Trốn', 'Dodge it'], s: ['Phạt 50 đến 75 triệu, tái phạm có thể bị xử lý hình sự', 'A 50 to 75m fine; repeat offenders can be prosecuted'], f: (S, g) => {
        const fine = g.ri(50, 75) * 1e6; S.fl.dodge = (S.fl.dodge || 0) + 1; g.pay(fine); g.fx({ rep: -9, joy: -8 });
        if (S.fl.dodge > 1) { S.fl.record = S.age; if (S.job) SY.leaveJob(S, 'fired'); return X('Bạn trốn lần thứ hai: nộp phạt {f} và bị xử lý hình sự. Lý lịch từ nay có án tích.', 'You dodge a second time: a {f} fine and a criminal case. You now have a record.', { f: M(fine) }); }
        return X('Bạn bị xử phạt {f}. Ủy ban xã đọc tên bạn trên loa.', 'You are fined {f}. The commune reads your name over the loudspeaker.', { f: M(fine) }); } }
    ] });

  /* ---------- retirement ---------- */
  E({ id: 'm_nghihuu', cat: 'work', t: ['Đến tuổi nghỉ hưu', 'Retirement age'],
    d: (S, g, p) => {
      const c = SY.pensionCalc(S), z = p.arms ? X('Bạn đã hết hạn tuổi phục vụ theo quân hàm.', 'You reach the age limit for your rank.') : X('Bạn {a} tuổi, đủ tuổi nghỉ hưu theo Bộ luật Lao động.', 'At {a} you reach retirement age under the Labour Code.', { a: S.age });
      return c.y >= 15 ? X('{z} Với {y} năm đóng bảo hiểm xã hội, tỷ lệ hưởng là {r}%, lương hưu khoảng {p} một tháng.', '{z} With {y} years of social insurance your rate is {r}%, a pension of about {p} a month.', { z, y: c.y, r: Math.round(c.rate * 100), p: M(c.pen) })
        : X('{z} Bạn mới đóng bảo hiểm xã hội {y} năm, chưa đủ 15 năm để có lương hưu.', '{z} You have {y} years of social insurance, short of the 15 needed for a pension.', { z, y: c.y });
    },
    law: ['Người bắt đầu đóng bảo hiểm sau 1/7/2025 chỉ được rút một lần khi đủ tuổi hưu mà chưa đủ 15 năm đóng, hoặc trong vài trường hợp đặc biệt.', 'People who joined after 1 July 2025 can withdraw in one go only if they reach retirement age with under 15 years paid in, or in a few special cases.'],
    c: [
      { l: ['Nhận sổ hưu', 'Take the pension'], s: S => S.biz && !S.biz.off ? ['Nghỉ hẳn, sang nhượng cơ sở hoặc giao cho con đã hẹn', 'Stop for good: the business is sold, or goes to the child you promised it to'] : null, if: S => S.si.y >= 15, f: S => { SY.leaveBiz(S); SY.retire(S, 'pension'); return null; } },
      { l: ['Rút bảo hiểm một lần', 'Withdraw in one go'], s: S => M(SY.pensionCalc(S).once), if: S => S.si.y > 0 && S.si.y < 15, f: S => { SY.leaveBiz(S); SY.retire(S, 'once'); return null; } },
      { l: S => S.si.y >= 15 ? ['Nhận sổ hưu và tiếp tục kinh doanh', 'Take the pension and keep the business'] : ['Nghỉ hưu và tiếp tục kinh doanh', 'Retire and keep the business'], s: ['Giữ nguyên cơ sở, không phải đóng bảo hiểm nữa', 'The business stays yours, with no more insurance to pay'], if: S => !!S.biz && !S.biz.off, f: S => { SY.retire(S, S.si.y >= 15 ? 'pension' : 'once'); return null; } },
      { l: ['Làm tiếp vài năm', 'Keep working a few years'], s: ['Vẫn đóng bảo hiểm', 'Insurance contributions continue'], if: (S, g, p) => !p.arms && !(S.job && ['civil', 'unit'].includes(S.job.k) && S.job.u !== 'gvtu') && !!(S.job || S.biz) && S.age < 72, f: S => { S.fl.workOn = S.age; return ['Bạn chưa muốn nghỉ. Sổ hưu cứ để trong ngăn kéo.', 'You are not ready to stop. The pension book can wait.']; } },
      { l: ['Nghỉ, không có lương hưu', 'Stop without a pension'], s: ['Đủ 75 tuổi nhận trợ cấp hưu trí xã hội 540.000 đ một tháng', 'The 540,000 a month social pension starts at 75'], if: S => S.si.y < 15, f: S => { if (S.job) SY.leaveJob(S, 'retire'); SY.leaveBiz(S); S.ret = { pen: 0, a: S.age }; return ['Bạn nghỉ làm. Nguồn sống là tiền tiết kiệm và con cháu.', 'You stop working and live on savings and family.']; } },
      { l: ['Kéo dài thời gian công tác ở trường', 'Stay on at the university'], s: S => X(SY.schExt(S) && !(S.st.hp >= 40 && (S.job.rate || []).slice(-1)[0] >= 3) ? 'Cần đủ sức khỏe và xếp loại tốt năm vừa qua' : 'Tới {n} tuổi, không giữ chức quản lý', SY.schExt(S) && !(S.st.hp >= 40 && (S.job.rate || []).slice(-1)[0] >= 3) ? 'Needs good health and a good rating last year' : 'Until {n}, with no management post', { n: SY.schExt(S) }), if: S => SY.schExt(S) > S.age, off: S => S.st.hp < 40 || (S.job.rate || []).slice(-1)[0] < 3, f: S => { S.fl.ext = SY.schExt(S); S.job.lab = null; return X('Trường còn cần bạn. Bạn dạy tiếp tới {n} tuổi theo Luật Nhà giáo và bàn giao các chức vụ quản lý.', 'The university still needs you. Under the Law on Teachers you teach on until {n} and hand over any management post.', { n: S.fl.ext }); } }
    ] });

  /* ---------- office ---------- */
  E({ id: 'm_bonhiem', cat: 'gov', t: ['Cơ hội bổ nhiệm', 'A post is open'], d: (S, g, p) => X('Tập thể lãnh đạo giới thiệu bạn vào chức vụ {t}. {b}.', 'The leadership proposes you as {t}. {b}.', { t: SY.POST[p.k].t, b: SY.POST[p.k].by }),
    law: (S, g, p) => SY.POST[p.k].asm ? ['Điều kiện của chức danh này trong trò chơi là giả định.', 'The conditions for this post are an assumption of the game.'] : ['Nghị định 334/2025/NĐ-CP: trong quy hoạch, xếp loại tốt 3 năm liền, đủ lý luận chính trị, đủ tuổi làm trọn 5 năm.', 'Decree 334/2025: named in the plan, rated good three years running, political theory completed, five years left before retirement.'],
    c: [
      { l: ['Nhận nhiệm vụ', 'Accept'], f: (S, g, p) => { if (S.job && S.job.k === 'civil') SY.appoint(S, p.k); return null; } },
      { l: ['Xin ở lại làm chuyên môn', 'Stay in specialist work'], f: (S, g) => { g.fx({ joy: 3, rep: -1 }); return ['Bạn xin tiếp tục làm chuyên môn. Có người bảo bạn dại, có người bảo bạn khôn.', 'You ask to stay a specialist. Some call it foolish, others wise.']; } }
    ] });
  E({ id: 'm_ungcu', cat: 'gov', t: ['Được giới thiệu ứng cử', 'Nominated for election'], d: (S, g, p) => X('Nơi bạn công tác giới thiệu bạn ứng cử đại biểu {n}. Phía trước là ba vòng hiệp thương và lá phiếu cử tri.', 'You are nominated to stand for {n}. Ahead lie three rounds of consultation and the voters.', { n: { x: ['HĐND cấp xã', "the commune People's Council"], p: ['HĐND cấp tỉnh', "the provincial People's Council"], q: ['Quốc hội', 'the National Assembly'] }[p.w] }),
    law: ['Đủ 21 tuổi được ứng cử. Người trúng cử phải được hơn một nửa số phiếu hợp lệ.', 'Candidates must be 21. Winners need more than half of the valid votes.'],
    c: [
      { l: ['Đồng ý ứng cử', 'Stand'], f: (S, g, p) => SY.runFor(S, p.w, false) },
      { l: ['Xin rút', 'Decline'], f: () => ['Bạn xin rút khỏi danh sách giới thiệu.', 'You withdraw your name.'] }
    ] });

  /* ---------- marriage and divorce ---------- */
  const who = (S, id) => S.rel.find(r => r.id === id);
  const wedC = [
    { l: ['Báo hỷ, ăn bữa cơm hai nhà', 'Sign the papers and share a family meal'], c: 30e6 }, { l: ['Đám cưới vừa phải', 'A medium wedding'], c: 180e6 }, { l: ['Tiệc khách sạn, 60 mâm', 'A hotel banquet for 600'], c: 480e6 }
  ];
  E({ id: 'm_cuoi', cat: 'love', t: ['Tính chuyện cưới', 'Talking about marriage'], d: (S, g, p) => { const r = who(S, p.id); return X('Bạn và {n} ngồi tính chuyện lâu dài. Hai bên gia đình đã bắt đầu đếm mâm.', 'You and {n} talk about the long term. Both families are already counting tables.', { n: r ? r.n : '' }); },
    law: (S, g, p) => { const r = who(S, p.id); return r && r.sex === S.me.sex ? ['Pháp luật hiện hành không cấm đám cưới nhưng không thừa nhận hôn nhân giữa người cùng giới, nên hai người không đăng ký kết hôn được.', 'Current law allows the ceremony but does not recognise same-sex marriage, so you cannot register.'] : ['Nam đủ 20 tuổi, nữ đủ 18 tuổi, đăng ký tại UBND cấp xã.', "Men must be 20 and women 18. You register at the commune People's Committee."]; },
    c: wedC.map((w, i) => ({ l: w.l, s: S => X('Khoảng {c} trước tiền mừng (ước tính)', 'About {c} before gifts (estimate)', { c: M(w.c * SY.costK(S.me.p)) }), f: (S, g, p) => {
      const r = who(S, p.id); if (!r || !r.alive || r.role !== 'partner') return ['Chuyện cưới xin dừng lại.', 'The wedding does not happen.'];
      if (r.c < 45 && g.chance(0.6)) { g.fx({ joy: -9 }).bond(r, -8); return X('{n} bảo cần thêm thời gian.', '{n} says it is too soon.', { n: SY.short(r.n) }); }
      SY.wed(S, r, i); return null; } })).concat([{ l: ['Để sang năm', 'Leave it for now'], f: (S, g, p) => { const r = who(S, p.id); g.bond(r, -3); return ['Hai người hẹn sang năm tính tiếp.', 'You agree to talk again next year.']; } }]) });
  E({ id: 'm_lyhon', cat: 'love', t: ['Ly hôn', 'Divorce'], d: (S, g, p) => { const r = who(S, p.id); return X('Bạn đặt vấn đề ly hôn với {n}.', 'You raise the question of divorce with {n}.', { n: r ? r.n : '' }); },
    law: ['Có thể thuận tình ly hôn hoặc một bên xin ly hôn. Chồng không được đơn phương xin ly hôn khi vợ đang mang thai hoặc nuôi con dưới 12 tháng. Tài sản chung về nguyên tắc chia đôi.', 'Divorce can be by consent or filed by one side. A husband may not file while his wife is pregnant or raising a child under 12 months. Joint property is split in half as a rule.'],
    c: [
      { l: ['Tiến hành thủ tục', 'Go ahead'], off: (S, g) => S.me.sex === 'M' && g.spouse && g.spouse.sex === 'F' && g.spouse.reg !== false && (!!S.fl.preg || g.kids.some(k => k.age < 1)), f: (S, g) => { if (g.spouse) SY.divorce(S, 'me'); return null; } },
      { l: ['Nghĩ lại', 'Think again'], f: (S, g) => { if (g.spouse) g.bond(g.spouse, 2); return ['Bạn cất tờ đơn. Hai người ăn tối trong im lặng, nhưng cùng bàn.', 'You put the form away. Dinner is silent, but at the same table.']; } }
    ] });
  E({ id: 'm_lydi', cat: 'love', t: ['Người bạn đời muốn chia tay', 'Your spouse wants out'], d: (S, g) => X('{n} đặt lá đơn ly hôn lên bàn. "Tôi đã nghĩ rất lâu rồi", {n} nói.', '{n} puts divorce papers on the table. "I have thought about it for a long time," {n} says.', { n: g.nm(g.spouse) }),
    c: [
      { l: ['Xin thêm cơ hội', 'Ask for another chance'], s: ['Cần thời gian và thành ý', 'Takes time and effort'], f: (S, g) => { const sp = g.spouse; if (!sp) return null; if (g.chance(0.45)) { g.bond(sp, 24).fx({ joy: 3 }); return X('{n} gấp lá đơn lại. Hai người bắt đầu đi bộ cùng nhau mỗi tối.', '{n} folds the papers. You start taking walks together every evening.', { n: g.nm(sp) }); } SY.divorce(S, 'them'); return null; } },
      { l: ['Ký', 'Sign'], f: (S, g) => { if (g.spouse) SY.divorce(S, 'them'); return null; } }
    ] });

  /* ---------- debt ---------- */
  E({ id: 'm_vono', cat: 'money', t: ['Nợ chồng nợ', 'Drowning in debt'], d: S => X('Tổng nợ tiêu dùng của bạn là {v}. Điện thoại đổ chuông cả giờ nghỉ trưa.', 'Your consumer debt has reached {v}. The phone rings even at lunch.', { v: M(S.loans.filter(l => l.k === 'cons').reduce((s, l) => s + l.bal, 0)) }),
    c: [
      { l: ['Đàm phán giãn nợ với ngân hàng', 'Negotiate with the bank'], f: (S, g) => { for (const l of S.loans) if (l.k === 'cons') l.yrs = Math.max(l.yrs, 7); S.life = 1; S.fl.broke = 0; g.fx({ joy: -3 }); return ['Ngân hàng cho giãn nợ 7 năm. Bạn chuyển sang sống tằn tiện.', 'The bank stretches the debt over seven years. You switch to a frugal life.']; } },
      { l: ['Bán bớt tài sản', 'Sell what you own'], if: S => S.assets.length > 0, f: (S, g) => { S.fl.broke = 0; const a = S.assets.slice().sort((x, y) => x.v - y.v)[0], v = Math.round(a.v * 0.85); S.assets = S.assets.filter(x => x !== a); S.cash += v; S.assets.push(a); const dl = SY.debtOn(S, a); S.assets.pop(); S.cash -= dl.reduce((s, l) => s + l.bal, 0); S.loans = S.loans.filter(l => !dl.includes(l)); SY.payDown(S); return X('Bạn bán gấp {n}, thu {v} và trả bớt nợ.', 'You sell your {n} in a hurry for {v} and pay down the debt.', { n: low(a.n), v: M(v) }); } },
      { l: ['Nhờ gia đình', 'Turn to family'], if: (S, g) => !!g.parent(), f: (S, g) => { const owe = S.loans.filter(l => l.k === 'cons').reduce((s, l) => s + l.bal, 0), v = Math.round(Math.min(S.fam.inc * S.fam.q * 1.5, S.fam.q > 5 ? owe * 1.1 : 1e12) / 1e6) * 1e6; S.cash += v; S.fl.broke = 0; SY.payDown(S); g.bond('mother', -10).bond('father', -12).fx({ joy: -6 }); return X('Bố mẹ rút sổ tiết kiệm đưa bạn {v}, không nói gì thêm.', 'Your parents empty a savings book, hand you {v}, and say nothing more.', { v: M(v) }); } },
      { l: ['Vay nóng', 'Borrow from a loan shark'], s: ['Lãi suất cao bất hợp pháp', 'Illegally high interest'], f: (S, g) => { S.fl.broke = 0; g.fx({ joy: -12, hp: -4, rep: -5 }); SY.borrow(S, 'cons', 40e6, 2); return ['Người ta giải ngân trong 5 phút và gọi đòi nợ từ phút thứ 6.', 'The money arrives in five minutes. The calls start in the sixth.']; } }
    ] });
  /* dùng tiền mặt trả khoản nợ lãi cao trước */
  SY.payDown = function (S, k) {
    for (const l of S.loans.slice().sort((a, b) => b.rate - a.rate)) { if (k && l.k !== k) continue; const v = Math.min(l.bal, Math.max(0, S.cash)); l.bal -= v; S.cash -= v; }
    S.loans = S.loans.filter(l => l.bal >= 1000);
  };

  /* ---------- civil service round 1 ---------- */
  E({ id: 'm_thicc', ui: 'quiz', cat: 'gov', t: ['Thi công chức, vòng 1', 'Civil service exam, round 1'], d: ['Trò chơi hỏi 5 câu, đúng từ 3 câu thì vào vòng 2. Kỳ thi thật có 60 câu trong 60 phút, đúng từ 50%.', 'The game asks 5 questions and 3 right gets you to round 2. The real test has 60 questions in 60 minutes with a 50% pass mark.'] });
  SY.startCivil = function (S, i) {
    const b = SY.civilBoard(S)[i]; if (!b || b.done || S.q.some(q => q.id === 'm_thicc')) return false;
    const qs = []; while (qs.length < 5) { const k = ri(S, 0, SY.D.quiz.length - 1); if (!qs.includes(k)) qs.push(k); }
    S.q.unshift({ id: 'm_thicc', p: { i, qs } }); return true;
  };
  SY.endCivil = function (S, right) {
    const q = S.q[0]; if (!q || q.id !== 'm_thicc') return null;
    S.q.shift(); return SY.civilExam(S, q.p.i, right, 5);
  };
})(globalThis.SY = globalThis.SY || {});
