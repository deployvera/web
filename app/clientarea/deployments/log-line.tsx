import { memo } from "react";
import { formatLine, markSegments, type ColorMode, type Sgr } from "./log-format";

/** Tek satır. Prop'ların hepsi metin olduğu için canlı akışta değişmeyen satır yeniden ayrıştırılmaz. */
export const LogLine = memo(function LogLine({ raw, state, mode, query }: { raw: string; state: string; mode: ColorMode; query: string }) {
  const sgr = state ? (JSON.parse(state) as Sgr) : {};
  return markSegments(formatLine(raw, mode, sgr), query).map((segment, index) => {
    const node = segment.cls || segment.style
      ? <span key={index} className={segment.cls} style={segment.style}>{segment.text}</span>
      : segment.text;
    return segment.match ? <mark key={index} className="rounded-sm bg-accent/40 text-inherit">{node}</mark> : node;
  });
});
