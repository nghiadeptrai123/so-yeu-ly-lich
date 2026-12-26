/* Sơ Yếu Lý Lịch: a university lecturer's academic career. Papers, consulting, research grants, a lab, students, and the titles of phó giáo sư and giáo sư.
   S.sch keeps the record for life; the title (S.job.ti: 1 PGS, 2 GS) and the lab (S.job.lab) belong to the post and end with it, as Circular 116/2026 says. Pure logic. */
(function (SY) {
  'use strict';
  const { clamp, rnd, chance, X, M, log, LAW } = SY, T = 1e6;
  const isLec = SY.isLec = S => !!S.job && S.job.k === 'unit' && (S.job.u === 'gvdh' || S.job.u === 'gvtu');
  const priv = j => !!j && j.u === 'gvtu';
  /* q1, q2, q3: tạp chí quốc tế theo hạng; in: quốc tế uy tín khác; d: tạp chí trong nước loại 1. Thứ tự từ cao xuống thấp */
  const KD = ['q1', 'q2', 'q3', 'in', 'd'], KT = { q1: ['Q1', 'Q1'], q2: ['Q2', 'Q2'], q3: ['Q3', 'Q3'], in: ['quốc tế uy tín khác', 'other indexed international'], d: ['trong nước loại 1', 'domestic category 1'] };
  const zero = () => ({ q1: 0, q2: 0, q3: 0, in: 0, d: 0, ths: 0, ts: 0, book: 0, prog: 0, lab: 0, pat: 0, teach: 0 });
  const yrs = S => S.xp.lecturer || 0;
  const phd = SY.phdAge = S => { const l = S.edu.deg.filter(d => d.lv === 'ts').map(d => d.a); return l.length ? Math.min(...l) : null; };
  const phdYrs = S => phd(S) === null ? -1 : S.age - phd(S);
  /* p: thành tích từ khi có bằng tiến sĩ (xét PGS); c: thành tích từ khi được bổ nhiệm PGS (xét GS); n: cả đời */
  const get = SY.sch = function (S) {
    if (!S.sch) {
      S.sch = { n: zero(), p: zero(), c: zero(), w: 0, st: [], prj: [], led: 0, sold: 0, sum: 0 };
      /* ván cũ đã đi dạy nhiều năm: quy đổi một hồ sơ khiêm tốn theo số năm */
      const y = yrs(S); if (y > 1) for (const k of ['n', 'p']) { S.sch[k].d = Math.floor(y / 3); S.sch[k].in = Math.floor(y / 6); S.sch[k].teach = k === 'n' ? y : Math.max(0, Math.min(y, phdYrs(S))); }
      if (phd(S) !== null) S.sch.dr = 1; else S.sch.p = zero();
    }
    if (!S.sch.dr && phd(S) !== null) { S.sch.dr = 1; S.sch.p = zero(); }
    return S.sch;
  };
  const cum = (c, k) => KD.slice(0, KD.indexOf(k) + 1).reduce((s, x) => s + c[x], 0);
  const addTo = (S, k, v) => { const h = get(S); for (const w of ['n', 'p', 'c']) if (w === 'n' || (w === 'p' && h.dr) || (w === 'c' && S.job && S.job.ti)) h[w][k] = Math.max(0, h[w][k] + (v || 1)); };

  /* ---------- field groups and the minimum record: Phụ lục I, II of Circular 116/2026/TT-BGDĐT ---------- */
  const BLK = { it: 1, engineering: 1, electronics: 1, science: 1, agri: 1, construction: 1, architecture: 1, pharmacy: 1, logistics: 1, medicine: 2, nursing: 2, arts: 4, police: 5, military: 5 };
  const block = SY.schBlock = S => { const d = S.edu.deg.find(d => d.lv === 'ts') || SY.topDeg(S); return (d && BLK[d.f]) || 3; };
  SY.BLKT = [null, ['Khối I: khoa học tự nhiên, kỹ thuật, công nghệ', 'Group I: natural sciences, engineering, technology'], ['Khối II: sức khỏe', 'Group II: health'], ['Khối III: khoa học xã hội và nhân văn', 'Group III: social sciences and humanities'], ['Khối IV: nghệ thuật', 'Group IV: arts'], ['Khối V: an ninh, quốc phòng', 'Group V: security and defence']];
  /* t: tổng công bố loại 1 với vai trò tác giả chính; các số khác: bao nhiêu công bố từ hạng đó trở lên (cộng dồn) */
  const NEED = SY.SCHNEED = {
    1: { 1: { t: 8, q2: 4 }, 2: { t: 8, q2: 2, q3: 4 }, 3: { t: 10, q3: 2, in: 4 }, 4: { t: 10, in: 3 }, 5: { t: 10 } },
    2: { 1: { t: 12, q1: 4, q2: 6 }, 2: { t: 12, q2: 4, q3: 6 }, 3: { t: 15, q2: 2, q3: 6 }, 4: { t: 15, in: 5 }, 5: { t: 15 } }
  };
  const TT = SY.SCHT = [null, ['Phó giáo sư', 'Associate professor'], ['Giáo sư', 'Professor']];
  /* sản phẩm thay thế: khối I bằng sáng chế, tối đa 2; khối III sách chuyên khảo chủ biên (trừ cuốn đã dùng cho phần học liệu), mỗi cuốn 2, tối đa 4 */
  const swap = (S, c) => block(S) === 1 ? Math.min(2, c.pat) : block(S) === 3 ? Math.min(4, 2 * Math.max(0, c.book - 1)) : 0;
  const total = SY.schTotal = (S, c) => cum(c, 'd') + swap(S, c);
  /* Điều 23: đã giữ chức danh đủ 3 năm, thôi giữ không quá 1 năm thì nơi mới không xét lại yêu cầu thành tích */
  const back = S => { const w = get(S).was; return w && w.y >= 3 && S.age - w.a <= 1 && !(S.job && S.job.ti >= w.ti) ? w.ti : 0; };
  const target = SY.schNext = S => back(S) || Math.min(3, ((S.job && S.job.ti) || 0) + 1);
  SY.schChecks = function (S) {
    const h = get(S), n = target(S), c = n === 2 && !back(S) ? h.c : h.p, L = [], add = (ok, t) => L.push({ ok: !!ok, t }); if (n > 2 || !isLec(S)) return [];
    add(phdYrs(S) >= 3, phd(S) === null ? ['Có bằng tiến sĩ từ đủ 3 năm (bạn chưa có)', 'A doctorate held for at least 3 years (you have none)'] : X('Có bằng tiến sĩ từ đủ 3 năm (đã {n} năm)', 'A doctorate held for at least 3 years ({n} so far)', { n: phdYrs(S) }));
    if (back(S)) add(1, ['Đã giữ chức danh đủ 3 năm ở nơi cũ: không xét lại yêu cầu về thành tích', 'Held the title for 3 years elsewhere: the record is not checked again']);
    else {
      if (n === 2) add(S.job.ty >= 3, X('Giữ chức danh phó giáo sư từ đủ 3 năm (đã {n} năm)', 'Associate professor for at least 3 years ({n} so far)', { n: S.job.ty || 0 }));
      if (n === 1) add(c.teach >= 3, X('Trực tiếp dạy tối thiểu 540 giờ trong 3 đến 6 năm học, từ khi có bằng tiến sĩ (đã tính {n} giờ)', 'At least 540 hours of teaching over 3 to 6 years, since the doctorate ({n} so far)', { n: Math.min(6, c.teach) * 180 }));
      else add(c.teach >= 3, X('3 năm học, mỗi năm dạy ít nhất 1 học phần sau đại học (đã {n} năm)', '3 years with at least 1 postgraduate course each ({n} so far)', { n: c.teach }));
      if (n === 1) add(c.ts + c.ths / 2 >= 1, X('Hướng dẫn chính 1 tiến sĩ hoặc 2 thạc sĩ (đã có {a} tiến sĩ, {b} thạc sĩ)', "Main supervisor of 1 doctorate or 2 master's graduates ({a} and {b} so far)", { a: c.ts, b: c.ths }));
      else add(c.ts >= 2, X('Hướng dẫn chính 2 tiến sĩ, tính từ khi làm phó giáo sư (đã có {a})', 'Main supervisor of 2 doctorates since becoming associate professor ({a} so far)', { a: c.ts }));
      add(c.book || c.prog || c.lab, n === 1 ? ['Tham gia phát triển chương trình đào tạo, xây dựng học phần, phòng thí nghiệm hoặc sách', 'Helped develop a programme, a course, a teaching lab or a textbook'] : ['Chủ trì chương trình đào tạo, phòng thí nghiệm mới, hoặc học phần mới kèm chủ biên giáo trình', 'Led a programme, a new lab, or a new course with its own textbook']);
      const q = NEED[n][block(S)], w = swap(S, c);
      add(total(S, c) >= q.t, X('{n} công bố loại 1 là tác giả chính (đã có {a}{w})', '{n} category 1 papers as main author ({a} so far{w})', { n: q.t, a: total(S, c), w: w ? X(', gồm {k} quy đổi từ sáng chế hoặc sách', ', {k} of them credited from patents or books', { k: w }) : ['', ''] }));
      for (const k of ['q1', 'q2', 'q3', 'in']) if (q[k]) add(cum(c, k) >= q[k], X('Trong đó ít nhất {n} công bố {k} (đã có {a})', 'Of these, at least {n} {k} ({a} so far)', { n: q[k], a: cum(c, k), k: k === 'q1' ? KT.q1 : k === 'in' ? ['quốc tế uy tín', 'indexed international'] : [KT[k][0] + ' trở lên', KT[k][1] + ' or better'] }));
      add(cum(h.n, 'in') >= 1 || (S.fl.ielts || 0) >= 5.5, ['Minh chứng ngoại ngữ: có công bố bằng ngoại ngữ, hoặc chứng chỉ từ bậc 4', 'Proof of a foreign language: a paper written in it, or a level 4 certificate']);
    }
    if (!back(S)) add(h.open === S.age, ['Trường mở đợt xét năm nay, còn vị trí trong giới hạn số lượng (không phải năm nào cũng có)', 'The university has a post open this year within its quota (not every year)']);
    add(!(h.ban > S.age) && !S.job.disc && !S.fl.record, h.ban > S.age ? X('Không có kết luận vi phạm liêm chính trong 5 năm (còn {n} năm)', 'No integrity ruling in the past 5 years ({n} years to go)', { n: h.ban - S.age }) : ['Không vi phạm liêm chính học thuật trong 5 năm, không đang bị kỷ luật', 'No integrity ruling in the past 5 years and not under discipline']);
    return L;
  };
  /* Đủ yêu cầu tối thiểu mới được chấm. Khả năng được chọn là thông số trò chơi */
  SY.schOdds = function (S) {
    const h = get(S), n = target(S), c = n === 2 ? h.c : h.p, q = (NEED[n] || NEED[2])[block(S)];
    return clamp(0.26 + (S.st.iq - 75) / 200 + (S.st.rep - 65) / 180 + Math.min(0.2, Math.max(0, total(S, c) - q.t) * 0.03) + ((S.job.perf || 55) - 55) / 200 - (n === 2 ? 0.12 : 0) + (back(S) ? 0.15 : 0), 0.08, 0.9);
  };

  /* ---------- the year's time ---------- */
  /* số đợt việc ngoài giờ dạy trong một năm: thông số trò chơi. PGS được giảm tới 40% giờ dạy, GS tới 60% (Nghị định 125/2026) nên có thêm thời gian */
  SY.schCap = S => { const j = S.job; return clamp(2 + (S.eff - 1) + (j.ti || 0) + (j.lab ? 1 : 0) - (S.edu.pg ? 1 : 0) + (get(S).sab === S.age ? 2 : 0), 1, 6); };
  /* phần giờ dạy được giảm và người của lab đỡ việc thật; chỉ đợt làm thêm nhờ cố gắng mới mất sức */
  SY.schEase = S => 2 + (S.job.ti || 0) + (S.job.lab ? 1 : 0) + (get(S).sab === S.age ? 2 : 0);
  SY.schLeft = S => Math.max(0, SY.schCap(S) - (S.yr.su || 0));
  /* tiền ngoài lương: trừ trước 10% thuế thu nhập cá nhân, cách tính rút gọn */
  const earn = SY.schEarn = function (S, k, v) {
    const h = get(S), tax = Math.round(v * 0.1), net = Math.round(v) - tax; S.cash += net; S.tot.gross += Math.round(v); S.tot.tax += tax; h.sum += net;
    if (!h.inc || h.inc.a !== S.age) h.inc = { a: S.age, l: {} }; h.inc.l[k] = (h.inc.l[k] || 0) + net; return net;
  };
  SY.SCHINC = { paper: ['Thưởng bài báo, sáng chế', 'Paper and patent awards'], cons: ['Tư vấn', 'Consulting'], guest: ['Thỉnh giảng', 'Visiting lectures'], proj: ['Đề tài nghiên cứu', 'Research grants'], book: ['Giáo trình, chương trình', 'Textbooks and programmes'], sup: ['Hướng dẫn, hội đồng', 'Supervision and juries'], ip: ['Chuyển giao công nghệ', 'Technology transfer'] };

  /* ---------- papers ---------- */
  const BASE = { q1: 0.08, q2: 0.19, q3: 0.32, in: 0.46, d: 0.66 };
  /* Q1 50 triệu, Q2 30 triệu, top 5% 80 triệu, top 1% 150 triệu: mức hỗ trợ của ĐHQGHN năm 2025, dùng chung cho mọi trường. Các hạng dưới là ước tính */
  const AW = SY.SCHAW = { q1: 50 * T, q2: 30 * T, q3: 12 * T, in: 8 * T, d: 4 * T }, hot = (S, k) => get(S).prj.length > 0 && k !== 'd';
  SY.paperOdds = (S, k) => clamp(BASE[k] + (S.st.iq - 70) / 190 + Math.min(15, yrs(S)) * 0.006 + (hot(S, k) ? 0.05 : 0) + (S.job && S.job.lab ? 0.03 * S.job.lab.lv : 0) + get(S).w * 0.05 + (phd(S) !== null ? 0.04 : -0.12), 0.03, 0.93);
  const prize = (S, k, part) => { const r = rnd(S), v = k !== 'q1' ? AW[k] : r < 0.03 ? 150 * T : r < 0.15 ? 80 * T : AW.q1; return earn(S, 'paper', v * (part || 1)); };
  const topic = S => ({ 1: ['một phương pháp chạy nhanh hơn 4%', 'a method that runs 4% faster'], 2: ['312 bệnh nhân và một bảng số rất dài', '312 patients and one very long table'], 3: ['900 phiếu khảo sát, trong đó 60 phiếu đánh toàn số 5', '900 survey forms, 60 of them ticked 5 all the way down'], 4: ['một làn điệu chỉ còn ba người hát được', 'a melody only three people can still sing'], 5: ['một chủ đề chỉ được kể tới đây', 'a topic that can be described only this far'] })[block(S)];
  function submit(S, g, k) {
    const h = get(S);
    if (chance(S, SY.paperOdds(S, k))) {
      addTo(S, k); h.w = 0; const v = prize(S, k); g.fx({ joy: 4, rep: { q1: 3, q2: 2, q3: 1, in: 1, d: 0 }[k] }).perf({ q1: 6, q2: 4, q3: 3, in: 2, d: 2 }[k]);
      return X('Bài về {t} được nhận đăng, hạng {k}. Thưởng sau thuế {v}.', 'Your paper on {t} is accepted: {k}. The award after tax is {v}.', { t: topic(S), k: KT[k], v: M(v) });
    }
    h.w = Math.min(3, h.w + 1); g.fx({ joy: -3 });
    return SY.pick(S, [['Phản biện 1 khen, phản biện 2 bảo làm lại từ đầu. Bản sau sẽ chắc hơn.', 'Reviewer 1 likes it. Reviewer 2 wants it done again from scratch. The next version will be stronger.'], ['Tám tháng chờ, một dòng trả lời: chưa phù hợp với phạm vi của tạp chí.', 'Eight months of waiting for one line: outside the scope of this journal.'], ['Bài bị trả về kèm mười một trang góp ý. Mười trang đúng.', 'The paper comes back with eleven pages of comments. Ten of them are right.']]);
  }

  /* ---------- everything a lecturer can do in a year ---------- */
  const P = v => [Math.round(v * 100) + '%', Math.round(v * 100) + '%'], odds = v => X('Khả năng khoảng {p}', 'About {p}', { p: P(v) });
  const intl = S => cum(get(S).n, 'in');
  /* đề tài. y: số năm; pay: thù lao một năm; need: số công bố quốc tế phải có khi nghiệm thu. Mọi con số là ước tính hoặc thông số trò chơi */
  const PRJ = SY.SCHPRJ = {
    u: { t: ['Đề tài cấp trường', 'University grant'], y: 1, pay: 10 * T, need: 0, p: 0.62, ok: () => null },
    m: { t: ['Đề tài cấp bộ, cấp tỉnh', 'Ministry or provincial grant'], y: 2, pay: 30 * T, need: 1, p: 0.36, ok: S => phd(S) === null ? ['Cần bằng tiến sĩ', 'Needs a doctorate'] : intl(S) < 2 ? ['Cần 2 công bố quốc tế', 'Needs 2 international papers'] : null },
    n: { t: ['Đề tài cấp quốc gia', 'National grant'], y: 3, pay: 70 * T, need: 2, p: 0.2, ok: S => phd(S) === null ? ['Cần bằng tiến sĩ', 'Needs a doctorate'] : intl(S) < 5 ? ['Cần 5 công bố quốc tế', 'Needs 5 international papers'] : get(S).led < 1 ? ['Cần từng chủ nhiệm xong một đề tài cấp bộ, tỉnh', 'Needs one finished ministry or provincial grant'] : null }
  };
  const prjP = (S, k) => clamp(PRJ[k].p + (S.st.rep - 55) / 150 + Math.min(10, intl(S)) * 0.015 + (S.job.ti || 0) * 0.06 + (S.job.lab ? 0.06 : 0), 0.05, 0.9);
  const labP = S => clamp(0.34 + (S.st.rep - 55) / 100 + Math.min(10, intl(S)) * 0.02 + (S.job.ti || 0) * 0.12, 0.08, 0.9);
  const patP = S => clamp(0.26 + (S.st.iq - 70) / 160 + (S.job.lab ? 0.06 * S.job.lab.lv : 0), 0.05, 0.8), ipP = S => clamp(0.2 + (S.st.rep - 50) / 130 + (S.job.lab ? 0.08 : 0), 0.05, 0.7);
  /* tiền tư vấn, thỉnh giảng một đợt trước thuế, triệu đồng: ước tính theo học vị, chức danh */
  const lvl = S => S.job.ti ? 1 + S.job.ti : phd(S) !== null ? 1 : 0, CONS = [[20, 50], [35, 85], [60, 140], [110, 250]], GUEST = [[15, 30], [20, 40], [30, 55], [40, 75]];
  const kF = S => [0, 1.1, 1, 1, 0.6, 0.5][block(S)] * clamp(0.6 + S.st.rep / 125, 0.6, 1.4), band = (r, k) => X('{a} đến {b} một đợt (ước tính)', '{a} to {b} each time (estimate)', { a: M(Math.round(r[0] * k) * T), b: M(Math.round(r[1] * k) * T) });
  const draw = (S, r, k) => Math.round((r[0] + (r[1] - r[0]) * rnd(S)) * k) * T;
  const maxTs = S => 3 + 2 * (S.job.ti || 0), nSt = (S, lv) => get(S).st.filter(x => x.lv === lv).length;
  SY.schActs = function (S) {
    if (!isLec(S)) return []; const h = get(S), j = S.job, y = S.yr, a = [], left = SY.schLeft(S), dr = phd(S) !== null;
    /* n: số đợt việc; why: lý do chưa làm được */
    const add = (id, gr, n, l, s, why) => a.push({ id, g: gr, n, l, s, off: why || (n > left ? n > 1 ? X('Cần {n} đợt việc, năm nay còn {k}', 'Needs {n} work slots; {k} left this year', { n, k: left }) : ['Năm nay hết thời gian', 'No time left this year'] : null) });
    for (const k of KD) add('p_' + k, 'res', 1, X(k === 'd' ? 'Gửi bài tạp chí trong nước loại 1' : k === 'in' ? 'Gửi bài tạp chí quốc tế uy tín khác' : 'Gửi bài tạp chí {k}', k === 'd' ? 'Submit to a domestic category 1 journal' : k === 'in' ? 'Submit to another indexed international journal' : 'Submit to a {k} journal', { k: KT[k] }), X('{o}. Thưởng khoảng {v}', '{o}. Award of about {v}', { o: odds(SY.paperOdds(S, k)), v: M(AW[k]) }));
    for (const k in PRJ) { const q = PRJ[k], on = h.prj.some(x => x.k === k); add('g_' + k, 'res', 1, X('Xin {t}', 'Apply for a {t}', { t: [SY.low(q.t)[0], SY.low(q.t)[1]] }), X('{o}. {y} năm, thù lao khoảng {v} một năm{n}', '{o}. {y} years, about {v} a year for you{n}', { o: odds(prjP(S, k)), y: q.y, v: M(q.pay), n: q.need ? X(', phải có {n} công bố quốc tế mới nghiệm thu được', '; it closes only with {n} international papers', { n: q.need }) : ['', ''] }), on ? ['Đang làm một đề tài cấp này', 'One is already running'] : h.gban > S.age ? X('Đề tài trước không nghiệm thu được, {n} năm nữa mới được xin', 'Your last grant failed; you can apply again in {n} years', { n: h.gban - S.age }) : h.prj.length >= 2 ? ['Đang có hai đề tài', 'Two grants are already running'] : q.ok(S)); }
    add('cons', 'inc', 1, ['Nhận hợp đồng tư vấn', 'Take a consulting contract'], X(priv(j) ? '{b}. Báo với trường trước khi ký' : '{b}. Viên chức được ký hợp đồng với nơi khác nếu không xung đột lợi ích', priv(j) ? '{b}. Tell your university before signing' : '{b}. Public employees may sign with outside bodies if there is no conflict of interest', { b: band(CONS[lvl(S)], kF(S)) }), yrs(S) < 2 ? ['Cần 2 năm giảng dạy', 'Needs 2 years of teaching'] : (y.cons || 0) >= 2 ? ['Tối đa hai hợp đồng một năm', 'Two contracts a year at most'] : null);
    add('guest', 'inc', 1, ['Dạy thỉnh giảng trường khác', 'Teach at another university'], X('{b}. Hơi mệt', '{b}. A little tiring', { b: band(GUEST[lvl(S)], 1) }), (y.guest || 0) >= 2 ? ['Tối đa hai nơi một năm', 'Two places a year at most'] : null);
    if (h.n.pat > h.sold) add('ip', 'inc', 1, ['Chuyển giao sáng chế cho doanh nghiệp', 'License a patent to a company'], X('{o}. Tác giả được ít nhất 30% lợi nhuận sau thuế', '{o}. The inventor gets at least 30% of the after-tax profit', { o: odds(ipP(S)) }));
    add('book', 'dev', 2, ['Mở học phần mới, chủ biên giáo trình', 'Open a new course and edit its textbook'], ['Nhuận bút 15 đến 45 triệu (ước tính). Tính vào hồ sơ xét chức danh', 'Pays 15 to 45m (estimate). Counts towards a title'], y.book ? ['Mỗi năm một cuốn', 'One book a year'] : null);
    add('prog', 'dev', 1, ['Chủ trì xây dựng chương trình đào tạo', 'Lead the design of a degree programme'], ['Thù lao 10 đến 20 triệu (ước tính). Tính vào hồ sơ xét chức danh', 'Pays 10 to 20m (estimate). Counts towards a title'], !dr ? ['Cần bằng tiến sĩ', 'Needs a doctorate'] : yrs(S) < 4 ? ['Cần 4 năm giảng dạy', 'Needs 4 years of teaching'] : y.prog ? ['Mỗi năm một chương trình', 'One programme a year'] : null);
    add('s_ths', 'dev', 1, ['Nhận hướng dẫn một học viên thạc sĩ', "Take on a master's student"], X('Khoảng 2 năm. Đang hướng dẫn {n}', 'About 2 years. You have {n} now', { n: nSt(S, 'ths') }), !dr ? ['Cần bằng tiến sĩ', 'Needs a doctorate'] : nSt(S, 'ths') >= 4 ? ['Đang hướng dẫn bốn người', 'You already have four'] : null);
    add('s_ts', 'dev', 1, ['Nhận hướng dẫn một nghiên cứu sinh', 'Take on a doctoral student'], X('Khoảng 4 năm, giúp lab có thêm bài. Đang hướng dẫn {n}', 'About 4 years, and brings the lab more papers. You have {n} now', { n: nSt(S, 'ts') }), phdYrs(S) < 3 || intl(S) < 3 ? ['Cần có bằng tiến sĩ 3 năm và 3 công bố quốc tế (thông số trò chơi)', 'Needs 3 years since your doctorate and 3 international papers (game setting)'] : nSt(S, 'ts') >= maxTs(S) ? X('Tối đa {n} người', '{n} at most', { n: maxTs(S) }) : null);
    if (!j.lab) add('lab', 'lab', 1, ['Xin lập phòng thí nghiệm và làm trưởng lab', 'Ask to set up a lab and lead it'], X('{o}. Thêm thời gian nghiên cứu, thêm bài, phụ cấp trách nhiệm (ước tính)', '{o}. More research time, more papers, a small allowance (estimate)', { o: odds(labP(S)) }), S.fl.ext ? ['Đang kéo dài tuổi công tác thì không giữ chức vụ quản lý', 'No management posts while working past retirement age'] : !dr ? ['Cần bằng tiến sĩ', 'Needs a doctorate'] : intl(S) < 5 ? X('Cần 5 công bố quốc tế (đã có {n})', 'Needs 5 international papers ({n} so far)', { n: intl(S) }) : !h.led && !j.ti ? ['Cần từng chủ nhiệm xong một đề tài cấp bộ, tỉnh trở lên', 'Needs one finished grant at ministry or provincial level or above'] : null);
    else {
      if (j.lab.lv < 3) add('labup', 'lab', 1, X('Mở rộng lab lên cỡ {n}', 'Grow the lab to size {n}', { n: j.lab.lv + 1 }), ['Thêm người, thêm máy, thêm bài mỗi năm', 'More people, more machines, more papers a year'], !h.prj.some(x => x.k !== 'u') ? ['Cần đang có đề tài cấp bộ, tỉnh trở lên để có tiền', 'Needs a running grant at ministry or provincial level or above to pay for it'] : null);
    }
    if (block(S) < 3 || j.lab) add('pat', 'lab', 1, ['Đăng ký sáng chế', 'File a patent'], X('{o}. Thưởng khoảng {v}{w}', '{o}. Award of about {v}{w}', { o: odds(patP(S)), v: M(45 * T), w: block(S) === 1 ? [', thay được một công bố, tối đa hai', '. Stands in for one paper, two at most'] : ['', ''] }), !dr ? ['Cần bằng tiến sĩ', 'Needs a doctorate'] : null);
    if (j.ti) add('sab', 'dev', 0, ['Nghỉ giảng một năm để nghiên cứu', 'Take a research year away from teaching'], ['Giữ nguyên lương, 5 năm một lần. Thêm hai đợt việc trong năm', 'Full pay, once every 5 years. Two more work slots this year'], h.sab !== undefined && S.age - h.sab < 5 ? X('{n} năm nữa mới được nghỉ tiếp', 'Available again in {n} years', { n: 5 - (S.age - h.sab) }) : null);
    return a;
  };
  SY.doSch = function (S, id) {
    if (id === 'xet') return apply(S);
    const x = SY.schActs(S).find(a => a.id === id); if (!x || x.off || S.q.length) return null;
    const h = get(S), j = S.job, g = SY.G(S); let t; S.d = {}; S.yr.su = (S.yr.su || 0) + x.n; h.act = S.age;
    if (x.n && S.yr.su > SY.schEase(S)) g.fx({ hp: -1, joy: -1 });
    const [k, z] = id.split('_');
    if (k === 'p') t = submit(S, g, z);
    else if (k === 'g') {
      const q = PRJ[z], nm = SY.low(q.t);
      if (chance(S, prjP(S, z))) { h.prj.push({ k: z, l: q.y, n: intl(S) }); g.fx({ joy: 4, rep: 1 }).perf(4); t = X('Hồ sơ được duyệt. Bạn làm chủ nhiệm {t} trong {y} năm, và làm bạn thân với phòng tài vụ.', 'Approved. You lead a {t} for {y} years and get to know the finance office very well.', { t: nm, y: q.y }); }
      else { g.fx({ joy: -3 }); t = X('Thuyết minh 60 trang cho {t} không qua vòng xét. Phụ lục thì được khen.', 'Your 60-page proposal for a {t} is turned down. They liked the appendix.', { t: nm }); }
    } else if (id === 'cons') { S.yr.cons = (S.yr.cons || 0) + 1; const v = earn(S, 'cons', draw(S, CONS[lvl(S)], kF(S))); g.fx({ rep: 1 }); t = X('Bạn làm tư vấn cho một đơn vị bên ngoài, có hợp đồng và đã báo trường. Nhận {v} sau thuế.', 'You advise an outside organisation, with a contract and the university informed. You receive {v} after tax.', { v: M(v) }); }
    else if (id === 'guest') { S.yr.guest = (S.yr.guest || 0) + 1; const v = earn(S, 'guest', draw(S, GUEST[lvl(S)], 1)); g.fx({ hp: -1 }).perf(-1); t = X('Một học kỳ dạy cuối tuần ở trường bạn. Nhận {v} sau thuế và một chiếc cốc in tên trường.', 'A term of weekend classes elsewhere. You receive {v} after tax and a mug with their logo.', { v: M(v) }); }
    else if (id === 'ip') {
      if (chance(S, ipP(S))) { h.sold++; const pr = Math.round(200 + 2800 * Math.pow(rnd(S), 2.4)) * T, v = earn(S, 'ip', pr * 0.3); g.fx({ joy: 8, rep: 4 }); t = X('Một công ty mua quyền sử dụng sáng chế của bạn. Lợi nhuận sau thuế {p}, phần tác giả 30%, còn {v} sau thuế.', 'A company licenses your patent. After-tax profit is {p}; the inventor\'s 30% leaves you {v} after tax.', { p: M(pr), v: M(v) }); }
      else { g.fx({ joy: -2 }); t = ['Doanh nghiệp rất thích, hẹn gặp lại, rồi đổi số điện thoại.', 'The company loves it, promises to call, and changes its number.']; }
    } else if (id === 'book') { S.yr.book = 1; addTo(S, 'book'); const v = earn(S, 'book', draw(S, [15, 45], 1)); g.fx({ rep: 2, joy: 2 }).perf(3); t = X('Học phần mới được mở, giáo trình in xong. Nhuận bút {v} sau thuế, sinh viên thì hỏi có bản photo không.', 'The new course opens and the textbook is printed. You earn {v} after tax, and students ask if there is a photocopy.', { v: M(v) }); }
    else if (id === 'prog') { S.yr.prog = 1; addTo(S, 'prog'); const v = earn(S, 'book', draw(S, [10, 20], 1)); g.fx({ rep: 2 }).perf(4); t = X('Chương trình đào tạo mới được phê duyệt sau 14 cuộc họp. Thù lao {v} sau thuế.', 'The new degree programme is approved after 14 meetings. You receive {v} after tax.', { v: M(v) }); }
    else if (k === 's') { h.st.push({ lv: z, y: 0 }); t = z === 'ts' ? ['Bạn nhận một nghiên cứu sinh. Từ nay có người lo lắng về dữ liệu cùng bạn.', 'You take on a doctoral student. Someone now worries about the data with you.'] : ['Bạn nhận hướng dẫn một học viên thạc sĩ. Đề cương đầu tiên dài nửa trang.', "You take on a master's student. The first outline is half a page long."]; }
    else if (id === 'lab') {
      if (chance(S, labP(S))) { j.lab = { lv: 1, a: S.age, dry: 0 }; addTo(S, 'lab'); S.posts.push({ k: 'lab', a: S.age, t: ['Trưởng phòng thí nghiệm', 'Head of laboratory'] }); g.fx({ joy: 8, rep: 4 }); g.ach('truonglab'); t = ['Trường giao bạn một phòng 40 mét vuông, hai máy cũ và quyết định trưởng lab. Bạn treo biển trước, mua máy sau.', 'The university gives you a 40 square metre room, two old machines and the title of lab head. The sign goes up before the equipment.']; }
      else { g.fx({ joy: -3 }); t = ['Trường chưa bố trí được phòng. Hiện phòng đó đang chứa ghế hỏng.', 'No room available yet. It is currently full of broken chairs.']; }
    } else if (id === 'labup') { j.lab.lv++; g.fx({ joy: 4, rep: 2 }); t = X('Lab lên cỡ {n}: thêm người, thêm máy, thêm một tủ lạnh ghi "không để đồ ăn".', 'The lab reaches size {n}: more people, more machines and a fridge marked "no food".', { n: j.lab.lv }); }
    else if (id === 'pat') {
      if (chance(S, patP(S))) { addTo(S, 'pat'); const v = earn(S, 'paper', 45 * T); g.fx({ joy: 5, rep: 2 }); t = X('Bằng độc quyền sáng chế được cấp. Thưởng {v} sau thuế.', 'The patent is granted. The award after tax is {v}.', { v: M(v) }); }
      else { g.fx({ joy: -2 }); t = ['Tra cứu ra: có người đăng ký ý tưởng này từ 1987.', 'The search report is in: someone patented the idea in 1987.']; }
    } else { h.sab = S.age; g.fx({ joy: 5 }); t = ['Bạn được nghỉ giảng một năm, giữ nguyên lương, để tập trung nghiên cứu. Chuông báo thức cũng nghỉ.', 'You get a year off teaching on full pay to focus on research. The alarm clock is off too.']; }
    const d = S.d; S.d = null; log(S, t, 'work'); return { t, d };
  };

  /* ---------- titles ---------- */
  function apply(S) {
    const l = SY.schChecks(S); if (!l.length || S.yr.xet || S.q.length || !l.every(c => c.ok)) return null;
    S.yr.xet = 1; SY.enqueue(S, 'm_hoidong', { n: target(S) }); return { t: X('Bạn nộp hồ sơ xét bổ nhiệm {t}.', 'You apply for appointment as {t}.', { t: SY.low(TT[target(S)]) }) };
  }
  const place = (S, hang) => { const j = S.job; if (priv(j)) return; const A = SY.hangOf(j), old = A[j.hang][j.bac - 1]; if (j.hang === hang) return; j.hang = hang; j.bac = A[hang].findIndex(c => c >= old) + 1 || A[hang].length; j.by = 0; j.vk = 0; j.hy = 0; };
  SY.setTitle = function (S, n) {
    const j = S.job, h = get(S), g = SY.G(S), k = h.was && h.was.ti === n && back(S) ? h.was.y : 0; j.ti = n; j.ty = k; h.c = zero(); h.top = Math.max(h.top || 0, n); delete h.was;
    /* chức danh gắn với vị trí giảng viên cao cấp: xếp hạng I */
    place(S, 1); S.posts.push({ k: 'ti', a: S.age, t: TT[n] }); g.fx({ joy: 14, rep: n === 2 ? 12 : 8 }); g.ach(n === 2 ? 'gs' : 'pgs');
    j.pl = 1 + n; const q = { t: SY.low(TT[n]), h: SY.num(SY.hsOf(j), 2), v: M(SY.grossMonth(S)) }, t = priv(j) ? X('Trường bổ nhiệm bạn làm {t}. Lương mới {v} một tháng trước thuế.', 'The university appoints you {t}. Your pay is now {v} a month before tax.', q) : X('Trường bổ nhiệm bạn làm {t}, gắn với vị trí giảng viên cao cấp, hệ số {h}. Thu nhập mới {v} một tháng trước thuế.', 'The university appoints you {t}, a senior lecturer post at coefficient {h}. You now make {v} a month before tax.', q), d = S.d; S.d = null;
    log(S, t, 'work', { k: 'pay', s: SY.law.payslip(SY.statePay(S).p), n: j.n, civ: 1 }); S.d = d; return t;
  };
  SY.council = function (S, g, n, mod) {
    if (!isLec(S)) return ['Bạn không còn làm ở trường, hồ sơ dừng lại.', 'You no longer work there, so the application stops.'];
    const h = get(S); if (h.fr && chance(S, 0.18 + 0.1 * h.fr)) return SY.exposed(S, g, 0);
    if (chance(S, clamp(SY.schOdds(S) + (mod || 0), 0.03, 0.95))) { SY.setTitle(S, n); return n === 2 ? ['Hội đồng xếp bạn đầu danh sách. Mẹ bạn cắt bài báo ra ép plastic.', 'The council ranks you first. Your mother laminates the newspaper cutting.'] : ['Hội đồng xếp bạn đầu danh sách. Email chúc mừng đầu tiên đến từ phản biện 2.', 'The council ranks you first. The first message of congratulations is from reviewer 2.']; }
    g.fx({ joy: -8 });
    return SY.pick(S, [['Đủ yêu cầu tối thiểu, nhưng người khác được xếp trên bạn. Năm sau nộp lại được.', 'You meet the minimum, but someone else ranks higher. You can apply again next year.'], ['Trường chỉ còn một vị trí trong giới hạn số lượng, và vị trí đó không gọi tên bạn.', 'Only one post was left within the quota, and it does not go to you.'], ['Chuyên gia phản biện kín cho rằng đóng góp mới chưa rõ. Bạn đọc nhận xét ba lần, lần thứ ba thì thấy đúng.', 'The anonymous reviewer finds your new contribution unclear. You read it three times and agree on the third.']]);
  };

  /* ---------- cheating ---------- */
  /* k: hạng của bài gian lận được cộng vào hồ sơ, hoặc null */
  SY.schCheat = function (S, k) { const h = get(S); h.fr = (h.fr || 0) + 1; h.bad = h.bad || []; if (k) { addTo(S, k); h.bad.push(k); } S.fl.sch0 = 1; };
  SY.schRisk = S => { const h = S.sch; return h && h.fr ? clamp(0.05 + 0.05 * h.fr + (S.job && S.job.ti ? 0.04 : 0), 0, 0.4) : 0; };
  /* lộ: hủy quyết định bổ nhiệm nếu gian lận, 5 năm không được xét, kỷ luật. f: phần thêm vào khả năng bị buộc thôi việc */
  SY.exposed = function (S, g, f) {
    const h = get(S), j = S.job, n = (h.bad || []).length, had = j && j.ti; for (const k of h.bad || []) for (const w of ['n', 'p', 'c']) h[w][k] = Math.max(0, h[w][k] - 1);
    h.bad = []; h.fr = 0; h.ban = S.age + 5; h.hit = S.age; h.prj = []; if (h.was) delete h.was;
    g.fx({ joy: -18, rep: -28 }); if (n) g.pay(Math.round(n * 30 * T));
    const A = n ? X(' {n} bài bị rút, bạn trả lại tiền thưởng.', ' {n} papers are retracted and you return the awards.', { n }) : ['', ''];
    if (!isLec(S)) return X('Kết luận vi phạm liêm chính học thuật được công bố.{a}', 'The ruling on academic misconduct is made public.{a}', { a: A });
    if (had) { j.ti = 0; j.ty = 0; h.c = zero(); place(S, 2); } j.lab = null; g.perf(-20);
    if (g.chance(clamp(0.22 + (f || 0), 0, 0.9))) { S.fl.dismissed = S.age; SY.leaveJob(S, 'fired'); return X('Kết luận: vi phạm nghiêm trọng liêm chính học thuật.{b}{a} Bạn bị buộc thôi việc.', 'The ruling: serious academic misconduct.{b}{a} You are dismissed.', { a: A, b: had ? [' Quyết định bổ nhiệm chức danh bị hủy.', ' Your title is cancelled.'] : ['', ''] }); }
    j.disc = 2;
    return X('Kết luận: vi phạm nghiêm trọng liêm chính học thuật.{b}{a} Bạn bị kỷ luật và 5 năm tới không được xét chức danh.', 'The ruling: serious academic misconduct.{b}{a} You are disciplined and barred from any title for 5 years.', { a: A, b: had ? [' Quyết định bổ nhiệm chức danh bị hủy.', ' Your title is cancelled.'] : ['', ''] });
  };

  /* ---------- one year ---------- */
  SY.schYear = function (S, g) {
    if (!isLec(S)) return; const h = get(S), j = S.job, off = h.sab === S.age - 1; if (!off) addTo(S, 'teach'); if (j.ti) j.ty = (j.ty || 0) + 1;
    const pl = lvlOf(S); if (j.pl !== undefined && pl > j.pl) log(S, X('Có bằng tiến sĩ, bạn được trường xếp lại lương: {v} một tháng trước thuế.', 'With your doctorate, the university moves you to a new pay level: {v} a month before tax.', { v: M(SY.grossMonth(S)) }), 'work'); j.pl = pl;
    if (h.act !== S.age - 1 && chance(S, 0.1)) { addTo(S, 'd'); log(S, ['Một bài viết chung với đồng nghiệp được đăng ở tạp chí trong nước. Bạn đứng tên đầu vì vần A.', 'A paper written with a colleague appears in a domestic journal, with your name first.'], 'work'); }
    /* học trò */
    const out = { ths: 0, ts: 0 };
    h.st = h.st.filter(x => { x.y++; const ts = x.lv === 'ts'; if (x.y >= (ts ? 4 : 2) && chance(S, (ts ? 0.55 : 0.75) + (j.lab ? 0.1 : 0))) { out[x.lv]++; addTo(S, x.lv); return false; } return x.y < (ts ? 7 : 4); });
    if (out.ths + out.ts) { const v = earn(S, 'sup', (out.ths * 8 + out.ts * 25) * T); g.fx({ joy: 3, rep: out.ts }); log(S, X('Học trò của bạn bảo vệ xong: {a} tiến sĩ, {b} thạc sĩ. Thù lao hướng dẫn {v}.', "Your students graduate: {a} doctoral, {b} master's. Supervision pay: {v}.", { a: out.ts, b: out.ths, v: M(v) }), 'work'); }
    /* đề tài */
    h.prj = h.prj.filter(p => {
      const q = PRJ[p.k]; earn(S, 'proj', q.pay); if (--p.l > 0) return true;
      if (intl(S) - p.n >= q.need) { if (p.k !== 'u') h.led++; g.fx({ rep: 2, joy: 3 }).perf(4); log(S, X('{t} được nghiệm thu. Báo cáo dày 300 trang, có bốn người đọc.', '{t} passes its final review. The report has 300 pages and four readers.', { t: q.t }), 'work'); }
      else { h.gban = S.age + 3; g.fx({ rep: -6, joy: -8 }).perf(-8); log(S, X('{t} không nghiệm thu được vì thiếu công bố đã cam kết. Ba năm tới bạn không được xin đề tài.', '{t} fails its final review: the promised papers are missing. You cannot apply for grants for three years.', { t: q.t }), 'work'); }
      return false;
    });
    /* lab: ra thêm bài mà bạn là tác giả liên hệ; ba năm không có đề tài thì đóng cửa */
    if (j.lab) {
      j.lab.dry = h.prj.some(p => p.k !== 'u') ? 0 : j.lab.dry + 1; let n = 0, v = 0;
      if (j.lab.dry >= 4) { j.lab = null; g.fx({ joy: -8, rep: -3 }); log(S, ['Bốn năm không có đề tài lớn, lab hết kinh phí và đóng cửa. Biển tên bạn mang về nhà.', 'Four years without a major grant and the lab runs out of money. You take the sign home.'], 'work'); }
      else {
        for (let i = 0; i < j.lab.lv; i++) if (chance(S, 0.3 + 0.06 * Math.min(4, nSt(S, 'ts')) - 0.06 * j.lab.dry)) { const k = SY.wpick(S, ['q1', 'q2', 'q3', 'in'], x => ({ q1: 2, q2: 3.5, q3: 2.5, in: 2 })[x]); addTo(S, k); v += prize(S, k, 0.3); n++; }
        if (n) { g.fx({ rep: 1 }); log(S, X('Lab của bạn đăng thêm {n} bài, bạn là tác giả liên hệ. Phần thưởng của bạn: {v}.', 'Your lab publishes {n} more, with you as corresponding author. Your share of the awards: {v}.', { n, v: M(v) }), 'work'); }
        if (j.lab.dry === 3) log(S, ['Lab sắp hết kinh phí. Cần một đề tài cấp bộ, tỉnh trở lên trong năm nay.', 'The lab is running out of money. It needs a ministry, provincial or national grant this year.'], 'work');
      }
    }
    const inc = h.inc && h.inc.a === S.age ? Object.values(h.inc.l).reduce((s, v) => s + v, 0) : 0; if (inc && h.prj.length) log(S, X('Thu nhập từ nghiên cứu và hướng dẫn trong năm: {v} sau thuế.', 'Research and supervision income for the year: {v} after tax.', { v: M(inc) }), 'work');
    if (chance(S, SY.schRisk(S))) { SY.enqueue(S, 'm_liemchinh'); return; }
    /* không phải năm nào trường cũng còn vị trí: thông số trò chơi */
    const n = target(S); if (n < 3 && chance(S, n === 2 ? 0.25 : 0.5)) h.open = S.age;
    const l = SY.schChecks(S); if (l.length && l.every(c => c.ok)) { log(S, X('Trường mở đợt xét {t}, và bạn đủ yêu cầu tối thiểu. Vào mục Học thuật để nộp hồ sơ.', 'The university opens a post for {t}, and you meet the minimum. Apply from the Academic screen.', { t: SY.low(TT[n]) }), 'work'); }
  };
  /* rời trường: chức danh hết hiệu lực cùng vị trí (Điều 10), nhưng trường mới có thể xét lại nhanh trong một năm (Điều 23) */
  SY.schLeave = function (S, why) { if (!isLec(S) || !S.sch) return; const j = S.job; if (j.ti) S.sch.was = { ti: j.ti, y: j.ty || 0, a: S.age }; if (why === 'retire') S.sch.em = j.ti || 0; S.sch.prj = []; S.sch.st = []; };
  /* Điều 27 Luật Nhà giáo: tiến sĩ được làm thêm tối đa 5 năm, PGS 7 năm, GS 10 năm */
  SY.schExt = S => isLec(S) && !priv(S.job) && !S.fl.ext && phd(S) !== null ? LAW.retire[S.me.sex] + [5, 7, 10][S.job.ti || 0] : 0;
  /* ---------- pay by degree and title ---------- */
  /* thu nhập bình quân một tháng, triệu đồng, đã gồm thưởng: [mới vào, đủ năm] cho thạc sĩ, tiến sĩ, phó giáo sư, giáo sư. e: các cột (0 đến 3) là ước tính.
     Số lấy từ công bố của trường và báo chí 2025, 2026 (research/extra.json, lecturer_income_*). Trường không có số riêng thì dùng mức chung ở cuối, là ước tính */
  const PAY = SY.LECPAY = {
    KSA: { v: [[20, 35], [35, 38.3], [45, 65], [50, 70]], e: [] }, QSB: { v: [[18, 26], [35, 45], [65, 85], [75, 85]], e: [0] }, QSK: { v: [[18, 30], [35, 55], [55, 75], [65, 80]], e: [] },
    QSC: { v: [[16, 24], [35, 45], [50, 55], [58, 65]], e: [0, 3] }, QSQ: { v: [[15, 22], [30, 34], [43, 47], [48, 52]], e: [0] }, KHA: { v: [[22, 28], [30, 38], [47, 52], [54, 60]], e: [] },
    SPK: { v: [[16, 22], [28, 35], [55, 65], [62, 72]], e: [0, 3] }, BKA: { v: [[18, 26], [40, 55], [60, 80], [75, 95]], e: [0, 2, 3] }, BVH: { v: [[16.7, 20.8], [25, 33], [42, 50], [45, 50]], e: [0, 1, 2, 3] },
    DHK: { v: [[11.7, 16.5], [18, 20.5], [25.4, 29.8], [32, 36]], e: [3] }, DDQ: { v: [[18, 26], [32, 40], [45, 52], [50, 58]], e: [0, 2, 3] }, QSA: { v: [[12, 15], [16, 22], [26, 30], [30, 34]], e: [0, 1, 2, 3] },
    TYS: { v: [[12, 16], [16, 22], [24, 28], [28, 34]], e: [0, 1, 2] }, QST: { v: [[14, 20], [30, 36], [42, 48], [47, 53]], e: [0, 1, 2, 3] }, QSX: { v: [[13, 18], [26, 34], [37, 45], [40, 48]], e: [0, 1, 2, 3] }, IUH: { v: [[13, 19], [25, 32], [34, 42], [40, 48]], e: [0, 2, 3] },
    DVL: { v: [[15, 22], [27.5, 45], [47.5, 60], [52.5, 68]], e: [0, 3] }
  };
  const ALL = [0, 1, 2, 3], GEN = { big: { v: [[12, 18], [20, 28], [32, 40], [38, 46]], e: ALL }, far: { v: [[11, 16], [17, 21], [25, 30], [31, 36]], e: ALL }, tu: { v: [[14, 21], [25, 38], [42, 52], [48, 60]], e: ALL }, tufar: { v: [[11, 17], [20, 30], [34, 43], [40, 50]], e: ALL }, intl: { v: [[40, 55], [60, 85], [90, 100], [105, 120]], e: ALL } };
  const INTL = ['RMU', 'VIN', 'FUV', 'BUV'], uniOf = j => SY.D.uni.find(u => u.id === j.un) || SY.D.uni.find(u => u.vi === (j.n || [])[0]);
  const payRow = j => { const u = uniOf(j), id = u && u.id, big = !!SY.D.prov[j.prov].big; return PAY[id] || (priv(j) ? INTL.includes(id) ? GEN.intl : big ? GEN.tu : GEN.tufar : big ? GEN.big : GEN.far); };
  const lvlOf = SY.lecLvl = S => S.job && S.job.ti ? 1 + S.job.ti : phd(S) !== null ? 1 : 0;
  SY.LECLV = [['thạc sĩ', "master's"], ['tiến sĩ', 'doctorate'], ['phó giáo sư', 'associate professor'], ['giáo sư', 'professor']];
  /* hệ số tiêu biểu theo học vị, để tách phần lương nhà nước ra khỏi thu nhập bình quân: quy ước của trò chơi */
  const REF = [[2.34, 3.33], [2.67, 3.66], [6.2, 6.56], [6.56, 6.92]], mid = (r, x) => r[0] + (r[1] - r[0]) * x;
  SY.lecPay = function (S) {
    const j = S.job, l = lvlOf(S), n = l > 1 ? (j.ty || 0) / 5 : l ? Math.min(yrs(S), phdYrs(S)) / 5 : yrs(S) / 6, x = clamp(n, 0, 1), row = payRow(j), all = mid(row.v[l], x) * T;
    /* trường công: trừ phần lương hệ số, phụ cấp 25% và thưởng, còn lại là lương vị trí việc làm */
    return { l, est: row.e.includes(l), all, vt: Math.max(0.5 * T, all - mid(REF[l], x) * LAW.ref * (1.25 + 1 / 6)) };
  };
  /* nơi trả cao thì khó vào; trường quốc tế cần tiếng Anh tốt */
  SY.lecHard = function (S, b) { const j = { u: b.u, un: b.un, n: b.n, prov: b.prov }, l = phd(S) !== null ? 1 : 0, v = payRow(j).v[l][0]; return (l ? 0 : 0.12) + clamp((v - (l ? 22 : 13)) / 80, 0, 0.4); };
  SY.lecOff = (S, b) => b.u === 'gvtu' && INTL.includes(b.un) && (S.fl.ielts || 0) < 7 ? ['Cần IELTS 7.0 (thông số trò chơi)', 'Needs IELTS 7.0 (game setting)'] : null;
  /* phụ cấp trách nhiệm trưởng lab, hệ số: ước tính */
  SY.labPC = j => j.lab ? 0.4 : 0;
  Object.assign(SY, { KDT: KT, KDL: KD });
})(globalThis.SY = globalThis.SY || {});
