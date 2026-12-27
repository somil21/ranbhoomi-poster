// node engine/render.mjs <epId> video|sheet|still [t]   — draws frames in headless Chrome and pipes them to ffmpeg.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { spawn, execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), [id, mode = 'video', arg = ''] = process.argv.slice(2);
const FF = process.env.FFMPEG, CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const B = path.join(ROOT, 'build', id), types = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json' };
let ff, n = 0, chrome, t0 = Date.now(); const prof = path.join(B, 'chrome-' + process.pid);
if (mode === 'video') { ff = spawn(FF, ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', '30', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '19', '-pix_fmt', 'yuv420p', '-g', '60', path.join(B, 'video.mp4')], { stdio: ['pipe', 'inherit', 'inherit'] }); }
const body = r => new Promise(ok => { const c = []; r.on('data', d => c.push(d)); r.on('end', () => ok(Buffer.concat(c))); });
function finish(code) { srv.close(); const end = () => { try { execFileSync('taskkill', ['/PID', String(chrome.pid), '/T', '/F'], { stdio: 'ignore' }); } catch {} setTimeout(() => { try { fs.rmSync(prof, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }); } catch {} process.exit(code); }, 600); }; if (ff) { ff.on('close', end); ff.stdin.end(); } else end(); }
const srv = http.createServer(async (q, s) => {
  if (q.method === 'POST') { const b = await body(q);
    if (q.url === '/frame') { n++; if (!ff.stdin.write(b)) await new Promise(r => ff.stdin.once('drain', r)); }
    if (q.url === '/sheet') fs.writeFileSync(path.join(B, mode + (arg && mode === 'still' ? '-' + arg : '') + '.jpg'), b);
    s.end('ok'); if (q.url === '/error') { console.error('PAGE ERROR', b.toString()); finish(1); } if (q.url === '/done') { console.log(`${id} ${mode} ok${n ? ` ${n} frames` : ''} in ${((Date.now() - t0) / 1000).toFixed(0)}s`); finish(0); } return; }
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { s.writeHead(404).end(); return; }
  s.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' }); fs.createReadStream(f).pipe(s);
});
srv.listen(0, '127.0.0.1', () => { const u = `http://127.0.0.1:${srv.address().port}/engine/render.html?ep=${id}&mode=${mode}&${mode === 'still' ? 't=' + arg : arg}`;
  chrome = spawn(CHROME, ['--headless=new', '--user-data-dir=' + prof, '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--disable-background-timer-throttling', '--mute-audio', '--window-size=1080,1920', u], { stdio: 'ignore' }); });
setTimeout(() => { console.error('TIMEOUT'); finish(1); }, 15 * 60e3).unref();
