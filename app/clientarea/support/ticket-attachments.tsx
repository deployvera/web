import { useRef, useState } from "react";
import { Download, FileText, Image, Paperclip, X } from "lucide-react";
import type { ApiTicketAttachment } from "../../api/client";
import { usePreferences } from "../../i18n/context";

const MAX_FILES = 3;
const MAX_BYTES = 5 * 1024 * 1024;
const ACCEPT = ".jpg,.jpeg,.png,.webp,.pdf,.txt,.log,.csv";

export function AttachmentPicker({ files, onChange, disabled = false }: {
  files: File[];
  onChange: (files: File[]) => void;
  disabled?: boolean;
}) {
  const { pick } = usePreferences();
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");
  const add = (incoming: FileList | null) => {
    if (!incoming) return;
    const next = [...files];
    let nextError = "";
    for (const file of Array.from(incoming)) {
      if (file.size > MAX_BYTES) {
        nextError = pick({ tr: "Her dosya en fazla 5 MB olabilir.", en: "Each file can be up to 5 MB.", de: "Jede Datei darf höchstens 5 MB groß sein.", fr: "Chaque fichier peut faire jusqu’à 5 Mo.", zh: "每个文件最大为 5 MB。" });
        continue;
      }
      if (next.length >= MAX_FILES) {
        nextError = pick({ tr: "Bir mesaja en fazla 3 dosya eklenebilir.", en: "You can attach up to 3 files to one message.", de: "Pro Nachricht sind höchstens 3 Dateien erlaubt.", fr: "Vous pouvez joindre jusqu’à 3 fichiers par message.", zh: "每条消息最多可附加 3 个文件。" });
        break;
      }
      if (!next.some((item) => item.name === file.name && item.size === file.size)) next.push(file);
    }
    onChange(next);
    setError(nextError);
    if (input.current) input.current.value = "";
  };

  return <div className="space-y-2">
    <input ref={input} type="file" multiple accept={ACCEPT} className="sr-only" disabled={disabled} onChange={(event) => add(event.target.files)} />
    <button type="button" disabled={disabled || files.length >= MAX_FILES} onClick={() => input.current?.click()} className="inline-flex items-center gap-2 rounded-xl border border-panel-border px-4 py-2.5 text-xs text-fg hover:bg-panel-hover disabled:opacity-40">
      <Paperclip size={14} />
      {pick({ tr: "Dosya veya ekran görüntüsü ekle", en: "Attach a file or screenshot", de: "Datei oder Screenshot anhängen", fr: "Joindre un fichier ou une capture", zh: "添加文件或截图" })}
    </button>
    <p className="text-xs text-panel-muted">{pick({ tr: "JPG, PNG, WebP, PDF, TXT, LOG veya CSV · en fazla 3 dosya · dosya başına 5 MB", en: "JPG, PNG, WebP, PDF, TXT, LOG or CSV · up to 3 files · 5 MB each", de: "JPG, PNG, WebP, PDF, TXT, LOG oder CSV · bis zu 3 Dateien · je 5 MB", fr: "JPG, PNG, WebP, PDF, TXT, LOG ou CSV · 3 fichiers max. · 5 Mo chacun", zh: "JPG、PNG、WebP、PDF、TXT、LOG 或 CSV · 最多 3 个 · 每个 5 MB" })}</p>
    {files.length > 0 && <div className="flex flex-wrap gap-2">{files.map((file, index) => <span key={`${file.name}-${file.size}`} className="inline-flex max-w-full items-center gap-2 rounded-lg bg-panel-hover px-3 py-2 text-xs text-fg"><span className="truncate">{file.name}</span><button type="button" aria-label="Remove" onClick={() => onChange(files.filter((_, item) => item !== index))}><X size={13} /></button></span>)}</div>}
    {error && <p role="alert" className="text-xs text-danger">{error}</p>}
  </div>;
}

export function AttachmentList({ attachments, onDownload }: {
  attachments?: ApiTicketAttachment[];
  onDownload: (attachment: ApiTicketAttachment) => Promise<Blob>;
}) {
  const { pick } = usePreferences();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");
  if (!attachments?.length) return null;
  const download = async (attachment: ApiTicketAttachment) => {
    setBusy(attachment.id); setError("");
    try {
      const blob = await onDownload(attachment);
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url; anchor.download = attachment.filename; anchor.rel = "noopener";
      document.body.appendChild(anchor); anchor.click(); anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1_000);
    } catch {
      setError(pick({ tr: "Dosya indirilemedi.", en: "The file could not be downloaded.", de: "Die Datei konnte nicht heruntergeladen werden.", fr: "Le fichier n’a pas pu être téléchargé.", zh: "无法下载文件。" }));
    } finally { setBusy(null); }
  };
  return <div className="mt-2 space-y-2 text-left">
    <div className="flex flex-wrap gap-2">{attachments.map((attachment) => {
      const Icon = attachment.mime_type.startsWith("image/") ? Image : FileText;
      return <button key={attachment.id} type="button" disabled={busy === attachment.id} onClick={() => void download(attachment)} className="inline-flex max-w-full items-center gap-2 rounded-xl border border-panel-border bg-panel-bg px-3 py-2 text-xs text-fg hover:bg-panel-hover disabled:opacity-50"><Icon size={14} /><span className="truncate">{attachment.filename}</span><span className="text-panel-muted">{Math.max(1, Math.ceil(attachment.size_bytes / 1024))} KB</span><Download size={13} /></button>;
    })}</div>
    {error && <p role="alert" className="text-xs text-danger">{error}</p>}
  </div>;
}
