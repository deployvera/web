import { envCopy, inferredBuildTime } from "./env-copy";
import { useEffect, useRef, useState } from "react";
import { Eye, EyeOff, Pencil, Trash2, Upload } from "lucide-react";
import { api, databaseReauthIntent, type ApiEnvVar, type ApiDeployment, type ReauthIntent } from "../../api/client";
import { apiMessage, type ApiMessage } from "../../api/errors";
import { ApiErrorText } from "../../api/error-text";
import { parseDotenv, type ParsedEnv } from "../../api/dotenv";
import { usePreferences } from "../../i18n/context";
import { Card } from "../ui";
import { DatabaseReauthDialog } from "../databases/database-reauth";

const inputClass =
  "min-w-0 w-full rounded-xl border border-panel-border bg-panel-bg px-3.5 py-2 text-sm text-fg outline-none transition-colors placeholder:text-fg-subtle focus:border-accent/60";

/** Ortam değişkenleri sır olabilir; varsayılan olarak gizli gösteriliyor. */
function EnvRow({ env, onRemove, onEdit, disabled }: { env: ApiEnvVar; onRemove: (uuid: string) => void; onEdit:(env:ApiEnvVar)=>void; disabled:boolean }) {
  const { t, lang } = usePreferences();
  const [revealed, setRevealed] = useState(false);

  return (
    <div className="flex items-center gap-3 border-t border-panel-border py-2.5 first:border-t-0">
      <code className="min-w-0 flex-1 truncate font-mono text-xs text-fg">{env.key}<span className="mt-1 block font-sans text-[11px] text-panel-muted">{env.is_buildtime ? envCopy[lang].build : envCopy[lang].runtime}</span></code>
      <code className="min-w-0 flex-1 truncate font-mono text-xs text-panel-muted">
        {env.value_hidden ? <span className="font-sans">{envCopy[lang].hiddenValue}</span> : revealed ? env.value : "•".repeat(Math.min(12, env.value?.length || 6))}
      </code>
      {!env.value_hidden && <button
        type="button"
        onClick={() => setRevealed((value) => !value)}
        aria-label={revealed ? t("dp.envHide") : t("dp.envReveal")}
        className="shrink-0 rounded-lg p-1.5 text-panel-muted transition-colors hover:bg-panel-hover hover:text-fg"
      >
        {revealed ? <EyeOff size={14} /> : <Eye size={14} />}
      </button>}
      <button type="button" disabled={disabled} onClick={()=>onEdit(env)} aria-label={`${envCopy[lang].edit} ${env.key}`} className="shrink-0 rounded-lg p-1.5 text-panel-muted hover:text-fg disabled:opacity-50"><Pencil size={14}/></button>
      <button
        type="button"
        disabled={disabled}
        onClick={() => onRemove(env.uuid)}
        aria-label={t("dp.envRemove")}
        className="shrink-0 rounded-lg p-1.5 text-panel-muted transition-colors hover:bg-panel-hover hover:text-danger"
      >
        <Trash2 size={14} />
      </button>
    </div>
  );
}

/**
 * `.env` yükleme.
 *
 * Dosya sunucuya GİTMİYOR: tarayıcıda ayrıştırılıp yalnızca ad/değer
 * çiftleri gönderiliyor. Böylece dosya yükleme uç noktası, boyut sınırı ve
 * geçici dosya temizliği gibi bir yığın iş — ve sırların diske düşmesi
 * ihtimali — hiç doğmuyor.
 */
function EnvUpload({
  onSave,
  saving,
}: {
  onSave: (vars: Array<ParsedEnv & {buildTime?:boolean}>) => Promise<void>;
  saving: boolean;
}) {
  const { t, lang, pick } = usePreferences();
  const [buildTime,setBuildTime]=useState(false);
  const [text, setText] = useState("");
  const [dragging, setDragging] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  const parsed = text.trim() ? parseDotenv(text) : null;

  const readFile = async (file: File) => {
    setText(await file.text());
  };

  return (
    <details className="mt-3 border-t border-panel-border pt-1">
      <summary className="cursor-pointer rounded-lg py-2.5 text-sm font-medium text-fg focus-visible:outline focus-visible:outline-accent">
        {t("dp.envUpload")}
      </summary>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => fileInput.current?.click()}
          className="inline-flex items-center gap-1.5 rounded-full border border-panel-border px-3.5 py-1.5 text-xs text-fg transition-colors hover:bg-panel-hover"
        >
          <Upload size={13} />
          {pick({ tr: "Dosya seç", en: "Choose file", de: "Datei auswählen", fr: "Choisir un fichier", zh: "选择文件" })}
        </button>
        <input
          ref={fileInput}
          type="file"
          accept=".env,.txt,text/plain"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) void readFile(file);
            // Aynı dosya tekrar seçilebilsin diye alan sıfırlanıyor.
            event.target.value = "";
          }}
        />
      </div>

      <p className="mt-1.5 text-xs text-fg-subtle">{t("dp.envUploadHint")}</p>

      <textarea
        aria-label={t("dp.envUpload")}
        value={text}
        onChange={(event) => setText(event.target.value)}
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          const file = event.dataTransfer.files?.[0];
          if (file) void readFile(file);
        }}
        rows={3}
        spellCheck={false}
        placeholder={"DATABASE_URL=postgres://…\nAPI_KEY=…"}
        className={`${inputClass} mt-3 resize-y font-mono text-xs ${
          dragging ? "border-accent/60 bg-accent/5" : ""
        }`}
      />

      <label className="mt-3 flex items-center gap-2 text-xs text-panel-muted"><input type="checkbox" checked={buildTime} onChange={e=>setBuildTime(e.target.checked)} />{envCopy[lang].bulkLabel}</label>
      {parsed && (
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <span className="text-xs text-panel-muted">
            {t("dp.envFound", { count: parsed.vars.length })}
          </span>
          {parsed.invalid.length > 0 && (
            <span className="text-xs text-warning">
              {t("dp.envInvalidLines", {
                lines: parsed.invalid.map((entry) => entry.line).join(", "),
              })}
            </span>
          )}
          <button
            type="button"
            disabled={saving || parsed.vars.length === 0}
            onClick={async () => {
              await onSave(parsed.vars.map(entry=>({...entry,buildTime:buildTime||inferredBuildTime(entry.key)})));
              setText("");
            }}
            className="nv-btn nv-btn-ghost panel-btn-sm ml-auto disabled:opacity-50"
          >
            {t("dp.envUploadSave")}
          </button>
        </div>
      )}
    </details>
  );
}

export function EnvSection({ deploymentId, refreshVersion = 0, onApplied }: { deploymentId: string; refreshVersion?: number; onApplied?: (deployment:ApiDeployment)=>void }) {
  const { t, pick, lang } = usePreferences();
  const c=envCopy[lang];
  const [buildTime,setBuildTime]=useState(false);
  const [applyMode,setApplyMode]=useState<"REBUILD"|"RESTART"|null>(null);
  const [envs, setEnvs] = useState<ApiEnvVar[] | null>(null);
  const [key, setKey] = useState("");
  const [editingKey,setEditingKey]=useState<string|null>(null);
  // Değeri gösterilmeyen değişken boş kutuyla açılır; boş kaydetmek kayıtlı değeri silerdi.
  const editingHidden=editingKey!==null&&envs?.find(env=>env.key===editingKey)?.value_hidden===true;
  const valueInput=useRef<HTMLInputElement>(null);
  const [value, setValue] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<ApiMessage | null>(null);
  const [saving, setSaving] = useState(false);
  const [authorization, setAuthorization] = useState<{
    intent: ReauthIntent;
    run: (token: string) => Promise<void>;
  } | null>(null);

  // Dağıtım veya dış yenileme değiştiğinde önceki hassas değerleri ekranda
  // tutma; yeniden doğrulama iste.
  useEffect(() => {
    setEnvs(null);
    setAuthorization(null);
    setKey("");setValue("");setEditingKey(null);
  }, [deploymentId, refreshVersion]);

  const authorize = (intent: ReauthIntent, run: (token: string) => Promise<void>) => {
    setAuthorization({ intent, run });
  };

  const add = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!key.trim()) return;

    const nextKey = key.trim();
    authorize(databaseReauthIntent.envCreate(deploymentId), async (token) => {
      setSaving(true);
      setError(null);
      try {
        const result = await api.setEnv(deploymentId, nextKey, value, token, buildTime);
        setEnvs(result.envs);
        setKey("");
        setValue("");setEditingKey(null);
        setApplyMode(previous=>previous==="REBUILD"||result.applyMode!=="RESTART"?"REBUILD":"RESTART");
        setNotice(result.applyMode==="RESTART"?c.savedRuntime:c.savedBuild);
      } finally {
        setSaving(false);
      }
    });
  };

  const saveMany = async (vars: Array<ParsedEnv & {buildTime?:boolean}>) => {
    authorize(databaseReauthIntent.envBulk(deploymentId), async (token) => {
      setSaving(true);
      setError(null);
      try {
        const result = await api.setEnvBulk(deploymentId, vars, token);
        setEnvs(result.envs);
        const parts = [t("dp.envSavedCount", { count: result.saved })];
        if (result.skipped.length > 0) {
          parts.push(t("dp.envSkippedCount", { count: result.skipped.length }));
        }
        setApplyMode(previous=>previous==="REBUILD"||result.applyMode!=="RESTART"?"REBUILD":"RESTART");
        setNotice(`${parts.join(" · ")} — ${result.applyMode==="RESTART"?c.savedRuntime:c.savedBuild}`);
      } finally {
        setSaving(false);
      }
    });
  };

  const remove = async (uuid: string) => {
    authorize(databaseReauthIntent.envRemove(deploymentId, uuid), async (token) => {
      const result = await api.removeEnv(deploymentId, uuid, token);
      setEnvs(result.envs);
    });
  };

  return (
    <Card className="p-4 sm:p-5">
      <h2 className="text-sm font-medium text-fg">{t("dp.env")}</h2>

      <p className="mt-2 text-xs leading-5 text-panel-muted">{c.hint}</p>
      <div className="mt-3">
        {envs === null ? (
          <button
            type="button"
            onClick={() =>
              authorize(databaseReauthIntent.envList(deploymentId), async (token) => {
                const result = await api.envs(deploymentId, token);
                setEnvs(result.envs);
              })
            }
            className="rounded-full border border-panel-border px-4 py-2 text-xs font-medium text-fg transition-colors hover:bg-panel-hover"
          >
            {pick({ tr: "Gizli değerleri doğrula ve göster", en: "Verify and show secrets",
 de: "Geheimnisse überprüfen und zeigen",
 fr: "Vérifier et montrer les secrets", zh: "验证并显示机密" })}
          </button>
        ) : envs.length > 0 ? (
          <div>
            {envs.map((env) => (
              <EnvRow key={env.uuid} env={env} onRemove={remove} disabled={saving||authorization!==null} onEdit={entry=>{setEditingKey(entry.key);setKey(entry.key);setValue(entry.value??"");setBuildTime(entry.is_buildtime??false);setNotice(null);valueInput.current?.focus();valueInput.current?.scrollIntoView({block:"center",behavior:"auto"});}} />
            ))}
          </div>
        ) : (
          <p className="text-xs leading-relaxed text-panel-muted">{t("dp.envEmpty")}</p>
        )}
      </div>

      {editingKey && <p className="mt-5 text-xs text-panel-muted">{c.editing}: <code>{editingKey}</code></p>}
      <form onSubmit={add} className="mt-3 grid gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_auto] sm:items-center">
        <input
          value={key}
          readOnly={editingKey!==null}
          aria-label={t("dp.envKey")}
          onChange={(event) => {setKey(event.target.value);setBuildTime(inferredBuildTime(event.target.value.trim()));}}
          placeholder={t("dp.envKey")}
          className={`${inputClass} font-mono min-w-0`}
          autoComplete="off"
        />
        <input
          ref={valueInput}
          value={value}
          aria-label={t("dp.envValue")}
          onChange={(event) => setValue(event.target.value)}
          placeholder={editingHidden ? c.newValue : t("dp.envValue")}
          className={`${inputClass} font-mono min-w-0`}
          autoComplete="off"
        />
        <div className="flex gap-2">
        <button
          type="submit"
          disabled={saving || !key.trim() || (editingHidden && !value)}
          className="nv-btn nv-btn-ghost panel-btn-sm shrink-0 disabled:opacity-50"
        >
          {editingKey?c.save:t("dp.envAdd")}
        </button>
        {editingKey && <button type="button" disabled={saving} className="shrink-0 rounded-xl border border-panel-border px-4 py-2 text-sm" onClick={()=>{setEditingKey(null);setKey("");setValue("");setBuildTime(false)}}>{c.cancel}</button>}
        </div>
      </form>
      {/(?:DATABASE|REDIS)_URL$/.test(key) && <p className="mt-2 text-xs leading-relaxed text-panel-muted">{c.databaseHint}</p>}

      <label className="mt-3 flex items-center gap-2 text-xs text-panel-muted"><input type="checkbox" checked={buildTime} onChange={e=>setBuildTime(e.target.checked)} />{c.buildLabel}</label>
      <EnvUpload onSave={saveMany} saving={saving} />
      {applyMode && <button type="button" disabled={saving} onClick={async()=>{
        setSaving(true);setError(null);
        try{const result=applyMode==="RESTART"?await api.applyRuntimeEnv(deploymentId):await api.redeploy(deploymentId);onApplied?.(result.deployment);setApplyMode(null);setEnvs(null);setNotice(c.applying);}
        catch(caught){setError(apiMessage(caught));}finally{setSaving(false);}
      }} className="nv-btn nv-btn-ghost mt-4 disabled:opacity-50">{applyMode==="RESTART"?c.restart:c.rebuild}</button>}


      {error && <p className="mt-3 text-xs text-danger"><ApiErrorText error={error} /></p>}
      {!error && notice && <p className="mt-3 text-xs text-accent">{notice}</p>}

      {authorization && (
        <DatabaseReauthDialog
          purpose="secrets"
          intent={authorization.intent}
          onClose={() => setAuthorization(null)}
          onAuthorized={async (token) => {
            try {
              await authorization.run(token);
            } catch (caught) {
              setError(apiMessage(caught));
              throw caught;
            }
          }}
        />
      )}
    </Card>
  );
}
