/* Sơ Yếu Lý Lịch: money going in and out of a business (capital, loans, investors) and the owner's projects. Pure logic.
   Extra fields on a business b, all optional so old saves keep working: kf size its capital can carry, debt, tech 0-5, tm, esop, ex, fr, ceo */
(function (SY) {
  'use strict';
  const { clamp, rnd, chance, X, M, log, LAW } = SY, m6 = v => Math.round(v / 1e6) * 1e6, low = t => SY.low(t);
  SY.CAPMIN = 10e6;
  /* thêm vốn thì quy mô tăng theo lũy thừa 0,55 với công ty (góp gấp đôi: lớn thêm khoảng 46%), 0,3 với hộ kinh doanh (khoảng 23%). Thông số trò chơi */
  /* công ty càng lớn thì thêm vốn càng ít tác dụng: từ 3 lần quy mô ban đầu, số mũ giảm dần theo log */
  SY.DIM = 1;
  const POW = b => SY.isCo(b) ? 0.55 / (1 + SY.DIM * Math.max(0, Math.log(b.g / 3))) : 0.3, liq = b => SY.firmCash(b), base = b => Math.max(b.eq + (b.debt || 0) - liq(b), b.cap * b.g, 1e6), factor = (b, v) => Math.pow(Math.max(0.2, (base(b) + v) / base(b)), POW(b));
  const grow = (b, v) => { const f = factor(b, v); b.kf = (b.kf || 1) * f; b.g *= f; };
  const total = b => b.val / b.own, r3 = v => Math.round(v * 1000) / 1000, have = S => S.cash + S.inv.dep;
  /* ai trả tiền cho việc của công ty: 1 quỹ công ty, 0 tiền của chủ. Hộ kinh doanh luôn là tiền của chủ */
  SY.payer = b => SY.isCo(b) ? b.src !== undefined ? b.src : 1 : 0;
  SY.setPayer = (b, v) => { if (!SY.isCo(b) || ![0, 1].includes(v)) return null; b.src = v; return { ok: true }; };
  /* chi phí thường ngày trong sự kiện: quỹ công ty trả nếu đủ, không thì chủ trả */
  SY.firmPay = (S, b, v, g) => { if (b && SY.payer(b) && b.fund >= v) { b.fund -= v; b.eq -= v; return 1; } g.pay(v); return 0; };
  /* tiền của riêng chủ vào cơ sở: phần sở hữu tăng nếu có người góp chung, công ty niêm yết thì phát hành thêm cổ phiếu cho chủ */
  function putIn(b, v, size, full) {
    const V = total(b); if (size) grow(b, v); b.eq += v;
    if (b.own < 1) b.own = Math.min(b.ls ? 0.8 : 1, r3((b.own * V + v) / (V + v)));
    if (b.ls) { b.ls.n += Math.round(v / b.ls.p); b.val = Math.round(b.ls.p * b.ls.n * b.own); } else b.val = Math.round((V + v * (full ? 1 : 0.9)) * b.own);
  }
  /* quy mô thay đổi bao nhiêu phần trăm nếu thêm hoặc bớt v */
  SY.capEst = (b, v) => Math.round((factor(b, v) - 1) * 100);
  SY.firmRate = () => SY.rateOf('firm');

  /* số tiền lớn nhất và lý do không làm được. k: in góp, loan công ty vay, pay trả nợ, out rút; riêng công ty: exp mở rộng bằng quỹ, sb và ss mua, bán quỹ chỉ số bằng quỹ */
  SY.capLim = function (S, b, k) {
    if (b.off) return { max: 0, off: ['Bạn không còn điều hành cơ sở này', 'You no longer run this business'] };
    const co = SY.isCo(b), l = b.last, no = (max, off) => ({ max: Math.max(0, Math.floor(max / 1e6) * 1e6), off: off || (max < SY.CAPMIN && k !== 'pay' ? X('Cần ít nhất {v}', 'At least {v} is needed', { v: M(SY.CAPMIN) }) : null) });
    if (k === 'exp' || k === 'sb') return no(b.fund || 0, !co ? ['Chỉ công ty mới có quỹ riêng', 'Only a company has its own fund'] : null);
    if (k === 'ss') return { max: Math.floor(b.sh || 0), off: b.sh ? null : ['Công ty chưa giữ quỹ chỉ số', 'The company holds no index fund'] };
    if (k === 'in') { let mx = have(S); if (b.ls) { const V = total(b); mx = Math.min(mx, (0.8 - b.own) * V / 0.2); if (b.own >= 0.795) return no(0, ['Công chúng phải nắm ít nhất 20%', 'The public must hold at least 20%']); } return no(mx); }
    if (k === 'loan') return no(l ? Math.min(b.eq * 0.8, l.profit * 0.4 / SY.firmRate()) - (b.debt || 0) : 0, !co ? ['Chỉ công ty mới vay đứng tên công ty', 'Only a company can borrow in its own name'] : !b.y ? ['Hãy chạy một năm đã', 'Run it for a year first'] : l.profit <= 0 ? ['Công ty phải đang có lãi', 'The company must be making a profit'] : b.q < 45 ? ['Ngân hàng cần sức khỏe công ty từ 45', 'The bank wants business health of 45 or more'] : null);
    if (k === 'pay' && b.debt && SY.payer(b)) return { max: Math.min(b.debt, Math.floor(b.fund)), off: b.fund < 1e6 ? ['Quỹ công ty đang trống', 'The company fund is empty'] : null };
    if (k === 'pay') return b.debt ? { max: Math.min(b.debt, Math.floor(have(S))), off: have(S) < 1e6 ? ['Không đủ tiền', 'Not enough money'] : null } : { max: 0, off: ['Công ty không nợ ngân hàng', 'The company has no bank debt'] };
    const mx = Math.min(b.eq - b.cap, co ? b.fund + 0.3 * Math.max(0, b.eq - liq(b)) : b.eq * 0.3, b.eq - (b.debt || 0) / 0.8);
    return no(mx, b.ls ? ['Công ty niêm yết: hãy bán bớt cổ phiếu trên sàn', 'Listed company: sell shares on the exchange instead'] : S.yr['bz_out' + (b.h || 0)] ? ['Mỗi năm rút một lần', 'Once a year'] : b.y < (co ? 2 : 1) ? (co ? ['Công ty phải hoạt động liên tục từ 2 năm', 'The company must have operated for 2 years without a break'] : ['Hãy chạy một năm đã', 'Run it for a year first']) : mx < SY.CAPMIN ? ['Chỉ rút được phần vượt vốn ban đầu và vẫn phải đủ trả nợ', 'Only money above the starting capital can come out, and debts must stay covered'] : null);
  };
  SY.capMove = function (S, b, k, v) {
    const L = b && SY.capLim(S, b, k); if (!L || L.off || S.q.length || !(v > 0)) return null;
    const small = k === 'pay' || k === 'ss';
    v = small ? Math.min(Math.round(v), L.max) : Math.min(m6(v), L.max); if (k === 'ss' && L.max - v < 1e6) v = L.max; if (v <= 0 || (!small && v < SY.CAPMIN)) return null;
    const g = SY.G(S), nm = SY.bizName(b), o0 = b.own, co = SY.isCo(b); let t;
    if (k === 'exp') { const e = SY.capEst(b, v); grow(b, v); b.fund -= v; t = X('{n} dùng {v} trong quỹ để mở rộng, quy mô tăng {e}%.', '{n} spends {v} of its fund on expansion and grows {e}%.', { n: nm, v: M(v), e }); }
    else if (k === 'sb') { b.fund -= v; b.sh = (b.sh || 0) + v; b.shc = (b.shc || 0) + v; t = X('{n} mua {v} quỹ chỉ số bằng tiền công ty.', '{n} buys {v} of the index fund with company money.', { n: nm, v: M(v) }); }
    else if (k === 'ss') { const c = Math.round(b.shc * v / b.sh), x = Math.max(0, Math.round((v - c) * 0.2)); b.sh -= v; b.shc -= c; if (b.sh < 1) { delete b.sh; delete b.shc; } b.fund += v - x; b.eq -= x; b.val = Math.max(1, Math.round(b.val - x * b.own)); S.tot.tax += Math.round(x * b.own); t = X(x ? '{n} bán {v} quỹ chỉ số, nộp thuế {x}. Tiền về quỹ công ty.' : '{n} bán {v} quỹ chỉ số. Tiền về quỹ công ty.', x ? '{n} sells {v} of the index fund and pays {x} in tax. The money returns to its fund.' : '{n} sells {v} of the index fund. The money returns to its fund.', { n: nm, v: M(v), x: M(x) }); }
    else
    if (k === 'in') { g.pay(v); putIn(b, v, !co, co); if (co) b.fund += v; t = X(b.own !== o0 ? 'Bạn góp thêm {v} vào {n}. Phần của bạn lên {o}%.' : 'Bạn góp thêm {v} vào {n}.', b.own !== o0 ? 'You put another {v} into the {n}. Your share rises to {o}%.' : 'You put another {v} into the {n}.', { v: M(v), n: low(nm), o: SY.num(b.own * 100) }); }
    else if (k === 'loan') { b.fund += v; b.debt = (b.debt || 0) + v; t = X('{n} vay ngân hàng {v}, tiền vào quỹ công ty.', '{n} borrows {v} from the bank. The money goes into its fund.', { n: nm, v: M(v) }); }
    else if (k === 'pay' && SY.payer(b)) { b.fund -= v; b.debt -= v; if (b.debt < 1) delete b.debt; t = X(b.debt ? '{n} lấy {v} trong quỹ trả bớt nợ, còn nợ {r}.' : '{n} lấy {v} trong quỹ trả hết nợ ngân hàng.', b.debt ? '{n} pays {v} off its debts from the fund; {r} is left.' : '{n} uses {v} from its fund to clear its bank debt.', { n: nm, v: M(v), r: M(b.debt || 0) }); }
    else if (k === 'pay') { g.pay(v); b.debt -= v; putIn(b, v, 0); if (b.debt < 1) delete b.debt; t = X(b.debt ? 'Bạn bỏ {v} trả bớt nợ cho {n}, còn nợ {r}.' : 'Bạn bỏ {v} trả hết nợ cho {n}.', b.debt ? 'You pay {v} off the debts of the {n}; {r} is left.' : 'You pay {v} and clear the debts of the {n}.', { v: M(v), n: low(nm), r: M(b.debt || 0) }); }
    else {
      const mine = Math.round(v * b.own), dt = b.own < 1 ? Math.round(mine * 0.05) : 0, f = co ? Math.min(b.fund, v) : 0; if (v > f) grow(b, f - v); if (co) b.fund -= f; b.eq -= v; b.val = Math.max(Math.round(b.cap * 0.25 * b.own), Math.round(b.val - mine)); S.cash += mine - dt; S.tot.tax += dt; S.yr['bz_out' + (b.h || 0)] = 1;
      t = X(v > f ? 'Bạn rút {v} vốn khỏi {n}. Quy mô nhỏ lại.' : 'Bạn rút {v} từ quỹ của {n} về túi mình.', v > f ? 'You take {v} of capital out of the {n}. It gets smaller.' : 'You take {v} out of the fund of the {n}.', { v: M(mine - dt), n: low(nm) });
    }
    S.d = null; log(S, t, 'work'); return { t, v };
  };

  /* ---------- projects ---------- */
  const EXP = ['phanmem', 'thucpham', 'noithat', 'cafe', 'online'], FRA = ['pho', 'cafe', 'trasua', 'nhahang', 'giatla', 'trungtam'];
  const size = b => b.cap * Math.max(1, b.g), cost = (b, k) => Math.max(5e6, m6(size(b) * k));
  const COST = { tech: b => cost(b, 0.12), prod: b => cost(b, 0.08), train: b => cost(b, 0.04), ma: b => cost(b, 0.5), ex: b => cost(b, 0.25), cut: b => cost(b, 0.03), tm: () => 8e6, fr: () => 100e6, back: b => m6(total(b) * Math.min(0.1, 1 - b.own) * 1.15) };
  const PART = { inv10: 0.1, inv: 0.2, inv30: 0.3 };
  const raiseP = b => clamp((b.q - 35) / 55, 0.1, 0.85), prodP = b => clamp(b.q / 110, 0.2, 0.8), maP = b => clamp(b.q / 100, 0.4, 0.85);
  SY.CEOPAY = 600e6;
  SY.firmActs = function (S, b, add, done, lack, own) {
    const co = SY.isCo(b), id = SY.bizT(b).id, y1 = !b.y ? ['Hãy chạy một năm đã', 'Run it for a year first'] : null, one = k => done(k) ? ['Mỗi năm một lần', 'Once a year'] : null, p100 = p => Math.round(p * 100), c = k => COST[k](b), pay = k => lack(c(k));
    const A = (gp, k, l, s, off) => add(k, l, s, off, gp);
    if (co && !b.ls) for (const k in PART) A('cap', k, X('Gọi vốn: bán {p}% cho nhà đầu tư', 'Raise money: sell {p}% to an investor', { p: PART[k] * 100 }), X('Khả năng thành công {p}%. Khoảng {v} vào công ty, không vào túi bạn.', '{p}% chance. About {v} goes into the company, not your pocket.', { p: p100(raiseP(b)), v: M(m6(total(b) * PART[k] * 1.75)) }),
      ['inv10', 'inv', 'inv30'].some(done) ? ['Đã gọi vốn năm nay', 'Already tried this year'] : b.y < 2 ? ['Cần hoạt động từ 2 năm', 'Needs 2 years of trading'] : b.own * (1 - PART[k]) < 0.479 ? ['Bạn không nên bán thêm phần của mình', 'You have already sold enough of it'] : !b.last || b.last.profit <= 0 ? ['Công ty phải đang có lãi', 'The company must be making a profit'] : null);
    if (co && !b.ls && b.own < 1) A('cap', 'back', X('Mua lại {p}% từ người góp chung, {v}', 'Buy back {p}% from the co-owners, {v}', { p: SY.num(Math.min(0.1, 1 - b.own) * 100), v: M(c('back')) }), ['Trả bằng tiền của bạn, cao hơn định giá 15% (thông số trò chơi). Tiền vào túi họ, không vào công ty.', 'You pay with your own money, 15% above the valuation (game setting). It goes to them, not the company.'], one('back') || own(c('back')));
    if (b.ls) A('cap', 'iss', X('Phát hành thêm 20% cổ phiếu, thu {v}', 'Issue 20% more shares for {v}', { v: M(m6(total(b) * 0.17)) }), X('Bán thấp hơn thị giá 15%. Tiền vào công ty, phần của bạn còn {o}%.', 'Sold 15% below the market price. The money goes into the company and your share falls to {o}%.', { o: SY.num(b.own / 1.2 * 100) }),
      one('iss') || (S.year <= b.ls.y ? ['Chờ hết năm đầu lên sàn', 'Wait until the first year after listing is over'] : b.own / 1.2 < 0.2 ? ['Giữ lại ít nhất 20%', 'You must keep at least 20%'] : !b.last || b.last.profit <= 0 ? ['Công ty phải đang có lãi', 'The company must be making a profit'] : null));
    A('dev', 'tech', X('Nâng cấp máy móc, phần mềm, {v}', 'Upgrade machines and software, {v}', { v: M(c('tech')) }), X('Đang ở mức {n}/5. Mỗi mức thêm 3,5% lãi, để lâu thì lỗi thời.', 'Now level {n} of 5. Each level adds 3.5% to profit; it goes out of date in time.', { n: b.tech || 0 }), y1 || one('tech') || ((b.tech || 0) >= 5 ? ['Đã hiện đại nhất', 'Already as modern as it gets'] : pay('tech')));
    A('dev', 'prod', X('Ra sản phẩm, dịch vụ mới, {v}', 'Launch something new, {v}', { v: M(c('prod')) }), X('{p}% được khách đón nhận.', '{p}% chance that customers like it.', { p: p100(prodP(b)) }), y1 || one('prod') || pay('prod'));
    A('dev', 'train', X('Đào tạo nhân viên, {v}', 'Train the staff, {v}', { v: M(c('train')) }), ['Cơ sở khỏe lên. Có người học xong thì xin nghỉ.', 'The business gets healthier. Someone will finish the course and quit.'], one('train') || (b.q >= 90 ? ['Đội ngũ đã rất giỏi', 'The team is already very good'] : pay('train')));
    if (!b.tm) A('dev', 'tm', X('Đăng ký nhãn hiệu, {v}', 'Register the trademark, {v}', { v: M(c('tm')) }), ['Làm một lần. Thêm 3% lãi. Chi phí là ước tính.', 'Once only. Adds 3% to profit. The cost is an estimate.'], pay('tm'));
    if (FRA.includes(id) && co) A('dev', 'fr', X('Nhượng quyền thêm một điểm, {v}', 'Sign up a franchisee, {v}', { v: M(c('fr')) }), X('Đang có {n} điểm. Người khác bỏ vốn mở, bạn thu phí, nhưng khó giữ chất lượng.', 'You have {n}. Others pay to open them and you collect fees, but quality is harder to keep.', { n: b.fr || 0 }), y1 || one('fr') || ((b.fr || 0) >= 10 ? ['Đã đủ điểm nhượng quyền', 'No room for more'] : b.q < 55 ? ['Sức khỏe cơ sở cần từ 55', 'Business health must be 55 or more'] : pay('fr')));
    if (EXP.includes(id) && co && !b.ex) A('dev', 'ex', X('Bán ra nước ngoài, {v}', 'Sell abroad, {v}', { v: M(c('ex')) }), ['Thị trường lớn hơn, doanh thu mỗi năm lên xuống mạnh hơn.', 'A bigger market, with sharper ups and downs each year.'], b.y < 2 ? ['Cần hoạt động từ 2 năm', 'Needs 2 years of trading'] : b.q < 60 ? ['Sức khỏe cơ sở cần từ 60', 'Business health must be 60 or more'] : pay('ex'));
    if (co) A('dev', 'ma', X('Mua lại một đối thủ, {v}', 'Buy out a rival, {v}', { v: M(c('ma')) }), X('{p}% sáp nhập êm. Hỏng thì vẫn lớn hơn, nhưng nội bộ lộn xộn.', '{p}% chance of a smooth merger. Otherwise you still grow, but the place is a mess.', { p: p100(maP(b)) }), b.y < 3 ? ['Cần hoạt động từ 3 năm', 'Needs 3 years of trading'] : one('ma') || pay('ma'));
    if (S.biz && b !== S.biz && !S.job) A('run', 'swap', ['Tự đứng ra điều hành cơ sở này', 'Run this one yourself'], X('Thuê quản lý trông {n} thay bạn.', 'A hired manager takes over the {n}.', { n: low(SY.bizName(S.biz)) }), S.age >= SY.BIZAGE ? ['Bạn đã cần thuê quản lý', 'You need hired managers now'] : S.biz.off ? ['Không đổi được lúc này', 'Not possible right now'] : one('swap'));
    if (co) A('run', 'ceo', b.ceo ? ['Thôi thuê giám đốc điều hành', 'Let the chief executive go'] : X('Thuê giám đốc điều hành, {v} một năm', 'Hire a chief executive, {v} a year', { v: M(SY.CEOPAY) }), ['Công ty khỏe lên đều. Khi bạn không tự điều hành thì đỡ hụt lãi. Lương là ước tính.', 'The company gets steadily healthier, and loses less profit when you do not run it yourself. The pay is an estimate.'], one('ceo'));
    if (co && !b.esop) A('run', 'esop', ['Chia 5% cổ phần cho nhân viên', 'Give 5% of the shares to staff'], ['Làm một lần. Sức khỏe cơ sở tăng mạnh, phần của bạn giảm.', 'Once only. Business health jumps and your share shrinks.'], y1 || (b.own * 0.95 < (b.ls ? 0.2 : 0.479) ? ['Phần của bạn đã ít', 'Your share is already small'] : null));
    if (b.q < 50) A('run', 'cut', X('Tái cơ cấu, cắt giảm nhân sự, {v}', 'Restructure and cut jobs, {v}', { v: M(c('cut')) }), ['Cứu cơ sở đang yếu. Mất uy tín, mất ngủ.', 'Rescues a weak business. Costs you your good name and some sleep.'], y1 || one('cut') || pay('cut'));
  };
  /* chi phí mất đi (đào tạo, sản phẩm mới): trừ vào vốn. Đầu tư còn lại trong công ty (máy móc, mua đối thủ): quỹ chỉ đổi thành tài sản */
  const spend = (b, g, k) => { const v = COST[k](b); if (SY.payer(b)) { b.fund -= v; b.eq = Math.max(1, b.eq - v); b.val = Math.max(1, Math.round(b.val - v * b.own)); } else g.pay(v); return v; };
  const asset = (b, g, k, size) => { const v = COST[k](b); if (SY.payer(b)) { if (size) grow(b, v); b.fund -= v; } else { g.pay(v); putIn(b, v, size); } return v; };
  const raise = part => (S, b) => {
    if (!chance(S, raiseP(b))) return ['Nhà đầu tư khen ý tưởng, ăn hết đĩa hoa quả rồi về.', 'The investors praise the idea, finish the fruit plate and leave.'];
    const v = m6(total(b) * part * 1.75); b.eq += v; b.fund += v; b.own = r3(b.own * (1 - part)); b.val = Math.round(b.val * (1 - part) * (1 + 1.5 * part));
    return X('{n} nhận {v} vốn mới vào quỹ. Bạn còn giữ {p}%.', '{n} takes {v} of new money into its fund. You still hold {p}%.', { n: SY.bizName(b), v: M(v), p: SY.num(b.own * 100) });
  };
  SY.FIRM = {
    inv10: raise(0.1), inv: raise(0.2), inv30: raise(0.3),
    back(S, b, g) { const p = Math.min(0.1, 1 - b.own), V = total(b); g.pay(COST.back(b)); b.own = r3(b.own + p); b.val = Math.round(V * b.own); return X('Bạn mua lại một phần {n}, giờ giữ {o}%.', 'You buy back part of the {n} and now hold {o}%.', { n: low(SY.bizName(b)), o: SY.num(b.own * 100) }); },
    iss(S, b) { const v = m6(total(b) * 0.17), L = b.ls; b.fund += v; b.eq += v; L.n = Math.round(L.n * 1.2); L.p = SY.tick(L.p * 1.17 / 1.2); if (L.h.length) L.h[L.h.length - 1] = L.p; b.own = r3(b.own / 1.2); b.val = Math.round(L.p * L.n * b.own); return X('{n} phát hành thêm cổ phiếu, thu {v}. Bạn còn giữ {o}%.', '{n} issues new shares for {v}. You still hold {o}%.', { n: SY.bizName(b), v: M(v), o: SY.num(b.own * 100) }); },
    tech(S, b, g) { asset(b, g, 'tech'); b.tech = (b.tech || 0) + 1; return X('{n} thay máy móc và phần mềm mới, lên mức {k}/5. Ba ngày đầu không ai biết bật.', '{n} gets new machines and software, level {k} of 5. For three days nobody can switch them on.', { n: SY.bizName(b), k: b.tech }); },
    prod(S, b, g) { const p = prodP(b); spend(b, g, 'prod'); if (chance(S, p)) { b.g *= 1.18; b.q = clamp(b.q + 2); g.fx({ joy: 4 }); return X('Món mới của {n} bán chạy tới mức nhân viên cũng không mua được.', 'The new line at the {n} sells so well that even the staff cannot get one.', { n: low(SY.bizName(b)) }); } b.q = clamp(b.q - 3); g.fx({ joy: -3 }); return X('Món mới của {n} ế. Bạn dùng dần trong nhà tới Tết.', 'The new line at the {n} flops. Your family is still using it up at Tết.', { n: low(SY.bizName(b)) }); },
    train(S, b, g) { spend(b, g, 'train'); b.q = clamp(b.q + (b.q > 75 ? 2 : 5)); return X('Nhân viên {n} học xong ba ngày, về làm nhanh hơn và biết cãi có dẫn chứng.', 'Staff at the {n} finish three days of training. They work faster and now argue with evidence.', { n: low(SY.bizName(b)) }); },
    tm(S, b, g) { spend(b, g, 'tm'); b.tm = 1; g.fx({ rep: 1 }); return X('{n} được cấp văn bằng bảo hộ nhãn hiệu. Bạn đóng khung treo cạnh ông Thần Tài.', '{n} receives its trademark certificate. You frame it and hang it by the wealth god altar.', { n: SY.bizName(b) }); },
    fr(S, b, g) { spend(b, g, 'fr'); b.fr = (b.fr || 0) + 1; b.kf = (b.kf || 1) * 1.08; b.g *= 1.08; b.q = clamp(b.q - 1.5); return X('{n} ký thêm một điểm nhượng quyền, tổng cộng {k}.', '{n} signs another franchisee and now has {k}.', { n: SY.bizName(b), k: b.fr }); },
    ex(S, b, g) { asset(b, g, 'ex'); b.ex = 1; b.kf = (b.kf || 1) * 1.25; b.g *= 1.2; g.fx({ joy: 5, rep: 3 }); return X('{n} giao đơn đầu tiên ra nước ngoài. Bạn theo dõi chuyến hàng kỹ hơn theo dõi con.', '{n} ships its first order abroad. You track the parcel more closely than your children.', { n: SY.bizName(b) }); },
    ma(S, b, g) { const ok = chance(S, maP(b)); asset(b, g, 'ma', 1); if (ok) { b.kf *= 1.06; b.g *= 1.06; g.fx({ rep: 3, joy: 3 }); return X('{n} mua lại đối thủ, khách hai bên về một nhà.', '{n} buys out a rival and both sets of customers stay.', { n: SY.bizName(b) }); } b.q = clamp(b.q - 8); g.fx({ joy: -4 }); return X('{n} mua lại đối thủ. Hai đội nhân viên ăn trưa ở hai góc phòng suốt cả năm.', '{n} buys out a rival. All year the two teams eat lunch in opposite corners.', { n: SY.bizName(b) }); },
    swap(S, b) { const o = S.biz; S.more = S.more.filter(x => x !== b); S.more.unshift(o); S.biz = b; return X('Bạn trực tiếp điều hành {n}. {o} giao cho quản lý.', 'You take charge of the {n}. The {p} goes to a manager.', { n: low(SY.bizName(b)), o: SY.bizName(o)[0], p: low(SY.bizName(o))[1] }); },
    ceo(S, b) { if (b.ceo) { delete b.ceo; return X('{n} chia tay giám đốc điều hành. Máy pha cà phê cũng đi theo.', '{n} parts ways with its chief executive. The coffee machine goes too.', { n: SY.bizName(b) }); } b.ceo = 1; return X('{n} có giám đốc điều hành mới. Cuộc họp đầu tiên bàn về cách họp.', '{n} has a new chief executive. The first meeting is about meetings.', { n: SY.bizName(b) }); },
    esop(S, b, g) { b.esop = 1; const V = total(b); b.own = r3(b.own * 0.95); b.val = Math.round(V * b.own); b.q = clamp(b.q + 8); g.fx({ rep: 3 }); return X('Nhân viên {n} nhận cổ phần. Từ hôm nay đèn phòng họp có người tắt.', 'Staff at the {n} receive shares. From today somebody turns off the meeting room lights.', { n: low(SY.bizName(b)) }); },
    cut(S, b, g) { spend(b, g, 'cut'); b.q = clamp(b.q + 10); b.g *= 0.92; g.fx({ rep: -4, joy: -5 }); return X('{n} tái cơ cấu. Bạn ký từng lá thư cho thôi việc.', '{n} restructures. You sign every letter of dismissal yourself.', { n: SY.bizName(b) }); }
  };
  /* máy móc lỗi thời dần */
  SY.firmAge = function (S, b) { if (b.tech && b.y > 1 && chance(S, 0.2)) { b.tech--; if (!b.tech) delete b.tech; } };
})(globalThis.SY = globalThis.SY || {});
