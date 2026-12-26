/* Sơ Yếu Lý Lịch: the career ladder screen for companies and public units. */
(function (SY) {
  'use strict';
  const UI = SY.ui, P = UI.panels, on = UI.on, { t, L, m, pc, ic, at, btn, sheet, head, box, kv, EST, check } = UI;
  const state = P.ladder, mine = S => SY.isCorp(S) || SY.isUnit(S);
  P.ladder = function (S) {
    if (!mine(S)) return state(S);
    const j = S.job, R = SY.rungs(S), n = SY.rungNext(S), corp = SY.isCorp(S), i = R.findIndex(r => r.now), no = (j.no || 0) > S.age;
    const pay = r => r.pay ? `<br><span class="mut sm">${m(r.pay[0])} ${L('đến', 'to')} ${m(r.pay[1])}</span>` : r.hs ? `<br><span class="mut sm">${L('Phụ cấp chức vụ hệ số ', 'Post allowance coefficient ')}${UI.n1(r.hs, 2)}, ${m(r.hs * SY.LAW.ref)}</span>` : r.pct ? `<br><span class="mut sm">${L('Lương hợp đồng cộng thêm ', 'Contract pay plus ')}${pc(r.pct)}</span>` : '';
    const next = n ? box(L('Nấc tiếp theo: ', 'Next rung: ') + t(n.t), `<ul class="check">${n.c.map(check).join('')}</ul><p class="sm">${no ? L(`Bạn đã từ chối một lần, năm ${j.no} tuổi mới được hỏi lại. Bạn vẫn tự xin được.`, `You turned it down once and will not be asked before age ${j.no}. You can still ask.`) : n.ok ? L('Đủ điều kiện. Khả năng được cất nhắc mỗi năm: khoảng ', 'All met. Chance of being promoted each year: about ') + t(SY.oddsT(n.p)) + L(' (thông số trò chơi).', ' (game setting).') : L('Còn thiếu điều kiện nên chưa được xét.', 'Not considered until every item is met.')}</p>`) : box('', `<p>${L('Bạn đã ở nấc cao nhất của nghề này ở đây.', 'You are on the top rung of this trade here.')}</p>`);
    return sheet(head(L('Đường thăng tiến', 'Career ladder'), 1) + `<div class="in">${box(t(SY.jobTitle(j)), `<p class="mut">${t(SY.jobPlace(j))}</p>` + kv([[L('Cấp bậc', 'Rung'), `${i + 1}/${R.length}`], [L('Số năm ở cấp này', 'Years on this rung'), corp ? (j.ly === undefined ? j.y : j.ly) : j.ch ? j.chy || 0 : j.y], [L('Lương trước thuế', 'Gross pay'), m(SY.grossMonth(S))]]))}
      ${SY.rungActs(S).map(a => `<button type="button" class="opt" ${at('dorung', a.id)}${a.off ? ' disabled' : ''}>${t(a.l)}<small>${t(a.s)}</small></button>`).join('')}
      <div style="height:16px"></div>${next}
      ${box(L('Các nấc', 'The rungs') + (corp || R.some(r => r.est) ? ' ' + EST() : ''), `<ol class="rungs">${R.map((r, k) => `<li class="${r.now ? 'now' : r.on ? 'on' : ''}"><i>${r.on && !r.now ? ic('ok') : k + 1}</i><span><b>${t(r.t)}</b>${r.now ? ` <span class="tag">${L('bạn ở đây', 'you are here')}</span>` : ''}${pay(r)}</span></li>`).reverse().join('')}</ol><p class="sm mut">${corp ? L('Lương một tháng trước thuế theo nghề, nơi làm và loại công ty.', 'Monthly gross pay for this trade, place and type of company.') : L('Chức vụ cộng thêm vào lương theo hạng và bậc. Điều kiện bổ nhiệm là thông số trò chơi.', 'The post is paid on top of your grade and step. The conditions are game settings.')}</p>`)}
      ${btn('src', corp ? L('giám đốc', 'director') : L('chức vụ', 'post'), L('Xem nguồn', 'See the sources'), 'alt s')}</div>`, 1);
  };
  on.dorung = v => UI.did(SY.doRung(UI.S, v));
})(globalThis.SY = globalThis.SY || {});
