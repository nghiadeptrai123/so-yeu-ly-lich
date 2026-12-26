/* Sơ Yếu Lý Lịch: law and pay arithmetic. Pure functions, no DOM.
   All figures are frozen at the rules issued up to 25 December 2026.
   Amounts are VND. Every constant is explained in data/sources.json. */
(function (SY) {
  'use strict';

  const LAW = {
    ref: 2530000,                       // lương cơ sở = mức tham chiếu, từ 1/7/2026
    siCap: 20,                          // trần đóng BHXH, BHYT = 20 lần mức tham chiếu
    minWage: [5700000, 5080000, 4450000, 4040000],  // vùng I-IV, từ 1/1/2027
    minHour: [27400, 24400, 21400, 19400],
    emp: { bhxh: 0.08, bhyt: 0.015, bhtn: 0.01 },   // người lao động đóng
    boss: { bhxh: 0.175, bhyt: 0.03, bhtn: 0.01 },  // doanh nghiệp đóng
    self: 15500000, dep: 6200000,       // giảm trừ gia cảnh theo tháng
    pit: [[10e6, 0.05], [30e6, 0.10], [60e6, 0.20], [100e6, 0.30], [Infinity, 0.35]],
    prizeFree: 20e6, prizeRate: 0.10,   // trúng thưởng, thừa kế, quà tặng
    landRate: 0.02, stockRate: 0.001, goldRate: 0,  // thuế vàng miếng 0,1% chưa có ngưỡng và ngày áp dụng
    houseReg: 0.005, carReg: 0.10, carRegHN: 0.12, pickupK: 0.6, motoReg: 0.02, usedCarReg: 0.02, usedMotoReg: 0.01,
    noxhSingle: 25e6, noxhParent: 35e6, noxhCouple: 50e6, noxhHold: 5,
    studyHI: 683100, voluntaryAid: 0.20, voluntaryMin: 1500000,
    freelance: 0.10,                    // khấu trừ tại nguồn khi không có hợp đồng lao động
    voluntary: 0.22,                    // BHXH tự nguyện
    marry: { M: 20, F: 18 },
    retire: { M: 62, F: 60 },
    twoKids: 2000000,                   // sinh đủ hai con trước 35 tuổi, từ 1/1/2027
    socialPension: 540000, socialAge: 75, // trợ cấp hưu trí xã hội, từ 1/7/2026
    soldier: [0.40, 0.45, 0.50, 0.60],  // phụ cấp quân hàm: binh nhì, binh nhất, hạ sĩ, trung sĩ (x lương cơ sở)
    discharge: 10                       // xuất ngũ sau 24 tháng: 2 x 2 + 6 tháng lương cơ sở
  };

  const cl = (x, a, b) => Math.max(a, Math.min(b, x));

  /* Thuế TNCN theo biểu 5 bậc, trên thu nhập tính thuế của MỘT tháng */
  function pitMonth(t) {
    let tax = 0, lo = 0;
    for (const [hi, r] of LAW.pit) {
      if (t <= lo) break;
      tax += (Math.min(t, hi) - lo) * r;
      lo = hi;
    }
    return Math.round(tax);
  }

  /* Phiếu lương một tháng.
     p.si      phần lương làm căn cứ đóng bảo hiểm
     p.extra   phần chịu thuế nhưng không tính đóng bảo hiểm (phụ cấp công vụ, thưởng...)
     p.free    phần không chịu thuế, không đóng bảo hiểm
     p.zone    vùng lương tối thiểu 1-4 (trần BHTN)
     p.bhtn    có đóng bảo hiểm thất nghiệp không (công chức, lực lượng vũ trang: không)
     p.deps    số người phụ thuộc
     p.noSI    không đóng bảo hiểm (lao động tự do) */
  function payslip(p) {
    const si = p.si || 0, extra = p.extra || 0, free = p.free || 0;
    const gross = si + extra + free;
    const base = p.noSI ? 0 : Math.min(si, LAW.ref * LAW.siCap);
    const baseTN = p.noSI || p.bhtn === false ? 0 : Math.min(si, LAW.minWage[(p.zone || 1) - 1] * 20);
    const bhxh = Math.round(base * LAW.emp.bhxh);
    const bhyt = Math.round(base * LAW.emp.bhyt);
    const bhtn = Math.round(baseTN * LAW.emp.bhtn);
    const ins = bhxh + bhyt + bhtn;
    const deduct = LAW.self + LAW.dep * (p.deps || 0);
    const taxable = Math.max(0, si + extra - ins - deduct);
    const tax = pitMonth(taxable);
    const boss = Math.round(base * (LAW.boss.bhxh + LAW.boss.bhyt) + baseTN * LAW.boss.bhtn);
    return { si, extra, free, gross, base, baseTN, bhxh, bhyt, bhtn, ins, self: LAW.self,
      depAmt: LAW.dep * (p.deps || 0), deps: p.deps || 0, taxable, tax, net: gross - ins - tax, boss };
  }

  /* Cả năm: quyết toán theo năm = biểu tháng áp cho thu nhập bình quân tháng.
     bonus: thưởng Tết và thưởng khác trong năm (chịu thuế, không đóng bảo hiểm) */
  function payYear(p, bonus) {
    const m = payslip(p);
    const y = payslip(Object.assign({}, p, { extra: (p.extra || 0) + (bonus || 0) / 12 }));
    return { month: m, gross: m.gross * 12 + (bonus || 0), ins: m.ins * 12, tax: y.tax * 12,
      net: Math.round(m.gross * 12 + (bonus || 0) - m.ins * 12 - y.tax * 12), bonus: bonus || 0, boss: m.boss * 12 };
  }

  /* Tỷ lệ lương hưu (Luật BHXH 2024, Điều 66) */
  function pensionRate(sex, years) {
    const y = Math.floor(years);
    if (y < 15) return 0;
    if (sex === 'F') return Math.min(0.75, 0.45 + 0.02 * (y - 15));
    if (y < 20) return 0.40 + 0.01 * (y - 15);
    return Math.min(0.75, 0.45 + 0.02 * (y - 20));
  }

  /* Trợ cấp thất nghiệp: 60% bình quân lương 6 tháng, tối đa 5 lần lương tối thiểu vùng;
     3 tháng cho 12-36 tháng đóng đầu, thêm 1 tháng cho mỗi 12 tháng, tối đa 12 tháng */
  function dole(avgBase, months, zone) {
    if (months < 12) return { month: 0, n: 0, total: 0 };
    const month = Math.round(Math.min(avgBase * 0.6, LAW.minWage[(zone || 1) - 1] * 5));
    const n = Math.min(12, 3 + Math.max(0, Math.floor((months - 36) / 12)));
    return { month, n, total: month * n };
  }

  /* Thuế trúng thưởng, và thừa kế hoặc quà tặng ngoài diện miễn thuế */
  const prizeTax = v => Math.round(Math.max(0, v - LAW.prizeFree) * LAW.prizeRate);

  /* Trả góp đều hằng năm */
  function annuity(bal, rate, years) {
    if (years <= 0) return bal;
    if (!rate) return Math.round(bal / years);
    const k = Math.pow(1 + rate, years);
    return Math.round(bal * rate * k / (k - 1));
  }

  SY.LAW = LAW;
  SY.law = { pitMonth, payslip, payYear, pensionRate, dole, prizeTax, annuity, cl };
})(globalThis.SY = globalThis.SY || {});
