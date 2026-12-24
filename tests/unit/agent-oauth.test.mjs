import assert from "node:assert/strict";
import test from "node:test";
import { safeClientPath, withNext } from "../../app/auth/next-path.ts";
import { publicationFor } from "../../app/publication/publication.server.ts";
import * as o from "../../app/oauth/oauth.ts";

test("return paths: only /clientarea, /oauth/authorize and /approve/apr_* survive", () => {
  const authorize = "/oauth/authorize?response_type=code&client_id=https%3A%2F%2Fapp.example%2Fc.json&redirect_uri=cursor%3A%2F%2Fcb&state=a%2Bb&scope=read+deploy&code_challenge=x&code_challenge_method=S256&resource=https%3A%2F%2Fmcp.deployvera.com%2Fmcp";
  assert.equal(safeClientPath(authorize), authorize);
  assert.equal(safeClientPath("/approve/apr_AbC-123_x"), "/approve/apr_AbC-123_x");
  assert.equal(safeClientPath("/clientarea/settings#two-factor"), "/clientarea/settings#two-factor");
  for (const bad of [
    "/oauth/authorizeX", "/oauth/authorize/../login", "/oauth/%61uthorize", "/oauth/authorize\\x", "//evil.com/oauth/authorize",
    "https://evil.com/approve/apr_1", "/approve/", "/approve/abc", "/approve/apr_", "/approve/apr_x/extra", "/approve/apr_x/../../login",
    "/approve/apr_%2e%2e", "/oauth/token", "/login", "", null, undefined, "/oauth/authorize\n",
  ]) assert.equal(safeClientPath(bad), "/clientarea", String(bad));
});

test("agent routes are noindex account pages", () => {
  for (const path of ["/oauth/authorize", "/approve/apr_123"]) {
    const p = publicationFor(new URL(`https://deployvera.com${path}?a=1`));
    assert.equal(p.noindex, true);
    assert.equal(p.panel, true);
  }
  assert.equal(publicationFor(new URL("https://deployvera.com/oauth")).noindex, false);
});

test("scope mapping always keeps read and follows API order", () => {
  assert.deepEqual(o.buildGrantScopes({ deploy: false, env: false }), ["read"]);
  assert.deepEqual(o.buildGrantScopes({ deploy: true, env: false }), ["read", "deploy"]);
  assert.deepEqual(o.buildGrantScopes({ deploy: true, env: true }), ["read", "deploy", "env"]);
  assert.deepEqual(o.requestedScopes("env bogus read"), ["read", "env"]);
  assert.deepEqual(o.initialScopeChoice(null), { deploy: true, env: false });
  assert.deepEqual(o.initialScopeChoice("read"), { deploy: false, env: false });
  assert.deepEqual(o.initialScopeChoice("read deploy env"), { deploy: true, env: true });
  // İstemcinin istemediği yetki seçilemez (API fazlasını INVALID_SCOPE ile reddeder).
  assert.deepEqual(o.offeredScopes("read deploy"), { deploy: true, env: false });
  assert.deepEqual(o.offeredScopes("read"), { deploy: false, env: false });
  assert.deepEqual(o.offeredScopes("read deploy env"), { deploy: true, env: true });
  assert.deepEqual(o.offeredScopes(null), { deploy: true, env: true });
});

test("consent body keeps original params and sends the chosen scopes array", () => {
  const q = new URLSearchParams("client_id=c&scope=read+env&state=s");
  const body = o.consentBody(q, { scopes: ["read", "deploy"], days: 30, requireDeployApproval: true });
  assert.deepEqual(body, { client_id: "c", scope: "read env", state: "s", scopes: ["read", "deploy"], expiresInDays: 30, requireDeployApproval: true });
  assert.deepEqual(o.denyBody(q), { client_id: "c", scope: "read env", state: "s" });
});

test("redirect target refuses script, data and remote plain http", () => {
  assert.equal(o.safeRedirectTarget("https://app.example/cb?code=1"), "https://app.example/cb?code=1");
  assert.equal(o.safeRedirectTarget("cursor://anysphere/cb?code=1"), "cursor://anysphere/cb?code=1");
  assert.equal(o.safeRedirectTarget("http://127.0.0.1:8080/cb?code=1"), "http://127.0.0.1:8080/cb?code=1");
  for (const bad of ["javascript:alert(1)", "data:text/html,x", "http://evil.com/cb", "file:///etc/passwd", "", "not a url", null, 5]) assert.equal(o.safeRedirectTarget(bad), null, String(bad));
});

test("error codes map to copy keys that exist in every locale", () => {
  const codes = ["ADMIN_MFA_REQUIRED", "INVALID_CLIENT", "INVALID_REDIRECT_URI", "INVALID_SCOPE", "INVALID_RESOURCE", "INVALID_TARGET", "GRANT_LIMIT", "APPROVAL_NOT_PENDING", "INVALID_REQUEST", "REAUTH_INVALID", "RATE_LIMITED", "NETWORK", "WHATEVER"];
  for (const lang of ["tr", "en", "de", "fr", "zh"]) {
    assert.deepEqual(Object.keys(o.oauthCopy[lang]).sort(), Object.keys(o.oauthCopy.tr).sort(), lang);
    for (const code of codes) assert.ok(o.oauthCopy[lang][o.oauthErrorKey(code)], `${lang}/${code}`);
    assert.ok(o.oauthCopy[lang][o.oauthErrorKey(undefined, 404)]);
  }
  assert.equal(o.oauthErrorKey("ADMIN_MFA_REQUIRED"), "err_ADMIN_MFA_REQUIRED");
  assert.equal(o.oauthErrorKey(undefined, 404), "err_DISABLED");
  assert.equal(o.oauthErrorKey("WHATEVER", 500), "err_generic");
});

test("countdown is mm:ss and never negative", () => {
  assert.equal(o.formatCountdown(600000), "10:00");
  assert.equal(o.formatCountdown(61000), "01:01");
  assert.equal(o.formatCountdown(59001), "01:00");
  assert.equal(o.formatCountdown(0), "00:00");
  assert.equal(o.formatCountdown(-5000), "00:00");
  assert.equal(o.formatCountdown(Number.NaN), "00:00");
});

test("approval state folds status and expiry", () => {
  const now = Date.parse("2026-11-15T10:00:00Z");
  const future = "2026-11-15T10:05:00Z";
  const past = "2026-11-15T09:59:00Z";
  assert.equal(o.approvalState("pending", future, now), "pending");
  assert.equal(o.approvalState("pending", past, now), "expired");
  assert.equal(o.approvalState("approved", future, now), "approved");
  assert.equal(o.approvalState("denied", past, now), "denied");
  assert.equal(o.approvalState("used", future, now), "used");
  assert.equal(o.approvalState("expired", future, now), "expired");
  assert.equal(o.approvalState("mystery", future, now), "expired");
});

test("action descriptions", () => {
  const c = o.oauthCopy.tr;
  assert.equal(o.actionKind("env_delete"), "envDelete");
  assert.equal(o.actionKind("rollback"), "rollback");
  assert.equal(o.actionKind("commit-deploy"), "commitDeploy");
  assert.equal(o.actionKind("deploy"), "deploy");
  assert.equal(o.describeAction({ kind: "env_delete", detail: "DATABASE_URL değişkeni silinecek" }, c), "DATABASE_URL değişkeni silinecek");
  assert.equal(o.describeAction({ kind: "env_delete" }, c), "Ortam değişkeni silinecek");
  assert.equal(o.actionLabel({ kind: "rollback", detail: "x" }, c), "Önceki sürüme geri dönülecek");
  assert.equal(o.describeAction({ kind: "rollback", detail: "Build 5e9c480c sürümüne geri dönülecek" }, c), "Build 5e9c480c sürümüne geri dönülecek");
  assert.equal(o.describeAction({ kind: "zzz" }, c), "zzz");
  assert.equal(o.describeAction(undefined, c), c.act_other);
});

test("knownClientHost recognises only exact known client families", () => {
  const cases = {
    "https://claude.ai/api/mcp/auth_callback": "Claude",
    "https://www.claude.ai/cb": "Claude",
    "https://chatgpt.com/connector_platform_oauth_redirect": "ChatGPT",
    "https://platform.openai.com/cb": "ChatGPT",
    "cursor://anysphere.cursor-retrieval/oauth/callback": "Cursor",
    "vscode://ms-vscode.mcp/cb": "VS Code",
    "vscode-insiders://x/cb": "VS Code",
    "http://127.0.0.1:33418/callback": "local",
    "http://localhost:8080/cb": "local",
    "http://[::1]:9000/cb": "local",
  };
  for (const [uri, label] of Object.entries(cases)) assert.equal(o.knownClientHost(uri), label, uri);
  for (const bad of [
    "https://claude.ai.evil.com/cb", "https://evil.com/claude.ai", "https://evilclaude.ai/cb", "https://claude.ai@evil.com/cb",
    "http://claude.ai/cb", "http://chatgpt.com/cb", "https://chatgpt.com.evil.com/", "https://notopenai.com/",
    "http://127.0.0.1.evil.com/cb", "https://127.0.0.1:8080/cb", "http://localhost.evil.com/", "ftp://localhost/",
    "javascript:alert(1)", "", "not a url", null, undefined, 42,
  ]) assert.equal(o.knownClientHost(bad), null, String(bad));
});

test("consent warning copy exists in every locale", () => {
  for (const lang of ["tr", "en", "de", "fr", "zh"]) {
    for (const key of ["localApp", "viaApp", "unknownTitle", "unknownWarn", "unknownAck", "unverifiedKnownNote"]) assert.ok(o.oauthCopy[lang][key], `${lang}/${key}`);
    assert.ok(o.oauthCopy[lang].viaApp.includes("{app}"), lang);
  }
});

test("new agent actions map to their own kinds before the substring checks", () => {
  assert.equal(o.actionKind("create_project"), "createProject");
  assert.equal(o.actionKind("set_domain"), "setDomain");
  assert.equal(o.actionKind("remove_domain"), "removeDomain");
  assert.equal(o.actionKind("delete_env"), "envDelete");
  assert.equal(o.actionKind("deploy_commit"), "commitDeploy");
  assert.equal(o.actionKind("something_new"), "other");
});

test("new agent actions have a label in every locale and tr/en wording", () => {
  assert.equal(o.actionLabel({ kind: "create_project" }, o.oauthCopy.tr), "Yeni proje oluşturulacak");
  assert.equal(o.actionLabel({ kind: "set_domain" }, o.oauthCopy.tr), "Alan adı bağlanacak");
  assert.equal(o.actionLabel({ kind: "remove_domain" }, o.oauthCopy.tr), "Alan adı kaldırılacak");
  assert.equal(o.actionLabel({ kind: "create_project" }, o.oauthCopy.en), "Create a new project");
  assert.equal(o.actionLabel({ kind: "set_domain" }, o.oauthCopy.en), "Attach a custom domain");
  assert.equal(o.actionLabel({ kind: "remove_domain" }, o.oauthCopy.en), "Remove the custom domain");
  for (const lang of ["tr", "en", "de", "fr", "zh"]) {
    for (const key of ["act_createProject", "act_setDomain", "act_removeDomain", "service", "repository", "branch", "domain", "scopeDeployHelp"]) assert.ok(o.oauthCopy[lang][key], `${lang}/${key}`);
  }
});

test("approval rows: create_project shows service, repo and branch; domain actions show the domain", () => {
  const tr = o.oauthCopy.tr;
  assert.deepEqual(
    o.approvalRows({ kind: "create_project", projectName: "Starter", repoUrl: "https://github.com/acme/api", branch: "main" }, tr).map((r) => [r.label, r.value]),
    [["Hizmet", "Starter"], ["Depo", "https://github.com/acme/api"], ["Dal", "main"]],
  );
  assert.deepEqual(
    o.approvalRows({ kind: "set_domain", projectName: "shop", domain: "shop.example.com" }, tr).map((r) => [r.label, r.value]),
    [["Proje", "shop"], ["Alan adı", "shop.example.com"]],
  );
  assert.deepEqual(o.approvalRows({ kind: "remove_domain", projectName: "shop", domain: "shop.example.com" }, o.oauthCopy.en).map((r) => r.label), ["Project", "Domain"]);
  assert.deepEqual(o.approvalRows({ kind: "rollback", projectName: "shop", domain: "x.com", repoUrl: "https://x" }, tr).map((r) => r.key), ["project"]);
  assert.deepEqual(o.approvalRows(undefined, tr), []);
});

test("account email is masked: two local chars kept, domain visible", () => {
  assert.equal(o.maskAccountEmail("yusuf@example.com"), "yu***@example.com");
  assert.equal(o.maskAccountEmail("ab@x.io"), "a***@x.io");
  assert.equal(o.maskAccountEmail("a@x.io"), "a***@x.io");
  assert.equal(o.maskAccountEmail("  first.last@sub.example.org "), "fi***@sub.example.org");
  for (const bad of ["", "nobody", "@x.io", "x@", null, undefined]) assert.equal(o.maskAccountEmail(bad), "", String(bad));
  assert.ok(!o.maskAccountEmail("yusuf@example.com").includes("yusuf"));
});

test("account switch copy: every locale has the placeholders, fillCopy replaces only known keys", () => {
  for (const lang of ["tr", "en", "de", "fr", "zh"]) {
    for (const key of ["signedInAs", "switchAccount", "notFoundAccount", "changeAccount"]) assert.ok(o.oauthCopy[lang][key], `${lang}/${key}`);
    assert.ok(o.oauthCopy[lang].signedInAs.includes("{email}"), lang);
    assert.ok(o.oauthCopy[lang].notFoundAccount.includes("{email}"), lang);
  }
  assert.equal(o.fillCopy(o.oauthCopy.tr.notFoundAccount, { email: "yu***@x.io" }),
    "Şu an yu***@x.io hesabıyla giriş yaptınız; bu onay başka bir hesaba ait olabilir.");
  assert.equal(o.fillCopy("{email} {other}", { email: "a" }), "a {other}");
});

test("switch-account return path survives login: authorize query and approval id are kept, nothing else", () => {
  const authorize = "/oauth/authorize?response_type=code&client_id=https%3A%2F%2Fclaude.ai%2Foauth%2Fmcp-oauth-client-metadata&redirect_uri=https%3A%2F%2Fclaude.ai%2Fapi%2Fmcp%2Fauth_callback&state=s&code_challenge=x&code_challenge_method=S256";
  const login = withNext("/login", authorize);
  assert.equal(new URL(login, "https://deployvera.com").searchParams.get("next"), authorize);
  assert.equal(new URL(withNext("/login", "/approve/apr_abc"), "https://deployvera.com").searchParams.get("next"), "/approve/apr_abc");
  assert.equal(new URL(withNext("/login", "https://evil.example/x"), "https://deployvera.com").searchParams.get("next"), "/clientarea");
});

test("verified client domain: only an explicit API verdict with a plain host", () => {
  assert.equal(o.verifiedDomainOf({ verified: true, verified_domain: "claude.ai" }), "claude.ai");
  assert.equal(o.verifiedDomainOf({ verified: false, verified_domain: "claude.ai" }), null);
  assert.equal(o.verifiedDomainOf({ verified: true }), null);
  assert.equal(o.verifiedDomainOf({ verified: true, verified_domain: "claude.ai/<script>" }), null);
  assert.equal(o.verifiedDomainOf(null), null);
  for (const lang of ["tr", "en", "de", "fr", "zh"]) {
    for (const key of ["verifiedBadge", "verifiedNote"]) assert.ok(o.oauthCopy[lang][key].includes("{host}"), `${lang}/${key}`);
  }
});
