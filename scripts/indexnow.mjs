#!/usr/bin/env node
/**
 * Ping IndexNow (Bing, Yandex and others) with every URL in the live sitemap.
 * Run it by hand after a release:  node scripts/indexnow.mjs
 *
 * The key file lives in public/<key>.txt and is served at https://deployvera.com/<key>.txt.
 * Nothing runs automatically and nothing is sent unless you run this script.
 * Set DRY_RUN=1 to print the URL list without sending it.
 */
import { readdirSync } from "node:fs";

const ORIGIN = "https://deployvera.com";
const keyFile = readdirSync(new URL("../public/", import.meta.url)).find((name) => /^[0-9a-f]{32}\.txt$/.test(name));
if (!keyFile) throw new Error("No IndexNow key file (public/<32 hex>.txt) found.");
const key = keyFile.replace(/\.txt$/, "");

const sitemap = await (await fetch(`${ORIGIN}/sitemap.xml`)).text();
const urlList = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
if (!urlList.length) throw new Error("The sitemap has no URLs; nothing to submit.");
console.log(`${urlList.length} URLs from ${ORIGIN}/sitemap.xml`);
if (process.env.DRY_RUN) process.exit(0);

const response = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host: "deployvera.com", key, keyLocation: `${ORIGIN}/${keyFile}`, urlList }),
});
console.log(`IndexNow answered ${response.status} ${response.statusText}`);
