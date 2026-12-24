import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

test("Turkish inline translations do not contain Chinese text", () => {
  const visit = (directory) => {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      const path = join(directory, entry.name);
      if (entry.isDirectory()) visit(path);
      else if (/\.tsx?$/.test(path)) {
        const source = readFileSync(path, "utf8");
        for (const match of source.matchAll(/\btr:\s*"([^"\n]*)"/g)) {
          assert.doesNotMatch(match[1], /\p{Script=Han}/u, path);
        }
      }
    }
  };
  visit(fileURLToPath(new URL("../../app", import.meta.url)));
});
