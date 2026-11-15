import { useState } from "react";
import { Link, useSearchParams } from "react-router";
import { api } from "../api/client";
import PageShell from "../components/page-shell";
import { usePreferences } from "../i18n/context";
import { confirmErrorState, initialConfirmState, type ConfirmState } from "./newsletter-confirm-state";

export function meta() {
  return [{ title: "DeployVera" }, { name: "robots", content: "noindex, nofollow" }];
}

const copy = {
  tr: { title: "Bülten aboneliğini onayla", body: (e: string) => `${e} adresinin DeployVera bülteni ve duyuru e-postalarına abone olmasını onaylıyor musunuz?`, button: "Aboneliği onayla", pending: "İşleniyor…", done: "Aboneliğiniz onaylandı. Bülten ve duyuru e-postaları bu adrese gönderilecek.", invalid: "Onay bağlantısı geçersiz ya da süresi dolmuş. Sayfanın altındaki bülten formundan yeniden abone olarak yeni bir onay e-postası isteyebilirsiniz.", failed: "İşlem şu anda tamamlanamadı. Lütfen tekrar deneyin.", home: "Ana sayfaya dön" },
  en: { title: "Confirm your subscription", body: (e: string) => `Confirm that ${e} should receive DeployVera newsletters and announcements?`, button: "Confirm subscription", pending: "Working…", done: "Your subscription is confirmed. This address will now receive newsletters and announcements.", invalid: "This confirmation link is invalid or has expired. You can subscribe again with the newsletter form at the bottom of the page to get a new confirmation email.", failed: "We could not complete this right now. Please try again.", home: "Back to home" },
  de: { title: "Abo bestätigen", body: (e: string) => `Bestätigen, dass ${e} DeployVera-Newsletter und -Ankündigungen erhalten soll?`, button: "Abo bestätigen", pending: "Wird verarbeitet…", done: "Ihr Abo ist bestätigt. Diese Adresse erhält ab jetzt Newsletter und Ankündigungen.", invalid: "Dieser Bestätigungslink ist ungültig oder abgelaufen. Mit dem Newsletter-Formular am Seitenende können Sie sich erneut anmelden und erhalten eine neue Bestätigungs-E-Mail.", failed: "Das konnte gerade nicht abgeschlossen werden. Bitte erneut versuchen.", home: "Zur Startseite" },
  fr: { title: "Confirmer l’abonnement", body: (e: string) => `Confirmer que ${e} doit recevoir les newsletters et annonces DeployVera ?`, button: "Confirmer l’abonnement", pending: "Traitement…", done: "Votre abonnement est confirmé. Cette adresse recevra désormais les newsletters et annonces.", invalid: "Ce lien de confirmation est invalide ou a expiré. Vous pouvez vous réabonner avec le formulaire en bas de page pour recevoir un nouvel e-mail de confirmation.", failed: "Impossible de terminer l’opération pour le moment. Veuillez réessayer.", home: "Retour à l’accueil" },
  zh: { title: "确认订阅", body: (e: string) => `确认 ${e} 接收 DeployVera 通讯和公告邮件？`, button: "确认订阅", pending: "处理中…", done: "订阅已确认。此邮箱今后将收到通讯和公告邮件。", invalid: "确认链接无效或已过期。您可以通过页面底部的订阅表单重新订阅，以获取新的确认邮件。", failed: "暂时无法完成，请重试。", home: "返回首页" },
} as const;

export default function NewsletterConfirm() {
  const { lang } = usePreferences();
  const c = copy[lang];
  const [params] = useSearchParams();
  const email = params.get("e") ?? "";
  const token = params.get("t") ?? "";
  const [state, setState] = useState<ConfirmState>(initialConfirmState(email, token));

  // İstek yalnızca düğmeyle gider; bağlantıyı önceden açan posta tarayıcıları aboneliği onaylayamaz.
  const submit = async () => {
    setState("pending");
    try {
      await api.confirmNewsletter(email, token);
      setState("done");
    } catch (error) {
      setState(confirmErrorState(error));
    }
  };

  return (
    <PageShell>
      <section className="mx-auto flex min-h-[55vh] max-w-lg flex-col items-center justify-center px-6 py-20 text-center">
        <h1 className="text-3xl tracking-[-0.04em] text-fg">{c.title}</h1>
        {state === "done" ? (
          <p role="status" className="mt-4 text-fg-muted">{c.done}</p>
        ) : state === "invalid" ? (
          <>
            <p role="alert" className="mt-4 text-danger">{c.invalid}</p>
            <Link to="/" className="nv-btn nv-btn-primary mt-8">{c.home}</Link>
          </>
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
