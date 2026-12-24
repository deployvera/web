export type ComposeSeverity = "blocker" | "warning" | "info";
export type ComposeEngine = "postgresql" | "mysql" | "mongodb" | "redis";
export type ComposeServiceKind = "application" | "database" | "unsupported";
export type ComposeInputError = "empty" | "too_large" | "invalid_yaml" | "not_compose";

/** The analyser returns codes and parameters only; text lives in compose-check-copy.ts. */
export interface ComposeIssue {
  readonly severity: ComposeSeverity;
  readonly code: string;
  readonly service?: string;
  readonly params?: Readonly<Record<string, string | number>>;
}

export interface ComposeServiceResult {
  readonly name: string;
  readonly kind: ComposeServiceKind;
  readonly engine?: ComposeEngine;
  readonly connectionVariable?: string;
  readonly port?: number;
  readonly issues: readonly ComposeIssue[];
}

export type ComposeAnalysis =
  | { readonly ok: false; readonly error: ComposeInputError }
  | {
      readonly ok: true;
      readonly services: readonly ComposeServiceResult[];
      /** Project-level issues first, then every service issue. */
      readonly issues: readonly ComposeIssue[];
      readonly counts: { readonly applications: number; readonly databases: number; readonly unsupported: number };
    };
