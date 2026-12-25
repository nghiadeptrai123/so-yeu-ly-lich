/* Sơ Yếu Lý Lịch: turns the JSON data files into the D object, and builds the lookup tables. */
(function (SY) {
  'use strict';
  const FILES = ['prov', 'uni', 'occ', 'emp', 'schools', 'misc', 'quiz', 'sources'];
  SY.FILES = FILES;
  /* raw: { prov: [...], uni: [...], ... } as read from data/*.json */
  SY.build = function (raw) {
    return Object.assign({ prov: raw.prov, uni: raw.uni, occ: raw.occ, emp: raw.emp, quiz: raw.quiz, src: raw.sources }, ...raw.schools, ...raw.misc);
  };
  const plain = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
  SY.plain = plain;
  SY.index = function () {
    const D = SY.D;
    D.empBy = {};
    D.emp.forEach((e, i) => e.occ.forEach(o => (D.empBy[o] = D.empBy[o] || []).push(i)));
    if (D.eco) Object.assign(SY.ECO, D.eco);
    D.occIx = {}; D.occ.forEach((o, i) => { D.occIx[o.id] = i; });
    /* one row per major, with accent-free text for searching */
    D.rows = [];
    D.uni.forEach((u, ui) => u.maj.forEach((m, mi) => D.rows.push({ u: ui, m: mi, q: plain([m.vi, m.en, u.vi, u.en, u.sh, u.id, m.c || ''].join(' ')) })));
  };
})(globalThis.SY = globalThis.SY || {});
