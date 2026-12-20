import assert from "node:assert/strict";
import test from "node:test";
import {
  createDevApiProxy,
  filterDevAuthCookie,
  isAllowedDevApiRequest,
  localizeDevAuthCookies,
} from "../../dev/api-proxy.ts";

const config = { target: "https://api.deployvera.com", origin: "https://deployvera.com" };
const request = (headers = {}, extra = {}) => ({
  method: "GET",
  headers: { host: "127.0.0.1:5185", ...headers },
  socket: { remoteAddress: "127.0.0.1", localPort: 5185 },
  ...extra,
});

test("browser requests require their exact local origin and unsafe requests require Origin", () => {
  assert.equal(isAllowedDevApiRequest(request()), true);
  assert.equal(isAllowedDevApiRequest(request({ origin: "http://127.0.0.1:5185", "sec-fetch-site": "same-origin" }, { method: "POST" })), true);
  for (const origin of ["https://attacker.example", "https://deployvera.com", "http://127.0.0.1:9999", "http://localhost:5185", "null", "http://127.0.0.1:5185/path"]) {
    assert.equal(isAllowedDevApiRequest(request({ origin })), false, origin);
  }
  for (const method of ["POST", "PUT", "PATCH", "DELETE"]) {
    assert.equal(isAllowedDevApiRequest(request({ "sec-fetch-site": "same-origin" }, { method })), false, method);
  }
});

test("the guard rejects spoofed Host values and non-loopback connections", () => {
  for (const host of ["localhost.attacker.example:5185", "127.0.0.1.attacker.example:5185", "evil@127.0.0.1:5185", "127.0.0.1:5185/path", "127.0.0.1:9999", "localhost:65536", "127.1:5185", "localhost.:5185"]) {
    assert.equal(isAllowedDevApiRequest(request({ host })), false, host);
  }
  for (const remoteAddress of ["192.168.1.2", "10.0.0.2", "::ffff:192.168.1.2", undefined]) {
    assert.equal(isAllowedDevApiRequest(request({}, { socket: { remoteAddress, localPort: 5185 } })), false);
  }
  for (const [host, remoteAddress] of [["localhost:5185", "127.0.0.1"], ["[::1]:5185", "::1"], ["127.0.0.1:5185", "::ffff:127.0.0.1"]]) {
    assert.equal(isAllowedDevApiRequest(request({ host }, { socket: { remoteAddress, localPort: 5185 } })), true);
  }
});

test("cross-site metadata never grants access even with an otherwise accepted Origin", () => {
  for (const fetchSite of ["cross-site", "none", "unexpected"]) {
    assert.equal(isAllowedDevApiRequest(request({ origin: "http://127.0.0.1:5185", "sec-fetch-site": fetchSite })), false);
  }
  assert.equal(isAllowedDevApiRequest(request({ "sec-fetch-site": "same-site" })), false);
  assert.equal(isAllowedDevApiRequest(request({ origin: "http://127.0.0.1:5185", "sec-fetch-site": "same-site" })), true);
});

test("only DeployVera's refresh cookie leaves the local development server", () => {
  // Local legacy-named cookie is sent upstream under the name the API trusts.
  assert.equal(filterDevAuthCookie("other_session=private; deployvera_refresh=token%2Fabc; unrelated=secret"), "__Host-deployvera_refresh=token%2Fabc");
  assert.equal(filterDevAuthCookie("__Host-deployvera_refresh=host-token"), "__Host-deployvera_refresh=host-token");
  assert.equal(filterDevAuthCookie("unrelated=secret; not_deployvera_refresh=token"), undefined);
  assert.equal(filterDevAuthCookie(undefined), undefined);
});

test("cookie localization preserves security attributes and expiry while normalizing the API path", () => {
  const cookies = [
    "deployvera_refresh=; Domain=.deployvera.com; Path=/api; Expires=Thu, 01 Jan 1970 00:00:00 GMT; HttpOnly; Secure; SameSite=Lax",
    "deployvera_refresh=rotated; Path=/backend/api; Max-Age=3600; HttpOnly; Secure; SameSite=Lax",
    "other_session=upstream-only; Secure; HttpOnly",
  ];
  const rewritten = localizeDevAuthCookies(cookies, false);
  assert.deepEqual(rewritten, [
    "deployvera_refresh=; Path=/api; Expires=Thu, 01 Jan 1970 00:00:00 GMT; HttpOnly; SameSite=Lax",
    "deployvera_refresh=rotated; Path=/api; Max-Age=3600; HttpOnly; SameSite=Lax",
  ]);
  assert.ok(localizeDevAuthCookies(cookies, true).every((cookie) => cookie.includes("; Secure;")));
  assert.equal(cookies[0].includes("Domain="), true);
  assert.deepEqual(localizeDevAuthCookies(["deployvera_refresh=pathless; Secure; HttpOnly; SameSite=Lax"], false), [
    "deployvera_refresh=pathless; HttpOnly; SameSite=Lax; Path=/api",
  ]);
});

test("upstream __Host- cookie is localized to the legacy name that http://localhost can store", () => {
  const rewritten = localizeDevAuthCookies([
    "__Host-deployvera_refresh=rotated; Path=/; Max-Age=3600; HttpOnly; Secure; SameSite=Lax",
    "__Host-deployvera_refresh=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT; HttpOnly; Secure; SameSite=Lax",
    "other=x; Path=/; Secure",
  ], false);
  assert.deepEqual(rewritten, [
    "deployvera_refresh=rotated; Path=/api; Max-Age=3600; HttpOnly; SameSite=Lax",
    "deployvera_refresh=; Path=/api; Expires=Thu, 01 Jan 1970 00:00:00 GMT; HttpOnly; SameSite=Lax",
  ]);
  assert.ok(localizeDevAuthCookies(["__Host-deployvera_refresh=a; Path=/; Secure"], true)[0].startsWith("deployvera_refresh=a;"));
});

test("upstream configuration requires HTTPS and never accepts credential or path injection", () => {
  const built = createDevApiProxy(config);
  const key = Object.keys(built.proxy)[0];
  assert.ok(new RegExp(key).test("/api/auth/refresh"));
  assert.ok(new RegExp(key).test("/api?probe=1"));
  assert.equal(new RegExp(key).test("/api-other"), false);
  assert.equal(built.proxy[key].secure, true);
  assert.equal(built.proxy[key].changeOrigin, true);
  for (const target of ["http://api.deployvera.com", "https://user:secret@api.deployvera.com", "https://api.deployvera.com/api", "https://api.deployvera.com/?token=secret", "https://api.deployvera.com/#fragment", "invalid"]) {
    assert.throws(() => createDevApiProxy({ ...config, target }), /Dev API proxy/);
  }
  assert.throws(() => createDevApiProxy({ ...config, origin: "http://deployvera.com" }), /HTTPS/);
  assert.throws(() => createDevApiProxy({ ...config, target: "http://127.0.0.1:9999" }), /HTTPS/);
  assert.doesNotThrow(() => createDevApiProxy({ ...config, target: "http://127.0.0.1:9999", allowLocalHttpTarget: true }));
  assert.throws(() => createDevApiProxy({ ...config, target: "http://attacker.example", allowLocalHttpTarget: true }), /HTTPS/);
});
