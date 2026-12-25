/* Sơ Yếu Lý Lịch: the stock exchange and business screens. */
(function (SY) {
  'use strict';
  const UI = SY.ui, P = UI.panels, on = UI.on, { t, L, m, n1, pc, at, btn, seg, esc, sheet, head, kv, box, link, EST, barOf, check } = UI, { M, STK, STKBY } = SY;
  const grp = n => SY.grp(n)[UI.k], sign = (v, d) => (v > 0 ? '+' : v < 0 ? '−' : '') + n1(Math.abs(v) * 100, d === undefined ? 1 : d) + '%';
  const chg = v => `<span class="num ${v > 0 ? 'ok' : v < 0 ? 'bad' : 'mut'}">${sign(v)}</span>`;
  const last = h => h.length > 1 ? h[h.length - 1] / h[h.length - 2] - 1 : 0;
  const act = a => `<button type="button" class="opt" ${at(a.a, a.v)}${a.off ? ' disabled' : ''}>${t(a.l)}<small>${t(a.s)}${a.off ? `<br><span class="bad">${t(a.off)}</span>` : ''}</small></button>`;

  /* ---------- line chart: one series, crosshair, table ---------- */
  const path = (h, w, hh, pad) => { const a = Math.min(...h), b = Math.max(...h), s = b - a || 1; return h.map((v, i) => `${i ? 'L' : 'M'}${(h.length > 1 ? i / (h.length - 1) * w : w / 2).toFixed(1)} ${(hh - pad - (v - a) / s * (hh - 2 * pad)).toFixed(1)}`).join(''); };
  const spark = h => { const s = h.slice(-15); return `<svg class="spark" viewBox="0 0 64 26" preserveAspectRatio="none" aria-hidden="true"><path d="${path(s.length > 1 ? s : [s[0], s[0]], 64, 26, 2)}"/></svg>`; };
  function chart(full, y1, unit, name) {
    const R = [10, 30, 0], r = R.includes(UI.rg) ? UI.rg : 10, h = r ? full.slice(-r - 1) : full, y0 = y1 - h.length + 1;
    const tools = full.length > 11 ? seg('range', [[10, L('10 năm', '10 years')], [30, L('30 năm', '30 years')], [0, L('Tất cả', 'All')]], r, L('Khoảng thời gian', 'Time range')) : '';
    if (h.length < 2) return `<p class="sm mut">${L('Biểu đồ bắt đầu từ năm sau.', 'The chart starts next year.')}</p>`;
    const lo = Math.min(...h), hi = Math.max(...h), f = v => unit(v);
    return `<div class="chart">${tools}<div class="yl"><span>${f(hi)}</span></div><div class="plot" data-ch="${esc(JSON.stringify(h))}" data-y="${y0}" data-u="${unit === grp ? '' : 'd'}" role="img" tabindex="0" aria-label="${esc(name)}, ${y0}-${y1}: ${f(h[0])} ${L('đến', 'to')} ${f(h[h.length - 1])}"><svg viewBox="0 0 320 120" preserveAspectRatio="none"><path class="gl" d="M0 6H320M0 60H320M0 114H320"/><path class="ln" d="${path(h, 320, 120, 6)}"/></svg><i class="cx" hidden></i><i class="dt" hidden></i><span class="tip" hidden></span></div><div class="yl"><span>${f(lo)}</span></div><div class="xl"><span>${y0}</span><span>${y1}</span></div>
      <details><summary>${L('Xem bảng số', 'Show as a table')}</summary><dl class="kv">${h.map((v, i) => `<dt>${y0 + i}</dt><dd>${f(v)}</dd>`).reverse().join('')}</dl></details></div>`;
  }
  const dong = v => m(v);
  on.range = v => { UI.rg = +v; UI.draw(); };
  /* chạm, rê chuột hoặc dùng phím mũi tên để đọc từng năm */
  const show = (p, i) => {
    const h = JSON.parse(p.dataset.ch), n = h.length; i = Math.max(0, Math.min(n - 1, i)); p.dataset.ix = i;
    const lo = Math.min(...h), hi = Math.max(...h), x = i / (n - 1) * 100, y = (114 - (h[i] - lo) / (hi - lo || 1) * 108) / 120 * 100, [cx, dt, tip] = p.querySelectorAll('.cx,.dt,.tip');
    cx.hidden = dt.hidden = tip.hidden = false; cx.style.left = dt.style.left = x + '%'; dt.style.top = y + '%';
    tip.innerHTML = `<b>${p.dataset.u ? dong(h[i]) : grp(h[i])}</b> ${+p.dataset.y + i}`; tip.style.left = x + '%'; tip.style.transform = `translateX(${-x}%)`;
  };
  const hide = p => p.querySelectorAll('.cx,.dt,.tip').forEach(e => { e.hidden = true; });
  const move = e => { const p = e.target.closest && e.target.closest('.plot'); document.querySelectorAll('.plot').forEach(q => { if (q !== p && q !== document.activeElement) hide(q); }); if (p) { const b = p.getBoundingClientRect(); show(p, Math.round((e.clientX - b.left) / b.width * (JSON.parse(p.dataset.ch).length - 1))); } };
  document.addEventListener('pointermove', move); document.addEventListener('pointerdown', move);
  document.addEventListener('keydown', e => { const p = e.target.closest && e.target.closest('.plot'); if (!p || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return; e.preventDefault(); const n = JSON.parse(p.dataset.ch).length - 1; show(p, (p.dataset.ix === undefined ? n : +p.dataset.ix) + (e.key === 'ArrowLeft' ? -1 : 1)); });

  /* ---------- the exchange ---------- */
  const trow = (k, hold, have) => `<div class="btns two">${[10, 25, 50, 100].map(p => btn(k.a, k.id + ',' + p, L('Mua ', 'Buy ') + p + '%', 's', !k.can(p / 100))).join('')}</div><p class="sm mut">${L('Phần trăm tính trên tiền mặt đang có: ', 'Percentages are of your cash: ')}${m(have)}</p>${hold ? `<div class="btns">${[25, 50, 100].map(p => btn(k.a, k.id + ',-' + p, L('Bán ', 'Sell ') + p + '%', 'alt s')).join('')}</div>` : ''}`;
  P.ex = function (S) {
    const E = SY.market(S), held = Object.keys(E.h), val = SY.exVal(S), cost = held.reduce((s, k) => s + E.h[k][1], 0), mine = SY.allBiz(S).filter(b => b.ls);
    const name = id => STKBY[id].n, r = S.mk && E.ix.length > 1 ? last(E.ix) : 0;
    const mood = E.ix.length < 2 ? '' : r > 0.25 ? L('Năm bùng nổ', 'A boom year') : r < -0.2 ? L('Năm lao dốc', 'A crash year') : '';
    const row = (id, n, sub, h, a, v) => `<li><button type="button" class="item" ${at('open', a + '|' + v)}><span class="g"><b>${id}</b><p>${n}</p><p>${sub}</p></span>${spark(h)}<span class="px"><b class="num">${grp(h[h.length - 1])}</b>${chg(last(h))}</span></button></li>`;
    const list = STK.slice().sort((a, b) => (E.h[b.id] ? 1 : 0) - (E.h[a.id] ? 1 : 0));
    return sheet(head(L('Sàn chứng khoán', 'Stock exchange'), 1) + `<div class="in"><p class="sm mut" style="margin-bottom:12px">${L('Mười hai công ty ở đây là hư cấu. Giá do trò chơi tạo ra, mỗi năm một lần, tính theo giá trị tiền năm 2026.', 'The twelve companies here are invented. The game sets prices once a year, in 2026 money.')}</p>
      ${box(L('Chỉ số thị trường', 'Market index'), `<p><b class="score num">${grp(E.ix[E.ix.length - 1])}</b> ${E.ix.length > 1 ? chg(r) + ' ' + L('trong năm qua', 'in the past year') : ''} ${mood ? `<span class="tag">${mood}</span>` : ''}</p>` + chart(E.ix, S.year, grp, L('Chỉ số thị trường', 'Market index')))}
      ${box(L('Của bạn', 'Yours'), kv([[L('Quỹ chỉ số', 'Index fund'), m(S.inv.stock)], [L('Cổ phiếu tự chọn', 'Shares you picked'), m(val)], held.length && [L('Lãi, lỗ trên giấy', 'Paper gain or loss'), (val >= cost ? '+' : '−') + m(Math.abs(val - cost)), 'sub'], E.dv && [L('Cổ tức năm qua, sau thuế 5%', 'Dividends last year, after 5% tax'), m(E.dv)], [L('Tiền mặt', 'Cash'), m(S.cash), 'tot']]))}
      ${box(L('Quỹ chỉ số', 'Index fund'), `<p class="sm mut">${L('Mua cả thị trường một lần. Lãi bình quân khoảng 5,5% một năm sau lạm phát, có năm mất hơn một phần tư.', 'Buys the whole market at once. About 5.5% a year on average after inflation; some years lose more than a quarter.')}</p>` + trow({ a: 'fund', id: 'f', can: p => S.cash * p >= 1e6 }, S.inv.stock > 1e5, S.cash))}
      ${E.nw.length ? box(L('Tin trong năm', "This year's news"), `<ul class="list">${E.nw.map(([c, u, k]) => `<li><b>${c}</b> <span class="${u ? 'ok' : 'bad'} sm">${u ? L('tin tốt', 'good news') : L('tin xấu', 'bad news')}</span><p>${t(STKBY[c][u ? 'up' : 'dn'][k])}</p></li>`).join('')}</ul>`) : ''}
      <p class="h3">${L('Các mã đang niêm yết', 'Listed companies')}</p><ul class="list">${mine.map(b => row(b.ls.code, t(SY.bizName(b)), `<span class="tag">${L('Công ty của bạn', 'Your company')}</span>`, b.ls.h, 'bz', SY.allBiz(S).indexOf(b))).join('')}${list.map(c => { const s = E.c[c.id], h = E.h[c.id]; return s.x ? `<li><p class="mut"><b>${c.id}</b> ${t(c.n)}: ${L('đã hủy niêm yết năm ', 'delisted in ')}${s.x}</p></li>` : row(c.id, t(name(c.id)), h ? `<span class="tag">${L('Đang giữ ', 'You hold ')}${m(h[0] * s.p)}</span>` : t(c.s), s.h, 'stk', c.id); }).join('')}</ul></div>`, 1);
  };
  P.stk = function (S, id) {
    const E = SY.market(S), c = STKBY[id], s = E.c[id], h = E.h[id]; if (!s || s.x) { UI.pan = { id: 'ex' }; return P.ex(S); }
    const pe = SY.peOf(S, id), risk = c.b > 1.2 ? ['Cao', 'High'] : c.b < 0.8 ? ['Thấp', 'Low'] : ['Trung bình', 'Medium'];
    const nw = E.nw.find(x => x[0] === id);
    return sheet(head(id, 1) + `<div class="in"><p><b>${t(c.n)}</b> <span class="tag">${t(c.s)}</span></p><p style="margin-top:6px"><b class="score num">${m(s.p)}</b> ${s.h.length > 1 ? chg(last(s.h)) + ' ' + L('trong năm qua', 'in the past year') : ''}</p>${nw ? `<p class="sm"><b class="${nw[1] ? 'ok' : 'bad'}">${nw[1] ? L('Tin tốt', 'Good news') : L('Tin xấu', 'Bad news')}:</b> ${t(c[nw[1] ? 'up' : 'dn'][nw[2]])}</p>` : ''}<div style="height:12px"></div>
      ${box('', chart(s.h, S.year, dong, c.n[UI.k]))}
      ${box(L('Con số chính', 'Key figures'), kv([[L('Giá trên lợi nhuận (P/E)', 'Price to earnings (P/E)'), n1(pe)], [L('P/E thường lệ của mã này', 'Its usual P/E'), c.pe], [L('Tỷ suất cổ tức', 'Dividend yield'), c.dy ? '~' + n1(c.dy * 100) + '%' : L('Không trả', 'None')], [L('Mức biến động', 'Volatility'), t(risk)]]) + `<p class="sm mut">${L('P/E thấp hơn thường lệ nghĩa là giá đang rẻ so với lợi nhuận. Rẻ vẫn có thể rẻ thêm. Các con số do trò chơi tạo ra.', 'A P/E below its usual level means the price is low for the profit. Cheap can still get cheaper. These figures are made up by the game.')}</p>`)}
      ${h ? box(L('Bạn đang giữ', 'You hold'), kv([[L('Số cổ phiếu', 'Shares'), grp(h[0])], [L('Giá vốn bình quân', 'Average cost'), m(h[1] / h[0])], [L('Giá trị hiện tại', 'Value now'), m(h[0] * s.p)], [L('Lãi, lỗ', 'Gain or loss'), (h[0] * s.p >= h[1] ? '+' : '−') + m(Math.abs(h[0] * s.p - h[1])) + ` (${sign(h[0] * s.p / h[1] - 1)})`, 'tot']])) : ''}
      ${box(L('Mua bán', 'Trade'), trow({ a: 'trade', id, can: p => SY.canBuy(S, id, p) > 0 }, !!h, S.cash) + `<p class="sm mut">${L('Phí 0,15% mỗi chiều là ước tính. Bán nộp thuế 0,1% giá bán, lãi hay lỗ đều nộp.', 'The 0.15% fee each way is an estimate. Selling is taxed 0.1% of the price, gain or loss.')}</p>`)}</div>`, 1);
  };
  on.fund = v => { const p = +v.split(',')[1], S = UI.S, a = p > 0 ? Math.floor(S.cash * p / 100) : Math.ceil(S.inv.stock * p / 100), r = SY.invest(S, 'stock', a); UI.did(r ? { t: a > 0 ? SY.X('Bạn mua quỹ chỉ số {v}.', 'You put {v} in the index fund.', { v: M(a) }) : SY.X('Bạn bán quỹ chỉ số {v}, thuế {x}.', 'You sell {v} of the index fund, tax {x}.', { v: M(-a), x: M(r.tax) }) } : null); };
  on.trade = v => { const [id, q] = v.split(','), S = UI.S, p = +q, h = SY.market(S).h[id]; UI.did(SY.trade(S, id, p > 0 ? SY.canBuy(S, id, p / 100) : -Math.ceil((h ? h[0] : 0) * -p / 100))); };

  /* ---------- businesses ---------- */
  UI.bizBox = function (S, b, i) {
    const l = b.last, co = SY.isCo(b);
    return box(t(SY.bizName(b)), `<p class="mut">${co ? L('Công ty', 'Company') : L('Hộ kinh doanh', 'Household business')}${b.own < 1 ? ' · ' + L('bạn giữ ', 'you hold ') + n1(b.own * 100) + '%' : ''}${b.ls ? ' · ' + L('mã ', 'listed as ') + b.ls.code : ''}${b === S.biz && !S.job ? '' : ' · ' + (b.by !== undefined ? L('con bạn trông', 'run by your child') : L('có quản lý trông', 'run by a manager'))}</p>` + (l ? kv([[L('Doanh thu năm qua', 'Revenue last year'), m(l.rev)], [L('Lãi trước thuế', 'Profit before tax'), m(l.profit)], [L('Bạn nhận về', 'Paid to you'), m(l.mine === undefined ? l.net : l.mine), 'tot']]) : `<p>${L('Vừa mở, chưa có số liệu.', 'Just opened, no figures yet.')}</p>`) + `<div><p class="sm">${L('Sức khỏe của cơ sở', 'Business health')} <b>${Math.round(b.q)}</b></p>${barOf(b.q)}</div>` + btn('open', 'bz|' + i, L('Điều hành', 'Manage'), 's w'));
  };
  P.bz = function (S, i) {
    const b = SY.allBiz(S)[+i]; if (!b) { UI.pan = { id: 'work' }; return P.work(S); }
    const l = b.last, T = SY.bizT(b), V = SY.BIZLEV, s = SY.saleBiz(b), ck = SY.ipoChecks(b), all = ck.every(c => c.ok), can = b.own * 0.65 >= 0.2;
    return sheet(head(t(SY.bizName(b)), 1) + `<div class="in">${T.note ? `<p class="sm mut" style="margin-bottom:12px">${t(T.note)}</p>` : ''}
      ${l ? box(L('Năm vừa qua', 'Last year'), kv([[L('Doanh thu', 'Revenue'), m(l.rev)], l.sct && [L('Thuế tiêu thụ đặc biệt', 'Excise tax'), m(l.sct), 'sub'], l.hire && [L('Thuê người phụ trách chuyên môn (ước tính)', 'Licensed professional hired (estimate)'), m(l.hire), 'sub'], [L('Lãi trước thuế', 'Profit before tax'), m(l.profit)], [L('Thuế', 'Tax'), m(l.tax)], l.si && [L('Bảo hiểm của bạn', 'Your insurance'), m(l.si)], l.kept && [L('Giữ lại trong cơ sở', 'Kept in the business'), m(l.kept)], l.dt && [L('Thuế cổ tức 5%', '5% dividend tax'), m(l.dt)], [L('Bạn nhận về', 'Paid to you'), m(l.mine === undefined ? l.net : l.mine), 'tot']])) : ''}
      ${box(L('Tình hình', 'Where it stands'), kv([[L('Sức khỏe', 'Health'), Math.round(b.q) + '/100'], [L('Chi nhánh', 'Branches'), b.br], [L('Vốn đã góp và tích lũy', 'Capital put in and built up'), m(b.eq)], [L('Phần của bạn', 'Your share'), n1(b.own * 100) + '%'], [L('Phần đó đáng giá', 'Worth'), m(b.val)]]))}
      ${b.by !== undefined ? `<p class="sm mut">${L('Con bạn điều hành và hưởng nửa phần lãi (thiết kế của trò chơi). Bạn vẫn là chủ và có thể bán.', 'Your child runs it and keeps half the profit (a game design choice). You still own it and may sell.')}</p>` : b.off ? `<p class="sm mut">${L('Bạn không còn điều hành, chỉ giữ cổ phần và nhận cổ tức.', 'You no longer run it. You keep the shares and collect dividends.')}</p>` : box(L('Cách điều hành', 'How you run it'), Object.keys(V).map(k => `<div><p><b>${t(V[k][0])}</b></p>${seg('lev', V[k][1].map((o, j) => [i + ',' + k + ',' + j, t(o)]), i + ',' + k + ',' + b[k], t(V[k][0]))}<p class="sm mut" style="margin-top:4px">${t(V[k][2])}</p></div>`).join('') + `<p class="sm mut">${L('Tác động của mỗi lựa chọn là thông số trò chơi.', 'The effect of each choice is a game setting.')}</p>`)}
      ${SY.bizActs(S, b).map(a => act({ a: 'dobiz', v: i + ',' + a.id, l: a.l, s: a.s, off: a.off })).join('')}
      <div style="height:16px"></div>${b.ls ? box(L('Trên sàn chứng khoán', 'On the exchange'), `<p><b class="score num">${m(b.ls.p)}</b> ${b.ls.h.length > 1 ? chg(last(b.ls.h)) + ' ' + L('trong năm qua', 'in the past year') : ''}</p>` + chart(b.ls.h, S.year, dong, b.ls.code) + `<div class="btns">${btn('stake', i + ',-1', L('Bán 5% công ty', 'Sell 5% of it'), 'alt s', !!SY.stakeOff(S, b, -1))}${btn('stake', i + ',1', L('Mua lại 5%', 'Buy back 5%'), 'alt s', !!SY.stakeOff(S, b, 1))}</div>${[-1, 1].map(d => SY.stakeOff(S, b, d)).filter(Boolean).map(x => `<p class="sm mut">${t(x)}</p>`).join('')}`)
        : SY.isCo(b) && !b.off ? box(L('Đưa công ty lên sàn', 'Take the company public'), `<ul class="check">${ck.map(check).join('')}</ul><p class="sm mut">${L('Bán một phần cổ phần của bạn cho công chúng. Định giá do trò chơi tính theo lợi nhuận.', 'Sell part of your stake to the public. The game sets the valuation from profit.')}</p><div class="btns">${btn('ipo', i + ',0.2', L('Bán 20%', 'Sell 20%'), 's', !all || !can)}${btn('ipo', i + ',0.35', L('Bán 35%', 'Sell 35%'), 's', !all || !can)}</div>${btn('src', 'niêm yết', L('Xem căn cứ', 'See the legal basis'), 'alt s')}`) : ''}
      ${box(b.ls ? L('Bán toàn bộ cổ phần', 'Sell your whole stake') : L('Sang nhượng', 'Sell the business'), `<p>${L('Thu về khoảng ', 'You would take about ')}<b>${m(s.net)}</b>${s.tax ? L(', đã trừ thuế ', ' after tax of ') + m(s.tax) : ''}.</p>${btn('sellbiz', i, L('Bán', 'Sell'), 'alt s')}`)}</div>`, 1);
  };
  const B = v => { const [i, a, c] = v.split(','); return [SY.allBiz(UI.S)[+i], a, c]; };
  on.lev = v => { const [b, k, j] = B(v); if (b) { SY.setLever(b, k, +j); UI.save(); UI.draw(); } };
  on.dobiz = v => { const [b, a] = B(v); UI.did(b && SY.doBiz(UI.S, b, a)); };
  on.ipo = v => { const [b, a] = B(v); UI.did(b && SY.ipo(UI.S, b, +a)); };
  on.stake = v => { const [b, a] = B(v); UI.did(b && SY.stake(UI.S, b, +a)); };
  on.sellbiz = v => { const b = SY.allBiz(UI.S)[+v]; if (!b) return; SY.sellBiz(UI.S, b); UI.pan = { id: 'work' }; UI.did({ t: UI.lastLog() }); };
})(globalThis.SY = globalThis.SY || {});
