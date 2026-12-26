/* Sơ Yếu Lý Lịch: interface core. Start screen, main screen, decisions, saving. Panels live in ui-*.js. */
(function (SY) {
  'use strict';
  const UI = SY.ui = { k: 0, S: null, pan: null, res: null, on: {}, panels: {}, big: {}, scr: {} };
  const { X, M, num } = SY;

  /* ---------- text ---------- */
  const esc = s => String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const t = p => p ? esc(p[UI.k]) : '';
  const L = (vi, en) => esc(UI.k ? en : vi);
  const m = v => esc(M(Math.round(v))[UI.k]);
  const n1 = (v, d) => esc(num(v, d)[UI.k]);
  const pc = v => Math.round(v * 100) + '%';
  const I = {
    menu: 'M4 7h16M4 12h16M4 17h16', close: 'M6 6l12 12M18 6L6 18', back: 'M15 5l-7 7 7 7', work: 'M4 8h16v11H4zM9 8V5h6v3M4 13h16', money: 'M4 6h16v12H4zM12 9.5a2.5 2.5 0 100 5 2.5 2.5 0 000-5', rel: 'M9 11a3.2 3.2 0 100-6.4A3.2 3.2 0 009 11zM3 19c0-3.4 2.6-5.5 6-5.5s6 2.1 6 5.5M16 5a3 3 0 010 6M17.5 13.8c2.2.6 3.5 2.4 3.5 5.2',
    act: 'M5 4h14v16H5zM9 9h6M9 13h6M9 17h3', skip: 'M5 5l7 7-7 7M12 5l7 7-7 7', ok: 'M5 12.5l4.5 4.5L19 7', no: 'M7 7l10 10M17 7L7 17', plus: 'M12 5v14M5 12h14', up: 'M12 19V6M6 11l6-6 6 6', down: 'M12 5v13M6 13l6 6 6-6', sun: 'M12 8a4 4 0 100 8 4 4 0 000-8zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2', go: 'M9 5l7 7-7 7'
  };
  const ic = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${I[k]}"/></svg>`;
  const at = (a, v) => `data-a="${a}"` + (v === undefined ? '' : ` data-v="${esc(v)}"`);
  const btn = (a, v, label, c, off) => `<button type="button" class="btn ${c || ''}" ${at(a, v)}${off ? ' disabled' : ''}>${label}</button>`;
  const seg = (a, list, cur, label) => `<div class="seg" role="group" aria-label="${label || ''}">${list.map(([v, l]) => `<button type="button" ${at(a, v)} aria-pressed="${v === cur}">${l}</button>`).join('')}</div>`;
  const ST = { hp: ['Sức khỏe', 'Health'], joy: ['Tinh thần', 'Mood'], iq: ['Học lực', 'Learning'], rep: ['Uy tín', 'Standing'] };
  const chips = d => { if (!d) return ''; const a = []; for (const k of ['hp', 'joy', 'iq', 'rep']) { const v = Math.round(d[k] || 0); if (v) a.push(`<span class="chip ${v > 0 ? 'ok' : 'bad'}">${t(ST[k])} ${v > 0 ? '+' : '−'}${Math.abs(v)}</span>`); } if (d.cash) a.push(`<span class="chip ${d.cash > 0 ? 'ok' : 'bad'}">${d.cash > 0 ? '+' : '−'}${m(Math.abs(d.cash))}</span>`); return a.length ? `<div class="chips">${a.join('')}</div>` : ''; };
  Object.assign(UI, { esc, t, L, m, n1, pc, ic, at, btn, seg, chips, ST });

  /* ---------- storage: everything may fail in a private window ---------- */
  const store = { get(k) { try { return JSON.parse(localStorage.getItem('syll.' + k)); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem('syll.' + k, JSON.stringify(v)); return true; } catch (e) { return false; } }, del(k) { try { localStorage.removeItem('syll.' + k); } catch (e) { /* no storage */ } } };
  UI.store = store;
  UI.save = () => { if (UI.S) store.set('save', UI.S); };
  UI.gal = () => Object.assign({ e: {}, a: {}, l: [] }, store.get('gal') || {});
  /* xếp hạng các đời đã chơi trên máy này; đời cũ chưa có điểm thì đứng ngoài */
  UI.rank = g => g.l.filter(x => x.s !== undefined).sort((a, b) => b.s - a.s);
  function bury(S) {
    if (S.fl.filed) return; S.fl.filed = 1;
    const g = UI.gal(), e = SY.ending(S); g.e[e.id] = (g.e[e.id] || 0) + 1; for (const a of S.ach) g.a[a] = (g.a[a] || 0) + 1;
    g.l.unshift({ n: S.me.n, a: S.age, e: e.id, s: SY.score(S).n }); const keep = UI.rank(g).slice(0, 10); g.l = g.l.filter((x, i) => i < 30 || keep.includes(x)); store.set('gal', g);
  }

  /* ---------- drawing ---------- */
  const app = () => document.getElementById('app'), over = () => document.getElementById('over');
  let lastOver = '', lastMain = '';
  UI.head = (title, back) => `<div class="head${back ? ' back' : ''}">${back ? `<button type="button" class="icon" ${at('back')} aria-label="${L('Quay lại', 'Back')}">${ic('back')}</button>` : ''}<h2 tabindex="-1">${title}</h2><button type="button" class="icon" ${at('close')} aria-label="${L('Đóng', 'Close')}">${ic('close')}</button></div>`;
  /* nút đổi ngôn ngữ: có ở đầu trang và trên mọi tờ đang mở, vì tờ mở ra thì phần đầu trang bị khóa */
  UI.langBtn = () => `<button type="button" class="icon lg" ${at('lang')} aria-label="${UI.k ? 'Chuyển sang tiếng Việt' : 'Switch to English'}">${UI.k ? 'VI' : 'EN'}</button>`;
  UI.sheet = (inner, tall) => `<div class="shade"><div class="sheet${tall ? ' tall' : ''}" role="dialog" aria-modal="true">${inner.startsWith('<div class="head') ? inner.replace('</h2>', () => '</h2>' + UI.langBtn()) : UI.langBtn() + inner}</div></div>`;
  UI.draw = function (keep) {
    const S = UI.S, a = document.activeElement, fa = a && a.dataset && a.dataset.a ? [a.dataset.a, a.dataset.v] : null;
    document.documentElement.lang = UI.k ? 'en' : 'vi';
    const main = !S ? 'start' : !S.alive ? 'end' : 'life', html = !S ? startScreen() : !S.alive ? UI.big.end(S) : lifeScreen(S);
    app().innerHTML = html;
    if (main !== lastMain) { window.scrollTo(0, main === 'life' ? 1e7 : 0); lastMain = main; }
    let key = '', o = '';
    const v = S && S.alive && S.q.length ? SY.view(S) : null;
    if (UI.wr) { key = 'wres'; o = UI.big.wres(); }
    else if (UI.res) { key = 'res'; o = resultSheet(UI.res); }
    else if (v) { key = 'q:' + v.id + S.age; o = v.ui ? UI.big[v.ui](S, v) : askSheet(v); }
    else if (UI.pan) { key = 'p:' + UI.pan.id + (UI.pan.v === undefined ? '' : UI.pan.v); o = UI.panels[UI.pan.id](S, UI.pan.v); }
    const old = over().querySelector('.in'), st = old ? old.scrollTop : 0;
    over().innerHTML = o; app().inert = !!o; document.body.style.overflow = o ? 'hidden' : '';
    const now = over().querySelector('.in');
    if (o && key !== lastOver) {
      if (!lastOver) over().firstElementChild.classList.add('new');
      const h = over().querySelector('h2, h3'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
      if (now && UI.scr[key] && key[0] === 'p') now.scrollTop = UI.scr[key];
    } else if (now) now.scrollTop = st;
    if (o && key === lastOver && fa) { const b = [...over().querySelectorAll('[data-a]')].find(x => x.dataset.a === fa[0] && x.dataset.v === fa[1]); if (b && !b.disabled) b.focus({ preventScroll: true }); }
    lastOver = key;
    if (UI.after) { const f = UI.after; UI.after = null; f(); }
  };
  const remember = () => { const i = over().querySelector('.in'); if (i && lastOver) UI.scr[lastOver] = i.scrollTop; };
  UI.open = (id, v, from) => { remember(); UI.pan = { id, v, from: from === undefined ? UI.pan : from }; UI.scr['p:' + id + (v === undefined ? '' : v)] = 0; UI.draw(); };
  let tt; UI.toast = (html) => { const e = document.getElementById('toast'); e.innerHTML = html || ''; clearTimeout(tt); if (html) tt = setTimeout(() => { e.innerHTML = ''; }, 4200); };
  /* result of an action taken inside a panel */
  UI.did = r => { UI.save(); UI.draw(); if (r && r.t) UI.toast(t(r.t) + chips(r.d)); };

  /* ---------- start ---------- */
  const demo = () => SY.face({ sex: UI.demo % 2 ? 'F' : 'M', age: [7, 12, 24, 34, 66][UI.demo % 5], look: { skin: UI.demo % 4, hair: UI.demo % 5, face: UI.demo % 3, brow: 1, glass: UI.demo % 4 ? 99 : 5, nose: UI.demo % 2 }, out: ['white', 'scarf', 'gown', 'hat', 'old'][UI.demo % 5], joy: 80 });
  UI.demo = Math.floor(Math.random() * 60);   // only the cover picture, not part of a life
  const tools = () => `<div class="bar2">${UI.langBtn()}<button type="button" class="icon" ${at('theme')} aria-label="${L('Đổi nền sáng, tối', 'Switch light or dark')}">${ic('sun')}</button></div>`;
  function startScreen() {
    const sv = store.get('save');
    return `<main class="start grid">${tools()}<div class="cover"><h1>Sơ Yếu Lý Lịch</h1><div class="photo">${demo()}</div><div class="seal" aria-hidden="true">${L('CHƯA', 'NOT')}<br>${L('KHAI', 'FILED')}</div>
      <p>${L('Sinh ra ở Việt Nam năm 2026. Phần còn lại bạn tự khai.', 'Born in Vietnam in 2026. You fill in the rest.')}</p>
      ${sv && sv.alive ? btn('cont', undefined, L('Chơi tiếp: ', 'Continue: ') + esc(sv.me.n) + L(', ' + sv.age + ' tuổi', ', aged ' + sv.age)) : ''}
      ${btn('rand', undefined, L('Cuộc đời ngẫu nhiên', 'Random life'), sv && sv.alive ? 'alt' : '')}${btn('open', 'custom', L('Tự khai lý lịch', 'Choose your own start'), 'alt')}
      <div class="links"><button type="button" ${at('open', 'gallery')}>${L('Xếp hạng, bộ sưu tập', 'Ranking, collection')}</button><button type="button" ${at('open', 'method')}>${L('Phương pháp', 'Method')}</button><button type="button" ${at('open', 'sources')}>${L('Nguồn số liệu', 'Sources')}</button></div></div>
      <p class="sm mut" style="text-align:center;padding-top:16px">${t(SY.FORMNOTE)}</p></main>`;
  }
  UI.form = null;
  UI.panels.custom = function () {
    const f = UI.form = UI.form || { sex: 'M', prov: 0, com: '', q: 3, name: '' }, D = SY.D, c = D.prov[f.prov].com || [], k = SY.CLASS[f.q - 1], per = SY.famPer(f.q, f.prov), big = per > 25e6 ? 1e7 : 1e6;
    return UI.sheet(UI.head(L('Tự khai lý lịch', 'Choose your own start')) + `<div class="in">
      <label class="field"><span>${L('Họ và tên', 'Full name')}</span><input type="text" maxlength="40" autocomplete="off" data-i="fname" value="${esc(f.name)}" placeholder="${L('Để trống thì bố mẹ đặt', 'Leave blank and your parents choose')}"></label>
      <div class="field"><span>${L('Giới tính', 'Sex')}</span>${seg('fsex', [['M', L('Nam', 'Male')], ['F', L('Nữ', 'Female')]], f.sex)}</div>
      <label class="field"><span>${L('Tỉnh, thành phố', 'Province or city')}</span><select data-i="fprov">${D.prov.map((p, i) => `<option value="${i}"${i === f.prov ? ' selected' : ''}>${esc(UI.k ? p.en : p.vi)}</option>`).join('')}</select></label>
      <label class="field"><span>${L('Xã, phường', 'Commune or ward')}</span><select data-i="fcom"><option value="">${L('Ngẫu nhiên', 'Random')}</option>${c.map(x => `<option${x === f.com ? ' selected' : ''}>${esc(x)}</option>`).join('')}</select></label>
      <div class="field"><label class="field"><span>${L('Mức sống gia đình', 'Family living standard')}</span><select data-i="fq">${SY.CLASS.map((x, i) => `<option value="${i + 1}"${i + 1 === f.q ? ' selected' : ''}>${t(x.t)}</option>`).join('')}</select></label>
        <p style="margin-top:8px">${L('Nhà 4 người: khoảng ', 'A family of four: about ')}<b class="num">${m(Math.round(per * 4 / big) * big)}</b> ${L('một tháng', 'a month')}</p>
        <p class="sm mut">${L('Chia đều cả trẻ em và người già: ', 'Shared by everyone, children and elderly included: ')}${m(Math.round(per / (k.est ? 1e6 : 1e5)) * (k.est ? 1e6 : 1e5))} ${L('một người', 'per person')}. ${L('Ở ', 'In ')}${esc(UI.k ? D.prov[f.prov].en : D.prov[f.prov].vi)}${L(', nhà bạn thuộc ', ' this is ')}${t(k.d)}. ${k.est || D.prov[f.prov].incE ? L('Số ước tính.', 'Estimated figures.') : L('Số liệu dựa trên khảo sát mức sống 2025.', 'Worked out from the 2025 living standards survey.')}</p></div>
      </div><div class="foot">${btn('born', undefined, L('Khai sinh', 'Register the birth'), 'red w')}</div>`);
  };

  /* ---------- life ---------- */
  /* a nudge, so that nobody drifts through life without noticing the job board */
  const idle = S => S.q.length || S.age < 18 || S.job || S.biz || S.ret || !SY.canWork(S) || S.age >= SY.LAW.retire[S.me.sex] ? '' : `<div class="idle"><p>${L('Bạn đang không có việc làm.', 'You have no job right now.')}</p>${btn('open', 'jobs|emp', L('Xem bảng tuyển dụng', 'See the job board'), 's')}</div>`;
  const wayBox = S => !S.way || S.jail || S.q.length ? '' : `<div class="idle"><p>${L('Bạn đang trên đường ', 'You are on the road of ')}${t(SY.WAY[S.way.k].t)}, ${L('năm thứ ' + (S.way.n + 1) + '. Càng lâu càng nguy hiểm và càng khó quay lại.', 'year ' + (S.way.n + 1) + '. The longer it lasts, the deadlier it gets and the harder it is to leave.')}</p>${S.yr.a_quaylai ? '' : btn('do', 'quaylai', L('Tìm đường quay lại', 'Find a way back'), 's')}</div>`;
  function lifeScreen(S) {
    const nw = S.cash, all = UI.allYears ? S.log : S.log.slice(-24);
    return `<header class="top"><div class="wrap"><div class="id"><div class="photo">${SY.myFace(S)}</div><div><h1>${esc(S.me.n)}, ${S.age}${L('\u00a0tuổi', '')}</h1><p>${t(SY.nowLine(S))}</p>${S.way && !S.jail && !SY.wayOut(S) ? `<p class="bad">${L('Sa vào ', 'Caught in ')}${t(SY.WAY[S.way.k].t)}</p>` : ''}<div class="cash num ${nw < 0 ? 'bad' : ''}">${m(nw)}</div></div><div class="tools">${UI.langBtn()}<button type="button" class="icon" ${at('open', 'menu')} aria-label="${L('Trình đơn', 'Menu')}">${ic('menu')}</button></div></div>
      <div class="stats">${['hp', 'joy', 'iq', 'rep'].map(k => `<div class="stat"><span>${t(ST[k])} <b>${Math.round(S.st[k])}</b></span><i class="bar" style="--c:var(--${k})"><i style="width:${Math.round(S.st[k])}%"></i></i></div>`).join('')}</div></div></header>
      <main class="wrap grid feed">${all.length < S.log.length ? `<div style="padding-top:14px">${btn('older', undefined, L('Xem những năm trước', 'Show earlier years'), 'alt s')}</div>` : ''}
      ${all.map(y => `<section class="yr"><h2><span class="hand">${y.a === 0 ? L('Mới sinh', 'Newborn') : L(y.a + ' tuổi', 'Age ' + y.a)}</span><small class="num">${y.y}</small></h2><ul>${y.i.map((i, n) => `<li class="k-${i.k}">${t(i.t)}${i.s && UI.big.logs[i.s.k] ? `<button type="button" class="see" ${at('log', y.a + ',' + n)}>${t(UI.big.logs[i.s.k])}</button>` : ''}</li>`).join('')}</ul></section>`).join('')}${wayBox(S)}${idle(S)}</main>
      <button type="button" class="skip" ${at('skip')}>${ic('skip')}${L('Tua nhanh', 'Skip ahead')}</button>
      <nav class="nav"><div class="wrap">${[['work', 'work', L('Học và việc', 'School, work')], ['money', 'money', L('Tài sản', 'Assets')], 0, ['rel', 'rel', L('Quan hệ', 'People')], ['act', 'act', L('Hoạt động', 'Activities')]].map(x => x ? `<button type="button" class="tab" ${at('open', x[0])}>${ic(x[1])}${x[2]}</button>` : '<span></span>').join('')}
      <button type="button" class="stamp" ${at('age')}><b>+1</b><span>${L('tuổi', 'year')}</span></button></div></nav>`;
  }
  function askSheet(v) {
    return UI.sheet(`<div class="in ask">${v.turn ? `<p><span class="tag">${L('Bước ngoặt', 'Turning point')}</span></p>` : ''}<h2>${t(v.title)}</h2><p>${t(v.text)}</p>${v.law ? `<p class="lawnote">${t(v.law)}</p>` : ''}${v.choices.map((c, i) => `<button type="button" class="opt" ${at('pick', i)}${c.off ? ' disabled' : ''}>${t(c.label)}${c.sub ? `<small>${t(c.sub)}</small>` : ''}</button>`).join('')}</div>`);
  }
  const resultSheet = r => UI.sheet(`<div class="in ask"><h2>${t(r.title)}</h2><p>${t(r.text)}</p>${chips(r.delta)}</div><div class="foot">${btn('ok', undefined, L('Tiếp', 'Continue'), 'w')}</div>`);

  /* ---------- actions ---------- */
  const on = UI.on;
  /* which random questions came up in which life, so that a new life starts with ones the player has not met lately */
  const evs = () => Object.assign({ n: 0, e: {} }, store.get('ev') || {});
  function noted(S) { const v = evs(); let ch = 0; for (const id in S.seen) { const e = SY.EV[id]; if (e && !e.milestone && v.e[id] !== v.n) { v.e[id] = v.n; ch = 1; } } if (ch) store.set('ev', v); }
  function fresh() { const v = evs(), old = {}; v.n++; for (const id in v.e) if (v.n - v.e[id] <= 3) old[id] = v.n - v.e[id]; store.set('ev', v); return old; }
  const begin = o => UI.start(SY.create(Object.assign({ old: fresh() }, o)));
  UI.fresh = fresh;
  UI.start = S => { UI.S = S; UI.pv = UI.zn = undefined; UI.sht = 'prop'; UI.sg = UI.ptp = UI.af = 0; UI.wl = null; UI.pan = UI.res = null; UI.allYears = false; UI.scr = {}; UI.w = null; lastMain = ''; UI.save(); UI.draw(); };
  const settle = () => { const S = UI.S; if (S) noted(S); if (S && !S.alive) { bury(S); UI.pan = null; } UI.save(); UI.draw(); if (S && S.alive) { const l = document.querySelector('.feed .yr:last-child'); if (l) { const y = l.getBoundingClientRect().top + window.scrollY - document.querySelector('.top').offsetHeight - 4; window.scrollTo({ top: y, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); } } };
  Object.assign(on, {
    rand: () => begin({}), cont: () => { UI.S = store.get('save'); if (UI.S) SY.kinFix(UI.S); UI.draw(); },
    fsex: v => { UI.form.sex = v; UI.draw(); },
    born: () => { const f = UI.form, nm = f.name.trim().replace(/\s+/g, ' '); begin({ custom: true, sex: f.sex, prov: f.prov, com: f.com || undefined, q: f.q, name: nm ? (nm.includes(' ') ? nm : 'Nguyễn ' + nm) : undefined }); },
    lang: () => {
      const low = document.documentElement.scrollHeight - window.scrollY; UI.k = 1 - UI.k; store.set('set', { k: UI.k, th: UI.th }); UI.toast(''); UI.draw();
      if (UI.S && UI.S.alive) window.scrollTo({ top: document.documentElement.scrollHeight - low, behavior: 'auto' });   // giữ đúng chỗ đang đọc, vì hai thứ tiếng dài ngắn khác nhau
    },
    theme: () => { const dark = getComputedStyle(document.documentElement).colorScheme === 'dark'; UI.th = dark ? 'light' : 'dark'; document.documentElement.dataset.theme = UI.th; store.set('set', { k: UI.k, th: UI.th }); },
    open: v => { UI.toast(''); const [id, a] = v.split('|'); UI.open(id, a); },
    close: () => { UI.pan = null; UI.toast(''); UI.draw(); }, back: () => { const f = UI.pan && UI.pan.from; UI.pan = f || null; UI.draw(); },
    age: () => { UI.toast(''); SY.ageUp(UI.S); settle(); }, skip: () => { UI.toast(''); SY.skip(UI.S, 10); settle(); }, older: () => { UI.allYears = true; UI.draw(); },
    pick: v => { const r = SY.choose(UI.S, +v); if (r && r.text) UI.res = r; settle(); }, ok: () => { UI.res = null; UI.draw(); },
    home: () => { UI.S = UI.pan = UI.res = null; UI.demo++; UI.draw(); }, giveup: () => { store.del('save'); on.home(); }
  });
  UI.panels.menu = S => UI.sheet(UI.head(L('Trình đơn', 'Menu')) + `<div class="in">${[['lang', '', UI.k ? 'Tiếng Việt' : 'English'], ['theme', '', L('Đổi nền sáng, tối', 'Switch light or dark')], ['open', 'gallery', L('Bộ sưu tập', 'Collection')], ['open', 'method', L('Phương pháp và ước tính', 'Method and estimates')], ['open', 'sources', L('Nguồn số liệu', 'Sources')], ['home', '', L('Về trang bìa (đã tự lưu)', 'Back to the cover (saved)')]].map(x => `<button type="button" class="opt" ${at(x[0], x[1])}>${x[2]}</button>`).join('')}<button type="button" class="opt bad" ${at('open', 'quit')}>${L('Bỏ cuộc đời này', 'Abandon this life')}</button></div>`);
  UI.panels.quit = S => UI.sheet(UI.head(L('Bỏ cuộc đời này?', 'Abandon this life?'), 1) + `<div class="in"><p>${L('Bản lưu của ', 'The save for ')}${esc(S.me.n)}${L(' sẽ bị xóa và không vào bộ sưu tập.', ' will be deleted and will not enter the collection.')}</p></div><div class="foot">${btn('giveup', undefined, L('Xóa và về trang bìa', 'Delete and go to the cover'), 'red w')}${btn('back', undefined, L('Chơi tiếp', 'Keep playing'), 'alt w')}</div>`);
  UI.input = {
    fname: v => { UI.form.name = v; }, fprov: v => { UI.form.prov = +v; UI.form.com = ''; UI.draw(); }, fcom: v => { UI.form.com = v; }, fq: v => { UI.form.q = +v; UI.draw(); }
  };

  /* ---------- boot ---------- */
  UI.boot = async function (saved) {
    const set = store.get('set') || {}; UI.k = set.k ? 1 : 0; UI.th = set.th; if (UI.th) document.documentElement.dataset.theme = UI.th;
    try {
      const ver = document.documentElement.dataset.v;   // scripts/stamp.js puts it there when the game is deployed
      const raw = Object.fromEntries(await Promise.all(SY.FILES.map(async f => { const r = await fetch('data/' + f + '.json' + (ver ? '?v=' + ver : '')); if (!r.ok) throw new Error(f + ' ' + r.status); return [f, await r.json()]; })));
      SY.init(SY.build(raw));
    } catch (e) { app().innerHTML = `<main class="start grid"><div class="cover"><h1>Sơ Yếu Lý Lịch</h1><p>${L('Không tải được dữ liệu. Kiểm tra mạng rồi thử lại.', 'The data did not load. Check your connection and try again.')}</p>${btn('reload', undefined, L('Tải lại', 'Reload'))}</div></main>`; on.reload = () => location.reload(); return; }
    if (saved && saved.k !== undefined) UI.k = saved.k ? 1 : 0;
    if (saved && saved.S && saved.S.v === 1) { UI.S = saved.S; SY.kinFix(UI.S); }
    UI.draw();
  };
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-a]');
    if (b && !b.disabled) { const f = on[b.dataset.a]; if (f) f(b.dataset.v, b); return; }
    if (e.target.classList && e.target.classList.contains('shade') && UI.pan && !UI.res && !(UI.S && UI.S.q.length)) on.close();
  });
  const inp = e => { const i = e.target.dataset && e.target.dataset.i; if (i && UI.input[i]) UI.input[i](e.target.type === 'checkbox' ? e.target.checked : e.target.value, e.target); };
  document.addEventListener('input', e => { if (e.target.tagName === 'INPUT' && e.target.type !== 'checkbox') inp(e); });
  document.addEventListener('change', e => { if (e.target.tagName === 'SELECT' || e.target.type === 'checkbox') inp(e); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && UI.pan && !UI.res && !(UI.S && UI.S.q.length)) on.close();
    if (e.key === 'Tab' && over().firstElementChild) { const f = [...over().querySelectorAll('button:not(:disabled), input, select, a[href]')]; if (!f.length) return; const a = document.activeElement, out = !over().contains(a); if (e.shiftKey && (a === f[0] || out)) { e.preventDefault(); f[f.length - 1].focus({ preventScroll: true }); } else if (!e.shiftKey && (a === f[f.length - 1] || out)) { e.preventDefault(); f[0].focus({ preventScroll: true }); } }
  });
})(globalThis.SY = globalThis.SY || {});
