/* Sơ Yếu Lý Lịch: breaking the law. Every offence leaves a trace in S.sin; it may come out years later, then an investigation, a trial, prison and life with a record.
   Khung hình phạt theo Bộ luật Hình sự 36/2026/QH16 (research/extra.json, penal_2026). Khả năng bị lộ, số tiền và cách tòa chọn mức án trong khung là thông số trò chơi. */
(function (SY) {
  'use strict';
  const { X, M, clamp, chance, ri, log, pick, wpick, LAW } = SY, T = 1e6, B = 1e9;
  /* b: các khung [từ số tiền, tù từ, tới (năm), phạt tiền từ, tới (triệu)]. add: phạt thêm (triệu). p: khả năng lộ mỗi năm. rep: phạm từ 2 lần thì lên khung hai. life: khung cuối có tù chung thân */
  const C = SY.CRIME = {
    bribe: { t: ['nhận hối lộ', 'taking bribes'], d: 346, p: 0.07, rep: 1, add: [60, 200], life: 0.5, b: [[5 * T, 2, 7], [200 * T, 7, 15], [B, 15, 20], [2 * B, 20, 20]] },
    embez: { t: ['tham ô tài sản', 'embezzlement'], d: 345, p: 0.09, rep: 1, add: [60, 200], life: 0.5, b: [[5 * T, 2, 7], [200 * T, 7, 15], [B, 15, 20], [2 * B, 20, 20]] },
    give: { t: ['đưa hối lộ', 'giving bribes'], d: 354, p: 0.05, rep: 1, add: [20, 100], b: [[5 * T, 1, 3, 40, 400], [200 * T, 2, 7], [B, 7, 12], [2 * B, 12, 20]] },
    infl: { t: ['lợi dụng ảnh hưởng để trục lợi', 'trading in influence'], d: 356, p: 0.06, rep: 1, add: [20, 100], b: [[5 * T, 1, 3], [200 * T, 2, 7], [B, 5, 10]] },
    tax: { t: ['trốn thuế', 'tax evasion'], d: 183, p: 0.13, rep: 1, add: [40, 200], b: [[300 * T, 1, 1, 200, 1000], [600 * T, 1, 3, 1000, 3000], [2 * B, 3, 7, 3000, 9000]] },
    fraud: { t: ['lừa đảo chiếm đoạt tài sản', 'fraud'], d: 157, p: 0.2, add: [20, 200], life: 0.8, b: [[5 * T, 1, 3], [100 * T, 2, 7], [400 * T, 7, 15], [B, 12, 20]] },
    gamble: { t: ['đánh bạc', 'illegal gambling'], d: 313, p: 0.09, add: [20, 100], b: [[20 * T, 1, 2, 50, 200], [100 * T, 2, 7]] },
    den: { t: ['tổ chức đánh bạc', 'running a gambling den'], d: 314, p: 0.18, add: [40, 200], b: [[0, 1, 5, 100, 600], [100 * T, 5, 10]] },
    usury: { t: ['cho vay lãi nặng', 'loan sharking'], d: 184, p: 0.12, add: [60, 200], b: [[30 * T, 1, 3, 100, 400], [100 * T, 3, 7, 400, 2000]] },
    fake: { t: ['sản xuất, buôn bán hàng giả', 'dealing in counterfeits'], d: 174, p: 0.16, add: [40, 100], b: [[100 * T, 1, 5, 200, 2000], [500 * T, 5, 10], [B, 7, 15]] },
    smug: { t: ['buôn lậu', 'smuggling'], d: 170, p: 0.15, b: [[300 * T, 1, 2, 100, 600], [600 * T, 2, 5, 600, 3000], [2 * B, 5, 10, 3000, 10000], [5 * B, 10, 15, 10000, 20000], [20 * B, 15, 20]] },
    steal: { t: ['trộm cắp tài sản', 'theft'], d: 156, p: 0.12, add: [10, 100], b: [[5 * T, 1, 3], [100 * T, 2, 7], [400 * T, 7, 15], [B, 12, 20]] },
    fence: { t: ['chứa chấp, tiêu thụ tài sản do phạm tội mà có', 'handling stolen goods'], d: 315, p: 0.1, add: [10, 100], b: [[0, 1, 3, 20, 200], [200 * T, 3, 7], [600 * T, 7, 10], [2 * B, 10, 15]] },
    /* chất cấm (vice.js): mốc là số thứ tự khung chứ không phải số tiền; luôn bị bắt quả tang nên không để lại dấu vết ngầm */
    duse: { t: ['sử dụng trái phép chất ma túy', 'illegal drug use'], d: 243, p: 1, drug: 1, b: [[1, 2, 3], [2, 3, 5]] },
    dhold: { t: ['tàng trữ trái phép chất ma túy', 'drug possession'], d: 235, p: 1, drug: 1, add: [10, 1000], life: 0.5, b: [[1, 3, 5], [2, 5, 10], [3, 10, 15], [4, 15, 20]] },
    dmove: { t: ['vận chuyển trái phép chất ma túy', 'drug transport'], d: 236, p: 1, drug: 1, add: [10, 1000], life: 0.5, b: [[1, 3, 7], [2, 7, 15], [3, 15, 20], [4, 20, 20]] },
    dsell: { t: ['mua bán trái phép chất ma túy', 'drug dealing'], d: 237, p: 1, drug: 1, add: [10, 1000], life: 0.5, b: [[1, 3, 7], [2, 7, 15], [3, 15, 20], [4, 20, 20]] },
    dhost: { t: ['tổ chức sử dụng trái phép chất ma túy', 'hosting drug use'], d: 241, p: 1, drug: 1, add: [100, 1000], life: 0.5, b: [[1, 3, 7], [2, 7, 15], [3, 15, 20], [4, 20, 20]] },
    dmake: { t: ['sản xuất trái phép chất ma túy', 'drug production'], d: 234, p: 1, drug: 1, add: [10, 1000], life: 0.5, b: [[1, 3, 7], [2, 7, 15], [3, 15, 20], [4, 20, 20]] }
  };
  const box = S => S.sin = S.sin || { l: [] }, yrsOld = (S, c) => S.age - c.a;
  /* khung áp dụng: -1 là chưa tới mức xử lý hình sự */
  const tier = SY.sinTier = (k, v, n) => { const b = C[k].b; let i = -1; for (let j = 0; j < b.length; j++) if (v >= b[j][0]) i = j; return C[k].rep && n > 1 && i === 0 ? 1 : i; };
  /* trộm dưới 5 triệu vẫn là tội phạm nếu còn án tích hoặc vừa bị phạt vì trộm (c.re) */
  const tc = c => c.re ? Math.max(0, tier(c.k, c.v, c.n)) : tier(c.k, c.v, c.n);
  /* v: số tiền dùng để xếp khung; got: số thu lợi phải nộp lại; hard: tình tiết nặng (đòi tiền, gây hậu quả) */
  SY.sin = function (S, k, v, got, hard) {
    const l = box(S).l; let c = l.find(x => x.k === k); if (!c) l.push(c = { k, v: 0, g: 0, n: 0, a: S.age });
    if (k === 'gamble') c.v = Math.max(c.v, Math.round(v)); else c.v += Math.round(v); c.g += Math.round(got === undefined ? v : got); c.n += hard ? 2 : 1; c.a = S.age; if (k === 'steal' && (S.fl.record !== undefined || S.fl.xptc >= S.age - 1)) c.re = 1; S.fl.sins = (S.fl.sins || 0) + 1; return c;
  };
  /* cấp độ quyền hạn, từ 0 (nhân viên) tới 5 (lãnh đạo bộ), quyết định quy mô lời mời */
  const RK = { x: [1, 1, 2, 2], p: [1, 2, 3, 3, 4, 4], c: [2, 3, 4, 4, 5, 5, 5, 5] };
  SY.power = S => { const j = S.job; if (!j) return -1; if (j.k === 'civil') { const p = j.post && SY.POST[j.post]; return p ? RK[p.lv][p.o - 1] || 5 : 0; } if (j.k === 'army' || j.k === 'police') return [0, 0, 1, 1, 2, 3, 4, 5][j.cp || 0] || (j.cp > 7 ? 5 : 0); return j.k === 'unit' && j.u !== 'gvtu' ? 0 : -1; };
  const AMT = [[6, 30], [30, 150], [100, 400], [300, 1200], [1000, 4000], [3000, 12000]];
  SY.briefcase = (S, g, k) => { const r = AMT[Math.max(0, SY.power(S))], v = (r[0] + (r[1] - r[0]) * Math.pow(SY.rnd(S), 1.6)) * (k || 1); return Math.max(5, Math.round(v / (v > 200 ? 10 : 1)) * (v > 200 ? 10 : 1)) * T; };

  /* khả năng bị lộ trong năm: loại việc, số tiền, số lần, để lâu thì nhạt dần, tiêu xài quá mức lương thì dễ lộ hơn */
  const flashy = S => S.job && ['civil', 'army', 'police', 'unit'].includes(S.job.k) ? 1 + 0.35 * Math.min(3, S.assets.filter(a => SY.goodSeg(a) >= 4).length) : 1;
  const leak = (S, c) => clamp(C[c.k].p * (1 + 0.25 * Math.max(0, tc(c))) * Math.min(1.8, 0.85 + 0.15 * c.n) * Math.max(0.35, Math.pow(0.9, yrsOld(S, c))) * flashy(S), 0, 0.6);
  SY.sinRisk = S => S.sin ? 1 - S.sin.l.reduce((q, c) => q * (1 - leak(S, c)), 1) : 0;
  SY.sinRiskT = r => r < 0.08 ? ['thấp', 'low'] : r < 0.2 ? ['vừa', 'medium'] : ['cao', 'high'];
  const names = ks => [0, 1].map(i => ks.map(k => C[k].t[i]).join(', '));
  const total = (S, ks) => S.sin.l.filter(c => ks.includes(c.k)).reduce((s, c) => s + c.v, 0);
  /* câu dẫn luật cho một việc: điều nào, khung nào */
  SY.sinLaw = function (k, v, n) {
    const i = tier(k, v, n || 1), q = C[k], b = q.b[Math.max(0, i)], lf = q.life && i === q.b.length - 1;
    const y = lf ? (b[1] === b[2] ? X('{a} năm tù hoặc chung thân', '{a} years or life in prison', { a: b[1] }) : X('{a} đến {b} năm tù hoặc chung thân', '{a} to {b} years or life in prison', { a: b[1], b: b[2] })) : k === 'tax' && i <= 0 ? ['tù 3 tháng đến 1 năm', '3 months to 1 year in prison'] : b[1] === 1 && b[2] <= 3 && !['fake', 'den'].includes(k) && !(k === 'tax' && i === 1) ? X(k === 'smug' ? 'tù 3 tháng đến {b} năm' : 'tù 6 tháng đến {b} năm', k === 'smug' ? '3 months to {b} years in prison' : '6 months to {b} years in prison', { b: b[2] }) : X('tù {a} đến {b} năm', '{a} to {b} years in prison', { a: b[1], b: b[2] });
    if (q.drug) return X('Điều {d} Bộ luật Hình sự 36/2026/QH16, tội {t}: {y}.', 'Article {d} of Penal Code 36/2026/QH16, {t}: {y}.', { d: q.d, t: q.t, y });
    return X('Điều {d} Bộ luật Hình sự 36/2026/QH16, tội {t}: từ {v}, {f}{y}.', 'Article {d} of Penal Code 36/2026/QH16, {t}: from {v}, {f}{y}.', { d: q.d, t: q.t, v: b[0] ? M(b[0]) : ['mọi mức tiền trong trường hợp luật nêu', 'any sum in the listed cases'], f: b[3] ? X('phạt tiền {a} đến {b} hoặc ', 'a fine of {a} to {b} or ', { a: M(b[3] * T), b: M(b[4] * T) }) : ['', ''], y });
  };

  /* thu hồi: tiền mặt, tiết kiệm, vàng, cổ phiếu, rồi bán tài sản. Phần không đủ thì thi hành án sau, trò chơi bỏ qua */
  function seize(S, v) {
    const full = v; S.cash -= v;
    for (const k of ['dep', 'gold', 'stock']) if (S.cash < 0 && S.inv[k] > 0) { const t = Math.min(S.inv[k], -S.cash); S.inv[k] -= t; S.cash += t; }
    if (S.cash < 0) SY.liquidate(S);
    let k = 0; while (S.cash < 0 && k++ < 30) { const i = S.assets.map((a, j) => [a.v, j]).filter(x => { const s = SY.saleOf(S, x[1]); return s && !s.off; }).sort((a, b) => a[0] - b[0]).map(x => x[1])[0]; if (i === undefined || !SY.sell(S, i)) break; }
    const paid = full + Math.min(0, S.cash); S.cash = Math.max(0, S.cash); return paid;
  }
  const lose = S => { if (S.job) SY.leaveJob(S, 'jail'); if (S.party) S.party = null; S.dep = null; };
  function clear(S, ks) { S.sin.l = S.sin.l.filter(c => !ks.includes(c.k)); delete S.sin.run; delete S.sin.k; }

  /* xét xử. mode: confess khai và nộp lại, tell khai cả đồng phạm, law thuê luật sư, deny chối, caught bị bắt khi đang trốn, flag bị bắt quả tang, self tự thú trước khi bị lộ */
  const POS = { self: 0, tell: 0, confess: 0.1, law: 0.35, deny: 0.85, caught: 1, flag: 0.45 };
  SY.trial = function (S, ks, mode) {
    const g = SY.G(S), l = box(S).l.filter(c => ks.includes(c.k)); if (!l.length) return ['Hồ sơ được khép lại.', 'The file is closed.'];
    const soft = ['self', 'tell', 'confess'].includes(mode), due = l.reduce((s, c) => s + c.g, 0), state = !!S.job && ['civil', 'army', 'police', 'unit'].includes(S.job.k);
    if (mode === 'deny' || mode === 'law') if (chance(S, (mode === 'law' ? 0.2 : 0.25) - 0.04 * Math.max(...l.map(c => tc(c))))) { clear(S, ks); g.fx({ joy: 4, rep: -6 }); S.fl.escape = S.age; return ['Không đủ chứng cứ, vụ án bị đình chỉ. Bạn ra về bằng cửa chính, và vẫn đi rất nhanh.', 'There is not enough evidence and the case is dropped. You leave by the front door, walking very fast.']; }
    const hot = l.filter(c => tc(c) >= 0), w = names(l.map(c => c.k));
    /* dưới mức hình sự: nộp lại, phạt hành chính, kỷ luật */
    if (!hot.length) {
      const th = l.some(c => c.k === 'steal'), pay = seize(S, Math.max(th ? 2 * T : 0, Math.round(due * (l.some(c => c.k === 'tax') ? 2.2 : 1.3)))); if (th) S.fl.xptc = S.age; clear(S, ks); if (state) SY.discipline(S, 3); g.fx({ rep: -6, joy: -8 });
      return X('Chưa tới mức xử lý hình sự. Bạn nộp lại tiền và chịu phạt, tổng cộng {v}.', 'It falls short of a criminal case. Repayment and fines come to {v}.', { v: M(pay) });
    }
    const old = !!(S.fl.con || S.fl.record), rich = Math.max(0, SY.netWorth(S)), frac = due ? Math.min(1, rich / due) : 1;
    let yrs = 0, life = false, fine = 0, extra = 0, canFine = soft && frac >= 0.75 && !old;
    for (const c of hot) {
      const q = C[c.k], i = tc(c), b = q.b[i], pos = clamp(POS[mode] + (old ? 0.25 : 0) + (frac < 0.75 ? 0.25 : 0) + SY.rnd(S) * 0.15, 0, 1);
      let y = b[1] + (b[2] - b[1]) * pos; if (['self', 'tell'].includes(mode) && i === 0) y -= 1; if (mode === 'self' && i > 0) y = Math.max(1, y - (b[2] - b[1]) * 0.25);
      if (q.life && i === q.b.length - 1 && pos > q.life) life = true;
      if (b[3]) fine += (b[3] + (b[4] - b[3]) * pos * 0.6) * T; else canFine = false;
      if (q.add) extra += (q.add[0] + (q.add[1] - q.add[0]) * pos) * T * (q.drug ? (i + 1) / 4 : 1); yrs += Math.max(1, Math.round(y));
    }
    yrs = Math.min(30, yrs + (mode === 'caught' ? 2 : 0)); S.fl.con = S.age;
    const owe = f => seize(S, Math.round(due + (hot.some(c => c.k === 'tax') ? due : 0) + f)), pay = p => p ? X(' Bạn nộp lại và nộp phạt {v}.', ' Repayment and fines take {v}.', { v: M(p) }) : ['', ''], join = (a, b) => [a[0] + b[0], a[1] + b[1]];
    if (canFine && chance(S, 0.65)) { clear(S, ks); S.fl.record = S.age; S.fl.recEnd = S.age + 1; lose(S); g.fx({ joy: -14, rep: -14 }); return join(X('Tòa phạt tiền bạn về tội {w}, không phải đi tù.', 'The court fines you for {w}, with no prison term.', { w }), pay(owe(fine))); }
    if (!life && yrs <= 3 && !old && frac >= 0.75 && chance(S, { self: 0.9, tell: 0.8, confess: 0.6, law: 0.5, deny: 0.12 }[mode] || 0)) {
      const tr = clamp(yrs * 2, 1, 5); clear(S, ks); S.fl.record = S.age; S.fl.treo = S.age + tr; S.fl.recEnd = S.age + tr + 1; lose(S); g.fx({ joy: -18, rep: -18 });
      return join(X('Tòa tuyên bạn {n} năm tù nhưng cho hưởng án treo về tội {w}, thử thách {t} năm.', 'The court gives you {n} years for {w}, suspended, with {t} years of probation.', { n: yrs, w, t: tr }), pay(owe(extra)));
    }
    if (S.fl.treo > S.age) yrs = Math.min(30, yrs + 2);
    clear(S, ks); delete S.fl.treo; delete S.fl.recEnd;
    const t = SY.jail(S, life ? 22 : yrs, X('tội {w}', '{w}', { w })); if (life) S.jail.life = 1; S.fl.recN = life ? 30 : yrs;
    return join(life ? X('Tòa tuyên phạt bạn tù chung thân về tội {w}.', 'The court sentences you to life in prison for {w}.', { w }) : t, pay(owe(extra)));
  };
  SY.runAway = function (S, ks) {
    const g = SY.G(S), b = box(S); if (S.job) SY.leaveJob(S, 'jail'); SY.leaveBiz(S, 0.6); if (S.party) S.party = null; b.run = S.age; b.k = ks; g.fx({ joy: -16, rep: -15, hp: -3 });
    for (const r of S.rel) if (r.alive && ['spouse', 'partner', 'child', 'mother', 'father'].includes(r.role)) r.c = clamp(r.c - 12);
    return ['Bạn đi trong đêm với một ba lô. Sáng hôm sau, lệnh truy nã có ảnh bạn, tấm ảnh thẻ xấu nhất.', 'You leave at night with one rucksack. By morning there is a wanted notice with your picture, the worst ID photo you ever took.'];
  };

  SY.sinYear = function (S) {
    const g = SY.G(S); if (SY.viceYear) SY.viceYear(S);
    if (S.jail && S.jail.w) return;
    if (S.jail) { S.fl.recN = S.fl.recN || S.jail.tot || 5; if (!S.q.length && chance(S, 0.45)) { const l = Object.values(SY.EV).filter(e => e.jl && !(S.last[e.id] > S.age - 4) && (!e.when || e.when(S, g))), e = wpick(S, l, x => x.w || 1); if (e) SY.enqueue(S, e.id); } return; }
    if (S.fl.record !== undefined) {
      if (S.fl.recEnd === undefined) { const n = S.fl.recN || 5; S.fl.recEnd = S.age + (n <= 5 ? 2 : n <= 15 ? 3 : 5); }
      else if (S.age >= S.fl.recEnd) { delete S.fl.record; delete S.fl.recEnd; delete S.fl.recN; S.fl.con = S.fl.con || S.age; log(S, ['Đã hết thời hạn mà không phạm tội mới, bạn được xóa án tích.', 'The waiting period passes with no new offence and your criminal record is cleared.'], 'gov'); g.fx({ joy: 6, rep: 3 }); S.d = null; }
    }
    if (S.mil || S.abroad) return;
    const s = S.sin;
    if (s && s.run !== undefined) {
      if (S.q.length) return;
      if (chance(S, 0.35)) { const t = SY.trial(S, s.k, 'caught'); S.d = null; log(S, ['Có người nhận ra bạn ở bến xe. Cuộc trốn chạy kết thúc.', 'Someone recognises you at a bus station. The run is over.'], 'gov'); log(S, t, 'gov'); }
      else { g.fx({ joy: -8, hp: -3 }); S.d = null; log(S, pick(S, [['Thêm một năm trốn truy nã. Bạn đổi chỗ ở ba lần và không dám gọi về nhà.', 'Another year on the run. You move three times and dare not call home.'], ['Bạn làm thuê trả tiền mặt ở nơi không ai hỏi tên. Mỗi lần còi xe hú, bạn đứng dậy.', 'You work for cash where nobody asks your name. Every siren makes you stand up.']]), 'gov'); S.cash += 20 * T; }
      return;
    }
    if (s && s.l.length) {
      /* hết thời hiệu truy cứu: 5, 10, 15 hoặc 20 năm theo khung; nhận hối lộ và tham ô thì trò chơi không cho hết thời hiệu */
      s.l = s.l.filter(c => { const i = tc(c), m = i < 0 ? 3 : C[c.k].b[i][2]; return ['bribe', 'embez'].includes(c.k) || yrsOld(S, c) <= (m <= 3 ? 5 : m <= 7 ? 10 : m <= 15 ? 15 : 20); });
      const hit = s.l.filter(c => chance(S, leak(S, c)));
      if (hit.length && !S.q.some(q => q.id === 'x_moi')) { const ks = s.l.filter(c => hit.includes(c) || chance(S, 0.35)).map(c => c.k); SY.enqueue(S, 'x_moi', { k: ks, w: names(ks), v: M(total(S, ks)) }); return; }
    }
    /* người có chức quyền được mời chào thường hơn, chức càng cao càng nhiều */
    const pw = SY.power(S);
    if (pw >= 1 && S.q.length < 2 && chance(S, 0.08 + 0.05 * pw)) { const e = wpick(S, Object.values(SY.EV).filter(x => x.br && SY.eligible(S, x, g)), x => x.w || 1); if (e) SY.enqueue(S, e.id); }
  };

  /* ---------- việc làm liều, người chơi tự chọn ---------- */
  SY.ACTCAT.sin = ['Phạm luật', 'Breaking the law'];
  const add = SY.addSin = o => SY.addAct(Object.assign({ cat: 'sin', a: [18, 80] }, o, { if: S => SY.kit.free(S) && !(S.sin && S.sin.run !== undefined) && (!o.if || o.if(S)) }));
  const s = (vi, en) => [vi + ' Hậu quả có thể tới sau nhiều năm', en + ' It may catch up with you years later'];
  const comp = S => S.biz || null, tr = v => Math.round(v / T) * T;
  add({ id: 'x_cobac', l: ['Đánh bạc ăn tiền', 'Gamble for money'], s: s('Từ 20 triệu là tội phạm.', 'A crime from 20m.'), opts: [10, 50, 200, 1000].map(v => ({ v: String(v), l: X('Đặt {v}', 'Stake {v}', { v: M(v * T) }), c: v * T })), f: (S, g, o) => {
    const v = +o * T; SY.sin(S, 'gamble', v, 0); if (!S.way && g.chance(0.2)) SY.goWay(S, 'bet'); if (g.chance(0.43)) { g.fx({ cash: v, joy: 8 }); return X('Bạn thắng {v} và tin rằng mình có tay.', 'You win {v} and decide you have the touch.', { v: M(v) }); } g.pay(v); g.fx({ joy: -9 }); return X('Bạn thua {v}. Người thắng cũng không nhìn bạn.', 'You lose {v}. Even the winner avoids your eyes.', { v: M(v) }); } });
  add({ id: 'x_song', cost: 30 * T, l: ['Mở sòng bạc trong nhà', 'Run a gambling den at home'], s: s('Tù từ 1 đến 10 năm.', '1 to 10 years in prison.'), f: (S, g) => { const v = tr(g.ri(60, 260) * T); SY.sin(S, 'den', v); g.fx({ cash: v, joy: -5, rep: -5 }); return X('Khách ra vào suốt đêm, bạn thu {v} tiền xâu. Hàng xóm bắt đầu đếm số dép ngoài cửa.', 'Players come and go all night and you take a {v} cut. The neighbours start counting the sandals at your door.', { v: M(v) }); } });
  add({ id: 'x_vaynong', l: ['Cho vay nặng lãi', 'Lend at crushing rates'], s: s('Lãi từ 100% một năm, thu lợi từ 30 triệu là tội phạm.', 'A crime at 100% a year with 30m in gains.'), opts: [50, 200, 1000].map(v => ({ v: String(v), l: X('Bỏ ra {v}', 'Put out {v}', { v: M(v * T) }), c: v * T })), f: (S, g, o) => {
    const v = +o * T; if (g.chance(0.22)) { g.pay(v); g.fx({ joy: -10 }); return X('Người vay bỏ xứ đi trong đêm. Bạn mất {v} và không thể kiện ai.', 'The borrower vanishes overnight. You lose {v} and can sue nobody.', { v: M(v) }); }
    const w = tr(v * (0.9 + SY.rnd(S) * 0.5)); SY.sin(S, 'usury', w); g.fx({ cash: w, rep: -7, joy: -4 }); return X('Bạn thu {v} tiền lãi. Một gia đình bán xe để trả bạn, và bạn biết họ.', 'You collect {v} in interest. One family sells their motorbike to pay you, and you know them.', { v: M(w) }); } });
  add({ id: 'x_hanggia', cost: 60 * T, l: ['Bán hàng giả', 'Sell counterfeit goods'], s: s('Tù từ 1 đến 15 năm, tùy giá trị hàng.', '1 to 15 years, depending on value.'), f: (S, g) => { const v = tr(g.ri(110, 300) * T); SY.sin(S, 'fake', v * 1.5, v - 60 * T); g.fx({ cash: v, rep: -5, joy: -4 }); return X('Kem dưỡng da "chính hãng" bán hết trong ba tuần, thu {v}. Có khách hỏi vì sao mặt bị rát.', 'The "authentic" skin cream sells out in three weeks and brings {v}. A customer asks why her face burns.', { v: M(v) }); } });
  add({ id: 'x_luadao', l: ['Lừa đảo qua mạng', 'Run an online scam'], s: s('Tù tới 20 năm hoặc chung thân.', 'Up to 20 years or life.'), f: (S, g) => { const v = tr((20 + 480 * Math.pow(SY.rnd(S), 2.2)) * T); SY.sin(S, 'fraud', v); g.fx({ cash: v, joy: -12, rep: -4 }); return X('Bạn lấy được {v}. Một người gọi lại mười một lần, lần cuối chỉ để hỏi vì sao.', 'You take {v}. One of them calls back eleven times, the last time only to ask why.', { v: M(v) }); } });
  add({ id: 'x_buonlau', l: ['Buôn lậu', 'Smuggle goods'], s: s('Hàng từ 300 triệu là tội phạm.', 'A crime from 300m of goods.'), opts: [300, 1000, 3000].map(v => ({ v: String(v), l: X('Một chuyến {v}', 'A {v} run', { v: M(v * T) }), c: v * T })), f: (S, g, o) => {
    const v = +o * T; if (g.chance(0.18)) { g.pay(v); SY.sin(S, 'smug', v, 0); SY.sin(S, 'smug', 0, 0); g.fx({ joy: -14 }); return X('Chuyến hàng bị giữ. Bạn mất {v}, tài xế đang được hỏi tên chủ hàng.', 'The shipment is seized. You lose {v}, and the driver is being asked who owns it.', { v: M(v) }); }
    const w = tr(v * (0.25 + SY.rnd(S) * 0.45)); SY.sin(S, 'smug', v, w); g.fx({ cash: w, joy: -5 }); return X('Hàng về tới kho lúc 3 giờ sáng. Bạn lãi {v} và không ngủ được cả tuần.', 'The goods arrive at three in the morning. You clear {v} and do not sleep for a week.', { v: M(w) }); } });
  add({ id: 'x_tronthue', if: comp, l: ['Giấu doanh thu để trốn thuế', 'Hide revenue from the tax office'], s: s('Từ 300 triệu là tội phạm.', 'A crime from 300m.'), f: (S, g) => { const L = S.biz.last || {}, v = tr(Math.max(30 * T, (L.rev || S.biz.cap || 0) * (0.03 + SY.rnd(S) * 0.04))); SY.sin(S, 'tax', v); g.fx({ cash: v, joy: -4 }); return X('Bạn giữ lại {v} tiền thuế. Phần mềm kế toán hỏi "Bạn có chắc không?".', 'You keep back {v} in tax. The accounting software asks "Are you sure?".', { v: M(v) }); } });
  add({ id: 'x_dualot', if: comp, l: ['Đưa tiền để được việc', 'Pay to get things done'], s: s('Đưa hối lộ từ 5 triệu là tội phạm.', 'Giving a bribe is a crime from 5m.'), opts: [20, 300, 1500].map(v => ({ v: String(v), l: X('Phong bì {v}', 'An envelope of {v}', { v: M(v * T) }), c: v * T })), f: (S, g, o) => {
    const v = +o * T; if (g.chance(0.22)) { SY.sin(S, 'give', v, 0); SY.enqueue(S, 'x_moi', { k: ['give'], w: names(['give']), v: M(v) }); g.pay(v); return ['Người nhận lập biên bản ngay trước mặt bạn, có hai người chứng kiến.', 'The official writes it up in front of you, with two witnesses.']; }
    g.pay(v); SY.sin(S, 'give', v, 0); S.biz.q = Math.min(99, S.biz.q + (v > 1e9 ? 24 : v > 1e8 ? 15 : 6)); g.fx({ rep: -2, joy: -3 }); return ['Hồ sơ của bạn được xử lý nhanh lạ thường. Từ nay ai cũng biết bạn là người "biết điều".', 'Your file moves unusually fast. From now on everyone knows you as someone who "understands".']; } });
  const civ = S => !!S.job && S.job.k === 'civil', off = S => SY.power(S) >= 1;
  add({ id: 'x_doi', if: civ, l: ['Gợi ý người ta "cảm ơn"', 'Hint that a thank-you is expected'], s: s('Đòi hối lộ bị xử nặng hơn nhận.', 'Demanding a bribe is punished harder than taking one.'), f: (S, g) => { const v = SY.briefcase(S, g, 0.9); if (g.chance(0.12)) { SY.sin(S, 'bribe', v, 0, 1); SY.enqueue(S, 'x_moi', { k: ['bribe'], w: names(['bribe']), v: M(v) }); return ['Người ta ghi âm. Câu "anh chị cứ liệu" nghe rất rõ.', 'They recorded you. "Use your judgement" comes through very clearly.']; } SY.sin(S, 'bribe', v, v, 1); g.fx({ cash: v, rep: -8, joy: -4, }); g.perf(-3); return X('Hồ sơ nằm trên bàn thêm hai tuần, rồi {v} tới. Người đưa không cười.', 'The file sits two extra weeks, then {v} arrives. The person handing it over does not smile.', { v: M(v) }); } });
  add({ id: 'x_congquy', if: off, l: ['Rút tiền công quỹ', 'Take public money'], s: s('Tham ô từ 5 triệu là tội phạm.', 'Embezzlement is a crime from 5m.'), f: (S, g) => { const v = SY.briefcase(S, g, 1.3); SY.sin(S, 'embez', v); g.fx({ cash: v, joy: -8 }); return X('Bạn hợp thức hóa {v} bằng ba hóa đơn hội nghị. Hội nghị đó không có ai dự.', 'You cover {v} with three conference invoices. Nobody attended that conference.', { v: M(v) }); } });
  add({ id: 'x_chaychuc', if: S => civ(S) && (S.job.plan || 0) < 8, cost: S => [60, 200, 500, 1200, 3000, 6000][Math.max(0, SY.power(S))] * T, l: ['Chạy chức', 'Buy your way up'], s: s('Đưa hối lộ để được quy hoạch.', 'A bribe to get on the succession plan.'), f: (S, g) => { const v = [60, 200, 500, 1200, 3000, 6000][Math.max(0, SY.power(S))] * T; SY.sin(S, 'give', v, 0); if (g.chance(0.6)) { S.job.plan = (S.job.plan || 0) + 1; g.fx({ rep: -2 }); g.perf(4); return ['Đợt quy hoạch có tên bạn. Người nhận tiền dặn: "Coi như chưa gặp nhau".', 'Your name is on the succession plan. The person who took the money says: "We never met."']; } g.fx({ joy: -9 }); return ['Người nhận tiền chuyển công tác. Tiền đi theo, chức thì không tới.', 'The person who took the money is transferred. The money goes too; the post never comes.']; } });
  SY.addAct({ id: 'x_tuthu', cat: 'sin', a: [18, 110], free: 1, if: S => SY.kit.free(S) && !!S.sin && (S.sin.l.length > 0), l: S => S.sin.run !== undefined ? ['Ra đầu thú', 'Turn yourself in'] : ['Tự thú và nộp lại tiền', 'Confess and return the money'], s: S => S.sin.run !== undefined ? ['Mức án nhẹ hơn nhiều so với bị bắt', 'A far lighter sentence than being caught'] : X('Có {n} việc chưa ai biết. Nguy cơ lộ trong năm: {r} (ước tính)', 'Secrets nobody knows yet: {n}. Risk of exposure this year: {r} (estimate)', { n: S.sin.l.length, r: SY.sinRiskT(SY.sinRisk(S)) }), f: S => SY.trial(S, S.sin.l.map(c => c.k), S.sin.run !== undefined ? 'confess' : 'self') });
})(globalThis.SY = globalThis.SY || {});
