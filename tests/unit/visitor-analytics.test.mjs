import assert from "node:assert/strict";
import test from "node:test";
import {
  isPublicPath,
  loadSessionRecorder,
  loadVisitorAnalytics,
  recorderEligible,
  recordingAllowed,
  umamiBeforeSend,
  UMAMI_RECORDER_URL,
  UMAMI_SCRIPT_URL,
  UMAMI_WEBSITE_ID,
} from "../../app/marketing/visitor-analytics.ts";

test("public marketing, blog and docs pages are counted", () => {
  for (const path of ["/", "/tr", "/en/docker-hosting", "/tr/vercel-alternatifi", "/blog/deploy-nodejs-with-docker", "/docs/tr/overview", "/clientarea-guide"]) {
    assert.equal(isPublicPath(path), true, path);
  }
});

test("panel, admin, auth, approval and token pages are never counted, whatever the letter case", () => {
  for (const path of [
    "/clientarea", "/clientarea/services", "/ClientArea/invoices/1/pay",
    "/tiramisu", "/tiramisu/approve/apr_x", "/login", "/register", "/verify-otp",
    "/forgot-password", "/reset-password", "/unsubscribe", "/newsletter/confirm",
    "/oauth/authorize", "/approve/apr_abc", "/api/health",
  ]) {
    assert.equal(isPublicPath(path), false, path);
  }
});

test("beforeSend drops private pages even when the url carries a query or full origin", () => {
  const send = (url) => umamiBeforeSend("event", { website: UMAMI_WEBSITE_ID, url });
  assert.equal(send("/reset-password?token=secret"), null);
  assert.equal(send("https://deployvera.com/clientarea/services"), null);
  assert.equal(send("not a url at all %%%"), null);
  const kept = send("/tr/docker-hosting");
  assert.equal(kept.url, "/tr/docker-hosting");
});

function fakeDocument() {
  const appended = [];
  const doc = {
    appended,
    createElement(tag) {
      const attrs = {};
      return { tag, attrs, setAttribute(name, value) { attrs[name] = String(value); } };
    },
    querySelector(selector) {
      return appended.find((el) => selector.includes(el.attrs.src)) ?? null;
    },
    head: { appendChild(el) { appended.push(el); } },
  };
  return doc;
}

test("the tracker is added once, cookie-free settings included, with a before-send guard", () => {
  const doc = fakeDocument();
  const win = {};
  loadVisitorAnalytics(doc, win);
  loadVisitorAnalytics(doc, win);
  assert.equal(doc.appended.length, 1);
  const script = doc.appended[0];
  assert.equal(script.tag, "script");
  assert.equal(script.attrs.src, UMAMI_SCRIPT_URL);
  assert.equal(script.attrs["data-website-id"], UMAMI_WEBSITE_ID);
  assert.equal(script.attrs["data-domains"], "deployvera.com");
  assert.equal(script.attrs["data-exclude-search"], "true");
  assert.equal(script.attrs["data-exclude-hash"], "true");
  assert.equal(typeof win[script.attrs["data-before-send"]], "function");
});

test("session recording (heatmaps/replays) needs explicit measurement consent", () => {
  assert.equal(recordingAllowed("accepted"), true);
  for (const choice of [null, "necessary", "rejected"]) assert.equal(recordingAllowed(choice), false, String(choice));
});

test("the session recorder script is added once with the site id", () => {
  const doc = fakeDocument();
  loadSessionRecorder(doc);
  loadSessionRecorder(doc);
  assert.equal(doc.appended.length, 1);
  assert.equal(doc.appended[0].attrs.src, UMAMI_RECORDER_URL);
  assert.equal(doc.appended[0].attrs["data-website-id"], UMAMI_WEBSITE_ID);
});

test("recording starts only on deployvera.com public pages with consent", () => {
  assert.equal(recorderEligible({ hostname: "deployvera.com", pathname: "/tr", choice: "accepted" }), true);
  assert.equal(recorderEligible({ hostname: "deployvera.com", pathname: "/clientarea/services", choice: "accepted" }), false);
  assert.equal(recorderEligible({ hostname: "panel.deployvera.com", pathname: "/", choice: "accepted" }), false);
  assert.equal(recorderEligible({ hostname: "deployvera.com", pathname: "/tr", choice: null }), false);
});
