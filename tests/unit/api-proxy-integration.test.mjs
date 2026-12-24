import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { createServer as createHttpServer, request as httpRequest } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { createServer as createViteServer } from "vite";
import { createDevApiProxy } from "../../dev/api-proxy.ts";

function send(url, { method = "GET", headers = {}, body } = {}) {
  return new Promise((resolve, reject) => {
    const req = httpRequest(url, { method, headers, agent: false }, (res) => {
      const chunks = [];
      res.on("data", (chunk) => chunks.push(chunk));
      res.on("end", () => resolve({ status: res.statusCode, headers: res.headers, body: Buffer.concat(chunks).toString() }));
      res.on("error", reject);
    });
    req.on("error", reject);
    req.end(body);
  });
}

// This fixture never connects to DeployVera or performs a real authentication.
test("the opt-in Vite proxy preserves local auth while rejecting external requests", async (t) => {
  const received = [];
  const upstream = createHttpServer((req, res) => {
    const chunks = [];
    req.on("data", (chunk) => chunks.push(chunk));
    req.on("end", () => {
      received.push({ path: req.url, method: req.method, headers: req.headers, body: Buffer.concat(chunks).toString() });
      res.setHeader("Content-Type", "application/json");
      if (req.url === "/api/auth/login") {
        res.setHeader("Set-Cookie", [
          "deployvera_refresh=; Domain=.deployvera.com; Path=/api; Expires=Thu, 01 Jan 1970 00:00:00 GMT; HttpOnly; Secure; SameSite=Lax",
          "deployvera_refresh=fixture-refresh; Domain=.deployvera.com; Path=/backend/api; Max-Age=3600; HttpOnly; Secure; SameSite=Lax",
          "unrelated_upstream_cookie=private; Path=/; Secure; HttpOnly",
        ]);
      }
      res.end(JSON.stringify({ ok: true }));
    });
  });
  await new Promise((resolve) => upstream.listen(0, "127.0.0.1", resolve));
  const upstreamOrigin = `http://127.0.0.1:${upstream.address().port}`;
  const root = await mkdtemp(join(tmpdir(), "deployvera-api-proxy-test-"));
  let vite;
  t.after(async () => {
    await vite?.close();
    upstream.closeAllConnections();
    if (upstream.listening) await new Promise((resolve) => upstream.close(resolve));
    await rm(root, { recursive: true, force: true });
  });
  const { plugins, proxy } = createDevApiProxy({
    target: upstreamOrigin,
    origin: "https://deployvera.com",
    allowLocalHttpTarget: true,
  });
  vite = await createViteServer({
    configFile: false,
    envFile: false,
    root,
    publicDir: false,
    appType: "custom",
    logLevel: "silent",
    plugins,
    server: { host: "127.0.0.1", port: 0, strictPort: true, hmr: false, watch: null, proxy },
  });
  await vite.listen(0);
  const localOrigin = `http://127.0.0.1:${vite.httpServer.address().port}`;

  await t.test("login body, trusted Origin and only the refresh cookie reach the upstream", async () => {
    const body = JSON.stringify({ fixture: "not-a-real-login" });
    const response = await send(`${localOrigin}/api/auth/login`, {
      method: "POST",
      headers: {
        Origin: localOrigin,
        "Sec-Fetch-Site": "same-origin",
        "Content-Type": "application/json",
        Cookie: "other_app_session=private; deployvera_refresh=old-fixture; preferences=private",
        Referer: `${localOrigin}/login`,
        Forwarded: "for=203.0.113.8;host=attacker.example",
        "X-Forwarded-For": "203.0.113.8",
        "X-Forwarded-Host": "attacker.example",
        "X-Forwarded-Proto": "https",
        "X-Real-IP": "203.0.113.8",
      },
      body,
    });
    assert.equal(response.status, 200);
    const forwarded = received.at(-1);
    assert.equal(forwarded.body, body);
    assert.equal(forwarded.headers.origin, "https://deployvera.com");
    assert.equal(forwarded.headers.host, new URL(upstreamOrigin).host);
    assert.equal(forwarded.headers.cookie, "__Host-deployvera_refresh=old-fixture");
    for (const header of ["referer", "forwarded", "x-forwarded-for", "x-forwarded-host", "x-forwarded-proto", "x-real-ip"]) {
      assert.equal(forwarded.headers[header], undefined, header);
    }
    assert.deepEqual(response.headers["set-cookie"], [
      "deployvera_refresh=; Path=/api; Expires=Thu, 01 Jan 1970 00:00:00 GMT; HttpOnly; SameSite=Lax",
      "deployvera_refresh=fixture-refresh; Path=/api; Max-Age=3600; HttpOnly; SameSite=Lax",
    ]);
  });

  await t.test("refresh and admin requests retain auth headers and discard unrelated cookies", async () => {
    const refresh = await send(`${localOrigin}/api/auth/refresh`, {
      method: "POST",
      headers: { Origin: localOrigin, Cookie: "deployvera_refresh=fixture-refresh; other_app_session=private" },
    });
    assert.equal(refresh.status, 200);
    assert.equal(received.at(-1).headers.cookie, "__Host-deployvera_refresh=fixture-refresh");
    const authHeaders = {
      Authorization: "Bearer fixture-access",
      "X-Admin-Unlock": "fixture-unlock",
      "X-Admin-Reauth": "fixture-admin-reauth",
      "X-Account-Reauth": "fixture-account-reauth",
    };
    const admin = await send(`${localOrigin}/api/admin/users`, { headers: { ...authHeaders, Cookie: "other_app_session=private" } });
    assert.equal(admin.status, 200);
    for (const [key, value] of Object.entries(authHeaders)) assert.equal(received.at(-1).headers[key.toLowerCase()], value);
    assert.equal(received.at(-1).headers.cookie, undefined);
  });

  await t.test("foreign Origin, absent unsafe Origin and cross-site metadata never reach the upstream", async () => {
    const count = received.length;
    const rejected = [
      { Origin: "https://attacker.example" },
      { Origin: "http://127.0.0.1:1" },
      { Origin: "null" },
      {},
      { Origin: localOrigin, "Sec-Fetch-Site": "cross-site" },
    ];
    for (const headers of rejected) {
      const response = await send(`${localOrigin}/api/auth/refresh`, { method: "POST", headers });
      assert.equal(response.status, 403);
    }
    const foreignRead = await send(`${localOrigin}/api/admin/users`, { headers: { Origin: "https://attacker.example" } });
    assert.equal(foreignRead.status, 403);
    assert.equal(received.length, count);
  });

  await t.test("matching stops at the API path boundary", async () => {
    assert.equal((await send(`${localOrigin}/api?fixture=1`)).status, 200);
    assert.equal(received.at(-1).path, "/api?fixture=1");
    const count = received.length;
    assert.equal((await send(`${localOrigin}/api-other`)).status, 404);
    assert.equal(received.length, count);
  });

  await t.test("an unavailable upstream returns a generic 502 response", async () => {
    upstream.closeAllConnections();
    await new Promise((resolve) => upstream.close(resolve));
    const response = await send(`${localOrigin}/api/plans`);
    assert.equal(response.status, 502);
    assert.deepEqual(JSON.parse(response.body), { error: "API is temporarily unavailable." });
  });
});
