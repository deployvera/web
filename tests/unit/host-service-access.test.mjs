import assert from "node:assert/strict";
import test from "node:test";

const { accessKey, indexConnections, mergeAccess, serviceFlows } = await import("../../app/clientarea/host-services/service-access.ts");

const remote = (ip, extra = {}) => ({ ip, zone: "lan", label: "LAN", internal: true, country: null, users: [], samples: 1, ports: [80], firstSeen: "2026-12-01T10:00:00Z", lastSeen: "2026-12-01T10:00:00Z", connectedNow: false, ...extra });
const data = {
  range: "24h", since: "", generatedAt: "", geoAvailable: true,
  hosts: [{ id: "argesrv", name: "ARGESRV", services: [
    { name: "api_ayar", kind: "pm2", uniqueIps: 2, connectedNow: 1, remotes: [remote("10.0.0.5", { connectedNow: true }), remote("1.2.3.4", { zone: "internet", country: "DE" })] },
    { name: "api_ayar_green", kind: "pm2", uniqueIps: 1, connectedNow: 0, remotes: [remote("10.0.0.5", { samples: 3, ports: [443], lastSeen: "2026-12-02T09:00:00Z" })] },
    { name: "gizli", kind: "pm2", uniqueIps: 1, connectedNow: 0, remotes: [remote("10.0.0.9")] },
  ] }],
};

test("indexConnections host+tür+ad ile eşler", () => {
  const index = indexConnections(data);
  assert.equal(index.get(accessKey("argesrv", "pm2", "api_ayar")).uniqueIps, 2);
  assert.equal(indexConnections(null).size, 0);
});

test("mergeAccess blue/green bağlantılarını IP bazında birleştirir", () => {
  const index = indexConnections(data);
  const merged = mergeAccess([index.get(accessKey("argesrv", "pm2", "api_ayar")), index.get(accessKey("argesrv", "pm2", "api_ayar_green"))]);
  assert.equal(merged.uniqueIps, 2);
  assert.equal(merged.connectedNow, 1);
  const lan = merged.remotes.find((r) => r.ip === "10.0.0.5");
  assert.equal(lan.samples, 4);
  assert.deepEqual(lan.ports, [80, 443]);
  assert.equal(lan.lastSeen, "2026-12-02T09:00:00Z");
  assert.equal(merged.remotes[0].ip, "10.0.0.5", "en yeni önce");
  assert.equal(mergeAccess([undefined]), null);
});

test("serviceFlows yalnız görünen servisleri çizer, değer = IP sayısı", () => {
  const visible = new Map([[accessKey("argesrv", "pm2", "api_ayar"), "api_ayar"], [accessKey("argesrv", "pm2", "api_ayar_green"), "api_ayar"]]);
  const flows = serviceFlows(data, visible);
  assert.equal(flows.find((f) => f.source === "zone:lan").requests, 2);
  assert.equal(flows.find((f) => f.source === "internet:DE").country, "DE");
  assert.ok(!flows.some((f) => f.projectName === "gizli"));
});
