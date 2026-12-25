// 250 whole lives in 'owner' mode: no crash, NaN, unreplaced {placeholder} or missing language. For 5,000: node scripts/sim.js 5000 owner
const test = require('node:test'), assert = require('node:assert');
const { record } = require('../scripts/sim.js');
test('250 business owners run from birth to death', () => {
  const bad = []; for (let i = 95001; i <= 95250; i++) { const r = record(i, 'owner'); if (r.err) bad.push(i + ': ' + r.err); }
  assert.deepEqual(bad, []);
});
