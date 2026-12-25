/* Sơ Yếu Lý Lịch: the family tree, the will, how an estate is divided, and carrying on as an heir. */
(function (SY) {
  'use strict';
  const UI = SY.ui, P = UI.panels, on = UI.on, { t, L, m, ic, at, btn, esc, sheet, head, kv, box, EST } = UI;
  const go = () => ic('go').replace('<svg', '<svg width="20" height="20"');

  /* ---------- the tree ---------- */
  const years = x => x.b === null || x.b === undefined ? x.d ? L('đã khuất', 'passed away') : '' : x.d === null || x.d === undefined ? L('sinh ', 'born ') + x.b : x.d > 0 ? x.b + '–' + x.d : L('đã khuất', 'passed away');
  function card(S, x, cut) {
    const end = x.d > 0 ? x.d : S.year, age = x.b ? end - x.b : 60, dead = !!x.d, fake = { id: x.rid || 1, role: x.role || 'child', sex: x.sex, age, c: 60, look: x.look };
    const inner = `<span class="photo${dead ? ' gone' : ''}">${SY.relFace(S, fake)}</span><span class="g"><b>${esc(x.n)}</b><small>${[t(x.rel), years(x)].filter(Boolean).join(', ')}</small></span>`;
    return x.id && S.alive && !cut ? `<button type="button" class="nd" ${at('open', 'person|' + x.id)}>${inner}${go()}</button>` : `<div class="nd${x.me ? ' me' : ''}">${inner}</div>`;
  }
  const branch = (S, x, cut) => `<div class="cp">${card(S, x, cut)}${x.sp.map(y => card(S, y, cut)).join('')}</div>${x.k.length ? `<ul>${x.k.map(y => `<li>${branch(S, y, cut)}</li>`).join('')}</ul>` : ''}`;
  P.tree = function (S) {
    const T = SY.tree(S);
    return sheet(head(L('Cây gia đình', 'Family tree'), UI.pan.from) + `<div class="in"><p class="sm mut" style="margin-bottom:12px">${L('Bạn là đời thứ ' + T.gen + '. Vợ chồng nằm chung một khung, con cái ở nhánh bên dưới.', 'You are generation ' + T.gen + '. Couples share a frame; their children branch off below.')}</p>
      <div class="ft">${branch(S, T.root)}</div>${T.old.length ? `<p class="h3">${L('Các đời trước nữa', 'Earlier generations')}</p><ul class="list">${T.old.map(x => `<li><b>${L('Đời thứ ', 'Generation ')}${x.g}: ${esc(x.n)}</b><p class="sm mut">${x.b}–${x.d}${endName(x.e)}</p></li>`).join('')}</ul>` : ''}</div>`, 1);
  };
  const endName = id => { const e = SY.ENDINGS.find(e => e.id === id); return e ? '. ' + t(e.t) : ''; };

  /* ---------- how the estate is divided ---------- */
  const PC = v => { const r = Math.round(v * 10) / 10; return (UI.k ? String(r) : String(r).replace('.', ',')) + '%'; };
  function split(S, E) {
    if (!E) return '';
    const R = [[L('Tổng tài sản', 'Everything owned'), m(E.gross)], E.sp && [L('Nửa tài sản chung của ', 'Joint half kept by ') + esc(SY.short(E.sp.n)), '−' + m(E.sp.v), 'sub'], E.owe > 0 && [L('Trả nợ', 'Debts'), '−' + m(E.paid), 'sub'], E.fun > 0 && [L('Mai táng (ước tính)', 'Funeral (estimate)'), '−' + m(E.fun), 'sub'], [L('Di sản để chia', 'Estate to divide'), m(E.net), 'tot']];
    const tax = E.rows.reduce((s, x) => s + x.tax, 0);
    return kv(R) + (E.owe > E.paid ? `<p class="sm mut">${L('Nợ nhiều hơn di sản. Người thừa kế không phải trả phần vượt.', 'The debts exceed the estate. Heirs do not owe the difference.')}</p>` : '')
      + (E.net > 0 ? `<ul class="list sh">${E.rows.map(x => `<li><span class="g"><b>${esc(x.n)}</b><small>${t(x.k)}, ${t(SY.BY[x.by])}</small></span><b class="num">${m(x.v)}</b></li>`).join('')}${E.ch ? `<li><span class="g"><b>${L('Quỹ khuyến học', 'Scholarship fund')}</b><small>${t(SY.BY.will)}</small></span><b class="num">${m(E.ch)}</b></li>` : ''}${E.st ? `<li><span class="g"><b>${L('Nhà nước', 'The State')}</b><small>${L('không còn người thừa kế', 'no heirs left')}</small></span><b class="num">${m(E.st)}</b></li>` : ''}</ul>` : '')
      + (tax ? `<p class="sm mut">${L('Người nhận nộp thuế tổng cộng ', 'The heirs pay ')}${m(tax)}${L(': 10% phần chứng khoán, vốn góp và xe trên 20 triệu.', ' in tax: 10% of shares, business stakes and vehicles above 20m.')}</p>` : '');
  }

  /* ---------- the will ---------- */
  const draft = S => UI.wl || (UI.wl = S.will ? { p: Object.assign({}, S.will.p), ch: S.will.ch } : { p: {}, ch: 0 });
  const used = w => Object.values(w.p).reduce((a, b) => a + b, 0) + w.ch;
  P.will = function (S) {
    const w = draft(S), who = SY.willWho(S), tot = used(w), kids = who.filter(r => r.role === 'child'), sp = who.find(r => r.role === 'spouse' || r.role === 'partner'), off = SY.willOff(S);
    for (const id in w.p) if (!who.some(r => r.id === +id)) delete w.p[id];
    const same = JSON.stringify([w.p, w.ch]) === JSON.stringify(S.will ? [S.will.p, S.will.ch] : [{}, 0]);
    const row = (id, name, k, v) => `<li><span class="g"><b>${name}</b><small>${k}</small></span><span class="step"><button type="button" class="plus" ${at('wlm', id + ',-1')} aria-label="${L('Bớt phần của ', 'Less for ')}${name}"${v <= 0 ? ' disabled' : ''}>−</button><b class="num">${PC(v)}</b><button type="button" class="plus" ${at('wlm', id + ',1')} aria-label="${L('Thêm phần cho ', 'More for ')}${name}"${tot >= 99.95 ? ' disabled' : ''}>+</button></span></li>`;
    const E = SY.estate(Object.assign({}, S, { will: tot > 0.01 ? w : null }));
    return sheet(head(L('Di chúc', 'Will'), UI.pan.from) + `<div class="in"><p>${S.will ? L('Bạn đã có di chúc. Sửa bao nhiêu lần cũng được, bản sau cùng có hiệu lực.', 'You have a will. Change it as often as you like; the last one counts.') : L('Chưa có di chúc thì di sản chia đều theo luật cho vợ hoặc chồng, cha mẹ và các con.', 'Without a will, the law divides your estate equally among your spouse, parents and children.')}</p>
      <div class="btns two" style="margin:12px 0">${kids.length ? btn('wlp', 'kids', L('Chia đều các con', 'Evenly to children'), 'alt s') : ''}${sp ? btn('wlp', 'sp', L('Hết cho ', 'All to ') + esc(SY.short(sp.n)), 'alt s') : ''}${btn('wlp', 'none', L('Để luật chia', 'Leave it to the law'), 'alt s')}</div>
      <ul class="list sh">${who.map(r => row(r.id, esc(r.n), t(SY.kinX(r)) + ', ' + r.age + L(' tuổi', ' yrs'), w.p[r.id] || 0)).join('')}${row('ch', L('Quỹ khuyến học', 'Scholarship fund'), L('tặng cho xã, phường', 'given to your commune'), w.ch)}</ul>
      <p style="margin:12px 0"><b>${L('Còn lại ', 'Left over: ')}${PC(Math.max(0, 100 - tot))}</b>${L(' chia theo luật.', ', divided by law.')}</p>
      <p class="lawnote">${L('Cha mẹ, vợ hoặc chồng đã đăng ký và con dưới 18 tuổi luôn được ít nhất hai phần ba một suất theo luật, dù di chúc viết gì.', 'Parents, a registered spouse and children under 18 always get at least two thirds of a legal share, whatever the will says.')}</p>
      ${E ? '<div style="height:14px"></div>' + box(L('Nếu hôm nay bạn mất', 'If you died today'), split(S, E)) : ''}</div>
      <div class="foot">${off && tot > 0.01 ? `<p class="sm mut">${t(off)}</p>` : ''}${btn('wlok', undefined, tot > 0.01 ? L('Ký công chứng, ', 'Sign at the notary, ') + m(SY.WILLFEE) + L(' (ước tính)', ' (estimate)') : L('Hủy di chúc', 'Revoke the will'), 'w', same || (tot > 0.01 && !!off))}</div>`, 1);
  };
  const set = (w, id, v) => { if (id === 'ch') w.ch = v; else if (v > 0) w.p[id] = v; else delete w.p[id]; };
  on.wlm = v => { const [id, d] = v.split(','), w = draft(UI.S), c = id === 'ch' ? w.ch : w.p[id] || 0, room = 100 - used(w), n = +d > 0 ? Math.min(c + room, Math.floor(c / 10 + 1e-6) * 10 + 10) : Math.max(0, Math.ceil(c / 10 - 1e-6) * 10 - 10); set(w, id, n); UI.draw(); };
  on.wlp = v => { const S = UI.S, w = UI.wl = { p: {}, ch: 0 }; if (v === 'kids') w.p = SY.evenWill(S).p; if (v === 'sp') { const r = SY.willWho(S).find(r => r.role === 'spouse' || r.role === 'partner'); if (r) w.p[r.id] = 100; } UI.draw(); };
  on.wlok = () => { const r = SY.setWill(UI.S, draft(UI.S)); UI.wl = null; UI.did(r); };
  on.will = () => { UI.wl = null; UI.open('will'); };

  /* ---------- after death ---------- */
  UI.estateBox = S => { const E = SY.estate(S); return E ? `<p class="h3">${L('Chia di sản', 'Dividing the estate')}</p>${split(S, E)}` : ''; };
  P.heirs = function (S) {
    const l = SY.heirs(S);
    return sheet(head(L('Sống tiếp đời của ai?', 'Whose life comes next?'), UI.pan.from) + `<div class="in"><p>${L('Năm ' + S.year + ', cuộc sống đi tiếp. Bạn giữ nguyên gia đình, năm tháng và phần thừa kế của người bạn chọn.', 'It is ' + S.year + ' and life goes on. You keep the family, the year and the inheritance of whoever you choose.')}</p><ul class="list">${l.map(h => `<li><button type="button" class="item rel" ${at('heir', h.key)}><span class="photo">${SY.relFace(S, h.i === null ? h.r : { id: 1, role: 'child', sex: h.sex, age: h.age, c: 60, look: SY.lookAs(S, h, 1) })}</span><span class="g"><b>${esc(h.n)}</b><p>${t(h.k)}, ${h.age} ${L('tuổi', 'yrs')}</p><p>${h.v ? L('Được chia ', 'Inherits ') + m(h.v) : L('Không được chia di sản', 'Inherits nothing')}</p></span>${go()}</button></li>`).join('')}</ul>
      <p class="sm mut" style="margin-top:12px">${EST()} ${L('Việc làm, bằng cấp và tiền dành dụm của người đã lớn được dựng lại gần đúng.', 'Jobs, degrees and savings of grown heirs are rebuilt approximately.')}</p></div>`, 1);
  };
  on.heir = v => { const N = SY.heirLife(UI.S, v, { old: UI.fresh() }); if (N) UI.start(N); };
})(globalThis.SY = globalThis.SY || {});
