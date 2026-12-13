/**
 * Veyra erişim jetonları: saf yardımcılar (doğrulama, durum türetme, hata
 * eşleme). Arayüzden bağımsızdır; sözleşme API'deki assistant-tokens.js ile
 * aynıdır ve sınırlar orada da zorlanır — buradaki denetim yalnız hızlı geri
 * bildirim içindir.
 */

export const EXPIRY_OPTIONS = [30, 60, 90] as const;
export type ExpiryDays = (typeof EXPIRY_OPTIONS)[number];
export const DEFAULT_EXPIRY_DAYS: ExpiryDays = 30;
export const MAX_ACTIVE_TOKENS = 5;
export const MAX_PROJECTS_PER_TOKEN = 20;
export const NAME_MAX_LENGTH = 80;

// Yönlendirme/denetim karakterleri (API ile aynı küme).
const CONTROL_CHARACTERS = /[\u0000-\u001f\u007f-\u009f‪-‮⁦-⁩]/;

export type AssistantTokenState = "active" | "expired" | "revoked";

type TokenTimes = { revokedAt: string | null; expiresAt: string };

export function tokenState(token: TokenTimes, now: number): AssistantTokenState {
  if (token.revokedAt) return "revoked";
  const expires = Date.parse(token.expiresAt);
  return Number.isNaN(expires) || expires <= now ? "expired" : "active";
}

export function countActiveTokens(tokens: readonly TokenTimes[], now: number): number {
  return tokens.filter((token) => tokenState(token, now) === "active").length;
}

export const limitReached = (tokens: readonly TokenTimes[], now: number): boolean =>
  countActiveTokens(tokens, now) >= MAX_ACTIVE_TOKENS;

export type CreateForm = {
  name: string;
  deploymentIds: readonly string[];
  expiresInDays: number;
  allowLogs: boolean;
};

export type FormIssue = "name" | "projects" | "tooManyProjects" | "expiry";

export function validateCreateForm(form: CreateForm): FormIssue[] {
  const issues: FormIssue[] = [];
  const name = form.name.trim();
  if (!name || name.length > NAME_MAX_LENGTH || CONTROL_CHARACTERS.test(name)) issues.push("name");
  if (form.deploymentIds.length < 1) issues.push("projects");
  else if (form.deploymentIds.length > MAX_PROJECTS_PER_TOKEN) issues.push("tooManyProjects");
  if (!(EXPIRY_OPTIONS as readonly number[]).includes(form.expiresInDays)) issues.push("expiry");
  return issues;
}

export function toCreateRequest(form: CreateForm) {
  return {
    name: form.name.trim(),
    deploymentIds: [...form.deploymentIds],
    expiresInDays: form.expiresInDays,
    allowLogs: form.allowLogs,
  };
}

export function toggleId(ids: readonly string[], id: string): string[] {
  return ids.includes(id) ? ids.filter((current) => current !== id) : [...ids, id];
}

export function projectLabels(
  ids: readonly string[],
  projects: readonly { id: string; name: string }[],
): { names: string[]; missing: number } {
  const byId = new Map(projects.map((project) => [project.id.toLowerCase(), project.name]));
  const names: string[] = [];
  let missing = 0;
  for (const id of ids) {
    const name = byId.get(id.toLowerCase());
    if (name === undefined) missing += 1;
    else names.push(name);
  }
  return { names: names.sort((a, b) => a.localeCompare(b)), missing };
}

export type AssistantTokenErrorKind =
  | "limit" | "admin" | "inactive" | "project" | "name" | "expiry" | "notFound" | "reauth" | "rateLimited";

const ERROR_KIND_BY_CODE: Record<string, AssistantTokenErrorKind> = {
  ASSISTANT_TOKEN_LIMIT: "limit",
  ASSISTANT_TOKEN_ADMIN_FORBIDDEN: "admin",
  ASSISTANT_TOKEN_ACCOUNT_INACTIVE: "inactive",
  ASSISTANT_TOKEN_DEPLOYMENT_INVALID: "project",
  ASSISTANT_TOKEN_DEPLOYMENTS_INVALID: "project",
  ASSISTANT_TOKEN_NAME_INVALID: "name",
  ASSISTANT_TOKEN_EXPIRY_INVALID: "expiry",
  ASSISTANT_TOKEN_NOT_FOUND: "notFound",
  ACCOUNT_REAUTH_REQUIRED: "reauth",
  REAUTH_REQUIRED: "reauth",
  RATE_LIMITED: "rateLimited",
};

/** Bilinmeyen kodlar için null: çağıran genel (destek kodlu) hata metnini gösterir. */
export function assistantTokenErrorKind(code: string | undefined, httpStatus: number): AssistantTokenErrorKind | null {
  if (code && code in ERROR_KIND_BY_CODE) return ERROR_KIND_BY_CODE[code];
  return httpStatus === 429 ? "rateLimited" : null;
}
