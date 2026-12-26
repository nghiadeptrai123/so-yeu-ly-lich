/* Sơ Yếu Lý Lịch: the title of a finished life, and the list of achievements. Pure logic. */
(function (SY) {
  'use strict';
  const kids = S => S.rel.filter(r => r.role === 'child').length;
  const yrs = (S, f) => S.hist.filter(f).reduce((s, h) => s + ((h.z === null || h.z === undefined ? S.age : h.z) - h.a), 0);
  const occ = h => h.o !== undefined && SY.D.occ[h.o] ? SY.D.occ[h.o] : null;
  const had = (S, k) => S.posts.some(p => p.k === k), ach = (S, k) => S.ach.includes(k);

  /* thứ tự là thứ tự ưu tiên: danh hiệu đầu tiên khớp sẽ được chọn */
  const E = [
    ['thutuong', ['Người từng điều hành Chính phủ', 'Once ran the Government'], ['Giờ ra chợ vẫn có người gọi bằng chức cũ.', 'People at the market still use the old title.'], S => had(S, 'thu_tuong')],
    ['caocap', ['Cán bộ cấp cao', 'Senior official'], ['Ảnh cũ trong tủ kính nhiều hơn ảnh gia đình.', 'More office photos in the cabinet than family ones.'], S => ach(S, 'caocap')],
    ['tuong', ['Vị tướng tưới cây', 'The general who waters plants'], ['Hàng cây trước nhà thẳng tắp, cây nào cũng đứng nghiêm.', 'Every plant on the porch stands to attention.'], S => ach(S, 'tuong')],
    ['duongcung', ['Đi hết con đường ấy', 'To the end of that road'], ['Lần nào cũng định mai sẽ dừng. Rồi không còn ngày mai.', 'Always meant to stop tomorrow. Then there was no tomorrow.'], S => !!S.way],
    ['antich', ['Một lần vấp', 'One stumble'], ['Bản lý lịch có một dòng không xóa được, và nhiều dòng viết lại sau đó.', 'One line on the form could not be erased. Many more were written after it.'], S => !!(S.fl.record || S.fl.con)],
    ['bimat', ['Điều chưa kể', 'The untold part'], ['Có những việc chỉ bạn biết. Giờ thì không còn ai biết.', 'Some things only you knew. Now nobody does.'], S => !!S.sin && S.sin.l.length > 0],
    ['dangdo', ['Trang vở còn trắng', 'A notebook half blank'], ['Nét chữ đẹp, chỉ tiếc là ít trang.', 'Lovely handwriting, too few pages.'], S => S.age < 35],
    ['docdac', ['Người trúng độc đắc', 'Jackpot winner'], ['Một phần triệu. Người bán vé số vẫn kể lại.', 'One in a million. The ticket seller still tells the story.'], S => ach(S, 'docdac')],
    ['daigia', ['Đại gia kín tiếng', 'Quietly loaded'], ['Đi xe số, trả tiền mặt, không ai biết gì tới ngày chia tài sản.', 'Rode an old motorbike and paid in cash. Nobody knew until the will.'], S => SY.netWorth(S) > 60e9],
    ['chutich', ['Người đánh cồng', 'The one who rang the gong'], ['Đưa công ty lên sàn, vẫn ăn cơm bụi.', 'Took the company public and still ate at the street stall.'], S => ach(S, 'lensan')],
    ['doanhnhan', ['Chủ doanh nghiệp', 'Company founder'], ['Từng trả lương cho người khác trước khi trả cho mình.', 'Paid everyone else before paying yourself.'], S => ach(S, 'doanhnhan') || yrs(S, h => h.k === 'cty') >= 12],
    ['tgd', ['Người ngồi ghế cuối hành lang', 'The office at the end of the corridor'], ['Bắt đầu bằng việc pha trà, kết thúc bằng chữ ký cuối cùng.', 'Began by making the tea and ended with the final signature.'], S => ach(S, 'tgd')],
    ['dungdau', ['Người giữ chìa khóa cổng', 'Keeper of the front gate key'], ['Đến sớm nhất, về muộn nhất, thuộc tên cả bác bảo vệ lẫn con mèo.', 'First in, last out, and on first-name terms with the guard and the cat.'], S => ach(S, 'dungdau')],
    ['daibieu', ['Đại biểu của dân', "The people's deputy"], ['Vẫn giữ cuốn sổ ghi ý kiến cử tri, chữ nhỏ và dày.', 'Still keeps the notebook of voters\' complaints, in small dense writing.'], S => had(S, 'dep_q')],
    ['giaosu', ['Giáo sư', 'Professor'], ['Học trò đứng kín hai dãy ghế, có người bay về từ nửa vòng trái đất.', 'Former students filled two rows, some flown in from the far side of the world.'], S => ach(S, 'gs')],
    ['tiensi', ['Tiến sĩ của xóm', 'The street\'s own doctor of something'], ['Hàng xóm vẫn hỏi về bệnh đau lưng.', 'Neighbours still ask about their bad backs.'], S => ach(S, 'tiensi')],
    ['thaythuoc', ['Người trực đêm', 'Night-shift healer'], ['Hàng nghìn ca trực, và không một cái Tết trọn vẹn.', 'Thousands of shifts and not one full Tết at home.'], S => yrs(S, h => ['bs', 'dd', 'ds'].includes(h.u) || (occ(h) && ['doctor', 'dentist', 'nurse', 'pharmacist'].includes(occ(h).id))) >= 15],
    ['nhagiao', ['Người đưa đò', 'The ferryman teacher'], ['Ngày 20 tháng 11 nhà lại đầy hoa.', 'Every 20 November the house fills with flowers.'], S => yrs(S, h => /^gv/.test(h.u || '') || (occ(h) && ['private_teacher', 'english_teacher'].includes(occ(h).id))) >= 15],
    ['luclung', ['Người lính già', 'Old soldier'], ['Vẫn dậy lúc 5 giờ, chăn vẫn gấp vuông.', 'Still up at five, blanket still square.'], S => yrs(S, h => h.k === 'army' || h.k === 'police') >= 15],
    ['liemkhiet', ['Hai bàn tay sạch', 'Clean hands'], ['Trả lại nhiều phong bì tới mức người ta thôi gửi.', 'Returned so many envelopes that people stopped sending them.'], S => (S.fl.clean || 0) >= 8 && !S.fl.sins],
    ['congchuc', ['Công bộc', 'Civil servant for life'], ['Con dấu, chồng hồ sơ và phích nước, đủ một đời.', 'A stamp, a stack of files and a thermos: a whole life.'], S => yrs(S, h => h.k === 'civil') >= 18],
    ['quaydau', ['Người quay đầu', 'The one who turned back'], ['Từng rẽ sai, và tự đi bộ về.', 'Took a wrong turn, and walked all the way home.'], S => S.fl.wayout !== undefined && !S.fl.record && S.age >= 50],
    ['xaque', ['Người đi xa', 'The one who went abroad'], ['Tiền gửi về xây được nhà. Nhà có tiếng cười vọng qua điện thoại.', 'The money built a house. The laughter in it came by phone.'], S => (S.fl.abroadYrs || 0) >= 5],
    ['chuquan', ['Chủ quán đầu ngõ', 'Shopkeeper on the corner'], ['Nhớ mặt từng khách, nhớ cả nợ của từng khách.', 'Knew every face on the street, and every tab.'], S => yrs(S, h => h.k === 'hkd') >= 12],
    ['truongtho', ['Cụ cao tuổi nhất xóm', 'Oldest on the street'], ['Bí quyết: ngủ sớm, ăn ít mặn, không đọc bình luận.', 'The secret: early nights, less salt, no comment sections.'], S => S.age >= 95],
    ['congnghe', ['Dân công nghệ', 'Tech worker'], ['Con cháu vẫn gọi về hỏi mật khẩu wifi.', 'Grandchildren still call to ask for the wifi password.'], S => yrs(S, h => occ(h) && (occ(h).f || []).includes('it')) >= 15],
    ['nhayviec', ['Nhà vô địch nhảy việc', 'Job-hopping champion'], ['Thẻ nhân viên cũ đủ chơi một ván bài.', 'Enough old staff cards for a game of tiến lên.'], S => S.hist.length >= 8],
    ['mottrang', ['Một đời một nghề', 'One trade, one life'], ['Tay làm quen tới mức không cần nhìn.', 'Hands that no longer needed eyes.'], S => S.hist.some(h => ((h.z === null || h.z === undefined ? S.age : h.z) - h.a) >= 28)],
    ['dongcon', ['Mâm cơm đông người', 'A crowded dinner table'], ['Mỗi lần giỗ là một lần đếm lại cháu.', 'Every family gathering means counting the grandchildren again.'], S => kids(S) >= 3 || (S.fl.gk || 0) >= 4],
    ['nonan', ['Trả tới đồng cuối', 'Paying to the last'], ['Để lại cho đời một tấm lòng và vài hợp đồng vay.', 'Leaves behind a good heart and several loan contracts.'], S => SY.netWorth(S) < 0],
    ['tudo', ['Một mình cũng vui', 'Happily single'], ['Nồi cơm nhỏ, chiếc giường to, không phải xin phép ai.', 'Small rice cooker, big bed, no permission needed.'], S => !S.fl.weds && S.age >= 50],
    ['tutai', ['Một đời đủ đầy', 'A life with enough'], ['Có nhà, có người thương, có sổ hưu. Hàng xóm gọi thế là nhất.', 'A home, someone to love, a pension. The neighbours call that winning.'], S => ach(S, 'nha') && !!S.fl.weds && !!(S.ret && S.ret.pen)],
    ['tute', ['Một đời tử tế', 'A decent life'], ['Không lên báo, nhưng đám giỗ nào cũng có người nhắc.', 'Never in the papers, always mentioned at family dinners.'], () => true]
  ];
  SY.ENDINGS = E.map(e => ({ id: e[0], t: e[1], d: e[2] }));
  SY.ending = S => { const e = E.find(x => x[3](S)); return { id: e[0], t: e[1], d: e[2] }; };

  SY.ACH = {
    hsg: ['Giải học sinh giỏi quốc gia', 'National olympiad prize'], olyqt: ['Huy chương Olympic quốc tế', 'International olympiad medal'], olpsv: ['Giải Olympic sinh viên', 'Student olympiad prize'], icpc: ['Dự chung kết thế giới ICPC', 'ICPC World Finalist'], thukhoa: ['Tốt nghiệp loại xuất sắc', 'Graduated with highest honours'], tiensi: ['Bảo vệ luận án tiến sĩ', 'Earned a doctorate'], pgs: ['Phó giáo sư', 'Associate professor'], gs: ['Giáo sư', 'Professor'], truonglab: ['Trưởng phòng thí nghiệm', 'Head of a laboratory'], hocbong: ['Học bổng 100% học phí', 'A 100% tuition scholarship'],
    xuatngu: ['Hoàn thành nghĩa vụ quân sự', 'Completed military service'], congchuc: ['Đỗ công chức', 'Passed the civil service exam'], lanhdao: ['Giữ chức vụ lãnh đạo', 'Held a leadership post'], caocap: ['Cán bộ cấp cao', 'Reached the top tier of government'],
    daibieu: ['Trúng cử đại biểu', 'Elected as a deputy'], tuong: ['Lên hàm tướng', 'Promoted to general'], quanly: ['Lên quản lý', 'Became a manager'], giamdoc: ['Ngồi ghế giám đốc', 'Made director'], tgd: ['Tổng giám đốc', 'Chief executive'], dungdau: ['Đứng đầu một đơn vị công', 'Headed a public institution'], doanhnhan: ['Công ty vượt 30 tỷ doanh thu', 'Company revenue above 30bn'],
    noitiep: ['Nối tiếp một đời', 'Carried on the family'], nha: ['Mua được nhà', 'Bought a home'], docdac: ['Trúng giải đặc biệt', 'Won the lottery top prize'], ket_hon: ['Làm đám cưới', 'Held a wedding'], lambome: ['Lên chức bố mẹ', 'Became a parent'], ongba: ['Lên chức ông bà', 'Became a grandparent'], codong: ['Danh mục chứng khoán trên 10 tỷ', 'Share portfolio above 10bn'], chuoi: ['Mở năm chi nhánh', 'Opened five branches'], lensan: ['Đưa công ty lên sàn', 'Took a company public'], luonghuu: ['Cầm sổ hưu', 'Drew a pension']
  };

  /* ---------- describing where someone is in life ---------- */
  const X = SY.X, cap = p => p.map(s => s.charAt(0).toUpperCase() + s.slice(1));
  /* chức danh của một công việc đang làm */
  SY.jobTitle = function (j) {
    if (j.k === 'civil') return j.post ? SY.POST[j.post].t : SY.NG[j.ng].t;
    if (j.k === 'unit') { const u = SY.UNIT[j.u].t, a = j.ti ? SY.SCHT[j.ti] : u; if (j.ch) { const c = SY.chName(j.u, j.ch); return [a[0] + ', ' + c[0].toLowerCase(), a[1] + ', ' + c[1].toLowerCase()]; } return j.lab ? [a[0] + ', trưởng lab', a[1] + ', head of lab'] : a; }
    if (j.k === 'army' || j.k === 'police') { const q = j.cp ? SY.armsTitle(j) : null; return [SY.SQ[j.r][0] + (q ? ', ' + q[0] : ''), SY.SQ[j.r][1] + (q ? ', ' + q[1] : '')]; }
    const o = SY.D.occ[j.o]; return j.k === 'gig' ? [o.vi, o.en] : SY.corpTitle(o, j.lv || 0);
  };
  SY.jobPlace = j => j.n || cap(SY.empName(j));
  SY.uniName = d => { const u = SY.D.uni[d.u], m = u.maj[d.m]; return { u: [u.vi, u.en], m: [m.vi, m.en], sh: u.sh }; };
  /* một dòng về hiện tại, cho phần đầu trang */
  SY.nowLine = function (S) {
    const e = S.edu;
    if (S.jail && S.jail.w) return S.jail.w === 'camp' ? ['Bị giữ ở khu lừa đảo nước ngoài', 'Held in a scam compound abroad'] : ['Đang cai nghiện', 'In rehab'];
    if (S.jail) return ['Đang chấp hành án phạt tù', 'Serving a prison sentence'];
    if (S.sin && S.sin.run !== undefined) return ['Đang trốn truy nã', 'On the run'];
    if (SY.wayOut(S)) return ['Theo giang hồ', 'Running with a gang'];
    if (S.mil) return ['Đang làm nghĩa vụ quân sự', 'Doing military service'];
    if (S.abroad) return X('Đang làm việc ở {n}', 'Working in {n}', { n: SY.ABROAD[S.abroad.c].t });
    if (S.job) { const a = SY.jobTitle(S.job), b = SY.jobPlace(S.job); return [a[0] + ' · ' + b[0], a[1] + ' · ' + b[1]]; }
    if (S.biz) { const t = SY.bizName(S.biz); return X('Chủ {t}', 'Owner, {t}', { t: SY.low(t) }); }
    if (e.uni) { const n = SY.uniName(e.uni); return [n.m[0] + ' · ' + n.u[0], n.m[1] + ' · ' + n.u[1]]; }
    if (e.voc) return [e.voc.n[0] + ' · ' + e.voc.sn[0], e.voc.n[1] + ' · ' + e.voc.sn[1]];
    if (S.age < 3) return ['Ở nhà với gia đình', 'At home with the family']; if (S.age < 6) return ['Học mầm non', 'At nursery school'];
    if (e.grade) return e.hs && e.lv === 'high' ? X('Lớp {g}{c} · {s}', 'Grade {g}{c} · {s}', { g: e.grade, c: e.cl ? [' ' + SY.clName(e.cl)[0], ', ' + SY.SPEC[e.cl].n[1]] : '', s: cap(e.hs) }) : X('Học sinh lớp {g}', 'Grade {g} pupil', { g: e.grade });
    if (S.ret) return S.ret.pen ? ['Hưu trí', 'Retired'] : ['Nghỉ làm', 'No longer working'];
    if (S.age <= 18 && S.edu.exam) return ['Vừa học xong lớp 12', 'Just finished grade 12'];
    return ['Chưa có việc làm', 'Not working'];
  };
  /* một dòng trong quá trình công tác */
  SY.histLine = function (h) {
    if (h.k === 'civil') return [['Công chức', 'Civil servant'], h.n];
    if (h.k === 'unit') return [SY.UNIT[h.u].t, h.n];
    if (h.k === 'army' || h.k === 'police') return [['Sĩ quan', 'Officer'], h.n];
    if (h.k === 'abroad') return [['Lao động ngoài nước', 'Worker abroad'], SY.ABROAD[h.c].t];
    if (h.k === 'hkd' || h.k === 'cty') return [['Chủ cơ sở', 'Owner'], (h.k === 'hkd' ? SY.BIZ : SY.CO)[h.b].t];
    const o = SY.D.occ[h.o]; return [[o.vi, o.en], cap(SY.empName(h))];
  };
  const mapj = (a, k) => a.map(x => x[k]).join('; ') || ['Không', 'None'][k];
  /* các dòng của bản sơ yếu lý lịch: [nhãn, nội dung], mỗi ô là một cặp Việt Anh */
  SY.formLines = function (S) {
    const P = SY.D.prov[S.me.bp], R = [], M = SY.M, add = (vi, en, v) => R.push([[vi, en], v]), names = f => S.rel.filter(f).map(r => r.n).join(', '), pa = k => { const n = names(r => r.role === k); return n ? [n, n] : ['Không ghi', 'Not recorded']; };
    add('Họ và tên', 'Full name', [S.me.n, S.me.n]);
    add('Giới tính', 'Sex', S.me.sex === 'M' ? ['Nam', 'Male'] : ['Nữ', 'Female']);
    add('Sinh năm, mất năm', 'Born, died', S.alive ? [String(S.year - S.age), String(S.year - S.age)] : X('{a} đến {b}, thọ {n} tuổi', '{a} to {b}, aged {n}', { a: S.year - S.age, b: S.year, n: S.age }));
    add('Nơi sinh', 'Place of birth', [(S.me.com ? S.me.com + ', ' : '') + P.vi, (S.me.com ? S.me.com + ', ' : '') + P.en]);
    add('Cha', 'Father', pa('father')); add('Mẹ', 'Mother', pa('mother'));
    const E = []; if (S.edu.hs) E.push(S.edu.cl ? X('{h}, {c}', '{h}, {c}', { h: cap(S.edu.hs), c: SY.clName(S.edu.cl) }) : cap(S.edu.hs));
    for (const d of S.edu.deg) { const t = SY.degName(d); if (d.u !== undefined && d.m !== undefined && d.lv === 'dh') { const n = SY.uniName(d); E.push([`${t[0]} ngành ${n.m[0]}, ${n.u[0]}, loại ${d.xl[0].toLowerCase()} (GPA ${SY.num(d.gpa, 2)[0]})`, `${t[1]} in ${n.m[1]}, ${n.u[1]}, ${d.xl[1].toLowerCase()} (GPA ${d.gpa})`]); } else E.push(d.n && d.sn ? [`${t[0]} ngành ${d.n[0]}, ${d.sn[0]}`, `${t[1]} in ${d.n[1]}, ${d.sn[1]}`] : t); }
    add('Trình độ, trường lớp', 'Education', [mapj(E, 0), mapj(E, 1)]);
    const H = S.hist.map(h => { const l = SY.histLine(h), z = h.z === null || h.z === undefined ? S.age : h.z; return [0, 1].map(k => `${h.a}-${z} ${['tuổi', 'yrs'][k]}: ${l[0][k]}, ${l[1][k]}`); });
    add('Quá trình công tác', 'Work history', [mapj(H, 0), mapj(H, 1)]);
    if (S.posts.length) { const Q = S.posts.map(p => [0, 1].map(k => (p.t || SY.POST[p.k].t)[k] + (k ? ` (age ${p.a})` : ` (${p.a} tuổi)`))); add('Chức vụ', 'Posts held', [mapj(Q, 0), mapj(Q, 1)]); }
    const sp = names(r => r.role === 'spouse'), ch = names(r => r.role === 'child');
    add('Vợ hoặc chồng', 'Spouse', sp ? [sp, sp] : S.fl.weds ? ['Đã ly hôn', 'Divorced'] : ['Không', 'None']);
    add('Con', 'Children', ch ? [ch, ch] : ['Không', 'None']);
    if (S.party && S.party.st === 'ct') add('Ngày vào Đảng', 'Joined the Party', X('năm {a} tuổi', 'at {a}', { a: S.party.a }));
    add('Tổng thu nhập cả đời', 'Lifetime earnings', M(S.tot.gross)); add('Tổng thuế đã nộp', 'Lifetime tax paid', M(S.tot.tax)); add('Tổng bảo hiểm đã đóng', 'Lifetime insurance paid', M(S.tot.ins)); if (S.tot.pens) add('Lương hưu, trợ cấp đã nhận', 'Pensions received', M(S.tot.pens));
    add('Tài sản để lại', 'Estate', M(SY.netWorth(S))); if (S.gen > 1) add('Đời thứ', 'Generation', [String(S.gen), String(S.gen)]);
    add('Kỷ luật, án tích', 'Discipline, criminal record', S.fl.record ? ['Có', 'Yes'] : S.fl.con ? ['Đã được xóa án tích', 'Record cleared'] : S.fl.dismissed ? ['Từng bị buộc thôi việc', 'Once dismissed'] : ['Không', 'None']);
    if (S.cause) add('Lý do kết thúc hồ sơ', 'Reason file closed', cap(S.cause));
    return R;
  };
  SY.FORMNOTE = ['Trò chơi mô phỏng, không phải giấy tờ thật', 'A simulation game, not a real document'];
  SY.formText = function (S, k) {
    const e = SY.ending(S); return ['SƠ YẾU LÝ LỊCH', ...SY.formLines(S).map(l => l[0][k] + ': ' + l[1][k]), ['Danh hiệu: ', 'Title: '][k] + e.t[k] + '. ' + e.d[k], ['Điểm cuộc đời: ', 'Life score: '][k] + SY.score(S).n + '/1000', ...(SY.lesson(S) ? [SY.lesson(S)[k]] : []), '', SY.FORMNOTE[k]].join('\n');
  };
})(globalThis.SY = globalThis.SY || {});
