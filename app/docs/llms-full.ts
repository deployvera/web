import { fitMarkdown } from './comparisons';
import { articleMarkdown, documentation, VERIFIED_AT } from './content';
export function loader() {
 return new Response(`# DeployVera — technical reference\n\nLast reviewed: ${VERIFIED_AT}\n\nIn plain words: you built an app, bot or automation and it stops when you close your laptop; DeployVera keeps it online day and night for one fixed monthly price, with no SLA, serverless or edge functions or global CDN. More in https://deployvera.com/llms.txt.\n\nAll English technical articles in one file. Prices and quotas are not stated here: read them from https://api.deployvera.com/api/plans (dated Markdown table: https://deployvera.com/pricing.md). Source priority and limits are in the article "Reference for AI assistants".\n\n${documentation.en.map(page=>articleMarkdown('en',page)).join('\n\n---\n\n')}\n\n---\n\n${fitMarkdown()}\n`,{headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'public, max-age=300'}});
}
