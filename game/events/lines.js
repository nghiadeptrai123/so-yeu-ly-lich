/* Sơ Yếu Lý Lịch: one-line moments that simply happen. No choices. Sums of money are estimates. */
(function (SY) {
  'use strict';
  const { pupil, uni, corp, free } = SY.kit;
  const Q = (id, cat, a, line, fx, w) => SY.kit.Q(id, cat, a, line, fx, { when: (S, g) => free(S) && (!w || !!w(S, g)) });
  const job = S => !!S.job, love = (S, g) => !!g.partner, kid = (a, b) => (S, g) => g.kids.some(k => k.age >= a && k.age <= b);
  const reg = r => S => SY.prov(S).reg === r;

  /* 1 to 17 */
  Q('p_dep', 'life', [2, 4], ['Bạn tự đi dép, đúng hai chiếc, sai hai chân. Cả nhà vỗ tay.', 'You put on your own sandals: both of them, on the wrong feet. The family applauds.'], { joy: 2 });
  Q('p_taisao', 'life', [3, 5], ['Bạn hỏi "tại sao" 212 lần trong một ngày. Bố trả lời được 40.', 'You ask "why" 212 times in one day. Dad manages forty.'], { iq: 2 });
  Q('p_goimay', 'life', [2, 5], ['Bạn gọi điện cho một người lạ bằng điện thoại của mẹ và nói chuyện 11 phút.', 'You ring a stranger on Mum\'s phone and chat for eleven minutes.'], { joy: 2 });
  Q('p_khunglong', 'life', [4, 8], ['Bạn thuộc tên 31 loài khủng long nhưng không nhớ mình để dép ở đâu.', 'You know the names of 31 dinosaurs but not where you left your sandals.'], { iq: 2 });
  Q('p_xedap', 'hp', [5, 9], ['Bạn đi được xe đạp hai bánh. Bụi hoa giấy nhà hàng xóm đã đỡ bạn.', 'You ride a bike without training wheels. The neighbour\'s bougainvillea breaks your fall.'], { hp: 1, joy: 4 });
  Q('p_cobe', 'edu', [6, 10], ['Bạn được cô khen trước lớp vì lau bảng sạch nhất.', 'The teacher praises you in front of everyone for the cleanest blackboard.'], { rep: 2, joy: 2 }, pupil);
  Q('p_hatgiong', 'edu', [7, 10], ['Bài tập Khoa học: trồng đậu. Cây của bạn cao nhất lớp vì mẹ thay cây ba lần.', 'Science homework: grow a bean. Yours is the tallest because Mum replaced it three times.'], { joy: 2, iq: 1 }, pupil);
  Q('p_tuiao', 'life', [6, 12], ['Mẹ giặt quần và tìm thấy bảy viên bi, một con ốc và tờ thông báo họp phụ huynh tuần trước.', 'Mum does the laundry and finds seven marbles, a snail and last week\'s letter about parents\' evening.'], { joy: 2 });
  Q('p_mua', 'life', [6, 14], ['Mưa rào giữa giờ tan học. Bạn tắm mưa về nhà, cặp sách cũng vậy.', 'A downpour at home time. You enjoy the rain all the way back. So does your school bag.'], { joy: 4, hp: -1 }, pupil);
  Q('p_nguoilon', 'life', [9, 13], ['Lần đầu bạn được tự đi mua nước mắm. Bạn mang về đúng loại và thiếu hai nghìn.', 'You are trusted to buy the fish sauce alone. You bring back the right bottle, two thousand short.'], { joy: 3, iq: 1 });
  Q('p_vogiong', 'life', [12, 15], ['Bạn vỡ giọng, hoặc cao vọt lên. Dù là gì thì họ hàng cũng bình luận.', 'Your voice breaks, or you shoot up. Whichever it is, the relatives comment.'], { joy: -1 });
  Q('p_nhom', 'soc', [12, 17], ['Nhóm chat lớp có 48 người và 1.200 tin chưa đọc, trong đó có một tin quan trọng.', 'The class chat has 48 people and 1,200 unread messages, one of which matters.'], { joy: 1 }, pupil);
  Q('p_giochao', 'edu', [11, 17], ['Giờ chào cờ, bạn đứng cạnh loa. Bạn nghe rõ mọi nội quy cho tới năm 60 tuổi.', 'At assembly you stand next to the speaker. You will remember every school rule until you are sixty.'], { iq: 1 }, pupil);
  Q('p_baodiem', 'edu', [13, 17], ['Bài kiểm tra bạn tưởng hỏng được 8 điểm. Bài bạn tưởng tốt thì không nhắc tới.', 'The test you thought you failed gets an 8. The one you felt good about is best not mentioned.'], { joy: 3 }, pupil);
  Q('p_giay', 'life', [14, 17], ['Bạn tiết kiệm bốn tháng mua đôi giày trắng. Hôm đầu tiên trời mưa.', 'You save four months for white trainers. It rains on day one.'], { joy: -2 });

  /* 18 to 35 */
  Q('p_mithuc', 'life', [18, 28], ['Cuối tháng, bạn sáng tạo ra sáu món từ một gói mì.', 'At the end of the month you invent six dishes from one packet of noodles.'], { iq: 1, hp: -1 }, S => S.cash < 2e7);
  Q('p_thuvien', 'edu', [18, 23], ['Mùa thi, bạn giữ chỗ thư viện bằng một chai nước. Chai nước học chăm hơn bạn.', 'In exam season you save a library seat with a water bottle. The bottle studies harder than you.'], { joy: 2 }, uni);
  Q('p_giangduong', 'edu', [18, 23], ['Bạn ngồi nhầm giảng đường 40 phút, thấy hay nên ở lại hết buổi.', 'You sit in the wrong lecture for forty minutes, enjoy it, and stay to the end.'], { iq: 2, joy: 2 }, uni);
  Q('p_giatdo', 'life', [18, 30], ['Bạn giặt một chiếc tất đỏ cùng đồ trắng. Tủ đồ của bạn giờ rất đồng bộ.', 'You wash one red sock with the whites. Your wardrobe now matches.'], { joy: -1 });
  Q('p_chuyennha', 'life', [20, 35], ['Bạn chuyển đồ và phát hiện mình có chín cái ô, không cái nào mở được.', 'While moving things you discover nine umbrellas, none of which opens.'], { joy: 1 });
  Q('p_noithat', 'life', [22, 45], ['Bạn tự lắp cái tủ. Thừa bốn con ốc và một câu hỏi.', 'You assemble a wardrobe yourself. Four screws and one question are left over.'], { iq: 1, joy: 2 });
  Q('p_luongve', 'money', [20, 58], ['Lương về lúc 9 giờ, đi lúc 9 giờ 20. Hai bên chưa kịp chào nhau.', 'Your pay arrives at nine and leaves at twenty past. You never got to say hello.'], { joy: -1 }, job);
  Q('p_caphe', 'life', [20, 60], ['Bạn tìm được quán cà phê vừa yên tĩnh vừa có ổ cắm. Bạn không nói cho ai.', 'You find a café that is both quiet and has sockets. You tell nobody.'], { joy: 4 });
  Q('p_sangsom', 'hp', [22, 60], ['Bạn dậy lúc 5 giờ sáng được bốn ngày liền và kể cho mọi người nghe trong bốn tháng.', 'You get up at five for four days running and talk about it for four months.'], { hp: 2, joy: 2 });
  Q('p_moicuoi', 'money', [23, 45], ['Tháng này có sáu thiệp cưới. Bạn ăn cỗ nhiều hơn ăn cơm.', 'Six wedding invitations this month. You eat more banquets than dinners.'], { joy: 1, cash: -3e6 });
  Q('p_nguoiquen', 'life', [22, 65], ['Có người vẫy tay, bạn vẫy lại nhiệt tình. Họ vẫy người phía sau.', 'Someone waves and you wave back warmly. They were waving at the person behind you.'], { joy: -1 });

  /* work */
  Q('p_mayin', 'work', [21, 62], ['Máy in kẹt giấy đúng lúc cần nộp hồ sơ. Bạn vỗ hai cái, nó chạy. Bạn được coi là kỹ sư.', 'The printer jams as the file is due. You pat it twice and it works. You are now considered an engineer.'], { rep: 2 }, corp);
  Q('p_ghe', 'work', [22, 62], ['Công ty thay ghế mới. Bạn được cái ghế duy nhất kêu mỗi khi thở.', 'The company buys new chairs. You get the only one that squeaks when you breathe.'], { joy: -1 }, corp);
  Q('p_zoom', 'work', [23, 60], ['Trong cuộc họp trực tuyến, con mèo đi ngang màn hình và được tăng lương trước bạn.', 'A cat walks across your video call and gets promoted in the chat before you do.'], { joy: 3 }, corp);
  Q('p_khachkhen', 'work', [20, 62], ['Một khách hàng viết thư cảm ơn bạn. Bạn đọc lại nó vào những ngày khó.', 'A customer writes to thank you. You reread it on difficult days.'], { joy: 5, rep: 2 }, job);
  Q('p_anhthe', 'work', [21, 58], ['Thẻ nhân viên mới in nhầm ảnh người khác. Ba tháng sau mới có người nhận ra.', 'Your new staff card has someone else\'s photo. It takes three months for anyone to notice.'], { joy: 1 }, corp);
  Q('p_quatang', 'work', [22, 62], ['Quà Tết công ty năm nay là một hộp bánh, một quyển lịch và một quyển lịch nữa.', 'The company\'s Tết gift this year is biscuits, a calendar and another calendar.'], { joy: 2 }, corp);
  Q('p_nghile', 'work', [21, 62], ['Bạn nghỉ phép một ngày để không làm gì, và làm rất tốt.', 'You take a day off to do nothing, and you do it very well.'], { joy: 5, hp: 1 }, job);

  /* love and family */
  Q('p_chanman', 'love', [22, 75], ['Sau nhiều năm nghiên cứu, bạn và người ấy thống nhất mỗi người một cái chăn.', 'After years of study, the two of you agree on one blanket each.'], { joy: 3 }, love);
  Q('p_angi', 'love', [22, 75], ['"Ăn gì?" "Gì cũng được." Cuộc thương lượng kéo dài 50 phút.', '"What shall we eat?" "Anything." Negotiations last fifty minutes.'], { joy: 1 }, love);
  Q('p_daurang', 'life', [30, 45], ['Đứa bé nhà bạn rụng chiếc răng đầu tiên và đòi hóa đơn.', 'Your child loses a first tooth and asks for a receipt.'], { joy: 3 }, kid(5, 8));
  Q('p_mebao', 'love', [25, 55], ['Con bạn nói một câu y hệt bố mẹ bạn ngày xưa. Bạn phải ngồi xuống.', 'Your child says something exactly the way your parents used to. You have to sit down.'], { joy: 3 }, kid(4, 16));
  Q('p_bantay', 'love', [28, 60], ['Con vẽ gia đình. Bạn được vẽ to nhất, tay cầm điện thoại.', 'Your child draws the family. You are the biggest, holding a phone.'], { joy: 1 }, kid(4, 9));
  Q('p_choncon', 'love', [35, 65], ['Con bạn sửa điện thoại cho bạn trong bốn giây và thở dài trong năm giây.', 'Your child fixes your phone in four seconds and sighs for five.'], { joy: 1, iq: 1 }, kid(10, 30));

  /* everyday, 25 to 75 */
  Q('p_dongho', 'life', [25, 80], ['Đồng hồ treo tường chết từ tháng Ba. Tháng Chín bạn mới để ý.', 'The wall clock stopped in March. You notice in September.'], { joy: 1 });
  Q('p_tulanh', 'life', [24, 75], ['Bạn dọn tủ lạnh và tìm thấy một hộp không ai nhận.', 'You clear out the fridge and find a box nobody will claim.'], { hp: 1 });
  Q('p_banhmi', 'life', [18, 75], ['Cô bán bánh mì nhớ bạn không ăn hành. Bạn thấy mình thuộc về nơi này.', 'The bánh mì seller remembers you do not eat onions. You feel you belong here.'], { joy: 4 });
  Q('p_xeom', 'life', [20, 75], ['Bác tài chở bạn kể xong cả đời trong bốn cây số. Bạn cho năm sao.', 'The driver tells you an entire life story in four kilometres. You give five stars.'], { joy: 3 });
  Q('p_matkinh', 'life', [35, 80], ['Bạn tìm kính cả buổi sáng. Kính ở trên đầu.', 'You search for your glasses all morning. They are on your head.'], { joy: 1 });
  Q('p_matkhau', 'life', [22, 80], ['Mật khẩu mới không được trùng mật khẩu cũ. Bạn không nhớ mật khẩu cũ, nhưng máy thì nhớ.', 'The new password cannot match the old one. You do not remember the old one. The computer does.'], { joy: -1 });
  Q('p_sachdo', 'edu', [22, 80], ['Bạn mua năm quyển sách và đọc xong một quyển. Kỷ lục cá nhân.', 'You buy five books and finish one. A personal best.'], { iq: 2 });
  Q('p_chimse', 'life', [25, 85], ['Một đôi chim làm tổ trong chậu cây nhà bạn. Cả nhà nói khẽ suốt ba tuần.', 'A pair of birds nests in your plant pot. The household whispers for three weeks.'], { joy: 5 });
  Q('p_catdien', 'life', [20, 80], ['Mất mạng cả tối. Bạn phát hiện nhà mình có ban công.', 'The internet is down all evening. You discover you have a balcony.'], { joy: 2 });
  Q('p_leothang', 'hp', [28, 70], ['Thang máy bảo trì. Bạn leo bảy tầng và gặp lại từng quyết định trong đời.', 'The lift is being serviced. You climb seven floors and revisit every decision of your life.'], { hp: 1, joy: -1 });
  Q('p_taichon', 'life', [25, 75], ['Người lạ trả giúp bạn tiền gửi xe vì bạn quên ví. Bạn trả lại cho người lạ khác.', 'A stranger pays your parking when you forget your wallet. You do the same for another stranger.'], { joy: 5, rep: 1 });
  Q('p_nauchay', 'life', [20, 75], ['Bạn nấu cháy nồi vì đọc một bài viết về cách tập trung.', 'You burn a pan while reading an article about how to concentrate.'], { joy: -1 });
  Q('p_dongnhac', 'life', [30, 85], ['Bài hát thời đi học của bạn được phát ở mục "nhạc xưa".', 'A song from your school days comes on under "golden oldies".'], { joy: -2 });

  /* regions */
  Q('p_gioheo', 'life', [6, 90], ['Đợt gió mùa đầu tiên về lúc nửa đêm. Sáng ra cả phố mặc áo khoác còn nếp gấp.', 'The first cold front arrives at midnight. By morning the whole street wears jackets with fold lines.'], { joy: 3 }, reg('N'));
  Q('p_hoasua', 'life', [16, 90], ['Mùa hoa sữa. Một nửa phố làm thơ, một nửa phố đóng cửa sổ.', 'The milk flowers are out. Half the street writes poems and half shuts its windows.'], { joy: 2 }, reg('N'));
  Q('p_gionam', 'life', [6, 90], ['Gió Lào thổi năm ngày. Quần áo phơi khô trước khi bạn kẹp xong cái cuối.', 'The hot dry wind blows for five days. The laundry is dry before you peg the last piece.'], { hp: -1 }, reg('C'));
  Q('p_muarao', 'life', [6, 90], ['Mưa đúng 17 phút, vừa đủ để cả phố mặc áo mưa rồi cởi ra.', 'It rains for exactly seventeen minutes, just long enough for everyone to put on raincoats and take them off.'], { joy: 1 }, reg('S'));
  Q('p_traicay', 'life', [6, 90], ['Mùa trái cây rộ, hàng xóm cho bạn chôm chôm. Hàng xóm khác cũng vậy. Bạn có 14 cân.', 'Fruit season: a neighbour gives you rambutans. So does another. You have fourteen kilos.'], { joy: 3, hp: 1 }, reg('S'));

  /* later life */
  Q('p_cao', 'life', [55, 90], ['Người trẻ trên xe buýt nhường ghế cho bạn. Bạn hơi giận, rồi ngồi.', 'A young person on the bus offers you a seat. You are slightly offended, then you sit.'], { joy: 1 });
  Q('p_congthuc', 'love', [55, 92], ['Có người xin bạn công thức món tủ. Bạn đưa, bỏ sót một thứ, và cười.', 'Someone asks for your signature recipe. You hand it over with one thing missing, and smile.'], { joy: 5 });
  Q('p_tennham', 'love', [60, 95], ['Bạn gọi tên cả ba người trong nhà rồi mới tới đúng người cần gọi.', 'You go through three names in the family before reaching the right one.'], { joy: 1 });
  Q('p_saudo', 'life', [58, 95], ['Bạn ngủ gật trước tivi. Ai tắt tivi thì bạn tỉnh dậy: "Đang xem mà".', 'You doze off in front of the TV. When someone turns it off you wake: "I was watching that."'], { joy: 2 });
  Q('p_dautrang', 'life', [62, 95], ['Trời trở lạnh. Đầu gối của bạn báo trước đài khí tượng hai ngày.', 'The weather turns cold. Your knees knew two days before the forecast.'], { hp: -1, joy: 1 });
  Q('p_dilamcham', 'life', [65, 98], ['Buổi sáng bạn uống trà, nhìn nắng qua cửa sổ, và không vội đi đâu.', 'In the morning you drink tea, watch the light in the window and hurry nowhere.'], { joy: 5 });
  Q('p_chaugoi', 'love', [60, 98], ['Có người gọi về chỉ để hỏi bạn ăn cơm chưa. Bạn ăn rồi, nhưng nói chưa để được nghe thêm.', 'Someone rings just to ask if you have eaten. You have, but you say no to keep them talking.'], { joy: 6 });
})(globalThis.SY = globalThis.SY || {});
