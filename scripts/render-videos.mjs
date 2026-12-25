// Renders each subject's video summary to videos/<id>.mp4 (+ videos/<id>.jpg poster).
// Needs Playwright, ffmpeg and pico2wave (apt: libttspico-utils). Usage: node scripts/render-videos.mjs [ids…]
// Set MERMAID_JS=/path/to/mermaid.min.js to serve Mermaid locally when the CDN is unreachable.
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync, existsSync } from "node:fs";
import path from "node:path";
import os from "node:os";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const OUT = path.join(ROOT, "videos");
const W = 1280, H = 720, SCALE = 1.5, PAD = 0.9;
mkdirSync(OUT, { recursive: true });

// Words a speech engine reads badly.
function speakable(t, fr) {
  const r = fr
    ? [[/→|⇒/g, " vers "], [/×/g, " fois "], [/≥/g, " supérieur ou égal à "], [/≤/g, " inférieur ou égal à "], [/≈/g, " environ "], [/√/g, " racine de "], [/−/g, " moins "], [/%/g, " pour cent"], [/·/g, " "], [/\bvs\b/g, " contre "]]
    : [[/→|⇒/g, " to "], [/×/g, " times "], [/≥/g, " at least "], [/≤/g, " at most "], [/≈/g, " about "], [/√/g, " square root of "], [/−/g, " minus "], [/%/g, " percent"], [/·/g, " "], [/\bvs\b/g, " versus "]];
  let s = t;
  for (const [a, b] of r) s = s.replace(a, b);
  return s.replace(/[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, "").replace(/[«»"“”]/g, "").replace(/\s+/g, " ").trim();
}
const dur = (f) => parseFloat(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).toString());

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: SCALE });
if (process.env.MERMAID_JS) await page.route("**/mermaid.min.js", (r) => r.fulfill({ path: process.env.MERMAID_JS, contentType: "application/javascript" }));
await page.goto("file://" + path.join(ROOT, "index.html"));
await page.waitForTimeout(800);
let ids = process.argv.slice(2);
if (!ids.length) ids = await page.evaluate(() => StudyHub.subjects.map((s) => s.id));

for (const id of ids) {
  const tmp = path.join(os.tmpdir(), "vid-" + id);
  rmSync(tmp, { recursive: true, force: true }); mkdirSync(tmp, { recursive: true });
  await page.goto("file://" + path.join(ROOT, "index.html"));
  await page.waitForTimeout(500);
  const { lang, texts } = await page.evaluate((id) => ({ lang: StudyHub.subjects.find((s) => s.id === id).lang, texts: StudyHub.videoScript(id) }), id);
  const fr = lang === "fr";
  await page.evaluate((id) => StudyHub.openVideoSlides(id), id);
  const segs = [];
  for (let i = 0; i < texts.length; i++) {
    await page.click(`.vid-seg:nth-child(${i + 1})`);
    await page.waitForFunction(() => { const d = document.querySelector(".vid-diagram .diagram"); return !d || d.querySelector("svg"); }, null, { timeout: 15000 }).catch(() => {});
    // A wide diagram goes under the text, at full width, so nothing is cut off.
    await page.evaluate(() => {
      const svg = document.querySelector(".vid-diagram svg"), vb = svg && svg.viewBox && svg.viewBox.baseVal;
      if (vb && vb.width / vb.height > 1.9) document.querySelector(".vid-slide").classList.add("wide");
    });
    await page.waitForTimeout(2200);
    const img = path.join(tmp, `s${i}.png`), wav = path.join(tmp, `s${i}.wav`), seg = path.join(tmp, `s${i}.mp4`);
    await page.screenshot({ path: img });
    execFileSync("pico2wave", ["-l", fr ? "fr-FR" : "en-US", "-w", wav, speakable(texts[i], fr)]);
    const d = (dur(wav) + PAD).toFixed(2);
    segs.push({ img, wav, seg, d });
  }
  // Encode the scenes four at a time, then join them.
  const enc = (x) => ["-y", "-loglevel", "error", "-loop", "1", "-framerate", "25", "-i", x.img, "-i", x.wav, "-t", x.d,
    "-vf", `scale=1920:1080,format=yuv420p,fade=in:st=0:d=0.35,fade=out:st=${(x.d - 0.35).toFixed(2)}:d=0.35`,
    "-af", "apad,afade=in:st=0:d=0.05", "-c:v", "libx264", "-tune", "stillimage", "-crf", "28", "-preset", "medium", "-r", "25",
    "-c:a", "aac", "-b:a", "64k", "-ac", "1", "-ar", "22050", x.seg];
  const { spawn } = await import("node:child_process");
  const run = (args) => new Promise((ok, ko) => spawn("ffmpeg", args, { stdio: "inherit" }).on("exit", (c) => (c ? ko(new Error("ffmpeg " + c)) : ok())));
  for (let i = 0; i < segs.length; i += 4) await Promise.all(segs.slice(i, i + 4).map((x) => run(enc(x))));
  const list = path.join(tmp, "list.txt");
  writeFileSync(list, segs.map((x) => `file '${x.seg}'`).join("\n"));
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", list, "-c", "copy", "-movflags", "+faststart", path.join(OUT, id + ".mp4")]);
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", segs[0].img, "-vf", "scale=1280:-1", "-q:v", "4", path.join(OUT, id + ".jpg")]);
  const total = segs.reduce((n, x) => n + +x.d, 0);
  console.log(`${id}: ${segs.length} scenes, ${Math.round(total)} s`);
  rmSync(tmp, { recursive: true, force: true });
}
await browser.close();
