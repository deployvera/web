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
        <figcaption className={captionClass}>{block.caption}</figcaption>
      </figure>
    );
    if ("diagram" in block) return <figure key={index} className="py-2"><Diagram diagram={block.diagram} /><figcaption className={captionClass}>{block.caption}</figcaption></figure>;
    return (
    );
  });
}
