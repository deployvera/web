import { useState } from "react";
import { useSearchParams } from "react-router";
import { api, HostingApiError } from "../api/client";
import PageShell from "../components/page-shell";
import { usePreferences } from "../i18n/context";

export function meta() {
  return [{ title: "DeployVera" }, { name: "robots", content: "noindex, nofollow" }];
}

const copy = {
  tr: { title: "E-posta aboneliğinden çık", body: (e: string) => `${e} adresine DeployVera bülten ve duyuru e-postaları gönderilmesin mi?`, button: "Abonelikten çık", pending: "İşleniyor…", done: "Abonelikten çıkarıldınız. Bu adrese artık bülten ve duyuru e-postası gönderilmeyecek. Hesabınızla ilgili güvenlik ve fatura bildirimleri gönderilmeye devam eder.", invalid: "Bağlantı geçersiz ya da süresi dolmuş.", failed: "İşlem şu anda tamamlanamadı. Lütfen tekrar deneyin." },
  en: { title: "Unsubscribe from e-mails", body: (e: string) => `Stop sending DeployVera newsletters and announcements to ${e}?`, button: "Unsubscribe", pending: "Working…", done: "You are unsubscribed. This address will no longer receive newsletters or announcements. Security and billing notices about your account will still be sent.", invalid: "This link is invalid or has expired.", failed: "We could not complete this right now. Please try again." },
  de: { title: "E-Mails abbestellen", body: (e: string) => `Keine DeployVera-Newsletter und -Ankündigungen mehr an ${e} senden?`, button: "Abbestellen", pending: "Wird verarbeitet…", done: "Sie wurden abgemeldet. An diese Adresse werden keine Newsletter oder Ankündigungen mehr gesendet. Sicherheits- und Rechnungshinweise zu Ihrem Konto werden weiterhin versendet.", invalid: "Dieser Link ist ungültig oder abgelaufen.", failed: "Das konnte gerade nicht abgeschlossen werden. Bitte erneut versuchen." },
  fr: { title: "Se désabonner des e-mails", body: (e: string) => `Ne plus envoyer les newsletters et annonces DeployVera à ${e} ?`, button: "Se désabonner", pending: "Traitement…", done: "Vous êtes désabonné. Cette adresse ne recevra plus de newsletters ni d’annonces. Les notifications de sécurité et de facturation de votre compte continueront d’être envoyées.", invalid: "Ce lien est invalide ou a expiré.", failed: "Impossible de terminer l’opération pour le moment. Veuillez réessayer." },
  zh: { title: "取消订阅邮件", body: (e: string) => `不再向 ${e} 发送 DeployVera 通讯和公告邮件？`, button: "取消订阅", pending: "处理中…", done: "您已取消订阅。此邮箱将不再收到通讯和公告邮件，但仍会收到与账户相关的安全和账单通知。", invalid: "链接无效或已过期。", failed: "暂时无法完成，请重试。" },
} as const;

export default function Unsubscribe() {
  const { lang } = usePreferences();
  const c = copy[lang];
  const [params] = useSearchParams();
  const email = params.get("e") ?? "";
  const token = params.get("t") ?? "";
  const [state, setState] = useState<"idle" | "pending" | "done" | "invalid" | "failed">(email && token ? "idle" : "invalid");

  // İstek yalnızca düğmeyle gider; bağlantı önizleyen tarayıcılar aboneliği kapatamaz.
  const submit = async () => {
    setState("pending");
    try {
      await api.unsubscribeNewsletter(email, token);
      setState("done");
    } catch (error) {
      setState(error instanceof HostingApiError && error.code === "UNSUBSCRIBE_INVALID" ? "invalid" : "failed");
    }
  };

  return (
    <PageShell>
      <section className="mx-auto flex min-h-[55vh] max-w-lg flex-col items-center justify-center px-6 py-20 text-center">
        <h1 className="text-3xl tracking-[-0.04em] text-fg">{c.title}</h1>
        {state === "done" ? (
          <p role="status" className="mt-4 text-fg-muted">{c.done}</p>
        ) : state === "invalid" ? (
          <p role="alert" className="mt-4 text-danger">{c.invalid}</p>
        ) : (
          <>
            <p className="mt-4 break-all text-fg-muted">{c.body(email)}</p>
            <button type="button" onClick={() => void submit()} disabled={state === "pending"} className="nv-btn nv-btn-primary mt-8 disabled:opacity-60">
              {state === "pending" ? c.pending : c.button}
            </button>
            {state === "failed" && <p role="alert" className="mt-4 text-sm text-danger">{c.failed}</p>}
          </>
        )}
      </section>
    </PageShell>
  );
}
