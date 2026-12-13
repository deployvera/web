import assert from "node:assert/strict";
import test from "node:test";
import {
} from "../../scripts/harden-client.mjs";

const manifest = {
  entry: { module: "/assets/entry.client-A.js", imports: ["/assets/rolldown-runtime-A.js", "/assets/components-A.js"] },
  routes: {
    root: { module: "/assets/root-A.js", imports: ["/assets/components-A.js", "/assets/client-A.js"] },
    "landing/landing-tr": { path: "tr", module: "/assets/landing-tr-A.js", imports: ["/assets/landing-A.js", "/assets/components-A.js", "/assets/client-A.js"] },
    "marketing/pricing": { path: "pricing", module: "/assets/pricing-A.js", imports: ["/assets/components-A.js"] },
    "clientarea/deployments/deployment-detail": { path: "deployments/:id", module: "/assets/deployment-detail-A.js", imports: ["/assets/components-A.js", "/assets/client-A.js", "/assets/deploy-logic-A.js", "/assets/shared-private-A.js"] },
    "admin/audience": { path: "audience", module: "/assets/audience-A.js", imports: ["/assets/components-A.js", "/assets/client-A.js", "/assets/audience-map-A.js", "/assets/shared-private-A.js"] },
    "admin/overview": { path: "", module: "/assets/overview-A.js", imports: ["/assets/components-A.js"] },
  },
};

test("classifyRoute separates admin, customer panel, public and other routes", () => {
  assert.equal(classifyRoute("admin/audience"), "admin");
  assert.equal(classifyRoute("clientarea/deployments/deployment-detail"), "clientarea");
  assert.equal(classifyRoute("root"), "public");
  assert.equal(classifyRoute("landing/landing-tr"), "public");
  assert.equal(classifyRoute("marketing/pricing"), "other");
  assert.equal(classifyRoute("auth/login"), "other");
  assert.equal(classifyRoute("adminlike/not-admin"), "other", "önek sınırı '/' olmalı");
});

test("a chunk takes the most public tier of every route that loads it", () => {
  const tiers = assignChunkTiers(manifest);
  assert.equal(tiers.get("/assets/components-A.js"), "public", "herkesin yüklediği ortak chunk");
  assert.equal(tiers.get("/assets/client-A.js"), "public", "landing ile paylaşılan API istemcisi");
  assert.equal(tiers.get("/assets/entry.client-A.js"), "public");
  assert.equal(tiers.get("/assets/landing-A.js"), "public");
  assert.equal(tiers.get("/assets/audience-A.js"), "admin");
  assert.equal(tiers.get("/assets/audience-map-A.js"), "admin");
  assert.equal(tiers.get("/assets/overview-A.js"), "admin");
  assert.equal(tiers.get("/assets/deployment-detail-A.js"), "clientarea");
  assert.equal(tiers.get("/assets/deploy-logic-A.js"), "clientarea");
  assert.equal(tiers.get("/assets/shared-private-A.js"), "clientarea", "müşteri + admin paylaşırsa müşteri katmanı");
  assert.equal(tiers.get("/assets/never-listed-A.js"), undefined, "listelenmeyen (dinamik) chunk katmansız kalır");
});

test("planFor returns a plan only where protection is worth its cost", () => {
  assert.deepEqual(planFor("admin", "audience-A.js", 46_000).intensities, ["bankrupt", "maximum", "balanced"]);
  assert.equal(planFor("admin", "tiny-A.js", 1_000), null, "admin eşiğinin altı");
  assert.deepEqual(planFor("clientarea", "deployment-detail-A.js", 124_000).intensities, ["maximum", "balanced"]);
  assert.equal(planFor("clientarea", "x-A.js", 7_999), null);
  assert.equal(planFor("public", "components-A.js", 88_000), null, "ortak public chunk'a dokunulmaz");
  assert.equal(planFor("public", "landing-tr-A.js", 300), null, "0 KB'lık dil kapıları");
  assert.equal(planFor("other", "pricing-A.js", 90_000), null);
  assert.equal(planFor(undefined, "x-A.js", 90_000), null);
  assert.ok(TIER_PLANS.admin.maxBrotliDelta > TIER_PLANS.clientarea.maxBrotliDelta, "admin bütçesi müşteriden büyük");
});

const out = (n) => Buffer.alloc(n, 7);

  const source = Buffer.alloc(100_000, 1);
  const plan = { intensities: ["bankrupt", "maximum", "balanced"], maxRawBytes: 1_000_000, maxBrotliDelta: 10_000 };
  const calls = [];
  const protect = (intensity) => { calls.push(intensity); return { bankrupt: out(5_000_000), maximum: out(900_000), balanced: out(150_000) }[intensity]; };
  const compress = (buffer) => (buffer.length > 600_000 ? 8_000 : buffer.length > 100_000 ? 6_000 : 1_000);
  assert.equal(result.intensity, "maximum", "bankrupt ham boyut sınırını aştı, maximum sığdı");
  assert.deepEqual(calls, ["bankrupt", "maximum"], "sığan ilk yoğunlukta durur");
});

  const source = Buffer.alloc(50_000, 1);
  const tight = { intensities: ["maximum", "balanced"], maxRawBytes: 60_000, maxBrotliDelta: 1_000 };
  assert.equal(failing.intensity, "balanced", "protect null dönerse (hata) bir sonrakine geçer");
});

test("exportNames reads default, named and aliased exports", () => {
  const code = 'const a=1;export{a as n,b as default,c};export const meta=()=>1;export function loader(){}';
  assert.deepEqual(exportNames(code), ["c", "default", "loader", "meta", "n"]);
  assert.deepEqual(exportNames("export default function Page(){}"), ["default"]);
  assert.deepEqual(exportNames("const x=1;"), []);
});

test("sameExports demands an identical public interface", () => {
  assert.equal(sameExports("export{a as n,b as default}", "export { b as default, a as n };"), true);
  assert.equal(sameExports("export{a as n}", "export{a as m}"), false, "yeniden adlandırılan export importer'ı bozar");
  assert.equal(sameExports("export{a as n,b as o}", "export{a as n}"), false, "kaybolan export");
});

test("cacheKey is stable for same input and differs by bytes, intensity and BLA version", () => {
  const a = Buffer.from("alpha");
  assert.equal(cacheKey("3.8.3", "bankrupt", a), cacheKey("3.8.3", "bankrupt", Buffer.from("alpha")));
  assert.notEqual(cacheKey("3.8.3", "bankrupt", a), cacheKey("3.8.3", "maximum", a));
  assert.notEqual(cacheKey("3.8.3", "bankrupt", a), cacheKey("3.8.4", "bankrupt", a));
  assert.notEqual(cacheKey("3.8.3", "bankrupt", a), cacheKey("3.8.3", "bankrupt", Buffer.from("beta")));
  assert.match(cacheKey("3.8.3", "bankrupt", a), /^[a-f0-9]{64}$/);
});
