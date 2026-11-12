import test from "node:test";
import assert from "node:assert/strict";
import { addableEnvNames, appendEnvNames, emptyEnvNames } from "../../app/clientarea/deployments/new/env-names.ts";
import { parseDotenv } from "../../app/api/dotenv.ts";

test("adds only missing names, skips PORT and platform-reserved prefixes", () => {
  const names = ["PORT", "DATABASE_URL", "API_KEY", "COOLIFY_FQDN", "nixpacks_node_version", "DEPLOYVERA_X", "NODE_ENV"];
  assert.deepEqual(addableEnvNames(names, ""), ["DATABASE_URL", "API_KEY", "NODE_ENV"]);
  assert.deepEqual(addableEnvNames(names, "API_KEY=secret\n  export NODE_ENV = production"), ["DATABASE_URL"]);
});

test("appending never changes what the user typed and adds empty NAME= lines", () => {
  const typed = "API_KEY=abc123\n# note\nEXTRA=\"multi word\"";
  const { text, added } = appendEnvNames(typed, ["API_KEY", "DB_URL", "TOKEN"]);
  assert.ok(text.startsWith(typed));
  assert.equal(text, `${typed}\nDB_URL=\nTOKEN=\n`);
  assert.deepEqual(added, ["DB_URL", "TOKEN"]);
  assert.equal(appendEnvNames("", ["A", "B"]).text, "A=\nB=\n");
  assert.equal(appendEnvNames("A=1\n", ["B"]).text, "A=1\nB=\n");
  assert.equal(appendEnvNames("A=1\r\n", ["B"]).text, "A=1\r\nB=\n");
});

test("appended text is accepted by the wizard's own dotenv validation and has no duplicates", () => {
  const { text } = appendEnvNames("KEEP=1", ["KEEP", "A", "B", "A"]);
  const parsed = parseDotenv(text);
  assert.deepEqual(parsed.invalid, []);
  assert.deepEqual(parsed.vars.map((entry) => entry.key), ["KEEP", "A", "B"]);
  assert.deepEqual(parsed.vars.map((entry) => entry.value), ["1", "", ""]);
  // a second click adds nothing
  const again = appendEnvNames(text, ["KEEP", "A", "B"]);
  assert.equal(again.text, text);
  assert.deepEqual(again.added, []);
});

test("respects the API limits of 200 entries and 64KB", () => {
  const many = Array.from({ length: 300 }, (_, index) => `N${index}`);
  const { text, added } = appendEnvNames("", many);
  assert.equal(added.length, 200);
  assert.equal(parseDotenv(text).vars.length, 200);
  assert.deepEqual(appendEnvNames(text, many).added, []);
  const nearFull = `BIG=${"x".repeat(65_530)}`;
  assert.deepEqual(appendEnvNames(nearFull, ["A_LONG_NAME"]), { text: nearFull, added: [] });
});

test("names found in a multi-line value are only ever skipped, never duplicated", () => {
  const typed = 'KEY="line1\nINNER=2\nline3"';
  assert.deepEqual(addableEnvNames(["INNER", "OTHER"], typed), ["OTHER"]);
});

test("lists the variables that would be deployed with an empty value", () => {
  const { vars } = parseDotenv("A=1\nB=\nC=''\nD=\"\"\nexport F=x");
  assert.deepEqual(emptyEnvNames(vars), ["B", "C", "D"]);
  assert.deepEqual(emptyEnvNames([]), []);
});
