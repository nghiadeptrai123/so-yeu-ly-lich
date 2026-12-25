// 250 whole lives in 'random' mode: no crash, NaN, unreplaced {placeholder} or missing language. For 5,000: node scripts/sim.js 5000 random
const test = require('node:test'), assert = require('node:assert');
const { record } = require('../scripts/sim.js');
test('250 random lives run from birth to death', () => {
  const bad = []; for (let i = 90001; i <= 90250; i++) { const r = record(i, 'random'); if (r.err) bad.push(i + ': ' + r.err); }
  assert.deepEqual(bad, []);
});
