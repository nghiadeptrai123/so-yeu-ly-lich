// node --test
const test = require('node:test'), assert = require('node:assert');
require('../game/law.js');
const { law } = globalThis.SY;
const cases = require('../research/law.json').facts.find(f => f.id === 'payslip_test_vectors').value.cases;
// Independent vectors from the research pass: private firm, Region I. They include 0.5% union dues, which the engine leaves out.
// The engine uses the 2027 Region I minimum wage, so the unemployment cap differs only for salaries above 106.2m.
for (const c of cases) test(`gross ${c.gross / 1e6}m, ${c.dependants} dependants`, () => {
  const s = law.payslip({ si: c.gross, zone: 1, deps: c.dependants });
  assert.equal(s.bhxh, c.pension); assert.equal(s.bhyt, c.health);
  if (c.gross <= 106.2e6) {
    assert.equal(s.bhtn, c.unemployment); assert.equal(s.taxable, c.taxable);
    assert.equal(s.tax, c.pit); assert.equal(s.net, c.net + c.union_dues);
  } else assert.equal(s.bhtn, 1140000);
});
test('pension rates', () => {
  assert.equal(law.pensionRate('M', 14), 0); assert.equal(law.pensionRate('M', 15), 0.40);
  assert.equal(law.pensionRate('M', 20), 0.45); assert.equal(law.pensionRate('M', 35), 0.75);
  assert.equal(law.pensionRate('F', 15), 0.45); assert.equal(law.pensionRate('F', 30), 0.75);
});
