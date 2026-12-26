/* Sơ Yếu Lý Lịch: what can be bought. Vehicles and property by segment, and where each kind of property is found. Tables only, plus upkeep and rent. */
(function (SY) {
  'use strict';
  /* g: phân khúc 1 tiết kiệm, 2 phổ thông, 3 cao cấp, 4 hạng sang */
  SY.SEG = [['Tiết kiệm', 'Budget'], ['Phổ thông', 'Everyday'], ['Cao cấp', 'Premium'], ['Hạng sang', 'Luxury']];
  const m = (id, g, t, v, o) => Object.assign({ id, k: 'moto', g, t, v, e: 1 }, o), c = (id, g, t, v, o) => Object.assign({ id, k: 'car', g, t, v, e: 1 }, o);
  /* Giá Honda Vision có nguồn. Các xe khác là mức đại diện cho cả phân khúc, dựa trên giá niêm yết cuối 2026 (research/extra.json, vehicle_prices).
     big: trên 125 phân khối, cần bằng hạng A. pick: bán tải. ev: chạy điện, ít tốn phí nuôi xe */
  SY.GOODS = [
    m('xso', 1, ['Xe số cũ', 'Used motorbike'], 9e6, { used: 1 }), m('tgcu', 1, ['Xe tay ga cũ', 'Used scooter'], 16e6, { used: 1 }), m('xsomoi', 1, ['Xe số mới', 'New underbone motorbike'], 20e6), m('xemaydien', 1, ['Xe máy điện', 'Electric motorbike'], 24e6, { ev: 1 }),
    m('vision', 2, ['Honda Vision mới', 'New Honda Vision'], 31.89e6, { e: 0 }), m('dientot', 2, ['Xe máy điện đời mới', 'Latest electric scooter'], 37e6, { ev: 1 }), m('tgtt', 2, ['Xe tay ga tầm trung', 'Mid-range scooter'], 60e6), m('contay', 2, ['Xe côn tay 150 phân khối', '150cc manual motorbike'], 58e6, { big: 1 }),
    m('tayga', 3, ['Xe tay ga cao cấp', 'Premium scooter'], 85e6), m('thethao', 3, ['Mô tô thể thao 150 phân khối', '150cc sports motorbike'], 80e6, { big: 1 }), m('pkl', 3, ['Mô tô 400 phân khối', '400cc motorbike'], 180e6, { big: 1 }),
    m('pkl1100', 4, ['Mô tô 1.100 phân khối', '1,100cc motorbike'], 420e6, { big: 1 }), m('moto4', 4, ['Mô tô đường trường hạng sang', 'Luxury touring motorbike'], 1200e6, { big: 1 }),
    c('otocu', 1, ['Ô tô cũ cỡ nhỏ', 'Small used car'], 260e6, { used: 1 }), c('otodien', 1, ['Ô tô điện cỡ nhỏ', 'Small electric car'], 300e6, { ev: 1 }), c('cu7', 1, ['Xe 7 chỗ cũ', 'Used seven-seater'], 380e6, { used: 1 }), c('hatch', 1, ['Xe đô thị cỡ nhỏ', 'Small city car'], 400e6),
    c('suvnho', 2, ['SUV đô thị', 'Small city SUV'], 510e6), c('sedan', 2, ['Sedan phổ thông', 'Everyday sedan'], 520e6), c('sedanc', 2, ['Sedan hạng trung', 'Mid-size sedan'], 640e6), c('mpv', 2, ['Xe gia đình 7 chỗ', 'Seven-seat family car'], 650e6), c('bantai', 2, ['Xe bán tải', 'Pickup truck'], 780e6, { pick: 1 }), c('suvc', 2, ['SUV 5 chỗ', 'Five-seat SUV'], 790e6),
    c('cusang', 3, ['Xe sang cũ', 'Used luxury car'], 900e6, { used: 1 }), c('suvdien', 3, ['SUV điện', 'Electric SUV'], 1000e6, { ev: 1 }), c('suv', 3, ['SUV 7 chỗ', 'Seven-seat SUV'], 1050e6), c('sedand', 3, ['Sedan cỡ lớn', 'Large sedan'], 1300e6),
    c('sedansang', 4, ['Sedan hạng sang', 'Luxury sedan'], 2200e6), c('diensang', 4, ['Sedan điện hạng sang', 'Luxury electric sedan'], 2600e6, { ev: 1 }), c('suvsang', 4, ['SUV hạng sang', 'Luxury SUV'], 3600e6), c('coupe', 4, ['Xe thể thao hai cửa', 'Two-door sports car'], 7500e6), c('sieusang', 4, ['Xe siêu sang', 'Ultra-luxury car'], 18900e6), c('sieuxe', 4, ['Siêu xe', 'Supercar'], 26700e6),
    { id: 'noxh', k: 'home', g: 1, t: ['Nhà ở xã hội 55 m²', '55 m² social housing flat'], m: 55, w: 1, noxh: 1, e: 1 }
  ];
  /* Khu vực: c trung tâm, n nội thành, v ven đô, o ngoại thành hoặc vùng ven, b ven biển, t nghỉ dưỡng núi, i công nghiệp, r nông thôn. at: những khu có bán.
     w: 1 = giá căn hộ, 2 = giá nhà đất của khu. f: hệ số so với giá bình quân (mặt phố có nguồn ở TP.HCM, còn lại là ước tính). y: tiền thuê một năm trên giá trị. farm: đất nông, lâm nghiệp, không được xây nhà. city: chỉ có ở Hà Nội, TP.HCM */
  const p = (id, w, g, f, sz, t, at, o) => Object.assign({ id, k: w === 3 ? 'land' : 'home', w: w === 3 ? 2 : w, g, f, m: sz, t, at, e: 1 }, o);
  SY.PROPS = [
    p('cu50', 1, 1, 0.75, 50, ['Căn hộ tập thể cũ 50 m²', '50 m² flat in an old block'], 'cn'), p('cb50', 1, 1, 0.72, 50, ['Căn hộ bình dân 50 m²', '50 m² budget flat'], 'vobti'), p('cb65', 1, 1, 0.72, 65, ['Căn hộ bình dân 65 m²', '65 m² budget flat'], 'vobti'),
    p('ch30', 1, 2, 1.05, 30, ['Căn hộ nhỏ 30 m²', '30 m² studio flat'], 'cnvobti', { y: 0.042 }), p('ch45', 1, 2, 1, 45, ['Căn hộ 45 m²', '45 m² flat'], 'cnvobti', { e: 0 }), p('ch70', 1, 2, 1, 70, ['Căn hộ 70 m²', '70 m² flat'], 'cnvobti', { e: 0 }), p('ch110', 1, 2, 1, 110, ['Căn hộ 110 m²', '110 m² flat'], 'cnvobti', { e: 0 }),
    p('cc75', 1, 3, 1.5, 75, ['Căn hộ cao cấp 75 m²', '75 m² premium flat'], 'cnvbt', { y: 0.028 }), p('cc100', 1, 3, 1.5, 100, ['Căn hộ cao cấp 100 m²', '100 m² premium flat'], 'cnvbt', { y: 0.028 }),
    p('hs120', 1, 4, 2.2, 120, ['Căn hộ hạng sang 120 m²', '120 m² luxury flat'], 'cnbt', { y: 0.025 }), p('pent', 1, 4, 1.5, 200, ['Căn hộ thông tầng 200 m²', '200 m² penthouse'], 'cnvobti', { y: 0.025 }), p('ss180', 1, 4, 3.2, 180, ['Căn hộ siêu sang 180 m²', '180 m² ultra-luxury flat'], 'c', { y: 0.022, city: 1 }),
    p('ngonho', 2, 1, 0.85, 25, ['Nhà hẻm nhỏ, đất 25 m²', 'Tiny alley house on 25 m² of land'], 'cnvi'), p('cap4', 2, 1, 0.85, 80, ['Nhà cấp 4, đất 80 m²', 'Single-storey house on 80 m² of land'], 'oir', { y: 0.02 }), p('que', 2, 1, 0.9, 200, ['Nhà ở quê, đất 200 m²', 'Village house on 200 m² of land'], 'r', { y: 0.015 }),
    p('ngo', 2, 2, 1, 40, ['Nhà trong ngõ, đất 40 m²', 'Alley house on 40 m² of land'], 'cnvobti', { e: 0 }), p('ong', 2, 2, 1.2, 60, ['Nhà ống 3 tầng, đất 60 m²', 'Three-storey tube house on 60 m² of land'], 'nvobti'), p('vuon', 2, 2, 0.5, 400, ['Nhà vườn, đất 400 m²', 'Garden house on 400 m² of land'], 'otr', { y: 0.02 }), p('tro', 2, 2, 1, 120, ['Dãy trọ 10 phòng, đất 120 m²', 'Ten-room boarding house on 120 m² of land'], 'nvoi', { y: 0.055 }),
    p('lienke', 2, 3, 1.25, 90, ['Nhà liền kề khu đô thị, đất 90 m²', 'New-town row house on 90 m² of land'], 'nvobti', { y: 0.022 }), p('pho', 2, 3, 1.7, 60, ['Nhà mặt phố, đất 60 m²', 'Street-front house on 60 m² of land'], 'cnvobti'), p('shop', 2, 3, 1.9, 100, ['Nhà phố thương mại, đất 100 m²', 'Shophouse on 100 m² of land'], 'cnvobti', { y: 0.04 }), p('fstay', 2, 3, 0.6, 1000, ['Nhà vườn nghỉ dưỡng, đất 1.000 m²', 'Farmstay on 1,000 m² of land'], 'tr', { y: 0.035 }),
    p('bietthu', 2, 4, 1.3, 250, ['Biệt thự, đất 250 m²', 'Villa on 250 m² of land'], 'nvobt', { y: 0.018 }), p('btdl', 2, 4, 1.6, 400, ['Biệt thự đơn lập, đất 400 m²', 'Detached villa on 400 m² of land'], 'vobt', { y: 0.016 }), p('bien', 2, 4, 1.5, 300, ['Biệt thự nghỉ dưỡng, đất 300 m²', 'Resort villa on 300 m² of land'], 'bt', { y: 0.035 }), p('dinh', 2, 4, 1.5, 1000, ['Dinh thự, đất 1.000 m²', 'Mansion on 1,000 m² of land'], 'vobt', { y: 0.012 }), p('toa', 2, 4, 2.4, 120, ['Tòa nhà cho thuê 7 tầng, đất 120 m²', 'Seven-storey rental building on 120 m² of land'], 'cnvi', { y: 0.048 }),
    p('vtc', 3, 1, 0.3, 500, ['Đất vườn 500 m²', '500 m² garden land'], 'r', { y: 0.015, farm: 1 }), p('nong', 3, 1, 0.02, 1000, ['Đất nông nghiệp 1.000 m²', '1,000 m² of farmland'], 'or', { y: 0.02, farm: 1 }), p('rung', 3, 1, 0.0025, 10000, ['Đất rừng trồng 1 ha', 'One hectare of plantation forest'], 'r', { y: 0.02, farm: 1 }),
    p('dat', 3, 2, 0.8, 80, ['Đất ở 80 m²', '80 m² residential plot'], 'obtir', { y: 0.012 }), p('dat200', 3, 2, 0.75, 200, ['Đất ở 200 m²', '200 m² residential plot'], 'otr', { y: 0.01 }), p('duan', 3, 3, 0.95, 100, ['Đất nền dự án 100 m²', '100 m² serviced plot'], 'nvobti', { y: 0.01 }), p('datbien', 3, 4, 1.1, 300, ['Đất mặt biển 300 m²', '300 m² seafront plot'], 'b', { y: 0.012 })
  ];
  const PT = Object.fromEntries(SY.PROPS.map(x => [x.id, x])), VT = Object.fromEntries(SY.GOODS.map(x => [x.id, x])), RENT = { home: 0.03, land: 0.01 };
  const split = a => String(a.id || '').split('@');
  SY.propType = a => PT[split(a)[0]] || null; SY.vehType = a => VT[a.id] || null;
  SY.goodSeg = a => { const x = SY.propType(a) || SY.vehType(a); return x ? x.g : 0; };
  /* loại khu vực của một nhà, đất đang có hoặc đang bán */
  SY.zoneKind = a => { const P = a.p === undefined ? null : SY.D.prov[a.p], z = P && P.z[a.z === undefined ? +split(a)[1] : a.z]; return z ? z[7] : ''; };
  /* tiền thuê: khu công nghiệp dễ cho thuê phòng, khu du lịch thuê được giá, nông thôn khó thuê. Ước tính */
  SY.rentYield = a => {
    const x = PT[split(a)[0]], y = x && x.y || RENT[a.k] || 0, z = SY.zoneKind(a); if (a.k !== 'home') return y;
    return y * (z === 'i' ? (x && (x.id === 'tro' || x.id === 'toa') ? 1.25 : 1.1) : z === 'b' || z === 't' ? 1.25 : z === 'r' && x && x.id !== 'fstay' ? 0.7 : 1);
  };
  /* nơi du lịch giá lên xuống mạnh hơn */
  SY.zoneVol = a => { const z = SY.zoneKind(a); return z === 'b' || z === 't' ? 0.09 : 0.06; };
  /* nuôi xe một năm: xe càng đắt càng tốn. Ước tính */
  SY.upkeep = a => { const v = a.c || a.v || 0, x = VT[a.id]; return Math.round(a.k === 'car' ? (x && x.ev ? 20e6 : 30e6) + Math.max(0, v - 1100e6) * 0.04 : a.k === 'moto' ? (x && x.ev ? 4e6 : 6e6) + Math.max(0, v - 100e6) * 0.05 : 0); };
  SY.zoneSells = (P, z, x) => x.at.includes(z[7]) && (!x.city || P.big) && z[x.w === 1 ? 3 : 4] > 0;
})(globalThis.SY = globalThis.SY || {});
