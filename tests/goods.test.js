/* Vehicles and property by segment, and the areas of each province. */
const test = require('node:test'), assert = require('node:assert'), eq = assert.strictEqual, SY = require('../scripts/engine.js');
const prov = n => SY.D.prov.findIndex(p => p.vi === n), life = (age, at) => { const S = SY.create({ seed: 8, prov: prov(at || 'Nghệ An') }); S.age = age; S.year += age; S.q = []; S.edu.lv = 'done'; S.edu.grade = 0; S.cash = 1e12; S.fl.moved = 1; S.fl.licA = S.fl.licB = S.fl.licM = 20; S.log = [{ a: age, y: S.year, i: [] }]; return S; };
test('ids are unique and every segment has cars, motorbikes, flats, houses', () => {
  const ids = SY.GOODS.concat(SY.PROPS).map(x => x.id); eq(new Set(ids).size, ids.length);
  for (let g = 1; g <= 4; g++) { for (const k of ['moto', 'car']) assert.ok(SY.GOODS.filter(x => x.k === k && x.g === g).length >= 2, k + g); for (const w of [1, 2]) assert.ok(SY.PROPS.some(x => x.k === 'home' && x.w === w && x.g === g)); }
  for (const k of ['moto', 'car']) for (let g = 1; g < 4; g++) { const v = n => SY.GOODS.filter(x => x.k === k && x.g === n).map(x => x.v); assert.ok(Math.min(...v(g)) < Math.min(...v(g + 1))); }
});
test('every province keeps its first areas and has countryside; old area numbers still mean the same place', () => {
  for (const p of SY.D.prov) { eq(p.z[0][7], 'c'); eq(p.z[p.big ? 3 : 1][7], 'o'); eq(p.z[p.z.length - 1][7], 'r'); for (const z of p.z) { eq(z.length, 8); assert.ok(z[4] > 0); } }
  assert.ok(SY.D.prov[prov('Khánh Hòa')].z.some(z => z[7] === 'b')); assert.ok(!SY.D.prov[prov('Sơn La')].z.some(z => z[7] === 'b'));
});
test('each area sells what fits it', () => {
  const S = life(40), at = (n, k) => { const i = prov(n), z = SY.D.prov[i].z.findIndex(a => a[7] === k); return SY.shop(S, i).filter(x => x.z === z).map(x => x.id.split('@')[0]); };
  assert.ok(at('Khánh Hòa', 'b').includes('datbien') && at('Khánh Hòa', 'b').includes('bien')); assert.ok(at('Hà Nội', 'c').includes('ss180') && !at('Nghệ An', 'c').includes('ss180'));
  const r = at('Nghệ An', 'r'); assert.ok(r.includes('rung') && r.includes('que')); assert.ok(!r.some(id => SY.PROPS.find(x => x.id === id).w === 1), 'no flats in the countryside');
  for (let i = 0; i < SY.D.prov.length; i++) for (const x of SY.shop(S, i)) assert.ok(x.v > 0 && x.reg >= 0 && x.g >= 1 && x.g <= 4 && x.t[1], x.id);
});
test('over 125cc needs class A, which also covers small motorbikes', () => {
  const S = life(30); delete S.fl.licM; const by = id => SY.shop(S).find(x => x.id === id); assert.ok(by('pkl').why.length); assert.ok(!by('vision').why.length); delete S.fl.licA; assert.ok(by('vision').why.length); S.fl.licM = 30; assert.ok(!by('vision').why.length && !by('pkl').why.length);
});
test('a pickup pays 60% of the car registration rate', () => { const S = life(30, 'Hà Nội'), by = id => SY.shop(S).find(x => x.id === id); eq(by('bantai').reg, Math.round(780e6 * 0.12 * 0.6)); eq(by('suvc').reg, Math.round(790e6 * 0.12)); });
test('dearer cars cost more to keep; the car everybody had before costs what it did', () => {
  eq(SY.upkeep({ k: 'car', id: 'sedan', c: 520e6 }), 30e6); eq(SY.upkeep({ k: 'moto', n: ['x', 'x'], v: 120e6 }), 7e6); assert.ok(SY.upkeep({ k: 'car', id: 'sieuxe', c: 26.7e9 }) > 9e8); assert.ok(SY.upkeep({ k: 'car', id: 'otodien', c: 300e6 }) < 30e6); const S = life(30); SY.buy(S, 'suvsang', 'cash'); eq(SY.costs(S).veh, 130e6);
});
test('showing off works once per step up, so buying and selling cannot farm reputation', () => {
  const S = life(30); S.st.rep = 40; SY.buy(S, 'sieuxe', 'cash'); const r = S.st.rep; assert.ok(r > 43); SY.sell(S, 0); SY.buy(S, 'sieuxe', 'cash'); assert.ok(S.st.rep - r <= 1);
});
test('rent depends on the area', () => {
  const i = prov('Đồng Nai'), z = k => SY.D.prov[i].z.findIndex(a => a[7] === k), y = k => SY.rentYield({ k: 'home', id: 'tro@' + z(k), p: i, z: z(k) }); assert.ok(y('i') > y('o')); const S = life(40), x = SY.shop(S, i).find(a => a.id === 'tro@' + z('i')); eq(x.y, y('i')); SY.buy(S, x.id, 'cash', i); eq(SY.rentYield(S.assets[0]), x.y);
});
test('a big plot can take a villa, a small one cannot', () => {
  const S = life(40); SY.buy(S, 'dat@1', 'cash'); SY.buy(S, 'dat200@1', 'cash'); assert.ok(!SY.buildList(S, 0).some(b => b.id === 'bietthu')); assert.ok(SY.buildList(S, 1).some(b => b.id === 'bietthu')); assert.ok(SY.buildHouse(S, 1, 'bietthu')); eq(S.assets[1].k, 'home');
});
test('car and land events run every choice in both languages', () => {
  for (const id of ['v_muonxe', 'v_ngap', 'v_xuoc', 'z_duong', 'z_treo', 'z_khach']) for (let k = 0; k < 3; k++) for (let s = 0; s < 6; s++) {
    const S = life(40, 'Khánh Hòa'); S.r = s * 7919 + 11; const b = SY.D.prov[S.me.p].z.findIndex(z => z[7] === 'b'); SY.buy(S, 'suvsang', 'cash'); SY.buy(S, 'bien@' + b, 'cash'); SY.buy(S, 'datbien@' + b, 'cash'); assert.ok(SY.EV[id].when(S), id); SY.enqueue(S, id, SY.EV[id].p(S, SY.G(S)));
    const v = SY.view(S); for (const t of [v.t || v.title, v.d || v.text]) if (t) assert.ok(!/[{}]/.test(t[0] + t[1])); if (k >= v.choices.length) continue; const r = SY.choose(S, k); assert.ok(r, id + k); for (const a of S.assets) assert.ok(Number.isFinite(a.v) && a.v > 0); assert.ok(!/\{[a-z]|undefined|NaN/.test(JSON.stringify(S.log).replace(/\{"/g, '')), id);
  }
});
