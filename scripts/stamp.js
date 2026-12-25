/* node scripts/stamp.js <folder>: run on the copy that gets deployed, never on game/ itself.
   Adds a fingerprint of each file to its address in index.html (life.js becomes life.js?v=1a2b3c4d), and one for all of data/.
   Without it a phone can keep an old life.js for a while after an update and run it with new event files. */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const sum = bufs => { const h = crypto.createHash('sha256'); bufs.forEach(b => h.update(b)); return h.digest('hex').slice(0, 10); };
function stamp(dir) {
  const at = path.join(dir, 'index.html'), read = f => fs.readFileSync(path.join(dir, f));
  let n = 0, html = fs.readFileSync(at, 'utf8').replace(/(<script src="|<link rel="stylesheet" href=")(?!https?:)([^"?]+)(?:\?v=\w+)?"/g, (_, a, f) => { n++; return `${a}${f}?v=${sum([read(f)])}"`; });
  const data = fs.readdirSync(path.join(dir, 'data')).sort().map(f => read('data/' + f));
  html = html.replace(/<html lang="vi"(?: data-v="\w+")?>/, () => { n++; return `<html lang="vi" data-v="${sum(data)}">`; });
  fs.writeFileSync(at, html);
  return n;
}
module.exports = stamp;
if (require.main === module) { if (!process.argv[2]) throw new Error('which folder?'); console.log(stamp(process.argv[2]) + ' addresses stamped'); }
