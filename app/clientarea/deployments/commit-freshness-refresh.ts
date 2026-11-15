import { clearReadCache } from "../../api/read-cache";

export const REFRESH_EVENT = "deployvera:commit-freshness-refresh";

/** Okuma önbelleğini temizler ve görünür tüm commit rozetlerinden sunucuyu yeniden sormalarını ister. */
export function refreshCommitFreshness() {
  clearReadCache();
  window.dispatchEvent(new Event(REFRESH_EVENT));
}
