import { HostingApiError } from "../api/client";

export type ConfirmState = "idle" | "pending" | "done" | "invalid" | "failed";

/** E-posta ve belirteç yoksa bağlantı baştan geçersizdir; istek atılmaz. */
export function initialConfirmState(email: string, token: string): ConfirmState {
  return email && token ? "idle" : "invalid";
}

/** API hatasını ekran durumuna çevirir: geçersiz/süresi dolmuş bağlantı ile genel hata ayrı gösterilir. */
export function confirmErrorState(error: unknown): ConfirmState {
  return error instanceof HostingApiError && error.code === "NEWSLETTER_CONFIRM_INVALID" ? "invalid" : "failed";
}
