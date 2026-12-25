/* Sơ Yếu Lý Lịch: love, marriage, children, and what you can do with the people around you. */
(function (SY) {
  'use strict';
  const { clamp, rnd, ri, rn, chance, pick, wpick, X, M, log, num, person, short, law, LAW } = SY;

  const KIN = {
    father: ['Bố', 'Father'], mother: ['Mẹ', 'Mother'], partner: ['Người yêu', 'Partner'], friend: ['Bạn thân', 'Close friend'],
    sib: r => r.sex === 'M' ? ['Anh/em trai', 'Brother'] : ['Chị/em gái', 'Sister'],
    spouse: r => r.sex === 'M' ? ['Chồng', 'Husband'] : ['Vợ', 'Wife'],
    child: r => r.sex === 'M' ? ['Con trai', 'Son'] : ['Con gái', 'Daughter']
  };
  SY.kin = r => typeof KIN[r.role] === 'function' ? KIN[r.role](r) : KIN[r.role];

  /* nghề và lương của người khác */
  SY.rollJob = function (S, age, lvl, kid) {
    /* con cái ra trường năm 22 tuổi nên chưa thể là bác sĩ; phi công thì quá hiếm */
    const occ = SY.D.occ.filter(o => !o.gig && !(kid && (o.ed === 'medical' || o.id === 'pilot')) && (lvl >= 2 ? ['university', 'college', 'medical'].includes(o.ed) : ['none', 'thpt', 'vocational', 'college'].includes(o.ed)));
    const o = pick(S, occ.length ? occ : SY.D.occ), lv = Math.min(3, SY.lvOf(Math.max(0, age - (lvl >= 2 ? 22 : 19))));
    const r = o.pay[SY.LVS[lv]] || o.pay.junior || o.pay.fresher || [8e6, 12e6], P = SY.prov(S);
    return { o: SY.D.occ.indexOf(o), t: [o.vi.toLowerCase(), o.en.toLowerCase()], g: Math.round((r[0] + (r[1] - r[0]) * rnd(S)) * (P.big ? 1 : 0.85) / 1e5) * 1e5 };
  };
  SY.netYear = (S, gross, bonus) => { const s = law.payslip({ si: gross, zone: SY.prov(S).zone, deps: 0 }); return Math.round(s.net * (12 + (bonus === undefined ? 1 : bonus))); };

  /* gặp một người mới */
  SY.meet = function (S, sex, o) {
    const age = clamp(S.age + ri(S, -4, 4), Math.max(16, S.age - 6), S.age + 9);
    const lvl = SY.hasDeg(S, 'dh') || S.edu.uni ? (chance(S, 0.72) ? 2 : 1) : (chance(S, 0.3) ? 2 : 1);
    const j = age >= 22 ? SY.rollJob(S, age, lvl) : null;
    const r = person(S, 'partner', Object.assign({ n: SY.fullname(S, sex), sex, age, c: ri(S, 48, 72), job: j ? j.t : age >= 18 ? ['sinh viên', 'student'] : ['học sinh', 'pupil'], gross: j ? j.g : 0, since: S.age, lvl }, o || {}));
    S.rel.push(r);
    return r;
  };
  SY.marryOK = function (S, r) {
    const me = S.me.sex, same = r.sex === me;
    return { same, ageMe: S.age >= LAW.marry[me], ageThem: r.age >= LAW.marry[r.sex] };
  };
  SY.wed = function (S, r, style) {
    const g = SY.G(S), ok = SY.marryOK(S, r), k = SY.costK(S.me.p);
    const cost = Math.round([30e6, 180e6, 480e6][style] * k / 1e6) * 1e6, gift = Math.round(cost * [0.25, 0.72, 0.85][style] * (0.8 + rnd(S) * 0.4) / 1e6) * 1e6;
    const fam = g.parent() ? Math.round(S.fam.inc * [1, 3, 6][style] * (Math.min(S.fam.q, 6) / 4) / 1e6) * 1e6 : 0;
    g.pay(Math.max(0, cost - gift - fam)); S.d = null;
    r.role = 'spouse'; r.c = clamp(r.c + 12); r.wed = S.age; r.reg = !ok.same;
    if (!r.gross) { const j = SY.rollJob(S, Math.max(22, r.age), r.lvl || 1); r.job = j.t; r.gross = j.g; }
    r.net = SY.netYear(S, r.gross);
    S.fl.moved = 1; S.fl.weds = (S.fl.weds || 0) + 1;
    g.fx({ joy: 14, rep: 2 }); S.d = null;
    log(S, ok.same
      ? X('Bạn và {n} tổ chức lễ cưới và về sống chung. Luật Hôn nhân và gia đình không thừa nhận hôn nhân cùng giới nên hai người không đăng ký kết hôn được.', 'You and {n} hold a wedding and move in together. The Marriage and Family Law does not recognise same-sex marriage, so the two of you cannot register it.', { n: r.n })
      : X('Bạn và {n} đăng ký kết hôn tại UBND cấp xã. Đám cưới hết {c}, tiền mừng {t}.', 'You and {n} register your marriage at the commune People\'s Committee. The wedding costs {c}; the envelopes bring in {t}.', { n: r.n, c: M(cost), t: M(gift) }), 'love', { k: 'wed', a: S.me.n, b: r.n, same: ok.same });
    g.ach('ket_hon');
  };
  /* Nghỉ sinh: mẹ 6 tháng, riêng con thứ hai 7 tháng, sinh đôi thêm 1 tháng; cha 10 ngày làm việc khi sinh con thứ hai hoặc sinh đôi, còn lại 5 ngày */
  /* con cháu không đặt trùng tên người trong nhà */
  SY.kidName = function (S, sur, sex) {
    const used = new Set([short(S.me.n)]); for (const r of S.rel) if (!['friend', 'ex', 'partner'].includes(r.role)) { used.add(short(r.n)); if (r.sp) used.add(short(r.sp.n)); for (const x of r.gc || []) used.add(short(x.n)); }
    let n; for (let i = 0; i < 12; i++) { n = SY.given(S, sex); if (!used.has(short(n))) break; } return sur + ' ' + n;
  };
  SY.birthLeave = (sex, nth, n) => sex === 'F' ? (nth - n + 1 === 2 ? 7 : 6) + (n - 1) : (nth - n + 1 === 2 || n > 1 ? 10 : 5);
  SY.baby = function (S, twin) {
    const g = SY.G(S), sp = g.spouse || g.partner, dad = S.me.sex === 'M' ? S.me.n : sp && sp.sex === 'M' ? sp.n : S.me.n;
    const n = twin ? 2 : 1, names = [];
    for (let i = 0; i < n; i++) {
      const sex = chance(S, SY.BOY) ? 'M' : 'F';
      const c = person(S, 'child', { n: SY.kidName(S, dad.split(' ')[0], sex), sex, age: 0, c: ri(S, 78, 95), bp: S.me.p, co: sp ? sp.id : undefined, iq: clamp(50 + (S.st.iq - 50) * 0.45 + rn(S) * 13) });
      S.rel.push(c); names.push(c.n);
    }
    const nth = S.rel.filter(r => r.role === 'child').length, once = LAW.ref * 2 * n;
    S.fl.preg = 0; S.cash += once;
    /* từ 1/1/2027: phụ nữ sinh đủ hai con trước 35 tuổi được hỗ trợ ít nhất 2 triệu đồng */
    const mum = S.me.sex === 'F' ? S.age : sp && sp.sex === 'F' ? sp.age : 99, two = nth >= 2 && nth - n < 2 && mum < 35 ? LAW.twoKids : 0;
    S.cash += two;
    g.fx({ joy: 13 }); S.d = null;
    const lv = SY.birthLeave(S.me.sex, nth, n);
    const wk = S.me.sex === 'F'
      ? X('Bạn được nghỉ thai sản {m} tháng, hưởng 100% bình quân lương đóng bảo hiểm.', 'You take {m} months of maternity leave at 100% of your average insured salary.', { m: lv })
      : X('Bạn được nghỉ {d} ngày làm việc khi vợ sinh.', 'You take {d} working days of paternity leave.', { d: lv });
    log(S, X('{n} chào đời. Trợ cấp một lần khi sinh con: {v}.{h} {w}', '{n} born. One-off birth allowance: {v}.{h} {w}', { n: [names.join(', '), names.join(' and ') + (n > 1 ? ' are' : ' is')], v: M(once),
      h: two ? X(' Sinh đủ hai con trước 35 tuổi nên được hỗ trợ thêm {v}.', ' Two children before the mother turns 35 brings another {v}.', { v: M(two) }) : ['', ''], w: S.job && ['private', 'fdi', 'soe', 'unit', 'civil'].includes(S.job.k) ? wk : ['', ''] }), 'love');
    if (nth === n) g.ach('lambome');
  };
  SY.divorce = function (S, by) {
    const g = SY.G(S), sp = g.spouse; if (!sp) return;
    const half = v => Math.round(v / 2);
    if (sp.reg !== false) {
      S.cash = S.cash > 0 ? half(S.cash) : S.cash;
      for (const k of ['dep', 'stock', 'gold']) S.inv[k] = half(S.inv[k]); SY.halveShares(S);
      const hs = S.assets.filter(SY.isProp);
      if (hs.length) { const debt = S.loans.filter(l => l.k === 'home' || l.k === 'noxh').reduce((s, l) => s + l.bal, 0); S.cash += half(hs.reduce((s, h) => s + h.v, 0) - debt); S.assets = S.assets.filter(a => !SY.isProp(a)); S.loans = S.loans.filter(l => l.k !== 'home' && l.k !== 'noxh'); }
    }
    sp.role = 'ex'; sp.c = 15; S.fl.divorced = S.age;
    const minors = g.kids.filter(c => c.age < 18);
    if (minors.length) S.fl.alimony = minors.length;
    g.fx({ joy: by === 'me' ? -10 : -20, rep: -2 }); S.d = null;
    log(S, X('Bạn và {n} ly hôn. Tài sản chung chia đôi về nguyên tắc.{k}', 'You and {n} divorce. Joint property is split in half as a rule.{k}', { n: sp.n, k: minors.length ? [' Hai người thỏa thuận việc nuôi con và cấp dưỡng.', ' You agree on custody and child support.'] : ['', ''] }), 'love');
  };

  SY.familyYear = function (S) {
    const g = SY.G(S); SY.kinFix(S);
    if (S.fl.preg) SY.baby(S, chance(S, 0.015));
    for (const r of S.rel) {
      if (!r.alive) continue;
      if (r.role === 'spouse') {
        if (r.age >= LAW.retire[r.sex] && !r.ret) { r.ret = 1; r.gross = Math.round((r.gross || 0) * 0.55); r.job = ['hưu trí', 'retired']; }
        else if (!r.ret) r.gross = Math.round((r.gross || 0) * (1.004 + rnd(S) * 0.03));
        r.net = r.ret ? r.gross * 12 : SY.netYear(S, r.gross);
      }
      if (r.role === 'child') {
        if (r.age === 6) log(S, X('{n} vào lớp 1.', '{n} starts grade 1.', { n: short(r.n) }), 'love');
        if (r.age === 18) {
          const uni = chance(S, clamp(0.35 + (r.iq - 50) / 45 + (S.life - 2) * 0.08, 0.08, 0.95));
          r.stu = uni; r.job = uni ? ['sinh viên', 'student'] : ['lao động', 'worker'];
          if (!uni) r.indep = 1;
          log(S, uni ? X('{n} đỗ đại học. Bạn khoe khéo cả tuần.', '{n} gets into university. You mention it to everyone for a week.', { n: short(r.n) }) : X('{n} đi học nghề rồi đi làm.', '{n} takes a short vocational course and goes to work.', { n: short(r.n) }), 'love');
        }
        if (r.age === 22 && r.stu) { r.stu = 0; r.indep = 1; const j = SY.rollJob(S, 22, 2, 1); r.job = j.t; r.o = j.o; log(S, X('{n} ra trường, đi làm {j}.', '{n} graduates and starts work as a {j}.', { n: short(r.n), j: j.t }), 'love'); }
        if (r.age >= 26 && !r.wed && !r.same && chance(S, 0.1)) { r.wed = 1; const w = SY.mate(S, r); log(S, X('{n} lập gia đình với {w}. Bạn ngồi mâm trên, cười mỏi miệng.', '{n} marries {w}. You sit at the head table and smile until it hurts.', { n: short(r.n), w: w.n }), 'love'); g.fx({ joy: 5 }); S.d = null; }
        if (r.wed && !r.same && r.age >= 27 && (r.sex === 'F' || !r.sp ? r.age : r.sp.age) <= 42 && (r.gk || 0) < 2 && chance(S, 0.22)) { r.gk = (r.gk || 0) + 1; const b = SY.grandkid(S, r); S.fl.gk = (S.fl.gk || 0) + 1; log(S, X('Bạn có cháu {s}, con của {n}: {b}.', 'You have a grandchild, {b}, born to {n}.', { s: r.sex === 'M' ? 'nội' : 'ngoại', n: short(r.n), b: b.n }), 'love'); g.fx({ joy: 7 }); S.d = null; if (S.fl.gk === 1) g.ach('ongba'); }
      }
    }
    if (S.fl.alimony) {
      const n = g.kids.filter(c => c.age < 18).length;
      if (!n) S.fl.alimony = 0; else S.cash -= Math.round(LAW.minWage[SY.prov(S).zone - 1] * 0.75 * 12 * n * 0.5);
    }
    const sp = g.spouse;
    if (sp && sp.c < 22 && chance(S, 0.35)) SY.enqueue(S, 'm_lydi');
    const pa = g.rel('partner');
    if (pa && pa.c < 28 && chance(S, 0.5)) { pa.role = 'ex'; log(S, X('{n} nói lời chia tay.', '{n} breaks up with you.', { n: pa.n }), 'love'); g.fx({ joy: -11 }); S.d = null; }
    if (S.fl.trying && sp && sp.sex !== S.me.sex && !S.fl.preg) {
      const f = S.me.sex === 'F' ? S.age : sp.age;
      if (chance(S, f < 30 ? 0.72 : f < 35 ? 0.58 : f < 40 ? 0.36 : f < 44 ? 0.12 : 0.01)) { S.fl.preg = 1; S.fl.trying = 0; log(S, S.me.sex === 'F' ? ['Que thử hai vạch. Bạn có thai.', 'Two lines on the test. You are pregnant.'] : X('Que thử hai vạch. {n} có thai.', 'Two lines on the test. {n} is pregnant.', { n: short(sp.n) }), 'love'); }
    }
  };

  /* ---------- what you can do with each person ---------- */
  SY.relActs = function (S, r) {
    const a = [], y = S.yr, done = k => !!y['r' + r.id + k], adult = S.age >= 18;
    const add = (id, l, s, off) => a.push({ id, l, s, off: off || done(id) });
    if (r.role === 'ex') return a;
    add('time', ['Dành thời gian', 'Spend time together'], ['Gần gũi hơn', 'Grow closer']);
    if (S.age >= 8) add('gift', ['Tặng quà', 'Give a gift'], M(giftCost(S)), S.cash < giftCost(S));
    if (adult && (r.role === 'father' || r.role === 'mother')) {
      add('money', ['Biếu tiền', 'Give money'], M(5e6), S.cash < 5e6);
      add('support', S.fl.support ? ['Ngừng gửi tiền hằng tháng', 'Stop monthly support'] : ['Gửi tiền hằng tháng', 'Send money monthly'], S.fl.support ? M(S.fl.support) : M(2e6), false);
    }
    if (r.role === 'partner') {
      add('date', ['Hẹn hò', 'Go on a date'], M(600e3), S.cash < 600e3);
      const ok = SY.marryOK(S, r);
      if (S.age >= 18) add('wed', ['Tính chuyện cưới', 'Talk about marriage'], !ok.ageMe ? X('Luật định: nam đủ 20, nữ đủ 18', 'Legal age: men 20, women 18') : !ok.ageThem ? ['Người ấy chưa đủ tuổi kết hôn', 'They are below the legal age'] : ['Chọn đám cưới', 'Choose a wedding'], !ok.ageMe || !ok.ageThem);
      add('part', ['Chia tay', 'Break up'], null);
    }
    if (r.role === 'spouse') {
      add('trip', ['Đi chơi xa cùng nhau', 'Take a trip together'], M(12e6), S.cash < 12e6);
      if (r.sex !== S.me.sex && !S.fl.preg) add('baby', S.fl.trying ? ['Thôi chưa sinh con', 'Stop trying for a child'] : ['Muốn có con', 'Try for a child'], ['Luật không còn giới hạn số con', 'The law no longer limits the number of children'], (S.me.sex === 'F' ? S.age : r.age) > 47);
      add('split', ['Ly hôn', 'Divorce'], ['Tài sản chung chia theo luật', 'Joint property is divided by law']);
    }
    if (r.role === 'child' && r.age >= 5 && r.age < 18) add('teach', ['Kèm con học', 'Help with homework'], null);
    if (r.role === 'child' && r.age >= 5 && r.age < 18 && adult) add('extra', ['Cho đi học thêm', 'Pay for extra classes'], M(12e6), S.cash < 12e6);
    return a;
  };
  const giftCost = S => S.age < 16 ? 50e3 : S.age < 23 ? 300e3 : 1.5e6;
  SY.doRel = function (S, r, id) {
    const g = SY.G(S), n = short(r.n); S.yr['r' + r.id + id] = 1; S.d = {};
    let t;
    switch (id) {
      case 'time': g.bond(r, ri(S, 5, 10)).fx({ joy: 2 });
        t = pick(S, r.role === 'child' ? [X('Bạn và {n} chơi cờ cá ngựa cả buổi chiều. {n} đi lại ba lần.', 'You and {n} play a board game all afternoon. {n} takes back three moves.', { n }), X('Bạn chở {n} đi hóng gió, ghé mua cây kem.', 'You take {n} out for a ride and an ice cream.', { n })]
          : r.role === 'father' || r.role === 'mother' ? [X('Bạn ngồi ăn cơm với {k} lâu hơn mọi hôm.', 'You sit longer than usual over dinner with your {k}.', { k: r.role === 'father' ? ['bố', 'father'] : ['mẹ', 'mother'] }), X('Bạn nghe {k} kể lại chuyện cũ, lần thứ mười, và vẫn cười.', 'Your {k} tells the old story for the tenth time and you still laugh.', { k: r.role === 'father' ? ['bố', 'father'] : ['mẹ', 'mother'] })]
            : [X('Bạn và {n} ngồi trà đá vỉa hè tới khuya.', 'You and {n} sit over iced tea on the pavement until late.', { n }), X('Bạn và {n} đi dạo, nói đủ thứ chuyện.', 'You and {n} go for a walk and talk about everything.', { n })]); break;
      case 'gift': g.pay(giftCost(S)); g.bond(r, ri(S, 5, 9)); t = X('Bạn tặng {n} một món quà nhỏ.', 'You give {n} a small gift.', { n }); break;
      case 'money': g.pay(5e6); g.bond(r, 7).fx({ joy: 2 }); t = X('{n} cầm phong bì, bảo "tiền đâu mà đưa lắm thế", rồi cất vào tủ.', '{n} takes the envelope, says "why so much", and puts it in the cupboard.', { n }); break;
      case 'support': if (S.fl.support) { S.fl.support = 0; S.fl.depPar = 0; t = ['Bạn ngừng gửi tiền hằng tháng cho bố mẹ.', 'You stop sending your parents money each month.']; g.bond('mother', -4).bond('father', -4); } else { S.fl.support = 2e6; S.fl.depPar = 1; g.bond('mother', 6).bond('father', 6); t = ['Mỗi tháng bạn gửi bố mẹ 2 triệu, và đăng ký người phụ thuộc nếu bố mẹ hết tuổi lao động, thu nhập thấp.', 'You send your parents 2m a month and register them as dependants if they are past working age with little income.']; } break;
      case 'date': g.pay(600e3); g.bond(r, ri(S, 5, 11)).fx({ joy: 4 }); t = pick(S, [X('Bạn và {n} đi xem phim rồi ăn ốc.', 'You and {n} see a film and then eat snails by the road.', { n }), X('Bạn và {n} chạy xe vòng vòng, chẳng để đi đâu cả.', 'You and {n} ride around with nowhere to go.', { n })]); break;
      case 'wed': S.d = null; SY.enqueue(S, 'm_cuoi', { id: r.id }); return null;
      case 'part': r.role = 'ex'; g.fx({ joy: -7 }); t = X('Bạn chia tay {n}.', 'You break up with {n}.', { n }); break;
      case 'trip': g.pay(12e6); g.bond(r, ri(S, 8, 14)).fx({ joy: 6 }); t = pick(S, [X('Bạn và {n} đi biển ba ngày, về cháy nắng nhưng vui.', 'You and {n} spend three days at the beach and come home sunburnt and happy.', { n }), X('Bạn và {n} lên Đà Lạt, sáng nào cũng ngủ nướng.', 'You and {n} go to Đà Lạt and sleep in every morning.', { n })]); break;
      case 'baby': S.fl.trying = S.fl.trying ? 0 : 1; t = S.fl.trying ? ['Hai vợ chồng quyết định sinh con.', 'You decide to try for a child.'] : ['Hai vợ chồng tạm gác chuyện sinh con.', 'You put the idea of a child aside for now.']; break;
      case 'split': S.d = null; SY.enqueue(S, 'm_lyhon', { id: r.id }); return null;
      case 'teach': g.bond(r, ri(S, 2, 7)); r.iq = clamp(r.iq + 2); t = X('Bạn kèm {n} làm toán. Cả hai cùng cáu, cùng cười.', 'You help {n} with maths. You both get cross, then laugh.', { n }); break;
      case 'extra': g.pay(12e6); r.iq = clamp(r.iq + 3); t = X('Bạn đăng ký cho {n} học thêm ở trung tâm có đăng ký kinh doanh.', 'You sign {n} up at a registered tutoring centre.', { n }); break;
    }
    const d = S.d; S.d = null;
    log(S, t, 'love');
    return { t, d };
  };
})(globalThis.SY = globalThis.SY || {});
