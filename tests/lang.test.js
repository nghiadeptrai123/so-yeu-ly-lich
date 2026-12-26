/* The language switch: reachable on every sheet, the same place in the text, and no half-translated school names. */
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const SY = require('../scripts/engine.js'), dir = path.join(__dirname, '../game');
/* a page just real enough to draw on */
const el = () => ({ innerHTML: '', inert: false, style: {}, dataset: {}, classList: { add() {} }, querySelector: () => null, querySelectorAll: () => [], firstElementChild: { classList: { add() {} } }, contains: () => false });
const els = { app: el(), over: el(), toast: el() }, mem = {};
Object.assign(globalThis, { document: { documentElement: { dataset: {}, scrollHeight: 0 }, body: el(), activeElement: null, getElementById: k => els[k], addEventListener() {}, querySelector: () => null, querySelectorAll: () => [] }, window: globalThis, scrollTo() {}, scrollY: 0, localStorage: { getItem: k => mem[k] || null, setItem: (k, v) => { mem[k] = v; }, removeItem: k => { delete mem[k]; } } });
for (const m of fs.readFileSync(path.join(dir, 'index.html'), 'utf8').matchAll(/src="(ui[^"]*\.js)"/g)) vm.runInThisContext(fs.readFileSync(path.join(dir, m[1]), 'utf8'), { filename: m[1] });
const UI = SY.ui, n = s => (s.match(/data-a="lang"/g) || []).length, life = (seed, age) => { const S = SY.create({ seed }); S.age = age; S.q = []; S.edu.grade = 0; S.edu.lv = 'done'; S.log = [{ a: age, y: 2026 + age, i: [] }]; return S; };
const show = () => { UI.draw(); return els.over.innerHTML; };

test('the switch is on the cover, in the header, and on every open sheet', () => {
  UI.S = null; UI.pan = null; UI.draw(); assert.equal(n(els.app.innerHTML), 1);
  const S = UI.S = life(1, 30); UI.draw(); assert.equal(n(els.app.innerHTML), 1); assert.equal(els.over.innerHTML, '');
  for (const id of ['work', 'money', 'rel', 'act', 'biz', 'award', 'method', 'sources', 'gallery', 'tree', 'quit']) { UI.pan = { id }; assert.equal(n(show()), 1, id); } UI.pan = { id: 'menu' }; assert.equal(n(show()), 2);
  UI.pan = null; SY.enqueue(S, 'm_ratruong'); assert.equal(n(show()), 1, 'question'); S.q = []; UI.res = { title: ['a', 'b'], text: ['a', 'b'] }; assert.equal(n(show()), 1, 'result'); UI.res = null;
  S.edu.lv = 'high'; S.edu.grade = 12; SY.enqueue(S, 'm_monthi'); assert.equal(n(show()), 1, 'exam subjects'); S.q = []; S.alive = false; S.endAge = 30; UI.draw(); assert.equal(n(els.app.innerHTML), 1, 'the end');
});
test('switching in the middle of a question changes the words, not the question', () => {
  const S = UI.S = life(2, 30); UI.k = 0; SY.enqueue(S, 'm_ratruong'); const vi = show(), q = JSON.stringify(S.q); assert.match(vi, /Ra trường/); UI.on.lang(); assert.match(els.over.innerHTML, /After graduation/); assert.equal(JSON.stringify(S.q), q); assert.equal(JSON.parse(mem['syll.set']).k, 1);
  UI.on.lang(); assert.equal(els.over.innerHTML, vi); UI.S = null;
});
test('public high schools have an English name', () => {
  assert.deepEqual(SY.hsName('Trường THPT Nguyễn Huệ'), ['Trường THPT Nguyễn Huệ', 'Nguyễn Huệ High School']); for (const h of SY.D.high) assert.ok(!/khu vực/.test(h.n), h.n);
});
