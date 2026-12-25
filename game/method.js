/* Sơ Yếu Lý Lịch: every estimate and design choice in the game, shown on the Method screen. */
(function (SY) {
  'use strict';
  SY.METHOD = [
    [['Khung chung', 'Ground rules'], [
      ['Bạn sinh năm 2026. Luật, lương cơ sở, thuế và giá cả giữ nguyên ở mức cuối năm 2026 suốt đời, kể cả các quy định đã ban hành và có hiệu lực sau đó. Đời thật sẽ khác.', 'You are born in 2026. Laws, base salary, taxes and prices stay at their end-2026 level for the whole life, including rules already issued that take effect later. Real life will differ.'],
      ['Trẻ dưới 6 tuổi không chết trong trò chơi, và con của nhân vật không mất trước 40 tuổi.', 'Children under 6 do not die in the game, and the player\'s own children do not die before 40.'],
      ['Khả năng tử vong lấy từ bảng sống của Liên hợp quốc, chỉnh theo sức khỏe và nhân hệ số để người đã qua 6 tuổi thọ trung bình gần số liệu Cục Thống kê năm 2025: nam 72,3, nữ 77,3.', 'Death rates come from the UN life table, adjusted for health and scaled so that people who reach 6 live on average close to the 2025 official figures: men 72.3, women 77.3.'],
      ['Bốn chỉ số sức khỏe, tinh thần, học lực, uy tín và 4 lượt hoạt động mỗi năm là quy ước trò chơi.', 'The four scores (health, mood, learning, standing) and four activities a year are game conventions.'],
      ['Số tiền và xác suất trong các tình huống ngẫu nhiên là ước tính của trò chơi. Mức phạt và ngưỡng hình sự lấy theo quy định đã ghi trong tình huống; số năm tù là một mức nằm trong khung.', 'Amounts and odds in random events are the game\'s own estimates. Fines and criminal thresholds follow the rules quoted in the event; prison terms are one value within the legal range.'],
      ['Tên người là ngẫu nhiên. Trò chơi không nhắc tên quan chức có thật.', 'Names are random. The game never names real officials.']
    ]],
    [['Trường học', 'School'], [
      ['Tỷ lệ có chỗ lớp 10 công lập: Hà Nội 60%, TP.HCM 78% theo số liệu 2026; các thành phố lớn khác 78% và nơi còn lại 85% là ước tính.', 'Share of pupils with a public grade 10 place: 60% in Hanoi and 78% in Ho Chi Minh City from 2026 figures; 78% in other big cities and 85% elsewhere are estimates.'],
      ['Điểm thi tính từ học lực, năng khiếu, ôn tập và may rủi, trên nền điểm trung bình và độ phân tán thật của từng môn năm 2026.', 'Exam scores combine ability, talent, revision and luck, built on the real 2026 mean and spread of each subject.'],
      ['Điểm chuẩn chủ yếu lấy từ cổng tuyensinh247. Điểm thang 100 hay thang khác được quy đổi gần đúng về thang 30; màn hình luôn ghi điểm gốc. Một số thang điểm do suy luận.', 'Cutoffs mostly come from the tuyensinh247 portal. Scores on a 100-point or other scale are converted roughly to 30; the screen always shows the original. Some scales were inferred.'],
      ['Điểm chuẩn năm 2026 được dùng cho mọi năm. Trường tự xét hồ sơ được mô phỏng bằng một xác suất.', 'The 2026 cutoffs are used for every year. Schools that review applications are modelled as a probability.'],
      ['Điểm cộng theo IELTS mỗi trường mỗi khác; bảng 0,75 đến 2 điểm trong trò chơi là ước tính. Điểm cộng giải thưởng không áp dụng vì sẽ bỏ hẳn từ 2028.', 'The IELTS bonus differs by school; the table of 0.75 to 2 points used here is an estimate. Prize bonuses are left out because they end in 2028.'],
      ['Học phí gắn nhãn ước tính là suy ra từ ngành tương tự. Học phí trường THPT tư 36 triệu một năm là ước tính.', 'Tuition marked as an estimate is inferred from similar programmes. The 36m a year for private high schools is an estimate.'],
      ['Miễn học phí được xác nhận với học viện quân đội, và giả định tương tự với trường công an.', 'Free tuition is confirmed for military academies and assumed for police academies.']
    ]],
    [['Việc làm và lương', 'Work and pay'], [
      ['Lương doanh nghiệp là khoảng lương theo nghề từ khảo sát tuyển dụng, nhân hệ số 0,78 vì tin tuyển dụng thường cao hơn lương thực trả (ước tính).', 'Company pay is the range for the occupation from recruitment surveys, times 0.78 because advertised pay tends to exceed actual pay (estimate).'],
      ['Hệ số địa phương: Hà Nội và TP.HCM 1, thành phố khác 0,82, tỉnh 0,7. Hệ số uy tín công ty từ 1 đến 1,22 là đánh giá của trò chơi, không phải xếp hạng đã công bố.', 'Location factor: 1 in Hanoi and Ho Chi Minh City, 0.82 in other cities, 0.7 in provinces. The company reputation factor of 1 to 1.22 is the game\'s own judgement, not a published ranking.'],
      ['Chỉ một phần nhỏ trong 70 nghề có đủ năm bậc lương từ nguồn; các bậc còn lại do trò chơi điền và gắn nhãn ước tính. Lương phi công, tiếp viên, nhà tâm lý, giúp việc, nông dân, ngư dân là ước tính.', 'Only a minority of the 70 occupations have five sourced pay levels; the rest are filled in and marked as estimates. Pay for pilots, cabin crew, psychologists, domestic workers, farmers and fishers is estimated.'],
      ['Khả năng trúng tuyển, tốc độ thăng tiến, nguy cơ mất việc và tiền thưởng là thông số trò chơi.', 'Hiring odds, promotion speed, layoff risk and bonuses are game settings.'],
      ['Trụ sở và loại hình của một số công ty ghi theo hiểu biết chung, chưa đối chiếu.', 'The head office and type of some companies come from general knowledge and were not checked.'],
      ['Giấy phép hành nghề của bác sĩ được mô phỏng; giấy phép của điều dưỡng thì chưa.', 'Doctors\' licensing is simulated; nurses\' licensing is not.'],
      ['Vốn, doanh thu, biên lãi và tỷ lệ đóng cửa của hộ kinh doanh, công ty là ước tính. Cách tính GTGT trên toàn bộ doanh thu khi vượt 1 tỷ dựa vào một cách đọc quy định, độ tin cậy trung bình.', 'Capital, revenue, margins and failure rates for businesses are estimates. Charging VAT on all revenue above the 1bn threshold follows one reading of the rules, with medium confidence.'],
      ['Đi làm nước ngoài: tỷ giá 170 đồng một yên và 26.400 đồng một đô la, phần thu nhập để dành được, tuổi trần của Nhật Bản, Đài Loan, Đức và khả năng trúng tuyển là ước tính.', 'Working abroad: rates of 170 VND per yen and 26,400 per dollar, the share of pay saved, the age caps for Japan, Taiwan and Germany, and selection odds are estimates.']
    ]],
    [['Khu vực nhà nước', 'Government'], [
      ['Luật không quy định số năm cố định để lên chuyên viên chính hay cao cấp. Mốc 9 năm và 6 năm là nhịp của trò chơi.', 'The law sets no fixed number of years for promotion to chuyên viên chính or cao cấp. The 9 and 6 years used here are game pacing.'],
      ['Phụ cấp công vụ cấp xã 55%; riêng Hà Nội và TP.HCM trò chơi giả định 25% vì đã có thu nhập tăng thêm.', 'The commune-level duty allowance is 55%; for Hanoi and Ho Chi Minh City the game assumes 25% because local extra income is already paid.'],
      ['Chủ tịch, phó chủ tịch cấp xã và cấp tỉnh không có tiêu chuẩn riêng trong Nghị định 334/2025: điều kiện trong trò chơi là giả định.', 'Chairs and vice chairs at commune and provincial level have no separate standard in Decree 334/2025: their conditions here are assumptions.'],
      ['Khả năng được đưa vào quy hoạch, có chỗ trống và được chọn, tỷ lệ chọi, số chỉ tiêu và kết quả bầu cử là thông số trò chơi.', 'The odds of entering the succession plan, of a vacancy and selection, applicant ratios, numbers of posts and election results are game settings.'],
      ['Kỳ thi công chức thật có 60 câu trong 60 phút; trò chơi hỏi 5 câu.', 'The real civil service test has 60 questions in 60 minutes; the game asks 5.'],
      ['Thu nhập tăng thêm ở bệnh viện, viện nghiên cứu, báo đài là ước tính. Thâm niên nhà giáo không tính vì chưa xác nhận được.', 'Extra income at hospitals, institutes and media outlets is an estimate. Teachers\' seniority pay is left out because it could not be confirmed.'],
      ['Không có số liệu chính thức về tỷ lệ nam giới được gọi nhập ngũ mỗi năm; trò chơi dùng 4%.', 'There is no official figure for the share of men called up each year; the game uses 4%.']
    ]],
    [['Tiền bạc và gia đình', 'Money and family'], [
      ['Chi phí sinh hoạt, nuôi con, tiền thuê nhà, đám cưới, xe cộ là ước tính. Giá nhà ở xã hội là ước tính.', 'Living costs, child costs, rents, weddings and vehicles are estimates. Social housing prices are estimates.'],
      ['Giá nhà đất ở Hà Nội và TP.HCM lấy trung bình giá rao cuối 2026 của các quận, huyện cũ được liệt kê trong từng khu vực. Giá rao thường cao hơn giá chốt. Căn hộ ở trung tâm, nội thành và ngoại thành Hà Nội là số suy ra từ giá bình quân toàn thành phố.', 'Property prices in Hanoi and Ho Chi Minh City average late 2026 asking prices in the old districts listed for each area. Asking prices usually run above final prices. Flats in the centre, inner city and suburbs of Hanoi are derived from the citywide average.'],
      ['Ở tỉnh khác, trung tâm và vùng ven tính bằng 1,25 và 0,75 lần giá căn hộ bình quân, 1,5 và 0,6 lần giá nhà bình quân: đây là ước tính. Nhà mặt phố tính 1,7 lần nhà trong ngõ, đất ở tính 0,8 lần.', 'Elsewhere, centre and outskirts are set at 1.25 and 0.75 times the average flat price and 1.5 and 0.6 times the average house price: these are estimates. Street-front houses count 1.7 times an alley house, plots 0.8 times.'],
      ['Khả năng trúng suất nhà ở xã hội 35%, có hai con 60%, là thông số trò chơi.', 'The odds in the social housing draw, 35% or 60% with two children, are a game setting.'],
      ['Lạm phát giả định 3,5% một năm. Cổ phiếu lãi thực trung bình 5%, vàng 3%, nhà 1,8% một năm, dao động ngẫu nhiên. Cho thuê nhà thu 3% giá trị một năm. Không phải lời khuyên đầu tư.', 'Inflation is assumed at 3.5% a year. Average real returns of 5% for shares, 3% for gold and 1.8% for homes, with random swings. Rent brings in 3% of value a year. This is not investment advice.'],
      ['Các giải nhỏ của xổ số được gộp từ cơ cấu giải vé 10.000 đồng của miền Nam.', 'Smaller lottery prizes are grouped from the southern 10,000 VND ticket structure.'],
      ['Thuế 0,1% khi bán vàng miếng chưa áp dụng trong trò chơi vì chưa có ngưỡng và ngày thực hiện.', 'The 0.1% tax on gold bar sales is not applied because its threshold and start date are not set.'],
      ['Tiền chu cấp nuôi con sau ly hôn, tiền thừa kế và tiền mừng cưới là ước tính.', 'Child support after divorce, inheritances and wedding gifts are estimates.'],
      ['Hai người cùng giới có thể làm đám cưới và sống chung nhưng không đăng ký kết hôn được: đó là luật hiện hành.', 'A same-sex couple can hold a wedding and live together but cannot register the marriage: that is the current law.']
    ]]
  ];
})(globalThis.SY = globalThis.SY || {});
