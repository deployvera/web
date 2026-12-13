/** Davranış ölçümünün saf (DOM-bağımsız) kuralları; birim testlenebilir. */
const BLOCKED_PATH = /^\/(?:clientarea|tiramisu|login|verify-otp|forgot-password|reset-password|oauth)(?:\/|$)/i;

/** Hangi yollar izlenebilir: panel, yönetim ve kimlik doğrulama akışları kapalı. */
export function behaviorPathAllowed(pathname: string) {
  const path = (pathname.split(/[?#]/, 1)[0] || "/").slice(0, 200);
  return !BLOCKED_PATH.test(path);
}

/** Tek bir sayfa görünümünün kaydedilebilecek en uzun süresi (1 saat). */
export const MAX_LEAVE_DURATION_MS = 3_600_000;

/** Süreyi güvenli aralığa indirir: negatif, sonsuz veya NaN değerler 0 veya üst sınır olur. */
export function clampDurationMs(ms: number) {
  if (!Number.isFinite(ms) || ms < 0) return 0;
  return Math.min(MAX_LEAVE_DURATION_MS, Math.round(ms));
}

export const TOKEN = /^[a-z0-9._-]{1,80}$/i;
const SIMPLE_NAME = /^[a-z][a-z0-9_-]{0,23}$/i;

export type ElementLike = {
  tagName: string; id?: string; classList: Iterable<string>;
  closest(selector: string): ElementLike | null; getAttribute(name: string): string | null;
};

const INTERACTIVE = 'a,button,[role="button"],[data-track],summary,label';
const FORM_FIELD = "input,textarea,select,[contenteditable],[contenteditable=true]";

/** Öğeyi metin okumadan tanımlar: data-track değeri veya `tag#id.sınıf` biçiminde kısa seçici. */
export function elementIdentifier(target: ElementLike | null): string {
  if (!target) return "body";
  if (target.closest(FORM_FIELD)) return target.tagName.toLowerCase().slice(0, 12);
  const el = target.closest(INTERACTIVE) ?? target;
  const tracked = el.closest("[data-track]")?.getAttribute("data-track")?.trim();
  if (tracked && TOKEN.test(tracked)) return `t:${tracked}`.slice(0, 80);
  let out = el.tagName.toLowerCase();
  if (el.id && SIMPLE_NAME.test(el.id)) out += `#${el.id}`;
  const classes = Array.from(el.classList as Iterable<string>).filter((name) => SIMPLE_NAME.test(name) && !/\d{3,}/.test(name)).slice(0, 2);
  if (classes.length) out += `.${classes.join(".")}`;
  return out.slice(0, 80);
}

