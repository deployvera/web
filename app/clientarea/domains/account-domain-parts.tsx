import { useId, useState } from "react";
import { ArrowRight, CheckCircle2, Clock3, Link2, Loader2 } from "lucide-react";
import { api, type ApiDeployment } from "../../api/client";
import { apiMessage, type ApiMessage } from "../../api/errors";
import { ApiErrorText } from "../../api/error-text";
import { formatDate } from "../../i18n/datetime";
import { usePreferences } from "../../i18n/context";
import { ENTER_MESSAGE, ENTER_SWAP, useChanged } from "./motion";

/** `joker kayıt hazır / bekleniyor` rozeti; son kontrol zamanı varsa yanında. */
export function WildcardStatus({ ready, checkedAt }: { ready: boolean | null; checkedAt: string | null }) {
  const { t, lang } = usePreferences();
  const tone = ready === true ? "green" : "amber";
  const Icon = ready === true ? CheckCircle2 : Clock3;
  const swapped = useChanged(ready);
  return (
    <span className="inline-flex flex-wrap items-center gap-x-2 gap-y-1">
      <span key={String(ready)} data-tone={tone} className={`status-pill ${swapped ? ENTER_SWAP : ""}`}>
        <Icon size={12} aria-hidden="true" />
        {t(ready === true ? "acd.wildcardReady" : ready === false ? "acd.wildcardWaiting" : "acd.wildcardUnknown")}
      </span>
      {checkedAt && (
        <span className="text-[11px] text-fg-subtle">{t("dm.checkedAt", { time: formatDate(checkedAt, lang, { withTime: true }) })}</span>
      )}
    </span>
  );
}

/** Erişilebilir anahtar: `role=switch`, odak halkası ve en az 44px dokunma alanı. */
export function Switch({
  checked,
  onChange,
  disabled,
  labelledBy,
  describedBy,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  disabled?: boolean;
  labelledBy: string;
  describedBy?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`group relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-[background-color,border-color,scale] duration-[180ms] ease-[cubic-bezier(0.32,0.72,0,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:duration-100 ${
        checked ? "border-transparent bg-brand" : "border-panel-border bg-elev"
      }`}
    >
      <span
        aria-hidden="true"
        className={`absolute top-1/2 block h-4 w-4 -translate-y-1/2 rounded-full shadow-sm transition-[left,width,background-color] duration-[220ms] ease-[cubic-bezier(0.32,0.72,0,1)] group-active:w-5 motion-reduce:transition-none ${
          checked ? "left-[calc(100%-1.25rem)] bg-brand-ink group-active:left-[calc(100%-1.5rem)]" : "left-1 bg-fg-subtle"
        }`}
      />
    </button>
  );
}

/** Başlık, açıklama ve anahtardan oluşan "yeni projeler için varsayılan" satırı. */
export function DefaultToggle({
  checked,
  disabled,
  onChange,
  domain,
  hint,
}: {
  checked: boolean;
  disabled?: boolean;
  onChange: (next: boolean) => void;
  domain: string;
  hint?: string;
}) {
  const { t } = usePreferences();
  const id = useId();
  return (
    <div className="flex items-start justify-between gap-4 rounded-xl border border-panel-border bg-elev/40 p-3.5">
      <div className="min-w-0">
        <p id={`${id}-l`} className="text-sm font-medium text-fg">{t("acd.default")}</p>
        <p id={`${id}-d`} className="mt-1 break-words text-xs leading-relaxed text-panel-muted">
          {hint ?? t("acd.defaultHelp", { pattern: `proje-adi.${domain}` })}
        </p>
      </div>
      <Switch checked={checked} onChange={onChange} disabled={disabled} labelledBy={`${id}-l`} describedBy={`${id}-d`} />
    </div>
  );
}

/**
 * Etiket + alan adı eki tek çerçeveli alan: ek, aynı kenarlığın içinde satır içi bir parça.
 * Girdi `min-w-0` ile daralır; ek yalnızca aşırı uzunsa `…` ile kısalır (tam metin `title`'da).
 * Birden çok alan adı varsa ek, aynı çerçevede bir seçim kutusudur.
 */
export function JoinedLabelField({
  id,
  value,
  onChange,
  disabled,
  invalid,
  describedBy,
  placeholder,
  domain,
  options,
  selectedId,
  onDomainChange,
  domainLabel,
}: {
  id: string;
  value: string;
  onChange: (next: string) => void;
  disabled?: boolean;
  invalid?: boolean;
  describedBy?: string;
  placeholder?: string;
  domain?: string;
  /** Birden çok alan adı varsa seçim kutusu olur. */
  selectedId?: string;
  onDomainChange?: (id: string) => void;
  domainLabel?: string;
}) {
  const multiple = (options?.length ?? 0) > 1;
  return (
    <div
      className={`flex min-h-11 min-w-0 items-stretch overflow-hidden rounded-xl border bg-panel-bg transition-[border-color,box-shadow] duration-150 focus-within:border-accent focus-within:shadow-[0_0_0_2px_color-mix(in_srgb,var(--color-accent)_35%,transparent)] has-[:disabled]:opacity-60 ${
        invalid ? "border-danger/60" : "border-panel-border"
      }`}
    >
      <input
        id={id}
        type="text"
        inputMode="url"
        autoCapitalize="none"
        autoCorrect="off"
        autoComplete="off"
        spellCheck={false}
        value={value}
        maxLength={63}
        disabled={disabled}
        onChange={(event) => onChange(event.currentTarget.value)}
        placeholder={placeholder}
        aria-invalid={invalid}
        aria-describedby={describedBy}
        className="min-h-0! min-w-0 flex-1 rounded-none! border-0! bg-transparent! px-3.5 py-2 font-mono text-sm text-fg shadow-none! outline-none placeholder:text-fg-subtle focus:shadow-none! focus-visible:shadow-none!"
      />
      {multiple ? (
        <select
          aria-label={domainLabel}
          value={selectedId ?? ""}
          disabled={disabled}
          onChange={(event) => onDomainChange?.(event.currentTarget.value)}
          className="min-h-11! min-w-0 max-w-[60%] truncate rounded-none! border-0! border-l! border-panel-border! bg-elev! px-2.5 py-2 font-mono text-sm text-panel-muted shadow-none! outline-none focus:shadow-none! focus-visible:shadow-none!"
        >
          {options!.map((item) => (
          ))}
        </select>
      ) : (
        <span
          aria-hidden="true"
          title={domain ? `.${domain}` : undefined}
          className="flex min-w-0 max-w-[60%] items-center border-l border-panel-border bg-elev px-3 font-mono text-sm text-panel-muted"
        >
          <span className="min-w-0 truncate">.{domain}</span>
        </span>
      )}
    </div>
  );
}


/**
 * Tek satırlık "alan adınızda yayınlayın": etiket + (gerekirse) alan adı seçimi,
 * canlı önizleme ve bağla düğmesi. Etiket kuralını istemci yalnızca ön denetim
 * olarak uygular; son söz API'dedir.
 */
export function SubdomainPublisher({
  deploymentId,
  suggestedLabel,
  domains,
  disabled,
  onAssigned,
  stacked,
}: {
  deploymentId: string;
  suggestedLabel?: string;
  domains: AccountOption[];
  disabled?: boolean;
  onAssigned: (result: { deployment: ApiDeployment; hostname: string }) => void;
  /** Dar kartta: bağla düğmesi alanın altında tam genişlikte durur. */
  stacked?: boolean;
}) {
  const { t } = usePreferences();
  const id = useId();
  const [label, setLabel] = useState(suggestedLabel ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ApiMessage | null>(null);

  const valid = isValidLabel(label);
  const touched = label.length > 0;

  const submit = async () => {
    if (!selected || !valid || busy) return;
    setBusy(true);
    setError(null);
    try {
      onAssigned(await api.assignAccountSubdomain(selected.id, deploymentId, normalizeLabel(label)));
    } catch (caught) {
      setError(apiMessage(caught));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form
      data-testid="subdomain-publisher"
      className="space-y-2.5"
      onSubmit={(event) => {
        event.preventDefault();
        void submit();
      }}
    >
      <label htmlFor={`${id}-label`} className="block text-xs font-medium text-fg">{t("acd.quick.label")}</label>
      <div className={`flex flex-col gap-2 ${stacked ? "" : "sm:flex-row sm:items-stretch"}`}>
        <div className="min-w-0 sm:flex-1">
          <JoinedLabelField
            id={`${id}-label`}
            value={label}
            onChange={setLabel}
            disabled={disabled || busy}
            invalid={touched && !valid}
            describedBy={`${id}-preview`}
            placeholder="musteri1"
            options={domains}
            selectedId={selected?.id}
            onDomainChange={setDomainId}
            domainLabel={t("acd.quick.domain")}
          />
        </div>
        <button
          type="submit"
          disabled={disabled || busy || !valid || !selected}
          className={`nv-btn nv-btn-primary panel-btn-sm w-full shrink-0 disabled:opacity-50 ${stacked ? "" : "sm:w-auto"}`}
        >
          {busy ? <Loader2 size={14} aria-hidden="true" className="animate-spin motion-reduce:animate-none" /> : <Link2 size={14} aria-hidden="true" />}
          {busy ? t("acd.quick.binding") : t("acd.quick.bind")}
        </button>
      </div>
      <p id={`${id}-preview`} aria-live="polite" className="flex min-h-5 flex-wrap items-center gap-1.5 break-all text-xs text-panel-muted">
        {touched && !valid ? (
          <span className="text-danger">{t("acd.quick.invalid")}</span>
        ) : preview ? (
          <>
            <ArrowRight size={12} aria-hidden="true" className="shrink-0 text-fg-subtle" />
            <span className="sr-only">{t("acd.quick.preview")}</span>
            <span data-testid="subdomain-preview" className="font-mono text-fg">{preview}</span>
          </>
        ) : null}
      </p>
      {error && <p role="alert" className={`text-xs text-danger ${ENTER_MESSAGE}`}><ApiErrorText error={error} /></p>}
    </form>
  );
}
