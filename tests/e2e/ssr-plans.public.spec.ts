import { createServer, type Server } from "node:http";
import { expect, test } from "@playwright/test";

/**
 * Sunucu tarafı paket yükleme: ham HTML (JS çalışmadan) fiyatları ve Offer
 * JSON-LD'yi içermeli. Dev sunucusu API'yi `VITE_API_URL`
 * (varsayılan http://127.0.0.1:8000/api) üzerinden çağırır; bu dosya o
 * portta küçük bir sahte API açar. Çalışma sırası serialdir çünkü port ortaktır.
 */
test.describe.configure({ mode: "serial" });

const plan = (id: string, tr: string, en: string, price: string, currency: string) => ({
  id, category: "container", kind: "CONTAINER", name: { tr, en, zh: en, de: en, fr: en },
  monthly_price: price, yearly_price: price, currency, cpu_limit: "1", memory_mb: 1024, disk_gb: 5,
  app_quota: 2, active: true, trial_days: null,
});
const FOUNDER = { total: 10, claimed: 1, remaining: 9, discount_percent: "50" };
const PLANS = {
  TRY: [plan("container-free", "Ücretsiz", "Free", "0.00", "TRY"), plan("container-pro", "Ssrpro", "Ssrpro", "249.00", "TRY")],
  USD: [plan("container-free", "Ücretsiz", "Free", "0.00", "USD"), plan("container-pro", "Ssrpro", "Ssrpro", "9.00", "USD")],
};

let server: Server | null = null;

async function startMock() {
  server = createServer((req, res) => {
    const url = new URL(req.url ?? "/", "http://127.0.0.1");
    if (url.pathname !== "/api/plans") { res.writeHead(404).end("{}"); return; }
    const currency = url.searchParams.get("currency") === "USD" ? "USD" : "TRY";
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify({ status: "ok", plans: PLANS[currency], founderOffer: FOUNDER }));
  });
  await new Promise<void>((resolve, reject) => server!.once("error", reject).listen(8000, "127.0.0.1", resolve));
}
const stopMock = () => new Promise<void>((resolve) => (server ? server.close(() => resolve()) : resolve()));

const jsonLd = (html: string) =>
  [...html.matchAll(/<script type="application\/ld\+json">([^<]*)<\/script>/g)].flatMap((m) => {
    const parsed = JSON.parse(m[1].replaceAll("\\u003c", "<"));
    return parsed["@graph"] ?? [parsed];
  });
const offersOf = (html: string) => jsonLd(html).filter((n) => n["@type"] === "SoftwareApplication").flatMap((n) => n.offers ?? []);

test.describe("API unreachable", () => {
  // Sahte API kapalıyken (önbellek sıcak olsa da) sayfa çökmez, 200 döner.
  test("pages still return 200 without crashing", async ({ request }) => {
    for (const path of ["/docker", "/tr/docker-hosting", "/en/docker-hosting", "/"]) {
      const response = await request.get(path);
      expect(response.status(), path).toBe(200);
      const html = await response.text();
      expect(html, path).toContain("<main");
    }
  });
});

test.describe("API reachable", () => {
  test.beforeAll(async () => {
    await startMock();
    // Başarısızlık önbelleği (5 sn) dolsun ki önceki "kapalı API" isteği sonuçları bozmasın.
    await new Promise((resolve) => setTimeout(resolve, 5_500));
  });
  test.afterAll(stopMock);

  for (const [path, currency, name, price] of [
    ["/docker", "TRY", "Ssrpro", "249"],
    ["/tr/docker-hosting", "TRY", "Ssrpro", "249"],
    ["/en/docker-hosting", "USD", "Ssrpro", "9"],
  ] as const) {
    test(`${path} raw HTML carries plans and Offer JSON-LD`, async ({ request }) => {
      const html = await (await request.get(path, { headers: { Cookie: "deployvera_lang=tr" } })).text();
      expect(html).not.toContain("Paketler yükleniyor");
      expect(html).toContain(name);
      const offers = offersOf(html);
      expect(offers.map((o) => o.price).sort()).toEqual(["0", price].sort());
      expect(offers.every((o) => o.priceCurrency === currency)).toBe(true);
      expect(offers.some((o) => o.price === "0")).toBe(true);
      expect(JSON.stringify(offers)).not.toContain("?category=");
    });
  }

  test("/ raw HTML renders a plan name from the server", async ({ request }) => {
    const html = await (await request.get("/", { headers: { Cookie: "deployvera_lang=tr" } })).text();
    expect(html).toContain("Ssrpro");
  });

  test("hydration matches the server HTML without console errors", async ({ page }) => {
    const problems: string[] = [];
    page.on("console", (message) => { const text = message.text();
      // Yalnızca dev sunucusunun critical.css <link nonce> farkı (SSR planlarıyla ilgisiz) yok sayılır.
      if (/hydrat|did not match/i.test(text) && !/critical\.css/.test(text)) problems.push(text); });
    page.on("pageerror", (error) => problems.push(error.message));
    await page.goto("/tr/docker-hosting");
    await expect(page.getByText("Ssrpro").first()).toBeVisible();
    await page.waitForLoadState("networkidle");
    expect(problems).toEqual([]);
  });

  test("the pricing post fills its plan table from the catalogue", async ({ request }) => {
    const html = await (await request.get("/tr/blog/paas-fiyatlandirmasi-kaynak-planlama")).text();
    expect(html).toContain("Ssrpro");
    expect(html).toContain("₺249");
    // 1024 MB is below the worked example's 1,170 MB.
    expect(html).toContain("Hayır, bellek yetmiyor");
  });
});
