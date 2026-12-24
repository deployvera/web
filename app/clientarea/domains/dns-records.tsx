import { useEffect, useState } from "react";
import { Check, CheckCircle2, Copy } from "lucide-react";
import type { DnsRecord, DomainVerification } from "../../api/client";
import { usePreferences } from "../../i18n/context";
import type { RecordSeen } from "./dns-setup-helpers";

/**
 * Sihirbaz ve dağıtım ayrıntısı aynı kayıt listesini gösterir. Kayıtların
 * kendisi (tür, ad, değer, sıra) API'den gelir; burada yalnızca sunulur.
 */

/** Kök alan adı mı: API yalnızca kök için A/AAAA kaydı üretir ve `www` çiftini sunar. */
export function isApexVerification(verification: Pick<DomainVerification, "records" | "includeWww" | "hostnames">) {
  return (
    verification.includeWww ||
    verification.hostnames.some((hostname) => hostname.startsWith("www.")) ||
    verification.records.some((record) => record.type === "A" || record.type === "AAAA" || record.note === "APEX_A_RECORD")
  );
}

function CopyButton({ value, label }: { value: string; label: string }) {
  const { t } = usePreferences();
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

  useEffect(() => {
    if (state === "idle") return;
    const timer = window.setTimeout(() => setState("idle"), 1500);
    return () => window.clearTimeout(timer);
  }, [state]);

  return (
    <>
      <button
        type="button"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(value);
            setState("copied");
          } catch {
            setState("failed");
          }
        }}
        aria-label={t("dm.dns.copyAria", { label, value })}
        title={t("dm.dns.copy")}
        className="inline-flex size-11 shrink-0 items-center justify-center rounded-lg border border-panel-border text-fg-muted transition-colors hover:bg-panel-hover hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:size-9"
      >
        <span className="relative block size-[15px]" aria-hidden="true">
          <Copy
            size={15}
            className={`absolute inset-0 transition-[opacity,scale] duration-[160ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:scale-100 motion-reduce:duration-75 ${
              state === "copied" ? "scale-50 opacity-0" : "scale-100 opacity-100"
            }`}
          />
          <Check
            size={15}
            className={`absolute inset-0 text-accent transition-[opacity,scale] duration-[160ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:scale-100 motion-reduce:duration-75 ${
              state === "copied" ? "scale-100 opacity-100" : "scale-50 opacity-0"
            }`}
          />
        </span>
      </button>
      <span role="status" className="sr-only">
        {state === "copied" ? t("dm.dns.copied") : state === "failed" ? t("dm.dns.copyFailed") : ""}
      </span>
    </>
  );
}

function ValueCell({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex min-w-0 items-start gap-2">
      <code className="min-w-0 flex-1 select-all break-all pt-2.5 font-mono text-[13px] leading-relaxed text-fg sm:pt-1.5">{value}</code>
      <CopyButton value={value} label={label} />
    </div>
  );
}

/** API sahipliği hesap alan adından devraldığında: TXT kaydı gerekmediğini söyleyen kısa başarı notu. */
export function OwnershipInheritedNote({ domain }: { domain: string | null }) {
  const { t } = usePreferences();
  return (
    <p className="flex items-start gap-2 rounded-xl border border-success/25 bg-success/10 px-3.5 py-2.5 text-xs leading-relaxed text-fg">
      <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-success" aria-hidden="true" />
      <span className="min-w-0 break-words">
        {domain ? t("acd.ownershipInherited", { domain }) : t("acd.ownershipInheritedGeneric")}
      </span>
    </p>
  );
}

const GRID = "sm:grid-cols-[5.5rem_minmax(0,1fr)_minmax(0,1.3fr)] sm:gap-4";

/** Canlı izleme durumu: bekleyen kayıt nabız atar, görülen kayıt iOS eğrisiyle yeşil onaya döner. */
function SeenDot({ status }: { status: RecordSeen }) {
  const { t } = usePreferences();
  return (
    <span key={status} data-status={status} className="inline-flex size-4 shrink-0 items-center justify-center">
      {status === "seen" ? (
        <CheckCircle2
          size={16}
          className="text-success transition-[opacity,scale] duration-[220ms] ease-[cubic-bezier(0.32,0.72,0,1)] starting:scale-50 starting:opacity-0 motion-reduce:duration-100 motion-reduce:starting:scale-100"
          aria-hidden="true"
        />
      ) : (
        <span className="relative flex size-2.5" aria-hidden="true">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-warning/60 motion-reduce:animate-none" />
          <span className="relative inline-flex size-2.5 rounded-full bg-warning" />
        </span>
      )}
      <span className="sr-only">{t(status === "seen" ? "dns.watch.seen" : "dns.watch.waiting")}</span>
    </span>
  );
}

export function DnsRecordsTable({ records, statuses }: { records: DnsRecord[]; statuses?: RecordSeen[] }) {
  const { t } = usePreferences();
  return (
    <div role="table" aria-label={t("dm.dns.records")} className="overflow-hidden rounded-xl border border-panel-border">
      <div role="row" className={`hidden border-b border-panel-border bg-elev px-4 py-2.5 sm:grid ${GRID}`}>
        {(["dm.dns.type", "dm.dns.name", "dm.dns.value"] as const).map((key) => (
          <span key={key} role="columnheader" className="panel-eyebrow text-left">{t(key)}</span>
        ))}
      </div>
      <div className="divide-y divide-panel-border">
        {records.map((record, index) => (
          <div key={`${record.type}-${record.name}-${index}`} role="row" className={`grid gap-3 px-4 py-3.5 ${GRID}`}>
            <div role="cell" className="flex flex-wrap items-center gap-x-3 gap-y-1 sm:block">
              <span className="inline-flex items-center gap-2">
                {statuses?.[index] && <SeenDot status={statuses[index]} />}
                <span className="nv-chip">{record.type}</span>
              </span>
              <span className="block text-[11px] leading-snug text-fg-subtle sm:mt-1.5">
                {t(`dm.dns.purpose${record.purpose}` as "dm.dns.purposeROUTING")}
              </span>
            </div>
            <div role="cell" className="min-w-0">
              <span className="panel-eyebrow mb-1 block sm:hidden">{t("dm.dns.name")}</span>
              <ValueCell value={record.name} label={t("dm.dns.name")} />
            </div>
            <div role="cell" className="min-w-0">
              <span className="panel-eyebrow mb-1 block sm:hidden">{t("dm.dns.value")}</span>
              <ValueCell value={record.value} label={t("dm.dns.value")} />
              {record.note === "APEX_A_RECORD" && (
                <p className="mt-1 text-[11px] leading-relaxed text-fg-subtle">{t("dm.dns.apexNote")}</p>
              )}
              {record.note === "WILDCARD" && (
                <p className="mt-1 text-[11px] leading-relaxed text-fg-subtle">{t("dm.dns.wildcardNote")}</p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Kayıtların altında duran kısa açıklama: TXT ile yönlendirme farkı, Cloudflare, süre. */
export function DnsRecordsHelp({
  records,
  expiresInSeconds,
  alreadyVerified,
}: {
  records: DnsRecord[];
  expiresInSeconds?: number | null;
  alreadyVerified?: boolean;
}) {
  const { t } = usePreferences();
  const hasTxt = records.some((record) => record.type === "TXT");
  const hasWildcard = records.some((record) => record.note === "WILDCARD");
  const minutes = expiresInSeconds ? Math.max(1, Math.ceil(expiresInSeconds / 60)) : null;
  return (
    <div className="space-y-3 text-xs leading-relaxed text-panel-muted">
      <div>
        <p className="font-medium text-fg">{t("dm.dns.explainTitle")}</p>
        <ul className="mt-1.5 list-disc space-y-1 pl-4 marker:text-fg-subtle">
          {hasTxt && <li>{t("dm.dns.explainTxt")}</li>}
          {hasTxt && <li data-testid="dns-txt-no-quotes">{t("dm.dns.txtNoQuotes")}</li>}
          <li>{t(hasWildcard ? "dm.dns.explainWildcard" : "dm.dns.explainRouting")}</li>
        </ul>
      </div>
      {alreadyVerified && <p>{t("dm.dns.alreadyVerified")}</p>}
      <details className="group">
        <summary className="cursor-pointer font-medium text-fg marker:text-fg-subtle">{t("dm.dns.moreTips")}</summary>
        <div className="mt-2 space-y-2">
          <p>{t("dm.dns.relativeHint")}</p>
          <p>{t("dm.dns.oldRecords")}</p>
          <p>{t("dm.dns.cloudflare")}</p>
        </div>
      </details>
      {minutes !== null && hasTxt && <p className="text-warning">{t("dm.dns.expiry", { minutes })}</p>}
    </div>
  );
}
