import assert from "node:assert/strict";
import test from "node:test";
import { resolveDevServerSecurity } from "../../dev/server-security.ts";

test("development server defaults to loopback with a finite Host allowlist", () => {
  assert.deepEqual(resolveDevServerSecurity({}, false), {
    host: "127.0.0.1",
    allowedHosts: ["localhost", "127.0.0.1", "[::1]"],
  });
  assert.notEqual(resolveDevServerSecurity({}, false).allowedHosts, true);
});

test("remote development requires and preserves an explicit Host allowlist", () => {
  assert.throws(
    () => resolveDevServerSecurity({ DEV_SERVER_HOST: "0.0.0.0" }, false),
    /DEV_SERVER_ALLOWED_HOSTS/,
  );
  assert.deepEqual(
    resolveDevServerSecurity({
      DEV_SERVER_HOST: "0.0.0.0",
      DEV_SERVER_ALLOWED_HOSTS: "devbox.tailnet.example,192.168.1.43",
    }, false),
    {
      host: "0.0.0.0",
      allowedHosts: ["localhost", "127.0.0.1", "[::1]", "devbox.tailnet.example", "192.168.1.43"],
    },
  );
  for (const invalid of ["*", "https://attacker.example", "attacker.example/path"]) {
    assert.throws(
      () => resolveDevServerSecurity({ DEV_SERVER_ALLOWED_HOSTS: invalid }, false),
      /invalid hostname/,
    );
  }
});

test("live API proxy mode remains loopback-only", () => {
  assert.deepEqual(resolveDevServerSecurity({
    DEV_SERVER_HOST: "0.0.0.0",
    DEV_SERVER_ALLOWED_HOSTS: "example.com",
  }, true), {
    host: "127.0.0.1",
    allowedHosts: ["localhost", "127.0.0.1", "[::1]"],
  });
});
