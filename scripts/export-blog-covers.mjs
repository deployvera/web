// Blog covers: one text-free 1200x675 drawing per post, so the same file serves all five languages
// (list page and og:image). Writes public/content/blog/<slug>-cover.webp.
// Run: `node scripts/export-blog-covers.mjs` (CHROME_PATH optional; needs the `cwebp` CLI).
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { chromium } from "@playwright/test";

const C = { brand: "#c6f35c", ink: "#0c1305", paper: "#f2f5f7" };
const rect = (x, y, w, h, { r = 24, fill = "none", stroke = C.ink, sw = 12, dash = "", op = 1 } = {}) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-dasharray="${dash}" opacity="${op}"/>`;
const solid = (x, y, w, h, r = 24, op = 1) => rect(x, y, w, h, { r, fill: C.ink, sw: 0, op });
const line = (d) => `<path d="${d}" fill="none" stroke="${C.ink}" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>`;
const arrow = (x1, x2, y) => line(`M${x1} ${y}H${x2}M${x2 - 36} ${y - 36}L${x2} ${y}L${x2 - 36} ${y + 36}`);

const covers = {
  "react-vite-portfolyo-yayinlama":
    [190, 320, 450].map((y) => solid(130, y, 210, 44, 22) + line(`M340 ${y + 22}C440 ${y + 22} 430 337 500 337`)).join("") + arrow(500, 560, 337) +
    rect(610, 140, 460, 395) + line("M610 222H1070") + [650, 690, 730].map((x) => `<circle cx="${x}" cy="181" r="11" fill="${C.ink}"/>`).join("") +
    solid(660, 272, 250, 40, 20) + solid(660, 350, 360, 24, 12, 0.45) + solid(660, 402, 320, 24, 12, 0.45),
  "docker-projesi-nasil-yayinlanir":
    [405, 315, 225].map((y, i) => solid(160, y, 320, 66, 18, 0.35 + i * 0.32)).join("") + arrow(540, 660, 337) +
    rect(720, 197, 320, 280, { r: 40 }) + `<circle cx="880" cy="337" r="54" fill="${C.ink}"/>`,
  "vercel-alternatifi-serverless-docker":
    line("M130 225H1070M130 450H1070") + [180, 330, 760].map((x) => solid(x, 172, 110, 106, 20)).join("") +
    rect(530, 172, 160, 106, { r: 20, sw: 8, dash: "18 18" }) + solid(180, 397, 840, 106, 20),
  "nodejs-docker-ile-yayinlama":
    arrow(130, 500, 337) + rect(590, 140, 480, 395, { r: 40 }) + solid(555, 287, 90, 100, 20) + solid(720, 240, 250, 40, 20) +
    solid(720, 320, 190, 40, 20, 0.45) + solid(720, 400, 220, 40, 20, 0.45),
  "paas-fiyatlandirmasi-kaynak-planlama":
    [[180, 0.72], [305, 0.4], [430, 0.56]].map(([y, part]) => rect(170, y, 860, 74, { r: 37 }) + solid(188, y + 18, Math.round(824 * part), 38, 19)).join(""),
};

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "blog-covers-"));
const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
const page = await browser.newPage({ viewport: { width: 1200, height: 675 }, deviceScaleFactor: 1 });
for (const [slug, body] of Object.entries(covers)) {
  await page.setContent(`<!doctype html><style>html,body{margin:0}svg{display:block}</style><svg xmlns="http://www.w3.org/2000/svg" width="1200" height="675"><rect width="1200" height="675" fill="${C.brand}"/>${body}</svg>`);
  const png = path.join(tmp, `${slug}.png`);
  await page.screenshot({ path: png });
  const out = `public/content/blog/${slug}-cover.webp`;
  execFileSync("cwebp", ["-q", "82", "-m", "6", "-quiet", png, "-o", out]);
  console.log(out, `${(fs.statSync(out).size / 1024).toFixed(1)} KB`);
}
await browser.close();
fs.rmSync(tmp, { recursive: true, force: true });
