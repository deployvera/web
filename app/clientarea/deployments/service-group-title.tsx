import { useState } from "react";
import { Check, Pencil, X } from "lucide-react";
import { api, type ApiService } from "../../api/client";
import { apiMessage, type ApiMessage } from "../../api/errors";
import { usePreferences } from "../../i18n/context";

const copy = {
  rename: { tr: "Hizmeti yeniden adlandır", en: "Rename service", de: "Dienst umbenennen", fr: "Renommer le service", zh: "重命名服务" },
  placeholder: { tr: "Örn. Üretim API", en: "e.g. Production API", de: "z. B. Produktions-API", fr: "ex. API de production", zh: "例如：生产 API" },
  save: { tr: "Kaydet", en: "Save", de: "Speichern", fr: "Enregistrer", zh: "保存" },
  cancel: { tr: "Vazgeç", en: "Cancel", de: "Abbrechen", fr: "Annuler", zh: "取消" },
};

/** Proje listesindeki hizmet grubu başlığı; adı yerinde düzenlemeye izin verir (service-detail ile aynı kurallar: en çok 60 karakter, boş değer adı temizler). */
export function ServiceGroupTitle({ id, service, name, onSaved }: { id: string; service: ApiService; name: string; onSaved: () => Promise<void> }) {
  const { t, pick } = usePreferences();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ApiMessage | null>(null);

  const save = async () => {
    setBusy(true);
    setError(null);
    try {
      await api.renameService(service.id, draft.trim());
      await onSaved();
      setEditing(false);
    } catch (caught) {
      setError(apiMessage(caught));
    } finally {
      setBusy(false);
    }
  };

  if (!editing) {
    return (
      <div className="mt-1 flex min-w-0 items-center gap-1.5">
        <h2 id={id} className="truncate text-lg font-semibold tracking-[-0.02em] text-fg">{name}</h2>
        <button type="button" aria-label={pick(copy.rename)} title={pick(copy.rename)} onClick={() => { setDraft(service.label ?? ""); setError(null); setEditing(true); }} className="inline-flex size-8 shrink-0 items-center justify-center rounded-full text-panel-muted hover:bg-panel-hover hover:text-fg focus-visible:outline-2 focus-visible:outline-accent">
          <Pencil size={14} />
        </button>
      </div>
    );
  }

  return (
    <div className="mt-1 min-w-0">
      <form onSubmit={(event) => { event.preventDefault(); void save(); }} className="flex min-w-0 items-center gap-1.5">
        <input
          autoFocus
          maxLength={60}
          value={draft}
          disabled={busy}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => { if (event.key === "Escape") setEditing(false); }}
          placeholder={pick(copy.placeholder)}
          aria-label={pick(copy.rename)}
          className="min-h-9 min-w-0 flex-1 rounded-xl border border-panel-border bg-panel-bg px-3 text-sm text-fg outline-none focus:border-brand/70"
        />
        <button type="submit" disabled={busy} aria-label={pick(copy.save)} title={pick(copy.save)} className="inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-panel-border text-fg hover:bg-panel-hover disabled:opacity-50"><Check size={15} /></button>
        <button type="button" disabled={busy} onClick={() => setEditing(false)} aria-label={pick(copy.cancel)} title={pick(copy.cancel)} className="inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-panel-border text-fg hover:bg-panel-hover disabled:opacity-50"><X size={15} /></button>
      </form>
      {error && <p role="alert" className="mt-1 text-xs text-danger">{t(error.key, error.vars)}</p>}
    </div>
  );
}
