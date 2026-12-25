/* Sơ Yếu Lý Lịch: the stock exchange. Invented companies, a yearly price step, dividends, trading. Pure logic. */
(function (SY) {
  'use strict';
  const { clamp, rnd, rn, chance, X, M, log, LAW } = SY;
  /* Doanh nghiệp hư cấu. Mã thật trên sàn luôn có ba ký tự, nên mã bốn chữ không trùng với ai.
     p giá đầu, pe P/E bình thường, dy tỷ suất cổ tức, b độ nhạy với thị trường, sd dao động riêng, r nguy cơ hủy niêm yết mỗi năm: đều là thông số trò chơi */
  const C = [
    { id: 'TRAU', n: ['Ngân hàng Trâu Vàng', 'Golden Buffalo Bank'], s: ['Ngân hàng', 'Banking'], p: 28400, pe: 9, dy: 0.02, b: 1.1, sd: 0.12,
      up: [['Nợ xấu giảm ba quý liền, lãi kỷ lục.', 'Bad loans fall three quarters running; record profit.'], ['Ứng dụng ngân hàng có thêm hai triệu người dùng.', 'The banking app gains two million users.']],
      dn: [['Phải trích lập lớn cho các khoản vay bất động sản.', 'Heavy provisions for property loans.'], ['Ứng dụng sập đúng ngày trả lương.', 'The app goes down on payday.']] },
    { id: 'DATN', n: ['Địa ốc Đất Nặn', 'Playdough Land'], s: ['Bất động sản', 'Property'], p: 19600, pe: 12, dy: 0, b: 1.35, sd: 0.2, r: 0.004,
      up: [['Dự án lớn nhất được gỡ vướng pháp lý.', 'Its largest project clears its legal hurdles.'], ['Bán hết 1.200 căn hộ trong một cuối tuần.', 'Sells 1,200 flats in one weekend.']],
      dn: [['Chậm trả lãi trái phiếu, chủ nợ xếp hàng.', 'Late on bond interest; creditors queue up.'], ['Dự án ven sông phải dừng để rà soát.', 'The riverside project is halted for review.']] },
    { id: 'NGUA', n: ['Thép Ngựa Sắt', 'Iron Horse Steel'], s: ['Thép', 'Steel'], p: 26800, pe: 11, dy: 0.015, b: 1.25, sd: 0.15,
      up: [['Trúng thầu cung cấp thép cho một tuyến đường sắt.', 'Wins a contract to supply a railway line.'], ['Lò cao mới chạy hết công suất.', 'The new blast furnace runs at full capacity.']],
      dn: [['Giá quặng tăng, giá thép giảm.', 'Ore prices rise while steel prices fall.'], ['Hàng tồn kho chất cao hơn nhà xưởng.', 'Unsold stock is piled higher than the workshop.']] },
    { id: 'CHOS', n: ['Bán lẻ Chợ Sớm', 'Morning Market Retail'], s: ['Bán lẻ', 'Retail'], p: 61500, pe: 16, dy: 0.01, b: 1, sd: 0.14,
      up: [['Mở cửa hàng thứ 3.000, chuỗi mới có lãi.', 'Opens store number 3,000 and the new chain turns a profit.'], ['Khách mua rau trên mạng tăng gấp đôi.', 'Online grocery orders double.']],
      dn: [['Đóng 200 cửa hàng thua lỗ.', 'Closes 200 loss-making stores.'], ['Cuộc chiến giảm giá ăn hết phần lãi.', 'A price war eats the profit.']] },
    { id: 'DOMD', n: ['Công nghệ Đom Đóm', 'Firefly Tech'], s: ['Công nghệ', 'Technology'], p: 94000, pe: 18, dy: 0.015, b: 1.05, sd: 0.16,
      up: [['Ký hợp đồng phần mềm lớn nhất từ trước đến nay.', 'Signs its largest software contract ever.'], ['Trung tâm dữ liệu mới kín chỗ trước ngày khai trương.', 'The new data centre is full before it opens.']],
      dn: [['Khách hàng lớn ở nước ngoài cắt ngân sách.', 'A major overseas client cuts its budget.'], ['Kỹ sư giỏi rủ nhau nghỉ sau thưởng Tết.', 'Its best engineers leave after the Tết bonus.']] },
    { id: 'MAYS', n: ['Sữa Mây', 'Cloud Dairy'], s: ['Thực phẩm', 'Food'], p: 62800, pe: 15, dy: 0.035, b: 0.6, sd: 0.1,
      up: [['Dòng sữa hạt bán chạy hơn dự kiến.', 'Its nut milk outsells every forecast.'], ['Đàn bò mới cho sản lượng kỷ lục.', 'The new herd gives record yields.']],
      dn: [['Giá thức ăn chăn nuôi tăng mạnh.', 'Feed prices jump.'], ['Phải thu hồi một lô sữa chua.', 'Has to recall a batch of yoghurt.']] },
    { id: 'CHOG', n: ['Điện Chong Chóng', 'Pinwheel Power'], s: ['Điện', 'Power'], p: 24300, pe: 12, dy: 0.035, b: 0.6, sd: 0.11,
      up: [['Trang trại gió ngoài khơi hòa lưới.', 'Its offshore wind farm joins the grid.'], ['Mưa nhiều, thủy điện chạy hết tổ máy.', 'Heavy rain keeps every hydro turbine running.']],
      dn: [['Cả năm lặng gió.', 'A year with no wind.'], ['Đàm phán giá điện kéo dài.', 'Talks on the power price drag on.']] },
    { id: 'CONG', n: ['Cảng Còng Gió', 'Ghost Crab Ports'], s: ['Cảng, vận tải', 'Ports and logistics'], p: 57200, pe: 13, dy: 0.03, b: 0.9, sd: 0.13,
      up: [['Đón chuyến tàu mẹ đầu tiên đi thẳng châu Âu.', 'Welcomes its first mother ship direct to Europe.'], ['Sản lượng container vượt kế hoạch.', 'Container volume beats the plan.']],
      dn: [['Hãng tàu lớn chuyển sang cảng khác.', 'A major shipping line moves to another port.'], ['Bão làm hỏng hai cần cẩu.', 'A storm damages two cranes.']] },
    { id: 'TOMN', n: ['Thủy sản Tôm Nhảy', 'Jumping Shrimp Seafood'], s: ['Thủy sản', 'Seafood'], p: 33900, pe: 10, dy: 0.03, b: 0.9, sd: 0.16,
      up: [['Đơn hàng xuất khẩu kín tới cuối năm.', 'Export orders are booked to the end of the year.'], ['Tôm được mùa, giá bán vẫn tốt.', 'A good shrimp harvest at good prices.']],
      dn: [['Thị trường lớn tăng thuế nhập khẩu.', 'A key market raises import duties.'], ['Dịch bệnh ở vùng nuôi.', 'Disease hits the farms.']] },
    { id: 'CANH', n: ['Hàng không Cánh Cò', 'Stork Wing Airlines'], s: ['Hàng không', 'Airlines'], p: 21700, pe: 13, dy: 0, b: 1.25, sd: 0.19, r: 0.003,
      up: [['Mở năm đường bay mới, chuyến nào cũng đầy.', 'Opens five routes and fills every flight.'], ['Giá nhiên liệu giảm sâu.', 'Fuel prices drop sharply.']],
      dn: [['Giá nhiên liệu tăng, khách giảm.', 'Fuel costs rise as passengers fall.'], ['Mười máy bay nằm đất chờ sửa động cơ.', 'Ten aircraft are grounded for engine repairs.']] },
    { id: 'LALO', n: ['Dược Lá Lốt', 'Betel Leaf Pharma'], s: ['Dược phẩm', 'Pharmaceuticals'], p: 88600, pe: 14, dy: 0.03, b: 0.5, sd: 0.1,
      up: [['Nhà máy mới đạt chuẩn xuất khẩu.', 'The new plant meets export standards.'], ['Trúng gói thầu thuốc lớn.', 'Wins a large medicine tender.']],
      dn: [['Trượt thầu ở nhiều bệnh viện.', 'Loses tenders at several hospitals.'], ['Giá nguyên liệu nhập khẩu tăng.', 'Imported ingredients cost more.']] },
    { id: 'GAUB', n: ['Chứng khoán Gấu Bông', 'Teddy Bear Securities'], s: ['Chứng khoán', 'Brokerage'], p: 24900, pe: 12, dy: 0.01, b: 1.35, sd: 0.18, r: 0.003,
      up: [['Số tài khoản mới tăng kỷ lục.', 'A record number of new accounts.'], ['Lãi lớn từ mảng cho vay mua cổ phiếu.', 'Big profits from margin lending.']],
      dn: [['Lỗ nặng ở mảng tự doanh.', 'Heavy losses on its own trading desk.'], ['Hệ thống nghẽn lệnh cả buổi sáng.', 'Orders jam for a whole morning.']] }
  ];
  const BY = {}; C.forEach(c => { BY[c.id] = c; });
  const FEE = 0.0015, IX0 = 1571, YLD = 0.018;   // phí môi giới và cổ tức bình quân thị trường: ước tính; VN-Index ngày 24/12/2026
  Object.assign(SY, { STK: C, STKBY: BY, EXFEE: FEE });
  /* bước giá trên HOSE: 10 đồng dưới 10.000; 50 đồng tới dưới 50.000; 100 đồng từ 50.000 */
  const tick = v => { const s = v < 1e4 ? 10 : v < 5e4 ? 50 : 100; return Math.max(10, Math.round(v / s) * s); };
  SY.tick = tick;

  SY.market = function (S) {
    if (!S.ex) { S.ex = { ix: [IX0], y0: S.year, z: 0, c: {}, h: {}, nw: [], dv: 0 }; for (const c of C) S.ex.c[c.id] = { p: c.p, v: 0, h: [c.p] }; }
    return S.ex;
  };
  SY.exVal = function (S) { if (!S.ex) return 0; let v = 0; for (const k in S.ex.h) v += S.ex.h[k][0] * S.ex.c[k].p; return Math.round(v); };
  SY.peOf = (S, id) => BY[id].pe * Math.exp(0.8 * SY.market(S).c[id].v + 0.5 * BY[id].b * S.ex.z);

  /* Một năm trên sàn, tính theo giá trị tiền năm 2026. Chỉ số đi quanh một xu hướng tăng 1,2% một năm, lệch chuẩn 22%, phần lệch z co lại 10% mỗi năm.
     Cộng cổ tức 1,8% thì quỹ chỉ số lãi bình quân khoảng 5,5% một năm, giữ thật lâu còn khoảng 3%.
     Mỗi mã đi theo z nhân với độ nhạy, cộng phần riêng v (tin tức nằm trong đó) co lại 20% mỗi năm: mã rẻ hơn P/E thường lệ nhỉnh hơn đôi chút */
  SY.marketYear = function (S) {
    const E = SY.market(S), A = SY.ECO.stock, n = E.ix.length, z0 = E.z;
    E.z = Math.max(-1.6, z0 * 0.9 + A[1] * rn(S)); E.nw = []; E.off = [];
    const rs = Math.max(-0.65, Math.exp(E.z - z0 + A[0]) - 1 + YLD);
    E.ix.push(Math.round(IX0 * Math.exp(A[0] * n + E.z)));
    for (const c of C) {
      const s = E.c[c.id]; if (s.x) continue;
      let news = 0;
      if (chance(S, 0.3)) { news = (0.07 + rnd(S) * 0.16) * (chance(S, 0.5) ? 1 : -1); E.nw.push([c.id, news > 0 ? 1 : 0, Math.floor(rnd(S) * 2)]); }
      const old = s.p; s.v = s.v * 0.8 + c.sd * rn(S) + news;
      s.p = SY.tick(c.p * Math.exp(Math.min(0.02, 0.03 - c.dy) * n + c.b * E.z + s.v));
      s.d = news < -0.12 ? 0 : Math.round(old * c.dy * (0.8 + rnd(S) * 0.4)); s.h.push(s.p);
      if (c.r && chance(S, c.r)) { s.x = S.year; s.p = tick(s.p * 0.05); s.h[s.h.length - 1] = s.p; s.d = 0; E.off.push(c.id); }
    }
    S.mk = { stock: rs };
  };
  /* phần của người chơi: cổ tức sau thuế 5%, lãi lỗ trên giấy, mã bị hủy niêm yết */
  SY.portfolioYear = function (S) {
    const E = SY.market(S); let dv = 0, was = 0, now = 0;
    for (const k in E.h) {
      const s = E.c[k], n = E.h[k][0], o = s.h[s.h.length - 2] || s.p;
      dv += n * (s.d || 0); was += n * o; now += n * s.p;
      if (E.off.includes(k)) { S.cash += n * s.p; delete E.h[k]; log(S, X('{n} bị hủy niêm yết. Bạn vớt vát được {v} từ {c} cổ phiếu.', '{n} is delisted. You salvage {v} from {c} shares.', { n: BY[k].n, v: M(n * s.p), c: SY.grp(n) }), 'money'); S.st.joy = clamp(S.st.joy - 6); }
    }
    const tax = Math.round(dv * 0.05); E.dv = Math.round(dv - tax); S.cash += E.dv; S.tot.tax += tax;
    if (was > 1e7 && (Math.abs(now / was - 1) > 0.2 || E.dv > 2e7)) {
      const p = Math.round((now / was - 1) * 100);
      log(S, X('Cổ phiếu bạn chọn {w} {p}% trong năm, cổ tức sau thuế {d}.', 'The shares you picked {w} {p}% this year and pay {d} in dividends after tax.', { w: p >= 0 ? ['tăng', 'rise'] : ['giảm', 'fall'], p: Math.abs(p), d: M(E.dv) }), 'money');
    }
    if (SY.exVal(S) + S.inv.stock >= 1e10) SY.G(S).ach('codong');
  };

  /* mua n cổ phiếu (n > 0) hoặc bán (n < 0). Bán nộp thuế 0,1% giá bán; phí môi giới 0,15% mỗi chiều là ước tính */
  SY.trade = function (S, id, n) {
    const E = SY.market(S), s = E.c[id]; n = Math.trunc(n);
    if (!s || s.x || !n || S.age < 18) return null;
    const h = E.h[id] || [0, 0], nm = BY[id].n;
    if (n > 0) {
      const v = n * s.p, f = Math.round(v * FEE); if (v + f > S.cash) return null;
      S.cash -= v + f; E.h[id] = [h[0] + n, h[1] + v + f];
      return { ok: true, t: X('Bạn mua {n} cổ phiếu {c}, hết {v} gồm phí.', 'You buy {n} {c} shares for {v} including fees.', { n: SY.grp(n), c: id, v: M(v + f) }) };
    }
    n = Math.min(-n, h[0]); if (!n) return null;
    const v = n * s.p, tax = Math.round(v * LAW.stockRate), f = Math.round(v * FEE), cost = h[1] * n / h[0], gain = v - tax - f - cost;
    S.cash += v - tax - f; S.tot.tax += tax;
    if (n === h[0]) delete E.h[id]; else E.h[id] = [h[0] - n, Math.round(h[1] - cost)];
    return { ok: true, v, tax, gain, t: X('Bạn bán {n} cổ phiếu {c}, {w} {g} sau thuế và phí.', 'You sell {n} {c} shares, {w} {g} after tax and fees.', { n: SY.grp(n), c: id, w: gain >= 0 ? ['lãi', 'gaining'] : ['lỗ', 'losing'], g: M(Math.abs(gain)) }), nm };
  };
  /* số cổ phiếu mua được với một phần tiền mặt */
  SY.canBuy = (S, id, part) => Math.floor(S.cash * part / (SY.market(S).c[id].p * (1 + FEE)));
  /* cần tiền gấp: bán các mã đang giữ cho tới khi hết âm */
  SY.liquidate = function (S) {
    if (!S.ex) return;
    for (const k of Object.keys(S.ex.h).sort((a, b) => S.ex.h[b][0] * S.ex.c[b].p - S.ex.h[a][0] * S.ex.c[a].p)) { if (S.cash >= 0) return; SY.trade(S, k, -Math.ceil(-S.cash / (S.ex.c[k].p * (1 - LAW.stockRate - FEE)))); }
  };
  SY.halveShares = S => { if (S.ex) for (const k in S.ex.h) { const h = S.ex.h[k], n = Math.floor(h[0] / 2); if (n) S.ex.h[k] = [n, Math.round(h[1] * n / h[0])]; } };
})(globalThis.SY = globalThis.SY || {});
