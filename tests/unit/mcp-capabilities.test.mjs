import assert from "node:assert/strict";
import test from "node:test";
import { documentation } from "../../app/docs/content.ts";
import fs from "node:fs";

const NEW_TOOLS = ["create_project", "start_domain_verification", "set_domain", "remove_domain", "check_domain", "list_services", "list_repositories"];
const factsSource = fs.readFileSync(new URL("../../app/docs/facts.ts", import.meta.url), "utf8");
const list = (name) => [...new RegExp(`${name}:\\[([^\\]]*)\\]`).exec(factsSource)[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
const text = (value) => JSON.stringify(value);

test("facts list the 0.5.0 tools, require approval for create_project and domain changes, and no longer say the agent cannot create projects", () => {
  const tools = list("tools");
  for (const tool of NEW_TOOLS) assert.ok(tools.includes(tool), tool);
  assert.equal(tools.length, 21);
  const approvals = list("alwaysRequired");
  for (const tool of ["rollback", "delete_env_var", "create_project", "set_domain", "remove_domain"]) assert.ok(approvals.includes(tool), tool);
  assert.ok(!approvals.includes("start_domain_verification"));
  const cannot = list("agentCannot");
  assert.ok(!cannot.some((item) => /create projects|manage domains/.test(item)));
  assert.ok(cannot.some((item) => /plans or payments/.test(item)));
});

test("the MCP article (tr and en) names every new tool and states create_project needs approval; the tool count is 21", () => {
  for (const lang of ["tr", "en"]) {
    const page = documentation[lang].find((p) => p.slug === "mcp");
    const body = text(page);
    for (const tool of NEW_TOOLS) assert.ok(body.includes(`\`${tool}\``), `${lang} ${tool}`);
    assert.match(body, /create_project`: .*(Always needs approval|Her zaman onay ister)/);
    assert.match(body, /(exposes 21 tools|21 araç sunar)/);
    assert.doesNotMatch(body, /(cannot create projects|proje oluşturamaz|14 tools|14 araç)/);
  }
});

const halves = (file) => {
  const source = fs.readFileSync(new URL(`../../app/company/${file}`, import.meta.url), "utf8");
  const split = source.indexOf("\n  en: {");
  return { tr: source.slice(0, split), en: source.slice(split) };
};

test("the AI integration hub and the Claude Code guide say create_project needs approval and stop claiming the agent cannot create projects", () => {
  const hub = halves("ai-integration-copy.ts");
  const guide = halves("agent-guide-copy.ts");
  for (const lang of ["tr", "en"]) {
    assert.ok(hub[lang].includes("`create_project`"), `${lang} hub names create_project`);
    assert.match(hub[lang], /(create a project|proje oluşturmak)[^"]*(approval|onay)/i);
    assert.doesNotMatch(hub[lang], /cannot create projects|proje oluşturamaz/);
    assert.doesNotMatch(guide[lang], /(Create projects, make payments|Proje oluşturamaz|must already exist in the panel|önceden oluşturulmuş)/);
  }
});

test("llms-live.txt agrees: 21 tools, create_project with approval, plans and payments stay with the user", () => {
  const llms = fs.readFileSync(new URL("../../app/publication/llms-live.txt", import.meta.url), "utf8");
  assert.match(llms, /Tools \(21\)/);
  assert.match(llms, /`create_project`, `set_domain` and `remove_domain` always need approval/);
  assert.doesNotMatch(llms, /cannot create projects/);
  assert.match(llms, /cannot buy or change plans or payments/);
});

test("de, fr and zh packs name the new tools, say 21 tools and no longer claim the agent cannot create projects", () => {
  for (const lang of ["de", "fr", "zh"]) {
    const source = fs.readFileSync(new URL(`../../app/company/i18n-${lang}.ts`, import.meta.url), "utf8");
    for (const tool of NEW_TOOLS) assert.ok(source.includes(`\`${tool}\``), `${lang} ${tool}`);
    assert.match(source, /\b21\b/);
    assert.doesNotMatch(source, /\b14 (Tools|outils|tools)\b|14 个工具|keine Projekte anlegen|ne peut pas créer de projets|不能创建项目/);
  }
});
