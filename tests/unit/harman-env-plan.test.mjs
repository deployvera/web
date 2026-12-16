import assert from "node:assert/strict";
import test from "node:test";
import { classifyEnvName, generateSecret, normaliseRepoUrl, planEnv, projectNameFrom, sourceForUrl } from "../../app/clientarea/harman/env-plan.ts";

const kind = (name) => classifyEnvName(name)?.kind ?? null;

test("own secrets are generated, third-party keys are asked", () => {
  for (const name of ["JWT_SECRET", "SESSION_SECRET", "NEXTAUTH_SECRET", "SECRET_KEY_BASE", "POSTGRES_PASSWORD", "APP_KEY"]) assert.equal(kind(name), "generate", name);
  for (const name of ["STRIPE_SECRET_KEY", "OPENAI_API_KEY", "API_KEY", "GITHUB_CLIENT_SECRET", "SENTRY_DSN", "ADMIN_PASSWORD", "TELEGRAM_BOT_TOKEN", "SMTP_PASSWORD"]) assert.equal(kind(name), "ask", name);
});

test("platform-owned names are skipped and database URLs become a managed database", () => {
  assert.equal(kind("PORT"), null);
  assert.equal(kind("COOLIFY_FQDN"), null);
  assert.deepEqual(classifyEnvName("DATABASE_URL"), { name: "DATABASE_URL", kind: "database", engine: "POSTGRESQL" });
  assert.deepEqual(classifyEnvName("MONGODB_URI"), { name: "MONGODB_URI", kind: "database", engine: "MONGODB" });
  assert.deepEqual(classifyEnvName("NODE_ENV"), { name: "NODE_ENV", kind: "fixed", value: "production" });
});

test("only the first database URL is offered and duplicates are dropped", () => {
  const plan = planEnv(["DATABASE_URL", "MONGO_URL", "DATABASE_URL", "PORT"]);
  assert.deepEqual(plan.map((action) => action.kind), ["database", "ask"]);
});

test("secrets have 32 random bytes in the requested form", () => {
  const fixed = (bytes) => bytes.fill(255);
  assert.equal(generateSecret("hex", fixed), "f".repeat(64));
  assert.match(generateSecret("laravel", fixed), /^base64:[A-Za-z0-9+/]{43}=$/);
  assert.notEqual(generateSecret("hex"), generateSecret("hex"));
});

test("pasted addresses, sources and names", () => {
  assert.equal(normaliseRepoUrl(" codeberg.org/a/b "), "https://codeberg.org/a/b");
  assert.equal(normaliseRepoUrl("https://github.com/a/b"), "https://github.com/a/b");
  assert.equal(sourceForUrl("https://github.com/a/b", { github: true, gitlab: false }), "github");
  assert.equal(sourceForUrl("https://github.com/a/b", { github: false, gitlab: false }), "public");
  assert.equal(sourceForUrl("https://codeberg.org/a/b", { github: true, gitlab: true }), "public");
  assert.equal(projectNameFrom("https://github.com/Ali/My_App.git"), "my-app");
  assert.equal(projectNameFrom("https://github.com/a/"), "a");
});
