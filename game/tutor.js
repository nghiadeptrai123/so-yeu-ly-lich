/* Sơ Yếu Lý Lịch: teachers who tutor. Teaching at a registered centre, the two illegal ways, the spouse's centre. Pure logic.
   Rules: Circular 29/2024 as amended by Circular 19/2026 (consolidated text 04/VBHN-BGDĐT). Every amount and every chance here is an estimate or a game setting. */
(function (SY) {
  'use strict';
  const { clamp, chance, X, M, log } = SY;
  /* S.tut = { m: '' | 'tt' | 'nha' | 'lop', h: 1..3, f: tiếng tăm 0..100, y: số năm dạy thêm, bad: số lần bị xử lý, sum, last: { a, v, m } } */
  const get = S => S.tut || (S.tut = { m: '', h: 0, f: 15, y: 0, bad: 0, sum: 0 });
  /* giáo viên phổ thông: pub trường công, th tiểu học. Trường tư và trung tâm tiếng Anh thì không */
  const isTut = SY.isTut = function (S) {
    const j = S.job; if (!j) return null;
    if (j.k === 'unit' && SY.GVPT.includes(j.u)) return { pub: true, th: j.u === 'gv_th' };
    return j.o !== undefined && SY.D.occ[j.o] && SY.D.occ[j.o].id === 'private_teacher' && ['private', 'fdi', 'soe'].includes(j.k) ? { pub: false, th: false } : null;
  };
  SY.tut = get; SY.tutOn = S => !!isTut(S) && !!S.tut && !!S.tut.m;
  /* 200 giờ một năm là mức làm thêm thông thường của pháp luật lao động */
  SY.TUTH = [0, 80, 140, 200];
  const big = S => { const p = SY.prov(S); return p.big ? 2 : p.city ? 1 : 0; };
  /* thù lao trung tâm một giờ, trước thuế; tin tuyển ở Hà Nội khoảng 230 đến 330 nghìn */
  const RATE = [140e3, 180e3, 240e3], FEE = [70e3, 90e3, 120e3];
  const spBiz = SY.tutSpBiz = S => SY.allBiz(S).find(b => b.sp !== undefined);
  SY.tutRate = S => { const h = get(S), w = isTut(S); return Math.round(RATE[big(S)] * (0.75 + h.f / 125) * (w && w.th ? 0.75 : 1) * (spBiz(S) ? 1.15 : 1) / 1e3) * 1e3; };
  /* ước tính tiền một năm trước thuế. nha: hai nhóm 18 em, 70 buổi, trừ 20% tiền phòng; lop: 25 em lớp mình, 70 buổi */
  SY.tutEst = (S, m, h) => m === 'tt' ? SY.tutRate(S) * SY.TUTH[h] : m === 'nha' ? Math.round(36 * 70 * 0.8 * FEE[big(S)] * (0.6 + get(S).f / 125) / 1e6) * 1e6 : m === 'lop' ? Math.round(25 * 70 * FEE[big(S)] / 1e6) * 1e6 : 0;
  SY.TUTRISK = { nha: 0.32, lop: 0.42 };
  SY.setTut = function (S, m, h) { if (!isTut(S) || (m && !['tt', 'nha', 'lop'].includes(m)) || (m === 'nha' && !isTut(S).pub)) return null; const o = get(S); o.m = m || ''; o.h = m === 'tt' ? clamp(h || 1, 1, 3) : m ? 2 : 0; return { ok: true }; };
  /* người có tiếng dạy hay thì mở lớp có sẵn học trò; người ngoài ngành thì khó hơn */
  SY.tutHead = S => (S.tut ? S.tut.f * 0.16 : 0) + (S.edu.deg.some(d => d.f === 'education') || S.fl.supham ? 3 : S.tut && S.tut.y ? 0 : -6);

  /* dùng khi bị phát hiện, cả trong sự kiện: hoàn tiền, kỷ luật. Lần đầu cảnh cáo, lần sau buộc thôi việc: thông số trò chơi, vì nghị định phạt tiền mới là dự thảo */
  SY.tutCaught = function (S, g, back) {
    const h = get(S), pub = isTut(S) && isTut(S).pub; h.bad++; h.m = ''; h.h = 0; h.f = clamp(h.f - 25); if (back) g.pay(back);
    log(S, X('Đường dây nóng nhận đơn về lớp dạy thêm của bạn.{b} Lớp phải dừng.', 'The hotline receives a complaint about your tutoring.{b} The class must stop.', { b: back ? X(' Bạn trả lại phụ huynh {v}.', ' You repay parents {v}.', { v: M(back) }) : ['', ''] }), 'work');
    g.fx({ joy: -10, rep: -10 });
    if (pub) SY.discipline(S, h.bad > 1 ? 4 : 2);
    else if (h.bad > 1) { log(S, ['Trường chấm dứt hợp đồng với bạn.', 'The school ends your contract.'], 'work'); SY.leaveJob(S, 'fired'); }
    S.d = null;
  };

  /* ---------- one year ---------- */
  SY.tutYear = function (S, g) {
    const b = spBiz(S), sp = g.spouse;
    if (b && (!sp || sp.id !== b.sp)) {
      /* góa thì thừa kế; ly hôn thì bán và chia đôi */
      const dead = S.rel.some(r => r.id === b.sp && !r.alive);
      if (dead && !SY.tutTakeOff(S)) SY.tutTake(S);
      else { const v = SY.saleBiz(b), nm = SY.low(SY.bizName(b)); S.cash += dead ? v.net : Math.round(v.net / 2); S.tot.tax += v.tax; SY.closeBiz(S, b); log(S, X(dead ? 'Không ai điều hành, {n} được sang nhượng, thu về {v}.' : 'Sau ly hôn, {n} được sang nhượng và chia đôi, bạn nhận {v}.', dead ? 'With nobody to run it, the {n} is sold for {v}.' : 'After the divorce the {n} is sold and split; you receive {v}.', { n: nm, v: M(dead ? v.net : Math.round(v.net / 2)) }), 'work'); }
    }
    if (!S.tut) return; const h = S.tut, w = isTut(S);
    if (!w || S.mil || S.abroad || S.jail) { h.m = ''; h.h = 0; return; }
    if (!h.m) { h.f = clamp(h.f - 1.5, 10, 100); return; }
    if (h.m === 'nha' && !w.pub) { h.m = ''; h.h = 0; return; }
    const v = SY.tutEst(S, h.m, h.h), m = h.m; h.y++;
    if (m === 'tt') {
      const tax = Math.round(v * 0.1), net = v - tax; S.cash += net; S.tot.gross += v; S.tot.tax += tax; h.sum += net; h.last = { a: S.age - 1, v: net, m };
      h.f = clamp(h.f + 1.5 + h.h + (S.st.iq - 65) * 0.05 + (h.f > 70 ? -2 : 0)); g.fx({ hp: [0, 0, -1, -2][h.h], joy: [0, 0, -1, -3][h.h] }).perf([0, 0, -1, -3][h.h]); S.d = null;
      log(S, X('Bạn dạy {h} giờ ở trung tâm, nhận {v} sau thuế.', 'You teach {h} hours at the centre and earn {v} after tax.', { h: SY.TUTH[h.h], v: M(net) }), 'work'); return;
    }
    if (chance(S, SY.TUTRISK[m])) { h.last = { a: S.age - 1, v: 0, m }; SY.tutCaught(S, g, 0); return; }
    S.cash += v; h.sum += v; h.last = { a: S.age - 1, v, m }; h.f = clamp(h.f + 1); g.fx({ hp: -2, joy: -3, rep: m === 'lop' ? -4 : -2 }).perf(-3); S.d = null;
    log(S, X(m === 'nha' ? 'Lớp chui ở nhà thu {v}. Bạn giật mình mỗi khi có người bấm chuông.' : 'Bạn thu {v} tiền dạy thêm chính học sinh lớp mình. Em nào không học thêm thì ít dám giơ tay.', m === 'nha' ? 'The secret class at home brings in {v}. You jump whenever the doorbell rings.' : 'You collect {v} for tutoring your own pupils. Those who do not come rarely raise their hands.', { v: M(v) }), 'work');
  };

  /* ---------- the spouse's centre ---------- */
  SY.tutSpOff = function (S, kind, i) {
    const w = isTut(S), t = (kind === 'hkd' ? SY.BIZ : SY.CO)[i], sp = SY.G(S).spouse;
    if (!t || !t.tut) return ['Chỉ dành cho lớp và trung tâm dạy thêm', 'Only for tutoring classes and centres'];
    if (!w || !w.pub) return ['Chỉ cần khi bạn dạy trường công', 'Only needed while you teach at a public school'];
    if (!sp) return ['Bạn chưa có vợ hoặc chồng', 'You are not married'];
    if (spBiz(S)) return ['Gia đình đã có một cơ sở', 'Your family already has one'];
    const cap = Math.round(t.cap * (0.7 + 0.3 * SY.costK(S.me.p)) / 1e6) * 1e6;
    return S.cash + S.inv.dep < cap * 0.4 ? X('Cần ít nhất {v} vốn tự có', 'Needs at least {v} of your own money', { v: M(cap * 0.4) }) : null;
  };
  SY.tutSpOpen = (S, kind, i) => SY.tutSpOff(S, kind, i) || S.q.length ? null : SY.openBiz(S, kind, i, { sp: SY.G(S).spouse.id });
  SY.tutTakeOff = S => S.job ? isTut(S) && isTut(S).pub ? ['Bạn còn dạy trường công nên không được điều hành', 'You may not run it while you teach at a public school'] : ['Bạn đang đi làm, hãy nghỉ việc trước', 'You have a job; leave it first'] : S.mil || S.abroad || S.jail || S.edu.uni || S.age >= SY.BIZAGE ? ['Không làm được lúc này', 'Not possible right now'] : null;
  SY.tutTake = function (S) {
    const b = spBiz(S); if (!b || SY.tutTakeOff(S)) return null;
    delete b.sp; b.off = 0; S.hist.push({ k: b.k, b: b.i, a: S.age, z: null }); b.h = S.hist.length - 1; b.q = clamp(b.q + (S.tut ? S.tut.f * 0.08 : 0));
    if (!S.biz) { S.more = S.more.filter(x => x !== b); S.biz = b; }
    const x = X('Từ nay bạn tự điều hành {n}.', 'From now on you run the {n} yourself.', { n: SY.low(SY.bizName(b)) }); log(S, x, 'work'); return { t: x };
  };
})(globalThis.SY = globalThis.SY || {});
