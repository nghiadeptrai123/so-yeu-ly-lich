/* Sơ Yếu Lý Lịch: banned drugs and theft. The game means to deter: any drug offence ends in arrest on the spot, with no choice and no luck.
   Theft may go unpunished, but it always costs health, mood, study and standing. Pure logic.
   Khung hình phạt: Điều 156, 234 đến 237, 241, 243, 315 Bộ luật Hình sự 36/2026/QH16. Mức trong khung, số tiền trộm và khả năng bị bắt là thông số trò chơi. */
(function (SY) {
  'use strict';
  const { X, M, clamp, pick, wpick, log } = SY, T = 1e6, join = (a, b) => [a[0] + ' ' + b[0], a[1] + ' ' + b[1]];

  /* ---------- chất cấm: bấm vào là bị bắt ---------- */
  SY.ACTCAT.drug = ['Chất cấm: bấm vào là bị bắt', 'Banned drugs: one tap means arrest'];
  /* người nhà xa cách, sức khỏe xuống; tòa trừ tiếp tinh thần và uy tín */
  function shame(S, g, hp) {
    S.fl.drug = (S.fl.drug || 0) + 1; g.fx({ hp, iq: -4 });
    for (const r of S.rel) if (r.alive && ['spouse', 'partner', 'child', 'mother', 'father', 'sibling', 'friend'].includes(r.role)) r.c = clamp(r.c - 12);
  }
  /* w: tỷ trọng từng khung. Bị bắt quả tang nên không có lựa chọn khai báo hay luật sư */
  function nab(S, g, k, w, scene) {
    shame(S, g, -8); const i = wpick(S, w.map((x, j) => ({ x, i: j + 1 })), x => x.x).i;
    SY.sin(S, k, i, 0); return join(scene, SY.trial(S, [k], 'flag'));
  }
  SY.drugUse = function (S, g) {
    /* đang trong năm bị quản lý, hoặc đã có án về tội này, mà dùng lại thì là tội phạm */
    if (S.fl.qlmt >= S.age || S.fl.duse) { const n = S.fl.duse = (S.fl.duse || 0) + 1; return nab(S, g, 'duse', n > 1 ? [0, 1] : [1], ['Công an ập vào khi bạn vừa dùng lại. Hồ sơ cũ vẫn nằm trên bàn.', 'The police walk in just as you use again. Your old file is still on the desk.']); }
    shame(S, g, -14); g.fx({ joy: -22, rep: -25 }); g.pay(2 * T); S.fl.qlmt = S.age + 1; SY.goWay(S, 'drug'); const j = !!S.job, p = !!S.party; if (j) SY.leaveJob(S, 'drug'); S.party = null;
    return join(['Công an ập vào sau bốn mươi phút. Xét nghiệm dương tính, bạn bị phạt 2 triệu và chịu quản lý một năm tại nơi ở.', 'The police walk in forty minutes later. You test positive, pay a 2m fine and are placed under local supervision for a year.'],
      j ? p ? ['Bạn mất việc, bị khai trừ Đảng. Mẹ bạn nghe tin từ hàng xóm.', 'You lose your job and your Party membership. Your mother hears it from a neighbour.'] : ['Bạn mất việc trong tuần đó. Mẹ bạn nghe tin từ hàng xóm.', 'You lose your job that week. Your mother hears it from a neighbour.'] : ['Người nhà nghe tin từ hàng xóm.', 'Your family hears it from a neighbour.']);
  };
  const D = (id, l, s, f) => SY.addSin({ id, cat: 'drug', l, s, f });
  D('d_dung', ['Dùng thử chất cấm', 'Try a banned drug'], ['Phạt tiền, mất việc, bị quản lý một năm. Dùng lại: tù 2 đến 5 năm', 'A fine, your job gone, a year of supervision. Again: 2 to 5 years in prison'], (S, g) => SY.drugUse(S, g));
  D('d_giu', ['Cất giữ chất cấm', 'Keep banned drugs'], ['Tù từ 3 năm tới chung thân', '3 years to life in prison'], (S, g) => nab(S, g, 'dhold', [50, 32, 12, 6], ['Bạn chưa kịp đóng ngăn kéo thì có tiếng gõ cửa. Họ đi thẳng tới ngăn kéo đó.', 'You have not even closed the drawer when they knock. They walk straight to that drawer.']));
  D('d_chuyen', ['Vận chuyển thuê chất cấm', 'Carry banned drugs for pay'], ['Tù từ 3 năm tới chung thân', '3 years to life in prison'], (S, g) => nab(S, g, 'dmove', [38, 38, 15, 9], ['Bạn bị giữ ngay ở trạm đầu tiên. Người thuê bạn đã tắt máy, tiền công chưa trả đồng nào.', 'You are stopped at the very first checkpoint. The one who hired you has switched off their phone and never paid a thing.']));
  D('d_ban', ['Mua bán chất cấm', 'Deal in banned drugs'], ['Tù từ 3 năm tới chung thân', '3 years to life in prison'], (S, g) => nab(S, g, 'dsell', [32, 40, 17, 11], ['Người mua đầu tiên của bạn là công an.', 'Your very first buyer is a police officer.']));
  D('d_tochuc', ['Rủ người khác dùng chất cấm', 'Host others to use banned drugs'], ['Tù từ 3 năm tới chung thân', '3 years to life in prison'], (S, g) => nab(S, g, 'dhost', [30, 60, 10], ['Phòng khóa trái, nhạc to. Mười phút sau cả phòng ngồi xuống sàn, tay để sau gáy.', 'The door is locked and the music loud. Ten minutes later the whole room is on the floor, hands behind their heads.']));
  D('d_sanxuat', ['Sản xuất chất cấm', 'Make banned drugs'], ['Tù từ 3 năm tới chung thân, luật còn có án tử hình', '3 years to life, and the law still allows the death penalty'], (S, g) => nab(S, g, 'dmake', [18, 32, 28, 22], ['Căn nhà thuê bị vây lúc rạng sáng. Bạn chưa bán được gì, và sẽ không bao giờ bán được.', 'The rented house is surrounded at dawn. You have sold nothing, and never will.']));

  /* ---------- trộm cắp: có thể thoát, nhưng mất nhiều thứ khác ---------- */
  SY.ACTCAT.theft = ['Trộm cắp: thoát được thì chỉ số vẫn giảm', 'Theft: get away and your stats still drop'];
  /* c: khả năng bị bắt tại chỗ; fx luôn trừ cả bốn chỉ số, dù thoát */
  function steal(S, g, k, v, got, c, fx, ok, bad) {
    g.fx(fx); for (const r of S.rel) if (r.alive && ['spouse', 'partner', 'child', 'mother', 'father'].includes(r.role)) r.c = clamp(r.c - 3);
    if (g.chance(c)) { SY.sin(S, k, v, 0); SY.enqueue(S, 'x_moi', { k: [k], w: SY.CRIME[k].t, v: M(v) }); return bad; }
    SY.sin(S, k, v, got); g.fx({ cash: got }); return X(ok[0], ok[1], { v: M(got) });
  }
  const F = (id, l, s, f) => SY.addSin({ id, cat: 'theft', l, s, f });
  F('t_sieuthi', ['Lấy đồ trong siêu thị', 'Shoplift'], ['Tái phạm thì bị xử lý hình sự', 'A crime if repeated'], (S, g) => { const v = g.ri(3, 30) * 1e5; return steal(S, g, 'steal', v, v, 0.22, { hp: -2, joy: -6, iq: -1, rep: -4 }, ['Bạn đi qua cổng với món đồ giá {v}. Từ hôm đó, siêu thị nào bạn cũng thấy bảo vệ nhìn mình.', 'You walk out with {v} of goods. From that day on, the guard in every shop seems to be looking at you.'], ['Cổng từ kêu. Cả quầy thu ngân quay lại, trong đó có cô giáo cũ của bạn.', 'The gate beeps. The whole checkout turns round, including your old teacher.']); });
  F('t_moctui', ['Móc túi', 'Pick pockets'], ['Từ 5 triệu là tội phạm', 'A crime from 5m'], (S, g) => { const v = g.ri(5, 90) * 1e5; return steal(S, g, 'steal', v, v, 0.25, { hp: -3, joy: -8, iq: -2, rep: -6 }, ['Trong ví có {v} và một toa thuốc trẻ em. Bạn giữ tiền, và không quên được toa thuốc.', 'The wallet holds {v} and a prescription for a child. You keep the money and cannot forget the prescription.'], ['Một bàn tay giữ lấy tay bạn. Cả xe buýt im lặng.', 'A hand closes on yours. The whole bus goes silent.']); });
  F('t_xe', ['Trộm xe máy', 'Steal a motorbike'], ['Tù từ 6 tháng tới 3 năm hoặc hơn', '6 months to 3 years or more'], (S, g) => { const v = g.ri(9, 40) * T; return steal(S, g, 'steal', v, Math.round(v * 0.35 / T) * T, 0.28, { hp: -5, joy: -12, iq: -3, rep: -9 }, ['Bạn bán lại được {v}. Chủ xe là một người chạy giao hàng, hôm sau người đó đi bộ.', 'You sell it on for {v}. The owner delivers parcels for a living, and walks the next day.'], ['Khóa kêu, chó sủa, cả ngõ bật đèn cùng lúc.', 'The lock rattles, a dog barks, and the whole alley turns on its lights at once.']); });
  F('t_nha', ['Đột nhập nhà người khác', 'Break into a home'], ['Tù tới 20 năm, tùy giá trị', 'Up to 20 years, depending on value'], (S, g) => { const v = Math.round(20 + 480 * Math.pow(SY.rnd(S), 2)) * T; return steal(S, g, 'steal', v, Math.round(v * 0.6 / T) * T, 0.33, { hp: -8, joy: -17, iq: -4, rep: -12 }, ['Bạn thu được {v}. Trong hộp nữ trang có tấm ảnh cưới cũ, và nhiều đêm bạn vẫn thấy nó.', 'You come away with {v}. The jewellery box held an old wedding photo, and you still see it at night.'], ['Camera gửi hình bạn tới điện thoại chủ nhà trước khi bạn mở được ngăn kéo đầu tiên.', 'The camera sends your face to the owner before you open the first drawer.']); });
  F('t_dogian', ['Mua đi bán lại đồ trộm cắp', 'Trade in stolen goods'], ['Phạt từ 20 triệu hoặc tù tới 15 năm', 'A fine from 20m, or up to 15 years'], (S, g) => { const v = g.ri(10, 120) * T; return steal(S, g, 'fence', v, Math.round(v * 0.3 / T) * T, 0.18, { hp: -3, joy: -8, iq: -2, rep: -8 }, ['Bạn lời {v}. Một chiếc điện thoại trong lô vẫn đổ chuông, màn hình hiện chữ "Mẹ".', 'You clear {v}. One phone in the batch keeps ringing, and the screen says "Mum".'], ['Lô hàng có thiết bị định vị. Nó dẫn công an tới đúng nhà bạn.', 'The batch has a tracker in it. It leads the police straight to your door.']); });

  /* hết năm quản lý mà không dùng lại */
  SY.viceYear = function (S) { if (S.fl.qlmt < S.age && !S.jail) { delete S.fl.qlmt; S.d = null; log(S, ['Bạn hết thời gian bị quản lý vì chất cấm, không dùng lại lần nào.', 'Your year of supervision over banned drugs ends, and you have not used again.'], 'gov'); SY.G(S).fx({ joy: 5, hp: 4 }); S.d = null; } };
})(globalThis.SY = globalThis.SY || {});
