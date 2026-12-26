/* Sơ Yếu Lý Lịch: the international olympiad, the student olympiad, the ICPC, and the letters that follow. */
(function (SY) {
  'use strict';
  const { clamp, X, M, pick, wpick, ri } = SY, { E, Q, c } = SY.kit;
  const w = x => [x, x], pc = p => Math.round(p * 100) + '%';
  /* mỗi câu: câu hỏi, đáp án đúng, ba đáp án sai */
  const B = SY.AWB = {
    q_toan: [[['2¹⁰⁰ chia 7 dư bao nhiêu?', 'What is the remainder when 2¹⁰⁰ is divided by 7?'], w('2'), w('1'), w('4'), w('6')], [['Số 2⁴ · 3⁶ có bao nhiêu ước là số chính phương?', 'How many divisors of 2⁴ · 3⁶ are perfect squares?'], w('12'), w('10'), w('24'), w('35')]],
    q_ly: [[['Ném một vật thẳng đứng lên, bỏ qua sức cản. Ở điểm cao nhất, gia tốc của vật', 'You throw an object straight up, with no air drag. At the highest point its acceleration is'], ['bằng g, hướng xuống', 'g, pointing down'], ['bằng 0', 'zero'], ['bằng g, hướng lên', 'g, pointing up'], ['bằng một nửa g', 'half of g']], [['Dây con lắc đơn dài gấp 4 thì chu kỳ', 'Make a simple pendulum 4 times longer and its period becomes'], ['gấp 2', 'twice as long'], ['gấp 4', '4 times as long'], ['giảm một nửa', 'half as long'], ['không đổi', 'no different']]],
    q_hoa: [[['Dung dịch HCl 0,01 M có pH bằng', 'The pH of 0.01 M HCl is'], w('2'), w('1'), w('12'), w('7')], [['C₅H₁₂ có bao nhiêu đồng phân cấu tạo?', 'How many structural isomers does C₅H₁₂ have?'], w('3'), w('2'), w('4'), w('5')]],
    q_sinh: [[['Lai Aa với Aa, tỷ lệ con có kiểu gen dị hợp là', 'Cross Aa with Aa. The share of heterozygous offspring is'], w('1/2'), w('1/4'), w('3/4'), w('1/8')], [['Một phân tử DNA mạch kép có 30% nucleotide loại A. Loại G chiếm', 'A double-stranded DNA molecule is 30% A. The share of G is'], w('20%'), w('30%'), w('40%'), w('70%')]],
    q_tin: [[['Tìm kiếm nhị phân trên mảng n phần tử đã sắp xếp mất thời gian cỡ', 'Binary search in a sorted array of n items takes about'], w('O(log n)'), w('O(n)'), w('O(n log n)'), w('O(n²)')], [['Một cây có n đỉnh thì có bao nhiêu cạnh?', 'How many edges does a tree with n vertices have?'], w('n - 1'), w('n'), w('n + 1'), w('2n')]],
    s_toan: [[['Định thức của ma trận có hai hàng (1, 2) và (3, 4) là', 'The determinant of the matrix with rows (1, 2) and (3, 4) is'], w('-2'), w('2'), w('10'), w('-10')], [['Khi n tiến tới vô cực, (1 + 1/n)ⁿ tiến tới', 'As n goes to infinity, (1 + 1/n)ⁿ tends to'], w('e'), w('1'), w('0'), ['vô cực', 'infinity']], [['Ma trận đơn vị cấp 3 có hạng bằng', 'The rank of the 3 by 3 identity matrix is'], w('3'), w('1'), w('0'), w('9')]],
    s_ly: [[['Máy nhiệt Carnot chạy giữa 600 K và 300 K có hiệu suất', 'A Carnot engine between 600 K and 300 K has an efficiency of'], w('50%'), w('100%'), w('25%'), w('30%')], [['Electron và proton có cùng động năng nhỏ. Bước sóng de Broglie của hạt nào dài hơn?', 'An electron and a proton have the same small kinetic energy. Which has the longer de Broglie wavelength?'], ['Electron', 'The electron'], ['Proton', 'The proton'], ['Bằng nhau', 'They are equal'], ['Cả hai đều không có', 'Neither has one']]],
    s_hoa: [[['Phản ứng có biến thiên enthalpy âm là phản ứng', 'A reaction with a negative enthalpy change'], ['tỏa nhiệt', 'gives off heat'], ['thu nhiệt', 'takes in heat'], ['không thể xảy ra', 'cannot happen'], ['luôn rất nhanh', 'is always very fast']], [['Ở 25 °C, tích số ion của nước bằng khoảng', 'At 25 °C the ion product of water is about'], w('10⁻¹⁴'), w('10⁻⁷'), w('10⁻¹'), w('14')]],
    s_sinh: [[['Enzyme nào tổng hợp mạch mới khi DNA nhân đôi?', 'Which enzyme builds the new strand when DNA replicates?'], w('DNA polymerase'), w('Amylase'), w('Lipase'), w('Pepsin')], [['Ti thể là nơi chủ yếu diễn ra', 'Mitochondria are the main site of'], ['hô hấp tế bào', 'cellular respiration'], ['quang hợp', 'photosynthesis'], ['tiêu hóa tinh bột', 'starch digestion'], ['dự trữ nước', 'water storage']]],
    s_tin: [[['Ngăn xếp (stack) lấy phần tử ra theo thứ tự', 'A stack hands items back in this order'], ['vào sau, ra trước', 'last in, first out'], ['vào trước, ra trước', 'first in, first out'], ['nhỏ trước, lớn sau', 'smallest first'], ['ngẫu nhiên', 'at random']], [['Thuật toán Dijkstra có thể cho kết quả sai khi đồ thị có', "Dijkstra's algorithm can go wrong when the graph has"], ['cạnh trọng số âm', 'edges of negative weight'], ['chu trình', 'a cycle'], ['hơn 100 đỉnh', 'more than 100 vertices'], ['hai cạnh bằng nhau', 'two equal edges']]],
    s_cohoc: [[['Dầm đơn giản nhịp L, lực P đặt chính giữa. Momen uốn lớn nhất là', 'A simply supported beam of span L carries a load P at midspan. The largest bending moment is'], w('PL/4'), w('PL/2'), w('PL/8'), w('PL')], [['Một vật rắn chuyển động tự do trong mặt phẳng có mấy bậc tự do?', 'How many degrees of freedom does a rigid body have when moving freely in a plane?'], w('3'), w('2'), w('6'), w('1')]],
    icpc: [[['Đội bạn nộp sai một lần rồi mới giải đúng bài. Lần nộp sai đó cộng thêm bao nhiêu phút phạt?', 'Your team submits one wrong answer before solving a problem. How many penalty minutes does the wrong try add?'], w('20'), w('5'), w('10'), w('60')], [['Ba người trong một đội được dùng chung mấy máy tính?', 'How many computers do the three members of a team share?'], w('1'), w('2'), w('3'), w('4')],
      [['Dữ liệu có 10⁵ phần tử, giới hạn một giây. Cách nào chắc chắn quá chậm?', 'The input has 10⁵ items and the limit is one second. Which approach is surely too slow?'], w('O(n²)'), w('O(n)'), w('O(n log n)'), w('O(log n)')], [['Một tập có 20 phần tử thì có bao nhiêu tập con?', 'How many subsets does a set of 20 items have?'], ['1.048.576', '1,048,576'], w('400'), w('190'), w('20')]]
  };
  const one = (S, k, not) => { const a = [1, 2, 3, 4], o = []; while (a.length) o.push(a.splice(ri(S, 0, a.length - 1), 1)[0]); const l = B[k].map((x, i) => i).filter(i => i !== not); return { k, n: pick(S, l), o }; };
  const ask = q => X('Câu quyết định. {q}', 'The deciding question. {q}', { q: B[q.k][q.n][0] });
  const opts = (q, f) => q.o.map(i => ({ l: B[q.k][q.n][i], f: (S, g, p) => X('{a} {b}', '{a} {b}', { a: i === 1 ? ['Đúng.', 'Correct.'] : X('Sai, đáp án là "{a}".', 'Wrong, the answer is "{a}".', { a: B[q.k][q.n][1] }), b: f(S, g, p, i === 1) }) }));
  const next = (S, id, p) => { S.q.unshift({ id, p }); };
  const N = SY.OLN;

  /* ---------- the national team and the international olympiad ---------- */
  /* ai được gọi: gần như mọi giải nhất, một phần giải nhì, ít giải ba (ước tính) */
  SY.awCall = function (S, s, k) { if (!SY.hsgNat(s) || S.fl.oly || !SY.chance(S, [0, 1, 0.6, 0.15][k])) return false; next(S, 'aw_vongchon', { s, k, q: one(S, 'q_' + s) }); return true; };
  E('aw_vongchon', 'edu', null, (S, g, p) => X('Vòng chọn đội tuyển Olympic: {s}', 'Olympic team selection: {s}', { s: N[p.s] }), (S, g, p) => X('Giải quốc gia đưa bạn vào danh sách dự vòng chọn đội tuyển Olympic. Năm 2026 có 190 người dự và 37 người được chọn. {q}', 'Your national prize puts you on the list for the Olympic team selection. In 2026 there were 190 candidates and 37 were picked. {q}', { q: ask(p.q) }), null, {
    milestone: true, when: (S, g, p) => !!p.s && !!p.q,
    law: ['Thành viên đội tuyển Olympic được miễn thi tốt nghiệp và tuyển thẳng đại học.', 'Olympic team members are exempt from the graduation exam and enter university directly.'],
    c: (S, g, p) => opts(p.q, (S, g, p, ok) => {
      if (!g.chance(clamp(SY.olyP(S, p.s, p.k) + (ok ? 0.08 : -0.06), 0.02, 0.7))) { g.fx({ joy: -3, iq: 1 }); return ['Bạn dừng ở vòng chọn đội tuyển. Giải quốc gia vẫn còn nguyên giá trị.', 'You go no further than the selection round. Your national prize keeps its full value.']; }
      S.fl.oly = { s: p.s, k: ['ly', 'tin'].includes(p.s) ? 'kv' : 'qt', m: 0, a: S.age }; g.fx({ joy: 10, rep: 6, iq: 1.5 });
      next(S, 'aw_thiqt', { s: p.s, k: S.fl.oly.k });
      return S.fl.oly.k === 'kv' ? X('Bạn vào đội tuyển dự Olympic {s} châu Á. Ai thi tốt sẽ được chọn tiếp đi quốc tế.', 'You make the team for the Asian olympiad in {s}. The best go on to the international one.', { s: SY.low(N[p.s]) }) : X('Bạn vào đội tuyển dự Olympic {s} quốc tế.', 'You make the team for the international olympiad in {s}.', { s: SY.low(N[p.s]) });
    }) });
  /* huy chương quốc tế theo tổng số 2016 đến 2025: 112 vàng, 140 bạc, 89 đồng, 21 bằng khen; khoảng 3% về không là ước tính. Olympic châu Á: ước tính */
  SY.OLYW = { qt: [[1, 112], [2, 140], [3, 89], [4, 21], [0, 11]], kv: [[1, 20], [2, 28], [3, 30], [4, 17], [0, 5]] };
  const contest = (S, g, p, b) => {
    const o = S.fl.oly, m = wpick(S, SY.OLYW[p.k], x => x[1] * (x[0] === 1 ? 1 + b : x[0] === 0 || x[0] === 4 ? 1 - b : 1))[0], pay = SY.olyPay(S, p.k, m), s = SY.low(N[p.s]);
    if (!(p.k === 'qt' && o.k === 'kv' && !m)) { o.k = p.k; o.m = m; }
    if (!m) { g.fx({ joy: -6, rep: 1 }); return X('Bạn về nước không có huy chương môn {s}. Ở sân bay, mẹ bạn vẫn cầm bó hoa to nhất.', 'You fly home without a medal in {s}. Your mother is still holding the biggest bouquet at the airport.', { s }); }
    g.fx({ joy: [0, 18, 15, 12, 7][m], rep: p.k === 'qt' ? [0, 20, 17, 14, 8][m] : [0, 12, 10, 8, 5][m] }); S.cash += pay.s + pay.p; if (S.d) S.d.cash = (S.d.cash || 0) + pay.s + pay.p; if (p.k === 'qt' && m < 4) g.ach('olyqt');
    /* từ châu Á đi tiếp quốc tế: 5 trong 8 người môn Vật lý, khoảng 4 trong 15 người môn Tin */
    const go = p.k === 'kv' && g.chance(clamp((p.s === 'ly' ? 5 / 8 : 4 / 15) * [0, 1.6, 1.2, 0.7, 0.3][m], 0, 1)); if (go) next(S, 'aw_thiqt', { s: p.s, k: 'qt' });
    return X('{m} Olympic {s} {k}! Nhà nước thưởng {a}{b}.{c}', '{m} at the {k} olympiad in {s}! The state awards you {a}{b}.{c}', { m: SY.MEDAL[m], s, k: p.k === 'qt' ? ['quốc tế', 'international'] : ['châu Á', 'Asian'], a: M(pay.s), b: pay.p ? X(', tỉnh thưởng {v}', ', and your province {v}', { v: M(pay.p) }) : '', c: go ? [' Bạn được chọn đi tiếp kỳ thi quốc tế.', ' You are picked for the international olympiad too.'] : '' });
  };
  E('aw_thiqt', 'edu', null, (S, g, p) => X(p.k === 'qt' ? 'Olympic quốc tế: {s}' : 'Olympic châu Á: {s}', p.k === 'qt' ? 'International olympiad: {s}' : 'Asian olympiad: {s}', { s: N[p.s] }), ['Phòng thi lạnh, đề dài, bên cạnh là một bạn giải nháp bằng ba thứ tiếng. Bạn làm bài thế nào?', 'The hall is cold, the paper is long, and the student next to you drafts in three languages. How do you play it?'], [
    c(['Chắc từng ý, không bỏ điểm nhỏ', 'Take every small mark first'], { joy: -1 }, null, { f: (S, g, p) => contest(S, g, p, 0) }),
    c(['Dồn sức cho bài khó nhất', 'Throw everything at the hardest problem'], { iq: 1, joy: -2 }, null, { f: (S, g, p) => contest(S, g, p, g.chance(0.5) ? 0.35 : -0.35) }),
    c(['Đêm trước đi ngủ sớm', 'Go to bed early the night before'], { hp: 1 }, null, { f: (S, g, p) => contest(S, g, p, 0.08) })], { milestone: true, when: (S, g, p) => !!S.fl.oly && !!p.k });

  /* ---------- the student olympiad ---------- */
  const SV = SY.SVS = ['toan', 'ly', 'hoa', 'cohoc', 'tin', 'sinh'];
  E('aw_olpsv', 'edu', null, (S, g, p) => p.s ? X('Olympic sinh viên: {s}', 'Student olympiad: {s}', { s: N[p.s] }) : ['Chọn môn Olympic sinh viên', 'Choose your student olympiad subject'],
    (S, g, p) => p.s ? ask(p.q) : ['Giải ba trở lên được xét tuyển thẳng thạc sĩ ở một số trường và được tính vào diện thu hút sinh viên xuất sắc. Nhà tuyển dụng đúng ngành cũng để ý.', "Third prize or better opens direct entry to some master's programmes and counts for the state's top-graduate scheme. Employers in the field notice too."], null, {
      milestone: true, when: S => !!S.edu.uni, p: () => ({ s: '' }),
      c: (S, g, p) => p.s ? opts(p.q, (S, g, p, ok) => SY.svEnd(S, g, p.s, ok ? 0.08 : -0.08))
        : SV.map(s => ({ l: N[s], s: S => X('Khả năng có giải khoảng {p} (ước tính)', 'About {p} to win a prize (estimate)', { p: pc(SY.svP(S, s)) }), f: S => { next(S, 'aw_olpsv', { s, q: one(S, 's_' + s) }); return null; } })) });
  /* năm 2026 môn Toán có 306 giải cho hơn 660 người dự. Tỷ lệ giữa các hạng giải là ước tính */
  SY.svEnd = function (S, g, s, b) {
    const n = SY.low(N[s]); if (!g.chance(clamp(SY.svP(S, s) + b, 0.03, 0.92))) { g.fx({ joy: -2, iq: 0.6 }); return X('Bạn không có giải Olympic sinh viên môn {s}, nhưng quen thêm bạn ở mười trường khác.', 'No student olympiad prize in {s}, but you make friends from ten other universities.', { s: n }); }
    const k = wpick(S, [[1, 10], [2, 20], [3, 30], [4, 40]], x => x[1])[0], o = S.fl.olpsv, v = [0, 5e6, 3e6, 2e6, 1e6][k];
    if (!o || k < o.g) S.fl.olpsv = { s, g: k, a: S.age }; g.fx({ joy: [0, 11, 9, 7, 3][k], rep: [0, 6, 5, 4, 1][k], iq: 0.6, cash: v }); if (k <= 3) g.ach('olpsv');
    return X('{k} Olympic sinh viên môn {s}. Trường thưởng {v} (ước tính).{t}', '{k} in the student olympiad in {s}. Your university gives you {v} (estimate).{t}', { k: SY.OLG[k], s: n, v: M(v), t: k <= 3 ? [' Từ nay hồ sơ xin việc và cao học của bạn có thêm một dòng đáng giá.', ' Your job and graduate school applications gain a line worth reading.'] : '' });
  };

  /* ---------- the ICPC ---------- */
  const reach = (S, r, m) => { const c0 = S.fl.icpc; if (r > (c0.r || 0) || (r === 5 && r === c0.r && m < c0.m)) { c0.r = r; c0.a = S.age; if (m) c0.m = m; } };
  const team = (tm, l, s, joy, line) => ({ l, s, f: (S, g) => { g.fx({ joy }); const o = S.fl.icpc = S.fl.icpc || { r: 0, n: 0, wf: 0 }; o.n++; next(S, 'aw_icpc', { r: 1, tm, q: one(S, 'icpc') }); return line; } });
  const RT = { 0: ['ICPC: lập đội', 'ICPC: form a team'], 1: ['ICPC: vòng trường và quốc gia', 'ICPC: school and national rounds'], 2: ['ICPC: vòng khu vực châu Á', 'ICPC: Asia regional'], 3: ['ICPC: Asia Pacific Championship', 'ICPC: Asia Pacific Championship'], 4: ['ICPC: chung kết thế giới', 'ICPC: World Finals'] };
  SY.ICT = [['Ba người, một máy tính, năm tiếng. Bạn rủ ai?', 'Three people, one computer, five hours. Who do you ask?'], null, ['Hơn một trăm đội ngồi kín nhà thi đấu, mỗi bài giải đúng được buộc một quả bóng bay. Sau một tiếng, đội bạn có một quả.', 'More than a hundred teams fill the hall, and each solved problem earns a balloon. After an hour your team has one.'], null, ['Bạn khoác áo đội tuyển vào phòng chung kết thế giới. Mỗi người chỉ được dự tối đa hai lần trong đời.', 'You walk into the World Finals in your team shirt. Nobody may compete here more than twice.']];
  const lose = (S, g, r) => { g.fx({ joy: r === 1 ? -3 : 2, iq: 0.6 }); return [null, ['Đội bạn dừng ở vòng quốc gia. Bài cuối sai đúng một dấu bằng.', 'Your team stops at the national round. The last problem was wrong by one equals sign.'], ['Đội bạn về giữa bảng, không có huy chương. Bữa tối hôm đó cả ba vẫn cãi nhau về bài G.', 'Your team finishes mid-table with no medal. Over dinner the three of you are still arguing about problem G.'], ['Đội bạn dừng ở vòng châu Á Thái Bình Dương. Danh sách bài cần học dài thêm hai trang.', 'Your team stops at the Asia Pacific round. The list of topics to learn grows by two pages.']][r]; };
  const step = (S, g, p, b) => {
    const k = SY.icK(S, p.tm), r = p.r;
    if (r === 4) {
      const o = S.fl.icpc; o.wf = (o.wf || 0) + 1; reach(S, 4); g.ach('icpc');
      if (g.chance(clamp(SY.icP(k, 4) + b * 0.1, 0.005, 0.12))) { const m = wpick(S, [[4, 85], [3, 10], [2, 4], [1, 1]], x => x[1])[0]; reach(S, 5, m); g.fx({ joy: 18, rep: 18 }); return X('Đội bạn giành huy chương {m} ở chung kết thế giới ICPC. Người dẫn chương trình đọc sai tên trường, không ai bận tâm.', 'Your team wins {m} at the ICPC World Finals. The host mispronounces your university and nobody cares.', { m: m === 1 ? ['vàng và chức vô địch', 'gold and the championship'] : SY.ICM[m] }); }
      const n = Math.round(clamp(95 - k * 45 + SY.rn(S) * 16, 13, 130)); g.fx({ joy: 10, rep: 9 }); return X('Đội bạn xếp hạng {n} ở chung kết thế giới ICPC. Riêng việc có mặt ở đây đã đủ để nhà tuyển dụng đọc kỹ hồ sơ.', 'Your team ranks {n} at the ICPC World Finals. Just having been here makes recruiters read your file twice.', { n: String(n) });
    }
    if (!g.chance(clamp(SY.icP(k, r) + b, 0.02, 0.95))) return lose(S, g, r);
    reach(S, r); g.fx({ joy: [0, 5, 9, 9][r], rep: [0, 2, 5, 6][r], iq: 0.6 });
    if (r === 1) { next(S, 'aw_icpc', { r: 2, tm: p.tm }); return ['Đội bạn qua vòng quốc gia và giành suất dự vòng khu vực châu Á.', 'Your team clears the national round and earns a place at the Asia regional.']; }
    if (r === 2) { if (!g.chance(clamp(0.45 + 0.25 * k, 0.3, 0.85))) return ['Đội bạn có huy chương vòng khu vực châu Á, nhưng thiếu một bài để đi tiếp.', 'Your team wins a medal at the Asia regional but falls one problem short of going further.']; reach(S, 3); next(S, 'aw_icpc', { r: 3, tm: p.tm, q: one(S, 'icpc', p.last) }); return ['Đội bạn có huy chương vòng khu vực và giành vé dự Asia Pacific Championship.', 'Your team medals at the regional and earns a ticket to the Asia Pacific Championship.']; }
    next(S, 'aw_icpc', { r: 4, tm: p.tm }); return ['Đội bạn giành vé dự chung kết thế giới ICPC. Cả ba bắt đầu tranh nhau xem ai phải xin hộ chiếu trước.', 'Your team earns a place at the ICPC World Finals. All three of you argue over who has to get a passport first.'];
  };
  E('aw_icpc', 'edu', null, (S, g, p) => RT[p.r || 0], (S, g, p) => p.q ? ask(p.q) : SY.ICT[p.r || 0], null, {
    milestone: true, when: (S, g, p) => !!S.edu.uni && (p.r || !SY.icOff(S)), p: () => ({ r: 0 }),
    law: (S, g, p) => p.r ? null : ['Quy định ICPC: đội ba người, mỗi người dự chung kết thế giới tối đa hai lần. Khả năng đi tiếp ở mỗi vòng là ước tính.', 'ICPC rules: teams of three, at most two World Finals each. The odds of clearing each round are estimates.'],
    c: (S, g, p) => !p.r ? [
      team(0.12, ['Hai bạn trong đội tuyển của trường', "Two members of the university's squad"], ['Đội mạnh nhất, tập kín tuần', 'The strongest team, with practice all week'], -3, ['Lịch tập dán ở cửa phòng: thứ hai đến chủ nhật, nghỉ ngày lễ lớn.', 'The training schedule is taped to the door: Monday to Sunday, off on major holidays.']),
      team(0.07, ['Một bạn giỏi toán, một bạn gõ rất nhanh', 'One who is great at maths, one who types very fast'], ['Đủ vai, tập vừa phải', 'Every role covered, moderate practice'], 0, ['Một người nghĩ, một người gõ, bạn dò lỗi. Ai cũng tin phần mình khó nhất.', 'One thinks, one types, you hunt for bugs. Each is sure theirs is the hard part.']),
      team(0, ['Hai bạn thân cùng phòng', 'Your two roommates'], ['Vui nhất, tập khi rảnh', 'The most fun, practice when free'], 5, ['Đội được đặt tên theo quán ăn dưới ký túc xá.', 'You name the team after the food stall below the dormitory.'])]
      : p.q ? opts(p.q, (S, g, p, ok) => step(S, g, p, ok ? 0.06 : -0.06))
        : [c(['Gom hết các bài dễ trước', 'Clear all the easy problems first'], null, null, { f: (S, g, p) => step(S, g, p, 0.03) }), c(['Chia nhau, mỗi người một bài khó', 'Split up, one hard problem each'], { iq: 0.5 }, null, { f: (S, g, p) => step(S, g, p, g.chance(0.5) ? 0.12 : -0.12) }), c(['Đọc bảng điểm, làm bài nhiều đội đã giải', 'Watch the scoreboard and do what others have solved'], null, null, { f: (S, g, p) => step(S, g, p, 0.05) })] });

  /* ---------- letters from employers after graduation ---------- */
  E('aw_moi', 'work', null, ['Thư mời làm việc', 'Job offers in your inbox'], (S, g, p) => X('Giải thưởng của bạn đến tai bộ phận tuyển dụng trước cả bạn. {n} nơi gửi thư mời, không cần qua vòng hồ sơ.', 'Your prizes reached the recruiters before you did. Offers from {n} arrive, no screening round needed.', { n: p.l.length > 1 ? [p.l.length + '', p.l.length + ' employers'] : ['Một', 'one employer'] }), null, {
    milestone: true, p: S => ({ l: SY.awInvite(S) }), when: (S, g, p) => !S.job && !!p.l && p.l.length > 0 && SY.canWork(S),
    c: (S, g, p) => p.l.map(b => { const o = SY.D.occ[b.o]; return { l: X('{e}: {o}', '{e}: {o}', { e: SY.empName(b), o: SY.low([o.vi, o.en]) }), s: X('{v} một tháng trước thuế (ước tính), {p}', '{v} a month before tax (estimate), {p}', { v: M(b.gross), p: [SY.D.prov[b.prov].vi, SY.D.prov[b.prov].en] }), f: S => { S.q = S.q.filter(q => q.id !== 'm_ratruong'); SY.takeJob(S, b); const i = S.log[S.log.length - 1].i; return i.pop().t; } }; })
      .concat([{ l: ['Cảm ơn và tự tìm đường khác', 'Thank them and look elsewhere'], f: () => ['Bạn viết ba lá thư từ chối, lá nào cũng dài hơn thư mời.', 'You write polite refusals, each longer than the offer itself.'] }]) });

  /* ---------- small moments ---------- */
  Q('aw_bangron', 'edu', [16, 19], ['Băng rôn chúc mừng bạn treo trước cổng trường, in sai tên đệm. Cả xóm vẫn chụp ảnh chung.', 'A banner congratulating you hangs at the school gate with your middle name misspelt. The whole street poses with it anyway.'], { joy: 3, rep: 1 }, { max: 1, w: 4, when: S => !!S.fl.oly });
  Q('aw_bongbay', 'edu', [19, 24], ['Quả bóng bay từ kỳ thi ICPC xẹp dần trên góc tủ. Không ai trong phòng dám vứt.', 'The ICPC balloon slowly deflates on top of the wardrobe. Nobody in the room dares throw it away.'], { joy: 2 }, { max: 1, w: 3, when: S => !!S.edu.uni && !!S.fl.icpc && S.fl.icpc.r > 0 });
  E('aw_kemchau', 'life', [19, 45], ['Nhờ kèm cháu', 'A small favour'], ['Một người họ hàng nghe tin bạn từng có giải, dắt con sang nhờ kèm "một buổi thôi". Cháu mang theo mười một cuốn sách.', 'A relative who heard about your prize brings a child over for "just one lesson". The child is carrying eleven books.'], [
    c(['Kèm cháu một buổi', 'Give the lesson'], { joy: 2, rep: 2 }, ['Buổi học kéo dài bốn tiếng. Cháu hỏi mai có học tiếp không.', 'The lesson lasts four hours. The child asks if there is another one tomorrow.']),
    c(['Tặng cháu bộ đề cũ', 'Give away your old problem sets'], { joy: 1, rep: 1 }, ['Bạn đưa bộ đề kèm lời giải. Ba tháng sau, cháu tìm ra một lỗi ở trang 40.', 'You hand over the problem sets with solutions. Three months later the child finds a mistake on page 40.']),
    c(['Khéo léo từ chối', 'Decline kindly'], { rep: -1 }, ['Bạn nói dạo này bận. Họ hàng gật đầu, vẻ mặt ghi rõ là không tin.', 'You say you are busy these days. They nod with a face that clearly does not believe you.'])], { max: 1, w: 1, when: S => SY.awP(S) >= 1.5 });
})(globalThis.SY = globalThis.SY || {});
