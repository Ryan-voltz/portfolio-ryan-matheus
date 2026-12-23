// Records every live project scrolling, so the portfolio shows the real site
// moving with its own animations. Output: public/reels/<slug>.mp4 (960x600,
// silent, about 9s, seamless loop). Needs ffmpeg and Chrome.
//
// Usage: node scripts/record-sites.mjs [slug ...]

import { chromium } from 'playwright-core';
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const src = readFileSync('src/content/projects.ts', 'utf8');
const all = [...src.matchAll(/slug: '([^']+)'[\s\S]*?url: '([^']+)'/g)].map((m) => ({ slug: m[1], url: m[2] }));
const only = process.argv.slice(2);
const queue = all.filter((s) => !only.length || only.includes(s.slug));
const OUT = path.resolve('public/reels');
mkdirSync(path.join(OUT, 'sm'), { recursive: true });

const SECONDS = 9.6;
const HOLD = 1.6;
const FADE = 0.6;

async function record({ slug, url }) {
  const dir = path.join(tmpdir(), `reel-${slug}`);
  mkdirSync(dir, { recursive: true });
  const browser = await chromium.launch({
    executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    args: ['--ignore-gpu-blocklist', '--enable-gpu-rasterization'],
  });
  try {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, locale: 'pt-BR', colorScheme: 'light' });
    const page = await ctx.newPage();
    await page.goto(url, { waitUntil: 'load', timeout: 45_000 });
    // Warm up: load the lazy images on the way down, and let a timed newsletter
    // popup show itself so it can be closed before the take.
    await page.waitForTimeout(2500);
    for (let y = 0; y < 3000; y += 300) { await page.mouse.wheel(0, 300); await page.waitForTimeout(250); }
    await page.waitForTimeout(3500);
    await page.keyboard.press('Escape');
    await page.locator('[role=dialog] button[aria-label*="echar" i]').first().click({ timeout: 800 }).catch(() => {});
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.mouse.move(640, 420);
    await page.waitForTimeout(3000);
    const cdp = await ctx.newCDPSession(page);
    const frames = [];
    cdp.on('Page.screencastFrame', ({ data, metadata, sessionId }) => {
      frames.push([metadata.timestamp, data]);
      cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {});
    });
    await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, everyNthFrame: 1 });
    const t0 = Date.now();
    const at = () => (Date.now() - t0) / 1000;
    while (at() < HOLD) await page.waitForTimeout(16);
    // Driven from inside the page, so a heavy site cannot stall the script.
    await page.evaluate(() => {
      const t0 = performance.now();
      let done = 0;
      const step = () => {
        const t = (performance.now() - t0) / 1000;
        const target = 330 * (t < 1 ? (t * t) / 2 : t - 0.5);
        window.scrollBy({ top: target - done, behavior: 'instant' });
        done = target;
        if (t < 9) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
    while (at() < SECONDS) await page.waitForTimeout(50);
    await cdp.send('Page.stopScreencast');
    let list = '';
    frames.forEach(([ts, data], i) => {
      const file = `${String(i).padStart(4, '0')}.jpg`;
      writeFileSync(path.join(dir, file), Buffer.from(data, 'base64'));
      const next = frames[i + 1]?.[0] ?? ts + 0.04;
      list += `file '${file}'\nduration ${(next - ts).toFixed(4)}\n`;
    });
    writeFileSync(path.join(dir, 'list.txt'), list);
    const out = path.join(OUT, `${slug}.mp4`);
    const len = SECONDS - 0.3;
    // The tail crossfades into the head, so the loop has no jump.
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', 'list.txt', '-an', '-filter_complex',
      `[0:v]fps=30,scale=960:600:flags=lanczos,format=yuv420p,split[a][b];` +
      `[a]trim=${FADE}:${len},setpts=PTS-STARTPTS[body];[b]trim=0:${FADE},setpts=PTS-STARTPTS[head];` +
      `[body][head]xfade=transition=fade:duration=${FADE - 0.05}:offset=${(len - 2 * FADE).toFixed(2)}[v]`,
      '-map', '[v]', '-c:v', 'libx264', '-preset', 'slow', '-crf', '29', '-maxrate', '900k', '-bufsize', '1800k', '-movflags', '+faststart', out], { cwd: dir });
    // Phones get a smaller film: less to download and less to decode.
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', out, '-vf', 'scale=640:400:flags=lanczos,fps=24', '-an', '-c:v', 'libx264', '-preset', 'slow',
      '-crf', '30', '-maxrate', '420k', '-bufsize', '840k', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', path.join(OUT, 'sm', `${slug}.mp4`)]);
    console.log(`OK   ${slug.padEnd(20)} ${(statSync(out).size / 1024).toFixed(0)}kB ${frames.length} frames`);
  } catch (e) {
    console.log(`FAIL ${slug} ${String(e).slice(0, 200)}`);
  } finally {
    await browser.close();
    rmSync(dir, { recursive: true, force: true });
  }
}

// One at a time: sharing the CPU drops frames in the recordings.
for (const site of queue) await record(site);
