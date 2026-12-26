/* Sơ Yếu Lý Lịch: inside the exam room. Real questions that move the real marks, screening for police and military schools, and the police ministry's own test. */
(function (SY) {
  'use strict';
  const { clamp, X, log, num, rn, ri, pick } = SY;
  const E = o => { o.milestone = true; SY.EV[o.id] = o; };
  const w = x => [x, x];
  /* [câu hỏi, đáp án đúng, sai, sai, sai]. Câu hỏi do trò chơi soạn, không lấy từ đề thi thật */
  const BANK = {
    toan: [
      [['Đạo hàm của x³ là gì?', 'What is the derivative of x³?'], w('3x²'), w('x²'), w('3x'), w('x⁴/4')],
      [['log₂ 8 bằng bao nhiêu?', 'What is log₂ 8?'], w('3'), w('4'), w('2'), w('16')],
      [['Gieo hai con xúc xắc cân đối. Xác suất tổng bằng 7 là', 'Two fair dice are rolled. The chance of a total of 7 is'], w('1/6'), w('1/7'), w('1/12'), w('7/36')],
      [['Cấp số cộng có số hạng đầu 2, công sai 3. Số hạng thứ 10 là', 'An arithmetic sequence starts at 2 with difference 3. The 10th term is'], w('29'), w('32'), w('30'), w('27')],
      [['Tích phân của 2x từ 0 đến 3 bằng', 'The integral of 2x from 0 to 3 is'], w('9'), w('6'), w('18'), w('3')],
      [['Hàm số y = x² - 4x + 1 nhỏ nhất khi x bằng', 'y = x² - 4x + 1 is smallest when x is'], w('2'), w('-2'), w('4'), w('1')]],
    van: [
      [['"Trăng cười trên mái ngói" dùng biện pháp tu từ nào?', '"The moon laughs on the tiled roof" uses which device?'], ['Nhân hóa', 'Personification'], ['So sánh', 'Simile'], ['Điệp ngữ', 'Repetition'], ['Nói giảm nói tránh', 'Euphemism']],
      [['"Cả lớp im như tờ" dùng biện pháp tu từ nào?', '"The class was as quiet as paper" uses which device?'], ['So sánh', 'Simile'], ['Nhân hóa', 'Personification'], ['Liệt kê', 'Listing'], ['Câu hỏi tu từ', 'Rhetorical question']],
      [['Mỗi cặp câu lục bát có số tiếng là', 'Each pair of "lục bát" lines has'], ['6 và 8', '6 and 8 syllables'], ['7 và 7', '7 and 7 syllables'], ['5 và 5', '5 and 5 syllables'], ['7 và 8', '7 and 8 syllables']],
      [['Còn 15 phút, thân bài chưa xong. Bạn làm gì?', 'Fifteen minutes left and the body is unfinished. What do you do?'], ['Viết gọn ý còn lại rồi kết bài', 'Finish the last point briefly, then conclude'], ['Bỏ kết bài, viết tiếp thân bài', 'Skip the conclusion and keep writing'], ['Viết lại mở bài cho hay', 'Rewrite the introduction'], ['Nộp bài sớm', 'Hand it in early']]],
    anh: [
      [['Điền từ: If I ___ you, I would sleep.', 'Fill in: If I ___ you, I would sleep.'], w('were'), w('am'), w('will be'), w('have been')],
      [['Điền từ: She has lived here ___ 2030.', 'Fill in: She has lived here ___ 2030.'], w('since'), w('for'), w('during'), w('ago')],
      [['Từ trái nghĩa với "generous" là', 'The opposite of "generous" is'], w('stingy'), w('kind'), w('polite'), w('noisy')],
      [['Điền từ: By the time we arrived, the film ___.', 'Fill in: By the time we arrived, the film ___.'], w('had started'), w('has started'), w('starts'), w('will start')]],
    ly: [
      [['Đơn vị đo điện trở là', 'The unit of electrical resistance is'], ['ôm', 'the ohm'], ['vôn', 'the volt'], ['ampe', 'the ampere'], ['oát', 'the watt']],
      [['Một vật rơi tự do trong 2 giây, g = 10 m/s². Quãng đường rơi là', 'An object falls freely for 2 seconds, g = 10 m/s². It falls'], w('20 m'), w('40 m'), w('10 m'), w('5 m')],
      [['Hai điện trở 6 Ω mắc song song có điện trở tương đương', 'Two 6 Ω resistors in parallel are equivalent to'], w('3 Ω'), w('12 Ω'), w('6 Ω'), w('36 Ω')],
      [['27 độ C bằng khoảng bao nhiêu kelvin?', '27 degrees Celsius is about how many kelvin?'], w('300 K'), w('246 K'), w('273 K'), w('327 K')]],
    hoa: [
      [['Dung dịch HCl 0,01 M có pH bằng', 'A 0.01 M solution of HCl has a pH of'], w('2'), w('1'), w('12'), w('7')],
      [['Khí nào làm đục nước vôi trong?', 'Which gas turns limewater cloudy?'], w('CO₂'), w('O₂'), w('N₂'), w('H₂')],
      [['Số hiệu nguyên tử của carbon là', 'The atomic number of carbon is'], w('6'), w('12'), w('8'), w('14')],
      [['Công thức của ethanol là', 'The formula of ethanol is'], w('C₂H₅OH'), w('CH₃OH'), w('CH₃COOH'), w('C₆H₁₂O₆')]],
    sinh: [
      [['Bào quan tạo ra phần lớn ATP trong tế bào động vật là', 'Most ATP in an animal cell is made in the'], ['ti thể', 'mitochondria'], ['ribosome', 'ribosomes'], ['lysosome', 'lysosomes'], ['bộ máy Golgi', 'Golgi apparatus']],
      [['Lai Aa với Aa, A trội hoàn toàn. Tỉ lệ con mang kiểu hình lặn là', 'Aa is crossed with Aa and A is fully dominant. The share showing the recessive trait is'], w('1/4'), w('1/2'), w('3/4'), w('0')],
      [['Trong DNA, A liên kết với', 'In DNA, A pairs with'], w('T'), w('G'), w('C'), w('U')],
      [['Tế bào sinh dưỡng bình thường của người có số nhiễm sắc thể là', 'A normal human body cell has this many chromosomes:'], w('46'), w('23'), w('48'), w('44')]],
    su: [
      [['Chiến thắng Điện Biên Phủ diễn ra năm nào?', 'In which year was the victory at Điện Biên Phủ?'], w('1954'), w('1945'), w('1968'), w('1975')],
      [['Bản Tuyên ngôn Độc lập được đọc tại Ba Đình ngày nào?', 'When was the Declaration of Independence read at Ba Đình?'], ['2/9/1945', '2 September 1945'], ['19/8/1945', '19 August 1945'], ['7/5/1954', '7 May 1954'], ['30/4/1975', '30 April 1975']],
      [['ASEAN thành lập năm nào?', 'In which year was ASEAN founded?'], w('1967'), w('1945'), w('1976'), w('1995')],
      [['Việt Nam gia nhập ASEAN năm nào?', 'In which year did Vietnam join ASEAN?'], w('1995'), w('1986'), w('2007'), w('1977')]],
    dia: [
      [['Sau sắp xếp năm 2025, cả nước có bao nhiêu tỉnh, thành phố?', 'After the 2025 mergers, how many provinces and cities are there?'], w('34'), w('63'), w('58'), w('43')],
      [['Đồng bằng lớn nhất Việt Nam là', 'The largest delta in Vietnam is the'], ['Đồng bằng sông Cửu Long', 'Mekong Delta'], ['Đồng bằng sông Hồng', 'Red River Delta'], ['Đồng bằng Thanh Hóa', 'Thanh Hóa plain'], ['Đồng bằng Tuy Hòa', 'Tuy Hòa plain']],
      [['Đỉnh núi cao nhất Việt Nam là', 'The highest peak in Vietnam is'], w('Fansipan'), w('Bà Đen'), w('Bạch Mã'), w('Ba Vì')],
      [['Gió mùa Đông Bắc hoạt động mạnh nhất vào', 'The north-east monsoon is strongest in'], ['mùa đông', 'winter'], ['mùa hạ', 'summer'], ['mùa thu', 'autumn'], ['quanh năm như nhau', 'every season equally']]],
    ktpl: [
      [['Cầu tăng, cung giữ nguyên thì giá thường', 'Demand rises and supply stays the same. The price usually'], ['tăng', 'rises'], ['giảm', 'falls'], ['không đổi', 'does not move'], ['về 0', 'drops to zero']],
      [['Công dân đủ bao nhiêu tuổi có quyền ứng cử đại biểu Quốc hội?', 'From what age may a citizen stand for the National Assembly?'], w('21'), w('18'), w('25'), w('30')],
      [['Thuế thu nhập cá nhân là loại thuế', 'Personal income tax is'], ['trực thu', 'a direct tax'], ['gián thu', 'an indirect tax'], ['nhập khẩu', 'an import duty'], ['tiêu thụ đặc biệt', 'an excise tax']]],
    tin: [
      [['Số nhị phân 1010 bằng số thập phân nào?', 'What is binary 1010 in decimal?'], w('10'), w('8'), w('12'), w('5')],
      [['1 byte gồm bao nhiêu bit?', 'How many bits are in a byte?'], w('8'), w('4'), w('16'), w('1024')],
      [['Tìm kiếm nhị phân cần dãy số', 'Binary search needs a list that is'], ['đã sắp xếp', 'sorted'], ['toàn số chẵn', 'all even numbers'], ['có độ dài lẻ', 'odd in length'], ['không có số âm', 'free of negative numbers']]],
    cncn: [
      [['Dụng cụ đo được cả điện áp, dòng điện và điện trở là', 'One tool that measures voltage, current and resistance is a'], ['đồng hồ vạn năng', 'multimeter'], ['nhiệt kế', 'thermometer'], ['áp kế', 'pressure gauge'], ['thước cặp', 'caliper']],
      [['Tần số lưới điện Việt Nam là', "The frequency of Vietnam's power grid is"], w('50 Hz'), w('60 Hz'), w('100 Hz'), w('220 Hz')],
      [['Aptomat trong nhà dùng để', 'A circuit breaker at home is there to'], ['tự ngắt khi quá tải hoặc ngắn mạch', 'cut the power on overload or short circuit'], ['tăng điện áp', 'raise the voltage'], ['giảm tiền điện', 'lower the bill'], ['đổi điện xoay chiều sang một chiều', 'turn AC into DC']]],
    cnnn: [
      [['Loại phân nào giàu đạm nhất?', 'Which fertiliser is richest in nitrogen?'], ['Urê', 'Urea'], ['Kali clorua', 'Potassium chloride'], ['Supe lân', 'Superphosphate'], ['Vôi bột', 'Lime powder']],
      [['Bón vôi cho đất chua để', 'Lime is spread on acid soil to'], ['tăng pH của đất', 'raise its pH'], ['giảm pH của đất', 'lower its pH'], ['diệt hết giun', 'kill the worms'], ['làm đất đổi màu', 'change its colour']],
      [['Ủ chua cỏ cho trâu bò nhằm', 'Grass is made into silage in order to'], ['dự trữ thức ăn được lâu', 'keep feed for longer'], ['làm cỏ mọc lại', 'make it grow back'], ['thay nước uống', 'replace drinking water'], ['tăng độ mặn', 'add salt']]],
    l10: [
      [['Phương trình x² - 5x + 6 = 0 có hai nghiệm là', 'The solutions of x² - 5x + 6 = 0 are'], ['2 và 3', '2 and 3'], ['1 và 6', '1 and 6'], ['-2 và -3', '-2 and -3'], ['5 và 6', '5 and 6']],
      [['Tam giác vuông có hai cạnh góc vuông 6 và 8. Cạnh huyền dài', 'A right triangle has legs of 6 and 8. The hypotenuse is'], w('10'), w('14'), w('12'), w('9')],
      [['Chiếc áo 200.000 đồng giảm 15%. Giá mới là', 'A 200,000 VND shirt is 15% off. The new price is'], ['170.000 đồng', '170,000 VND'], ['185.000 đồng', '185,000 VND'], ['150.000 đồng', '150,000 VND'], ['175.000 đồng', '175,000 VND']],
      [['Điền từ: He ___ to school every day.', 'Fill in: He ___ to school every day.'], w('goes'), w('go'), w('going'), w('gone')],
      [['Từ trái nghĩa với "ancient" là', 'The opposite of "ancient" is'], w('modern'), w('old'), w('huge'), w('quiet')]]
  };
  SY.BANK = BANK;
  const mix = S => { const a = [1, 2, 3, 4], o = []; while (a.length) o.push(a.splice(ri(S, 0, a.length - 1), 1)[0]); return o; };
  /* một câu hỏi: môn, số thứ tự, thứ tự đáp án. Rút thăm một lần khi xếp hàng */
  const one = (S, s, used) => { const l = BANK[s].map((x, i) => i).filter(i => !(used || []).some(q => q.s === s && q.n === i)); return { s, n: pick(S, l.length ? l : [0]), o: mix(S) }; };
  const opts = (q, f) => q.o.map(k => ({ l: BANK[q.s][q.n][k], f: (S, g, p) => f(S, g, p, k === 1) }));
  const said = (q, ok) => ok ? ['Đúng.', 'Correct.'] : X('Sai, đáp án là "{a}".', 'Wrong, the answer is "{a}".', { a: BANK[q.s][q.n][1] });

  /* ---------- the graduation exam ---------- */
  /* điểm nền do học lực quyết định; mỗi câu quyết định cộng tối đa 0,4 hoặc trừ 0,2 điểm của môn đó (thông số trò chơi) */
  SY.bump = function (S, s, d) {
    const e = S.edu.exam; if (!e || e.sc[s] === undefined) return 0; const old = e.sc[s];
    e.sc[s] = Math.round(clamp(old + (d > 0 ? Math.min(d, (10 - old) * 0.35) : d), 0, 10) * 20) / 20; SY.gradScore(e); return e.sc[s] - old;
  };
  E({ id: 'm_phongthi', cat: 'edu', quiet: 1, turn: 1, when: (S, g, p) => !!p.l && !!S.edu.exam, p: S => ({ i: 0, r: 0, l: S.edu.exam.subs.map(s => one(S, s)), m: ri(S, 0, 2), s: pick(S, S.edu.exam.subs) }),
    t: (S, g, p) => p.i < p.l.length ? X('Thi tốt nghiệp: {s}', 'Graduation exam: {s}', { s: SY.SUBJ[p.l[p.i].s] }) : MOM[p.m].t,
    d: (S, g, p) => p.i < p.l.length ? X('Câu quyết định. {q}', 'The deciding question. {q}', { q: BANK[p.l[p.i].s][p.l[p.i].n][0] }) : X(MOM[p.m].d[0], MOM[p.m].d[1], { s: SY.SUBJ[p.s] }),
    c: (S, g, p) => p.i < p.l.length ? opts(p.l[p.i], (S, g, p, ok) => {
      const q = p.l[p.i], d = SY.bump(S, q.s, ok ? 0.4 : -0.2); S.q.unshift({ id: 'm_phongthi', p: Object.assign({}, p, { i: p.i + 1, r: p.r + (ok ? 1 : 0) }) });
      return X('{a} Điểm môn {s} {d}.', '{a} Your {s} mark goes {d}.', { a: said(q, ok), s: SY.SUBJ[q.s], d: d >= 0 ? ['tăng ' + num(d, 2)[0], 'up by ' + num(d, 2)[1]] : ['giảm ' + num(-d, 2)[0], 'down by ' + num(-d, 2)[1]] });
    }) : MOM[p.m].c.map(o => ({ l: o.l, x: o.x, f: (S, g, p) => { const z = o.f(S, g), d = SY.bump(S, p.s, z[0]); log(S, X('Trong phòng thi tốt nghiệp, bạn trả lời đúng {r}/{n} câu quyết định.', 'In the graduation exam you get {r} of {n} deciding questions right.', { r: String(p.r), n: String(p.l.length) }), 'edu'); return d ? X('{a} Môn {s}: {d} điểm.', '{a} {s}: {d} points.', { a: z[1], s: SY.SUBJ[p.s], d: num(d, 2).map(v => (d > 0 ? '+' : '') + v) }) : z[1]; } })) });
  const MOM = [
    { t: ['Tô lệch một hàng', 'One row off'], d: ['Còn 10 phút môn {s}. Bạn phát hiện mình tô lệch một hàng từ câu 12.', 'Ten minutes left in {s}. You notice your answers are one row off from question 12.'], c: [
      { l: ['Tẩy và tô lại từng câu, thật chậm', 'Rub out and refill one by one, slowly'], f: (S, g) => g.chance(0.85) ? [0, ['Tay run nhưng kịp. Bạn tô xong câu cuối lúc còn 40 giây.', 'Your hand shakes, but you finish with 40 seconds left.']] : [-0.3, ['Bạn không kịp hai câu cuối.', 'You run out of time on the last two.']] },
      { l: ['Xin giám thị phiếu mới', 'Ask for a new answer sheet'], f: (S, g) => g.chance(0.6) ? [0, ['Giám thị đưa phiếu mới. Bạn tô như máy in.', 'The invigilator hands you a new one. You fill it in like a printer.']] : [-0.5, ['Phiếu mới tới chậm, bạn bỏ trống vài câu.', 'It comes too late and a few answers stay blank.']] },
      { l: ['Kệ, chắc máy chấm tự hiểu', 'Leave it, the machine will understand'], x: 1, f: () => [-1.5, ['Máy chấm không hiểu.', 'The machine does not understand.']] }] },
    { t: ['Đổi đáp án phút chót', 'A last-minute change'], d: ['Hai phút cuối môn {s}. Bạn bỗng nghi ngờ đáp án câu 38.', 'Two minutes left in {s}. You suddenly doubt question 38.'], c: [
      { l: ['Tính lại thật nhanh rồi mới quyết', 'Work it again quickly, then decide'], f: (S, g) => g.chance(clamp(0.35 + S.st.iq / 180, 0.3, 0.9)) ? [0.25, ['Bạn thấy chỗ nhầm dấu và sửa kịp.', 'You spot the wrong sign and fix it in time.']] : [0, ['Hết giờ khi bạn mới tính được một nửa. Đáp án cũ vẫn ở đó.', 'Time runs out halfway. The old answer stays.']] },
      { l: ['Đổi theo linh cảm', 'Change it on a hunch'], f: (S, g) => g.chance(0.45) ? [0.25, ['Linh cảm đúng. Bạn sẽ kể chuyện này nhiều năm.', 'The hunch is right. You will tell this story for years.']] : [-0.25, ['Đáp án đầu tiên mới đúng.', 'The first answer was the right one.']] },
      { l: ['Giữ nguyên, nộp bài', 'Leave it and hand in'], f: () => [0, ['Bạn nộp bài và không nhìn lại. Gần như không.', 'You hand it in and do not look back. Almost.']] }] },
    { t: ['Đêm trước ngày thi', 'The night before'], d: ['Mai thi môn {s}. Bây giờ là 23 giờ và còn một chương chưa ôn.', 'The {s} exam is tomorrow. It is 11 p.m. and one chapter is left.'], c: [
      { l: ['Đi ngủ', 'Go to sleep'], f: (S, g) => { g.fx({ hp: 1, joy: 2 }); return [0.1, ['Bạn ngủ bảy tiếng. Buổi sáng đầu óc sáng như đèn phòng thi.', 'Seven hours of sleep. Your head is as bright as the exam room lights.']]; } },
      { l: ['Học hết chương đó', 'Cram the chapter'], f: (S, g) => { g.fx({ hp: -1 }); return g.chance(0.45) ? [0.4, ['Chương đó có hai câu trong đề. Bạn suýt cười thành tiếng.', 'Two questions come from that chapter. You nearly laugh out loud.']] : [-0.3, ['Chương đó không ra. Bạn ngáp suốt nửa đầu giờ thi.', 'Nothing comes from it. You yawn through the first half.']]; } },
      { l: ['Đọc đề "dự đoán" trên mạng', 'Read "predicted" papers online'], x: 1, f: () => [-0.2, ['Không trúng câu nào. Người đăng đã xóa tài khoản.', 'None of it comes up. The poster has deleted the account.']] }] }
  ];
  /* ngày thi: tính điểm nền, rồi tới sơ tuyển (nếu chưa hỏi), phòng thi, bài thi của Bộ Công an, phiếu điểm */
  SY.examDay = function (S, again) {
    SY.sitExam(S); if (again) { S.edu.st = null; S.edu.ask = undefined; } S.edu.bca = null;
    if (S.edu.ask === undefined && S.age <= 21 && !S.fl.record && !S.fl.con) SY.enqueue(S, 'm_sotuyen');
    SY.enqueue(S, 'm_phongthi'); if (S.edu.st && S.edu.st.k === 'police') SY.enqueue(S, 'm_cathi'); SY.enqueue(S, 'm_diemthi');
  };

  /* ---------- the grade 10 exam ---------- */
  SY.ask10 = (S, k, p, b) => { S.q.unshift({ id: 'm_cau10', p: { k, p, q: one(S, b || 'l10') } }); return null; };
  E({ id: 'm_cau10', cat: 'edu', turn: 1, when: (S, g, p) => !!p.q, t: (S, g, p) => p.p.s && p.k === 'gifted' ? ['Thi vào lớp 10: bài thi chuyên', 'Grade 10 exam: the specialised paper'] : ['Thi vào lớp 10', 'The grade 10 exam'], d: (S, g, p) => X('Câu quyết định. {q}', 'The deciding question. {q}', { q: BANK[p.q.s][p.q.n][0] }),
    c: (S, g, p) => opts(p.q, (S, g, p, ok) => X('{a} {b}', '{a} {b}', { a: said(p.q, ok), b: SY.lop10(S, g, p.k, p.p, ok ? 2.5 : -1.2) })) });

  /* ---------- screening for police and military schools ---------- */
  const last = S => { const l = S.edu.hb.slice(-3); return l.length ? Math.min(...l) : 0; };
  /* sức khỏe loại 1, 2 và chiều cao; xác suất đạt là ước tính của trò chơi */
  SY.scrP = S => clamp(0.12 + S.st.hp / 100 * 0.72, 0.1, 0.85);
  const scr = (S, g, k) => {
    S.edu.ask = S.age;
    if (!g.chance(SY.scrP(S))) return pick(S, [['Bạn thiếu hai xăng ti mét. Cán bộ đo lại lần nữa cho bạn khỏi tiếc.', 'You are two centimetres short. They measure you again out of kindness.'], ['Mắt bạn cận quá mức cho phép. Bạn không qua vòng khám sức khỏe.', 'Your eyesight is outside the limit. You do not pass the medical.'], ['Kết luận sức khỏe loại 3, không đủ điều kiện dự tuyển.', 'You are graded health class 3, which does not qualify.']]);
    S.edu.st = { k, a: S.age }; const i = S.q.findIndex(q => q.id === 'm_diemthi');
    if (k === 'police' && i >= 0) S.q.splice(i, 0, { id: 'm_cathi', p: SY.EV.m_cathi.p(S, g) });
    g.fx({ joy: 3 }); return k === 'police' ? ['Bạn đạt sơ tuyển công an. Ngoài kỳ thi tốt nghiệp, bạn còn phải thi bài đánh giá riêng của Bộ Công an.', "You pass the police screening. On top of the graduation exam you must sit the ministry's own test."] : ['Bạn đạt sơ tuyển quân sự, được đăng ký xét tuyển trường quân đội.', 'You pass the military screening and may apply to military schools.'];
  };
  const grade = S => last(S) < 6.5 ? ['Cần học lực khá cả ba năm', 'Needs "good" marks all three years'] : null;
  E({ id: 'm_sotuyen', cat: 'gov', when: S => !S.fl.record && !S.fl.con && !S.edu.uni && !S.edu.voc && ['high', 'done12'].includes(S.edu.lv), t: ['Sơ tuyển công an, quân đội', 'Police and military screening'],
    d: ['Muốn vào trường công an hoặc quân đội phải qua sơ tuyển trước: chiều cao, sức khỏe, học lực, lý lịch. Trúng tuyển thì không mất học phí, được nuôi ăn ở và có phụ cấp hằng tháng.', 'Police and military schools screen applicants first: height, health, marks, background. If admitted you pay no tuition, get food and lodging, and receive a monthly allowance.'],
    law: ['Trường công an năm 2026: nam cao từ 1m64, nữ từ 1m58, sức khỏe loại 1 hoặc 2. Điểm xét tuyển gồm 40% điểm thi tốt nghiệp và 60% bài thi đánh giá của Bộ Công an.', "Police schools in 2026: men from 1.64m, women from 1.58m, health class 1 or 2. The score is 40% graduation exam and 60% the ministry's own test."],
    c: [
      { l: ['Đăng ký sơ tuyển công an', 'Apply for police screening'], s: S => X('Khả năng đạt khoảng {p} (ước tính). Phải thi thêm bài của Bộ Công an', "About {p} to pass (estimate). You must also sit the ministry's test", { p: Math.round(SY.scrP(S) * 100) + '%' }), off: grade, f: (S, g) => scr(S, g, 'police') },
      { l: ['Đăng ký sơ tuyển quân đội', 'Apply for military screening'], s: S => X('Khả năng đạt khoảng {p} (ước tính). Xét bằng điểm thi tốt nghiệp', 'About {p} to pass (estimate). Decided by the graduation exam', { p: Math.round(SY.scrP(S) * 100) + '%' }), off: grade, f: (S, g) => scr(S, g, 'army') },
      { l: ['Không đăng ký', 'Not for me'], f: S => { S.edu.ask = S.age; return ['Bạn nhường suất chạy bộ buổi sáng cho người khác.', 'You leave the morning runs to someone else.']; } }
    ] });

  /* ---------- the police ministry's own test: 100 points, essay 25, multiple choice 75 ---------- */
  /* Phân bố điểm chưa được công bố. Mức nền và điểm mỗi câu là ước tính, chỉnh để tỷ lệ đỗ gần với 22.300 thí sinh cho 2.070 chỉ tiêu */
  SY.bcaBase = S => 28 + 9.5 * SY.examBase(S) + (S.fl.bcap || 0) * 2.5 + (S.eff - 1) * 2;
  E({ id: 'm_cathi', cat: 'edu', quiet: 1, turn: 1, when: (S, g, p) => !!p.l && !!S.edu.exam && !!S.edu.st, p: S => { const old = (S.q.find(q => q.id === 'm_phongthi') || { p: {} }).p.l || [], el = (S.edu.exam.subs.find(s => ['ly', 'hoa', 'sinh', 'dia'].includes(s))) || 'ly'; return { i: 0, r: 0, l: ['toan', 'su', 'anh', el].map(s => one(S, s, old)) }; },
    t: (S, g, p) => p.i < p.l.length ? X('Bài thi Bộ Công an: {s}', "The ministry's test: {s}", { s: SY.SUBJ[p.l[p.i].s] }) : ['Bài thi Bộ Công an: tự luận', "The ministry's test: the essay"],
    d: (S, g, p) => p.i < p.l.length ? BANK[p.l[p.i].s][p.l[p.i].n][0] : ['Phần tự luận 25 điểm. Còn 40 phút trong tổng số 180 phút.', 'The essay is worth 25 points. You have 40 of the 180 minutes left.'],
    c: (S, g, p) => p.i < p.l.length ? opts(p.l[p.i], (S, g, p, ok) => { S.q.unshift({ id: 'm_cathi', p: Object.assign({}, p, { i: p.i + 1, r: p.r + (ok ? 1 : 0) }) }); return X('{a} {b}', '{a} {b}', { a: said(p.l[p.i], ok), b: ok ? ['Bài thi đánh giá +3 điểm.', 'Your test gains 3 points.'] : ['Bài thi đánh giá -1,5 điểm.', 'Your test loses 1.5 points.'] }); }) : [
      { l: ['Lập dàn ý năm phút rồi viết', 'Plan for five minutes, then write'], f: (S, g, p) => bcaEnd(S, g, p, 3) },
      { l: ['Viết ngay cho kịp giờ', 'Start writing at once'], f: (S, g, p) => bcaEnd(S, g, p, g.chance(0.4) ? 2 : -2) },
      { l: ['Chép lại bài mẫu đã học thuộc', 'Write out a memorised model essay'], f: (S, g, p) => bcaEnd(S, g, p, -4) }] });
  function bcaEnd(S, g, p, d) {
    const v = Math.round(clamp(SY.bcaBase(S) + p.r * 3 - (p.l.length - p.r) * 1.5 + d + rn(S) * 5, 5, 97) * 4) / 4; S.edu.bca = { v, a: S.age };
    const t = X('Bài thi đánh giá của Bộ Công an: {v}/100. Điểm này chiếm 60% điểm xét tuyển.', "The ministry's test: {v}/100. It counts for 60% of the admission score.", { v: num(v, 2) }); log(S, t, 'edu'); return t;
  }
  /* điểm xét tuyển trường công an: 2/5 tổng ba môn + 3/5 bài thi đánh giá quy về thang 30, cộng ưu tiên khu vực */
  SY.policeTot = (S, raw3) => { const a = raw3 * 2 / 5 + S.edu.bca.v * 0.3 * 3 / 5; return Math.min(30, a + SY.priority(S, a)); };

  /* ---------- cadets ---------- */
  SY.cadet = (u, m) => u.ty === 'armed' && (m.f === 'police' || m.f === 'military');
  SY.isCadet = S => { const u = S.edu.uni; return !!u && SY.cadet(SY.D.uni[u.u], SY.D.uni[u.u].maj[u.m]); };
  /* phụ cấp quân hàm theo năm học: binh nhì tới thượng sĩ, nhân lương cơ sở. Bảng của Thông tư 74/2026 ghi cho học viên cơ yếu; dùng cho mọi học viện là ước tính */
  SY.cadetPay = y => Math.round([0.4, 0.45, 0.5, 0.6, 0.7][Math.min(4, y)] * SY.LAW.ref / 500) * 500;
  /* thí sinh miền Bắc, miền Nam: từ Huế trở ra tính là miền Bắc (cách chia của trò chơi) */
  SY.half = S => { const p = SY.D.prov[S.me.bp]; return p.reg === 'N' || ['Thanh Hóa', 'Nghệ An', 'Hà Tĩnh', 'Quảng Trị', 'Huế'].includes(p.vi) ? 'N' : 'S'; };
  SY.mine = (S, m) => (!m.sx || m.sx === S.me.sex) && (!m.rg || m.rg === SY.half(S));
})(globalThis.SY = globalThis.SY || {});
