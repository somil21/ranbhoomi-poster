// Pulls the narration text and sound cues out of an episode file for the Python audio step.
import fs from 'node:fs';
const id = process.argv[2], ep = (await import(`../episodes/${id}.js`)).default;
fs.writeFileSync(`build/${id}/script.json`, JSON.stringify({ title: ep.name, scenes: ep.scenes.map(s => ({ mood: s.mood, hold: s.hold || 0, sfx: s.sfx || [], lines: s.lines.map(([v, c]) => ({ v, c })) })) }, null, 1));
