// Renames web chunks whose names contain [ or ] (dynamic routes such as
// lesson/[id]) and rewrites every reference to them. Some static hosts do not
// serve files with brackets in the name and return index.html instead, which
// leaves the lesson screen blank on the web version.
const fs = require('fs');
const path = require('path');

const dist = path.resolve(process.argv[2] || 'dist');
const jsDir = path.join(dist, '_expo', 'static', 'js', 'web');
const safe = (name) => name.replace(/\[/g, '_').replace(/\]/g, '_');

const renames = fs
  .readdirSync(jsDir)
  .filter((f) => /[\[\]]/.test(f))
  .map((f) => [f, safe(f)]);

for (const [from, to] of renames) fs.renameSync(path.join(jsDir, from), path.join(jsDir, to));

const walk = (dir) =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? walk(p) : [p];
  });

let touched = 0;
for (const file of walk(dist).filter((f) => /\.(js|html|json)$/.test(f))) {
  let text = fs.readFileSync(file, 'utf8');
  let changed = false;
  for (const [from, to] of renames) {
    if (text.includes(from)) {
      text = text.split(from).join(to);
      changed = true;
    }
  }
  if (changed) {
    fs.writeFileSync(file, text);
    touched++;
  }
}
console.log(`Renamed ${renames.length} chunks, updated ${touched} files.`);
