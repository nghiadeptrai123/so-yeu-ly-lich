/* Sơ Yếu Lý Lịch: the yearly step. Ageing, school, work, money, health, events. */
(function (SY) {
  'use strict';
  const { clamp, rnd, ri, rn, chance, pick, wpick, X, M, log, person, LAW, law } = SY;

  /* Economy levels in constant end-2026 prices; overwritten from data by SY.index() */
  const ECO = {
    q: [2.13e6, 3.84e6, 5.27e6, 6.97e6, 11.82e6, 25e6, 67e6, 341e6],   // thu nhập đầu người/tháng theo mức sống, xem SY.CLASS
    natInc: 6.01e6, infl: 0.035,
    depNom: 0.0569, homeNom: 0.13, nhxhNom: 0.054, stuNom: 0.066, stemNom: 0.048, consNom: 0.18,
    stock: [0.012, 0.22],                     // chỉ số chứng khoán: xu hướng thực mỗi năm, độ lệch chuẩn
    gold: [0.03, 0.14],                       // lợi suất thực, độ lệch chuẩn
    stuBudget: [6.0e6, 4.5e6, 3.5e6],
    live: [3.6e6, 6.2e6, 12.5e6]                // chi tiêu một người lớn/tháng: tằn tiện, vừa phải, thoải mái
  };
  SY.ECO = ECO;
  const real = nom => (1 + nom) / (1 + ECO.infl) - 1; SY.depRate = () => real(ECO.depNom);

  SY.prov = S => SY.D.prov[S.me.p];
  /* hệ số giá sinh hoạt theo địa phương */
  SY.costK = i => { const p = SY.D.prov[i]; return p.big ? 1.25 : p.city ? 1.02 : 0.85; };
  /* thu nhập một người một tháng của mức sống q ở tỉnh i. Lấy số cả nước nhân tỷ lệ thu nhập của tỉnh: nhóm cao nhất ở Hà Nội ra 16,5 triệu, số khảo sát là 16,1 */
  SY.provInc = i => (SY.D.prov[i].inc || ECO.natInc) / ECO.natInc;
  SY.famPer = (q, i) => ECO.q[q - 1] * SY.provInc(i);
  SY.famIncome = S => Math.round(SY.famPer(S.fam.q, S.me.bp) * S.fam.size * (0.9 + rnd(S) * 0.2) / 1e5) * 1e5;

  /* ---------- event helper object ---------- */
  function G(S) {
    const g = {
      S, X, M, ri: (a, b) => ri(S, a, b), rn: () => rn(S), chance: p => chance(S, p), pick: a => pick(S, a),
      add: (t, k) => log(S, t, k),
      fx(o) {
        S.d = S.d || {};
        for (const k in o) {
          if (!o[k]) continue;
          if (k === 'cash') { S.cash = Math.round(S.cash + o.cash); S.d.cash = (S.d.cash || 0) + Math.round(o.cash); }
          else if (S.st[k] !== undefined) {
            /* càng gần trần càng khó tăng */
            const b = S.st[k], top = { joy: 66, rep: 57, iq: 60 }[k], up = o[k] > 0 && top && b > top ? o[k] * Math.max(0.05, Math.pow((100 - b) / (100 - top), 2)) : o[k];
            S.st[k] = clamp(b + up, k === 'hp' ? 1 : 0, 100);
            S.d[k] = (S.d[k] || 0) + (S.st[k] - b);
          }
        }
        return g;
      },
      rels: role => S.rel.filter(r => r.alive && r.role === role),
      rel: role => S.rel.find(r => r.alive && r.role === role) || null,
      get father() { return g.rel('father'); }, get mother() { return g.rel('mother'); },
      get spouse() { return g.rel('spouse'); }, get partner() { return g.rel('spouse') || g.rel('partner'); },
      get kids() { return g.rels('child'); }, get friend() { return g.rel('friend'); },
      parent() { const a = S.rel.filter(r => r.alive && (r.role === 'father' || r.role === 'mother')); return a.length ? a[0] : null; },
      nm: r => (typeof r === 'string' ? g.rel(r) : r) ? SY.short((typeof r === 'string' ? g.rel(r) : r).n) : '',
      bond(r, d) { const p = typeof r === 'string' ? g.rel(r) : r; if (p) p.c = clamp(p.c + d); return g; },
      newRel: (role, o) => { const r = person(S, role, o); S.rel.push(r); return r; },
      newName: sex => SY.fullname(S, sex),
      push: (id, p) => { S.q.unshift({ id, p: p || {} }); return g; },
      later: (yrs, id, p) => { (S.fut = S.fut || []).push({ a: S.age + yrs, id, p: p || {} }); return g; },
      prov: () => SY.prov(S), region: () => SY.prov(S).reg,
      female: S.me.sex === 'F', male: S.me.sex === 'M',
      /* trả tiền: lấy tiền mặt trước, rồi rút tiết kiệm, thiếu thì vay tiêu dùng */
      pay(v, why) {
        v = Math.round(v);
        if (S.cash < v && S.inv.dep > 0) { const t = Math.min(S.inv.dep, v - S.cash); S.inv.dep -= t; S.cash += t; }
        S.d = S.d || {}; S.d.cash = (S.d.cash || 0) - v;
        if (S.cash >= v) { S.cash -= v; return true; }
        const short = v - Math.max(0, S.cash); S.cash = Math.min(S.cash, 0);
        if (S.age < 18 || (S.edu.uni && !S.job)) { S.cash = 0; return true; }  // gia đình lo
        SY.borrow(S, 'cons', short, 3, why); return false;
      },
      can: v => S.cash + S.inv.dep >= v,
      job: () => S.job, isCivil: () => !!S.job && S.job.k === 'civil', state: () => !!S.job && ['civil', 'unit', 'army', 'police'].includes(S.job.k),
      working: () => !!(S.job || S.biz), student: () => !!S.edu.uni,
      quit: why => SY.leaveJob(S, why || 'quit'),
      raise: r => { if (S.job && S.job.gross) S.job.gross = Math.round(S.job.gross * (1 + r) / 1e5) * 1e5; return g; },
      perf: d => { const j = S.job || S.biz; if (j) j.perf = clamp((j.perf === undefined ? 55 : j.perf) + d); return g; },
      month: () => SY.grossMonth(S),
      die: c => SY.die(S, c), sick: (id) => SY.fallIll(S, id),
      ach: id => { if (!S.ach.includes(id)) S.ach.push(id); return g; }
    };
    return g;
  }
  SY.G = G;

  /* ---------- decisions ---------- */
  function view(S) {
    const q = S.q[0];
    if (!q) return null;
    const ev = SY.EV[q.id];
    const g = G(S), p = q.p || {};
    /* hoàn cảnh đã đổi trong lúc chờ (vừa mất việc, vừa chia tay): bỏ qua sự kiện không còn hợp */
    if (!ev || (ev.when && !ev.when(S, g, p))) { S.q.shift(); return view(S); }
    const v = f => typeof f === 'function' ? f(S, g, p) : f;
    if (ev.ui) return { ui: ev.ui, id: q.id, p, title: v(ev.t), text: v(ev.d) };
    const cs = v(ev.c).filter(c => !c.if || c.if(S, g, p));
    return { id: q.id, p, cat: ev.cat, turn: !!ev.turn, quiet: !!ev.quiet, title: v(ev.t), text: v(ev.d), law: v(ev.law), choices: cs.map(c => ({ label: (l => /\{/.test(l[0] + l[1]) ? SY.X(l[0], l[1], p) : l)(v(c.l)), sub: v(c.s), off: c.off ? c.off(S, g, p) : false })), _c: cs };
  }
  function choose(S, i) {
    const v = view(S);
    if (!v || !v._c || !v._c[i] || v.choices[i].off) return null;
    const c = v._c[i], g = G(S);
    S.q.shift(); S.d = {};
    const r = c.f ? c.f(S, g, v.p) : null;
    const d = S.d; S.d = null;
    if (r && !v.quiet) log(S, r, v.cat || 'life');
    return { text: r, delta: d, title: v.title };
  }
  function enqueue(S, id, p) {
    const ev = SY.EV[id];
    if (!ev) return;
    const g = G(S);
    S.q.push({ id, p: p || (ev.p ? ev.p(S, g) : {}) });
    S.seen[id] = (S.seen[id] || 0) + 1; S.last[id] = S.age;
  }
  Object.assign(SY, { view, choose, enqueue });

  /* ---------- ageing of the people around you ---------- */
  function qAge(age, sex) {
    const T = SY.D.mort[sex];
    for (const [a, b, q] of T) if (age >= a && age < b) return 1 - Math.pow(1 - Math.min(q, 0.9999), 1 / (b - a));
    return Math.min(0.6, 0.3 + (age - 100) * 0.05);
  }
  SY.qAge = qAge;
  /* bảng tử vong của Liên hợp quốc cho nữ sống lâu hơn số liệu Cục Thống kê; hệ số này kéo tuổi thọ của nhân vật về gần 72,3 và 77,3 */
  SY.MORT = { M: 1.2, F: 1.62 };

  function agePeople(S) {
    const g = G(S);
    for (const r of S.rel) {
      if (r.sp) r.sp.age++; for (const x of r.gc || []) x.age++;
      if (!r.alive) continue;
      r.age++;
      const mine = r.role === 'father' || r.role === 'mother' || r.role === 'spouse';
      const drift = r.role === 'child' ? (r.age > 17 ? -1.2 : -0.6) : r.role === 'friend' ? -2.5 : r.role === 'spouse' || r.role === 'partner' ? -2 : r.role === 'sib' ? -0.8 : S.age > 17 ? -1 : -0.3;
      r.c = clamp(r.c + drift + rn(S) * 1.5);
      /* cha mẹ không mất trước khi nhân vật lên 6; con không mất trong trò chơi */
      let q = r.role === 'child' && r.age < 40 ? 0 : qAge(r.age, r.sex);
      if (S.age < 6) q = 0;
      if (chance(S, q)) relDies(S, r, g);
    }
  }
  function relDies(S, r, g) {
    r.alive = false; r.dy = S.year;
    if (r.role === 'ex') return;
    const w = { father: ['Bố bạn', 'Your father'], mother: ['Mẹ bạn', 'Your mother'], spouse: S.me.sex === 'M' ? ['Vợ bạn', 'Your wife'] : ['Chồng bạn', 'Your husband'], sib: r.sex === 'M' ? ['Anh em trai của bạn', 'Your brother'] : ['Chị em gái của bạn', 'Your sister'], partner: ['Người yêu bạn', 'Your partner'], friend: ['Bạn thân của bạn', 'Your close friend'], child: ['Con của bạn', 'Your child'] }[r.role];
    const deep = r.role === 'spouse' || r.role === 'child' ? 28 : r.role === 'father' || r.role === 'mother' ? 22 : 10;
    S.st.joy = clamp(S.st.joy - deep * (0.5 + r.c / 200));
    log(S, X('{w}, {n}, qua đời ở tuổi {a}.', '{w}, {n}, passes away at {a}.', { w, n: r.n, a: r.age }), 'loss');
    /* nối tiếp đời trước thì biết cha hoặc mẹ còn lại giữ bao nhiêu (est); không thì ước theo thu nhập gia đình */
    let got = 0; const kept = S.rel.reduce((s, x) => s + (!x.alive && x.est || 0), 0);
    if ((r.role === 'father' || r.role === 'mother') && (S.age >= 18 || kept) && !g.parent()) {
      const heirs = 1 + S.rel.filter(x => x.alive && x.role === 'sib').length;
      const est = Math.round((kept ? kept * (0.55 + rnd(S) * 0.4) / heirs : 0) / 1e6) * 1e6 || Math.round(S.fam.inc * (10 + S.fam.q * 14) * (0.6 + rnd(S) * 0.8) / heirs / 1e6) * 1e6;
      if (est > 5e6) {
        got = est;
        if (S.age < 18) S.inv.dep += est; else S.cash += est;
        log(S, X('Bạn nhận phần thừa kế {v}. Thừa kế giữa cha mẹ và con được miễn thuế thu nhập cá nhân đối với nhà đất.', 'You inherit {v}. Property inherited between parents and children is exempt from personal income tax.', { v: M(est) }), 'money');
      }
    }
    if (r.role === 'spouse') S.fl.widow = S.age;
    SY.mourn(S, r, got);
  }

  /* ---------- money ---------- */
  SY.rateOf = k => ({ cons: real(ECO.consNom), home: real(ECO.homeNom), noxh: real(ECO.nhxhNom), stu: Math.max(0, real(ECO.stuNom)), stem: Math.max(0.005, real(ECO.stemNom)), biz: real(ECO.consNom - 0.05), firm: real(0.09), policy: Math.max(0.005, real(0.066)), car: real(ECO.homeNom + 0.01) }[k] || 0.08);
  SY.borrow = function (S, k, amt, yrs, why) {
    amt = Math.round(amt);
    if (amt <= 0) return;
    const rate = SY.rateOf(k);
    S.loans.push({ k, bal: amt, rate, yrs, why: why || null });
  };
  const LOAN = { cons: ['Vay tiêu dùng', 'Consumer loan'], home: ['Vay mua nhà', 'Home loan'], noxh: ['Vay nhà ở xã hội', 'Social housing loan'], stu: ['Vay sinh viên', 'Student loan'], stem: ['Vay sinh viên STEM', 'STEM student loan'], biz: ['Vay kinh doanh', 'Business loan'], policy: ['Vay Ngân hàng Chính sách', 'Policy bank loan'], car: ['Vay mua xe', 'Car loan'] };
  SY.LOAN = LOAN;

  function rentMonth(S) {
    const p = SY.prov(S); const fam = !!G(S).spouse || G(S).kids.length > 0;
    return (fam ? p.rent2 : p.rent1) * [0.75, 1, 1.5][S.life - 1];
  }
  SY.ownHome = S => S.assets.find(a => a.k === 'home');
  /* nhà đang ở: căn đầu tiên ở đúng tỉnh mình sống mà không cho thuê. Các căn còn lại mặc định cho thuê, đất thì phải tự chọn */
  SY.liveHome = S => S.assets.find(a => a.k === 'home' && a.let !== 1 && (a.let === 0 || !String(a.id).startsWith('tro@')) && (a.p === undefined || a.p === S.me.p));
  SY.isLet = (S, a) => SY.isProp(a) && !a.noxh && (a.let === 1 || (a.let === undefined && a.k === 'home' && a !== SY.liveHome(S)));
  SY.withParents = S => !S.fl.moved && !!G(S).parent() && S.me.p === S.me.bp && !G(S).spouse;

  /* chi phí một năm của người trưởng thành tự lập, chưa tính trả nợ */
  function costs(S) {
    const g = G(S), k = SY.costK(S.me.p), wp = SY.withParents(S), sp = g.spouse;
    const adults = sp ? 1.72 : 1;
    const o = {};
    o.live = Math.round(ECO.live[S.life - 1] * k * adults * (wp ? 0.62 : 1) * 12);
    o.rent = wp || SY.liveHome(S) || S.job && (S.job.k === 'army') ? 0 : Math.round(rentMonth(S) * 12);
    let kids = 0;
    for (const c of g.kids) if (c.age < 22 && !c.indep) kids += (c.age < 6 ? 2.6e6 : c.age < 18 ? 3.1e6 : 5.2e6) * [0.7, 1, 1.9][S.life - 1] * k * 12;
    o.kids = Math.round(kids);
    o.sup = S.fl.support && g.parent() ? S.fl.support * 12 : 0;
    o.veh = S.assets.reduce((s, a) => s + SY.upkeep(a), 0);
    o.total = o.live + o.rent + o.kids + o.sup + o.veh;
    return o;
  }
  SY.costs = costs;

  function moneyYear(S) {
    const g = G(S), adult = S.age >= 19 && !S.edu.uni && !S.mil && !S.jail && S.edu.lv !== 'voc' && (S.job || S.biz || S.ret || S.fl.moved || S.age >= 23 || g.spouse);
    const led = { inc: 0, out: 0, items: [] };
    /* lợi suất tài sản tài chính, giá thực */
    if (S.inv.dep > 0) S.inv.dep = Math.round(S.inv.dep * (1 + real(ECO.depNom)));
    const rs = S.mk.stock, rg = Math.max(-0.4, ECO.gold[0] + ECO.gold[1] * rn(S));
    S.mk.gold = rg; SY.portfolioYear(S);
    if (S.inv.stock > 0) {
      S.inv.stock = Math.round(S.inv.stock * (1 + rs));
      if (S.inv.stock > 2e7 && Math.abs(rs) > 0.3) log(S, rs > 0 ? X('Chứng khoán thăng hoa: danh mục của bạn tăng {p}% trong một năm.', 'A roaring market: your portfolio is up {p}% in a year.', { p: Math.round(rs * 100) }) : X('Chứng khoán lao dốc: danh mục của bạn mất {p}%.', 'The market tanks: your portfolio loses {p}%.', { p: Math.round(-rs * 100) }), 'money');
    }
    /* cho thuê: tỷ lệ theo loại nhà đất (ước tính), mỗi năm có 12% khả năng trống khách nửa năm; tiền thuê tới 1 tỷ một năm không phải nộp thuế thu nhập */
    let lets = 0; const empty = [];
    for (const a of S.assets) if (SY.isLet(S, a)) { const v = a.v * SY.rentYield(a), e = chance(S, 0.12); if (e) empty.push(a); a.ry = Math.round(v * (e ? 0.5 : 1)); lets += a.ry; } else delete a.ry;
    if (empty.length) log(S, X('{n} trống khách nửa năm, tiền thuê năm nay giảm một nửa.', 'Your {m} stands empty for half the year, so its rent is halved.', { n: empty[0].n[0], m: SY.low(empty[0].n)[1] }), 'money');
    if (lets) { const t = Math.max(0, lets - 1e9) * 0.05; S.cash += Math.round(lets - t); S.tot.tax += Math.round(t); led.inc += lets; }
    if (S.inv.gold > 0) S.inv.gold = Math.round(S.inv.gold * (1 + rg));
    for (const a of S.assets) {
      if (SY.isProp(a)) a.v = Math.round(a.v * (1 + 0.018 + SY.zoneVol(a) * rn(S)));
      else a.v = Math.round(a.v * (a.k === 'car' ? 0.87 : 0.88));
      a.y = (a.y || 0) + 1;
    }
    if (adult) {
      const c = costs(S), sp = g.spouse;
      if (sp && sp.net) { S.cash += sp.net; led.inc += sp.net; }
      S.cash -= c.total; led.out += c.total; led.c = c;
      S.lastCost = c;
    }
    /* trả nợ */
    for (const l of S.loans) {
      const grace = (l.k === 'stu' || l.k === 'stem') && (S.edu.uni || S.gradAge !== undefined && S.age - S.gradAge < 1);
      if (grace) continue;
      const pay = Math.min(law.annuity(l.bal, l.rate, l.yrs), Math.round(l.bal * (1 + l.rate)));
      S.cash -= pay; led.out += pay; l.paid = pay;
      l.bal = Math.max(0, Math.round(l.bal * (1 + l.rate) - pay)); l.yrs--;
    }
    const done = S.loans.filter(l => l.bal < 1000 || l.yrs <= 0);
    for (const l of done) if (l.k === 'home' || l.k === 'noxh' || l.k === 'stu' || l.k === 'stem') log(S, X('Bạn trả xong khoản {l}.', 'You pay off your {l}.', { l: [LOAN[l.k][0].toLowerCase(), LOAN[l.k][1].toLowerCase()] }), 'money');
    S.loans = S.loans.filter(l => !done.includes(l));
    S.led = led;
    /* thiếu tiền: rút tiết kiệm, bán vàng, cổ phiếu, rồi mới nợ */
    if (S.cash < 0) {
      for (const k of ['dep', 'gold', 'stock']) if (S.cash < 0 && S.inv[k] > 0) { const t = Math.min(S.inv[k], -S.cash); S.inv[k] -= t; S.cash += t; }
      if (S.cash < 0) SY.liquidate(S);
    }
    if (S.cash < 0) {
      const lack = -S.cash;
      const help = g.parent() && S.fam.q >= 3 && S.age < 40 ? Math.min(lack, S.fam.inc * (S.fam.q - 1) * 0.5) : 0;
      if (help > 1e6) { S.cash += Math.round(help); if (!S.yr.help) { S.yr.help = 1; log(S, X('Bố mẹ gửi thêm {v} để bạn trang trải.', 'Your parents send {v} to help you get by.', { v: M(help) }), 'money'); } }
      if (S.cash < 0) {
        const consDebt = () => S.loans.filter(l => l.k === 'cons').reduce((s, l) => s + l.bal, 0), debt = consDebt();
        S.fl.broke = (S.fl.broke || 0) + 1;
        /* hết cửa vay: bán xe, rồi bán nhà để trả nợ */
        const cap = Math.max(40e6, 0.5 * led.inc + 6 * (S.job ? SY.grossMonth(S) : 0));
        for (const k of ['car', 'land', 'home']) if (S.cash < 0 && debt - S.cash > cap) { const i = S.assets.findIndex(a => a.k === k); if (i >= 0 && SY.sell) SY.sell(S, i); }
        if (S.cash > 0) for (const l of S.loans.filter(l => l.k === 'cons')) { const t = Math.min(l.bal, S.cash); l.bal -= t; S.cash -= t; }
        S.loans = S.loans.filter(l => l.bal >= 1000);
        const can = clamp(cap - consDebt(), 0, Math.max(0, -S.cash));
        if (can > 0) { SY.borrow(S, 'cons', can, 3); S.st.joy = clamp(S.st.joy - 6); log(S, X('Chi vượt thu, bạn phải vay thêm {v}.', 'You spend more than you earn and borrow {v}.', { v: M(can) }), 'money'); }
        /* phần không ai cho vay nữa thì phải nhịn */
        if (S.cash + can < -1e6) { S.life = 1; S.st.joy = clamp(S.st.joy - 5); S.st.hp = clamp(S.st.hp - 2, 1); log(S, X('Không ai cho vay thêm. Bạn cắt mọi khoản chi, năm nay thiếu hụt {v}.', 'Nobody will lend you more. You cut everything and still go {v} short this year.', { v: M(-S.cash - can) }), 'money'); }
        S.cash = Math.max(0, S.cash);
        if (consDebt() > 60e6 && S.fl.broke >= 3) SY.enqueue(S, 'm_vono');
      }
    } else if (S.fl.broke) S.fl.broke = Math.max(0, S.fl.broke - 1);
  }
  SY.netWorth = S => S.cash + S.inv.dep + S.inv.stock + S.inv.gold + S.assets.reduce((s, a) => s + a.v, 0) + SY.exVal(S) + SY.allBiz(S).reduce((s, b) => s + (b.val || 0), 0) - S.loans.reduce((s, l) => s + l.bal, 0);

  /* ---------- health ---------- */
  const expHp = a => a < 30 ? 80 : Math.max(18, 80 - (a - 30) * 0.8);
  SY.expHp = expHp;
  function healthYear(S) {
    const f = S.fl;
    const t = expHp(S.age) + (f.gym ? 6 : 0) - (f.smoke ? 9 : 0) - (f.drink ? 5 : 0) - SY.scar(S) - (S.eff === 2 && (S.job || S.biz) ? 3 : 0) - (f.chronic ? (f.treat ? 3 : 9) : 0) + (S.life === 3 ? 1 : S.life === 1 ? -2 : 0);
    S.st.hp = clamp(S.st.hp + (t - S.st.hp) * 0.22 + rn(S) * 2, 1);
    const g = G(S);
    const fam = S.rel.filter(r => r.alive && r.role !== 'friend');
    const cl = fam.length ? fam.reduce((s, r) => s + r.c, 0) / fam.length : 35;
    const tj = 56 + (cl - 58) * 0.22 + (g.partner ? 4 : S.age > 27 ? -3 : 0) + (g.kids.length ? 3 : 0) + [-6, 0, 5][S.life - 1] * (S.age >= 22 ? 1 : 0)
      - (S.eff === 2 ? 6 : 0) + (S.eff === 0 ? 3 : 0) - (S.fl.broke ? 9 : 0) + (S.st.hp - 60) * 0.12 + (S.job && S.age > 21 ? 2 : S.age > 24 && S.age < 60 && !S.biz && !S.edu.uni ? -8 : 0);
    S.st.joy = clamp(S.st.joy + (tj - S.st.joy) * 0.3 + rn(S) * 4);
    S.st.rep = clamp(S.st.rep + (50 - S.st.rep) * 0.065);
    if (S.age > 45) S.st.iq = clamp(S.st.iq - (S.age > 68 ? 0.7 : 0.15));
  }

  const CAUSE = [
    { id: 'tim', t: ['bệnh tim mạch', 'heart disease'], w: a => a < 35 ? 0.6 : 2 + a / 18 },
    { id: 'dotquy', t: ['đột quỵ', 'a stroke'], w: a => a < 35 ? 0.4 : 2.4 + a / 14 },
    { id: 'ungthu', t: ['ung thư', 'cancer'], w: a => a < 30 ? 0.5 : a < 75 ? 5 : 3.5 },
    { id: 'phoi', t: ['bệnh phổi mạn tính', 'chronic lung disease'], w: a => a < 50 ? 0.2 : 2.2 },
    { id: 'tieuduong', t: ['biến chứng tiểu đường', 'complications of diabetes'], w: a => a < 40 ? 0.1 : 1.5 },
    { id: 'gan', t: ['bệnh gan', 'liver disease'], w: a => a < 30 ? 0.1 : 1.2 },
    { id: 'giaothong', t: ['tai nạn giao thông', 'a traffic accident'], w: a => a < 15 ? 2 : a < 50 ? 6 : 1.3 },
    { id: 'gia', t: ['tuổi già, ra đi trong giấc ngủ', 'old age, asleep at home'], w: a => a > 78 ? (a - 74) * 0.9 : 0 }
  ];
  SY.ACC = 0.25;
  const NEAR = [['Một vụ va chạm suýt lấy mạng bạn. Mũ bảo hiểm vỡ đôi, còn bạn thì không.', 'A crash nearly kills you. Your helmet splits in two. You do not.'], ['Xe tải mất phanh dừng cách bạn nửa mét. Bạn ngồi bên đường mười phút mới đứng dậy được.', 'A truck with no brakes stops half a metre away. It takes you ten minutes to stand up again.'], ['Bạn trượt xe ngày mưa, xây xát và lành lại. Từ đó bạn đi chậm hơn hẳn.', 'You skid in the rain, get scraped and heal. After that you ride a good deal slower.']];
  function mortality(S) {
    if (S.age < 6) return;                      // trò chơi không mô phỏng tử vong dưới 6 tuổi
    const k = clamp(Math.exp((expHp(S.age) - S.st.hp) / 17), 0.3, 9);
    if (chance(S, Math.min(0.95, qAge(S.age, S.me.sex) * SY.MORT[S.me.sex] * k))) {
      const c = wpick(S, CAUSE, x => x.w(S.age) * (x.id === 'phoi' && S.fl.smoke ? 3 : x.id === 'gan' && S.fl.drink ? 3 : 1));
      /* phần lớn tai nạn đáng ra chết người chỉ còn là một lần thoát nạn: trò chơi cố ý để đời người dài hơn */
      if (c.id === 'giaothong' && !chance(S, SY.ACC)) { S.st.hp = clamp(S.st.hp - 5, 1); S.st.joy = clamp(S.st.joy - 4); log(S, pick(S, NEAR), 'hp'); return; }
      SY.die(S, c.t);
    }
  }
  SY.die = function (S, cause) {
    if (!S.alive) return;
    S.alive = false; S.cause = cause; S.q = [];
    log(S, X('Bạn qua đời ở tuổi {a} vì {c}.', 'You die at {a} of {c}.', { a: S.age, c: cause }), 'end');
  };
  SY.CAUSE = CAUSE;

  /* ---------- random events ---------- */
  function eligible(S, ev, g) {
    if (ev.milestone || ev.chain || ev.turn || !ev.a) return false;
    if (S.age < ev.a[0] || S.age > ev.a[1]) return false;
    if (ev.once !== false && S.seen[ev.id] && !ev.cd) return false;
    if (ev.cd && S.last[ev.id] !== undefined && S.age - S.last[ev.id] < ev.cd) return false;
    if (ev.max && (S.seen[ev.id] || 0) >= ev.max) return false;
    return !ev.when || !!ev.when(S, g);
  }
  SY.eligible = eligible;
  /* câu chưa gặp được ưu tiên: đã gặp trong đời này thì hiếm khi quay lại, S.old ghi câu đó đã gặp cách đây mấy đời, càng gần càng ít khi gặp lại */
  const evw = (S, g, e) => (typeof e.w === 'function' ? e.w(S, g) : e.w || 1) * (e.lu ? SY.lure(S) : 1) * (S.seen[e.id] ? 0.04 : 1) * (S.old && S.old[e.id] ? [1, 0.04, 0.12, 0.35][S.old[e.id]] || 1 : 1);
  function randomEvents(S) {
    const g = G(S);
    /* sự kiện đã hẹn trước */
    if (S.fut && S.fut.length) {
      const due = S.fut.filter(f => f.a <= S.age); S.fut = S.fut.filter(f => f.a > S.age);
      /* đang ở tù, đi lính, ở nước ngoài thì chuyện nhà chờ sang năm; mỗi năm một chuyện hẹn trước */
      const away = S.jail || S.mil || S.abroad || SY.wayOut(S); let told = 0;
      for (const f of due) { const ev = SY.EV[f.id]; if (!ev || (ev.a && S.age > ev.a[1])) continue; if (away || told) { S.fut.push(Object.assign(f, { a: S.age + 1 })); continue; } if (!ev.when || ev.when(S, g, f.p)) { enqueue(S, f.id, f.p); told = 1; } }
    }
    const room = 2 - S.q.length;
    if (room <= 0 || S.jail || SY.wayOut(S)) return;
    const pool = Object.values(SY.EV).filter(ev => eligible(S, ev, g));
    const act = pool.filter(e => e.c), pas = pool.filter(e => !e.c && e.f);
    let n = wpick(S, [[0, 14], [1, 62], [2, 24]], x => x[1])[0];
    n = Math.min(n, room);
    for (let i = 0; i < n; i++) {
      const left = act.filter(e => !S.q.some(q => q.id === e.id));
      const ev = wpick(S, left, e => evw(S, g, e));
      if (ev) enqueue(S, ev.id);
    }
    if (pas.length && chance(S, 0.5)) {
      const ev = wpick(S, pas, e => evw(S, g, e));
      if (ev) {
        S.seen[ev.id] = (S.seen[ev.id] || 0) + 1; S.last[ev.id] = S.age;
        const t = ev.f(S, g, ev.p ? ev.p(S, g) : {});
        if (t) log(S, t, ev.cat || 'life');
      }
    }
  }

  /* ---------- the yearly step ---------- */
  SY.ageUp = function (S) {
    if (!S.alive || S.q.length) return false;
    S.age++; S.year++; S.yr = {}; S.board = null; S.d = null;
    S.log.push({ a: S.age, y: S.year, i: [] });
    agePeople(S);
    if (S.age < 12 && !S.fl.noSib) SY.maybeSibling(S);
    SY.schoolYear(S);
    SY.marketYear(S);
    SY.workYear(S);
    if (S.age >= 18) moneyYear(S); else SY.pocket(S);
    SY.familyYear(S);
    SY.sinYear(S);
    healthYear(S);
    mortality(S);
    if (!S.alive || SY.wayDeath(S)) return true;
    SY.milestones(S);
    SY.wayYear(S);
    randomEvents(S);
    const cur = S.log[S.log.length - 1];
    if (!cur.i.length && !S.q.length) log(S, SY.quiet(S), 'life');
    return true;
  };

  SY.pocket = function (S) {
    if (S.age < 6) return;
    S.cash = Math.round((S.cash + S.fam.inc * 0.004 * (S.age / 10)) / 1e3) * 1e3;
  };
  SY.maybeSibling = function (S) {
    const mom = S.rel.find(r => r.role === 'mother');
    const n = S.rel.filter(r => r.role === 'sib').length;
    if (!mom || !mom.alive || mom.age > 42 || n >= 3) return;
    const p = [0.17, 0.05, 0.015][n] * (S.age <= 7 ? 1 : 0.45);
    if (S.age >= 2 && chance(S, p)) {
      const sx = chance(S, SY.BOY) ? 'M' : 'F', r = person(S, 'sib', { n: S.me.n.split(' ')[0] + ' ' + SY.given(S, sx), sex: sx, age: 0, c: 65 });
      S.rel.push(r); S.fam.size++;
      log(S, X('Mẹ sinh thêm {s}, đặt tên là {n}. Bạn lên chức {t}.', 'Your mother has {s}, named {n}. You are now a big {t}.', { s: sx === 'M' ? ['em trai', 'a baby boy'] : ['em gái', 'a baby girl'], n: r.n, t: S.me.sex === 'M' ? ['anh', 'brother'] : ['chị', 'sister'] }), 'love');
    }
  };
  const QUIET = [
    [['Một năm êm ả. Cả nhà đủ bữa cơm tối.', 'A quiet year. Everyone makes it to dinner.'], 0, 200],
    [['Năm nay chẳng có gì đáng ghi vào sổ, và thế là may.', 'Nothing worth writing down this year, which is a kind of luck.'], 10, 200],
    [['Bạn cao thêm vài phân, quần lại ngắn.', 'You grow a few centimetres and your trousers are short again.'], 5, 16],
    [['Bạn thuộc thêm mấy bài đồng dao.', 'You learn a few more nursery rhymes.'], 2, 6],
    [['Ngày nào cũng giống ngày nào, trừ ngày lĩnh lương.', 'Every day looks like the last, except payday.'], 22, 60],
    [['Bạn trồng thêm mấy chậu cây ngoài hiên.', 'You put a few more plants on the porch.'], 50, 200]
  ];
  SY.quiet = S => S.way ? ['Một năm nữa trên con đường đó. Bạn thôi đếm những thứ đã mất.', 'Another year on that road. You stop counting what is gone.'] : pick(S, QUIET.filter(q => S.age >= q[1] && S.age <= q[2]))[0];

  /* tua nhanh tới khi có việc cần quyết định */
  SY.skip = function (S, max) {
    let n = 0;
    while (S.alive && !S.q.length && n < (max || 10)) { SY.ageUp(S); n++; if (S.stop) { S.stop = false; break; } }
    return n;
  };
})(globalThis.SY = globalThis.SY || {});
