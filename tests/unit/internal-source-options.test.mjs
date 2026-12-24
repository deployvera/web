import test from "node:test";
import assert from "node:assert/strict";
import { INTERNAL_PUBLIC_HINT, INTERNAL_PUBLIC_LABEL, sourceOptions } from "../../app/clientarea/deployments/new/source-options.ts";

const names = (input) => sourceOptions(input).map((option) => option.source);
const base = { github: undefined, gitlab: undefined, giteaAvailable: false };

test("production keeps the four fixed tabs, Gitea only when permitted", () => {
  assert.deepEqual(names({ ...base, internal: false }), ["github", "gitlab", "public"]);
  assert.deepEqual(names({ ...base, internal: false, giteaAvailable: true }), ["github", "gitlab", "gitea", "public"]);
});

test("Internal offers public URL and Gitea without GitHub or GitLab when they are not configured", () => {
  assert.deepEqual(
    names({ internal: true, github: { configured: false, connected: false }, gitlab: { configured: false, connected: false }, giteaAvailable: true }),
    ["public", "gitea"],
  );
  assert.deepEqual(names({ ...base, internal: true }), ["public"], "nothing is offered before the status loads");
});

test("Internal keeps a configured or already connected provider", () => {
  assert.deepEqual(names({ internal: true, github: { configured: true }, gitlab: { configured: false, connected: true }, giteaAvailable: true }), ["public", "github", "gitlab", "gitea"]);
});

test("Internal public option copy exists in all five locales without brand or price text", () => {
  for (const copy of [INTERNAL_PUBLIC_LABEL, INTERNAL_PUBLIC_HINT]) {
    for (const lang of ["tr", "en", "de", "fr", "zh"]) {
      assert.ok(copy[lang]?.length > 5, lang);
      assert.ok(!/deployvera|veyra|\bvera\b|₺|\$|€|trial|deneme|ücret/i.test(copy[lang]), `${lang}: ${copy[lang]}`);
    }
  }
  assert.match(INTERNAL_PUBLIC_LABEL.tr, /Herkese açık depo \(URL\)/);
});
