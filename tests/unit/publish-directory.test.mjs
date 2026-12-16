import test from "node:test";
import assert from "node:assert/strict";
import { publishDirectoryProblem } from "../../app/clientarea/deployments/publish-directory.ts";

test("accepts build output and plain-HTML folders the API accepts", () => {
  for (const value of ["", "/dist", "dist", "/public", "/public/", "/build/client", "/.output/public"]) {
    assert.equal(publishDirectoryProblem(value), null, value);
  }
});

test("flags the repository root so plain-HTML users get folder guidance", () => {
  for (const value of ["/", "//", ".", "/.", "./", "/./", " / "]) {
    assert.equal(publishDirectoryProblem(value), "root", value);
  }
});

test("flags other paths the API rejects", () => {
  for (const value of ["/..", "/a/../b", "/public/.", "/public dir", "/public;rm", `/${"a".repeat(200)}`]) {
    assert.equal(publishDirectoryProblem(value), "invalid", value);
  }
});

test("public repositories may publish the repository root", () => {
  for (const value of ["/", ".", "/./"]) assert.equal(publishDirectoryProblem(value, { allowRoot: true }), null, value);
  assert.equal(publishDirectoryProblem("/..", { allowRoot: true }), "invalid");
});
