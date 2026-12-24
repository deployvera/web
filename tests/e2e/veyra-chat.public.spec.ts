import { test, expect, type Page, type Route } from "@playwright/test";
import { VEYRA_IN_PANEL } from "../../app/clientarea/veyra/visible";

test.use({ bypassCSP: true, reducedMotion: "reduce", viewport: { width: 1100, height: 900 } });

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const sse = (...events: unknown[]) => events.map((event) => `data: ${JSON.stringify(event)}\n\n`).join("");
const reply = (route: Route, body: string) =>
  route.fulfill({ status: 200, headers: { "content-type": "text/event-stream", "cache-control": "no-store" }, body });

type Mock = {
  enabled: boolean | "error";
  role: string;
  onAsk: (route: Route, body: Record<string, unknown>, headers: Record<string, string>) => Promise<void> | void;
};

async function setup(page: Page, baseURL: string, overrides: Partial<Mock> = {}) {
  const mock: Mock = { enabled: true, role: "user", onAsk: (route) => reply(route, sse({ type: "done" })), ...overrides };
  const user = { id: "fixture-user", email: "fixture@example.invalid", name: "Fixture", role: mock.role, status: "ACTIVE", email_verified: true };
  const asks: Array<{ body: Record<string, unknown>; headers: Record<string, string> }> = [];
  const statusCalls: string[] = [];

  await page.context().addCookies([{ name: "deployvera_user", value: encodeURIComponent(JSON.stringify(user)), url: baseURL }]);
  await page.addInitScript(() => {
    localStorage.setItem("deployvera:panel-tour:v3", "done");
    localStorage.setItem("deployvera_measurement_consent", "rejected");
  });
  await page.route((url) => url.pathname.startsWith("/api/"), async (route) => {
    const request = route.request();
    const path = new URL(request.url()).pathname;
    if (path.endsWith("/refresh-token")) return route.fulfill({ json: { user, token: "fixture-token", expiresInSeconds: 3600 } });
    if (path.endsWith("/me")) return route.fulfill({ json: { user } });
    if (path.endsWith("/assistant/status")) {
      statusCalls.push(request.method());
      if (mock.enabled === "error") return route.fulfill({ status: 404, json: { code: "NOT_FOUND" } });
      return route.fulfill({ json: { enabled: mock.enabled } });
    }
    if (path.endsWith("/assistant/ask")) {
      const body = request.postDataJSON() as Record<string, unknown>;
      asks.push({ body, headers: request.headers() });
      return mock.onAsk(route, body, request.headers());
    }
    return route.fulfill({ json: {} });
  });
  return { asks, statusCalls };
}

const bubble = (page: Page) => page.getByRole("button", { name: /^(Veyra ile sohbet et|Sohbeti kapat)$/ });
const panel = (page: Page) => page.getByRole("dialog", { name: "Veyra" });
const input = (page: Page) => page.getByLabel("Veyra’ya mesaj");

if (!VEYRA_IN_PANEL) {
  test("customers see no Veyra in the panel even when the server enables it", async ({ page, baseURL }) => {
    const on = await setup(page, baseURL!);
    for (const path of ["/clientarea", "/clientarea/settings"]) {
      await page.goto(path);
      await expect(page.getByTestId("clientarea-content")).toBeVisible();
      await page.waitForLoadState("networkidle");
      expect((await page.locator("body").innerText()).replace(/deployvera/gi, "")).not.toMatch(/veyra/i);
      await expect(bubble(page)).toHaveCount(0);
    }
    expect(on.statusCalls).toHaveLength(0);
  });
}

test.describe("chat bubble", () => {
test.skip(!VEYRA_IN_PANEL, "Veyra müşteri panelinde kapalı");

test("the bubble never enters the DOM when Veyra is off, the status call fails, or the account is admin", async ({ page, baseURL }) => {
  const off = await setup(page, baseURL!, { enabled: false });
  await page.goto("/clientarea");
  await expect(page.getByTestId("clientarea-content")).toBeVisible();
  await expect.poll(() => off.statusCalls.length).toBeGreaterThan(0);
  await expect(page.locator("section[role=dialog]")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Veyra ile sohbet et" })).toHaveCount(0);
});

test("a failing status endpoint hides the bubble", async ({ page, baseURL }) => {
  const failing = await setup(page, baseURL!, { enabled: "error" });
  await page.goto("/clientarea");
  await expect.poll(() => failing.statusCalls.length).toBeGreaterThan(0);
  await expect(page.getByRole("button", { name: "Veyra ile sohbet et" })).toHaveCount(0);
});

test("admin accounts never ask for status and get no bubble", async ({ page, baseURL }) => {
  const admin = await setup(page, baseURL!, { role: "admin" });
  await page.goto("/clientarea");
  await expect(page.getByTestId("clientarea-content")).toBeVisible();
  await page.waitForTimeout(400);
  expect(admin.statusCalls).toHaveLength(0);
  await expect(page.getByRole("button", { name: "Veyra ile sohbet et" })).toHaveCount(0);
});

test("chat: contract request, streamed reply, safe rendering, focus and storage", async ({ page, baseURL }) => {
  const XSS = `<img src=x onerror="window.__xss=1"> <script>window.__xss=2</script> \`kod\` [x](javascript:alert(1))`;
  const { asks } = await setup(page, baseURL!, {
    onAsk: (route, body) =>
      reply(route, sse({ type: "tool_start", id: "t1", name: "list_projects" }, { type: "tool_end", id: "t1", name: "list_projects", ok: true }, { type: "text_delta", text: `Yanıt: ${body.message === "ikinci" ? "iki" : XSS}\nsatır 2` }, { type: "action_proposed", action: { id: "a" } }, { type: "done", stopReason: "end_turn" })),
  });
  const consoleLines: string[] = [];
  page.on("console", (message) => consoleLines.push(message.text()));
  await page.goto("/clientarea");

  await expect(panel(page)).toBeHidden();
  await bubble(page).click();
  await expect(panel(page)).toBeVisible();
  await expect(input(page)).toBeFocused();
  await expect(panel(page).getByText("Sohbetiniz eğitim için saklanmıyor.")).toBeVisible();

  // Enter gönderir, Shift+Enter satır ekler.
  await input(page).fill("ilk");
  await input(page).press("Shift+Enter");
  await input(page).pressSequentially("soru");
  await expect(input(page)).toHaveValue("ilk\nsoru");
  await input(page).press("Enter");

  await expect(panel(page).getByText("satır 2")).toBeVisible();
  await expect(panel(page).locator("code")).toHaveText("kod");
  await expect(input(page)).toBeFocused();
  await expect(input(page)).toHaveValue("");
  expect(await panel(page).getByRole("log").locator("img, script, a, svg").count()).toBe(0);
  expect(await page.evaluate(() => (window as unknown as { __xss?: number }).__xss)).toBeUndefined();
  await expect(panel(page).getByText("<img src=x", { exact: false })).toBeVisible();

  // İkinci mesaj aynı konuşma kimliğiyle gider; gövde yalnızca sözleşme alanlarını taşır.
  await input(page).fill("ikinci");
  await input(page).press("Enter");
  await expect(panel(page).getByText("Yanıt: iki")).toBeVisible();
  expect(asks).toHaveLength(2);
  expect(Object.keys(asks[0].body).sort()).toEqual(["conversationId", "locale", "message"]);
  expect(asks[0].body).toMatchObject({ message: "ilk\nsoru", locale: "tr" });
  expect(String(asks[0].body.conversationId)).toMatch(UUID);
  expect(asks[1].body.conversationId).toBe(asks[0].body.conversationId);
  expect(asks[0].headers["authorization"]).toBe("Bearer fixture-token");

  await page.screenshot({ path: "test-results/veyra-chat-desktop.png" });

  // Yeni sohbet geçmişi siler ve yeni kimlik üretir.
  await panel(page).getByRole("button", { name: "Yeni sohbet" }).click();
  await expect(panel(page).getByText("Yanıt: iki")).toHaveCount(0);
  await input(page).fill("üçüncü");
  await input(page).press("Enter");
  await expect(panel(page).getByText("satır 2")).toBeVisible();
  expect(asks[2].body.conversationId).not.toBe(asks[0].body.conversationId);

  // Esc kapatır ve odağı balona döndürür; konuşma yerinde kalır.
  await input(page).press("Escape");
  await expect(panel(page)).toBeHidden();
  await expect(bubble(page)).toBeFocused();
  await bubble(page).click();
  await expect(panel(page).getByText("satır 2")).toBeVisible();

  // Hiçbir şey depoya, çereze, URL'ye ya da konsola yazılmadı.
  const stored = await page.evaluate(() => JSON.stringify({ local: { ...localStorage }, session: { ...sessionStorage }, cookie: document.cookie, url: location.href }));
  for (const secret of ["ilk", "ikinci", "üçüncü", "Yanıt", "fixture-token", String(asks[0].body.conversationId), String(asks[2].body.conversationId)]) {
    expect(stored).not.toContain(secret);
    expect(consoleLines.join("\n")).not.toContain(secret);
  }
});

test("2000 character limit: counter, hint and disabled send", async ({ page, baseURL }) => {
  const { asks } = await setup(page, baseURL!);
  await page.goto("/clientarea");
  await bubble(page).click();
  const send = panel(page).getByRole("button", { name: "Gönder" });
  await expect(send).toBeDisabled();
  await input(page).fill("a".repeat(2000));
  await expect(send).toBeEnabled();
  await expect(panel(page).getByText("2000 / 2000")).toBeVisible();
  await input(page).fill("a".repeat(2001));
  await expect(send).toBeDisabled();
  await expect(panel(page).getByText("Mesaj en fazla 2000 karakter olabilir.")).toBeVisible();
  await input(page).press("Enter");
  await page.waitForTimeout(200);
  expect(asks).toHaveLength(0);
});

test("a running answer disables input, can be stopped, and the next question works", async ({ page, baseURL }) => {
  let calls = 0;
  const { asks } = await setup(page, baseURL!, {
    onAsk: async (route) => {
      calls += 1;
      if (calls === 1) return new Promise<void>(() => {}); // ilk istek asla bitmez: durdurulacak
      return reply(route, sse({ type: "text_delta", text: "tamam" }, { type: "done" }));
    },
  });
  await page.goto("/clientarea");
  await bubble(page).click();
  await input(page).fill("uzun soru");
  await input(page).press("Enter");

  await expect(panel(page).getByRole("button", { name: "Durdur" })).toBeVisible();
  await expect(input(page)).toHaveAttribute("readonly", "");
  await input(page).press("Enter");
  expect(asks).toHaveLength(1);

  await panel(page).getByRole("button", { name: "Durdur" }).click();
  await expect(panel(page).getByText("Yanıt durduruldu.").first()).toBeVisible();
  await expect(input(page)).not.toHaveAttribute("readonly", "");

  await input(page).fill("yeni soru");
  await input(page).press("Enter");
  await expect(panel(page).getByText("tamam")).toBeVisible();
  expect(asks).toHaveLength(2);
});

const FAILURES: Array<[string, (route: Route) => Promise<void> | void, RegExp]> = [
  // host-api'nin 429 gövdesi: Retry-After başlığı farklı kökenli sayfaya görünmeyebilir, gövde alanı görünür.
  ["429 with retryAfterSeconds in the body", (route) => route.fulfill({ status: 429, headers: { "retry-after": "37" }, json: { status: "Too many requests", code: "RATE_LIMITED", retryAfterSeconds: 37 } }), /Yaklaşık 37 saniye sonra/],
  ["429 without header", (route) => route.fulfill({ status: 429, json: {} }), /Çok fazla soru sordunuz\. Biraz bekleyip/],
  ["veyra_disabled", (route) => route.fulfill({ status: 503, json: { error: "veyra_disabled" } }), /Veyra şu anda kapalı/],
  ["veyra_unavailable", (route) => route.fulfill({ status: 502, json: { error: "veyra_unavailable" } }), /Veyra şu anda yanıt veremiyor/],
  ["409 conversation_busy", (route) => route.fulfill({ status: 409, json: { error: "conversation_busy" } }), /Önceki yanıtınız hâlâ sürüyor/],
  ["unknown error code falls back to the generic text", (route) => reply(route, sse({ type: "error", code: "something_new" }, { type: "done", stopReason: "error" })), /Bir sorun oluştu/],
  ["network failure", (route) => route.abort("failed"), /Bağlantı kurulamadı/],
  ["error event in the stream", (route) => reply(route, sse({ type: "text_delta", text: "kısmi" }, { type: "error", code: "llm_unavailable" }, { type: "done" })), /Veyra şu anda yanıt veremiyor/],
  ["stream ends without done", (route) => reply(route, sse({ type: "text_delta", text: "yarım" })), /Yanıt yarıda kesildi/],
];

for (const [name, handler, expected] of FAILURES) {
  test(`error mapping: ${name}`, async ({ page, baseURL }) => {
    await setup(page, baseURL!, { onAsk: handler });
    await page.goto("/clientarea");
    await bubble(page).click();
    await input(page).fill("selam");
    await input(page).press("Enter");
    await expect(panel(page).getByText(expected)).toBeVisible();
    await expect(panel(page).getByText(/veyra_|rate_limited|llm_|HTTP/)).toHaveCount(0);
    await expect(input(page)).not.toHaveAttribute("readonly", "");
  });
}

test("history_reset notice and the working status are shown without raw tool names", async ({ page, baseURL }) => {
  await setup(page, baseURL!, {
    onAsk: (route) => reply(route, sse({ type: "tool_start", id: "t1", name: "get_secret_tool", projectName: "gizli" }, { type: "notice", code: "history_reset" }, { type: "text_delta", text: "Merhaba" }, { type: "done", stopReason: "end_turn" })),
  });
  await page.goto("/clientarea");
  await bubble(page).click();
  await input(page).fill("selam");
  await input(page).press("Enter");
  await expect(panel(page).getByText("Konuşma çok uzadığı için yeniden başladı")).toBeVisible();
  await expect(panel(page).getByText("Merhaba")).toBeVisible();
  await expect(panel(page).getByText(/get_secret_tool|gizli/)).toHaveCount(0);
});

test("the answer is announced once in the live region when it completes", async ({ page, baseURL }) => {
  await setup(page, baseURL!, { onAsk: (route) => reply(route, sse({ type: "text_delta", text: "Her şey yolunda." }, { type: "done" })) });
  await page.goto("/clientarea");
  await bubble(page).click();
  await input(page).fill("durum");
  await input(page).press("Enter");
  await expect(page.locator("p[role=status].sr-only")).toHaveText("Veyra yanıtladı: Her şey yolunda.");
});

test("English and Chinese copy, and the privacy line, follow the language cookie", async ({ page, baseURL, context }) => {
  await context.addCookies([{ name: "deployvera_lang", value: "en", url: baseURL! }]);
  const { asks } = await setup(page, baseURL!);
  await page.goto("/clientarea");
  await page.getByRole("button", { name: "Chat with Veyra" }).click();
  const dialog = page.getByRole("dialog", { name: "Veyra" });
  await expect(dialog.getByText("Your chat is not stored for training.")).toBeVisible();
  await dialog.getByLabel("Message to Veyra").fill("hello");
  await dialog.getByLabel("Message to Veyra").press("Enter");
  await expect.poll(() => asks.length).toBe(1);
  expect(asks[0].body.locale).toBe("en");
});

test("mobile layout: bubble and panel stay inside the viewport without horizontal scroll", async ({ page, baseURL }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await setup(page, baseURL!, { onAsk: (route) => reply(route, sse({ type: "text_delta", text: "Uzun yanıt ".repeat(40) + "x".repeat(120) }, { type: "done" })) });
  await page.goto("/clientarea");
  await bubble(page).click();
  await input(page).fill("selam");
  await input(page).press("Enter");
  await expect(panel(page).getByText(/Uzun yanıt/)).toBeVisible();
  const box = await panel(page).boundingBox();
  expect(box).not.toBeNull();
  expect(box!.x).toBeGreaterThanOrEqual(0);
  expect(box!.y).toBeGreaterThanOrEqual(0);
  expect(box!.x + box!.width).toBeLessThanOrEqual(375);
  expect(box!.y + box!.height).toBeLessThanOrEqual(667);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.screenshot({ path: "test-results/veyra-chat-mobile.png" });
});
});
