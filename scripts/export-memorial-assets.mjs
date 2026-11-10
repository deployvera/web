// 10 Kasım anma görselleri: profil resmi, Instagram gönderileri ve hikâye.
// Çalıştır: node scripts/export-memorial-assets.mjs  → public/brand/memorial-10-kasim/
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "@playwright/test";

const out = "public/brand/memorial-10-kasim";
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(`${out}/tr`, { recursive: true });
fs.mkdirSync(`${out}/en`, { recursive: true });
const MARK = "M19 52C19 30 38 13 61 17C75 19 84 29 85 44C72 34 58 34 45 43C35 50 29 59 30 75C22 69 19 62 19 52ZM81 48C81 70 62 87 39 83C25 81 16 71 15 56C28 66 42 66 55 57C65 50 71 41 70 25C78 31 81 38 81 48Z";
const SANS = "Inter,Arial,sans-serif";
const SERIF = "'Playfair Display',Georgia,serif";

/** Ay-yıldız, (cx,cy) merkezli, r yarıçaplı; maske yerine yol ile çizilir. */
function crescent(cx, cy, r, id) {
  const star = Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = (i % 2 === 0 ? 0.38 : 0.152) * r;
    return `${(cx + 0.69 * r + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`;
  }).join(" ");
  return `<mask id="${id}" maskUnits="userSpaceOnUse" x="${cx - r * 2}" y="${cy - r * 2}" width="${r * 4}" height="${r * 4}"><rect x="${cx - r * 2}" y="${cy - r * 2}" width="${r * 4}" height="${r * 4}" fill="#fff"/><circle cx="${cx + 0.38 * r}" cy="${cy}" r="${0.793 * r}" fill="#000"/></mask>
  <circle cx="${cx}" cy="${cy}" r="${r}" fill="#fff" mask="url(#${id})"/><polygon points="${star}" fill="#fff"/>`;
}
const mark = (x, y, s, fill = "#fff") => `<g transform="translate(${x} ${y}) scale(${s / 100})"><path d="${MARK}" fill="${fill}"/></g>`;
const wrap = (w, h, title, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${title}"><title>${title}</title><rect width="${w}" height="${h}" fill="#000"/>${body}</svg>`;
const text = (x, y, s, content, o = {}) => `<text x="${x}" y="${y}" font-family="${o.serif ? SERIF : SANS}" font-size="${s}" font-weight="${o.w ?? 500}" ${o.italic ? 'font-style="italic"' : ""} fill="#fff" fill-opacity="${o.a ?? 1}" text-anchor="${o.anchor ?? "middle"}" letter-spacing="${o.ls ?? 0}">${content}</text>`;
const brand = (w, y) => `${mark(w / 2 - 92, y - 22, 32)}${text(w / 2 - 48, y + 4, 26, "DeployVera", { w: 600, anchor: "start", ls: -1 })}`;
const hair = (w, y) => `<rect x="${w / 2 - 28}" y="${y}" width="56" height="2" fill="#fff" fill-opacity=".55"/>`;

const L = {
  tr: {
    kicker: "10 KASIM 1938 · 09.05", t1: ["Saygı, minnet", "ve özlemle."], sub: "Gazi Mustafa Kemal Atatürk’ü saygıyla anıyoruz.",
    q2: ["Yurtta sulh,", "cihanda sulh."], q3: ["Hayatta en hakiki", "mürşit ilimdir."], name: "MUSTAFA KEMAL ATATÜRK",
    note: ["Bugün sessiz bir gün. Sistemlerimiz", "her zamanki gibi çalışmaya devam ediyor."],
    names: ["01-saygi", "02-yurtta-sulh", "03-ilim", "hikaye", "x-kart"],
  },
  en: {
    kicker: "10 NOVEMBER 1938 · 09:05", t1: ["With respect,", "gratitude, remembrance."], sub: "Remembering Mustafa Kemal Atatürk, founder of the Republic of Türkiye.",
    q2: ["Peace at home,", "peace in the world."], q3: ["Science is the truest", "guide in life."], name: "MUSTAFA KEMAL ATATÜRK",
    note: ["A quiet day. Our systems keep", "running as usual."],
    names: ["01-respect", "02-peace", "03-science", "story", "x-card"],
  },
};
const assets = {};
// Profil: Instagram dairesel kırpar → içerik merkezde kalır. Dilden bağımsız.
assets["profil"] = wrap(1080, 1080, "DeployVera 10 Kasım / 10 November profile picture",
  `${mark(290, 250, 500)}${crescent(540, 905, 46, "pc")}`);
for (const [lang, c] of Object.entries(L)) {
  const [n1, n2, n3, ns, nx] = c.names;
  const k = (id) => `${lang}${id}`;
  assets[`${lang}/${n1}`] = wrap(1080, 1080, c.t1.join(" "),
    `${crescent(540, 250, 78, k("c1"))}
  ${text(540, 430, 22, c.kicker, { ls: 7, a: .7, w: 600 })}
  ${text(540, 560, lang === "tr" ? 82 : 70, c.t1[0], { w: 600, ls: -3 })}
  ${text(540, lang === "tr" ? 655 : 640, lang === "tr" ? 82 : 70, c.t1[1], { w: 600, ls: -3 })}
  ${hair(1080, 730)}
  ${text(540, 800, lang === "tr" ? 28 : 25, c.sub, { a: .8 })}
  ${brand(1080, 960)}`);
  // Ortadaki gönderi: tek, dengeli blok — tırnak ile söz birbirine yakın, ay-yıldız alt eksende.
  assets[`${lang}/${n2}`] = wrap(1080, 1080, c.q2.join(" "),
    `${text(540, 430, 180, "“", { serif: true, a: .35 })}
  ${text(540, 470, 76, c.q2[0], { serif: true, italic: true })}
  ${text(540, 565, 76, c.q2[1], { serif: true, italic: true })}
  ${hair(1080, 650)}
  ${text(540, 720, 22, c.name, { ls: 7, a: .75, w: 600 })}
  ${text(540, 830, 26, c.kicker.replace(" · ", "  ·  "), { ls: 4, a: .45, w: 500 })}
  ${brand(1080, 990)}`);
  assets[`${lang}/${n3}`] = wrap(1080, 1080, c.q3.join(" "),
    `${text(540, 410, 180, "“", { serif: true, a: .35 })}
  ${text(540, 470, 64, c.q3[0], { serif: true, italic: true })}
  ${text(540, 555, 64, c.q3[1], { serif: true, italic: true })}
  ${hair(1080, 640)}
  ${text(540, 710, 22, c.name, { ls: 7, a: .75, w: 600 })}
  ${text(540, 830, 26, c.note[0], { a: .7 })}
  ${text(540, 870, 26, c.note[1], { a: .7 })}
  ${brand(1080, 990)}`);
  assets[`${lang}/${ns}`] = wrap(1080, 1920, c.t1.join(" ") + " story",
    `${crescent(540, 620, 110, k("c4"))}
  ${text(540, 880, 26, c.kicker, { ls: 8, a: .7, w: 600 })}
  ${text(540, 1020, lang === "tr" ? 92 : 76, c.t1[0], { w: 600, ls: -3 })}
  ${text(540, 1115, lang === "tr" ? 92 : 76, c.t1[1], { w: 600, ls: -3 })}
  ${hair(1080, 1210)}
  ${text(540, 1290, 30, lang === "tr" ? "Atatürk’ü saygıyla anıyoruz." : "We remember Atatürk with respect.", { a: .8 })}
  ${brand(1080, 1700)}`);
  // X / Twitter kartı 16:9
  assets[`${lang}/${nx}`] = wrap(1600, 900, c.t1.join(" ") + " card",
    `${crescent(800, 200, 70, k("c5"))}
  ${text(800, 360, 22, c.kicker, { ls: 7, a: .7, w: 600 })}
  ${text(800, 470, lang === "tr" ? 84 : 72, c.t1[0], { w: 600, ls: -3 })}
  ${text(800, 565, lang === "tr" ? 84 : 72, c.t1[1], { w: 600, ls: -3 })}
  ${hair(1600, 640)}
  ${text(800, 705, 26, c.sub, { a: .8 })}
  ${brand(1600, 820)}`);
}

const fontFace = ["inter-latin", "playfair-italic-latin", "playfair-italic-latin-ext", "inter-latin-ext"].map(n => {
  const italic = n.includes("playfair");
  return `@font-face{font-family:'${italic ? "Playfair Display" : "Inter"}';${italic ? "font-style:italic;" : ""}font-weight:300 800;src:url(${pathToFileURL(path.resolve(`app/assets/fonts/${n}.woff2`))}) format('woff2')}`;
}).join("");

const browser = await chromium.launch();
const scratch = process.env.MEMORIAL_SCRATCH ?? "/tmp";
for (const [name, svg] of Object.entries(assets)) {
  fs.writeFileSync(`${out}/${name}.svg`, svg);
  const [, w, h] = svg.match(/<svg[^>]* width="(\d+)" height="(\d+)"/);
  const page = await browser.newPage({ viewport: { width: +w, height: +h } });
  const file = path.join(scratch, `memorial-${name.replace("/", "-")}.html`);
  fs.writeFileSync(file, `<!doctype html><meta charset=utf-8><style>${fontFace}html,body{margin:0;background:#000}svg{display:block}</style>${svg}`);
  await page.goto(pathToFileURL(file).href);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `${out}/${name}.png`, clip: { x: 0, y: 0, width: +w, height: +h } });
  await page.close();
}
await browser.close();
console.log(Object.keys(assets).join(", "));
