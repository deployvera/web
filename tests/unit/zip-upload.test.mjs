import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";
import { zipFileProblem, zipSuggestedName } from "../../app/api/zip-file.ts";
import { buildDeploymentPayload, initialValues, isSourceReady } from "../../app/clientarea/deployments/new/form-values.ts";
import { sourceOptions } from "../../app/clientarea/deployments/new/source-options.ts";
import { wizardDe, wizardEn, wizardFr, wizardTr, wizardZh } from "../../app/i18n/translations-wizard.ts";

const errorsSource = readFileSync(new URL("../../app/api/errors.ts", import.meta.url), "utf8")
  .replace('import { HostingApiError } from "./client";', 'export class HostingApiError extends Error { constructor(code, httpStatus) { super(); this.code = code; this.httpStatus = httpStatus; } }');
const { apiMessage, HostingApiError } = await import(`data:text/javascript;base64,${Buffer.from(
  ts.transpileModule(errorsSource, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText,
).toString("base64")}`);

const names = (input) => sourceOptions(input).map((option) => option.source);
const base = { internal: false, github: undefined, gitlab: undefined, giteaAvailable: false };

test("ZIP option is hidden unless the API enables it, and never changes the other tabs", () => {
  assert.deepEqual(names(base), ["github", "gitlab", "public"]);
  assert.deepEqual(names({ ...base, zipAvailable: false }), ["github", "gitlab", "public"]);
  assert.deepEqual(names({ ...base, zipAvailable: true }), ["github", "gitlab", "zip", "public"]);
  assert.deepEqual(names({ ...base, internal: true, zipAvailable: true }), ["public", "zip"]);
});

test("a ZIP source is ready only with a finished upload address", () => {
  const id = "0f8fad5b-d9cb-469f-a165-70867728950e";
  assert.equal(isSourceReady("zip", `zip://${id}`), true);
  assert.equal(isSourceReady("zip", `  zip://${id} `), true);
  assert.equal(isSourceReady("zip", ""), false);
  assert.equal(isSourceReady("zip", "https://github.com/a/b"), false);
  assert.equal(isSourceReady("zip", "zip://../../etc"), false);
  assert.equal(isSourceReady("public", `zip://${id}`), false, "a typed zip:// address is not a repository URL");
  assert.equal(isSourceReady("github", "https://github.com/a/b"), true);
});

test("ZIP payload sends source zip, the upload address and no branch or auto-deploy", () => {
  const id = "0f8fad5b-d9cb-469f-a165-70867728950e";
  const body = buildDeploymentPayload(initialValues({ source: "zip", repoUrl: `zip://${id}`, branch: "main", name: "  site " , autoDeploy: true }), []);
  assert.equal(body.source, "zip");
  assert.equal(body.repoUrl, `zip://${id}`);
  assert.equal(body.branch, undefined);
  assert.equal("autoDeploy" in body, false);
  assert.equal(body.name, "site");
});

test("client-side file check: extension, empty and size limit", () => {
  const limit = { maxUploadBytes: 50 * 1024 * 1024 };
  assert.equal(zipFileProblem({ name: "site.zip", size: 1000 }, limit), null);
  assert.equal(zipFileProblem({ name: "SITE.ZIP", size: 1000 }, limit), null);
  for (const name of ["site.tar", "site.tgz", "site.tar.gz", "SITE.TAR.GZ"]) assert.equal(zipFileProblem({ name, size: 1000 }, limit), null, name);
  for (const name of ["site.tar.bz2", "site.tar.gz.exe", "site.gz", "site.rar", "site"]) assert.equal(zipFileProblem({ name, size: 1000 }, limit), "ZIP_NOT_ZIP", name);
  assert.equal(zipFileProblem({ name: "site.zip.exe", size: 1000 }, limit), "ZIP_NOT_ZIP");
  assert.equal(zipFileProblem({ name: "site.zip", size: 0 }, limit), "ZIP_NOT_ZIP");
  assert.equal(zipFileProblem({ name: "site.zip", size: limit.maxUploadBytes + 1 }, limit), "ZIP_TOO_LARGE");
  assert.equal(zipFileProblem({ name: "site.zip", size: limit.maxUploadBytes }, limit), null);
  assert.equal(zipFileProblem({ name: "site.zip", size: 10 ** 12 }, {}), null, "the server stays authoritative when limits are unknown");
});

test("suggested project name comes from the file name without the extension", () => {
  assert.equal(zipSuggestedName("my-site.zip"), "my-site");
  assert.equal(zipSuggestedName("my-site.tar.gz"), "my-site");
  assert.equal(zipSuggestedName("my-site.tgz"), "my-site");
  assert.equal(zipSuggestedName("my-site.tar"), "my-site");
  assert.equal(zipSuggestedName("Proje Çalışma.ZIP"), "Proje Çalışma");
  assert.equal(zipSuggestedName("a<b>/..\\c.zip"), "ab..c");
  assert.equal(zipSuggestedName("x".repeat(200) + ".zip").length, 64);
});

test("every API ZIP error code maps to a wizard translation present in all five locales", () => {
  const codes = ["ZIP_NOT_ZIP", "ZIP_INVALID", "ZIP_CORRUPT", "ZIP_EMPTY", "ZIP_TOO_LARGE", "ZIP_TOO_MANY_FILES", "ZIP_EXPANDED_TOO_LARGE", "ZIP_RATIO_TOO_HIGH",
    "ZIP_ENCRYPTED", "ZIP_UNSUPPORTED", "ZIP_SPECIAL_FILE", "ZIP_UNSAFE_PATH", "ZIP_FORBIDDEN_ENTRY", "ZIP_DUPLICATE_ENTRY", "ZIP_SYMLINK", "ZIP_UPLOAD_BUSY",
    "ZIP_UPLOAD_QUOTA", "ZIP_STORAGE_FULL", "ZIP_UPLOAD_NOT_CONFIGURED", "ZIP_UPLOAD_DISABLED", "ZIP_UPLOAD_NOT_FOUND", "ZIP_UPLOAD_USED", "ZIP_UPLOAD_FAILED"];
  for (const code of codes) {
    const message = apiMessage(new HostingApiError(code, 422));
    assert.match(message.key, /^dw\.zipErr/, code);
    assert.equal(message.code, code);
    for (const dictionary of [wizardTr, wizardEn, wizardDe, wizardFr, wizardZh]) assert.ok(dictionary[message.key]?.length > 10, `${code} ${message.key}`);
  }
});

test("ZIP copy exists in all five locales with the same placeholders", () => {
  const keys = Object.keys(wizardTr).filter((key) => key.startsWith("dw.zip"));
  assert.ok(keys.length >= 25);
  const placeholders = (text) => [...text.matchAll(/\{(\w+)\}/g)].map((match) => match[1]).sort().join(",");
  for (const key of keys) {
    for (const [lang, dictionary] of Object.entries({ en: wizardEn, de: wizardDe, fr: wizardFr, zh: wizardZh })) {
      assert.ok(dictionary[key]?.length > 2, `${lang} ${key}`);
      assert.equal(placeholders(dictionary[key]), placeholders(wizardTr[key]), `${lang} ${key} placeholders`);
    }
  }
  assert.equal(placeholders(wizardTr["dw.zipLimits"]), "expanded,files,upload", "limits text takes values from the API capabilities");
});
