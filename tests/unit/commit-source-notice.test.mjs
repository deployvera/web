import test from "node:test";
import assert from "node:assert/strict";
import { sourceErrorNotice, sourceNoticeText, noticeProvider } from "../../app/clientarea/deployments/commit-source-notice.ts";

test("only actionable source errors offer the settings link", () => {
  assert.deepEqual(sourceErrorNotice("GIT_RECONNECT_REQUIRED"), { kind: "link", action: "reconnect" });
  assert.deepEqual(sourceErrorNotice("GIT_ACCESS_FORBIDDEN"), { kind: "link", action: "check" });
  assert.deepEqual(sourceErrorNotice("GIT_CONNECTION_UNAVAILABLE"), { kind: "link", action: "check" });
});

test("rate limits are a quiet note without a link", () => {
  assert.deepEqual(sourceErrorNotice("GIT_RATE_LIMITED"), { kind: "quiet" });
});

test("no source error (comparison unavailable by design) or unknown values show nothing extra", () => {
  for (const value of [null, undefined, "", "SOMETHING_NEW"]) assert.deepEqual(sourceErrorNotice(value), { kind: "none" });
});

test("every notice has all five languages and names the provider", () => {
  for (const key of ["reconnect", "check", "rateLimited"]) {
    const text = sourceNoticeText(key, "GITHUB");
    assert.deepEqual(Object.keys(text).sort(), ["de", "en", "fr", "tr", "zh"]);
    for (const value of Object.values(text)) assert.ok(value.length > 5);
  }
  assert.equal(sourceNoticeText("reconnect", "GITHUB").tr, "GitHub bağlantını yenile");
  assert.equal(sourceNoticeText("reconnect", "GITLAB").tr, "GitLab bağlantını yenile");
  assert.equal(sourceNoticeText("reconnect", "GITEA").tr, "Gitea bağlantını yenile");
  assert.equal(sourceNoticeText("reconnect", undefined).tr, "Git bağlantını yenile");
  assert.equal(sourceNoticeText("check", "GITHUB").tr, "Git bağlantısını kontrol et");
  assert.equal(sourceNoticeText("rateLimited", "GITHUB").tr, "GitHub geçici olarak istek sınırında; birazdan yeniden denenecek");
  assert.equal(sourceNoticeText("rateLimited", undefined).tr, "Git sağlayıcısı geçici olarak istek sınırında; birazdan yeniden denenecek");
});

test("public github.com sources are named GitHub; other public hosts stay generic", () => {
  assert.equal(noticeProvider("PUBLIC", "https://github.com/a/b"), "GITHUB");
  assert.equal(noticeProvider(undefined, "https://github.com/a/b"), "GITHUB");
  assert.equal(noticeProvider("PUBLIC", "https://gitlab.com/a/b"), null);
  assert.equal(noticeProvider("PUBLIC", "not a url"), null);
  assert.equal(noticeProvider("gitlab", "https://github.com/a/b"), "GITLAB");
});
