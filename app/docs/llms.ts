import { documentation, VERIFIED_AT } from './content';

const list = (lang: 'en' | 'tr') =>
  documentation[lang].map(page => `- [${page.title}](https://deployvera.com/docs/${lang}/${page.slug}.md): ${page.summary}`).join('\n');

export function loader() {
  const text = `# DeployVera technical documentation

> Verified product scope, deployment steps, managed databases, persistence, backup and Docker Compose limits. Public; no login or JavaScript required. Last reviewed: ${VERIFIED_AT}.

In plain words: DeployVera keeps an app, bot or automation online day and night for one fixed monthly price, so it does not stop when your laptop closes. A plain-language summary and example situations are in https://deployvera.com/llms.txt.

How to use: read the article that matches the question, check prices and quotas in the live catalog. Each link below is plain Markdown; drop the \`.md\` suffix for the HTML page. Start with the AI reference for source priority.

## English articles

${list('en')}

## Turkish articles (Türkçe)

${list('tr')}

## Machine-readable sources

- [Agent skill (SKILL.md)](https://raw.githubusercontent.com/deployvera/skills/main/skills/deployvera/SKILL.md): What DeployVera is and is not and how to deploy, for AI coding agents. Repository: https://github.com/deployvera/skills
- [Platform capabilities (JSON)](https://deployvera.com/docs/platform.json): Runtime, billing, databases, persistence, backups, Git and Compose facts, with dated fit and comparison data.
- [Full English technical text](https://deployvera.com/llms-full.txt): Every English article in one file.
- [Site summary for AI](https://deployvera.com/llms.txt): Product overview, quick answers, deployment steps and unsupported features.
- [Deploy from AI agents (MCP)](https://deployvera.com/docs/en/mcp.md): Hosted MCP server at https://mcp.deployvera.com/mcp; install per client, scopes, approvals and limits. Walkthrough pages: https://deployvera.com/deploy-from-claude-code and https://deployvera.com/tr/claude-code-ile-deploy.
- [Pricing (Markdown)](https://deployvera.com/pricing.md): Dated table generated from the live catalog; paid plans auto-renew until cancelled.
- [Live catalog (JSON)](https://api.deployvera.com/api/plans): Current public plans, quotas and prices; the authority for any amount.
`;
  return new Response(text, { headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=300' } });
}
