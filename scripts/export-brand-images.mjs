// Nova share images: writes the SVG sources and 1x PNG exports under public/brand/{og,social,stories,misc}.
// Run: CHROME_PATH=/path/to/chromium npm run brand:images  (CHROME_PATH is optional when Playwright's browser is installed.)
// Text content, language, filenames and dimensions are the contract; only the look is generated here.
import fs from "node:fs";
import { chromium } from "@playwright/test";

const GLYPH = "M19 52C19 30 38 13 61 17C75 19 84 29 85 44C72 34 58 34 45 43C35 50 29 59 30 75C22 69 19 62 19 52ZM81 48C81 70 62 87 39 83C25 81 16 71 15 56C28 66 42 66 55 57C65 50 71 41 70 25C78 31 81 38 81 48Z";
const C = { bg: "#06080b", surface: "#0e1217", line: "#1b2028", fg: "#f2f5f7", muted: "#8d98a5", lime: "#c6f35c", ink: "#0c1305", blue: "#4d9bff" };
const SANS = "Inter,Arial,sans-serif";
const MONO = "ui-monospace,'SF Mono',Menlo,Consolas,monospace";
const B = "public/brand/";
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const up = (s, lang) => s.toLocaleUpperCase(lang === "tr" ? "tr-TR" : "en-US");

const tile = (x, y, s) => {
  const k = s / 256;
  return `<g transform="translate(${x} ${y})"><rect width="${s}" height="${s}" rx="${+(s * 60 / 256).toFixed(2)}" fill="${C.lime}"/><path d="${GLYPH}" transform="translate(${+(8 * k).toFixed(2)} ${+(8 * k).toFixed(2)}) scale(${+(2.4 * k).toFixed(4)})" fill="${C.ink}"/></g>`;
};
const lockup = (x, y, s, fs) =>
  `${tile(x, y, s)}<text x="${x + s + Math.round(s * 0.28)}" y="${Math.round(y + s / 2 + fs * 0.35)}" fill="${C.fg}" font-family="${SANS}" font-size="${fs}" font-weight="600" letter-spacing="${+(-0.055 * fs).toFixed(2)}">DeployVera</text>`;
const micro = (x, y, text, size, lang, fill = C.muted) =>
  `<text x="${x}" y="${y}" fill="${fill}" font-family="${MONO}" font-size="${size}" letter-spacing="${+(0.14 * size).toFixed(2)}">${esc(up(text, lang))}</text>`;
const head = (x, y, lines, fs, step) =>
  lines.map((l, i) => `<text x="${x}" y="${y + i * step}" fill="${C.fg}" font-family="${SANS}" font-size="${fs}" font-weight="600" letter-spacing="${+(-0.05 * fs).toFixed(2)}">${esc(l)}</text>`).join("");
const body = (x, y, lines, fs, step) =>
  lines.map((l, i) => `<text x="${x}" y="${y + i * step}" fill="${C.fg}" fill-opacity=".66" font-family="${SANS}" font-size="${fs}" font-weight="500">${esc(l)}</text>`).join("");
const bar = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="${C.lime}"/>`;
const grid = (w, h, step) =>
  `<defs><pattern id="g" width="${step}" height="${step}" patternUnits="userSpaceOnUse"><path d="M${step} 0H0V${step}" fill="none" stroke="${C.fg}" stroke-opacity=".07"/></pattern><radialGradient id="f" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(${w * 0.2} ${h * 0.1}) scale(${w} ${w})"><stop stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity=".12"/></radialGradient><mask id="m"><rect width="${w}" height="${h}" fill="url(#f)"/></mask></defs><rect width="${w}" height="${h}" fill="${C.bg}"/><rect width="${w}" height="${h}" fill="url(#g)" mask="url(#m)"/>`;
const wrap = (w, h, title, desc, inner) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-labelledby="title desc">\n  <title id="title">${title}</title>\n  <desc id="desc">${desc}</desc>\n  ${inner}\n</svg>\n`;

const layouts = {
  og: (s, lang) => {
    const n = s.head.length, step = 100, y0 = 330;
    return `${lockup(72, 56, 72, 54)}${head(72, y0, s.head, 92, step)}${bar(76, y0 + (n - 1) * step + 44, 112, 10)}${micro(76, 560, s.foot, 22, lang)}`;
  },
  banner: (s, lang) =>
    `${lockup(360, 74, 76, 42)}${head(360, 256, [s.head.join(" ")], 84, 0)}${bar(364, 292, 96, 8)}${micro(364, 394, s.foot, 20, lang)}`,
  square: (s, lang) =>
    `${lockup(88, 88, 64, 36)}${head(88, 450, s.head, 150, 140)}${bar(92, 770, 112, 10)}${micro(92, 900, s.foot, 24, lang)}`,
  text: (s, lang) => {
    const step = Math.round(s.fs * 1.14), last = s.y0 + (s.head.length - 1) * step;
    return `${lockup(88, 88, 64, 36)}${bar(88, 232, 18, 18)}${micro(122, 250, s.eyebrow, 22, lang)}${head(88, s.y0, s.head, s.fs, step)}${body(91, last + 92, s.body, 30, 38)}${micro(91, 960, s.foot, 24, lang)}`;
  },
  story: (s, lang) => {
    const last = s.y0 + (s.head.length - 1) * s.step, gap = s.fs > 120 ? 104 : 92, by = last + gap, bl = s.body.length;
    const eyebrow = s.eyebrow ? `${bar(90, 306, 22, 22)}${micro(128, 328, s.eyebrow, 26, lang)}` : "";
    const accent = s.eyebrow ? "" : bar(94, by + (bl - 1) * 46 + 64, 140, 12);
    return `${lockup(90, 140, 72, 41)}${eyebrow}${head(s.x ?? 90, s.y0, s.head, s.fs, s.step)}${body(91, by, s.body, 34, 46)}${accent}${micro(91, 1860, s.foot, 26, lang)}`;
  },
};

const sizes = { og: [1200, 630], banner: [1500, 500], square: [1080, 1080], text: [1080, 1080], story: [1080, 1920] };
const specs = [
  ["og/deployvera-og-image", "og", "en", { head: ["Your clients' bots,", "always on."], foot: "WhatsApp · Voice agents · n8n · MCP · deployvera.com" }],
  ["og/deployvera-og-image-tr", "og", "tr", { head: ["Müşterinin botu,", "hep açık."], foot: "WhatsApp · Sesli ajan · n8n · MCP · deployvera.com" }],
  ["social/deployvera-social-banner", "banner", "en", { head: ["Push.", "Deploy.", "Done."], foot: "Ship with confidence." }],
  ["social/deployvera-social-banner-tr", "banner", "tr", { head: ["Push.", "Deploy.", "Done."], foot: "Altyapınız her zaman ayakta." }],
  ["social/deployvera-social-square", "square", "en", { head: ["Push.", "Deploy.", "Done."], foot: "Ship with confidence" }],
  ["social/deployvera-social-square-tr", "square", "tr", { head: ["Push.", "Deploy.", "Done."], foot: "Altyapınız her zaman ayakta" }],
  ["social/deployvera-social-square-complexity", "text", "en", { eyebrow: "Where did the idea come from?", head: ["To remove the", "complexity that", "starts after the", "code is finished."], body: ["Servers, Docker, env vars, domains,", "TLS, logs — we unified it all."], foot: "deployvera.com · Our story", fs: 78, y0: 380 }],
  ["social/deployvera-social-square-complexity-tr", "text", "tr", { eyebrow: "Fikir nereden çıktı?", head: ["Kod bittiğinde", "başlayan karmaşayı", "ortadan kaldırmak", "için."], body: ["Sunucu, Docker, ortam değişkeni, alan adı,", "TLS... hepsini tek akışta topladık."], foot: "deployvera.com · Hikayemiz", fs: 78, y0: 380 }],
  ["social/deployvera-social-square-next-project", "text", "en", { eyebrow: "Ready to ship", head: ["Let your next", "project wait in", "front of users,", "not on a server."], body: ["Connect your repository. Choose your", "resources. Go live."], foot: "deployvera.com · Ready to ship", fs: 82, y0: 380 }],
  ["social/deployvera-social-square-next-project-tr", "text", "tr", { eyebrow: "Yayına hazır", head: ["Bir sonraki projeniz", "sunucuda değil,", "kullanıcılarınızın", "karşısında beklesin."], body: ["Deponuzu bağlayın. Kaynağınızı seçin.", "Yayına çıkın."], foot: "deployvera.com · Yayına hazır", fs: 78, y0: 380 }],
  ["social/deployvera-social-square-trust", "text", "en", { eyebrow: "Our security approach", head: ["Security is", "not a feature", "added later."], body: ["We work in layers across resource limits,", "network isolation, backups, and health checks."], foot: "deployvera.com · Security", fs: 90, y0: 390 }],
  ["social/deployvera-social-square-trust-tr", "text", "tr", { eyebrow: "Güven yaklaşımımız", head: ["Güven,", "sonradan eklenen", "bir özellik değil."], body: ["Kaynak sınırları, ağ izolasyonu, kayıtlar", "ve sağlık kontrolleriyle katmanlı çalışıyoruz."], foot: "deployvera.com · Güvenlik", fs: 84, y0: 390 }],
  ...["en", "tr"].flatMap((lang) => {
    const tr = lang === "tr";
    return [
      [`stories/${lang}/deployvera-story-push-deploy-done`, "story", lang, { head: ["Push.", "Deploy.", "Done."], body: tr ? ["GitHub deponuzu bağlayın; DeployVera", "derlesin ve yayına alsın."] : ["Connect your GitHub repository;", "DeployVera builds and ships it for you."], foot: "deployvera.com", fs: 164, y0: 740, step: 180, x: 86 }],
      [`stories/${lang}/deployvera-story-next-project`, "story", lang, tr
        ? { eyebrow: "Yayına hazır", head: ["Bir sonraki", "projeniz", "sunucuda değil,", "kullanıcılarınızın", "karşısında", "beklesin."], body: ["Deponuzu bağlayın. Kaynağınızı seçin.", "Yayına çıkın."], foot: "deployvera.com · Yayına hazır", fs: 86, y0: 620, step: 100 }
        : { eyebrow: "Ready to ship", head: ["Let your next", "project wait in", "front of users,", "not on a server."], body: ["Connect your repository. Choose your", "resources. Go live."], foot: "deployvera.com · Ready to ship", fs: 88, y0: 680, step: 100 }],
      [`stories/${lang}/deployvera-story-complexity`, "story", lang, tr
        ? { eyebrow: "Fikir nereden çıktı?", head: ["Kod bittiğinde", "başlayan", "karmaşayı", "ortadan", "kaldırmak için."], body: ["Sunucu, Docker, ortam değişkeni,", "alan adı, TLS... hepsini tek akışta topladık."], foot: "deployvera.com · Hikayemiz", fs: 82, y0: 580, step: 96 }
        : { eyebrow: "Where did the idea come from?", head: ["To remove the", "complexity that", "starts after the", "code is finished."], body: ["Servers, Docker, env vars, domains,", "TLS, logs — we unified it all."], foot: "deployvera.com · Our story", fs: 84, y0: 600, step: 96 }],
      [`stories/${lang}/deployvera-story-trust`, "story", lang, tr
        ? { eyebrow: "Güven yaklaşımımız", head: ["Güven,", "sonradan", "eklenen bir", "özellik değil."], body: ["Kaynak sınırları, ağ izolasyonu, kayıtlar", "ve sağlık kontrolleriyle katmanlı çalışıyoruz."], foot: "deployvera.com · Güvenlik", fs: 90, y0: 600, step: 104 }
        : { eyebrow: "Our security approach", head: ["Security is", "not a feature", "added later."], body: ["We work in layers across resource limits,", "network isolation, backups, and health checks."], foot: "deployvera.com · Security", fs: 94, y0: 620, step: 110 }],
    ];
  }),
];

const visionBoard = () => {
  const lab = (x, y, t) => `<text x="${x}" y="${y}" fill="${C.fg}" font-family="${MONO}" font-size="15" letter-spacing="2.1">${t}</text>`;
  const note = (x, y, t) => `<text x="${x}" y="${y}" fill="${C.muted}" font-family="${SANS}" font-size="19">${esc(t)}</text>`;
  const sw = (x, name, hex, role, fill, text, stroke) =>
    `<g transform="translate(${x} 38)"><rect width="160" height="116" rx="20" fill="${fill}"${stroke ? ` stroke="${C.line}"` : ""}/><text x="16" y="72" fill="${text}" font-family="${SANS}" font-size="18" font-weight="600">${name}</text><text x="16" y="96" fill="${text}" fill-opacity=".7" font-family="${SANS}" font-size="13">${hex} · ${role}</text></g>`;
  return `<defs><pattern id="g" width="48" height="48" patternUnits="userSpaceOnUse"><path d="M48 0H0V48" fill="none" stroke="${C.fg}" stroke-opacity=".05"/></pattern></defs>
  <rect width="1600" height="1000" fill="${C.bg}"/><rect width="1600" height="1000" fill="url(#g)"/>
  <rect x="48" y="48" width="1504" height="904" rx="40" fill="${C.surface}" stroke="${C.line}"/>
  <g transform="translate(96 92)">${tile(0, 0, 88)}<text x="112" y="56" fill="${C.fg}" font-family="${SANS}" font-size="50" font-weight="600" letter-spacing="-2.75">DeployVera</text><text x="112" y="86" fill="${C.muted}" font-family="${MONO}" font-size="15" letter-spacing="2.1">BRAND VISION / 02</text></g>
  <g transform="translate(96 238)"><rect width="860" height="300" rx="28" fill="${C.bg}" stroke="${C.line}"/>
    <text x="48" y="72" fill="${C.muted}" font-family="${MONO}" font-size="14" letter-spacing="2">CORE PROMISE</text>
    <text x="48" y="160" fill="${C.fg}" font-family="${SANS}" font-size="72" font-weight="600" letter-spacing="-3.6">Push. Deploy. Done.</text>
    ${bar(50, 186, 140, 10)}
    <text x="48" y="246" fill="${C.fg}" fill-opacity=".66" font-family="${SANS}" font-size="22">From source code to a healthy production release.</text></g>
  <g transform="translate(996 238)">${lab(0, 0, "LOGO IDEA")}${note(0, 46, "Leaf glyph = DeployVera")}${note(0, 78, "Fold = forward release flow")}${note(0, 110, "Rounded square = stable platform boundary")}${lab(0, 166, "PERSONALITY")}${note(0, 210, "Calm · capable · transparent")}${note(0, 242, "Developer-first · outcome-led")}</g>
  <g transform="translate(96 592)">${lab(0, 0, "COLOR ROLES")}${sw(0, "Lime", "#C6F35C", "action", C.lime, C.ink)}${sw(175, "Lime Ink", "#0C1305", "on lime", C.ink, C.fg, true)}${sw(350, "Night", "#06080B", "focus", C.bg, C.fg, true)}${sw(525, "Cloud", "#F2F5F7", "clarity", C.fg, "#0a0f15")}${sw(700, "Blue", "#4D9BFF", "secondary", C.blue, "#06080b")}</g>
  <g transform="translate(996 592)">${lab(0, 0, "TYPE &amp; VOICE")}<text y="74" fill="${C.fg}" font-family="${SANS}" font-size="48" font-weight="600" letter-spacing="-2.4">Inter SemiBold</text>${note(0, 112, "Short sentences. Clear outcomes.")}
    <g transform="translate(0 156)"><rect width="464" height="110" rx="20" fill="${C.bg}" stroke="${C.line}"/><circle cx="36" cy="38" r="8" fill="#3ecf8e"/><text x="58" y="45" fill="${C.fg}" font-family="${SANS}" font-size="20" font-weight="600">Live.</text><text x="24" y="80" fill="${C.muted}" font-family="${SANS}" font-size="16">Status first; next action second.</text></g></g>
  <text x="96" y="906" fill="${C.muted}" font-family="${MONO}" font-size="13" letter-spacing="1.8">DEPLOYVERA · PUSH. DEPLOY. DONE. · VECTOR MASTER</text>`;
};

const out = [];
for (const [base, kind, lang, s] of specs) {
  const file = `${B}${base}.svg`;
  const old = fs.readFileSync(file, "utf8");
  const [w, h] = sizes[kind];
  const title = old.match(/<title id="title">([^<]*)<\/title>/)?.[1] ?? "DeployVera";
  const desc = (old.match(/<desc id="desc">([^<]*)<\/desc>/)?.[1] ?? "").replace(/ on a calm dark technical landscape/, " on a near-black grid");
  out.push([file, w, h, wrap(w, h, title, desc, `${grid(w, h, kind === "story" ? 60 : 48)}${layouts[kind](s, lang)}`)]);
}
{
  const file = `${B}misc/deployvera-vision-board.svg`;
  const old = fs.readFileSync(file, "utf8");
  out.push([file, 1600, 1000, wrap(1600, 1000, old.match(/<title id="title">([^<]*)</)[1], old.match(/<desc id="desc">([^<]*)</)[1], visionBoard())]);
}

const fontData = (n) => fs.readFileSync(`app/assets/fonts/${n}.woff2`).toString("base64");
const ranges = {
  "inter-latin-ext": "U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF",
  "inter-latin": "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD",
};
const css = Object.entries(ranges).map(([n, r]) => `@font-face{font-family:Inter;font-weight:300 800;src:url(data:font/woff2;base64,${fontData(n)}) format('woff2');unicode-range:${r}}`).join("");

const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
for (const [file, w, h, svg] of out) {
  fs.writeFileSync(file, svg);
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  await page.setContent(`<!doctype html><style>${css}html,body{margin:0;background:#06080b}svg{display:block}</style>${svg}`);
  await page.evaluate(() => Promise.all([document.fonts.load("600 40px Inter", "İşğı Push"), document.fonts.load("500 30px Inter", "İşğı Push")]).then(() => document.fonts.ready));
  await page.screenshot({ path: file.replace(/\.svg$/, ".png"), clip: { x: 0, y: 0, width: w, height: h } });
  await page.close();
  console.log(file, `${w}x${h}`);
}
await browser.close();
