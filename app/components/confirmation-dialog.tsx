import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { useLocation } from "react-router";
import { X } from "lucide-react";
import { usePreferences } from "../i18n/context";

type Result = boolean | string | null;
type Request = { id: number; message: string; kind: "confirm" | "prompt" | "notice"; initialValue: string; resolve: (value: Result) => void };
let nextId = 0;
let show: ((request: Request) => void) | null = null;
const ask = (kind: Request["kind"], message: string, initialValue = "") => new Promise<Result>(resolve => {
  if (show) show({ id: ++nextId, kind, message, initialValue, resolve }); else resolve(null);
});
export const confirmAction = async (message: string) => (await ask("confirm", message)) === true;
export const promptAction = async (message: string, initialValue = ""): Promise<string | null> => {
  const result = await ask("prompt", message, initialValue);
  return typeof result === "string" ? result : null;
};
export const notifyAction = async (message: string) => (await ask("notice", message)) === true;

export function Modal({ title, children, onClose, descriptionId }: { title: string; children: ReactNode; onClose: () => void; descriptionId?: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  const { pick } = usePreferences();
  useEffect(() => {
    const dialog = ref.current;
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    dialog?.showModal();
    dialog?.querySelector<HTMLElement>("[data-dialog-focus]")?.focus();
    return () => { dialog?.close(); if(previous?.isConnected) previous.focus(); };
  }, []);
  return <dialog ref={ref} aria-labelledby={id} aria-describedby={descriptionId} onCancel={event => { event.preventDefault(); onClose(); }} onClick={event=>{if(event.target===event.currentTarget)onClose();}} className="panel-modal-surface m-auto max-h-[85svh] w-[min(560px,calc(100%_-_32px))] overflow-auto rounded-2xl border border-panel-border bg-panel-card p-0 text-fg shadow-2xl backdrop:bg-black/65 backdrop:backdrop-blur-sm">
    <div className="flex items-start justify-between gap-5 border-b border-panel-border px-6 py-5"><h2 id={id} className="min-w-0 break-words text-lg font-semibold">{title}</h2><button type="button" onClick={onClose} aria-label={pick({tr:"Kapat",en:"Close",de:"Schließen",fr:"Fermer",zh:"关闭"})} className="shrink-0 rounded-lg p-1 text-fg-muted hover:bg-panel-hover"><X size={20} aria-hidden="true" /></button></div>
    <div className="p-6">{children}</div>
  </dialog>;
}
const copy = {
 tr:{confirm:"İşlemi onayla",prompt:"Bilgi gir",notice:"Bilgi",cancel:"Vazgeç",accept:"Onayla",continue:"Devam et",close:"Kapat"},
 en:{confirm:"Confirm action",prompt:"Enter details",notice:"Notice",cancel:"Cancel",accept:"Confirm",continue:"Continue",close:"Close"},
 de:{confirm:"Aktion bestätigen",prompt:"Angaben eingeben",notice:"Hinweis",cancel:"Abbrechen",accept:"Bestätigen",continue:"Weiter",close:"Schließen"},
 fr:{confirm:"Confirmer l’action",prompt:"Saisir les informations",notice:"Information",cancel:"Annuler",accept:"Confirmer",continue:"Continuer",close:"Fermer"},
 zh:{confirm:"确认操作",prompt:"输入信息",notice:"提示",cancel:"取消",accept:"确认",continue:"继续",close:"关闭"},
};
export function ConfirmationProvider({ children }: { children: ReactNode }) {
  const { lang } = usePreferences();const c=copy[lang];const location=useLocation();const label=useId();
  const [request, setRequest] = useState<Request | null>(null);
  const [value,setValue]=useState("");const pending = useRef<Request | null>(null);
  useEffect(() => {
    show = next => { pending.current?.resolve(null);pending.current=next;setValue(next.initialValue);setRequest(next); };
    return () => { show=null;pending.current?.resolve(null);pending.current=null; };
  }, []);
  useEffect(()=>{pending.current?.resolve(null);pending.current=null;setRequest(null);},[location.key]);
  const finish=(result:Result)=>{pending.current?.resolve(result);pending.current=null;setRequest(null);};
  return <>{children}{request && <Modal key={request.id} title={c[request.kind]} descriptionId={label} onClose={()=>finish(null)}>
    <form onSubmit={event=>{event.preventDefault();finish(request.kind==="prompt"?value:true);}}>
      <p id={label} className="whitespace-pre-line break-words text-sm leading-7 text-fg-muted">{request.message}</p>
      {request.kind==="prompt" && <input aria-labelledby={label} data-dialog-focus="" autoFocus autoComplete="off" maxLength={4096} value={value} onChange={event=>setValue(event.target.value)} onFocus={event=>event.currentTarget.select()} className="mt-4 w-full rounded-xl border border-panel-border bg-panel-bg px-4 py-3 text-sm text-fg outline-none focus:border-accent"/>}
      <div className="mt-7 flex flex-wrap justify-end gap-3">
        {request.kind!=="notice" && <button type="button" data-dialog-focus={request.kind==="confirm"?"":undefined} autoFocus={request.kind==="confirm"} onClick={()=>finish(null)} className="rounded-full border border-panel-border px-5 py-2.5 text-sm hover:bg-panel-hover">{c.cancel}</button>}
        <button type="submit" data-dialog-focus={request.kind==="notice"?"":undefined} autoFocus={request.kind==="notice"} className="rounded-full bg-brand px-5 py-2.5 text-sm font-medium text-brand-ink hover:bg-brand-dark">{request.kind==="notice"?c.close:request.kind==="prompt"?c.continue:c.accept}</button>
      </div>
    </form>
  </Modal>}</>;
}
