import { redirect } from "react-router";
import { parseSessionHint, SESSION_HINT_COOKIE } from "../api/session";
import { readCookie } from "../i18n/config";
import { authDestination } from "./next-path";

export function guestLoader({ request }: { request: Request }) {
  const hint = parseSessionHint(readCookie(request.headers.get("Cookie"), SESSION_HINT_COOKIE) ?? undefined);
  // UI routing only: RequireSession still validates the token before rendering
  // the panel. An expired hint is cleared by that existing refresh flow.
  if (hint) throw redirect(authDestination(new URL(request.url).searchParams), {
    headers: { "Cache-Control": "private, no-store", Vary: "Cookie" },
  });
  return null;
}
