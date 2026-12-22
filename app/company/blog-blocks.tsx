import type { ApiPlan } from "../api/client";
import { formatPrice } from "../data/plans";
import { formatPlanCpu, formatPlanMemory, type Language } from "../i18n/config";
import { planFit } from "./blog/plan-fit";
import { SHOT_HEIGHTS, SHOT_WIDTH, SHOT_WIDTHS, shotPath } from "./blog/shots";
import type { BlogBlock, BlogDiagram } from "./blog/types";

const captionClass = "mt-3 text-xs leading-5 text-fg-subtle";
const boxClass = "rounded-xl border border-line bg-surface p-4";

function Diagram({ diagram }: { diagram: BlogDiagram }) {
  if (diagram.kind === "flow") return (
    <ol>{diagram.nodes.map((node, index) => <li key={node.title}>
      {index > 0 && <span aria-hidden="true" className="ml-6 block h-5 w-0.5 bg-line-strong" />}
      <div className={boxClass}><p className="font-mono text-sm font-semibold text-fg">{node.title}</p><p className="mt-1 text-sm leading-6 text-fg-muted">{node.note}</p></div>
    </li>)}</ol>
  );
  if (diagram.kind === "port") return (
    <div className={boxClass}>
      <p className="font-mono text-xs leading-6 text-fg-muted">{diagram.path.join(" → ")}</p>
      <ul className="mt-3 grid gap-3 sm:grid-cols-2">{diagram.cases.map((item) => <li key={item.code} className={`rounded-lg border-2 p-3 ${item.ok ? "border-success" : "border-dashed border-danger"}`}>
        <code className="block text-sm font-semibold break-words text-fg"><span aria-hidden="true" className={item.ok ? "text-success" : "text-danger"}>{item.ok ? "✓ " : "✕ "}</span>{item.code}</code>
        <p className="mt-2 text-sm leading-6 text-fg-muted">{item.note}</p>
      </li>)}</ul>
    </div>
  );
  if (diagram.kind === "timeline") return (
    <div className={`${boxClass} space-y-5`}>
      {diagram.lanes.map((lane) => <div key={lane.name}>
        <p className="text-sm font-semibold text-fg">{lane.name}</p>
        <div aria-hidden="true" className="relative mt-2 h-9 overflow-hidden rounded-md border border-dashed border-line-strong">
          {lane.bars.map(([from, to]) => <span key={from} className="absolute inset-y-0 bg-accent/30" style={{ left: `${from}%`, width: `${to - from}%` }} />)}
          {[6, 16, 72].map((at) => <span key={at} className="absolute inset-y-1.5 w-1 rounded-full bg-fg" style={{ left: `${at}%` }} />)}
        </div>
        <p className="mt-2 text-sm leading-6 text-fg-muted">{lane.note}</p>
      </div>)}
      <p className="flex flex-wrap justify-between gap-2 border-t border-line pt-3 text-xs text-fg-subtle"><span><span aria-hidden="true" className="mr-2 inline-block h-3 w-1 rounded-full bg-fg align-middle" />{diagram.requests}</span><span>{diagram.axis} <span aria-hidden="true">→</span></span></p>
    </div>
  );
  return (
    <ul className="divide-y divide-line rounded-xl border border-line bg-surface">{diagram.rows.map((row) => <li key={row.need} className="grid gap-1 p-4 sm:grid-cols-[1fr_11rem] sm:items-center sm:gap-4">
      <span className="text-sm leading-6 text-fg-muted">{row.need}</span>
      <strong className="text-sm font-semibold text-accent"><span aria-hidden="true">→ </span>{row.pick}</strong>
    </li>)}</ul>
  );
}

type Table = { head: string[]; rows: string[][] };

/** A real table from sm up; one card per row on phones. */
function DataTable({ head, rows }: Table) {
  const [, ...columns] = head;
  return (
    <div>
      <table className="hidden w-full border-collapse text-left text-sm leading-6 sm:table">
        <thead><tr>{head.map((cell) => <th key={cell} scope="col" className="border-b border-line-strong px-2 py-3 font-semibold text-fg">{cell}</th>)}</tr></thead>
        <tbody>{rows.map(([label, ...cells]) => <tr key={label} className="align-top"><th scope="row" className="border-b border-line px-2 py-3 font-medium text-fg">{label}</th>{cells.map((cell, i) => <td key={i} className="border-b border-line px-2 py-3">{cell}</td>)}</tr>)}</tbody>
      </table>
      <div className="space-y-3 sm:hidden">{rows.map(([label, ...cells]) => <div key={label} className={boxClass}><p className="font-semibold text-fg">{label}</p><dl className="mt-2 space-y-2 text-sm leading-6">{cells.map((cell, i) => <div key={i}><dt className="text-xs font-semibold text-accent">{columns[i]}</dt><dd>{cell}</dd></div>)}</dl></div>)}</div>
    </div>
  );
}

export default function BlogBlocks({ blocks, lang, plans }: { blocks: BlogBlock[]; lang: Language; plans?: ApiPlan[] }) {
  return blocks.map((block, index) => {
    if ("p" in block) return <p key={index}>{block.p}</p>;
    if ("steps" in block) return <ol key={index} className="list-decimal space-y-2 pl-5 marker:font-semibold marker:text-accent">{block.steps.map((step) => <li key={step} className="pl-1">{step}</li>)}</ol>;
    if ("code" in block) return (
      <figure key={index} className="overflow-hidden rounded-xl border border-line">
        <figcaption className="border-b border-line bg-surface px-4 py-2 font-mono text-xs text-fg-subtle">{block.label}</figcaption>
        {/* Terminal surface stays dark in both themes. */}
        <pre tabIndex={0} className="overflow-x-auto bg-[#0a0d12] p-4 text-[13px] leading-6 text-[#f2f5f7]"><code>{block.code}</code></pre>
      </figure>
    );
    if ("shot" in block) return (
      <figure key={index} className="mx-auto max-w-[386px] py-2">
        <div className="rounded-2xl border border-line-strong bg-[#0e1217] p-3"><img src={shotPath(block.shot, lang)} width={(SHOT_WIDTHS[block.shot] ?? SHOT_WIDTH) / 2} height={SHOT_HEIGHTS[block.shot][lang] / 2} loading="lazy" decoding="async" alt={block.alt} className="h-auto w-full" /></div>
        <figcaption className={captionClass}>{block.caption}</figcaption>
      </figure>
    );
    if ("diagram" in block) return <figure key={index} className="py-2"><Diagram diagram={block.diagram} /><figcaption className={captionClass}>{block.caption}</figcaption></figure>;
    if ("table" in block) return <DataTable key={index} {...block.table} />;
    const { fit } = block;
    if (!plans?.length) return <p key={index} className={boxClass}>{fit.unavailable}</p>;
    return (
      <figure key={index}>
        <DataTable head={fit.head} rows={plans.map((plan) => [
          typeof plan.name === "string" ? plan.name : plan.name[lang] || plan.name.en,
          formatPlanCpu(plan.cpu_limit ?? 0, lang),
          formatPlanMemory(plan.memory_mb ?? 0, lang),
          `${plan.disk_gb ?? "—"} GB`,
          String(plan.app_quota),
          formatPrice(Number(plan.monthly_price), lang, plan.currency),
          fit.verdicts[planFit(plan, fit.need)],
        ])} />
        <figcaption className={captionClass}>{fit.caption}</figcaption>
      </figure>
    );
  });
}
