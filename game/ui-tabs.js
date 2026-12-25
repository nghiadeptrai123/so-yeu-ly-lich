/* Sơ Yếu Lý Lịch: the four tabs and the boards behind them. */
(function (SY) {
  'use strict';
  const UI = SY.ui, P = UI.panels, on = UI.on, { t, L, m, n1, pc, ic, at, btn, seg, esc, sheet, head } = UI, { X, M, LAW, law } = SY;
  const kv = r => `<dl class="kv">${r.filter(Boolean).map(([a, b, c]) => b === undefined ? `<dt class="hd">${a}</dt>` : `<dt class="${c || ''}">${a}</dt><dd class="${c || ''}">${b}</dd>`).join('')}</dl>`;
  const box = (h, b) => `<section class="box">${h ? `<h3>${h}</h3>` : ''}${b}</section>`;
  const link = (id, l, sub, r) => `<button type="button" class="opt row" ${at('open', id)}><span>${l}${sub ? `<small>${sub}</small>` : ''}</span>${r ? `<span class="r">${r}</span>` : ''}</button>`;
  const EST = () => `<span class="tag warn">${L('ước tính', 'estimate')}</span>`;
  const bar = (v, c) => `<i class="bar" style="--c:${c || 'var(--ink)'}"><i style="width:${Math.max(0, Math.min(100, Math.round(v)))}%"></i></i>`;
  const check = c => `<li>${c.ok ? `<span class="ok">${ic('ok')}</span>` : `<span class="bad">${ic('no')}</span>`}<span>${t(c.t)}<span class="mut sm"> ${c.ok ? L('(đạt)', '(met)') : L('(chưa đạt)', '(not met)')}</span></span></li>`;
  Object.assign(UI, { kv, box, link, EST, barOf: bar, check });

  /* ---------- school and work ---------- */
  P.work = function (S) {
    const e = S.edu, j = S.job, h = [];
    if (S.age >= 6) h.push(box(L('Mức nỗ lực', 'Effort'), seg('eff', [[0, L('Thong thả', 'Easy')], [1, L('Vừa sức', 'Steady')], [2, L('Hết mình', 'All out')]], S.eff) + `<p class="sm mut">${L('Hết mình thì điểm và kết quả công việc tốt hơn, tinh thần kém đi.', 'All out brings better marks and reviews, and lower spirits.')}</p>`));
    if (e.grade) h.push(box(t(SY.nowLine(S)), (e.hb.length ? `<p>${L('Điểm trung bình các năm: ', 'Yearly averages: ')}<span class="num">${e.hb.slice(-6).map(v => n1(v)).join(' · ')}</span></p>` : '') + (e.subs ? `<p>${L('Môn thi: ', 'Exam subjects: ')}${['toan', 'van', ...e.subs].map(s => t(SY.SUBJ[s])).join(', ')}</p>` : '') + (S.fl.ielts ? `<p>IELTS ${n1(S.fl.ielts)}</p>` : '')));
    if (e.uni) {
      const u = e.uni, n = SY.uniName(u), mj = SY.D.uni[u.u].maj[u.m];
      h.push(box(t(n.m), `<p class="mut">${t(n.u)}</p>` + kv([[L('Năm học', 'Year'), `${u.y + 1}/${u.len}`], u.gs.length && ['GPA', n1(SY.gpa(u), 2) + '/4'], [L('Học phí một năm', 'Tuition per year'), u.free ? L('Miễn', 'Free') : m(SY.tuit(mj) || 25e6) + (mj.te || !mj.t ? ' ' + EST() : '')], [L('Tổng chi phí một năm', 'Total cost per year'), m(SY.uniCost(S))], [L('Nhà lo được khoảng', 'Your family can cover'), m(SY.famCap(S))]]) + `<p class="h3">${L('Làm thêm', 'Part-time work')}</p>` + seg('pt', [[0, L('Không', 'None')], [1, L('12 giờ/tuần', '12 h/week')], [2, L('22 giờ/tuần', '22 h/week')]], u.pt)));
    }
    if (e.voc) h.push(box(t(e.voc.n), `<p class="mut">${t(e.voc.sn)}</p><p>${L('Năm ', 'Year ')}${e.voc.y + 1}/${e.voc.len}</p>`));
    if (e.pg) h.push(box(e.pg.lv === 'ts' ? L('Nghiên cứu sinh tiến sĩ', 'Doctoral study') : L('Học thạc sĩ', "Master's study"), `<p>${L('Đã học ', 'Done ')}${e.pg.y}/${e.pg.len} ${L('năm', 'years')}</p>`));
    if (j) h.push(jobBox(S, j));
    if (S.biz) h.push(bizBox(S));
    if (S.ret) h.push(box(L('Hưu trí', 'Retirement'), S.ret.pen ? kv([[L('Lương hưu một tháng', 'Monthly pension'), m(S.ret.pen)], [L('Tỷ lệ hưởng', 'Rate'), pc(S.ret.rate)], [L('Bình quân lương đóng', 'Average insured salary'), m(S.ret.avg)], [L('Số năm đóng', 'Years paid in'), S.ret.y]]) : `<p>${L('Bạn không có lương hưu. Từ 75 tuổi có trợ cấp hưu trí xã hội 540.000 đ một tháng.', 'You have no pension. A social pension of 540,000 a month starts at 75.')}</p>`));
    if (SY.canWork(S) && !S.ret && S.age >= 15) h.push(`<p class="h3">${L('Tìm việc', 'Find work')}</p>` + link('jobs|emp', L('Bảng tuyển dụng doanh nghiệp', 'Company job board'), L('Lương trước thuế, thực nhận và khả năng trúng tuyển', 'Gross pay, take-home and your odds')) + (S.age >= 18 ? link('jobs|unit', L('Viên chức: trường học, bệnh viện, viện, báo đài', 'Public units: schools, hospitals, institutes, media')) + link('jobs|civil', L('Thi công chức', 'Civil service exam'), L('Vòng 1 trắc nghiệm, vòng 2 chuyên môn', 'Round 1 multiple choice, round 2 specialist')) + link('biz', L('Mở kinh doanh', 'Start a business'), L('Hộ kinh doanh hoặc công ty', 'Household business or company')) + link('abroad', L('Đi làm việc ở nước ngoài', 'Work abroad'), L('Nhật Bản, Hàn Quốc, Đài Loan, Đức', 'Japan, South Korea, Taiwan, Germany')) : ''));
    if (S.age >= 18 && !S.ret) { const c = SY.pensionCalc(S); h.push(box(L('Bảo hiểm xã hội', 'Social insurance'), kv([[L('Số năm đã đóng', 'Years paid in'), n1(S.si.y)], [L('Bình quân lương đóng', 'Average insured salary'), m(c.avg)], [L('Tuổi nghỉ hưu', 'Retirement age'), LAW.retire[S.me.sex]]]) + `<p class="sm mut">${c.y >= 15 ? L('Nếu nghỉ hưu với số năm này: khoảng ', 'Retiring with these years would give about ') + m(c.pen) + L(' một tháng.', ' a month.') : L('Cần ít nhất 15 năm để có lương hưu.', 'You need at least 15 years for a pension.')}</p>`)); }
    if (e.deg.length || e.exam) h.push(box(L('Bằng cấp', 'Qualifications'), `<ul class="list">${e.deg.map(d => { const a = d.lv === 'dh' && d.u !== undefined ? SY.uniName(d) : null; return `<li><b>${t(SY.degName(d))}${a ? ' · ' + t(a.m) : d.n ? ' · ' + t(d.n) : ''}</b><p class="sm mut">${a ? t(a.u) + ' · ' + t(d.xl) + ' · GPA ' + n1(d.gpa, 2) : t(d.sn)}</p></li>`; }).join('')}${e.exam ? `<li>${L('Tốt nghiệp THPT', 'High school diploma')}: ${e.exam.pass ? L('đạt', 'passed') : L('chưa đạt', 'not passed')}</li>` : ''}</ul>`));
    if (!h.length) h.push(`<p>${L('Bạn chưa đến tuổi đi học. Ăn, ngủ, tập đi.', 'You are too young for school. Eat, sleep, learn to walk.')}</p>`);
    return sheet(head(L('Học và việc', 'School and work')) + `<div class="in">${h.join('')}</div>`, 1);
  };
  function jobBox(S, j) {
    const p = SY.payOf(S), s = law.payslip(p.p), st = SY.G(S).state() && (j.k !== 'unit' || j.hs !== undefined), r = [[L('Lương trước thuế', 'Gross pay'), m(s.gross)], [L('Thực nhận', 'Take-home'), m(s.net)], [L('Thưởng cả năm (ước tính)', 'Yearly bonus (estimate)'), m(p.bonus)], [L('Năm trong nghề', 'Years here'), j.y]];
    if (j.k === 'civil') r.push([L('Ngạch, bậc, hệ số', 'Rank, step, coefficient'), `${t([SY.NG[j.ng].t[0], SY.NG[j.ng].t[0]])}, ${j.bac}, ${n1(SY.hsOf(j), 2)}`], [L('Lý luận chính trị', 'Political theory'), t(SY.POL[S.pol])]);
    if (j.k === 'unit') r.push([L('Hạng, bậc, hệ số', 'Grade, step, coefficient'), `${['I', 'II', 'III'][j.hang - 1]}, ${j.bac}, ${n1(SY.hsOf(j), 2)}`]);
    if (j.k === 'army' || j.k === 'police') r.push([L('Hạn tuổi theo quân hàm', 'Age limit for the rank'), SY.SQAGE[j.k][S.me.sex][j.r]]);
    if (st && (j.rate || []).length) r.push([L('Xếp loại gần nhất', 'Latest rating'), t(SY.RATE[j.rate[j.rate.length - 1]])]);
    return box(t(SY.jobTitle(j)), `<p class="mut">${t(SY.jobPlace(j))} · ${t(SY.KIND[j.k])}</p>` + kv(r) + `<div><p class="sm">${L('Kết quả công việc', 'Performance')} <b class="num">${Math.round(j.perf === undefined ? 55 : j.perf)}</b></p>${bar(j.perf === undefined ? 55 : j.perf)}</div><div class="btns">${btn('open', 'slip', L('Phiếu lương', 'Payslip'), 'alt s')}${j.k === 'civil' ? btn('open', 'ladder', L('Đường thăng tiến', 'Leadership ladder'), 'alt s') : ''}${['army', 'police'].includes(j.k) ? '' : btn('open', 'resign', L('Nghỉ việc', 'Resign'), 'alt s')}</div>`);
  }
  P.resign = S => sheet(head(L('Nghỉ việc?', 'Resign?'), 1) + `<div class="in"><p>${S.job && !['civil'].includes(S.job.k) && S.si.un >= 12 ? L('Bạn đủ điều kiện hưởng trợ cấp thất nghiệp.', 'You qualify for unemployment benefit.') : L('Bạn không được trợ cấp thất nghiệp.', 'You will not get unemployment benefit.')}</p></div><div class="foot">${btn('resign', undefined, L('Nộp đơn', 'Hand in the letter'), 'red w')}${btn('back', undefined, L('Ở lại', 'Stay'), 'alt w')}</div>`);
  on.resign = () => { const S = UI.S; SY.leaveJob(S, 'quit'); const x = ['Bạn nộp đơn xin nghỉ, trả lại thẻ ra vào và chậu cây trên bàn.', 'You resign and hand back your access card and the desk plant.']; SY.log(S, x, 'work'); UI.pan = { id: 'work' }; UI.did({ t: x }); };
  function bizBox(S) {
    const b = S.biz, T = (b.k === 'hkd' ? SY.BIZ : SY.CO)[b.i], l = b.last;
    return box(t(T.t), `<p class="mut">${b.k === 'hkd' ? L('Hộ kinh doanh', 'Household business') : L('Công ty', 'Company')}</p>` + (l ? kv([[L('Doanh thu năm qua', 'Revenue last year'), m(l.rev)], [L('Lãi trước thuế', 'Profit before tax'), m(l.profit)], [L('Thuế', 'Tax'), m(l.tax)], [L('Bảo hiểm', 'Insurance'), m(l.si)], [L('Còn lại', 'Left over'), m(l.net), 'tot']]) : `<p>${L('Vừa mở, chưa có số liệu.', 'Just opened, no figures yet.')}</p>`) + `<div><p class="sm">${L('Sức khỏe của cơ sở', 'Business health')} <b>${Math.round(b.q)}</b></p>${bar(b.q)}</div>` + btn('sellbiz', undefined, L('Sang nhượng, thu về khoảng ', 'Sell for about ') + m(b.val), 'alt s'));
  }
  on.eff = v => { UI.S.eff = +v; UI.save(); UI.draw(); }; on.pt = v => { UI.S.edu.uni.pt = +v; UI.save(); UI.draw(); };
  on.sellbiz = () => { SY.sellBiz(UI.S); UI.did({ t: lastLog() }); };
  const lastLog = () => { const l = UI.S.log[UI.S.log.length - 1].i; return l.length ? l[l.length - 1].t : null; };
  UI.lastLog = lastLog;

  /* ---------- job boards ---------- */
  P.jobs = function (S, tab) {
    let b = '';
    const place = i => esc(UI.k ? SY.D.prov[i].en : SY.D.prov[i].vi);
    if (tab === 'emp') {
      const l = SY.makeBoard(S);
      b = l.length ? `<ul class="list">${l.map((x, i) => { const o = SY.D.occ[x.o], s = law.payslip({ si: x.gross, zone: SY.D.prov[x.prov].zone, deps: SY.deps(S) }), e = SY.empName(x); return `<li><div class="item"><div class="g"><b>${t([o.vi, o.en])}</b> <span class="tag">${t(SY.lvName(o, x.lv))}</span><p>${t([e[0].charAt(0).toUpperCase() + e[0].slice(1), e[1].charAt(0).toUpperCase() + e[1].slice(1)])} · ${place(x.prov)}${x.e !== null ? ' · ' + t(SY.KIND[x.k]) : ''}</p><p style="color:var(--text)"><b class="num">${m(x.gross)}</b> ${L('trước thuế', 'gross')}, ${L('thực nhận', 'take-home')} <b class="num">${m(o.gig ? x.gross : s.net)}</b> ${x.est ? EST() : ''}</p><p>${L('Khả năng trúng tuyển ', 'Odds ')}<b>${pc(SY.jobOdds(S, x))}</b></p></div>${btn('apply', i, x.done ? L('Đã nộp', 'Sent') : L('Nộp', 'Apply'), 's' + (x.done ? ' alt' : ''), x.done)}</div></li>`; }).join('')}</ul>` : `<p>${L('Chưa có việc nào hợp với bạn lúc này.', 'Nothing fits you right now.')}</p>`;
      b = `<p class="sm mut" style="margin-bottom:6px">${L('Bảng thay đổi mỗi năm. Lương dựa trên khảo sát tuyển dụng theo nghề, chỉnh theo nơi làm và uy tín công ty; đây không phải mức công ty công bố.', 'The board changes yearly. Pay comes from salary surveys by occupation, adjusted for location and company reputation. It is not a figure published by the company.')}</p>` + b;
    } else if (tab === 'unit') {
      const l = SY.unitBoard(S);
      b = l.length ? `<ul class="list">${l.map((x, i) => `<li><div class="item"><div class="g"><b>${t(SY.UNIT[x.u].t)}</b><p>${t(x.n)}</p><p>${L('Khả năng trúng tuyển ', 'Odds ')}<b>${pc(SY.unitOdds(S, x))}</b></p></div>${btn('unit', i, x.done ? L('Đã nộp', 'Sent') : L('Nộp', 'Apply'), 's' + (x.done ? ' alt' : ''), x.done)}</div></li>`).join('')}</ul>` : `<p>${L('Không có vị trí phù hợp. Giáo viên cần bằng sư phạm hoặc chứng chỉ sư phạm; bệnh viện cần bằng y, dược, điều dưỡng; giảng viên cần thạc sĩ.', 'No suitable opening. Teachers need a teaching degree or certificate; hospitals need medicine, pharmacy or nursing; lecturers need a master\'s.')}</p>`;
    } else {
      const l = SY.civilBoard(S);
      b = `<p class="sm mut" style="margin-bottom:6px">${L('Tỷ lệ chọi và chỉ tiêu là ước tính.', 'Applicant ratios and numbers of posts are estimates.')}</p>` + (l.length ? `<ul class="list">${l.map((x, i) => `<li><div class="item"><div class="g"><b>${t(x.n)}</b> <span class="tag">${t(SY.CIVLV[x.lv])}</span><p>${place(x.prov)} · ${L('chỉ tiêu', 'posts')} ${x.slots} · ${L('1 chọi', '1 in')} ${x.ratio}</p></div>${btn('civil', i, x.done ? L('Đã thi', 'Taken') : L('Dự thi', 'Sit it'), 's' + (x.done ? ' alt' : ''), x.done)}</div></li>`).join('')}</ul>` : `<p>${S.fl.record ? L('Người có án tích không được dự tuyển công chức.', 'People with a criminal record cannot apply.') : L('Cần bằng đại học đúng ngành với cơ quan tuyển.', 'You need a degree in a field the agency recruits.')}</p>`);
    }
    return sheet(head(L('Tìm việc', 'Find work'), 1) + `<div class="in">${seg('jtab', [['emp', L('Doanh nghiệp', 'Companies')], ['unit', L('Viên chức', 'Public units')], ['civil', L('Công chức', 'Civil service')]], tab)}<div style="height:14px"></div>${b}</div>`, 1);
  };
  on.jtab = v => { UI.pan.v = v; UI.draw(); };
  const hired = r => { if (r && r.ok) { UI.pan = { id: 'work' }; } UI.did(r); };
  on.apply = v => hired(SY.applyJob(UI.S, +v)); on.unit = v => hired(SY.applyUnit(UI.S, +v));
  on.civil = v => { UI.quiz = null; if (SY.startCivil(UI.S, +v)) { UI.save(); UI.draw(); } };

  P.biz = function (S) {
    const row = k => SY.bizList(S, k).map(x => `<button type="button" class="opt row" ${at('openbiz', k + ',' + x.i)}${x.why.length ? ' disabled' : ''}><span>${t(x.t.t)}<small>${L('Vốn ', 'Capital ')}${m(x.cap)}${k === 'hkd' ? (x.t.farm ? L(' · nông nghiệp', ' · farming') : ` · ${L('GTGT', 'VAT')} ${n1(x.t.vat * 100)}%, ${L('TNCN', 'income tax')} ${n1(x.t.pit * 100)}%`) : ''}${x.why.length ? '<br>' + x.why.map(t).join('; ') : ''}</small></span></button>`).join('');
    return sheet(head(L('Mở kinh doanh', 'Start a business'), 1) + `<div class="in"><p>${L('Bạn sẽ nghỉ việc đang làm. Thiếu vốn thì vay thêm. Khả năng lỗ là thật.', 'You leave your current job. Any gap in capital is borrowed. Losses are real.')}</p><p class="h3">${L('Hộ kinh doanh', 'Household business')}</p><p class="sm mut">${L('Doanh thu tới 1 tỷ một năm không phải nộp thuế GTGT và TNCN.', 'No VAT or income tax on revenue up to 1bn a year.')}</p>${row('hkd')}<p class="h3">${L('Công ty', 'Company')}</p><p class="sm mut">${L('Thuế thu nhập doanh nghiệp 15%, 17% hoặc 20% theo doanh thu. Vốn, doanh thu, tỷ lệ đóng cửa là ước tính.', 'Corporate tax of 15%, 17% or 20% depending on revenue. Capital, revenue and failure rates are estimates.')}</p>${row('cty')}</div>`, 1);
  };
  on.openbiz = v => { const [k, i] = v.split(','); SY.openBiz(UI.S, k, +i); UI.pan = { id: 'work' }; UI.did({ t: lastLog() }); };
  P.abroad = S => sheet(head(L('Làm việc ở nước ngoài', 'Work abroad'), 1) + `<div class="in">${SY.abroadList(S).map(x => box(t(x.D.t), `<p class="mut">${t(x.D.pg)}</p>` + kv([[L('Thu nhập một tháng', 'Monthly pay'), m(x.D.pay)], [L('Hợp đồng', 'Contract'), x.D.yrs + L(' năm', ' years')], [L('Chi phí trước khi đi', 'Cost before leaving'), m(x.D.fee)], x.D.dep && [L('Ký quỹ, được trả lại', 'Deposit, refunded'), m(x.D.dep)], x.D.bonus && [L('Nhận khi về nước', 'Paid on return'), m(x.D.bonus)], [L('Tuổi', 'Age'), `${x.D.min}-${x.D.max}`], [L('Khả năng trúng tuyển', 'Odds'), pc(x.p)]]) + (x.why.length ? `<p class="sm bad">${x.why.map(t).join('; ')}</p>` : '') + btn('abroad', x.c, L('Nộp hồ sơ', 'Apply'), 's w', x.why.length)) ).join('')}<p class="sm mut">${L('Thu nhập quy đổi theo tỷ giá ước tính. Khả năng trúng tuyển là thông số trò chơi.', 'Pay is converted at estimated exchange rates. Odds are a game setting.')}</p></div>`, 1);
  on.abroad = v => { const r = SY.applyAbroad(UI.S, v); hired(r); };

  /* ---------- leadership ladder ---------- */
  P.ladder = function (S) {
    const j = S.job; if (!j || j.k !== 'civil') { UI.pan = { id: 'work' }; return P.work(S); }
    return sheet(head(L('Đường thăng tiến', 'Leadership ladder'), 1) + `<div class="in">${box(t(SY.jobTitle(j)), kv([[L('Cấp', 'Level'), t(SY.CIVLV[j.lv])], [L('Năm trong ngành nhà nước', 'Years in the civil service'), S.xp._civ || 0], [L('Đảng viên', 'Party member'), S.party && S.party.st === 'ct' ? L('Chính thức', 'Full') : S.party && S.party.st === 'db' ? L('Dự bị', 'Probationary') : L('Chưa', 'No')], [L('Mức quy hoạch', 'Succession plan level'), j.plan || 0]]))}
      ${SY.civilActs(S).map(a => `<button type="button" class="opt" ${at('docivil', a.id)}${a.off ? ' disabled' : ''}>${t(a.l)}<small>${t(a.s)}</small></button>`).join('')}
      ${SY.nextPosts(S).map(n => `<div style="height:16px"></div>` + box(t(n.p.t), `<p class="sm mut">${t(SY.CIVLV[n.p.lv])} · ${t(n.p.by)}</p><ul class="check">${n.c.map(check).join('')}</ul><p class="sm">${n.c.every(c => c.ok) ? L('Đủ điều kiện. Khả năng có chỗ trống và được chọn mỗi năm: khoảng ', 'All met. Chance of a vacancy and being chosen each year: about ') + pc(SY.postChance(S, n.k)) + L(' (thông số trò chơi).', ' (game setting).') : L('Đủ mọi điều kiện thì mới được xét.', 'All conditions must be met before you are considered.')}</p>${n.p.asm ? `<p class="sm warn">${L('Nghị định 334/2025 không quy định riêng chức danh này: điều kiện ở đây là giả định.', 'Decree 334/2025 has no separate standard for this post: these conditions are an assumption.')}</p>` : ''}`)).join('') || `<p class="h3">${L('Bạn đã ở nấc cao nhất.', 'You are on the top rung.')}</p>`}
      ${btn('src', '334', L('Xem căn cứ', 'See the legal basis'), 'alt s')}</div>`, 1);
  };
  on.docivil = v => UI.did(SY.doCivil(UI.S, v));

  /* ---------- assets ---------- */
  P.money = function (S) {
    if (S.age < 18) return sheet(head(L('Tài sản', 'Assets')) + `<div class="in">${box(L('Tiền tiết kiệm', 'Savings'), `<p class="score">${m(S.cash)}</p><p class="mut">${L('Phần lớn đang do mẹ giữ hộ.', 'Mum is looking after most of it.')}</p>`)}<p>${L('Đủ 18 tuổi bạn mới tự mở sổ tiết kiệm, mua xe, mua nhà được.', 'From 18 you can open deposits and buy vehicles or a home.')}</p></div>`);
    const c = S.led && S.led.c, li = S.led;
    return sheet(head(L('Tài sản', 'Assets')) + `<div class="in">${box(L('Tài sản ròng', 'Net worth'), `<p class="score num">${m(SY.netWorth(S))}</p>` + kv([[L('Tiền mặt', 'Cash'), m(S.cash)], [L('Thu nhập cả nhà một tháng, sau thuế', 'Household take-home per month'), m(SY.hhNet(S))], c && [L('Chi tiêu năm qua', 'Spending last year')], c && [L('Ăn ở, đi lại', 'Living costs'), m(c.live), 'sub'], c && c.rent && [L('Thuê nhà', 'Rent'), m(c.rent), 'sub'], c && c.kids && [L('Nuôi con', 'Children'), m(c.kids), 'sub'], c && c.sup && [L('Gửi bố mẹ', 'Support for parents'), m(c.sup), 'sub'], c && c.veh && [L('Xăng xe, bảo dưỡng', 'Vehicle costs'), m(c.veh), 'sub'], c && li.out - c.total > 0 && [L('Trả nợ', 'Loan payments'), m(li.out - c.total), 'sub']]))}
      ${box(L('Mức sống', 'Standard of living'), seg('life', [[1, L('Tằn tiện', 'Frugal')], [2, L('Vừa phải', 'Moderate')], [3, L('Thoải mái', 'Comfortable')]], S.life) + `<p class="sm mut">${L('Chi phí sinh hoạt là ước tính theo nơi ở.', 'Living costs are estimates by location.')}</p>`)}
      ${box(L('Để dành và đầu tư', 'Saving and investing'), ['dep', 'stock', 'gold'].map(k => `<div><p><b>${t(SY.INV[k])}</b> <span class="num" style="float:right">${m(S.inv[k])}</span></p><p class="sm mut">${k === 'dep' ? L('Lãi 5,69% một năm, trừ lạm phát 3,5%', '5.69% a year, less 3.5% inflation') : k === 'stock' ? L('Trung bình khoảng +5% một năm sau lạm phát, biến động mạnh', 'About +5% a year after inflation, very bumpy') : L('Trung bình khoảng +3% một năm sau lạm phát (ước tính)', 'About +3% a year after inflation (estimate)')}</p><div class="btns two" style="margin-top:6px">${[25, 100].map(p => btn('inv', k + ',' + p, L('Gửi ', 'Put in ') + p + '%', 'alt s', S.cash < 1e6)).join('')}${[-25, -100].map(p => btn('inv', k + ',' + p, L('Rút ', 'Take out ') + -p + '%', 'alt s', S.inv[k] < 1e5)).join('')}</div></div>`).join(''))}
      ${S.loans.length ? box(L('Khoản vay', 'Loans'), `<ul class="list">${S.loans.map((l, i) => `<li><div class="item"><div class="g"><b>${t(SY.LOAN[l.k])}</b><p>${L('Còn ', 'Owed ')}${m(l.bal)} · ${l.yrs} ${L('năm', 'years')} · ${L('mỗi tháng', 'monthly')} ${m(law.annuity(l.bal, l.rate, Math.max(1, l.yrs)) / 12)}</p><p>${L('Lãi thực ', 'Real rate ')}${n1(l.rate * 100)}%</p></div>${btn('repay', i, L('Trả bớt', 'Repay'), 'alt s', S.cash < 1e6)}</div></li>`).join('')}</ul>`) : ''}
      ${box(L('Xe và nhà đất', 'Vehicles and property'), S.assets.length ? `<ul class="list">${S.assets.map((a, i) => { const s = SY.saleOf(S, i); return `<li><div class="item"><div class="g"><b>${t(a.n)}</b><p>${L('Giá hiện tại ', 'Worth ')}${m(a.v)}${a.p !== undefined ? ' · ' + (a.z !== undefined ? t(SY.zoneName(a.p, a.z)) + ', ' : '') + esc(UI.k ? SY.D.prov[a.p].en : SY.D.prov[a.p].vi) : ''}</p><p>${s.off ? t(s.off) : s.tax ? L('Bán nộp thuế ', 'Tax on sale ') + m(s.tax) : s.free ? L('Bán được miễn thuế (nhà, đất duy nhất)', 'Tax free on sale (only property)') : ''}</p></div>${btn('sell', i, L('Bán', 'Sell'), 'alt s', !!s.off)}</div></li>`; }).join('')}</ul>` : `<p>${L('Bạn chưa có xe hay nhà.', 'You own no vehicle or home yet.')}</p>`)}
      ${btn('open', 'shop', L('Mua xe, mua nhà đất', 'Buy a vehicle or property'), 'w')}</div>`, 1);
  };
  on.life = v => { UI.S.life = +v; UI.save(); UI.draw(); };
  on.inv = v => { const [k, p] = v.split(','), S = UI.S, r = SY.invest(S, k, p > 0 ? Math.floor(S.cash * p / 100) : Math.ceil(S.inv[k] * p / 100)); UI.did(r && r.tax ? { t: X('Bán cổ phiếu, thuế 0,1%: {v}.', 'Shares sold, 0.1% tax: {v}.', { v: M(r.tax) }) } : null); };
  on.repay = v => { SY.repay(UI.S, +v, 1e15); UI.did(null); }; on.sell = v => UI.did(SY.sell(UI.S, +v));
  P.shop = function (S) {
    const Z = SY.prov(S).z, z = Math.min(UI.zn === undefined ? Z.length - 1 : UI.zn, Z.length - 1), q = Z[z], sq = (v, e) => `<b>${m(v)}</b>/m²${e ? ' ' + EST() : ''}`;
    const l = SY.shop(S).filter(x => x.z === undefined || x.z === z).sort((a, b) => !!a.noxh - !!b.noxh), G = { prop: L('Nhà đất', 'Property') + ' · ' + esc(UI.k ? SY.prov(S).en : SY.prov(S).vi), moto: L('Xe máy', 'Motorbikes'), car: L('Ô tô', 'Cars') };
    const area = seg('zone', Z.map((a, i) => [i, L(a[0], a[1])]), z, L('Khu vực', 'Area')) + `<p class="sm" style="margin:8px 0 14px">${q[2] ? `${esc(UI.k ? q[2].replace(/Quận (\d+)/g, 'District $1') : q[2])}<br>` : ''}${L('Căn hộ', 'Flats')} ${sq(q[3], q[5])} · ${L('Nhà', 'Houses')} ${sq(q[4], q[6])}</p>`;
    return sheet(head(L('Mua xe, mua nhà đất', 'Buy a vehicle or property'), 1) + `<div class="in"><p class="sm mut">${L('Bạn có thể dùng ', 'Available to you: ')}${m(S.cash + S.inv.dep)}${L(' (tiền mặt và tiết kiệm).', ' (cash and deposits).')}</p>${Object.keys(G).map(k => `<p class="h3">${G[k]}</p>` + (k === 'prop' ? area : '') + l.filter(x => k === 'prop' ? SY.isProp(x) : x.k === k).map(x => `<section class="box"><h3>${t(x.t)} ${x.est ? EST() : ''}</h3><p>${m(x.v)} + ${L('lệ phí trước bạ ', 'registration fee ')}${m(x.reg)}</p>${x.loan ? `<p class="sm mut">${L('Vay ', 'Borrow ')}${m(x.loan)} ${L('trong', 'over')} ${x.yrs} ${L('năm: trả khoảng', 'years: about')} ${m(x.month)} ${L('một tháng', 'a month')}</p>` : ''}${x.why.length ? `<p class="sm bad">${x.why.map(t).join('; ')}</p>` : ''}<div class="btns">${btn('buy', x.id + ',cash', L('Trả thẳng', 'Pay in full'), 's', !x.cash)}${x.loan ? btn('buy', x.id + ',loan', L('Vay mua', 'With a loan'), 's alt', !x.credit) : ''}</div></section>`).join('')).join('')}<p class="sm mut">${L('Khoản trả không được quá nửa thu nhập cả nhà. Nhà ở xã hội phải bốc thăm.', 'Payments may not exceed half of household income. Social housing goes by a draw.')}</p></div>`, 1);
  };
  on.zone = v => { UI.zn = +v; UI.draw(); };
  on.buy = v => { const [id, how] = v.split(','), r = SY.buy(UI.S, id, how); if (r && r.ok) UI.pan = { id: 'money' }; UI.did(r); };

  /* ---------- people ---------- */
  const PJ = r => r.job ? t(r.job) : r.age < 6 ? L('còn nhỏ', 'little') : r.age < 18 ? L('đi học', 'at school') : '';
  P.rel = function (S) {
    const ord = ['spouse', 'partner', 'child', 'father', 'mother', 'sib', 'friend'], l = S.rel.filter(r => r.alive && r.role !== 'ex').sort((a, b) => ord.indexOf(a.role) - ord.indexOf(b.role) || b.age - a.age), d = S.rel.filter(r => !r.alive && r.role !== 'ex');
    return sheet(head(L('Quan hệ', 'People')) + `<div class="in">${l.length ? `<ul class="list">${l.map(r => `<li><button type="button" class="item rel" ${at('open', 'person|' + r.id)}><span class="photo">${SY.relFace(S, r)}</span><span class="g"><b>${esc(r.n)}</b><p>${t(SY.kin(r))}, ${r.age} ${L('tuổi', 'yrs')}${PJ(r) ? ' · ' + PJ(r) : ''}</p>${bar(r.c, 'var(--joy)')}</span>${ic('go').replace('<svg', '<svg width="20" height="20"')}</button></li>`).join('')}</ul>` : `<p>${L('Bên bạn lúc này chưa có ai. Vào Hoạt động để kết bạn.', 'Nobody close right now. Make friends under Activities.')}</p>`}${d.length ? `<p class="h3">${L('Đã khuất', 'Passed away')}</p><p class="mut">${d.map(r => `${t(SY.kin(r))} ${esc(r.n)} (${r.age})`).join(', ')}</p>` : ''}</div>`, 1);
  };
  P.person = function (S, id) {
    const r = S.rel.find(x => x.id === +id); if (!r || !r.alive || r.role === 'ex') { UI.pan = { id: 'rel' }; return P.rel(S); }
    return sheet(head(esc(r.n), 1) + `<div class="in"><div class="item" style="margin-bottom:14px"><span class="photo" style="width:72px;height:96px">${SY.relFace(S, r)}</span><div class="g"><b>${t(SY.kin(r))}, ${r.age} ${L('tuổi', 'yrs')}</b><p>${PJ(r)}${r.gross && r.role === 'spouse' ? ` · ${m(r.gross)} ${L('một tháng', 'a month')}` : ''}</p><p>${L('Độ thân thiết', 'Closeness')} ${Math.round(r.c)}</p>${bar(r.c, 'var(--joy)')}</div></div>${SY.relActs(S, r).map(a => `<button type="button" class="opt" ${at('dorel', r.id + ',' + a.id)}${a.off ? ' disabled' : ''}>${t(a.l)}${a.s ? `<small>${t(a.s)}</small>` : ''}</button>`).join('')}</div>`);
  };
  on.dorel = v => { const [id, a] = v.split(','), S = UI.S; UI.did(SY.doRel(S, S.rel.find(r => r.id === +id), a)); };

  /* ---------- activities ---------- */
  P.act = function (S) {
    const l = SY.acts(S);
    if (!l.length) return sheet(head(L('Hoạt động', 'Activities')) + `<div class="in"><p>${L('Bạn còn bận ngủ 16 tiếng một ngày.', 'You are busy sleeping 16 hours a day.')}</p></div>`);
    return sheet(head(L('Hoạt động', 'Activities')) + `<div class="in"><p class="mut">${L('Còn ', '')}<b>${SY.actsLeft(S)}</b>${L(' lượt năm nay', ' left this year')}</p>${Object.keys(SY.ACTCAT).map(c => { const a = l.filter(x => x.cat === c); return a.length ? `<p class="h3">${t(SY.ACTCAT[c])}</p>` + a.map(x => `<button type="button" class="opt row" ${at(x.opts ? 'open' : 'do', x.opts ? 'actopt|' + x.id : x.id)}${x.off ? ' disabled' : ''}><span>${t(x.l)}${x.s || x.off ? `<small>${x.off ? t(x.off) : t(x.s)}</small>` : ''}</span>${x.cost ? `<span class="r">${m(x.cost)}</span>` : x.free ? `<span class="r">${L('Không tốn lượt', 'No slot')}</span>` : ''}</button>`).join('') : ''; }).join('')}</div>`, 1);
  };
  P.actopt = function (S, id) {
    const x = SY.acts(S).find(a => a.id === id); if (!x || x.off) { UI.pan = { id: 'act' }; return P.act(S); }
    return sheet(head(t(x.l), 1) + `<div class="in">${x.s ? `<p class="mut">${t(x.s)}</p>` : ''}${x.opts.map(o => `<button type="button" class="opt row" ${at('do', id + ',' + o.v)}${o.c && S.cash + S.inv.dep < o.c ? ' disabled' : ''}><span>${t(o.l)}</span>${o.c ? `<span class="r">${m(o.c)}</span>` : ''}</button>`).join('')}</div>`);
  };
  on.do = v => { const [id, o] = v.split(','), r = SY.doAct(UI.S, id, o); if (UI.pan && UI.pan.id === 'actopt') UI.pan = { id: 'act' }; UI.did(r && r.t ? r : r && !UI.S.q.length ? { t: lastLog() } : null); };
})(globalThis.SY = globalThis.SY || {});
