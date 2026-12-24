import type { ApiUser } from "./client";

/**
 * Oturum durumu — panel tarafı.
 *
 * İki parça var ve ikisi de bilinçli olarak farklı yerde duruyor:
 *
 *   1. Refresh token — API'nin yazdığı `HttpOnly` çerezde. Bu dosyadaki
 *      hiçbir kod ona erişemez, erişememeli de. Sayfaya XSS ile kod
 *      sokan biri oturumu kalıcı olarak çalamasın diye böyle. "Beni
 *      hatırla" işaretliyse çerez kalıcı, değilse tarayıcı kapanınca
 *      silinen oturum çerezi (bkz. API/src/lib/cookies.js).
 *
 *   2. Erişim jetonu — yalnızca BELLEKTE, aşağıdaki modül değişkeninde.
 *      Sekme yenilenince kaybolur; yerine tazeleme çağrısıyla yenisi
 *      alınır. Diskte hiç durmadığı için çalınacak kalıcı bir kopyası yok.
 *
 * Bir de "ipucu" çerezi var: yalnızca ad/e-posta/rol taşır, gizli hiçbir
 * şey içermez. Amacı sayfa ilk açıldığında arayüzün "girişli" mi
 * çizileceğini bilmesi. Güvenlik sınırı DEĞİL — asıl karar her zaman
 * API'nin jetonu kabul edip etmemesi.
 */

/** Panelde gösterilen asgari kullanıcı bilgisi. */
import { clearReadCache } from "./read-cache";
import { isTailnetToken } from "./tailnet-token";

export type SessionUser = {
  id: string;
  email: string;
  name: string | null;
  surname: string | null;
  role: string;
};

export function toSessionUser(user: ApiUser): SessionUser {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    surname: user.surname,
    role: user.role,
  };
}

// --------------------------------------------------------- erişim jetonu ---

let accessToken: string | null = null;
/** Jetonun geçersizleşeceği an (ms). Sunucu saatine değil, alındığı ana göre. */
let accessTokenExpiresAt = 0;

/**
 * Süre dolmadan önce tazelemek için bırakılan pay. Jetonu son saniyesine
 * kadar kullanmak, isteğin sunucuya varana dek geçersizleşmesi demek olurdu.
 */
const EXPIRY_MARGIN_MS = 30_000;

export function setAccessToken(token: string, expiresInSeconds: number) {
  if (token !== accessToken) clearReadCache();
  accessToken = token;
  accessTokenExpiresAt = Date.now() + expiresInSeconds * 1000;
}

/** Geçerli jeton yoksa (hiç alınmadıysa ya da süresi dolmak üzereyse) null. */
/** Tailnet girişi mi: şifre pencereleri açılmaz (bkz. `tailnet-token.ts`). */
export const isTailnetSession = () => isTailnetToken(accessToken);

export function getAccessToken(): string | null {
  if (!accessToken) return null;
  if (Date.now() >= accessTokenExpiresAt - EXPIRY_MARGIN_MS) return null;
  return accessToken;
}

/** Zamanlayıcı kurmak için: jetonun tazelenmesi gereken ana kalan süre. */
export function millisUntilRefresh(): number {
  if (!accessToken) return 0;
  return Math.max(0, accessTokenExpiresAt - EXPIRY_MARGIN_MS - Date.now());
}

export function clearAccessToken() {
  clearReadCache();
  accessToken = null;
  accessTokenExpiresAt = 0;
}

// ---------------------------------------------------------- ipucu çerezi ---

export const SESSION_HINT_COOKIE = "deployvera_user";

/** İpucu çerezi "beni hatırla" seçilmişse kalıcı, seçilmemişse oturumluk. */
const HINT_MAX_AGE_SECONDS = 60 * 60 * 24 * 30;

export function saveSessionHint(user: SessionUser, remembered: boolean) {
  if (typeof document === "undefined") return;
  const value = encodeURIComponent(JSON.stringify(user));
  const secure = location.protocol === "https:" ? "; secure" : "";
  const maxAge = remembered ? `; max-age=${HINT_MAX_AGE_SECONDS}` : "";
  document.cookie = `${SESSION_HINT_COOKIE}=${value}; path=/${maxAge}; samesite=lax${secure}`;
}

export function clearSessionHint() {
  if (typeof document === "undefined") return;
  document.cookie = `${SESSION_HINT_COOKIE}=; path=/; max-age=0; samesite=lax`;
}

/**
 * Çerez değerini güvenle çözer. Bozuk ya da elle düzenlenmiş değerlerde
 * `undefined` döner — sunucuda çökmemesi önemli.
 */
export function parseSessionHint(raw: string | undefined): SessionUser | undefined {
  if (!raw) return undefined;

  try {
    const parsed = JSON.parse(decodeURIComponent(raw)) as Partial<SessionUser>;
    if (typeof parsed?.id !== "string" || typeof parsed?.email !== "string") {
      return undefined;
    }

    return {
      id: parsed.id,
      email: parsed.email,
      name: parsed.name ?? null,
      surname: parsed.surname ?? null,
      role: typeof parsed.role === "string" ? parsed.role : "user",
    };
  } catch {
    return undefined;
  }
}

export function readSessionHint(): SessionUser | undefined {
  if (typeof document === "undefined") return undefined;
  const match = document.cookie.match(new RegExp(`(?:^|; )${SESSION_HINT_COOKIE}=([^;]*)`));
  return parseSessionHint(match?.[1]);
}

/** Girişten ya da tazelemeden dönen oturumu kaydeder. */
export function adoptSession(
  user: ApiUser,
  token: string,
  expiresInSeconds: number,
  remembered: boolean,
) {
  setAccessToken(token, expiresInSeconds);
  saveSessionHint(toSessionUser(user), remembered);
}

/** Yerel oturum izlerini siler. Sunucudaki jetonu düşürmek `api.logout()` işi. */
export function forgetSession() {
  clearAccessToken();
  clearSessionHint();
}
