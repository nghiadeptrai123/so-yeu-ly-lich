/* Sơ Yếu Lý Lịch: the prizes screen, with what each one does for jobs and graduate school. */
(function (SY) {
  'use strict';
  const UI = SY.ui, P = UI.panels, { t, L, m, pc, btn, sheet, head, kv, box, link, EST, check } = UI;
  UI.awardLink = function (S) {
    const l = SY.awList(S), stu = S.edu.grade >= 10 || !!S.edu.uni; if (!l.length && !stu) return '';
    return link('award', L('Giải thưởng và các kỳ thi', 'Prizes and contests'), l.length ? t(l[0].t) + (l.length > 1 ? L(` và ${l.length - 1} giải khác`, ` and ${l.length - 1} more`) : '') : L('Olympic quốc tế, Olympic sinh viên, ICPC', 'International olympiad, student olympiad, ICPC'));
  };
  P.award = function (S) {
    const l = SY.awList(S), p = SY.awP(S), dir = SY.awDirect(S), dots = v => `<span class="mut sm">${L('Sức nặng', 'Weight')} <b class="num">${SY.num(v)[UI.k ? 1 : 0]}</b>/5</span>`;
    const mine = l.length ? `<ul class="list">${l.map(a => `<li><b>${t(a.t)}</b><p>${dots(a.p)}${a.a ? ` <span class="mut sm">· ${L('năm ', 'age ')}${a.a}${L(' tuổi', '')}</span>` : ''}</p></li>`).join('')}</ul>` : `<p>${L('Bạn chưa có giải nào.', 'No prizes yet.')}</p>`;
    const gain = p ? box(L('Khi xin việc', 'When you apply for jobs') + ' ' + EST(), kv([
      [L('Khả năng trúng tuyển, đúng ngành', 'Odds of being hired, in your field'), '+' + pc(Math.min(0.25, p * 0.045))], [L('Lương khởi điểm, đúng ngành', 'Starting pay, in your field'), '+' + pc(Math.min(0.15, p * 0.03))],
      [L('Phần cạnh tranh được bù ở công ty có tiếng', 'Extra competition offset at well-known companies'), pc(Math.min(1, p / 3))], [L('Số công ty hỏi thẳng mỗi năm', 'Companies you can ask each year'), SY.askMax(S)], [L('Trường, viện công', 'Schools and institutes'), '+' + pc(Math.min(0.12, p * 0.03))]])
      + `<p class="sm mut">${L('Nghề khác ngành của giải chỉ được tính 35%. Phần cộng giảm dần khi bạn đã có nhiều kinh nghiệm.', 'Jobs outside the field of the prize get 35% of this. The bonus fades as you gain experience.')}</p><ul class="check">${check({ t: ['Thư mời từ công ty có tiếng khi vừa tốt nghiệp (sức nặng từ 1,5)', 'Offers from well-known companies on graduation (weight 1.5 or more)'], ok: p >= 1.5 })}</ul>`)
      + box(L('Khi học cao học', 'When you apply to graduate school'), `<ul class="check">${[
        [['Tuyển thẳng thạc sĩ: giải ba Olympic sinh viên trở lên hoặc giải nghiên cứu quốc gia, bằng đại học trong 24 tháng', "Direct entry to a master's: third prize or better in the student olympiad or a national research prize, with a degree under 24 months old"], dir.has && (dir.fresh || !SY.hasDeg(S, 'dh'))],
        [['Đủ điều kiện xét học bổng STEM sau đại học dù GPA dưới 3,2 (ước tính)', 'Eligible for the graduate STEM scholarship even below a 3.2 GPA (estimate)'], p >= 1.5 || !!S.fl.nckh],
        [['Nhóm nghiên cứu mời làm tiến sĩ, miễn học phí (thông số trò chơi)', 'A research group invites you for a doctorate, tuition paid (game setting)'], p >= 2],
        [['Giải được tính vào diện thu hút sinh viên xuất sắc của Nhà nước, cần thêm bằng xuất sắc', "Counts for the state's top-graduate scheme, together with a top-class degree"], SY.awTalent(S)]].map(([x, ok]) => check({ t: x, ok })).join('')}</ul><p class="sm">${L('Điểm cộng hồ sơ VinUni: ', 'Bonus on a VinUni application: ')}<b class="num">+${Math.round(SY.awPg(S))}</b> ${EST()}</p>`) : '';
    const row = (n, w, d) => `<li><b>${n}</b><p class="sm mut">${w}</p><p class="sm">${d}</p></li>`;
    const pv = SY.OLYP[SY.prov(S).vi];
    const ways = `<p class="h3">${L('Các kỳ thi', 'The contests')}</p><ul class="list">`
      + row(L('Olympic quốc tế', 'International olympiad'), L('Lớp 11 và 12, sau khi có giải quốc gia Toán, Lý, Hóa, Sinh hoặc Tin', 'Grades 11 and 12, after a national prize in maths, physics, chemistry, biology or informatics'), L('Vòng chọn đội tuyển, rồi thi. Lý và Tin thi châu Á trước. Nhà nước thưởng 55, 35, 25 triệu cho huy chương vàng, bạc, đồng', 'A selection round, then the contest. Physics and informatics go through the Asian olympiad first. The state pays 55m, 35m and 25m for gold, silver and bronze') + (pv ? L(`; ${SY.prov(S).vi} thưởng thêm tới `, `; ${SY.prov(S).en} adds up to `) + m(pv[0] * 1e6) : '') + '.')
      + row(L('Olympic sinh viên', 'Student olympiad'), L('Khi học đại học, mỗi năm một lần', 'While at university, once a year'), L('Toán, Vật lý, Hóa học, Cơ học, Tin học, Sinh học. Giải nhất, nhì, ba và khuyến khích.', 'Maths, physics, chemistry, mechanics, informatics, biology. First, second, third and consolation prizes.'))
      + row('ICPC', L('Khi học đại học, đội ba người, tối đa hai lần chung kết thế giới', 'While at university, in teams of three, at most two World Finals'), L('Quốc gia, khu vực châu Á, Asia Pacific Championship, chung kết thế giới.', 'National, Asia regional, Asia Pacific Championship, World Finals.')) + '</ul>';
    return sheet(head(L('Giải thưởng', 'Prizes'), 1) + `<div class="in">${mine}${gain}${ways}<p class="sm mut">${L('Đăng ký thi ở mục Hoạt động, nhóm Học hành.', 'Sign up under Activities, in the Learning group.')}</p>${btn('src', 'olympic', L('Nguồn', 'Sources'), 'alt s')}</div>`, 1);
  };
})(globalThis.SY = globalThis.SY || {});
