/* Sơ Yếu Lý Lịch: a small vocabulary for writing events. */
(function (SY) {
  'use strict';
  const fill = (x, S, g, p) => { const v = typeof x === 'function' ? x(S, g, p) : x; return v ? SY.X(v[0], v[1], p) : null; };
  /* fx: hp joy iq rep cash | pay (loans if short) | bp cost of the business (company fund first, then the owner) | perf raise | bond {role: n} | fl {flag: value} | ach id
     it: closeness with the person the event is about (p.id), harder to gain the closer you already are | bz: health of the inherited business | go: [years or [from, to], event id, extra p], the same story comes back later */
  function apply(S, g, x, p) {
    if (!x) return; if (x.it) { const r = S.rel.find(r => r.id === p.id && r.alive); if (r) g.bond(r, x.it > 0 ? x.it * Math.min(1, Math.max(0.1, (105 - r.c) / 45)) : x.it); } if (x.bz) { const b = SY.heirBiz(S); if (b) b.q = SY.clamp(b.q + x.bz); }
    if (x.go) { const n = x.go[0]; g.later(Array.isArray(n) ? g.ri(n[0], n[1]) : n, x.go[1], Object.assign({}, p, x.go[2])); }
    const o = {}; for (const k of ['hp', 'joy', 'iq', 'rep', 'cash']) if (x[k]) o[k] = x[k]; if (o.cash < 0) { g.pay(-o.cash); delete o.cash; } g.fx(o);
    if (x.pay) g.pay(x.pay); if (x.bp) SY.firmPay(S, S.biz, x.bp, g); if (x.perf) g.perf(x.perf); if (x.raise) g.raise(x.raise); if (x.ach) g.ach(x.ach);
    for (const r in x.bond || {}) { if (r === 'parents') { g.bond('mother', x.bond[r]); g.bond('father', x.bond[r]); } else if (r === 'kids') g.kids.forEach(c => g.bond(c, x.bond[r])); else if (r === 'partner') { if (g.partner) g.bond(g.partner, x.bond[r]); } else g.bond(r, x.bond[r]); }
    Object.assign(S.fl, x.fl || {});
  }
  /* o.x marks a choice that is illegal or plainly unwise: the average player in the simulator mostly avoids these */
  const ch = (l, o) => ({ l, x: o.x, s: o.s ? (S, g, p) => fill(o.s, S, g, p) : null, if: o.if, off: o.off || (o.need ? S => S.age >= 18 && S.cash + S.inv.dep < o.need : undefined) });
  SY.kit = {
    /* E(id, cat, [from, to], title, text, choices, options) */
    E: (id, cat, a, t, d, c, o) => { SY.EV[id] = Object.assign({ id, cat, a, w: 1, t: (S, g, p) => fill(t, S, g, p), d: (S, g, p) => fill(d, S, g, p), c }, o); },
    /* passive event: one log line */
    Q: (id, cat, a, line, fx, o) => { SY.EV[id] = Object.assign({ id, cat, a, w: 1, f: (S, g, p) => { S.d = {}; apply(S, g, fx, p); S.d = null; return fill(line, S, g, p); } }, o); },
    /* plain choice; o.f may return a text pair that replaces r */
    c: (l, fx, r, o) => { o = o || {}; return Object.assign(ch(l, o), { f: (S, g, p) => { apply(S, g, fx, p); const x = o.f ? o.f(S, g, p) : undefined; return x === undefined ? fill(r, S, g, p) : x; } }); },
    /* gamble: prob number or function; win and lose are [fx, text] */
    bet: (l, prob, win, lose, o) => { o = o || {}; return Object.assign(ch(l, o), { f: (S, g, p) => { const ok = g.chance(typeof prob === 'function' ? prob(S, g, p) : prob), z = ok ? win : lose; apply(S, g, z[0], p); const x = z[2] ? z[2](S, g, p) : undefined; return x === undefined ? fill(z[1], S, g, p) : x; } }); },
    /* who */
    pupil: S => S.edu.grade > 0, uni: S => !!S.edu.uni, corp: S => !!S.job && ['private', 'fdi', 'soe'].includes(S.job.k), civ: S => !!S.job && S.job.k === 'civil', unit: S => !!S.job && S.job.k === 'unit' && S.job.u !== 'gvtu',
    teach: S => !!S.job && S.job.k === 'unit' && /^gv/.test(S.job.u), med: S => !!S.job && S.job.k === 'unit' && ['bs', 'dd', 'ds'].includes(S.job.u), free: S => !S.mil && !S.abroad && !S.jail
  };
})(globalThis.SY = globalThis.SY || {});
