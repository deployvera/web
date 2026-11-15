import assert from "node:assert/strict";
import test from "node:test";
import { analyzeCompose, MAX_COMPOSE_BYTES } from "../../app/tools/compose-analysis.ts";

const compose = (body) => `services:\n${body}`;

function run(body) {
  const result = analyzeCompose(compose(body));
  assert.equal(result.ok, true, JSON.stringify(result));
  return result;
}
const service = (result, name) => result.services.find((item) => item.name === name);
const has = (item, severity, code) => item.issues.some((issue) => issue.severity === severity && issue.code === code);
const issue = (item, code) => item.issues.find((entry) => entry.code === code);

test("rejects empty, comment-only and oversized input before parsing", () => {
  assert.deepEqual(analyzeCompose(""), { ok: false, error: "empty" });
  assert.deepEqual(analyzeCompose("  \n\t "), { ok: false, error: "empty" });
  assert.deepEqual(analyzeCompose("# only a comment\n"), { ok: false, error: "empty" });
  assert.equal(MAX_COMPOSE_BYTES, 200 * 1024);
  const big = `services:\n  web:\n    build: .\n# ${"x".repeat(MAX_COMPOSE_BYTES)}`;
  assert.deepEqual(analyzeCompose(big), { ok: false, error: "too_large" });
});

test("counts bytes, not characters, for the size limit", () => {
  const multibyte = `# ${"ş".repeat(MAX_COMPOSE_BYTES / 2)}\nservices:\n  web:\n    build: .`;
  assert.deepEqual(analyzeCompose(multibyte), { ok: false, error: "too_large" });
});

test("reports malformed YAML and non-compose documents", () => {
  assert.deepEqual(analyzeCompose("services:\n  web: [unclosed"), { ok: false, error: "invalid_yaml" });
  assert.deepEqual(analyzeCompose("a: 1\n\tb: 2"), { ok: false, error: "invalid_yaml" });
  assert.deepEqual(analyzeCompose("a: 1\n---\nb: 2"), { ok: false, error: "invalid_yaml" });
  assert.deepEqual(analyzeCompose("name: demo\nversion: '3'"), { ok: false, error: "not_compose" });
  assert.deepEqual(analyzeCompose("- one\n- two"), { ok: false, error: "not_compose" });
  assert.deepEqual(analyzeCompose("just text"), { ok: false, error: "not_compose" });
  assert.deepEqual(analyzeCompose("services: []"), { ok: false, error: "not_compose" });
  assert.deepEqual(analyzeCompose("services: {}"), { ok: false, error: "not_compose" });
  assert.deepEqual(analyzeCompose("services: nope"), { ok: false, error: "not_compose" });
});

test("survives an alias bomb without hanging", () => {
  const levels = ["a: &a [x,x,x,x,x,x,x,x,x]"];
  let previous = "a";
  for (const name of "bcdefghi") {
    levels.push(`${name}: &${name} [${Array(9).fill(`*${previous}`).join(",")}]`);
    previous = name;
  }
  const bomb = `${levels.join("\n")}\nservices:\n  web:\n    build: .\n    environment: *${previous}`;
  const started = Date.now();
  assert.deepEqual(analyzeCompose(bomb), { ok: false, error: "invalid_yaml" });
  assert.ok(Date.now() - started < 2000);
});

test("supports ordinary anchors and merge keys", () => {
  const result = analyzeCompose(`x-base: &base\n  restart: always\nservices:\n  web:\n    <<: *base\n    build: .`);
  assert.equal(result.ok, true);
  assert.ok(has(service(result, "web"), "info", "restart"));
});

test("a service built from the project is an application", () => {
  const result = run("  web:\n    build: .\n  api:\n    build:\n      context: .\n      dockerfile: Dockerfile\n");
  assert.deepEqual(result.counts, { applications: 2, databases: 0, unsupported: 0 });
  assert.equal(service(result, "web").kind, "application");
  assert.equal(service(result, "web").issues.length, 0);
  assert.equal(service(result, "api").issues.length, 0);
});

test("warns when the build context or Dockerfile is not at the repository root", () => {
  const result = run(
    "  a:\n    build: ./web\n  b:\n    build:\n      context: ../shared\n  c:\n    build:\n      context: .\n      dockerfile: docker/Dockerfile.prod\n  d:\n    build:\n      context: ./\n      dockerfile: ./Dockerfile\n",
  );
  assert.ok(has(service(result, "a"), "warning", "build_location"));
  assert.equal(issue(service(result, "a"), "build_location").params.context, "./web");
  assert.ok(has(service(result, "b"), "warning", "build_location"));
  assert.ok(has(service(result, "c"), "warning", "build_location"));
  assert.equal(issue(service(result, "c"), "build_location").params.dockerfile, "docker/Dockerfile.prod");
  assert.equal(service(result, "d").issues.length, 0);
});

test("warns about build options that are not carried over", () => {
  const result = run("  web:\n    build:\n      context: .\n      target: prod\n      args:\n        A: '1'\n");
  const options = result.services[0].issues.filter((entry) => entry.code === "build_option").map((entry) => entry.params.option);
  assert.deepEqual(options.sort(), ["args", "target"]);
});

test("maps database images to managed engines and panel variable names", () => {
  const result = run(
    "  pg:\n    image: postgres:16\n  my:\n    image: docker.io/library/mysql@sha256:abc123\n  mongo:\n    image: ghcr.io/acme/mongo:7\n  cache:\n    image: registry.example.com:5000/team/redis:7-alpine\n",
  );
  assert.deepEqual(result.counts, { applications: 0, databases: 4, unsupported: 0 });
  assert.deepEqual(
    result.services.map(({ name, kind, engine, connectionVariable }) => [name, kind, engine, connectionVariable]),
    [
      ["pg", "database", "postgresql", "DATABASE_URL"],
      ["my", "database", "mysql", "DATABASE_URL"],
      ["mongo", "database", "mongodb", "DATABASE_URL"],
      ["cache", "database", "redis", "REDIS_URL"],
    ],
  );
});

test("notes the image version of a managed database", () => {
  const result = run("  pg:\n    image: postgres:12\n  cache:\n    image: redis\n");
  assert.equal(issue(service(result, "pg"), "database_version").params.version, "12");
  assert.equal(issue(service(result, "cache"), "database_version"), undefined);
});

test("image-only services other than the four engines are unsupported with advice", () => {
  const result = run(
    "  m:\n    image: mariadb:11\n  mc:\n    image: memcached\n  q:\n    image: rabbitmq:3-management\n  e:\n    image: elasticsearch:8.10\n  g:\n    image: postgis/postgis:16-3.4\n  v:\n    image: pgvector/pgvector:pg16\n",
  );
  assert.deepEqual(result.counts, { applications: 0, databases: 0, unsupported: 6 });
  for (const item of result.services) {
    assert.equal(item.kind, "unsupported");
    assert.ok(has(item, "warning", "image_only"), item.name);
    assert.equal(item.issues.find((entry) => entry.code === "image_only").params.image.length > 0, true);
  }
});

test("a service with neither build nor image cannot be placed", () => {
  const result = run("  odd:\n    command: sleep 1\n");
  assert.equal(service(result, "odd").kind, "unsupported");
  assert.ok(has(service(result, "odd"), "warning", "no_source"));
});

test("service-level runtime blockers", () => {
  const result = run(
    [
      "  a:\n    build: .\n    privileged: true",
      "  b:\n    build: .\n    network_mode: host",
      "  c:\n    build: .\n    pid: host\n    ipc: host\n    userns_mode: host",
      "  d:\n    build: .\n    cap_add: [SYS_ADMIN, NET_ADMIN]",
      "  e:\n    build: .\n    devices:\n      - /dev/ttyUSB0:/dev/ttyUSB0",
      "  f:\n    build: .\n    security_opt:\n      - seccomp:unconfined\n      - apparmor=unconfined\n      - no-new-privileges:true",
      "  g:\n    build: .\n    privileged: yes",
      "",
    ].join("\n"),
  );
  assert.ok(has(service(result, "a"), "blocker", "privileged"));
  assert.ok(has(service(result, "b"), "blocker", "host_network"));
  const namespaces = service(result, "c").issues.filter((entry) => entry.code === "host_namespace").map((entry) => entry.params.option);
  assert.deepEqual(namespaces.sort(), ["ipc", "pid", "userns_mode"]);
  assert.ok(service(result, "c").issues.every((entry) => entry.severity === "blocker"));
  assert.equal(issue(service(result, "d"), "cap_add").params.capabilities, "SYS_ADMIN, NET_ADMIN");
  assert.ok(has(service(result, "e"), "blocker", "devices"));
  const unconfined = service(result, "f").issues.filter((entry) => entry.code === "unconfined_security");
  assert.equal(unconfined.length, 2);
  assert.ok(unconfined.every((entry) => entry.severity === "blocker"));
  assert.ok(has(service(result, "g"), "blocker", "privileged"));
});

test("false or empty runtime options are not blockers", () => {
  const result = run("  a:\n    build: .\n    privileged: false\n    cap_add: []\n    devices: []\n    network_mode: bridge\n    pid: ''\n");
  assert.deepEqual(service(result, "a").issues, []);
});

test("other network modes are warnings", () => {
  const result = run("  a:\n    build: .\n    network_mode: 'service:vpn'\n");
  assert.ok(has(service(result, "a"), "warning", "network_mode_other"));
  assert.equal(issue(service(result, "a"), "network_mode_other").params.mode, "service:vpn");
});

test("host bind mounts in short syntax are blockers", () => {
  const result = run(
    "  a:\n    build: .\n    volumes:\n      - /var/data:/data\n      - ./src:/app/src:ro\n      - ../shared:/shared\n      - ~/cache:/cache\n      - .:/app\n      - C:\\data:/data\n",
  );
  const mounts = service(result, "a").issues.filter((entry) => entry.code === "host_mount");
  assert.equal(mounts.length, 6);
  assert.ok(mounts.every((entry) => entry.severity === "blocker"));
  assert.deepEqual(
    mounts.map((entry) => entry.params.source),
    ["/var/data", "./src", "../shared", "~/cache", ".", "C:\\data"],
  );
});

test("host bind mounts in long syntax are blockers and tmpfs is ignored", () => {
  const result = run(
    "  a:\n    build: .\n    volumes:\n      - type: bind\n        source: ./data\n        target: /data\n      - type: tmpfs\n        target: /tmp\n      - type: volume\n        source: pgdata\n        target: /var/lib\nvolumes:\n  pgdata:\n",
  );
  const item = service(result, "a");
  assert.equal(item.issues.filter((entry) => entry.code === "host_mount").length, 1);
  assert.equal(item.issues.filter((entry) => entry.code === "named_volume").length, 1);
  assert.equal(item.issues.length, 2);
});

test("the Docker socket gets its own blocker", () => {
  const result = run("  a:\n    build: .\n    volumes:\n      - /var/run/docker.sock:/var/run/docker.sock\n");
  assert.ok(has(service(result, "a"), "blocker", "docker_socket"));
  assert.equal(service(result, "a").issues.filter((entry) => entry.code === "host_mount").length, 0);
});

test("named and anonymous volumes are warnings about data that does not move", () => {
  const result = run("  a:\n    build: .\n    volumes:\n      - uploads:/app/uploads\n      - /app/cache_only\nvolumes:\n  uploads:\n");
  const issues = service(result, "a").issues;
  assert.equal(issues.filter((entry) => entry.code === "named_volume").length, 2);
  assert.ok(issues.every((entry) => entry.severity === "warning"));
  assert.equal(issues[0].params.volume, "uploads");
});

test("a named volume that is really a host directory is a blocker", () => {
  const result = run(
    "  a:\n    build: .\n    volumes:\n      - data:/data\nvolumes:\n  data:\n    driver: local\n    driver_opts:\n      type: none\n      o: bind\n      device: /srv/data\n",
  );
  const item = service(result, "a");
  assert.ok(has(item, "blocker", "host_mount"));
  assert.equal(issue(item, "host_mount").params.source, "/srv/data");
  assert.equal(item.issues.filter((entry) => entry.code === "named_volume").length, 0);
});

test("variable volume sources are warnings because the type is unknown", () => {
  const result = run("  a:\n    build: .\n    volumes:\n      - ${DATA_DIR}:/data\n");
  assert.ok(has(service(result, "a"), "warning", "volume_variable"));
});

test("database services do not block on options the managed engine replaces", () => {
  const result = run(
    "  db:\n    image: postgres:16\n    privileged: true\n    volumes:\n      - pgdata:/var/lib/postgresql/data\n      - ./init.sql:/docker-entrypoint-initdb.d/init.sql\nvolumes:\n  pgdata:\n",
  );
  const item = service(result, "db");
  assert.equal(item.kind, "database");
  assert.ok(item.issues.every((entry) => entry.severity !== "blocker"));
  assert.ok(has(item, "warning", "database_runtime_option"));
  assert.equal(item.issues.filter((entry) => entry.code === "database_data").length, 2);
});

test("warns about ports, profiles, replicas, overrides, extra_hosts and links", () => {
  const result = run(
    "  a:\n    build: .\n    ports: ['8080:80', '9090:9090']\n    profiles: [debug]\n    deploy:\n      replicas: 3\n    command: node server.js\n    entrypoint: ['/entry.sh']\n    extra_hosts:\n      - 'host.docker.internal:host-gateway'\n    links:\n      - b\n  b:\n    build: .\n",
  );
  const item = service(result, "a");
  assert.equal(issue(item, "multiple_ports").params.ports, "80, 9090");
  assert.equal(item.port, undefined);
  assert.ok(has(item, "warning", "profiles"));
  assert.equal(issue(item, "replicas").params.count, 3);
  const overrides = item.issues.filter((entry) => entry.code === "command_override").map((entry) => entry.params.option);
  assert.deepEqual(overrides.sort(), ["command", "entrypoint"]);
  assert.ok(has(item, "warning", "extra_hosts"));
  assert.ok(has(item, "warning", "links"));
});

test("a single replica is fine", () => {
  const result = run("  a:\n    build: .\n    deploy:\n      replicas: 1\n");
  assert.equal(issue(service(result, "a"), "replicas"), undefined);
});

test("detects the single listening port from ports or expose", () => {
  const result = run(
    [
      "  a:\n    build: .\n    ports: ['3000:3000']",
      "  b:\n    build: .\n    ports: ['127.0.0.1:8080:80/tcp']",
      "  c:\n    build: .\n    ports:\n      - target: 5000\n        published: 80",
      "  d:\n    build: .\n    ports: ['8000']",
      "  e:\n    build: .\n    expose: ['4000']",
      "  f:\n    build: .\n    expose: [4000, 4001]",
      "  g:\n    build: .\n    ports: ['3000:3000', '3001:3000']",
      "  h:\n    build: .",
      "",
    ].join("\n"),
  );
  assert.deepEqual(
    result.services.map((item) => [item.name, item.port]),
    [["a", 3000], ["b", 80], ["c", 5000], ["d", 8000], ["e", 4000], ["f", undefined], ["g", 3000], ["h", undefined]],
  );
  assert.ok(has(service(result, "f"), "warning", "multiple_ports"));
  assert.equal(issue(service(result, "g"), "multiple_ports"), undefined);
});

test("collects informational notes", () => {
  const result = run(
    "  a:\n    build: .\n    depends_on: [b]\n    env_file: .env\n    environment:\n      NODE_ENV: production\n    healthcheck:\n      test: ['CMD', 'true']\n    restart: unless-stopped\n    deploy:\n      resources:\n        limits:\n          memory: 512M\n    labels:\n      - traefik.enable=true\n  b:\n    build: .\n",
  );
  for (const code of ["depends_on", "env_file", "environment", "healthcheck", "restart", "resources", "reverse_proxy_labels"]) {
    assert.ok(has(service(result, "a"), "info", code), code);
  }
  assert.equal(service(result, "b").issues.length, 0);
});

test("finds service-name hostnames in environment values", () => {
  const result = run(
    "  web:\n    build: .\n    environment:\n      - REDIS_HOST=cache\n      - DATABASE_URL=postgres://user:pw@db:5432/app\n      - API=http://worker:3000\n      - NOTE=the database is nice\n      - SELF=web:3000\n  worker:\n    build: .\n  db:\n    image: postgres:16\n  cache:\n    image: redis:7\n",
  );
  const hosts = service(result, "web").issues.filter((entry) => entry.code === "service_hostname");
  assert.deepEqual(
    hosts.map((entry) => [entry.params.host, entry.params.variable, entry.params.target]).sort(),
    [
      ["cache", "REDIS_HOST", "database"],
      ["db", "DATABASE_URL", "database"],
      ["worker", "API", "application"],
    ],
  );
  assert.ok(hosts.every((entry) => entry.severity === "info" && entry.service === "web"));
});

test("environment as a map with non-string values is handled", () => {
  const result = run("  web:\n    build: .\n    environment:\n      PORT: 3000\n      DEBUG: true\n      EMPTY:\n");
  assert.equal(result.ok, true);
});

test("extends, configs and secrets are warnings that cannot be analysed", () => {
  const result = run(
    "  a:\n    build: .\n    extends:\n      file: base.yml\n      service: base\n    secrets: [token]\n    configs: [conf]\n  b:\n    extends:\n      service: a\n",
  );
  const features = service(result, "a").issues.filter((entry) => entry.code === "unsupported_feature").map((entry) => entry.params.feature);
  assert.deepEqual(features.sort(), ["configs", "extends", "secrets"]);
  assert.equal(service(result, "b").kind, "unsupported");
  assert.ok(has(service(result, "b"), "warning", "unsupported_feature"));
  assert.equal(issue(service(result, "b"), "no_source"), undefined);
});

test("top-level include is a project-level warning", () => {
  const result = analyzeCompose("include:\n  - other.yml\nservices:\n  web:\n    build: .");
  assert.equal(result.ok, true);
  const entry = result.issues.find((item) => item.code === "unsupported_feature");
  assert.equal(entry.severity, "warning");
  assert.equal(entry.service, undefined);
  assert.equal(entry.params.feature, "include");
});

test("the top-level issue list contains every service issue", () => {
  const result = run("  web:\n    build: .\n    privileged: true\n  db:\n    image: postgres\n    restart: always\n");
  assert.equal(result.issues.length, service(result, "web").issues.length + service(result, "db").issues.length);
  assert.ok(result.issues.every((entry) => entry.service !== undefined));
});

test("prototype-looking names never pollute objects", () => {
  const result = analyzeCompose(
    'services:\n  __proto__:\n    build: .\n    privileged: true\n  constructor:\n    image: redis\n  web:\n    build: .\n    environment:\n      X: constructor:6379\n',
  );
  assert.equal(result.ok, true);
  assert.equal(({}).privileged, undefined);
  assert.equal(Object.prototype.privileged, undefined);
  const names = result.services.map((item) => item.name);
  assert.deepEqual(names, ["__proto__", "constructor", "web"]);
  assert.ok(has(service(result, "__proto__"), "blocker", "privileged"));
  assert.equal(service(result, "constructor").engine, "redis");
});

test("inherited properties are never read as service options", () => {
  const result = run("  a:\n    build: .\n    toString: nope\n");
  assert.deepEqual(service(result, "a").issues, []);
});

test("service entries that are not mappings are unsupported, not crashes", () => {
  const result = run("  a: null\n  b: just text\n  c:\n    build: .\n");
  assert.equal(service(result, "a").kind, "unsupported");
  assert.equal(service(result, "b").kind, "unsupported");
  assert.equal(service(result, "c").kind, "application");
});

test("does not mutate or depend on previous calls", () => {
  const text = compose("  web:\n    build: .\n    privileged: true\n");
  const first = analyzeCompose(text);
  const second = analyzeCompose(text);
  assert.deepEqual(first, second);
  assert.notEqual(first, second);
  const snapshot = JSON.stringify(first);
  analyzeCompose(compose("  other:\n    build: .\n"));
  assert.equal(JSON.stringify(first), snapshot);
});

test("never embeds prices or plan limits in results", () => {
  const result = run("  web:\n    build: .\n  db:\n    image: postgres\n");
  assert.doesNotMatch(JSON.stringify(result), /\$|€|₺|GB|vCPU/);
});

test("connection variable names match the ones the panel shows", async () => {
  const { readFile } = await import("node:fs/promises");
  const source = await readFile(new URL("../../app/clientarea/databases/connection-help.tsx", import.meta.url), "utf8");
  const result = analyzeCompose(compose("  a:\n    image: postgres\n  b:\n    image: mysql\n  c:\n    image: mongo\n  d:\n    image: redis\n"));
  assert.equal(result.ok, true);
  for (const item of result.services) {
    const pattern = new RegExp(`${item.engine.toUpperCase()}:\\{[^}]*variable:"${item.connectionVariable}"`);
    assert.match(source, pattern, item.engine);
  }
});
