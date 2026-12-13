import test from "node:test";
import assert from "node:assert/strict";
import { isQuietBackgroundError } from "../../app/api/quiet-errors.ts";

test("expected access codes are quiet for background reads", () => {
  for (const code of ["ADMIN_UNLOCK_REQUIRED", "ACCOUNT_REAUTH_REQUIRED", "GITHUB_REPO_FORBIDDEN", "PAT_SCOPE_MISSING", "NO_SESSION"])
    assert.equal(isQuietBackgroundError({ code }), true, code);
});
test("real failures and missing codes are not quiet", () => {
  for (const code of ["COOLIFY_UNAVAILABLE", "INTERNAL_ERROR", "GITHUB_UNAVAILABLE", "WRONG_PASSWORD", "MFA_INVALID", ""])
    assert.equal(isQuietBackgroundError({ code }), false, code);
  assert.equal(isQuietBackgroundError(null), false);
  assert.equal(isQuietBackgroundError({}), false);
});
