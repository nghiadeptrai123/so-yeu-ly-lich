/* Loads the engine and its data in Node, in the same order as index.html. */
const fs = require('fs'), path = require('path');
const G = path.join(__dirname, '..', 'game');
const files = [...fs.readFileSync(path.join(G, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)].map(m => m[1]).filter(f => !f.startsWith('ui'));
for (const f of files) require(path.join(G, f));
const SY = globalThis.SY;
SY.init(SY.build(Object.fromEntries(SY.FILES.map(f => [f, JSON.parse(fs.readFileSync(path.join(G, 'data', f + '.json'), 'utf8'))]))));
module.exports = SY;
