import assert from "node:assert/strict";
import test from "node:test";
import { register } from "node:module";

// pm2-groups.ts uzantısız içe aktarım kullanabilir; ".ts" tamamlayan çözümleyici kancası.
register("data:text/javascript," + encodeURIComponent(`
  export async function resolve(specifier, context, next) {
    try { return await next(specifier, context); }
    catch (error) { if (specifier.startsWith(".")) return next(specifier + ".ts", context); throw error; }
  }
`));

const pm2 = (name, status = "online", owner = null) => ({ kind: "pm2", name, status, pmId: 0, cpu: 0, memoryBytes: 0, uptimeMs: 0, restarts: 0, mode: "fork", instances: 1, owner });
const win = (name, status = "Running") => ({ kind: "winsvc", name, status, displayName: name, owner: null });
const running = (item) => (item.kind === "winsvc" ? item.status === "Running" : item.status === "online");

test("splitColor tanır: -blue, _GREEN, .blue; diğerlerini bırakır", () => {
  assert.deepEqual(splitColor("api-blue"), { baseName: "api", color: "blue" });
  assert.deepEqual(splitColor("api_GREEN"), { baseName: "api", color: "green" });
  assert.deepEqual(splitColor("web.blue"), { baseName: "web", color: "blue" });
  assert.deepEqual(splitColor("bluegreen"), { baseName: "bluegreen", color: null });
  assert.deepEqual(splitColor("blue"), { baseName: "blue", color: null });
});

test("aynı servisin blue ve green süreçleri tek grupta, blue önce", () => {
  const groups = groupBlueGreen([pm2("api-green", "stopped"), pm2("api-blue")]);
  assert.equal(groups.length, 1);
  assert.equal(groups[0].baseName, "api");
  assert.deepEqual(groups[0].members.map((m) => m.color), ["blue", "green"]);
  assert.equal(primaryMember(groups[0], running).item.name, "api-blue");
});

test("eşi olmayan renkli süreç tek kalır ve tam adını korur", () => {
  const groups = groupBlueGreen([pm2("worker-blue"), pm2("cron")]);
  assert.deepEqual(groups.map((g) => [g.baseName, g.members.length]), [["worker-blue", 1], ["cron", 1]]);
});

test("farklı türler birleşmez", () => {
  const groups = groupBlueGreen([pm2("svc-blue"), win("svc-green")]);
  assert.equal(groups.length, 2);
});

test("sıra ilk üyenin yerine göre korunur", () => {
  const groups = groupBlueGreen([pm2("a"), pm2("b-green"), pm2("c"), pm2("b-blue"), pm2("d")]);
  assert.deepEqual(groups.map((g) => g.baseName), ["a", "b", "c", "d"]);
});

test("çalışan yoksa ilk üye birincil; sahip ortak/karışık", () => {
  const alice = { id: "u1", name: "A", email: null };
  const same = groupBlueGreen([pm2("x-blue", "stopped", alice), pm2("x-green", "stopped", alice)])[0];
  assert.equal(primaryMember(same, running).item.name, "x-blue");
  assert.equal(groupOwnerValue(same), "u1");
  assert.equal(groupOwnersDiffer(same), false);
  const mixed = groupBlueGreen([pm2("y-blue", "online", alice), pm2("y-green")])[0];
  assert.equal(groupOwnerValue(mixed), "");
  assert.equal(groupOwnersDiffer(mixed), true);
});
