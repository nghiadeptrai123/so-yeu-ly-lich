/* Sơ Yếu Lý Lịch: the 3x4 ID photo, drawn as SVG. No real insignia on any uniform. */
(function (SY) {
  'use strict';
  const SKIN = [['#f6d3b5', '#e5b48f'], ['#efc3a0', '#d9a27c'], ['#e2ae86', '#c88f66'], ['#cf9870', '#b37b54']];
  const HAIR = ['#17120f', '#1f1714', '#2a1d17', '#120f10', '#241a1c'];
  /* pick clothes from age, sex, job */
  function outfit(S) {
    const a = S.age, j = S.job, o = j && j.o !== undefined && j.k !== 'civil' && j.k !== 'unit' ? SY.D.occ[j.o] : null;
    if (a < 3) return 'baby'; if (a < 6) return 'tee';
    if (S.mil || (j && (j.k === 'army' || j.k === 'police'))) return 'green';
    if (S.gradAge === S.age && S.edu.deg.length) return 'gown';
    if (['pri', 'sec', 'high'].includes(S.edu.lv)) return a >= 9 && a <= 14 ? 'scarf' : a >= 15 && S.me.sex === 'F' ? 'aodai' : 'white';
    if (j && j.k === 'unit') return ['bs', 'dd', 'ds'].includes(j.u) ? 'coat' : S.me.sex === 'F' ? 'aodai' : 'white';
    if (j && j.k === 'civil') return j.post ? 'suit' : 'white';
    if (S.biz) return S.biz.k === 'cty' ? 'suit' : 'apron';
    if (o) {
      if (['doctor', 'dentist', 'nurse', 'pharmacist', 'medical_technician', 'physiotherapist', 'veterinarian', 'researcher'].includes(o.id)) return 'coat';
      if (['civil_engineer', 'architect', 'mechanical', 'automation', 'electrician', 'welder', 'construction_worker', 'general_labourer', 'seafarer', 'electronics', 'semiconductor', 'production_supervisor'].includes(o.id)) return 'hat';
      if (['chef', 'barista_waiter', 'retail_staff', 'domestic_worker', 'hairdresser'].includes(o.id)) return 'apron';
      if (['factory_worker', 'garment_worker', 'auto_technician', 'warehouse_staff', 'delivery_driver', 'truck_driver', 'cleaner', 'security_guard', 'fisher'].includes(o.id)) return 'work';
      if ((o.f || []).includes('it')) return 'hoodie';
      return j.lv >= 3 ? 'suit' : 'white';
    }
    return a >= 60 ? 'old' : S.edu.uni ? 'hoodie' : 'polo';
  }
  /* o: {sex, age, look, out, joy} */
  function face(o) {
    const a = o.age, F = o.sex === 'F', L = o.look, sk = SKIN[L.skin % 4], baby = a < 3, kid = a < 12, old = a >= 60;
    const grey = a < 42 ? 0 : Math.min(1, (a - 42) / 26), hb = HAIR[L.hair % 5], mix = (h, g) => { const n = parseInt(h.slice(1), 16), f = s => Math.round(((n >> s) & 255) * (1 - g) + 214 * g); return `rgb(${f(16)},${f(8)},${f(0)})`; }, hc = mix(hb, grey * 0.92);
    const w = baby ? 31 : kid ? 29 : [27.5, 29, 26.5][L.face % 3], h = baby ? 30 : kid ? 33 : [37, 35, 38.5][L.face % 3], cy = baby ? 78 : kid ? 76 : 72, top = cy - h, b = [];
    const P = (d, f, x) => b.push(`<path d="${d}" fill="${f}" ${x || ''}/>`), E = (x, y, rx, ry, f, q) => b.push(`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${q || ''}/>`);
    const st = (c, z) => `stroke="${c}" stroke-width="${z}" stroke-linecap="round" stroke-linejoin="round"`;
    const long = F && !baby && !old && L.hair % 5 !== 3, sho = baby ? 96 : kid ? 104 : 106;
    b.push('<rect width="120" height="160" fill="#3f86c9"/>');
    /* hair behind */
    if (long) P(`M${60 - w - 5} ${cy - 8}C${60 - w - 9} ${cy + 26} ${60 - w - 6} ${cy + 46} ${60 - w + 2} ${cy + (kid ? 38 : 54)}L${60 + w - 2} ${cy + (kid ? 38 : 54)}C${60 + w + 6} ${cy + 46} ${60 + w + 9} ${cy + 26} ${60 + w + 5} ${cy - 8}Z`, hc);
    else if (F && old) E(60, top - 1, 11, 9, hc);
    else if (!F && !baby && !(a > 66 && L.hair % 5 < 2)) P(`M${60 - w - 1} ${cy - 4}A${w + 1} ${h} 0 0 1 ${60 + w + 1} ${cy - 4}Z`, hc);
    /* neck and body */
    b.push(`<rect x="${baby ? 53 : 50}" y="${cy + h - 12}" width="${baby ? 14 : 20}" height="26" rx="7" fill="${sk[1]}"/>`);
    const wd = baby ? 30 : kid ? 38 : F ? 43 : 48, body = c => P(`M${60 - wd} 162C${60 - wd} ${sho + 22} ${60 - wd * 0.7} ${sho + 10} 49 ${sho + 3}Q60 ${sho + 13} 71 ${sho + 3}C${60 + wd * 0.7} ${sho + 10} ${60 + wd} ${sho + 22} ${60 + wd} 162Z`, c);
    const collar = (c, l) => { P(`M49 ${sho + 1}L60 ${sho + 15}L50 ${sho + 24}L41 ${sho + 7}Z`, c, st(l, 0.8)); P(`M71 ${sho + 1}L60 ${sho + 15}L70 ${sho + 24}L79 ${sho + 7}Z`, c, st(l, 0.8)); };
    switch (o.out) {
      case 'baby': body('#ffe08a'); P(`M47 ${sho + 4}Q60 ${sho + 40} 73 ${sho + 4}Q60 ${sho + 14} 47 ${sho + 4}Z`, '#fff'); E(60, sho + 20, 3.5, 3.5, '#ef8a7a'); break;
      case 'tee': body(F ? '#f7a8b8' : '#7cc48d'); P(`M26 142H94V148H26Z`, 'rgba(255,255,255,.55)'); break;
      case 'white': body('#fbfcff'); collar('#fff', '#c3cbdc'); b.push(`<path d="M60 ${sho + 16}V160" ${st('#cfd6e4', 1)} fill="none"/>`); break;
      case 'scarf': body('#fbfcff'); collar('#fff', '#c3cbdc'); P(`M46 ${sho + 2}Q60 ${sho + 18} 74 ${sho + 2}L78 ${sho + 8}Q66 ${sho + 20} 63 ${sho + 21}L72 ${sho + 46}L60 ${sho + 38}L49 ${sho + 47}L57 ${sho + 21}Q50 ${sho + 18} 42 ${sho + 8}Z`, '#d92b2f', st('#ad1d22', 0.8)); break;
      case 'aodai': body(o.age < 20 ? '#fdfdff' : ['#b83a5e', '#2b7a78', '#6b4fa3', '#c4622d'][L.hair % 4]); P(`M48 ${sho - 4}Q60 ${sho + 5} 72 ${sho - 4}L72 ${sho + 5}Q60 ${sho + 14} 48 ${sho + 5}Z`, o.age < 20 ? '#fff' : 'rgba(255,255,255,.22)', st('rgba(80,80,120,.35)', 0.8)); b.push(`<path d="M63 ${sho + 9}Q74 ${sho + 18} 86 ${sho + 19}" fill="none" ${st('rgba(80,80,120,.4)', 1)}/>`); break;
      case 'gown': body('#1f2030'); P(`M46 ${sho + 3}L60 ${sho + 38}L74 ${sho + 3}L80 ${sho + 8}L62 ${sho + 50}H58L40 ${sho + 8}Z`, '#c23b3b'); break;
      case 'green': body('#5c7044'); collar('#64794b', '#46582f'); b.push(`<path d="M60 ${sho + 16}V160" ${st('#46582f', 1.1)} fill="none"/>`); break;
      case 'coat': body('#fdfefe'); P(`M50 ${sho + 2}L60 ${sho + 30}L70 ${sho + 2}Q60 ${sho + 12} 50 ${sho + 2}Z`, '#8cc7d8'); b.push(`<path d="M50 ${sho + 2}L60 ${sho + 32}V160M70 ${sho + 2}L60 ${sho + 32}" fill="none" ${st('#c2ccd6', 1.2)}/><path d="M45 ${sho + 6}Q44 ${sho + 30} 52 ${sho + 34}M75 ${sho + 6}Q78 ${sho + 24} 74 ${sho + 32}" fill="none" ${st('#4d5a68', 1.8)}/>`); E(74, sho + 35, 3.4, 3.4, '#8794a3'); break;
      case 'hat': body('#e8862e'); collar('#f09a48', '#b9641a'); P(`M34 ${sho + 16}L42 ${sho + 11}L46 160H38Z M86 ${sho + 16}L78 ${sho + 11}L74 160H82Z`, '#f7e27a'); break;
      case 'apron': body('#f4efe6'); P(`M44 ${sho + 24}H76V162H44Z`, '#8a4b3a'); b.push(`<path d="M46 ${sho + 24}L51 ${sho + 4}M74 ${sho + 24}L69 ${sho + 4}" ${st('#8a4b3a', 3)}/>`); break;
      case 'work': body('#3c5f8f'); collar('#4a70a4', '#2c486f'); P(`M66 ${sho + 32}H80V${sho + 44}H66Z`, '#34537d'); break;
      case 'hoodie': body('#5b5f74'); P(`M43 ${sho + 4}Q60 ${sho + 26} 77 ${sho + 4}Q80 ${sho + 14} 60 ${sho + 24}Q40 ${sho + 14} 43 ${sho + 4}Z`, '#6d7189'); b.push(`<path d="M55 ${sho + 22}V${sho + 38}M65 ${sho + 22}V${sho + 36}" ${st('#e9eaf2', 1.6)}/>`); break;
      case 'suit': body('#28324a'); P(`M49 ${sho + 2}L60 ${sho + 40}L71 ${sho + 2}Q60 ${sho + 12} 49 ${sho + 2}Z`, '#fff'); if (!F) P(`M57 ${sho + 11}H63L64.5 ${sho + 32}L60 ${sho + 39}L55.5 ${sho + 32}Z`, '#8d2433'); P(`M49 ${sho + 2}L60 ${sho + 40}L46 ${sho + 26}L42 ${sho + 8}Z M71 ${sho + 2}L60 ${sho + 40}L74 ${sho + 26}L78 ${sho + 8}Z`, '#324060'); break;
      case 'old': body(F ? '#7a4a68' : '#8b7355'); collar(F ? '#8a5877' : '#9a8263', 'rgba(0,0,0,.25)'); for (let i = 0; i < 3; i++) E(60, sho + 24 + i * 12, 1.4, 1.4, 'rgba(255,255,255,.7)'); break;
      default: body(['#3f7d6b', '#a8503f', '#4c5fa0', '#7b6a3c', '#6a4a7d'][L.hair % 5]); collar('rgba(255,255,255,.28)', 'rgba(0,0,0,.2)');
    }
    /* ears, head */
    if (!long || kid) { E(60 - w, cy + 3, 4.2, 6.5, sk[1]); E(60 + w, cy + 3, 4.2, 6.5, sk[1]); }
    b.push(`<path d="M${60 - w} ${cy - 6}C${60 - w} ${top - 2} ${60 + w} ${top - 2} ${60 + w} ${cy - 6}C${60 + w} ${cy + h * 0.55} ${60 + w * 0.45} ${cy + h} 60 ${cy + h}C${60 - w * 0.45} ${cy + h} ${60 - w} ${cy + h * 0.55} ${60 - w} ${cy - 6}Z" fill="${sk[0]}"/>`);
    /* eyes, brows, nose, mouth */
    const ey = cy + (baby ? 5 : 2), ex = baby ? 12.5 : 11.5, er = baby ? 3 : kid ? 2.9 : 2.5, ink = '#231c1a', low = o.joy !== undefined && o.joy < 30;
    for (const s of [-1, 1]) {
      E(60 + s * ex, ey, er, er * 1.12, ink); E(60 + s * ex + 0.9, ey - 1, 0.85, 0.85, '#fff');
      if (F && !baby && !old) b.push(`<path d="M${60 + s * (ex - 3.4)} ${ey - 2.4}Q${60 + s * ex} ${ey - 5} ${60 + s * (ex + 4.4)} ${ey - 2.6}" fill="none" ${st(ink, 1.3)}/>`);
      if (!baby) b.push(`<path d="M${60 + s * (ex - 5)} ${ey - 8 + (low ? -1.5 : 0)}Q${60 + s * ex} ${ey - 10.5 - L.brow} ${60 + s * (ex + 5.5)} ${ey - 7.5}" fill="none" ${st(grey > 0.6 ? '#b9b2ac' : hb, F ? 1.5 : 2.3)}/>`);
      if (a > 45) b.push(`<path d="M${60 + s * (ex + 6)} ${ey + 1}l${s * 4} ${1.5}M${60 + s * (ex - 3)} ${ey + 6}q${s * 4} 2 ${s * 7} -0.5" fill="none" ${st(sk[1], 1.1)}/>`);
      if (a > 58) b.push(`<path d="M${60 + s * 9} ${cy + 12}q${s * 5} 5 ${s * 4.5} 10" fill="none" ${st(sk[1], 1.3)}/>`);
      if (baby || (F && kid)) E(60 + s * (w - 9), cy + 13, 4.5, 3, '#f2a08c', 'opacity=".55"');
    }
    if (a > 62) b.push(`<path d="M48 ${top + 15}q12 -3 24 0M50 ${top + 20}q10 -2.5 20 0" fill="none" ${st(sk[1], 1.1)}/>`);
    b.push(`<path d="${L.nose ? `M60 ${ey + 3}v6q-3 2.5 -3.4 2.3M60 ${ey + 11.5}q2 1 3.4 -.4` : `M57 ${ey + 10.5}q3 2.6 6 0`}" fill="none" ${st(sk[1], 1.7)}/>`);
    const my = cy + (baby ? 17 : kid ? 19 : 21), smile = o.joy === undefined ? 1.5 : (o.joy - 38) / 16;
    b.push(`<path d="M${60 - 6.5} ${my}Q60 ${my + Math.max(-3, Math.min(4.2, smile))} ${60 + 6.5} ${my}" fill="none" ${st(F && !kid && !old ? '#b9474a' : '#9a5545', F && !kid && !old ? 2.5 : 2)}/>`);
    /* hair in front */
    const hat = o.out === 'hat', cap = o.out === 'gown';
    if (baby) P(`M52 ${top + 4}Q58 ${top - 7} 66 ${top - 2}Q62 ${top + 1} 66 ${top + 6}Q58 ${top + 1} 52 ${top + 4}Z`, hb);
    else if (F) P(`M${60 - w - 2} ${cy + 4}C${60 - w - 7} ${top - 13} ${60 + w + 7} ${top - 13} ${60 + w + 2} ${cy + 4}C${60 + w - 2} ${cy - 10} ${60 + w - 8} ${top + 15} ${[58, 50, 60, 66, 56][L.hair % 5]} ${top + 8}C${60 - w + 12} ${top + 14} ${60 - w + 3} ${cy - 10} ${60 - w - 2} ${cy + 4}Z`, hc);
    else if (a > 66 && L.hair % 5 < 2) P(`M${60 - w - 2} ${cy + 1}Q${60 - w - 4} ${cy - 18} ${60 - w + 6} ${cy - 23}Q${60 - w + 2} ${cy - 10} ${60 - w - 2} ${cy + 1}ZM${60 + w + 2} ${cy + 1}Q${60 + w + 4} ${cy - 18} ${60 + w - 6} ${cy - 23}Q${60 + w - 2} ${cy - 10} ${60 + w + 2} ${cy + 1}Z`, hc);
    else P([
      `M${60 - w - 1} ${cy - 2}C${60 - w - 6} ${top - 12} ${60 + w + 6} ${top - 12} ${60 + w + 1} ${cy - 2}C${60 + w - 1} ${cy - 13} ${60 + w - 4} ${top + 13} ${60 + w - 9} ${top + 11}Q60 ${top + 7} ${60 - w + 9} ${top + 11}C${60 - w + 4} ${top + 13} ${60 - w + 1} ${cy - 13} ${60 - w - 1} ${cy - 2}Z`,
      `M${60 - w - 1} ${cy - 2}C${60 - w - 7} ${top - 14} ${60 + w + 7} ${top - 12} ${60 + w + 1} ${cy - 2}C${60 + w - 1} ${cy - 12} ${60 + w - 3} ${top + 14} ${60 + w - 10} ${top + 9}Q52 ${top + 18} ${60 - w + 5} ${top + 14}C${60 - w + 2} ${cy - 15} ${60 - w + 1} ${cy - 13} ${60 - w - 1} ${cy - 2}Z`,
      `M${60 - w - 1} ${cy - 2}C${60 - w - 6} ${top - 15} ${60 + w + 9} ${top - 13} ${60 + w + 1} ${cy - 2}C${60 + w - 2} ${cy - 14} ${60 + w - 4} ${top + 15} 64 ${top + 10}Q48 ${top + 14} ${60 - w + 4} ${top + 17}C${60 - w + 1} ${cy - 13} ${60 - w} ${cy - 10} ${60 - w - 1} ${cy - 2}Z`
    ][L.hair % 3], hc);
    if (hat) { P(`M${60 - w - 5} ${top + 14}C${60 - w - 4} ${top - 16} ${60 + w + 4} ${top - 16} ${60 + w + 5} ${top + 14}Z`, '#f4c531'); P(`M${60 - w - 9} ${top + 12}H${60 + w + 9}V${top + 17}H${60 - w - 9}Z`, '#dba51b'); P(`M56 ${top - 9}H64V${top + 12}H56Z`, '#ffdb5e'); }
    if (cap) { P(`M60 ${top - 20}L${60 + w + 12} ${top - 7}L60 ${top + 6}L${60 - w - 12} ${top - 7}Z`, '#1f2030'); b.push(`<path d="M60 ${top - 7}L${60 + w + 5} ${top - 3}V${top + 16}" fill="none" ${st('#e0b13c', 1.8)}/>`); }
    if (a >= L.glass || a >= 48) for (const s of [-1, 1]) b.push(`<circle cx="${60 + s * ex}" cy="${ey}" r="8" fill="rgba(255,255,255,.16)" ${st('#3a3238', 1.4)}/>`), s > 0 && b.push(`<path d="M${60 - ex + 8} ${ey}H${60 + ex - 8}" ${st('#3a3238', 1.4)}/>`);
    return `<svg viewBox="0 0 120 160" aria-hidden="true" focusable="false">${b.join('')}</svg>`;
  }
  SY.face = face;
  SY.myFace = S => face({ sex: S.me.sex, age: S.age, look: S.me.look, out: outfit(S), joy: S.st.joy });
  /* other people get a stable look derived from their id and the player's skin tone */
  SY.relFace = (S, r) => { const n = (r.id * 2654435761) >>> 0, a = r.age; return face({ sex: r.sex, age: a, joy: 40 + r.c * 0.4, out: a < 3 ? 'baby' : a < 6 ? 'tee' : a < 9 ? 'white' : a < 15 ? 'scarf' : a < 18 ? 'white' : a >= 60 ? 'old' : ['polo', 'white', 'suit', 'hoodie', 'polo'][n % 5],
    look: { skin: ['father', 'mother', 'sib', 'child'].includes(r.role) ? S.me.look.skin : (n >>> 3) % 4, hair: (n >>> 5) % 5, face: (n >>> 8) % 3, brow: (n >>> 11) % 3, glass: (n >>> 13) % 4 ? 99 : 14, nose: (n >>> 17) % 2 } }); };
})(globalThis.SY = globalThis.SY || {});
