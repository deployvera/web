import assert from "node:assert/strict";
import test from "node:test";
import {
  publicationFor,
  MAIN_ORIGIN,
  PANEL_ORIGIN,
  LANDING_ORIGIN,
} from "../../app/publication/publication.server.ts";
test("main domain serves public landing even with old prelaunch switches", () => {
  assert.equal(PANEL_ORIGIN, MAIN_ORIGIN);
  assert.equal(LANDING_ORIGIN, MAIN_ORIGIN);
  for (const path of ["/", "/tr", "/en", "/blog/example"]) {
    const p = publicationFor(new URL(MAIN_ORIGIN + path), true, true);
    assert.equal(p.comingSoon, false);
    assert.equal(p.noindex, false);
    assert.equal(p.destination, null);
  }
});
test("account pages stay on the main domain and remain unindexed", () => {
  for (const path of [
    "/clientarea",
    "/clientarea/deployments/x",
    "/login",
    "/register",
    "/tiramisu/audit",
  ]) {
    const p = publicationFor(new URL(MAIN_ORIGIN + path));
    assert.equal(p.noindex, true);
    assert.equal(p.destination, null);
  }
});
test("old panel and landing hosts preserve paths and intent on the main domain", () => {
  assert.equal(
    publicationFor(new URL("https://panel.deployvera.com/")).destination,
    MAIN_ORIGIN + "/clientarea",
  );
  assert.equal(
    publicationFor(
      new URL("https://panel.deployvera.com/clientarea?tab=services"),
    ).destination,
    MAIN_ORIGIN + "/clientarea?tab=services",
  );
  const old = publicationFor(new URL("https://landing.apps.deployvera.com/tr"));
  assert.equal(old.destination, MAIN_ORIGIN + "/tr");
  assert.equal(old.redirectStatus, 308);
  assert.equal(
    publicationFor(new URL("https://www.deployvera.com/")).destination,
    MAIN_ORIGIN + "/",
  );
});
test("reset links and router data redirects preserve token and discard framework query", () => {
  const p = publicationFor(
    new URL(
      "https://panel.deployvera.com/reset-password.data?token=fixture&_routes=root",
    ),
  );
  assert.equal(p.destination, MAIN_ORIGIN + "/reset-password?token=fixture");
  assert.equal(p.redirectStatus, 302);
});
test("health and infrastructure requests are not redirected", () => {
  for (const path of [
    "/api/health",
    "/robots.txt",
    "/sitemap.xml",
    "/llms.txt",
    "/__manifest",
  ])
    assert.equal(
      publicationFor(new URL("https://panel.deployvera.com" + path))
        .destination,
      null,
    );
});

test("dev and preview app hosts are always noindex, the main site and legacy hosts are not affected", () => {
  assert.equal(publicationFor(new URL("https://web-dev-123456.apps.deployvera.com/tr")).noindex, true);
  assert.equal(publicationFor(new URL("https://web-dev-123456.apps.deployvera.com/robots.txt")).noindex, true);
  assert.equal(publicationFor(new URL("https://deployvera.com/tr")).noindex, false);
  assert.equal(publicationFor(new URL("https://landing.apps.deployvera.com/")).noindex, false);
});
