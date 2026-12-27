// node verify_ep.mjs ep30 ...  quick text checks: palettes, characters, sounds, moods, lengths
import fs from 'node:fs'; const art = fs.readFileSync('engine/art.js', 'utf8') + fs.readFileSync('engine/era.js', 'utf8'), mix = fs.readFileSync('audio/mix.py', 'utf8');
const PAL = [...art.match(/export const PAL = \{([\s\S]*?)\n\};/)[1].matchAll(/(\w+):/g)].map(m => m[1]), snd = [...mix.matchAll(/name == "(\w+)"/g)].map(m => m[1]), who = [...art.matchAll(/^  (\w+): \{ /gm)].map(m => m[1]);
let bad = 0; const e = (id, m) => { bad++; console.log(id, m); };
for (const id of process.argv.slice(2)) { const src = fs.readFileSync(`episodes/${id}.js`, 'utf8'), ep = (await import(`./episodes/${id}.js`)).default;
  for (const m of src.matchAll(/A\.bg\(g, (.+?), \{|K\.land\(g, (.+?), \d/g)) for (const q of (m[1] || m[2]).matchAll(/'(\w+)'/g)) if (!PAL.includes(q[1])) e(id, 'no palette ' + q[1]);
  for (const m of src.matchAll(/A\.(?:fig|mounted)\(g, '(\w+)'/g)) if (!who.includes(m[1])) e(id, 'no character ' + m[1]);
  for (const s of ep.scenes) { if (!['tense', 'battle', 'calm', 'sad', 'triumph'].includes(s.mood)) e(id, 'mood ' + s.mood); for (const x of s.sfx || []) if (!snd.includes(x[0])) e(id, 'sound ' + x[0]); if (s.lines.length !== 2) e(id, 'lines in ' + s.title); }
  if (ep.scenes.length !== 6 || !ep.name || !ep.next) e(id, 'shape'); }
console.log(bad ? bad + ' problems' : 'all fine'); process.exit(bad ? 1 : 0);
