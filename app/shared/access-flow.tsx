import { useMemo } from "react";
import { usePreferences } from "../i18n/context";
import { countryName, formatCount, layoutFlows, zoneLabel, type AccessFlow, type AccessSeriesPoint } from "./access-map";

const copy = {
  other: { tr: "Diğer", en: "Other", de: "Sonstige", fr: "Autres", zh: "其他" },
  otherCountries: { tr: "Diğer ülkeler", en: "Other countries", de: "Weitere Länder", fr: "Autres pays", zh: "其他国家" },
  unknownCountry: { tr: "Ülke bilinmiyor", en: "Country unknown", de: "Land unbekannt", fr: "Pays inconnu", zh: "国家未知" },
  flowLabel: { tr: "Ağ bölgelerinden projelere ve servislere erişim akışı", en: "Access flow from network zones to projects and services", de: "Zugriffsfluss von Netzbereichen zu Projekten und Diensten", fr: "Flux d’accès des zones réseau vers les projets et services", zh: "从网络区域到项目和服务的访问流向" },
  requests: { tr: "istek", en: "requests", de: "Anfragen", fr: "requêtes", zh: "请求" },
  seriesLabel: { tr: "Zaman içinde istek sayısı", en: "Requests over time", de: "Anfragen im Zeitverlauf", fr: "Requêtes dans le temps", zh: "请求数随时间变化" },
  internal: { tr: "İç", en: "Internal", de: "Intern", fr: "Interne", zh: "内部" },
  external: { tr: "Dış", en: "External", de: "Extern", fr: "Externe", zh: "外部" },
};

const trim = (text: string, max: number) => (text.length > max ? `${text.slice(0, max - 1)}…` : text);

/** Düz SVG akış şeması: solda ağ bölgeleri (internet için ülke), sağda projeler/servisler; kalınlık = istek sayısı. */
export function AccessFlowDiagram({ flows, onOpenProject, unit = copy.requests, label = copy.flowLabel }: { flows: AccessFlow[]; onOpenProject?: (projectId: string) => void; unit?: typeof copy.requests; label?: typeof copy.flowLabel }) {
  const { pick, lang } = usePreferences();
  const layout = useMemo(
    () => layoutFlows(flows, {
      width: 760,
      otherLabel: pick(copy.other),
      sourceLabel: (flow) => {
        if (flow.zone !== "internet") return zoneLabel(flow.zone, flow.label, pick);
        const name = flow.country ? countryName(flow.country, lang) : pick(copy.unknownCountry);
        return `${zoneLabel("internet", flow.label, pick)} · ${name}`;
      },
    }),
    [flows, lang, pick],
  );
  if (!layout.nodes.length) return null;
  const padX = 190;
  const totalWidth = layout.width + padX * 2;
  return (
    <div className="overflow-x-auto">
      <svg role="img" aria-label={pick(label)} viewBox={`0 0 ${totalWidth} ${layout.height + 8}`} className="h-auto w-full min-w-[640px]" style={{ maxHeight: 560 }}>
        <g transform={`translate(${padX},4)`}>
          {layout.links.map((link) => (
            <path key={link.id} d={link.d} fill="none" stroke={link.color} strokeOpacity={0.35} strokeWidth={link.width}>
              <title>{`${formatCount(link.value, lang)} ${pick(unit)}`}</title>
            </path>
          ))}
          {layout.nodes.map((node) => {
            const isLeft = node.side === "left";
            const clickable = !isLeft && node.projectId && onOpenProject;
            return (
              <g key={node.id}>
                <rect x={isLeft ? 0 : layout.width - layout.nodeWidth} y={node.y} width={layout.nodeWidth} height={node.h} rx={3} fill={node.color}>
                  <title>{`${node.label}: ${formatCount(node.value, lang)} ${pick(unit)}`}</title>
                </rect>
                <text
                  x={isLeft ? -8 : layout.width + 8} y={node.y + node.h / 2} dominantBaseline="middle" textAnchor={isLeft ? "end" : "start"}
                  className={`fill-current text-[12px] text-fg ${clickable ? "cursor-pointer hover:underline" : ""}`}
                  onClick={clickable ? () => onOpenProject?.(node.projectId as string) : undefined}
                >
                  {trim(node.label, 26)} <tspan className="fill-current text-panel-muted">{formatCount(node.value, lang)}</tspan>
                </text>
              </g>
            );
          })}
        </g>
      </svg>
    </div>
  );
}

/** Saatlik/günlük istek çubukları (iç/dış yığılı), düz SVG. */
export function AccessSeriesBars({ series }: { series: AccessSeriesPoint[] }) {
  const { pick, lang } = usePreferences();
  if (!series.length) return null;
  const max = Math.max(...series.map((point) => point.requests), 1);
  const width = 720; const height = 120; const gap = 2;
  const barWidth = Math.max(2, (width - gap * (series.length - 1)) / series.length);
  return (
    <div>
      <svg role="img" aria-label={pick(copy.seriesLabel)} viewBox={`0 0 ${width} ${height}`} className="h-28 w-full">
        {series.map((point, index) => {
          const x = index * (barWidth + gap);
          const internalH = (point.internal / max) * (height - 4);
          const externalH = (point.external / max) * (height - 4);
          return (
            <g key={point.ts}>
              <rect x={x} y={height - internalH} width={barWidth} height={internalH} fill="#10b981" rx={1} />
              <rect x={x} y={height - internalH - externalH} width={barWidth} height={externalH} fill="#f59e0b" rx={1}>
                <title>{`${point.ts.slice(0, 16).replace("T", " ")} UTC: ${formatCount(point.requests, lang)} ${pick(copy.requests)}`}</title>
              </rect>
            </g>
          );
        })}
      </svg>
      <div className="mt-1 flex gap-4 text-xs text-panel-muted">
        <span className="inline-flex items-center gap-1.5"><span aria-hidden="true" className="inline-block h-2 w-2 rounded-sm bg-emerald-500" />{pick(copy.internal)}</span>
        <span className="inline-flex items-center gap-1.5"><span aria-hidden="true" className="inline-block h-2 w-2 rounded-sm bg-amber-500" />{pick(copy.external)}</span>
      </div>
    </div>
  );
}
