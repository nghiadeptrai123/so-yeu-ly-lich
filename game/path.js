/* Sơ Yếu Lý Lịch: wrong turns. Giving in to a temptation is not one bad roll: it moves the whole life onto another road (S.way) for years, with its own events,
   its own risk of dying, a way back every year, and a message at the end. Weaker classes, distant families and low spirits meet more temptations. Pure logic.
   Mọi khả năng ở đây (gặp cám dỗ, tử vong, quay lại) là thông số trò chơi. */
(function (SY) {
  'use strict';
  const { X, M, clamp, chance, pick, wpick, log, rn } = SY, T = 1e6;
  /* die: khả năng chết thêm mỗi năm, tăng dần theo số năm; toll: mất mỗi năm; quit: bỏ học, bỏ việc; out: không đi làm, không gặp chuyện đời thường */
  const W = SY.WAY = {
    gang: { t: ['theo giang hồ', 'gang life'], die: 0.045, toll: { hp: -4, joy: -3, rep: -5, iq: -1 }, quit: 1, out: 1, c: ['một trận ẩu đả', 'a street fight'],
      m: ['Nhóm nào cũng gọi nhau là anh em, cho tới lúc có người nằm viện. Đi khỏi sớm một ngày là giữ được một ngày.', 'Every gang calls itself family until someone is in hospital. Leaving one day sooner saves a day.'] },
    bet: { t: ['cờ bạc', 'gambling'], die: 0.012, toll: { hp: -2, joy: -6, rep: -3 }, c: ['một vụ xô xát đòi nợ', 'a fight over a debt'],
      m: ['Nhà cái không cần bạn thua hôm nay, chỉ cần bạn chơi tiếp. Người thắng duy nhất là người dừng lại.', 'The house does not need you to lose today, only to keep playing. The one who wins is the one who stops.'] },
    drink: { t: ['rượu bia', 'drinking'], die: 0.028, toll: { hp: -5, joy: -3, rep: -2, iq: -1 }, c: ['xơ gan do rượu bia', 'alcohol-related cirrhosis'],
      m: ['Đã uống rượu bia thì không lái xe. Uống nhiều năm thì lá gan không báo trước.', 'If you drink, do not drive. After years of drinking, the liver gives no warning.'] },
    drug: { t: ['chất cấm', 'drugs'], die: 0.07, toll: { hp: -8, joy: -5, rep: -4, iq: -2 }, c: ['sốc thuốc', 'an overdose'],
      m: ['Không có lần nào là "thử một lần thôi". Xin giúp đỡ sớm thì vẫn còn đường về.', 'There is no such thing as "just once". Ask for help early and there is still a road back.'] },
    camp: { t: ['bị giữ ở khu lừa đảo nước ngoài', 'held in a scam compound abroad'], die: 0.06, toll: { hp: -6, joy: -8 }, quit: 1, c: ['thương tích trong khu lừa đảo ở nước ngoài', 'injuries in a scam compound abroad'],
      m: ['Việc nhẹ, lương cao, không cần bằng cấp, đi ngay trong đêm: đó là một cái bẫy. Đường dây 111 nhận tin báo mua bán người, miễn phí, cả ngày lẫn đêm.', 'Easy work, high pay, no papers, leaving tonight: it is a trap. In Vietnam, hotline 111 takes trafficking reports, free, day and night.'] }
  };
  const SMOKE = ['Hút thuốc lá có hại cho sức khỏe. Mỗi năm thuốc lá lấy đi hơn 100.000 người ở Việt Nam. Tổng đài cai thuốc miễn phí: 1800 6606.', 'Smoking harms your health. Tobacco kills more than 100,000 people in Vietnam every year. Free quitline in Vietnam: 1800 6606.'];
  const BACK = ['Bạn từng rẽ sai và đã quay lại. Ai còn thở thì còn đường về.', 'You once took a wrong turn and came back. While there is breath there is a road home.'];
  SY.SMOKEMSG = SMOKE;
  SY.wayOut = S => !!S.way && !!W[S.way.k].out;

  /* rẽ sang đường khác: từ đây cuộc đời đi theo nó */
  SY.goWay = function (S, k) {
    const e = S.edu; if (S.way && S.way.k === k) return; S.way = { k, a: S.age, n: 0 }; const h = S.fl.ways = S.fl.ways || {}; h[k] = (h[k] || 0) + 1; delete S.fl.wayout;
    if (W[k].quit) {
      if (S.job) SY.leaveJob(S, 'quit'); SY.leaveBiz(S, 0.6);
      if (e.uni) { SY.stemBack(S); e.uni = null; e.lv = 'done'; } e.pg = null;
      if (e.voc || e.lv === 'high' || e.lv === 'sec') { e.back = e.lv === 'sec' ? 9 : 10; e.voc = null; e.lv = 'out'; e.grade = 0; }
    }
    if (k === 'camp') S.jail = { left: 3, tot: 3, w: 'camp' };
  };
  /* quay lại: ghi nhận tuổi, trả tự do nếu đang bị giữ hoặc đang cai */
  SY.endWay = function (S) { if (!S.way) return; S.way = null; if (S.jail && S.jail.w) S.jail = null; S.fl.wayout = S.age; S.st.joy = clamp(S.st.joy + 8); };
  SY.rehab = function (S) { const again = S.fl.rehab || 0; S.fl.rehab = again + 1; if (S.job) SY.leaveJob(S, 'quit'); S.jail = { left: again ? 3 : 2, tot: again ? 3 : 2, w: 'rehab' }; };

  const near = S => { const a = S.rel.filter(r => r.alive && ['mother', 'father', 'spouse', 'partner'].includes(r.role)); return a.length ? a.reduce((s, r) => s + r.c, 0) / a.length : 30; };
  /* khả năng quay lại trong một lần cố: còn thân với gia đình thì dễ hơn, đi càng lâu càng khó */
  SY.outP = S => clamp((0.2 + near(S) / 220 - 0.03 * S.way.n) * (S.way.k === 'drug' ? 0.55 : 1), 0.08, 0.8);
  SY.wayRisk = S => { const w = W[S.way.k]; return S.age < 16 || (S.jail && S.jail.w === 'rehab') ? 0 : Math.min(0.25, w.die * (1 + 0.12 * S.way.n) * (S.st.hp < 30 ? 1.8 : 1)); };
  SY.wayDeath = function (S) { if (!S.way || !chance(S, SY.wayRisk(S))) return false; SY.die(S, W[S.way.k].c); return true; };

  /* di chứng: mỗi năm trên đường đó kéo sức khỏe về sau xuống thêm, tối đa 14 điểm */
  SY.scar = S => Math.min(14, 1.6 * (S.fl.wayN || 0));

  /* môi trường: lớp chọn, lớp thường, lớp cuối khối, xếp theo học lực khi vào lớp 6 và lớp 10 */
  const CG = [['Bạn được xếp vào lớp chọn. Giờ ra chơi vẫn có người giải bài.', 'You are placed in the top class. Some solve problems even at break.'], null, ['Bạn được xếp vào lớp cuối khối. Lớp vui, ít ai mở sách, và ngoài cổng luôn có người chờ.', 'You are placed in the bottom class. It is fun, few open a book, and someone is always waiting outside the gate.']];
  function stream(S) {
    const e = S.edu; if (![6, 10].includes(e.grade) || e.cga === e.grade) return; e.cga = e.grade;
    const v = S.st.iq + rn(S) * 5; e.cg = e.ty === 'gifted' || v >= 70 ? 0 : v < 52 ? 2 : 1; if (CG[e.cg]) log(S, CG[e.cg], 'edu');
  }
  SY.lure = function (S) {
    const e = S.edu, c = near(S); let k = S.age < 22 ? [0.4, 1, 2.2][e.cg === undefined ? 1 : e.cg] * (e.lv === 'out' ? 1.5 : e.ty === 'gdtx' ? 1.3 : 1) : S.job || S.biz || e.uni ? 0.7 : 1.4;
    return clamp(k * (S.st.joy < 35 ? 1.5 : S.st.joy > 65 ? 0.8 : 1) * (c < 40 ? 1.5 : c > 72 ? 0.75 : 1) * (S.age > 45 ? 0.5 : 1), 0.15, 4);
  };
  const fits = (S, x, g) => S.age >= x.a[0] && S.age <= x.a[1] && !(S.last[x.id] > S.age - (x.cd || 5)) && (!x.max || (S.seen[x.id] || 0) < x.max) && (!x.when || !!x.when(S, g));

  SY.wayYear = function (S) {
    const g = SY.G(S); stream(S);
    if (S.jail && !S.jail.w) return;
    if (S.way && S.mil) { SY.endWay(S); log(S, ['Vào quân ngũ, bạn mất liên lạc với nhóm cũ. Hóa ra đó là điều may.', 'In the army you lose touch with the old crowd. It turns out to be luck.'], 'life'); return; }
    if (S.mil || S.abroad || (S.sin && S.sin.run !== undefined)) return;
    if (!S.way) {
      if (S.age < 12 || S.age > 60 || S.q.length > 1 || !chance(S, (S.age < 22 ? 0.13 : 0.07) * SY.lure(S))) return;
      const x = wpick(S, Object.values(SY.EV).filter(x => x.lu && fits(S, x, g)), x => x.lw || 1); if (x) SY.enqueue(S, x.id); return;
    }
    const k = S.way.k, hold = S.jail ? S.jail.w : undefined; S.way.n++; S.fl.wayN = (S.fl.wayN || 0) + 1;
    if (hold !== 'rehab') { g.fx(W[k].toll); S.d = null; }
    if (k === 'bet' && S.age >= 18) { const v = Math.round(clamp(S.cash * 0.25, 8 * T, 500 * T) / T) * T; g.pay(v); S.d = null; if (v >= 20 * T) SY.sin(S, 'gamble', v, 0); log(S, X('Năm nay những ván cược lấy của bạn {v}. Lần nào bạn cũng định gỡ rồi thôi.', 'Betting takes {v} from you this year. Each time you mean to win it back and stop.', { v: M(v) }), 'money'); }
    if (k === 'gang' && S.age >= 16) S.cash += 30 * T;
    if (S.q.length > 1) return;
    const l = Object.values(SY.EV).filter(x => x.wy === k && (x.hold || '') === (hold || '') && (!x.when || x.when(S, g))), f = l.filter(x => !(S.last[x.id] > S.age - 3)), x = pick(S, f.length ? f : l);
    if (x && chance(S, 0.85)) SY.enqueue(S, x.id);
  };
  /* đang bị giữ ở nước ngoài hoặc đang cai nghiện: thay cho một năm đi làm */
  SY.heldYear = function (S, g) {
    const w = S.jail.w;
    if (--S.jail.left <= 0) { SY.endWay(S); log(S, w === 'camp' ? ['Lực lượng chức năng hai nước triệt phá khu nhà. Bạn về qua cửa khẩu với đôi dép không cùng bên.', 'Authorities on both sides raid the compound. You come home through the border gate in two odd sandals.'] : ['Bạn cai nghiện xong. Mẹ đón ở cổng, không hỏi gì, chỉ đưa mũ bảo hiểm.', 'You finish rehab. Your mother waits at the gate, asks nothing and hands you a helmet.'], 'life'); }
    else log(S, w === 'camp' ? ['Thêm một năm sau hàng rào. Bạn không biết hôm nay là thứ mấy.', 'Another year behind the fence. You do not know what day it is.'] : ['Một năm trong cơ sở cai nghiện. Bạn ngủ được, rồi ăn được, rồi cười được.', 'A year in rehab. First you sleep, then you eat, then you laugh.'], 'life');
  };
  /* lời nhắn cuối đời */
  SY.lesson = function (S) {
    if (S.way) return W[S.way.k].m; const c = (S.cause || [''])[0];
    if (S.fl.smoke && ['bệnh phổi mạn tính', 'ung thư', 'bệnh tim mạch', 'đột quỵ'].includes(c)) return SMOKE;
    if (S.fl.drink && c === 'bệnh gan') return W.drink.m; return S.fl.wayout !== undefined ? BACK : null;
  };

  SY.addAct({ id: 'quaylai', cat: 'hp', a: [12, 100], free: 1, if: S => !!S.way && !S.jail, l: S => X('Tìm đường quay lại, bỏ {t}', 'Find a way back from {t}', { t: W[S.way.k].t }), s: S => X('Khả năng khoảng {p}% (ước tính), cao hơn khi còn thân với gia đình', 'About {p}% (estimate), better when you are close to family', { p: Math.round(SY.outP(S) * 100) }), f: (S, g) => {
    if (g.chance(SY.outP(S))) { SY.endWay(S); return ['Bạn đổi số điện thoại, xin lỗi vài người và về ăn cơm nhà. Lần này bạn đi thật.', 'You change your number, apologise to a few people and go home for dinner. This time you mean it.']; }
    g.fx({ joy: -5 }); return ['Bạn đi được ba tuần rồi quay lại chỗ cũ. Sang năm thử lại.', 'You last three weeks and drift back. Try again next year.']; } });

  /* bỏ học rồi vẫn học lại được ở giáo dục thường xuyên; S.fl.lag là số năm học trễ */
  SY.addAct({ id: 'hoclai', cat: 'edu', a: [15, 19], free: 1, if: S => S.edu.lv === 'out' && !S.edu.voc && !S.way && !S.job && !S.mil && !S.jail, l: ['Quay lại học', 'Go back to school'], s: ['Ở trung tâm giáo dục thường xuyên, bằng tốt nghiệp như nhau', 'At a continuing education centre; the diploma is the same'], f: S => {
    const e = S.edu, n = e.back === 9; e.lv = n ? 'sec' : 'high'; e.grade = n ? 9 : 10; e.ty = 'gdtx'; e.hs = ['trung tâm giáo dục thường xuyên', 'a continuing education centre']; delete e.back; S.fl.lag = S.age - (n ? 14 : 15);
    return ['Bạn ngồi bàn cuối, lớn hơn cả lớp. Cô giáo gọi tên bạn đầu tiên.', 'You sit at the back, older than everyone. The teacher calls your name first.']; } });

  /* ---------- điểm cuộc đời, để xếp hạng các đời đã chơi trên máy này ---------- */
  SY.score = function (S) {
    const has = (...k) => k.some(x => S.ach.includes(x)), nw = Math.max(0, SY.netWorth(S)), work = S.hist.reduce((s, h) => s + ((h.z === null || h.z === undefined ? S.age : h.z) - h.a), 0), kin = S.rel.filter(r => ['mother', 'father', 'spouse', 'child', 'sib'].includes(r.role)), ways = Object.keys(S.fl.ways || {}).length;
    const R = [
      [['Tuổi thọ', 'Years lived'], Math.min(100, S.age) * 2, 200],
      [['Tài sản', 'Wealth'], Math.min(200, Math.log10(1 + nw / 1e8) / Math.log10(601) * 200), 200],
      [['Sự nghiệp', 'Career'], Math.min(40, work) * 2.5 + (has('caocap', 'tuong', 'lensan', 'doanhnhan', 'gs', 'tgd') ? 100 : has('giamdoc', 'dungdau') ? 80 : has('lanhdao', 'quanly', 'tiensi', 'daibieu', 'pgs') ? 60 : 0), 200],
      [['Gia đình', 'Family'], (S.fl.weds ? 40 : 0) + Math.min(3, S.rel.filter(r => r.role === 'child').length) * 20 + (kin.length ? kin.reduce((s, r) => s + r.c, 0) / kin.length : 0), 200],
      [['Tinh thần, uy tín', 'Spirit and standing'], (S.st.joy + S.st.rep) / 2, 100],
      [['Dấu mốc', 'Milestones'], Math.min(100, S.ach.length * 12), 100]
    ].map(r => [r[0], Math.round(r[1]), r[2]]);
    const less = (S.fl.con || S.fl.record ? 80 : 0) + (S.way ? 60 : 0) + 20 * ways + (S.sin && S.sin.l.length ? 30 : 0), plus = S.fl.wayout !== undefined ? 40 : 0;
    if (less) R.push([['Án tích, tệ nạn', 'Crime and vice'], -less, 0]); if (plus) R.push([['Biết quay đầu', 'Turned back in time'], plus, 0]);
    return { n: clamp(R.reduce((s, r) => s + r[1], 0), 0, 1000), rows: R };
  };
})(globalThis.SY = globalThis.SY || {});
