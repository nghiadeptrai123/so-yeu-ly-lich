/* Sơ Yếu Lý Lịch: gifted high schools and their specialised classes, the national olympiad, and direct entry by subject. */
(function (SY) {
  'use strict';
  const { clamp, X, pick, wpick, ri } = SY, { E, Q, c } = SY.kit;
  const w = x => [x, x];
  /* n: tên gọi, b: khối (tự nhiên, xã hội, ngoại ngữ), t: năng khiếu, h: độ khó so với mức chung (ước tính, theo tỷ lệ chọi năm 2026 ở Hà Nội) */
  const SPEC = {
    toan: { n: ['Toán', 'Maths'], b: 'n', t: 'toan', h: 2 }, tin: { n: ['Tin', 'Informatics'], b: 'n', t: 'toan', h: 1 }, ly: { n: ['Lý', 'Physics'], b: 'n', t: 'tn', h: 1 }, hoa: { n: ['Hóa', 'Chemistry'], b: 'n', t: 'tn', h: 1 }, sinh: { n: ['Sinh', 'Biology'], b: 'n', t: 'tn', h: 0.5 },
    van: { n: ['Văn', 'Literature'], b: 'x', t: 'van', h: 0 }, su: { n: ['Sử', 'History'], b: 'x', t: 'xh', h: -1 }, dia: { n: ['Địa', 'Geography'], b: 'x', t: 'xh', h: -1.5 },
    anh: { n: ['Anh', 'English'], b: 'l', t: 'anh', h: 3 }, trung: { n: ['Trung', 'Chinese'], b: 'l', t: 'anh', h: 2 }, nhat: { n: ['Nhật', 'Japanese'], b: 'l', t: 'anh', h: 1 }, han: { n: ['Hàn', 'Korean'], b: 'l', t: 'anh', h: 1 }, nga: { n: ['Nga', 'Russian'], b: 'l', t: 'anh', h: 0 }, duc: { n: ['Đức', 'German'], b: 'l', t: 'anh', h: 0 }, phap: { n: ['Pháp', 'French'], b: 'l', t: 'anh', h: -1 }
  };
  SY.SPEC = SPEC;
  SY.NINE = ['toan', 'tin', 'ly', 'hoa', 'sinh', 'van', 'su', 'dia', 'anh'];
  const LANG = { trung: ['Tiếng Trung', 'Chinese'], nhat: ['Tiếng Nhật', 'Japanese'], nga: ['Tiếng Nga', 'Russian'], phap: ['Tiếng Pháp', 'French'], duc: ['Tiếng Đức', 'German'], han: ['Tiếng Hàn', 'Korean'] };
  SY.sname = s => SY.SUBJ[s] || LANG[s];
  SY.clName = s => X('chuyên {s}', 'the {s} class', { s: SPEC[s].n });

  /* ---------- questions for the specialised paper, lower secondary level ---------- */
  Object.assign(SY.BANK, {
    c_toan: [[['Tổng hai nghiệm của x² - 7x + 10 = 0 là', 'The two solutions of x² - 7x + 10 = 0 add up to'], w('7'), w('10'), w('-7'), w('3')], [['Số nào là số nguyên tố?', 'Which number is prime?'], w('97'), w('91'), w('87'), w('51')], [['Có bao nhiêu cách xếp 4 bạn thành một hàng dọc?', 'In how many ways can 4 friends stand in a line?'], w('24'), w('16'), w('12'), w('8')]],
    c_tin: [[['Số nhị phân 101 bằng số thập phân nào?', 'What is binary 101 in decimal?'], w('5'), w('3'), w('6'), w('101')], [['Đoán một số từ 1 đến 100, mỗi lần được báo lớn hơn hay nhỏ hơn. Đoán khéo nhất thì chắc chắn trúng sau nhiều nhất', 'Guess a number from 1 to 100 and hear "higher" or "lower" each time. Played perfectly, you are sure to hit it within'], ['7 lần', '7 guesses'], ['10 lần', '10 guesses'], ['50 lần', '50 guesses'], ['100 lần', '100 guesses']]],
    c_ly: [[['36 km/h bằng', '36 km/h is'], w('10 m/s'), w('3,6 m/s'), w('36 m/s'), w('100 m/s')], [['Hai bóng đèn mắc nối tiếp, một bóng đứt dây tóc. Bóng còn lại', 'Two bulbs are wired in series and one burns out. The other'], ['tắt', 'goes out'], ['sáng hơn', 'gets brighter'], ['sáng như cũ', 'stays the same'], ['nhấp nháy', 'flickers']]],
    c_hoa: [[['Kim loại nào ở thể lỏng ở nhiệt độ phòng?', 'Which metal is liquid at room temperature?'], ['Thủy ngân', 'Mercury'], ['Sắt', 'Iron'], ['Nhôm', 'Aluminium'], ['Đồng', 'Copper']], [['Quỳ tím chuyển màu gì trong dung dịch acid?', 'What colour does litmus turn in acid?'], ['Đỏ', 'Red'], ['Xanh', 'Blue'], ['Vàng', 'Yellow'], ['Không đổi', 'No change']]],
    c_sinh: [[['Khi quang hợp, cây xanh lấy vào khí', 'In photosynthesis green plants take in'], w('CO₂'), w('O₂'), w('N₂'), w('H₂')], [['Tế bào máu nào vận chuyển oxygen?', 'Which blood cells carry oxygen?'], ['Hồng cầu', 'Red cells'], ['Bạch cầu', 'White cells'], ['Tiểu cầu', 'Platelets'], ['Tế bào lympho', 'Lymphocytes']]],
    c_van: [[['"Truyện Kiều" được viết theo thể thơ', '"The Tale of Kiều" is written in'], ['lục bát', 'lục bát, lines of six and eight'], ['thất ngôn bát cú', 'eight lines of seven syllables'], ['ngũ ngôn', 'lines of five syllables'], ['tự do', 'free verse']], [['Trong "Mặt trời xuống biển như hòn lửa", từ nào báo hiệu phép so sánh?', 'In "The sun sinks into the sea like a ball of fire", which word signals the simile?'], ['như', 'like'], ['xuống', 'sinks'], ['hòn', 'ball'], ['biển', 'sea']]],
    c_su: [[['Chiến thắng Bạch Đằng chấm dứt thời kỳ Bắc thuộc diễn ra năm nào?', 'In which year did the Bạch Đằng victory end a thousand years of northern rule?'], w('938'), w('1288'), w('1010'), w('1428')], [['Thăng Long trở thành kinh đô năm nào?', 'In which year did Thăng Long become the capital?'], w('1010'), w('938'), w('1428'), w('1802')]],
    c_dia: [[['Nước nào không có biên giới đất liền với Việt Nam?', 'Which country has no land border with Vietnam?'], ['Thái Lan', 'Thailand'], ['Lào', 'Laos'], ['Campuchia', 'Cambodia'], ['Trung Quốc', 'China']], [['Đường bờ biển Việt Nam dài khoảng', "Vietnam's coastline is about"], w('3.260 km'), w('1.650 km'), w('5.000 km'), w('900 km')]],
    c_anh: [[['Điền từ: This is the ___ film I have ever seen.', 'Fill in: This is the ___ film I have ever seen.'], w('best'), w('good'), w('better'), w('well')], [['Điền từ: She asked me where I ___.', 'Fill in: She asked me where I ___.'], w('lived'), w('living'), w('am live'), w('to live')]]
  });
  const key = s => SPEC[s].b === 'l' ? 'anh' : s;

  /* ---------- choosing a school and a class ---------- */
  const classes = x => x.c || SY.NINE;
  /* khả năng đỗ một lớp chuyên: học lực, năng khiếu và độ khó của lớp (ước tính) */
  SY.oddsCl = (S, s, b) => SY.odds10(S, 'gifted', (b || 0) + S.tal[SPEC[s].t] * 6 - SPEC[s].h);
  const pc = p => Math.round(p * 100) + '%';
  const names = l => [0, 1].map(k => l.map(s => SPEC[s].n[k]).join(', '));
  SY.goGifted = (S, p) => { const gs = p.G && p.G.length ? p.G : [p.g]; S.q.unshift({ id: 'm_chuyen', p: { p, gs, i: gs.length > 1 ? -1 : 0 } }); return null; };
  E('m_chuyen', 'edu', null, (S, g, p) => p.i < 0 ? ['Chọn trường chuyên', 'Choose a gifted school'] : ['Chọn lớp chuyên', 'Choose a specialised class'],
    (S, g, p) => p.i < 0 ? ['Mỗi trường mở những lớp chuyên khác nhau.', 'Each school opens different specialised classes.'] : X('{s}. Bài thi môn chuyên tính hệ số 2. Trượt lớp này, bạn còn được xét một lớp khác cùng khối.', '{s}. The specialised paper counts double. If you miss this class, another class in the same group still considers you.', { s: [p.gs[p.i].n, p.gs[p.i].en] }), null, {
      milestone: true, when: (S, g, p) => !!p.gs && p.gs.length > 0 && !!p.gs[0],
      c: (S, g, p) => (p.i < 0 ? p.gs.map((x, i) => ({ l: [x.n, x.en], s: () => X('Chuyên {l}{e}', '{l}{e}', { l: names(classes(x)), e: x.c ? '' : [' (danh sách ước tính)', ' (estimated list)'] }), f: S => { S.q.unshift({ id: 'm_chuyen', p: Object.assign({}, p, { i }) }); return null; } }))
        : classes(p.gs[p.i]).map(s => ({ l: X('Chuyên {s}', '{s}', { s: SPEC[s].n }), s: S => X('Khả năng đỗ khoảng {p} (ước tính)', 'About {p} to get in (estimate)', { p: pc(SY.oddsCl(S, s)) }), f: S => SY.ask10(S, 'gifted', Object.assign({}, p.p, { g: p.gs[p.i], s }), 'c_' + key(s)) })))
        .concat([{ l: ['Thôi, chỉ thi trường công', 'Only sit for a public school'], f: S => SY.ask10(S, 'pub', p.p) }]) });
  /* lớp nào nhận: lớp đã chọn, hoặc một lớp dễ hơn cùng khối. Trả về null nếu trượt cả hai */
  SY.drawCl = function (S, p, b) {
    const u = SY.rnd(S), s = p.s; if (u < SY.oddsCl(S, s, b)) return s;
    const o = classes(p.g).filter(k => k !== s && SPEC[k].b === SPEC[s].b).sort((x, y) => SPEC[x].h - SPEC[y].h)[0];
    return o && u < SY.oddsCl(S, o, (b || 0) - 1.5) ? o : null;
  };

  /* ---------- life in a specialised class ---------- */
  const inCl = b => S => S.edu.grade >= 10 && !!S.edu.cl && SPEC[S.edu.cl].b === b;
  Q('g_tunhien', 'edu', [15, 17], ['Thầy chuyên cho một bài và cả tuần để giải. Thứ sáu, cả lớp có năm lời giải và không lời giải nào giống nhau.', 'The teacher sets one problem and gives you a week. By Friday the class has five solutions and no two agree.'], { iq: 1, joy: 1 }, { when: inCl('n') });
  Q('g_xahoi', 'edu', [15, 17], ['Lớp chuyên của bạn có 35 người và 36 ý kiến. Tiết học kéo sang giờ ra chơi mà không ai để ý.', 'Your class has 35 students and 36 opinions. The lesson runs into break and nobody notices.'], { iq: 1, joy: 1 }, { when: inCl('x') });
  Q('g_ngoaingu', 'edu', [15, 17], ['Cả lớp chuyên hứa chỉ nói ngoại ngữ trong một tuần. Đó là tuần yên tĩnh nhất năm.', 'The class vows to speak only the foreign language for a week. It is the quietest week of the year.'], { iq: 1, joy: 2 }, { when: inCl('l') });
  E('g_hoclech', 'edu', [16, 17], ['Học lệch', 'All eggs in one subject'], (S) => X('Thầy dạy {s} muốn bạn dồn hết thời gian cho đội tuyển. Các môn khác thì đang réo tên bạn.', 'Your {s} teacher wants all your time for the olympiad team. The other subjects are calling your name.', { s: SY.low(SY.sname(S.edu.cl)) }), [
    c(['Dồn hết cho môn chuyên', 'Put everything into your subject'], { iq: 1, joy: -2 }, ['Bạn giỏi hẳn môn chuyên. Vở các môn khác vẫn còn thơm mùi giấy mới.', 'You become very good at it. Your other notebooks still smell of new paper.'], { s: ['Dễ có giải quốc gia hơn, điểm thi tốt nghiệp giảm', 'Better olympiad odds, lower exam marks'], f: S => { S.fl.hsgx = 1; S.fl.prep = (S.fl.prep || 0) - 0.12; } }),
    c(['Học đều các môn', 'Keep a balance'], { joy: 1 }, ['Bạn chia thời gian bằng một thời khóa biểu bốn màu.', 'You split your time with a four-colour timetable.'], { s: ['Điểm thi tốt nghiệp tăng', 'Higher exam marks'], f: S => { S.fl.prep = Math.min(0.75, (S.fl.prep || 0) + 0.08); } })], { when: S => S.edu.grade >= 10 && !!S.edu.cl });

  /* ---------- the national olympiad ---------- */
  const OLY = ['toan', 'tin', 'ly', 'hoa', 'sinh', 'van', 'su', 'dia', 'anh', 'nga', 'phap', 'trung', 'nhat'];
  /* xác suất có giải nhất, nhì, ba là ước tính */
  SY.hsgP = (S, s) => clamp((S.st.iq + S.tal[SPEC[s].t] * 8 - 78) / 62 + (S.edu.cl === s ? 0.14 : S.edu.ty === 'gifted' ? 0.04 : 0) + (S.fl.hsgx ? 0.06 : 0) + (S.eff - 1) * 0.05, 0.02, 0.6);
  const one = (S, s) => { const o = [], a = [1, 2, 3, 4]; while (a.length) o.push(a.splice(ri(S, 0, a.length - 1), 1)[0]); return { n: ri(S, 0, SY.BANK[key(s)].length - 1), o }; };
  E('m_doituyen', 'edu', null, (S, g, p) => p.s ? X('Thi học sinh giỏi quốc gia: {s}', 'National olympiad: {s}', { s: SY.sname(p.s) }) : ['Chọn môn vào đội tuyển', 'Choose your olympiad subject'],
    (S, g, p) => p.s ? X('Câu quyết định. {q}', 'The deciding question. {q}', { q: SY.BANK[key(p.s)][p.q.n][0] }) : ['Giải nhất, nhì, ba được tuyển thẳng trong vòng 3 năm. Toán, Tin, Lý, Hóa, Sinh vào được mọi trường. Văn, Sử, Địa, Anh vào khối kinh tế và ngành đúng môn, không vào khối kỹ thuật và y dược.', 'First, second and third prizes give direct entry for 3 years. Maths, informatics, physics, chemistry and biology open every university. Literature, history, geography and English open economics, business and their own fields, but not technology or medicine.'], null, {
      milestone: true, p: S => OLY.includes(S.edu.cl) ? { s: S.edu.cl, q: one(S, S.edu.cl) } : { s: '' },
      law: ['Quy chế tuyển sinh kèm Thông tư 06/2026/TT-BGDĐT, Điều 8. Giải khuyến khích không được tuyển thẳng.', 'Admission rules under Circular 06/2026, Article 8. A consolation prize gives no direct entry.'],
      c: (S, g, p) => !p.s ? SY.NINE.map(s => ({ l: SY.sname(s), s: S => X('Khả năng có giải khoảng {p} (ước tính). {o}', 'About {p} to win a prize (estimate). {o}', { o: SY.hsgNat(s) ? ['Mở mọi trường', 'Opens every university'] : ['Mở khối kinh tế và ngành đúng môn', 'Opens economics and its own field'], p: pc(SY.hsgP(S, s)) }), f: S => { S.q.unshift({ id: 'm_doituyen', p: { s, q: one(S, s) } }); return null; } }))
        : p.q.o.map(k => { const q = SY.BANK[key(p.s)][p.q.n]; return { l: q[k], f: (S, g) => X('{a} {b}', '{a} {b}', { a: k === 1 ? ['Đúng.', 'Correct.'] : X('Sai, đáp án là "{a}".', 'Wrong, the answer is "{a}".', { a: q[1] }), b: SY.hsgEnd(S, g, p.s, k === 1 ? 0.08 : -0.05) }) }; }) });
  SY.hsgEnd = function (S, g, s, b) {
    const P = clamp(SY.hsgP(S, s) + b, 0.01, 0.7), u = SY.rnd(S), n = SY.low(SY.sname(s));
    if (u < P) {
      const k = wpick(S, [[1, 5], [2, 25], [3, 70]], x => x[1])[0]; S.fl.hsg = { s, g: k, a: S.age }; g.fx({ joy: 14, rep: 8, cash: SY.OLYS.qg[k - 1] * 1e6 }).ach('hsg'); SY.awCall(S, s, k);
      return X('Bạn đoạt giải {k} học sinh giỏi quốc gia môn {s}, Nhà nước thưởng {v}. Trong 3 năm tới, bạn được tuyển thẳng vào {n} ngành phù hợp, chỉ cần đỗ tốt nghiệp và đăng ký nguyện vọng.', 'You win {k} prize in the national olympiad in {s} and {v} from the state. For the next 3 years you have direct entry to {n} matching majors. You only need to graduate and list them.', { k: SY.PRIZE[k], s: n, v: SY.M(SY.OLYS.qg[k - 1] * 1e6), n: String(SY.directCount(S)) });
    }
    if (u < P + 0.12) { S.fl.hsgp = 1; g.fx({ rep: 4, joy: 4 }); return X('Bạn đoạt giải khuyến khích quốc gia môn {s}. Giải này không được tuyển thẳng, nhưng cả trường vẫn treo băng rôn.', 'You win a national consolation prize in {s}. It gives no direct entry, but the school still hangs a banner.', { s: n }); }
    if (u < P + 0.12 + (1 - P) * 0.35) { S.fl.hsgp = 1; g.fx({ rep: 3 }); return X('Bạn không có giải quốc gia, nhưng có giải cấp tỉnh môn {s}.', 'No national prize, but you win a provincial one in {s}.', { s: n }); }
    return X('Bạn ôn đội tuyển môn {s} cả năm nhưng không có giải.', 'You train in {s} all year and come home without a prize.', { s: n });
  };
  SY.PRIZE = { 1: ['nhất', 'first'], 2: ['nhì', 'second'], 3: ['ba', 'third'] };

  /* ---------- direct entry ---------- */
  /* Quy chế chỉ yêu cầu ngành phù hợp với môn đoạt giải, danh mục do từng trường đặt. Cách ghép của trò chơi (ước tính):
     Toán, Tin, Lý, Hóa, Sinh vào được mọi trường; Văn, Sử, Địa và ngoại ngữ vào khối kinh tế, kinh doanh và ngành đúng môn, không vào khối kỹ thuật, công nghệ và y dược.
     Ngành sư phạm một môn thì phải đúng môn đó. Trường công an, quân đội và trường tự xét hồ sơ có cách tuyển riêng */
  const NAT = ['toan', 'tin', 'ly', 'hoa', 'sinh'], ECON = ['business', 'finance', 'tourism'], TECH = ['it', 'electronics', 'engineering', 'construction', 'architecture', 'medicine', 'pharmacy', 'nursing', 'agri'];
  const TEACH = { toan: /toán/, tin: /tin học/, ly: /vật l[íý]/, hoa: /hóa|hoá/, sinh: /sinh học/, van: /ngữ văn/, su: /lịch sử/, dia: /địa l/, anh: /tiếng anh/, trung: /tiếng trung/, nhat: /tiếng nhật/, phap: /tiếng pháp/, nga: /tiếng nga/ };
  const OWN = {
    van: /luật|văn học|việt nam học|báo chí|quan hệ công chúng|truyền thông|công tác xã hội|giáo dục tiểu học/, su: /luật|lịch sử|việt nam học|đông phương học|quốc tế học|quan hệ quốc tế|chính trị học/, dia: /luật|việt nam học|đô thị học|khí tượng|khoa học môi trường|quốc tế học/,
    anh: /ngôn ngữ anh|tiếng anh thương mại|quan hệ quốc tế|quốc tế học|truyền thông quốc tế/, trung: /ngôn ngữ trung|trung quốc học|đông phương học/, nhat: /ngôn ngữ nhật|nhật bản học|đông phương học/, phap: /ngôn ngữ pháp|quan hệ quốc tế|quốc tế học/, nga: /ngôn ngữ nga|quan hệ quốc tế|quốc tế học/
  };
  SY.hsgNat = s => NAT.includes(s);
  SY.hsgFit = function (s, u, m) {
    if (SY.hol(u) || m.f === 'police' || m.f === 'military') return false;
    const v = m.vi.toLowerCase(); if (/sư phạm/.test(v)) return TEACH[s].test(v);
    if (NAT.includes(s)) return !/mầm non|quốc phòng|giáo dục chính trị/.test(v);
    return !TECH.includes(m.f) && (ECON.includes(m.f) || (m.f === 'logistics' && /logistics|kinh tế/.test(v)) || OWN[s].test(v));
  };
  SY.hsgOk = S => !!S.fl.hsg && (S.fl.hsg.a === undefined || S.age - S.fl.hsg.a <= 3);
  SY.directCount = S => SY.hsgOk(S) ? SY.D.uni.reduce((n, u) => n + u.maj.filter(m => SY.hsgFit(S.fl.hsg.s, u, m)).length, 0) : 0;
})(globalThis.SY = globalThis.SY || {});
