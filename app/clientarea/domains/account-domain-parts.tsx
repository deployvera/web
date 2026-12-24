import { useId, useState } from "react";
import { ArrowRight, CheckCircle2, Clock3, Link2, Loader2 } from "lucide-react";
import { api, type ApiDeployment } from "../../api/client";
import { apiMessage, type ApiMessage } from "../../api/errors";
import { ApiErrorText } from "../../api/error-text";
import { formatDate } from "../../i18n/datetime";
import { usePreferences } from "../../i18n/context";
import { accountZone, isValidBaseLabel, isValidLabel, normalizeLabel, publishSuffix, subdomainHost } from "./account-domains";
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
  /** Tek alan adı varsa ek olarak gösterilir (taban varsa `apps.ajans.com`). */
  domain?: string;
  /** Birden çok alan adı varsa seçim kutusu olur. */
  options?: Array<{ id: string; domain: string; baseLabel?: string | null }>;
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
            <option key={item.id} value={item.id}>.{publishSuffix(item)}</option>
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

type AccountOption = { id: string; domain: string; baseLabel?: string | null; autoAssign?: boolean };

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
  // The account default (autoAssign) is preselected, as in the new-project flow.
  const defaultDomain = domains.find((item) => item.autoAssign) ?? domains[0];
  const [domainId, setDomainId] = useState(defaultDomain?.id ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ApiMessage | null>(null);

  const selected = domains.find((item) => item.id === domainId) ?? defaultDomain;
  const valid = isValidLabel(label);
  const touched = label.length > 0;
  const preview = valid ? subdomainHost(label, selected?.domain, selected?.baseLabel) : null;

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
            domain={selected ? publishSuffix(selected) : undefined}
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


/**
 * "Projeler nerede yayınlansın?": doğrudan alan adının altında ya da bir taban alt alan adının
 * altında. Girdi yalnızca ön denetimdir; son söz API'dedir. Canlı önizleme nihai adresi gösterir.
 */
export function BasePlacementField({
  domain,
  placement,
  onPlacement,
  baseLabel,
  onBaseLabel,
  disabled,
}: {
  /** Kullanıcının yazdığı (ya da seçtiği) kök alan adı; önizleme için. */
  domain: string;
  placement: "direct" | "sub";
  onPlacement: (next: "direct" | "sub") => void;
  baseLabel: string;
  onBaseLabel: (next: string) => void;
  disabled?: boolean;
}) {
  const { t } = usePreferences();
  const id = useId();
  const root = domain || "ajans.com";
  const sub = placement === "sub";
  const invalid = sub && baseLabel.length > 0 && !isValidBaseLabel(baseLabel);
  const zone = accountZone(root, sub && isValidBaseLabel(baseLabel) ? baseLabel : null);
  const radio = "mt-0.5 size-4 shrink-0 accent-[var(--color-accent)]";
  return (
    <fieldset className="space-y-3" disabled={disabled} data-testid="base-placement">
      <legend className="text-sm font-medium text-fg">{t("acd.base.title")}</legend>
      <label className="flex min-h-11 cursor-pointer items-start gap-3 text-sm text-fg">
        <input type="radio" name={`${id}-p`} checked={!sub} onChange={() => onPlacement("direct")} className={radio} />
        <span className="min-w-0 break-words">{t("acd.base.direct", { example: `musteri1.${root}` })}</span>
      </label>
      <label className="flex min-h-11 cursor-pointer items-start gap-3 text-sm text-fg">
        <input type="radio" name={`${id}-p`} checked={sub} onChange={() => onPlacement("sub")} className={radio} />
        <span className="min-w-0 break-words">{t("acd.base.sub", { example: `musteri1.apps.${root}` })}</span>
      </label>
      {sub && (
        <div className="space-y-2 pl-7">
          <label htmlFor={`${id}-b`} className="block text-xs font-medium text-fg">{t("acd.base.label")}</label>
          <div
            className={`flex min-h-11 min-w-0 items-stretch overflow-hidden rounded-xl border bg-panel-bg focus-within:border-accent ${invalid ? "border-danger/60" : "border-panel-border"}`}
          >
            <input
              id={`${id}-b`}
              type="text"
              inputMode="url"
              autoCapitalize="none"
              autoCorrect="off"
              autoComplete="off"
              spellCheck={false}
              maxLength={63}
              value={baseLabel}
              onChange={(event) => onBaseLabel(event.currentTarget.value)}
              placeholder="apps"
              aria-invalid={invalid}
              aria-describedby={`${id}-h`}
              className="min-h-0! min-w-0 flex-1 rounded-none! border-0! bg-transparent! px-3.5 py-2 font-mono text-sm text-fg shadow-none! outline-none placeholder:text-fg-subtle focus:shadow-none! focus-visible:shadow-none!"
            />
            <span aria-hidden="true" className="flex min-w-0 max-w-[60%] items-center border-l border-panel-border bg-elev px-3 font-mono text-sm text-panel-muted">
              <span className="min-w-0 truncate">.{root}</span>
            </span>
          </div>
          <p id={`${id}-h`} className={`text-xs leading-relaxed ${invalid ? "text-danger" : "text-panel-muted"}`}>
            {invalid ? t("acd.base.invalid") : t("acd.base.hint", { wildcard: `*.${zone}` })}
          </p>
        </div>
      )}
      <p aria-live="polite" className="break-all pl-7 text-xs text-panel-muted">
        {t("acd.base.preview", { example: `musteri1.${zone}` })}
      </p>
    </fieldset>
  );
}

/**
 * Kart içi düzenleme: mevcut kalıbı gösterir, taban alt alan adını değiştirmeye izin verir ve
 * mevcut projelerin yerinde kaldığını açıkça söyler.
 */
export function BaseLabelEditor({
  domain,
  baseLabel,
  busy,
  onSave,
}: {
  domain: string;
  baseLabel: string | null;
  busy: boolean;
  onSave: (next: string | null) => Promise<void>;
}) {
  const { t } = usePreferences();
  const id = useId();
  const [editing, setEditing] = useState(false);
  const [placement, setPlacement] = useState<"direct" | "sub">(baseLabel ? "sub" : "direct");
  const [value, setValue] = useState(baseLabel ?? "apps");
  const next = placement === "sub" ? normalizeLabel(value) : "";
  const valid = placement === "direct" || isValidBaseLabel(value);
  const changed = next !== (baseLabel ?? "");
  const zone = accountZone(domain, baseLabel);
  if (!editing) {
    return (
      <div data-testid="base-label-view" className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-xl border border-panel-border bg-elev/40 p-3.5">
        <div className="min-w-0">
          <p className="text-sm font-medium text-fg">{t("acd.base.pattern")}</p>
          <p className="mt-1 break-all font-mono text-xs text-panel-muted" data-testid="base-label-pattern">{`proje-adi.${zone}`}</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setPlacement(baseLabel ? "sub" : "direct");
            setValue(baseLabel ?? "apps");
            setEditing(true);
          }}
          disabled={busy}
          className="nv-btn nv-btn-ghost panel-btn-sm disabled:opacity-50"
        >
          {t("acd.base.edit")}
        </button>
      </div>
    );
  }
  return (
    <form
      data-testid="base-label-form"
      aria-labelledby={`${id}-t`}
      className="space-y-3 rounded-xl border border-panel-border bg-elev/40 p-3.5"
      onSubmit={(event) => {
        event.preventDefault();
        if (!valid || !changed || busy) return;
        void onSave(next || null).then(() => setEditing(false), () => undefined);
      }}
    >
      <span id={`${id}-t`} className="sr-only">{t("acd.base.pattern")}</span>
      <BasePlacementField domain={domain} placement={placement} onPlacement={setPlacement} baseLabel={value} onBaseLabel={setValue} disabled={busy} />
      <p className="text-xs leading-relaxed text-warning">{t("acd.base.note", { wildcard: `*.${accountZone(domain, next || null)}` })}</p>
      <div className="flex flex-wrap justify-end gap-2">
        <button type="button" onClick={() => setEditing(false)} disabled={busy} className="nv-btn nv-btn-ghost panel-btn-sm disabled:opacity-50">{t("acd.base.cancel")}</button>
        <button type="submit" disabled={busy || !valid || !changed} className="nv-btn nv-btn-primary panel-btn-sm disabled:opacity-50">
          {busy ? t("acd.base.saving") : t("acd.base.save")}
        </button>
      </div>
    </form>
  );
}
