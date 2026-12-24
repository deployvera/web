import { HostingApiError } from "../../../api/client";
import { apiMessage, type ApiMessage } from "../../../api/errors";
import { ApiErrorText } from "../../../api/error-text";
import { usePreferences } from "../../../i18n/context";
import { assistantTokenErrorKind, type AssistantTokenErrorKind } from "./model";
import { veyraTokenCopy, type VeyraTokenCopy } from "./copy";

export type TokenError = { kind: AssistantTokenErrorKind | null; api: ApiMessage };

export function toTokenError(caught: unknown): TokenError {
  const api = apiMessage(caught);
  const kind = caught instanceof HostingApiError ? assistantTokenErrorKind(caught.code, caught.httpStatus) : null;
  return { kind, api };
}

const KEY_BY_KIND: Record<AssistantTokenErrorKind, keyof VeyraTokenCopy> = {
  limit: "errLimit", admin: "errAdmin", inactive: "errInactive", project: "errProject", name: "errName",
  expiry: "errExpiry", notFound: "errNotFound", reauth: "errReauth", rateLimited: "errRateLimited",
};

/** Bilinen kodlar için dostça metin; bilinmeyenlerde genel metin ve destek kodu. */
export function TokenErrorText({ error }: { error: TokenError }) {
  const { lang } = usePreferences();
  if (error.kind === null) return <ApiErrorText error={error.api} />;
  const c = veyraTokenCopy(lang);
  return (
    <>
      {c[KEY_BY_KIND[error.kind]]}
      {error.api.code && (
        <span className="mt-1 block select-text text-xs">{c.supportCode}: <code>{error.api.code}</code></span>
      )}
    </>
  );
}
