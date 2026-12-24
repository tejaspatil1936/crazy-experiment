// Draws the words as transparent frames. node render.js            -> four .mov parts
//                                       node render.js 3 12.5 ...  -> single test frames
const {chromium} = require('playwright'), {spawn} = require('child_process'), path = require('path');
const B = path.join(__dirname, 'build'), FPS = 30, N = 4;
(async () => {
  const br = await chromium.launch();
  const open = async () => { const p = await br.newPage({viewport: {width: 1080, height: 1350}}); await p.goto('file://' + B + '/overlay.html'); await p.evaluate(() => document.fonts.ready); return p; };
  const shot = (p, t, f) => p.evaluate(t => window.seek(t), t).then(() => p.screenshot({omitBackground: true, ...(f && {path: f})}));
  const test = process.argv.slice(2);
  if (test.length) { const p = await open(); for (const t of test) await shot(p, +t, `${B}/test_${t}.png`); return br.close(); }
  const total = Math.round(await (await open()).evaluate(() => window.TOTAL) * FPS);
  await Promise.all([...Array(N).keys()].map(async k => {
    const p = await open(), a = Math.floor(total * k / N), b = Math.floor(total * (k + 1) / N);
    const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', FPS, '-c:v', 'png', '-i', '-', '-c:v', 'qtrle', `${B}/o${k}.mov`], {stdio: ['pipe', 'inherit', 'inherit']});
    let last = '', buf;
    for (let i = a; i < b; i++) {
      const key = await p.evaluate(t => { window.seek(t); return [...document.querySelectorAll('.c,.cap,[data-t]')].map(e => e.style.cssText).join() }, i / FPS);
      if (key !== last) { buf = await p.screenshot({omitBackground: true}); last = key; }
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    }
    ff.stdin.end(); await new Promise(r => ff.on('close', r));
  }));
  await br.close();
})();
