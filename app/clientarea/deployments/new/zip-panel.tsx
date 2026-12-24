import { useRef, useState } from "react";
import { FileArchive, LoaderCircle, Upload } from "lucide-react";
import type { ZipUploadCapabilities } from "../../../api/client";
import { ApiErrorText } from "../../../api/error-text";
import { usePreferences } from "../../../i18n/context";
import type { ZipUpload } from "./use-zip-upload";

const BYTES_PER_MB = 1024 * 1024;
const FALLBACK = { upload: 50, expanded: 250, files: 5000, hours: 24 };
const buttonClass = "nv-btn nv-btn-primary inline-flex items-center gap-2";

const megabytes = (bytes: number | undefined, fallback: number) => (bytes ? Math.max(1, Math.round(bytes / BYTES_PER_MB)) : fallback);

/** ZIP kaynağı: dosya seç ya da sürükle; yükleme ilerlemesi, hata ve başarı durumları. Sınırlar API'den gelir. */
export function ZipPanel({ zip, caps }: { zip: ZipUpload; caps: ZipUploadCapabilities | null }) {
  const { t } = usePreferences();
  const input = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const { state } = zip;
  const busy = state.status === "uploading" || state.status === "processing";
  const pick = (file: File | undefined) => { if (file) void zip.start(file); };
  const limits = {
    upload: megabytes(caps?.maxUploadBytes, FALLBACK.upload),
    expanded: megabytes(caps?.maxExpandedBytes, FALLBACK.expanded),
    files: caps?.maxFiles ?? FALLBACK.files,
  };

  return (
    <div className="space-y-3">
      <p className="text-sm text-panel-muted">{t("dw.zipLead")}</p>
      <div
        data-testid="zip-dropzone"
        onDragOver={(event) => { if (busy) return; event.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => { event.preventDefault(); setDragging(false); if (!busy) pick(event.dataTransfer.files[0]); }}
        className={`rounded-xl border border-dashed p-5 transition-colors ${dragging ? "border-accent bg-accent/10" : "border-panel-border bg-panel-bg"}`}
      >
        <input
          ref={input}
          type="file"
          accept=".zip,.tar,.tgz,.tar.gz,application/zip,application/x-zip-compressed,application/gzip,application/x-gzip,application/x-tar"
          className="sr-only"
          tabIndex={-1}
          aria-label={t("dw.zipChoose")}
          onChange={(event) => { pick(event.currentTarget.files?.[0]); event.currentTarget.value = ""; }}
        />

        {state.status === "uploading" && (
          <div role="status" aria-live="polite">
            <p className="flex items-center gap-2 text-sm text-fg"><FileArchive size={16} aria-hidden="true" /> <span className="min-w-0 truncate">{state.fileName}</span></p>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-panel-border" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(state.progress * 100)} aria-label={t("dw.zipUploading", { percent: Math.round(state.progress * 100) })}>
              <div className="h-full rounded-full bg-accent transition-[width]" style={{ width: `${Math.round(state.progress * 100)}%` }} />
            </div>
            <p className="mt-2 text-xs text-panel-muted">{t("dw.zipUploading", { percent: Math.round(state.progress * 100) })}</p>
          </div>
        )}

        {state.status === "processing" && (
          <p role="status" aria-live="polite" className="flex items-center gap-3 text-sm text-fg">
            <LoaderCircle size={18} aria-hidden="true" className="shrink-0 text-accent motion-safe:animate-spin" /> {t("dw.zipProcessing")}
          </p>
        )}

        {state.status === "done" && (
          <div role="status" aria-live="polite" className="flex flex-wrap items-center justify-between gap-3">
            <p className="flex min-w-0 items-center gap-2 text-sm text-fg">
              <FileArchive size={16} aria-hidden="true" className="shrink-0 text-success" />
              <span className="min-w-0 break-words">{t("dw.zipReady", { name: state.fileName, files: state.result.fileCount, size: megabytes(state.result.expandedBytes, 1) })}</span>
            </p>
            <button type="button" onClick={() => input.current?.click()} className="text-xs text-accent hover:underline">{t("dw.zipReplace")}</button>
          </div>
        )}

        {(state.status === "idle" || state.status === "error") && (
          <div>
            {state.status === "error" && <p role="alert" className="mb-3 text-sm text-danger"><ApiErrorText error={state.error} /></p>}
            <button type="button" onClick={() => input.current?.click()} className={buttonClass}>
              <Upload size={16} aria-hidden="true" /> {t("dw.zipChoose")}
            </button>
            <p className="mt-2 text-xs text-panel-muted">{t("dw.zipDropHint")}</p>
          </div>
        )}
      </div>
      <p className="text-xs leading-relaxed text-panel-muted">{t("dw.zipLimits", limits)}</p>
      <p className="text-xs leading-relaxed text-panel-muted">{t("dw.zipNoAuto")}</p>
      <p className="text-xs leading-relaxed text-panel-muted">{t("dw.zipKeep", { hours: caps?.ttlHours ?? FALLBACK.hours })}</p>
    </div>
  );
}
