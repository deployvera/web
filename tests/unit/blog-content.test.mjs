import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import { BLOG_EN_SLUGS } from "../../app/company/blog-paths.ts";
import { RELATED_POSTS } from "../../app/company/blog/related.ts";
import { planFit } from "../../app/company/blog/plan-fit.ts";

test("every post has a cover and two related posts that exist and are not itself", () => {
  const slugs = Object.keys(BLOG_EN_SLUGS);
  assert.deepEqual(Object.keys(RELATED_POSTS).sort(), [...slugs].sort());
  for (const slug of slugs) {
    assert.ok(existsSync(`public/content/blog/${slug}-cover.webp`), slug);
    assert.equal(new Set(RELATED_POSTS[slug]).size, 2);
    for (const other of RELATED_POSTS[slug]) assert.ok(other !== slug && slugs.includes(other), `${slug} -> ${other}`);
  }
});

test("plan fit reports the limit that is missed", () => {
  const need = { memoryMb: 400, apps: 2 };
  assert.equal(planFit({ memory_mb: 512, app_quota: 1 }, need), "apps");
  assert.equal(planFit({ memory_mb: 256, app_quota: 3 }, need), "memory");
  assert.equal(planFit({ memory_mb: 2048, app_quota: 3 }, need), "fits");
});
