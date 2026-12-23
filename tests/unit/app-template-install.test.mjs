import test from "node:test";
import assert from "node:assert/strict";
import { installableTemplate as baseInstallable, templateValues } from "../../app/clientarea/deployments/new/template-values.ts";
import { buildDeploymentPayload, initialValues } from "../../app/clientarea/deployments/new/form-values.ts";
// preview-credentials.tsx React yükler; kural (>=12 karakter, <=72 bayt) burada yeniden doğrulanır.
const previewCredentialIssue = (user, pw) => (/^[a-zA-Z0-9_.-]{3,40}$/.test(user) ? (pw.length < 12 ? "short" : new TextEncoder().encode(pw).length > 72 ? "long" : null) : "username");
const installableTemplate = (id) => baseInstallable(APP_TEMPLATES, id);
import { generatePreviewPassword } from "../../app/clientarea/deployments/preview-password.ts";
import { APP_TEMPLATES, SAMPLE_APP, SAMPLE_APP_COPY } from "../../app/data/app-templates.ts";

test("yalnız kurulabilir şablon kimlikleri kabul edilir", () => {
  assert.equal(installableTemplate("n8n")?.id, "n8n");
  assert.equal(installableTemplate("coolify"), undefined);
  assert.equal(installableTemplate("https://evil.example/x"), undefined);
  assert.equal(installableTemplate(null), undefined);
});

test("n8n şablonu önizleme parolasıyla korumalı başlar ve 5 dilde not taşır", () => {
  const n8n = installableTemplate("n8n");
  const payload = buildDeploymentPayload(initialValues({ serviceId: "s1", name: "n8n", ...templateValues(n8n, generatePreviewPassword()) }), []);
  assert.equal(payload.repoUrl, n8n.repoUrl);
  assert.equal(payload.port, 5678);
  assert.equal(payload.previewAuth.enabled, true);
  assert.equal(previewCredentialIssue(payload.previewAuth.username, payload.previewAuth.password), null);
  for (const note of [n8n.ownerNote, n8n.dataWarning]) for (const lang of ["tr", "en", "de", "fr", "zh"]) assert.ok(note[lang]);
});

test("verilen parola payload'a aynen geçer, korumasız şablonda previewAuth yoktur", () => {
  const n8n = installableTemplate("n8n");
  const withPassword = buildDeploymentPayload(initialValues({ ...templateValues(n8n, "Sabit-parola-123456") }), []);
  assert.equal(withPassword.previewAuth.password, "Sabit-parola-123456");
  const plain = buildDeploymentPayload(initialValues({ ...templateValues({ ...n8n, previewProtected: false }, "x") }), []);
  assert.equal(plain.previewAuth, undefined);
});

test("bot şablonları deployvera deposundan, 3000 portunda, korumasız ve 5 dilde notla kurulur", () => {
  for (const id of ["whatsapp-bot", "mcp-server", "voice-webhook"]) {
    const template = installableTemplate(id);
    assert.equal(template?.id, id);
    assert.equal(template.repoUrl, `https://github.com/deployvera/deployvera-template-${id}`);
    const payload = buildDeploymentPayload(initialValues({ serviceId: "s1", name: id, ...templateValues(template, "x") }), []);
    assert.equal(payload.port, 3000);
    assert.equal(payload.previewAuth, undefined);
    for (const lang of ["tr", "en", "de", "fr", "zh"]) assert.ok(template.ownerNote[lang] && template.tagline[lang]);
  }
});

test("üretilen parolalar geçerli ve her çağrıda farklı", () => {
  const a = generatePreviewPassword(), b = generatePreviewPassword();
  assert.notEqual(a, b);
  assert.equal(previewCredentialIssue("preview", a), null);
  assert.ok(APP_TEMPLATES.every((x) => !x.available || x.repoUrl));
});

test("örnek uygulama ücretsiz pakette de geçerli, ayarsız bir istek üretir", () => {
  const payload = buildDeploymentPayload(initialValues({ serviceId: "s1", name: SAMPLE_APP.id, ...templateValues(SAMPLE_APP, "") }), []);
  assert.equal(payload.repoUrl, "https://github.com/deployvera/hello-deployvera");
  assert.equal(payload.port, 3000);
  // Ücretsiz paket önizleme parolasını ve otomatik dağıtımı reddeder.
  assert.equal(payload.previewAuth, undefined);
  assert.equal(payload.autoDeploy, undefined);
  for (const text of Object.values(SAMPLE_APP_COPY)) for (const lang of ["tr", "en", "de", "fr", "zh"]) assert.ok(text[lang]);
});
