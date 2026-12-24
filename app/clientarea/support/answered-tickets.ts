import type { ApiTicket } from "../../api/client";

export const DISMISSED_KEY = "deployvera:answered-tickets-dismissed:v1";
const MAX_DISMISSED = 50;

type TicketLike = Pick<ApiTicket, "id" | "status" | "updated_at" | "subject">;

/** Destek yanıtlamış, müşteriden dönüş bekleyen talepler. */
export const answeredTickets = <T extends TicketLike>(tickets: readonly T[]) =>
  tickets.filter((ticket) => ticket.status === "WAITING_CUSTOMER");

/** Yeni yanıt gelince updated_at değişir; eski kapatma yeni yanıtı gizlemez. */
export const dismissKey = (ticket: Pick<ApiTicket, "id" | "updated_at">) => `${ticket.id}:${ticket.updated_at}`;

/** Bannerda gösterilecek talepler: yanıtlanmış, kapatılmamış ve şu an açık olan talep değil. */
export function bannerTickets<T extends TicketLike>(tickets: readonly T[], dismissed: ReadonlySet<string>, openTicketId?: string | null) {
  return answeredTickets(tickets).filter((ticket) => ticket.id !== openTicketId && !dismissed.has(dismissKey(ticket)));
}

export function parseDismissed(raw: string | null): string[] {
  try {
    const value = JSON.parse(raw ?? "[]");
    return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string").slice(-MAX_DISMISSED) : [];
  } catch {
    return [];
  }
}

export const addDismissed = (list: readonly string[], key: string) => [...list.filter((item) => item !== key), key].slice(-MAX_DISMISSED);

/** Tek talepte o talebe, birden fazlada destek listesine gider. */
export const bannerTarget = (tickets: readonly Pick<ApiTicket, "id">[]) =>
  tickets.length === 1 ? `/clientarea/support/${tickets[0].id}` : "/clientarea/support";
