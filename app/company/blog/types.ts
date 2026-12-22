import type { PlanNeed, planFit } from "./plan-fit";

export type BlogDiagram =
  | { kind: "flow"; nodes: Array<{ title: string; note: string }> }
  | { kind: "port"; path: string[]; cases: Array<{ code: string; note: string; ok: boolean }> }
  | { kind: "timeline"; requests: string; lanes: Array<{ name: string; note: string; bars: Array<[from: number, to: number]> }>; axis: string }
  | { kind: "choose"; rows: Array<{ need: string; pick: string }> };

export type BlogShot = "static-settings" | "static-publish" | "static-env" | "wizard-settings" | "wizard-advanced" | "wizard-review" | "build-running" | "build-port";

/** Body blocks, rendered in order. A post's shape comes from which blocks it uses. */
export type BlogBlock =
  | { p: string }
  | { steps: string[] }
  | { code: string; label: string }
  | { shot: BlogShot; alt: string; caption: string }
  | { diagram: BlogDiagram; caption: string }
  | { table: { head: string[]; rows: string[][] } }
  | { fit: { need: PlanNeed; head: string[]; verdicts: Record<ReturnType<typeof planFit>, string>; caption: string; unavailable: string } };
