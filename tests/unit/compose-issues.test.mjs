import assert from "node:assert/strict";
import test from "node:test";
import { COMPOSE_ISSUE_MESSAGES, COMPOSE_FALLBACK, composeIssueText, parseComposeIssues } from "../../app/clientarea/deployments/new/compose-issues.ts";
import { analyzeCompose } from "../../app/tools/compose-analysis.ts";
import { methodOf, methodSettings } from "../../app/clientarea/deployments/new/detection-defaults.ts";
import { buildDeploymentPayload, initialValues } from "../../app/clientarea/deployments/new/form-values.ts";

const LANGS = ["tr", "en", "de", "fr", "zh"];
// host-api src/lib/compose-validator.js + compose-guard.js ile birebir aynı hata kodları (sunucu bağlayıcıdır).
const SERVER_CODES = [
  "empty", "too_large", "invalid_yaml", "too_many_aliases", "not_a_mapping", "forbidden_key", "too_deep", "too_large_tree",
  "unsupported_option", "invalid_name", "no_services", "too_many_services", "invalid_service", "no_source", "invalid_image",
  "invalid_value", "too_many_entries", "resource_limit", "privileged", "cap_add", "devices", "host_network", "host_namespace",
  "cgroup_parent", "ports_published", "extra_hosts", "sysctls", "unconfined_security", "security_opt", "host_mount", "docker_socket",
  "undeclared_volume", "invalid_volume", "too_many_volumes", "external_resource", "invalid_network", "undeclared_network",
  "network_option", "build_context_escape", "build_option", "routing_labels", "unsupported_feature", "container_name", "links",
  "volumes_from", "runtime", "group_add", "mac_address", "dns", "logging", "compose_location", "compose_missing",
  "compose_unreadable", "compose_source_unsupported", "compose_option_unsupported", "compose_service_unknown",
  "compose_service_required", "multiple_ports", "compose_context_missing",
];

test("her sunucu kodu için beş dilde mesaj var", () => {
  for (const code of SERVER_CODES) {
    const row = COMPOSE_ISSUE_MESSAGES[code];
    assert.ok(row, `eksik mesaj: ${code}`);
    assert.equal(row.length, LANGS.length, code);
    row.forEach((text, i) => assert.ok(text.trim().length > 3, `${code}/${LANGS[i]} boş`));
  }
  assert.deepEqual(Object.keys(COMPOSE_ISSUE_MESSAGES).filter((c) => !SERVER_CODES.includes(c)), [], "sunucuda olmayan kod");
});

test("yer tutucular tüm dillerde aynı kümeyi kullanır", () => {
  for (const [code, row] of Object.entries(COMPOSE_ISSUE_MESSAGES)) {
    const sets = row.map((text) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(","));
    assert.equal(new Set(sets).size, 1, `${code}: ${sets.join(" | ")}`);
  }
});

test("mesaj parametreleri doldurulur ve servis öne eklenir", () => {
  const text = composeIssueText({ code: "host_mount", service: "web", params: { source: "/etc" } }, "en");
  assert.match(text, /^web: Host paths cannot be mounted \(\/etc\)/);
  assert.match(composeIssueText({ code: "ports_published", service: "web" }, "tr"), /expose/);
  assert.equal(composeIssueText({ code: "no_such_code" }, "zh"), COMPOSE_FALLBACK[4]);
  assert.ok(!/\{\w+\}/.test(composeIssueText({ code: "resource_limit" }, "de")), "doldurulmamış yer tutucu kalmamalı");
});

test("sunucu yanıtı güvenli biçimde ayıklanır", () => {
  assert.deepEqual(parseComposeIssues(undefined), []);
  assert.deepEqual(parseComposeIssues("x"), []);
  const parsed = parseComposeIssues([
    { code: "privileged", service: "web", params: { a: "b", c: { nested: 1 }, long: "x".repeat(500) }, extra: "gizli" },
    { code: "<script>" }, null, 5, { code: 7 },
  ]);
  assert.equal(parsed.length, 1);
  assert.equal(parsed[0].service, "web");
  assert.equal(parsed[0].params.long.length, 160);
  assert.equal(parsed[0].params.c, undefined);
  assert.equal(parsed[0].extra, undefined);
  assert.equal(parseComposeIssues(Array.from({ length: 50 }, () => ({ code: "privileged" }))).length, 20);
});

test("tarayıcı içi çözümleyicinin engelleyici kodları sunucuyla aynı", () => {
  const dangerous = `services:
  a:
    build: .
    privileged: true
    network_mode: host
    pid: host
    cap_add: [SYS_ADMIN]
    devices: ["/dev/sda:/dev/sda"]
    security_opt: ["seccomp:unconfined"]
    volumes: ["/var/run/docker.sock:/var/run/docker.sock", "/etc:/etc", "./data:/data"]
`;
  const result = analyzeCompose(dangerous);
  assert.equal(result.ok, true);
  const blockers = new Set(result.issues.filter((i) => i.severity === "blocker").map((i) => i.code));
  for (const code of ["privileged", "host_network", "host_namespace", "cap_add", "devices", "unconfined_security", "docker_socket", "host_mount"]) {
    assert.ok(blockers.has(code), `analizör engellemiyor: ${code}`);
  }
  for (const code of blockers) assert.ok(SERVER_CODES.includes(code), `sunucuda olmayan analizör kodu: ${code}`);
});

test("Compose yöntemi dockercompose gönderir, port/yol alanlarını göndermez", () => {
  assert.deepEqual(methodSettings("compose"), { buildPack: "dockercompose", isStatic: false });
  assert.equal(methodOf("dockercompose", false), "compose");
  const values = initialValues({ repoUrl: "https://github.com/a/b", ...methodSettings("compose"), composeFile: " compose.yml ", composeService: "web", baseDirectory: "apps/x", previewEnabled: true, previewUsername: "u", previewPassword: "p", exposure: "PRIVATE", nodeVersion: "22" });
  const payload = buildDeploymentPayload(values, []);
  assert.equal(payload.buildPack, "dockercompose");
  assert.equal(payload.composeFile, "compose.yml");
  assert.equal(payload.composeService, "web");
  assert.equal(payload.exposure, "PUBLIC");
  assert.equal(payload.baseDirectory, undefined);
  assert.equal(payload.previewAuth, undefined);
  assert.equal(payload.nodeVersion, undefined);
  assert.equal(payload.isStatic, false);
  const plain = buildDeploymentPayload(initialValues({ repoUrl: "https://github.com/a/b" }), []);
  assert.equal("composeFile" in plain, false, "Compose dışı yöntemler Compose alanı göndermez");
});
