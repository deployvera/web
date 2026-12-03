/** Destek talebi formunu başka sayfalardan önceden doldurma (`/clientarea/support?new=1&department=&subject=&deployment=`). */

export const TICKET_DEPARTMENTS = ["TECHNICAL", "SALES", "BILLING"] as const;
export type PrefillDepartment = (typeof TICKET_DEPARTMENTS)[number];
export const TICKET_SUBJECT_MAX = 160;

export type TicketPrefill = { department: PrefillDepartment; subject: string; deploymentId: string | null };

/** Formu önceden dolu açan adres; konu, bölüm ve proje sorgu parametresi olarak gider. */
export function ticketPrefillPath(options: { department?: PrefillDepartment; subject?: string; deploymentId?: string }): string {
  const params = new URLSearchParams({ new: "1" });
  if (options.department) params.set("department", options.department);
  if (options.subject) params.set("subject", options.subject);
  if (options.deploymentId) params.set("deployment", options.deploymentId);
  return `/clientarea/support?${params}`;
}

/** Sorgu parametrelerinden form başlangıç değerleri; yalnız `new=1` iken geçerlidir, bilinmeyen bölüm TECHNICAL olur. */
export function parseTicketPrefill(params: URLSearchParams): TicketPrefill {
  const active = params.get("new") === "1";
  const department = TICKET_DEPARTMENTS.find((item) => item === params.get("department")) ?? "TECHNICAL";
  return {
    department,
    subject: active ? (params.get("subject") ?? "").slice(0, TICKET_SUBJECT_MAX) : "",
    deploymentId: active ? params.get("deployment") || null : null,
  };
}

/**
 * Support form prefilled for a failed build or a crashing app: technical department, the deployment attached
 * and a subject that names the diagnosed cause, so the first message already says what went wrong.
 */
export function failureHelpPath(options: { deploymentId?: string; prefix: string; cause: string }): string {
  const subject = `${options.prefix}: ${options.cause}`.slice(0, TICKET_SUBJECT_MAX);
  return ticketPrefillPath({ department: "TECHNICAL", subject, deploymentId: options.deploymentId });
}
