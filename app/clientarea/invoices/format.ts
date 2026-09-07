import type { ApiInvoiceStatus } from "../../api/client";

/**
 * API durumları büyük harf, rozetin çeviri anahtarları küçük harf.
 * İptal ve geçersiz faturalar için ayrı bir görsel dil yok; ikisi de
 * "kapalı" olarak gösteriliyor.
 */
const BADGE: Record<ApiInvoiceStatus, string> = {
  UNPAID: "unpaid",
  PAID: "paid",
  REFUNDED: "refunded",
  CANCELLED: "closed",
};

export const badgeStatus = (status: ApiInvoiceStatus) => BADGE[status] ?? "closed";

/**
 * Tutarlar veritabanında NUMERIC; postgres.js bunları METİN olarak veriyor
 * (kayan noktada duyarlılık kaybı olmasın diye). Gösterimden hemen önce
 * sayıya çeviriyoruz — aritmetik için değil, biçimlendirme için.
 */
export const money = (value: string | number | null | undefined) => Number(value ?? 0) || 0;
