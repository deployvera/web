import assert from "node:assert/strict";
import test from "node:test";
import { BLOG_EN_SLUGS, blogCounterpartPath, blogIndexPath, blogPostAlternates, blogPostPath } from "../../app/company/blog-paths.ts";

test("English slugs are English and unique; every Turkish slug has one", () => {
  const english = Object.values(BLOG_EN_SLUGS);
  assert.equal(new Set(english).size, english.length);
  assert.equal(BLOG_EN_SLUGS["docker-projesi-nasil-yayinlanir"], "deploy-docker-project-from-github");
  for (const [tr, en] of Object.entries(BLOG_EN_SLUGS)) assert.notEqual(tr, en);
});

test("tr has its own prefix; every other language shares the English URL", () => {
  const post = { slug: "nodejs-docker-ile-yayinlama" };
  assert.equal(blogPostPath(post, "tr"), "/tr/blog/nodejs-docker-ile-yayinlama");
  for (const lang of ["en", "de", "fr", "zh"]) assert.equal(blogPostPath(post, lang), "/blog/deploy-nodejs-with-docker");
  assert.equal(blogIndexPath("tr"), "/tr/blog");
  assert.equal(blogIndexPath("fr"), "/blog");
  assert.deepEqual(blogPostAlternates(post).map((a) => a.hrefLang), ["tr", "en", "x-default"]);
});

test("language switcher maps a blog URL to its counterpart", () => {
  assert.equal(blogCounterpartPath("/blog/deploy-nodejs-with-docker", "tr"), "/tr/blog/nodejs-docker-ile-yayinlama");
  assert.equal(blogCounterpartPath("/tr/blog/nodejs-docker-ile-yayinlama", "de"), "/blog/deploy-nodejs-with-docker");
  assert.equal(blogCounterpartPath("/blog", "tr"), "/tr/blog");
  assert.equal(blogCounterpartPath("/tr/blog", "en"), "/blog");
  assert.equal(blogCounterpartPath("/blog/unknown", "tr"), null);
  assert.equal(blogCounterpartPath("/docker", "tr"), null);
});
