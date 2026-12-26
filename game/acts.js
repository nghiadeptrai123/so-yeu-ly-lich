/* Sơ Yếu Lý Lịch: things the player can choose to do in a year, plus assets, shopping and investing. */
(function (SY) {
  'use strict';
  const { clamp, X, M, log, chance, pick, wpick, ri, rn, num, law, LAW } = SY;

  /* ---------- activities ---------- */
  SY.FREE = 4;                               // số lượt hoạt động mỗi năm: thông số trò chơi
  const A = [], add = o => A.push(o);
  const kid = S => S.age < 18;
  const pct = p => Math.round(p * 100) + '%';
  SY.ACTCAT = { hp: ['Sức khỏe', 'Health'], edu: ['Học hành', 'Learning'], soc: ['Bạn bè và cộng đồng', 'People and community'], fun: ['Giải trí', 'Fun'], pap: ['Giấy tờ và an sinh', 'Papers and insurance'] };

  add({ id: 'kham', cat: 'hp', a: [6, 110], l: ['Khám sức khỏe định kỳ', 'Annual health check'], s: ['Miễn phí một lần mỗi năm', 'Free once a year'], f: (S, g) => {
    S.fl.check = S.age;
    if (S.age > 35 && !S.fl.chronic && S.st.hp < SY.expHp(S.age) - 4 && g.chance(0.45)) { S.fl.chronic = S.age; S.fl.treat = 1; g.fx({ joy: -5 }); return ['Bác sĩ phát hiện huyết áp cao và kê thuốc uống hằng ngày. May là phát hiện sớm.', 'The doctor finds high blood pressure and prescribes daily pills. Lucky it was caught early.']; }
    g.fx({ hp: 2 }); return S.age < 18 ? ['Bạn khám sức khỏe: cao thêm, nặng thêm, sâu một cái răng.', 'Health check: taller, heavier, one bad tooth.'] : ['Kết quả khám bình thường. Bác sĩ dặn bớt mặn, bạn gật đầu.', 'All clear. The doctor says less salt; you nod.']; } });
  add({ id: 'gym', cat: 'hp', a: [10, 90], l: S => S.fl.gym ? ['Bỏ tập thể dục', 'Stop exercising'] : ['Tập thể dục đều đặn', 'Exercise regularly'], s: S => S.fl.gym ? ['Bạn đang tập đều', 'You exercise regularly now'] : ['Giữ sức khỏe tốt hơn mỗi năm', 'Better health every year'], free: 1, f: (S, g) => {
    if (S.fl.gym) { S.fl.gym = 0; g.fx({ joy: 1 }); return ['Bạn bỏ tập. Đôi giày chạy chuyển sang đi chợ.', 'You stop exercising. The running shoes now go to market.']; }
    S.fl.gym = 1; g.fx({ hp: 3, joy: 1 }); return ['Bạn bắt đầu dậy sớm chạy bộ quanh hồ, bị các cụ vượt mặt.', 'You start jogging at dawn and get overtaken by pensioners.']; } });
  add({ id: 'cai', cat: 'hp', a: [16, 100], if: S => S.fl.smoke || S.fl.drink, l: S => S.fl.smoke ? ['Cai thuốc lá', 'Quit smoking'] : ['Bớt nhậu', 'Cut down on drinking'], s: ['Khó, nhưng sức khỏe trả công', 'Hard, but your health repays it'], f: (S, g) => {
    const k = S.fl.smoke ? 'smoke' : 'drink';
    if (g.chance(0.5)) { S.fl[k] = 0; g.fx({ hp: 4, joy: -2, rep: 1 }); return k === 'smoke' ? ['Bạn bỏ được thuốc. Kẹo cao su trong túi thay cho bao thuốc.', 'You quit smoking. Chewing gum takes the place of the packet.'] : ['Bạn bỏ được rượu bia trong tuần. Hội nhậu đổi nhóm chat.', 'You stop drinking on weekdays. The drinking group makes a new chat.']; }
    g.fx({ joy: -4 }); return ['Bạn cai được hai tuần rồi quay lại. Lần sau vậy.', 'You last two weeks and then slip. Next time.']; } });
  add({ id: 'chuabenh', cat: 'hp', a: [18, 110], if: S => S.fl.chronic && !S.fl.treat, l: ['Điều trị bệnh mạn tính', 'Treat your chronic illness'], cost: 6e6, s: ['Bảo hiểm y tế trả 80%', 'Health insurance covers 80%'], f: (S, g) => { S.fl.treat = 1; g.fx({ hp: 6 }); return ['Bạn đi khám đúng hẹn và uống thuốc đều. Chỉ số ổn định dần.', 'You keep your appointments and take your pills. The numbers settle.']; } });
  add({ id: 'ngu', cat: 'hp', a: [12, 100], l: ['Ngủ đủ, ăn đúng bữa', 'Sleep and eat properly'], s: ['Nghe dễ hơn làm', 'Easier said than done'], f: (S, g) => { g.fx({ hp: 2, joy: 2 }); return ['Bạn đi ngủ trước 11 giờ suốt nhiều tuần. Cảm giác như có siêu năng lực.', 'You are in bed by eleven for weeks. It feels like a superpower.']; } });

  add({ id: 'sach', cat: 'edu', a: [6, 100], l: ['Đọc sách', 'Read books'], s: ['Học lực tăng nhẹ', 'A small gain in learning'], f: (S, g) => { g.fx({ iq: S.age < 22 ? 1.6 : 0.7, joy: 1 }); return pick(S, S.age < 14 ? [['Bạn đọc hết bộ truyện tranh, rồi đọc nhầm sang cả sách lịch sử.', 'You finish the comics and drift into a history book by accident.'], ['Bạn làm thẻ thư viện. Cô thủ thư nhớ mặt bạn.', 'You get a library card. The librarian learns your face.']] : [['Bạn đọc được sáu cuốn sách, mua mười một cuốn.', 'You read six books and buy eleven.'], ['Bạn đọc sách trước khi ngủ. Trang 40 được đọc bốn lần.', 'You read before bed. Page 40 gets read four times.']]); } });
  add({ id: 'hocthem', cat: 'edu', a: [8, 17], l: S => S.fl.extra ? ['Nghỉ học thêm', 'Drop extra classes'] : ['Đi học thêm', 'Take extra classes'], s: S => S.fl.extra ? ['Bớt căng thẳng', 'Less pressure'] : ['Điểm tốt hơn, tinh thần giảm', 'Better marks, lower spirits'], free: 1, f: (S, g) => { if (S.fl.extra) { S.fl.extra = 0; g.fx({ joy: 4 }); return ['Bạn nghỉ học thêm. Buổi chiều dài ra.', 'You drop extra classes. Afternoons get longer.']; } S.fl.extra = 1; g.fx({ joy: -4, iq: 1 }); return ['Bạn học thêm ba buổi một tuần, ở trung tâm có đăng ký.', 'You go to a registered tutoring centre three times a week.']; } });
  add({ id: 'luyenthi', cat: 'edu', a: [16, 45], if: S => (S.edu.lv === 'high' || S.fl.retake) && (S.fl.prep || 0) < 0.5, l: ['Luyện thi tốt nghiệp', 'Cram for the graduation exam'], s: ['Điểm thi tăng', 'Raises your exam scores'], f: (S, g) => { S.fl.prep = Math.min(0.5, (S.fl.prep || 0) + 0.12); g.fx({ joy: -4, hp: -1, iq: 0.6 }); return ['Bạn giải hết 40 đề, tay có vết chai ở ngón giữa.', 'You work through 40 mock papers and grow a callus on your middle finger.']; } });
  add({ id: 'luyenbca', cat: 'edu', a: [16, 21], if: S => (S.edu.lv === 'high' || S.fl.retake) && !S.fl.record && (S.fl.bcap || 0) < 3, l: ['Ôn bài thi của Bộ Công an', "Prepare for the police ministry's test"], s: ['Bài thi riêng này chiếm 60% điểm vào trường công an', 'This separate test is 60% of the police school score'], f: (S, g) => { S.fl.bcap = (S.fl.bcap || 0) + 1; g.fx({ joy: -3, iq: 0.4, hp: 0.5 }); return ['Bạn luyện đề 180 phút, sáng chạy bộ hai vòng hồ.', 'You practise 180-minute papers and run two laps of the lake each morning.']; } });
  add({ id: 'ngoaingu', cat: 'edu', a: [8, 70], l: ['Học tiếng Anh', 'Study English'], s: S => X('Trình độ hiện tại khoảng IELTS {b}', 'Currently around IELTS {b}', { b: num(engBand(S)) }), cost: S => kid(S) || S.edu.uni ? 0 : 5e6, f: (S, g) => { S.eng = (S.eng || 0) + 0.45; g.fx({ iq: 0.4 }); return pick(S, [['Bạn học tiếng Anh mỗi tối. Phim Mỹ bắt đầu nghe được từng đoạn.', 'You study English every evening. American films start to make sense in patches.'], ['Bạn luyện nói với gương. Gương không sửa lỗi phát âm.', 'You practise speaking with a mirror. The mirror does not correct you.']]); } });
  const engBand = S => clamp(Math.round((3.2 + (S.st.iq - 50) / 22 + (S.tal ? S.tal.anh : 0) * 0.8 + (S.eng || 0) * 0.75) * 2) / 2, 2.5, 8.5);
  SY.engBand = engBand;
  /* điểm cộng xét tuyển theo IELTS do từng trường quy định; bảng này là ước tính */
  SY.ieltsBonus = b => b >= 7.5 ? 2 : b >= 7 ? 1.5 : b >= 6.5 ? 1.25 : b >= 6 ? 1 : b >= 5.5 ? 0.75 : 0;
  add({ id: 'ielts', cat: 'edu', a: [15, 60], l: ['Thi IELTS', 'Sit the IELTS'], cost: 4664000, fam: 1, s: ['Lệ phí 4.664.000 đ. Có thể được cộng điểm xét tuyển đại học', '4,664,000 VND fee. May add points to university applications'], f: (S, g) => { const b = clamp(engBand(S) + pick(S, [-0.5, 0, 0, 0.5]), 2.5, 9); S.fl.ielts = Math.max(S.fl.ielts || 0, b); S.fl.bonus = SY.ieltsBonus(S.fl.ielts); g.fx({ joy: b >= 6.5 ? 5 : -1, rep: b >= 7 ? 2 : 0 }); return X('Bạn thi IELTS được {b}.', 'You score {b} in the IELTS.', { b: num(b) }); } });
  /* SAT: lệ phí 111 đô la, tỷ giá 26.400; cách ra điểm là ước tính của trò chơi */
  SY.satGuess = S => clamp(Math.round((980 + (S.st.iq - 55) * 9 + (S.tal ? S.tal.toan : 0) * 50 + (engBand(S) - 5.5) * 70) / 10) * 10, 400, 1580);
  add({ id: 'sat', cat: 'edu', a: [15, 20], if: S => !S.edu.uni && !S.edu.voc, l: ['Thi SAT', 'Sit the SAT'], cost: 2930400, fam: 1, s: S => X('Lệ phí 111 đô la. Giúp hồ sơ và học bổng VinUni, Fulbright, RMIT, BUV. Sức hiện tại khoảng {v}/1600', '111 dollar fee. Helps applications and scholarships at VinUni, Fulbright, RMIT and BUV. You are at about {v}/1600', { v: String(SY.satGuess(S)) }), f: (S, g) => {
    const v = clamp(Math.round((SY.satGuess(S) + rn(S) * 45) / 10) * 10, 400, 1600), old = S.fl.sat || 0; S.fl.sat = Math.max(old, v); g.fx({ iq: 0.3, joy: v >= 1400 ? 5 : -1 });
    return v >= 1450 ? X('Bạn thi SAT được {v}/1600. Cả nhà hỏi "1600 là tối đa à?" rồi gật gù.', 'You score {v}/1600 in the SAT. The family asks "is 1600 the maximum?" and nods.', { v: String(v) }) : X('Bạn thi SAT được {v}/1600. Phần đọc có một bài về loài chim không ai từng thấy.', 'You score {v}/1600 in the SAT. The reading section features a bird nobody has ever seen.', { v: String(v) }); } });
  add({ id: 'hsgqg', cat: 'edu', a: [16, 17], if: S => S.edu.lv === 'high' && (S.st.iq > 66 || !!S.edu.cl) && !S.fl.hsg, l: ['Vào đội tuyển học sinh giỏi quốc gia', 'Join the national olympiad team'], s: ['Giải nhất, nhì, ba được tuyển thẳng đại học, tùy môn', 'First to third prize means direct university entry, depending on the subject'], f: (S, g) => { g.fx({ joy: -3, iq: 1.5 }); SY.enqueue(S, 'm_doituyen'); return null; } });
  add({ id: 'nckh', cat: 'edu', a: [18, 30], if: S => !!S.edu.uni && S.edu.uni.y >= 1 && !S.fl.nckh, l: ['Làm nghiên cứu khoa học sinh viên', 'Do student research'], s: ['Cần cho diện thu hút sinh viên xuất sắc', 'Counts for the top-graduate scheme'], f: (S, g) => { g.fx({ iq: 1.2, joy: -1 }); if (g.chance(0.3 + (S.st.iq - 60) / 90)) { S.fl.nckh = 1; g.fx({ rep: 3, joy: 5 }); return ['Đề tài của nhóm bạn đoạt giải nghiên cứu khoa học cấp trường.', "Your team's project wins the university research prize."]; } return ['Nhóm nghiên cứu có bốn người, bạn làm phần của ba.', 'Your research team has four members and you do the work of three.']; } });
  /* trợ cấp thực tập theo ngành đang học */
  SY.internKind = S => { const m = SY.D.uni[S.edu.uni.u].maj[S.edu.uni.m]; return m.f !== 'it' ? 'other' : /trí tuệ nhân tạo|khoa học dữ liệu|ứng dụng ai/i.test(m.vi) ? 'ai' : 'it'; };
  add({ id: 'thuctap', cat: 'edu', a: [19, 30], if: S => !!S.edu.uni && !SY.isCadet(S) && S.edu.uni.y >= 2 && !S.fl.intern, l: ['Đi thực tập', 'Do an internship'], s: ['Ba tháng có trợ cấp, dễ xin việc hơn khi ra trường', 'Three paid months that make the first job easier to land'], f: (S, g) => {
    const k = SY.internKind(S), v = SY.ECO.intern[k]; S.fl.intern = 1; g.fx({ rep: 1 }); S.cash += v * 3;
    return k === 'other' ? X('Bạn thực tập ba tháng, trợ cấp {v} một tháng (ước tính): photocopy giỏi, họp nhiều, học được cách viết email.', 'Three months of interning on {v} a month (estimate): expert photocopying, many meetings, and how to write an email.', { v: SY.M(v) })
      : k === 'ai' ? X('Bạn thực tập ba tháng ở nhóm AI, trợ cấp {v} một tháng (ước tính). Hai tháng rưỡi là dọn dữ liệu.', 'Three months interning on an AI team at {v} a month (estimate). Two and a half of them are spent cleaning data.', { v: SY.M(v) })
      : X('Bạn thực tập ba tháng ở một công ty phần mềm, trợ cấp {v} một tháng. Dòng code đầu tiên của bạn được duyệt sau mười một lần sửa.', 'Three months interning at a software company on {v} a month. Your first line of code is approved after eleven rounds of changes.', { v: SY.M(v) }); } });
  add({ id: 'thilai', cat: 'edu', a: [19, 50], if: S => !S.edu.uni && !S.edu.voc && !S.fl.retake && !S.mil && !S.abroad && !SY.hasDeg(S, 'dh') && !!S.edu.exam, l: ['Đăng ký thi đại học lại', 'Retake the university exam'], s: ['Thi vào năm sau', 'You sit it next year'], f: S => { S.fl.retake = 1; return ['Bạn đăng ký thi lại, ngồi cùng phòng với các em kém mình vài tuổi.', 'You register to retake the exam in a room of younger candidates.']; } });
  add({ id: 'caodang', cat: 'edu', a: [18, 55], if: S => !S.edu.uni && !S.edu.voc && !S.mil && !S.abroad && !(S.job && ['civil', 'unit', 'army', 'police'].includes(S.job.k)) && !!(S.edu.exam || S.edu.deg.length), l: ['Học cao đẳng', 'Go to college'], s: ['2 đến 3 năm, phải nghỉ việc', '2 to 3 years; you must leave your job'], f: S => { SY.enqueue(S, 'm_truongnghe'); return null; } });
  add({ id: 'thacsi', cat: 'edu', a: [22, 60], if: S => SY.hasDeg(S, 'dh') && !SY.hasDeg(S, 'ths') && !S.edu.pg && !S.edu.uni && !S.abroad, l: ['Học thạc sĩ', "Study for a master's"], cost: 0, s: ['2 năm. Vừa làm vừa học, học bổng STEM hoặc VinUni', '2 years. Alongside work, on the STEM scholarship, or at VinUni'], f: S => { SY.enqueue(S, 'm_sauhoc', { lv: 'ths' }); return null; } });
  add({ id: 'tiensi', cat: 'edu', a: [24, 60], if: S => (SY.hasDeg(S, 'ths') || S.edu.deg.some(d => d.lv === 'dh' && d.gpa >= 3.2)) && !SY.hasDeg(S, 'ts') && !S.edu.pg && !S.edu.uni && !S.abroad, l: ['Làm nghiên cứu sinh tiến sĩ', 'Start a doctorate'], s: ['3 đến 4 năm. Vừa làm vừa học, học bổng STEM hoặc VinUni', '3 to 4 years. Alongside work, on the STEM scholarship, or at VinUni'], f: S => { SY.enqueue(S, 'm_sauhoc', { lv: 'ts' }); return null; } });
  add({ id: 'supham', cat: 'edu', a: [22, 50], if: S => !S.fl.supham && S.edu.deg.some(d => ['dh', 'ths', 'ts'].includes(d.lv) && ['science', 'language', 'it', 'arts'].includes(d.f)), l: ['Học chứng chỉ sư phạm', 'Take a teaching certificate'], cost: 9e6, s: ['Để dự tuyển giáo viên trường công, học phí ước tính', 'Lets you apply to public schools; estimated fee'], f: S => { S.fl.supham = 1; return ['Bạn có chứng chỉ nghiệp vụ sư phạm và một giọng nói to hơn hẳn.', 'You earn a teaching certificate and a much louder voice.']; } });
  add({ id: 'thuchanh', cat: 'edu', a: [23, 60], if: S => S.edu.deg.some(d => d.f === 'medicine') && !S.fl.lic && !S.fl.prac && !S.fl.pracNow && !S.job, l: ['Thực hành 12 tháng ở bệnh viện', 'Do 12 months of hospital practice'], s: ['Điều kiện để thi giấy phép hành nghề, có phụ cấp nhỏ (ước tính)', 'Required before the licensing test; small stipend (estimate)'], f: (S, g) => { S.fl.pracNow = 1; g.fx({ hp: -2 }); return ['Bạn khoác áo blouse đi thực hành: trực đêm, ghi bệnh án, học cách ngủ đứng.', 'You put on the white coat: night shifts, patient notes, and learning to sleep standing up.']; } });

  add({ id: 'ban', cat: 'soc', a: [5, 90], l: ['Kết bạn mới', 'Make a new friend'], s: ['Có thêm người để gọi khi buồn', 'Someone to call on bad days'], f: (S, g) => { if (g.rels('friend').length >= 5 || !g.chance(0.75)) { g.fx({ joy: 1 }); return ['Bạn trò chuyện với vài người mới, chưa ai thành bạn thân.', 'You chat with a few new people. No close friends yet.']; } const sx = g.chance(0.5) ? 'M' : 'F', r = g.newRel('friend', { n: g.newName(sx), sex: sx, age: Math.max(3, S.age + g.ri(-2, 2)), c: g.ri(50, 70) }); g.fx({ joy: 3 }); return S.age < 18 ? X('Bạn chơi thân với {n}, bắt đầu từ một cục tẩy cho mượn.', 'You become friends with {n}, starting with a borrowed eraser.', { n: r.n }) : X('Bạn quen {n} rồi thành bạn thân.', 'You meet {n} and become close friends.', { n: r.n }); } });
  add({ id: 'henho', cat: 'soc', a: [16, 80], if: (S, g) => !g.partner, l: ['Tìm người yêu', 'Look for love'], s: S => S.fl.pref ? null : ['Bạn chọn được muốn quen nam hay nữ', 'You can choose to meet men or women'], opts: [{ v: 'M', l: ['Quen một người nam', 'Meet a man'] }, { v: 'F', l: ['Quen một người nữ', 'Meet a woman'] }], f: (S, g, o) => {
    const sx = o === 'M' || o === 'F' ? o : S.me.sex === 'M' ? 'F' : 'M';
    if (!g.chance(clamp(0.5 + (S.st.joy - 50) / 200 + (S.st.rep - 50) / 250, 0.2, 0.85))) { g.fx({ joy: -2 }); return pick(S, [['Bạn đi xem mắt. Hai bên lịch sự chia tay ở bãi gửi xe.', 'You go on a set-up. You part politely at the motorbike park.'], ['Bạn nhắn tin làm quen, người ta thả tim rồi biến mất.', 'You send a message. They leave a heart and vanish.']]); }
    const r = SY.meet(S, sx); g.fx({ joy: 8 }); return X('Bạn và {n}, {a} tuổi, {j}, chính thức quen nhau.', 'You and {n}, {a}, a {j}, start seeing each other.', { n: r.n, a: r.age, j: r.job }); } });
  add({ id: 'tinhnguyen', cat: 'soc', a: [14, 80], l: ['Làm tình nguyện', 'Volunteer'], s: ['Uy tín tăng', 'Improves your standing'], f: (S, g) => { g.fx({ rep: 3, joy: 2, hp: -0.5 }); S.fl.act = (S.fl.act || 0) + 1; return pick(S, [['Bạn đi Mùa hè xanh, trộn vữa làm đường cho một xã vùng cao.', 'You join a summer brigade and mix mortar for a mountain commune road.'], ['Bạn dạy chữ cuối tuần cho trẻ em ở mái ấm.', 'You teach reading at a children\'s home on weekends.'], ['Bạn nhặt được 14 bao rác ở bờ biển, và một chiếc dép không đôi.', 'You collect 14 bags of rubbish on the beach, and one lonely sandal.']]); } });
  add({ id: 'hienmau', cat: 'soc', a: [18, 60], l: ['Hiến máu', 'Donate blood'], s: ['Từ 18 đến 60 tuổi', 'Ages 18 to 60'], if: S => S.st.hp > 50, f: (S, g) => { g.fx({ rep: 2, joy: 2 }); S.fl.blood = (S.fl.blood || 0) + 1; return X('Bạn hiến máu lần thứ {n}, được một hộp sữa và một con gấu bông.', 'Blood donation number {n}: you get a carton of milk and a teddy bear.', { n: S.fl.blood }); } });
  add({ id: 'camtinh', cat: 'soc', a: [18, 60], if: S => !S.party && !S.fl.record && !!(S.edu.uni || (S.job && ['civil', 'unit', 'army', 'police', 'soe'].includes(S.job.k)) || S.mil), l: ['Học lớp nhận thức về Đảng', 'Take the Party awareness class'], s: ['Bước đầu nếu muốn vào Đảng, hoàn toàn tự nguyện', 'The first step if you want to join; entirely voluntary'], f: (S, g) => { S.party = { st: 'cam', a: S.age }; g.fx({ rep: 1 }); return ['Bạn học xong lớp nhận thức về Đảng và nhận giấy chứng nhận.', 'You finish the Party awareness class and receive a certificate.']; } });
  add({ id: 'ketnap', cat: 'soc', a: [18, 60], if: S => S.party && S.party.st === 'cam' && S.age > S.party.a, l: ['Nộp đơn xin vào Đảng', 'Apply to join the Party'], s: ['Cần ít nhất 2/3 đảng viên chính thức của chi bộ tán thành', "Needs two thirds of the cell's full members"], f: (S, g) => { if (g.chance(clamp(0.45 + (S.st.rep - 52) / 60 + (S.job ? ((S.job.perf || 55) - 55) / 120 : 0), 0.08, 0.92))) { S.party = { st: 'db', a: S.age }; g.fx({ rep: 3, joy: 4 }); return ['Chi bộ họp và kết nạp bạn. Thời gian dự bị là 12 tháng.', 'The cell votes to admit you. Probation lasts 12 months.']; } g.fx({ joy: -3 }); return ['Chi bộ đề nghị bạn phấn đấu thêm.', 'The cell suggests you work on it a little longer.']; } });
  add({ id: 'tuungcu', cat: 'soc', a: [21, 70], if: S => (S.year + 1 - 2026) % 5 === 0 && !S.dep, l: ['Tự ứng cử', 'Nominate yourself'], s: ['Năm sau là năm bầu cử. Năm 2026 cả 5 người tự ứng cử Quốc hội có tên trong danh sách đều không trúng', 'Next year is an election year. In 2026 none of the 5 self-nominated candidates on the National Assembly ballot won'], opts: [{ v: 'x', l: ['HĐND cấp xã', "Commune People's Council"] }, { v: 'p', l: ['HĐND cấp tỉnh', "Provincial People's Council"] }, { v: 'q', l: ['Quốc hội', 'National Assembly'] }], f: (S, g, o) => SY.runFor(S, o || 'x', true) });

  const TRIP = { ta: [2.5e6, 4], trong: [9e6, 7], ngoai: [35e6, 11] };
  add({ id: 'dulich', cat: 'fun', a: [18, 90], l: ['Đi du lịch', 'Travel'], s: ['Chi phí ước tính', 'Estimated costs'], opts: [{ v: 'ta', l: ['Phượt gần nhà', 'A nearby road trip'], c: 2.5e6 }, { v: 'trong', l: ['Nghỉ mát trong nước', 'A holiday in Vietnam'], c: 9e6 }, { v: 'ngoai', l: ['Đi nước ngoài', 'A trip abroad'], c: 35e6 }], f: (S, g, o) => { const t = TRIP[o] || TRIP.ta; g.pay(t[0]); g.fx({ joy: t[1] }); return o === 'ngoai' ? pick(S, [['Bạn đi Thái Lan, phát hiện mình trả giá bằng tiếng Việt vẫn được.', 'You go to Thailand and find that bargaining in Vietnamese works fine.'], ['Bạn đi Nhật ngắm lá đỏ và ăn mì gói mang theo.', 'You go to Japan for the autumn leaves and eat the noodles you packed.']]) : pick(S, [X('Bạn tới {p}. {c}', 'You visit {p}. {c}', (p => ({ p: [p.vi, p.en], c: [p.cv, p.ce] }))(pick(S, SY.D.prov)))]); } });
  add({ id: 'choi', cat: 'fun', a: [3, 17], l: ['Chơi với lũ trẻ trong xóm', 'Play with the neighbourhood kids'], s: ['Tinh thần tốt hơn', 'Better spirits'], f: (S, g) => { g.fx({ joy: 5, hp: 1 }); return pick(S, [['Bạn chơi trốn tìm và trốn kỹ tới mức cả nhà đi tìm.', 'You play hide and seek so well that the whole family joins the search.'], ['Bạn đá bóng ở bãi đất trống, bóng bay vào nhà bác Tư lần thứ ba.', 'You play football on the empty lot. The ball lands in Uncle Tư\'s house for the third time.'], ['Bạn chơi ô ăn quan, thắng 34 viên sỏi.', 'You play ô ăn quan and win 34 pebbles.']]); } });
  add({ id: 'game', cat: 'fun', a: [9, 60], l: ['Chơi game', 'Play video games'], s: ['Vui, hơi mỏi mắt', 'Fun, hard on the eyes'], f: (S, g) => { g.fx({ joy: 4, hp: -0.7, iq: S.age < 18 ? -0.4 : 0 }); return ['Bạn leo hạng tới 2 giờ sáng rồi tụt lại đúng chỗ cũ.', 'You climb the rankings until 2 a.m. and end up exactly where you started.']; } });
  add({ id: 'karaoke', cat: 'fun', a: [16, 80], l: ['Hát karaoke', 'Sing karaoke'], cost: 400e3, s: null, f: (S, g) => { g.fx({ joy: 4 }); const f = g.friend; if (f) g.bond(f, 4); return ['Bạn hát nhạc bolero, máy chấm 98 điểm. Máy chấm ai cũng 98 điểm.', 'You sing bolero and the machine gives you 98. It gives everyone 98.']; } });
  /* cơ cấu giải vé 10.000 đồng: xem nguồn lottery_south. Mỗi phần tử: [giá trị, số vé trúng trên 1.000.000] */
  const LOTO = [[2e9, 1], [50e6, 9], [30e6, 10], [15e6, 10], [10e6, 20], [3e6, 70], [1e6, 100], [400e3, 300], [200e3, 1000], [100e3, 10000]];
  SY.LOTO = LOTO;
  SY.lotto = function (S, n) { const w = []; for (let i = 0; i < n; i++) { let r = SY.rnd(S) * 1e6; for (const [v, k] of LOTO) { r -= k; if (r < 0) { w.push(v); break; } } } return w; };
  add({ id: 'veso', cat: 'fun', a: [18, 110], l: ['Mua vé số', 'Buy lottery tickets'], s: ['20 vé, 200.000 đ. Giải đặc biệt 2 tỷ: một phần triệu mỗi vé', '20 tickets, 200,000 VND. The 2bn top prize is one in a million per ticket'], cost: 200e3, f: (S, g) => { const w = SY.lotto(S, 20), v = w.reduce((a, b) => a + b, 0), tax = w.reduce((a, b) => a + law.prizeTax(b), 0);
    if (!v) { g.fx({ joy: -0.5 }); return ['Hai mươi tấm vé, không tấm nào trúng. Người bán vé chúc bạn may mắn lần sau.', 'Twenty tickets, no win. The seller wishes you luck next time.']; }
    S.cash += v - tax; S.tot.tax += tax; g.fx({ joy: Math.min(30, 2 + Math.log10(v / 1e5) * 6) }); if (v >= 1e9) g.ach('docdac');
    return tax ? X('Bạn trúng số {v}, nộp thuế {t}, còn nhận {n}.', 'You win {v}, pay {t} in tax and keep {n}.', { v: M(v), t: M(tax), n: M(v - tax) }) : X('Bạn trúng {v}, hòa vốn được một nửa rồi mua tiếp.', 'You win {v}, get half your stake back, and buy more.', { v: M(v) }); } });
  add({ id: 'chua', cat: 'fun', a: [12, 110], l: ['Đi lễ hoặc ngồi yên một mình', 'Visit a temple or sit quietly'], s: ['Lòng nhẹ hơn', 'A lighter heart'], f: (S, g) => { g.fx({ joy: 3 }); return ['Bạn ngồi yên nửa tiếng, không nghĩ gì, trừ chuyện tối nay ăn gì.', 'You sit still for half an hour thinking of nothing, except dinner.']; } });

  const lic = (id, k, l, c, base, okT, noT) => add({ id, cat: 'pap', a: [18, 75], if: S => !S.fl[k] && !(S.fl.licBan > S.age), l, cost: c, s: ['Chi phí ước tính', 'Estimated cost'], f: (S, g) => { if (g.chance(clamp(base + (S.st.iq - 55) / 200, 0.3, 0.96))) { S.fl[k] = S.age; g.fx({ joy: 3 }); return okT; } g.fx({ joy: -3 }); return noT; } });
  lic('bangA', 'licA', ['Thi bằng lái xe máy A1', 'Take the A1 motorbike test'], 900e3, 0.82, ['Bạn đi hết vòng số 8 mà không chống chân. Có bằng A1.', 'You ride the figure eight without putting a foot down. A1 licence earned.'], ['Bạn chống chân đúng ở vạch cuối của vòng số 8. Hẹn thi lại.', 'You put a foot down on the last line of the figure eight. Try again.']);
  lic('bangB', 'licB', ['Thi bằng lái ô tô hạng B', 'Take the class B car test'], 20e6, 0.62, ['Bạn đỗ bằng B, chết máy đúng một lần trên dốc.', 'You pass class B, stalling only once on the slope.'], ['Bạn trượt bài ghép xe dọc. Cọc tiêu vô tội nằm xuống.', 'You fail reverse parking. An innocent cone goes down.']);
  add({ id: 'bhxhtn', cat: 'pap', a: [18, 60], free: 1, if: S => !S.job && !S.biz && !S.ret && !S.mil, l: S => S.fl.vsi ? ['Ngừng BHXH tự nguyện', 'Stop voluntary social insurance'] : ['Đóng BHXH tự nguyện', 'Pay voluntary social insurance'], s: ['22% mức thu nhập tự chọn. Trò chơi dùng mức 3 triệu: khoảng 594.000 đ một tháng sau hỗ trợ', '22% of an income level you choose. The game uses 3m: about 594,000 a month after state support'], f: S => { if (S.fl.vsi) { S.fl.vsi = 0; return ['Bạn ngừng đóng bảo hiểm xã hội tự nguyện.', 'You stop paying voluntary social insurance.']; } S.fl.vsi = 3e6; return ['Bạn đăng ký bảo hiểm xã hội tự nguyện. Bạn của năm 60 tuổi gửi lời cảm ơn.', 'You sign up for voluntary social insurance. Sixty-year-old you says thanks.']; } });
  add({ id: 'nhapngu', cat: 'pap', a: [18, 25], if: S => !S.mil && !S.edu.uni && !S.edu.voc && !S.fl.vet && !S.abroad && S.st.hp > 50 && !(S.job && ['army', 'police'].includes(S.job.k)), l: ['Viết đơn tình nguyện nhập ngũ', 'Volunteer for military service'], s: ['24 tháng, được cộng 2,5 điểm ưu tiên khi thi công chức', '24 months; adds 2.5 priority points in civil service exams'], f: S => { SY.enlist(S); return null; } });
  add({ id: 'onthicc', cat: 'pap', a: [21, 50], if: S => SY.hasDeg(S, 'dh') && !(S.job && S.job.k === 'civil') && (S.fl.civprep || 0) < 3, l: ['Ôn thi công chức', 'Prepare for the civil service exam'], s: ['Điểm vòng 2 cao hơn', 'Raises your round 2 score'], f: (S, g) => { S.fl.civprep = (S.fl.civprep || 0) + 1; g.fx({ joy: -2, iq: 0.4 }); return ['Bạn học thuộc Luật Cán bộ, công chức, đọc cả trong bữa cơm.', 'You learn the Law on Cadres and Civil Servants by heart, even at dinner.']; } });
  add({ id: 'nghiviec', cat: 'pap', a: [22, 62], if: S => !!S.job && !S.fl.record, l: ['Xin nghỉ việc', 'Resign'], free: 1, s: ['Có thể được trợ cấp thất nghiệp nếu đóng đủ 12 tháng', 'You may get unemployment benefit after 12 months of payments'], f: (S, g) => { SY.leaveJob(S, 'quit'); g.fx({ joy: 4 }); return ['Bạn nộp đơn xin nghỉ, trả lại thẻ ra vào và chậu cây trên bàn.', 'You resign and hand back your access card and the desk plant.']; } });

  const val = (f, S, g, o) => typeof f === 'function' ? f(S, g, o) : f;
  SY.actsLeft = S => SY.FREE - (S.yr.n || 0);
  SY.acts = function (S) {
    if (!S.alive || S.age < 3) return [];
    const g = SY.G(S);
    return A.filter(a => S.age >= a.a[0] && S.age <= a.a[1] && (!a.if || a.if(S, g))).map(a => {
      const c = val(a.cost, S, g) || 0, poor = c && !(a.fam && kid(S)) && S.cash + S.inv.dep < c, done = !!S.yr['a_' + a.id];
      const off = done ? ['Đã làm năm nay', 'Done this year'] : S.jail ? ['Không làm được lúc này', 'Not possible right now'] : S.mil || S.abroad ? (a.cat === 'pap' || a.cat === 'edu' ? ['Không làm được lúc này', 'Not possible right now'] : null) : null;
      return { id: a.id, cat: a.cat, l: val(a.l, S, g), s: val(a.s, S, g), cost: c, free: !!a.free, opts: a.opts || null, off: off || (poor ? ['Không đủ tiền', 'Not enough money'] : !a.free && SY.actsLeft(S) <= 0 ? ['Hết lượt trong năm', 'No free time left this year'] : null) };
    });
  };
  SY.doAct = function (S, id, opt) {
    const a = A.find(x => x.id === id), v = SY.acts(S).find(x => x.id === id);
    if (!a || !v || v.off || S.q.length) return null;
    const g = SY.G(S), o = a.opts && a.opts.find(x => x.v === opt);
    if (o && o.c && !g.can(o.c)) return null;
    S.yr['a_' + id] = 1; if (!a.free) S.yr.n = (S.yr.n || 0) + 1;
    S.d = {};
    if (v.cost && !(a.fam && kid(S))) g.pay(v.cost);
    const t = a.f(S, g, opt), d = S.d; S.d = null;
    if (t) log(S, t, { hp: 'life', edu: 'edu', soc: 'life', fun: 'life', pap: 'gov' }[a.cat]);
    return { t, d };
  };

  /* ---------- shopping ---------- */
  /* Giá Honda Vision và giá nhà theo khu vực ở Hà Nội, TP.HCM có nguồn (xem research/extra.json, mục property). Giá xe khác, nhà nơi khác và nhà ở xã hội là ước tính */
  const SHOP = [
    { id: 'xso', k: 'moto', t: ['Xe số cũ', 'Used motorbike'], v: 9e6, used: 1, e: 1 }, { id: 'vision', k: 'moto', t: ['Honda Vision mới', 'New Honda Vision'], v: 31.89e6 }, { id: 'xemaydien', k: 'moto', t: ['Xe máy điện', 'Electric motorbike'], v: 24e6, e: 1 }, { id: 'tayga', k: 'moto', t: ['Xe tay ga cao cấp', 'Premium scooter'], v: 85e6, e: 1 },
    { id: 'otocu', k: 'car', t: ['Ô tô cũ cỡ nhỏ', 'Small used car'], v: 260e6, used: 1, e: 1 }, { id: 'otodien', k: 'car', t: ['Ô tô điện cỡ nhỏ', 'Small electric car'], v: 300e6, e: 1 }, { id: 'sedan', k: 'car', t: ['Sedan phổ thông', 'Everyday sedan'], v: 520e6, e: 1 }, { id: 'suv', k: 'car', t: ['SUV 7 chỗ', 'Seven-seat SUV'], v: 1050e6, e: 1 },
    { id: 'noxh', k: 'home', t: ['Nhà ở xã hội 55 m²', '55 m² social housing flat'], m: 55, noxh: 1, e: 1 }
  ];
  /* Nhà đất theo khu vực. w: 1 = giá căn hộ, 2 = giá nhà. f: hệ số so với giá nhà bình quân (mặt phố có nguồn ở TP.HCM, còn lại là ước tính)
     in: khu bán được: 'far' chỉ khu xa nhất, 'out' mọi khu trừ trung tâm. y: tiền thuê một năm trên giá trị. farm: đất nông nghiệp, không được xây nhà, không tính là nhà đất ở */
  const PROP = [
    { id: 'ch45', k: 'home', t: ['Căn hộ 45 m²', '45 m² flat'], m: 45, w: 1 }, { id: 'ch70', k: 'home', t: ['Căn hộ 70 m²', '70 m² flat'], m: 70, w: 1 }, { id: 'ch110', k: 'home', t: ['Căn hộ 110 m²', '110 m² flat'], m: 110, w: 1 },
    { id: 'ngo', k: 'home', t: ['Nhà trong ngõ, đất 40 m²', 'Alley house on 40 m² of land'], m: 40, w: 2, f: 1 }, { id: 'pho', k: 'home', t: ['Nhà mặt phố, đất 60 m²', 'Street-front house on 60 m² of land'], m: 60, w: 2, f: 1.7, e: 1 },
    { id: 'dat', k: 'land', t: ['Đất ở 80 m²', '80 m² residential plot'], m: 80, w: 2, f: 0.8, e: 1, in: 'far', y: 0.012 },
    { id: 'ch30', k: 'home', t: ['Căn hộ nhỏ 30 m²', '30 m² studio flat'], m: 30, w: 1, f: 1.05, e: 1, y: 0.042 }, { id: 'pent', k: 'home', t: ['Căn hộ thông tầng 200 m²', '200 m² penthouse'], m: 200, w: 1, f: 1.5, e: 1, y: 0.025 },
    { id: 'cap4', k: 'home', t: ['Nhà cấp 4, đất 80 m²', 'Single-storey house on 80 m² of land'], m: 80, w: 2, f: 0.85, e: 1, in: 'far', y: 0.02 }, { id: 'lienke', k: 'home', t: ['Nhà liền kề khu đô thị, đất 90 m²', 'New-town row house on 90 m² of land'], m: 90, w: 2, f: 1.25, e: 1, in: 'out', y: 0.022 },
    { id: 'shop', k: 'home', t: ['Nhà phố thương mại, đất 100 m²', 'Shophouse on 100 m² of land'], m: 100, w: 2, f: 1.9, e: 1, y: 0.04 }, { id: 'bietthu', k: 'home', t: ['Biệt thự, đất 250 m²', 'Villa on 250 m² of land'], m: 250, w: 2, f: 1.3, e: 1, in: 'out', y: 0.018 },
    { id: 'vuon', k: 'home', t: ['Nhà vườn, đất 400 m²', 'Garden house on 400 m² of land'], m: 400, w: 2, f: 0.5, e: 1, in: 'far', y: 0.02 }, { id: 'tro', k: 'home', t: ['Dãy trọ 10 phòng, đất 120 m²', 'Ten-room boarding house on 120 m² of land'], m: 120, w: 2, f: 1, e: 1, in: 'out', y: 0.055 },
    { id: 'duan', k: 'land', t: ['Đất nền dự án 100 m²', '100 m² serviced plot'], m: 100, w: 2, f: 0.95, e: 1, in: 'out', y: 0.01 }, { id: 'nong', k: 'land', t: ['Đất nông nghiệp 1.000 m²', '1,000 m² of farmland'], m: 1000, w: 2, f: 0.02, e: 1, in: 'far', y: 0.02, farm: 1 }
  ];
  const PT = Object.fromEntries(PROP.map(x => [x.id, x])), RENT = { home: 0.03, land: 0.01 };
  SY.PROPMAX = 10;
  SY.rentYield = a => { const x = PT[String(a.id || '').split('@')[0]]; return x && x.y || RENT[a.k] || 0; };
  /* mã hàng của nhà đất có kèm khu vực, ví dụ "ngo@0" là nhà trong ngõ ở trung tâm */
  const propOf = P => P.z.flatMap((z, i) => PROP.filter(x => !x.in || (x.in === 'far' ? i === P.z.length - 1 : i > 0)).map(x => Object.assign({}, x, { id: x.id + '@' + i, z: i, v: x.m * (x.w === 1 ? z[3] : z[4]) * (x.f || 1), e: x.e || z[x.w === 1 ? 5 : 6] })));
  SY.isProp = a => a.k === 'home' || a.k === 'land';
  const isRes = a => SY.isProp(a) && !a.farm;
  SY.zoneName = (p, z) => { const q = SY.D.prov[p].z[z]; return [q[0], q[1]]; };
  const NOXHM = P => P.big ? 25e6 : P.city ? 20e6 : 16e6;
  const netMonth = S => { const j = S.job; if (!j) return (S.ret ? S.ret.pen : 0) + (S.biz && S.biz.last ? Math.max(0, S.biz.last.mine / 12) : 0); return law.payslip(SY.payOf(S).p).net; };
  SY.netMonth = netMonth;
  SY.hhNet = S => { const sp = SY.G(S).spouse; return netMonth(S) + (sp && sp.net ? sp.net / 12 : 0); };
  const loanPay = S => S.loans.reduce((s, l) => s + law.annuity(l.bal, l.rate, Math.max(1, l.yrs)), 0);
  /* p: tỉnh muốn mua, mặc định là nơi đang sống. Nhà ở xã hội chỉ bán ở nơi mình sống */
  SY.shop = function (S, p) {
    const here = p === undefined || p === S.me.p, P = here ? SY.prov(S) : SY.D.prov[p], g = SY.G(S), hn = P.vi === 'Hà Nội';
    return SHOP.filter(x => here || !x.noxh).concat(propOf(P)).map(x => {
      const prop = SY.isProp(x), v = Math.round((x.noxh ? x.m * NOXHM(P) : x.v) / 1e5) * 1e5;
      const reg = Math.round(v * (prop ? LAW.houseReg : x.k === 'moto' ? (x.used ? LAW.usedMotoReg : LAW.motoReg) : x.used ? LAW.usedCarReg : hn ? LAW.carRegHN : LAW.carReg));
      const share = x.k === 'moto' ? 0 : x.noxh ? 0.8 : x.farm ? 0.5 : prop ? 0.7 : 0.6, yrs = x.noxh ? 25 : prop ? 20 : 6, lk = x.noxh ? 'noxh' : prop ? 'home' : 'car';
      const why = [], inc = SY.hhNet(S);
      if (S.age < 18) why.push(['Cần đủ 18 tuổi', 'You must be 18']);
      if (x.k === 'moto' && !S.fl.licA) why.push(['Cần bằng lái A1', 'Needs an A1 licence']);
      if (x.k === 'car' && !S.fl.licB) why.push(['Cần bằng lái hạng B', 'Needs a class B licence']);
      if (prop && S.assets.filter(SY.isProp).length >= SY.PROPMAX) why.push(X('Trò chơi cho giữ tối đa {n} nhà, đất', 'The game allows {n} properties at most', { n: SY.PROPMAX }));
      if (x.noxh) {
        const lim = g.spouse && g.spouse.reg !== false ? LAW.noxhCouple : g.kids.some(k => k.age < 18) ? LAW.noxhParent : LAW.noxhSingle;
        if (SY.ownHome(S)) why.push(['Chỉ dành cho người chưa có nhà', 'Only for people without a home']);
        if (inc > lim) why.push(X('Thu nhập phải từ {v} một tháng trở xuống', 'Income must be {v} a month or less', { v: M(lim) }));
        if (S.fl.noxh) why.push(['Mỗi người chỉ được mua một lần', 'You can buy only once']);
      }
      const loan = Math.round(v * share / 1e6) * 1e6, rate = share ? SY.rateOf(lk) : 0, py = share ? law.annuity(loan, rate, yrs) : 0;
      const canCash = S.cash + S.inv.dep >= v + reg, canLoan = !!share && S.cash + S.inv.dep >= v + reg - loan && inc * 12 * 0.5 >= py + loanPay(S) && S.age + yrs <= 75;
      return { id: x.id, k: x.k, t: x.t, v, reg, est: !!x.e, z: x.z, loan, yrs, rate, month: Math.round(py / 12), why, cash: !why.length && canCash, credit: !why.length && canLoan, lk, m: x.m, noxh: x.noxh, farm: x.farm, y: prop && !x.noxh ? SY.rentYield(x) : 0 };
    });
  };
  SY.buy = function (S, id, how, pv) {
    const at = pv === undefined ? S.me.p : pv, x = SY.shop(S, at).find(i => i.id === id), g = SY.G(S); if (!x || !(how === 'loan' ? x.credit : x.cash) || S.q.length) return null;
    if (x.noxh) { /* suất có hạn: phải bốc thăm. Tỷ lệ là thông số trò chơi, có hai con được ưu tiên */
      if (S.yr.noxh) return { t: ['Năm nay bạn đã nộp hồ sơ rồi.', 'You have already applied this year.'] };
      S.yr.noxh = 1;
      if (!chance(S, g.kids.length >= 2 ? 0.6 : 0.35)) { const t = ['Bạn bốc thăm nhà ở xã hội và trượt suất.', 'You miss out in the social housing draw.']; log(S, t, 'money'); S.st.joy = clamp(S.st.joy - 4); return { t }; }
      S.fl.noxh = S.age;
    }
    g.pay(x.v + x.reg - (how === 'loan' ? x.loan : 0)); S.d = null;
    /* mỗi khoản vay gắn với đúng món đã mua, bán món đó thì tất toán khoản đó */
    const u = S.fl.au = (S.fl.au || 0) + 1;
    if (how === 'loan') { SY.borrow(S, x.lk, x.loan, x.yrs); S.loans[S.loans.length - 1].as = u; }
    S.tot.tax += x.reg;
    const as = { k: x.k, id: x.id, u, n: x.t, v: x.v, c: x.v, y: 0, p: SY.isProp(x) ? at : undefined, z: x.z, noxh: x.noxh }; if (x.farm) as.farm = 1; S.assets.push(as);
    g.fx({ joy: x.k === 'home' ? 12 : x.k === 'car' ? 7 : x.k === 'land' ? 5 : 4, rep: x.k === 'home' ? 3 : 1 }); S.d = null;
    if (x.k === 'home') { if (at === S.me.p) S.fl.moved = 1; g.ach('nha'); }
    const zn = x.z === undefined ? null : SY.zoneName(at, x.z), pr = SY.D.prov[at], art = /^([aeiou]|8)/i.test(x.t[1]) ? 'an ' : 'a ';
    const t = X('Bạn mua {n}{z} giá {v}, lệ phí trước bạ {r}{l}.', 'You buy {a}{n}{z} for {v}, plus a {r} registration fee{l}.', { a: art, z: zn ? [' ở khu ' + zn[0].toLowerCase() + ', ' + pr.vi, ' in the ' + zn[1].toLowerCase() + ' of ' + pr.en] : '', n: SY.low(x.t), v: M(x.v), r: M(x.reg), l: how === 'loan' ? X(', vay {b} trong {y} năm', ', borrowing {b} over {y} years', { b: M(x.loan), y: x.yrs }) : ['', ''] });
    log(S, t, 'money'); return { t, ok: true };
  };
  /* các khoản vay phải trả khi bán a. Khoản vay cũ không gắn món nào thì tất toán khi bán nhà đất hoặc ô tô cuối cùng */
  SY.debtOn = function (S, a) {
    const last = SY.isProp(a) ? S.assets.filter(SY.isProp).length === 1 : a.k === 'car' && S.assets.filter(x => x.k === 'car').length === 1, ks = SY.isProp(a) ? ['home', 'noxh'] : ['car'];
    return S.loans.filter(l => l.as !== undefined ? l.as === a.u : last && ks.includes(l.k));
  };
  /* cho thuê hoặc lấy lại */
  SY.setLet = function (S, i, on) {
    const a = S.assets[i]; if (!a || !SY.isProp(a) || a.noxh) return null; const live = a === SY.liveHome(S); a.let = on ? 1 : 0;
    const t = on ? X('Bạn cho thuê {n}, dự kiến {v} một năm.', 'You let your {n} for about {v} a year.', { n: SY.low(a.n), v: M(a.v * SY.rentYield(a)) }) : X('Bạn lấy lại {n}, không cho thuê nữa.', 'You take back your {n} and stop letting it.', { n: SY.low(a.n) });
    if (on && live && !SY.liveHome(S)) { t[0] += ' Bạn sẽ phải thuê chỗ khác để ở.'; t[1] += ' You will have to rent somewhere else to live.'; }
    log(S, t, 'money'); return { t };
  };
  /* xây trên đất ở: suất xây dựng là ước tính, nhà xong tính theo giá đất cộng 95% chi phí xây */
  SY.BUILD = [{ id: 'cap4', t: ['Nhà cấp 4', 'Single-storey house'], a: 70, c: 6e6 }, { id: 'ba', t: ['Nhà 3 tầng', 'Three-storey house'], a: 180, c: 8e6 }, { id: 'tro', t: ['Dãy trọ 10 phòng', 'Ten-room boarding house'], a: 220, c: 6.5e6 }];
  SY.buildList = (S, i) => { const a = S.assets[i]; return a && a.k === 'land' && !a.farm ? SY.BUILD.map(b => { const c = Math.round(b.a * b.c * (0.7 + 0.3 * SY.costK(a.p === undefined ? S.me.p : a.p)) / 1e6) * 1e6; return { id: b.id, t: b.t, a: b.a, c, off: S.cash + S.inv.dep < c }; }) : []; };
  SY.buildHouse = function (S, i, id) {
    const b = SY.buildList(S, i).find(x => x.id === id), a = S.assets[i], g = SY.G(S); if (!b || b.off || S.q.length) return null;
    g.pay(b.c); S.d = null; const land = a.n; Object.assign(a, { k: 'home', id: id === 'ba' ? 'ngo@' + (a.z || 0) : id + '@' + (a.z || 0), n: X('{b} trên {l}', '{b} on the {l}', { b: b.t, l: SY.low(land) }), v: Math.round(a.v + b.c * 0.95), c: a.c + b.c }); delete a.let;
    g.fx({ joy: 10, rep: 2 }); S.d = null; g.ach('nha'); if (a.p === S.me.p) S.fl.moved = 1;
    const t = X('Bạn xây xong {b} hết {v}. Thợ khen móng chắc, hàng xóm khen cổng.', 'You finish building a {b} for {v}. The builders praise the foundations, the neighbours praise the gate.', { b: SY.low(b.t), v: M(b.c) });
    log(S, t, 'money'); return { t };
  };
  SY.saleOf = function (S, i) {
    const a = S.assets[i]; if (!a) return null;
    if (a.noxh && a.y < LAW.noxhHold) return { off: X('Nhà ở xã hội chỉ được bán lại sau {n} năm', 'Social housing can be resold only after {n} years', { n: LAW.noxhHold }) };
    const prop = SY.isProp(a), homes = S.assets.filter(isRes).length, v = Math.round(a.v * (prop ? 0.98 : 0.9));   // nhà và đất ở đều tính vào diện duy nhất
    const tax = prop && !(homes === 1 && isRes(a) && a.y >= 1) ? Math.round(v * LAW.landRate) : 0;
    const debt = SY.debtOn(S, a).reduce((s, l) => s + l.bal, 0);
    return { v, tax, debt, free: prop && !tax };
  };
  SY.sell = function (S, i) {
    const a = S.assets[i], s = SY.saleOf(S, i); if (!s || s.off) return null;
    const dl = SY.debtOn(S, a); S.assets.splice(i, 1); S.loans = S.loans.filter(l => !dl.includes(l)); S.cash += s.v - s.tax - s.debt; S.tot.tax += s.tax;
    const t = X('Bạn bán {n} được {v}{t}{d}.', 'You sell your {n} for {v}{t}{d}.', { n: SY.low(a.n), v: M(s.v), t: s.tax ? X(', nộp thuế {x}', ', paying {x} in tax', { x: M(s.tax) }) : s.free ? [', được miễn thuế vì là nhà, đất duy nhất', ', tax free because it is your only home'] : ['', ''], d: s.debt ? X(', tất toán khoản vay {x}', ', clearing a {x} loan', { x: M(s.debt) }) : ['', ''] });
    log(S, t, 'money'); return { t };
  };

  /* ---------- investing ---------- */
  SY.INV = { dep: ['Tiết kiệm ngân hàng', 'Bank deposit'], stock: ['Quỹ chỉ số', 'Index fund'], gold: ['Vàng', 'Gold'] };
  /* amt > 0: chuyển tiền mặt vào; amt < 0: rút ra. Bán cổ phiếu nộp 0,1% giá bán; lãi tiền gửi được miễn thuế */
  SY.invest = function (S, k, amt) {
    amt = Math.round(amt); if (!SY.INV[k] || S.age < 18 || !amt) return null;
    if (amt > 0) { if (S.cash < amt) return null; S.cash -= amt; S.inv[k] += amt; return { ok: true }; }
    const v = Math.min(-amt, S.inv[k]); if (v <= 0) return null;
    const tax = k === 'stock' ? Math.round(v * LAW.stockRate) : 0;
    S.inv[k] -= v; S.cash += v - tax; S.tot.tax += tax; return { ok: true, tax };
  };
  SY.repay = function (S, i, amt) { const l = S.loans[i]; if (!l) return null; const v = Math.min(l.bal, amt, Math.max(0, S.cash)); if (v <= 0) return null; l.bal -= v; S.cash -= v; if (l.bal < 1000) S.loans.splice(i, 1); return { ok: true, v }; };

  /* ---------- working abroad and business, as offers ---------- */
  SY.abroadList = function (S) {
    if (S.abroad || S.mil || S.jail || S.edu.uni || S.edu.voc || S.age < 18) return [];
    return Object.keys(SY.ABROAD).map(c => { const D = SY.ABROAD[c], why = [];
      if (S.age < D.min || S.age > D.max) why.push(X('Tuổi từ {a} đến {b}', 'Ages {a} to {b}', { a: D.min, b: D.max }));
      if (D.f && !S.edu.deg.some(d => D.f.includes(d.f))) why.push(['Cần bằng điều dưỡng', 'Needs a nursing degree']);
      if (S.fl.record) why.push(['Không có án tích', 'No criminal record']);
      if (S.st.hp < 45) why.push(['Không đủ sức khỏe', 'Health not good enough']);
      if (S.yr['ab_' + c]) why.push(['Đã nộp hồ sơ năm nay', 'Already applied this year']);
      return { c, D, why, p: clamp(D.pass + (S.st.iq - 52) / 90, 0.1, 0.9) }; });
  };
  SY.applyAbroad = function (S, c) {
    const o = SY.abroadList(S).find(x => x.c === c); if (!o || o.why.length || S.q.length) return null;
    S.yr['ab_' + c] = 1;
    if (!chance(S, o.p)) { S.st.joy = clamp(S.st.joy - 3); const t = X('Bạn trượt đợt tuyển đi {n}.', 'You are not selected for {n}.', { n: o.D.t }); log(S, t, 'work'); return { t }; }
    SY.goAbroad(S, c); return { ok: true, t: S.log[S.log.length - 1].i.slice(-1)[0].t };
  };
})(globalThis.SY = globalThis.SY || {});
