export type BlogDiagram =
  | { kind: "flow"; nodes: Array<{ title: string; note: string }> }
  | { kind: "port"; path: string[]; cases: Array<{ code: string; note: string; ok: boolean }> }
  | { kind: "timeline"; requests: string; lanes: Array<{ name: string; note: string; bars: Array<[from: number, to: number]> }>; axis: string }
  | { kind: "choose"; rows: Array<{ need: string; pick: string }> };


/** Body blocks, rendered in order. A post's shape comes from which blocks it uses. */
export type BlogBlock =
  | { p: string }
  | { steps: string[] }
  | { code: string; label: string }
  | { shot: BlogShot; alt: string; caption: string }
  | { diagram: BlogDiagram; caption: string }
