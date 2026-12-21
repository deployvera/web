import type { Route } from "./+types/contact";
import { useState } from "react";
import { Mail, MapPin, Phone } from "lucide-react";
import { api } from "../api/client";
import { apiMessage, type ApiMessage } from "../api/errors";
import PageShell from "../components/page-shell";
import { COMPANY } from "../legal/documents";
import { usePreferences } from "../i18n/context";
import { canonicalTag, ogTags, langFromMatches } from "../i18n/meta";

const META_TITLE: Record<keyof typeof copy, string> = { tr: "Docker Hosting Desteği ve İletişim", en: "Contact Docker Hosting Support", de: "Docker-Hosting-Support kontaktieren", fr: "Contacter le support d’hébergement Docker", zh: "联系 Docker 托管支持" };

export function meta({ matches }: Route.MetaArgs) {
  const lang = langFromMatches(matches);
  const title = `${META_TITLE[lang]} — DeployVera`;
  const description = copy[lang].lead;
  return [{ title }, { name: "description", content: description }, canonicalTag("/contact"), ...ogTags({ title, description, path: "/contact", lang })];
}

const copy = {
  tr: { eyebrow: "İletişim", title: "Bize ulaşın.", lead: "Teknik destek için müşteri panelinden destek talebi açabilir, diğer konular için aşağıdaki formu kullanabilirsiniz.", email: "E-posta", phone: "Telefon", address: "Adres", business: "İşletme", registration: "Tescil durumu", pending: "Vergi/MERSİS/KEP bilgileri kuruluş süreci tamamlandıktan sonra yayımlanacaktır.", formTitle: "Mesaj gönderin", name: "Adınız", subject: "Konu", message: "Mesajınız", send: "Gönder", sending: "Gönderiliyor…", sent: "Mesajınız alındı. Yanıtımız e-posta adresinize gelecek.", invalid: "Lütfen tüm alanları geçerli biçimde doldurun." },
  en: { eyebrow: "Contact", title: "Get in touch.", lead: "Open a support ticket in the client area for technical help, or use the form below for other enquiries.", email: "Email", phone: "Phone", address: "Address", business: "Business", registration: "Registration status", pending: "Tax, MERSIS and KEP details will be published after business registration is completed.", formTitle: "Send a message", name: "Your name", subject: "Subject", message: "Your message", send: "Send", sending: "Sending…", sent: "We received your message. Our reply will be sent to your email address.", invalid: "Please complete every field with valid information." },
 de: { eyebrow: "Kontakt", title: "Kontaktieren Sie uns.", lead: "Öffnen Sie ein Support-Ticket im Kundenbereich für technische Hilfe oder nutzen Sie das untenstehende Formular für andere Anfragen.", email: "E-Mail", phone: "Telefon", address: "Anschrift", business: "Unternehmen", registration: "Registrierungsstatus", pending: "Steuer-, MERSIS- und KEP-Details werden nach Abschluss der Unternehmensregistrierung veröffentlicht.", formTitle: "Nachricht senden", name: "Ihr Name", subject: "Betreff", message: "Ihre Nachricht", send: "Senden", sending: "Senden...", sent: "Wir haben Ihre Nachricht erhalten. Unsere Antwort wird an Ihre E-Mail-Adresse gesendet.", invalid: "Bitte füllen Sie jedes Feld mit gültigen Informationen aus." },
 fr: { eyebrow: "Contact", title: "Contactez-nous.", lead: "Ouvrez un ticket d'assistance dans l’espace client pour obtenir de l'aide technique, ou utilisez le formulaire ci-dessous pour d'autres demandes.", email: "E-mail", phone: "Téléphone", address: "Adresse", business: "Entreprise", registration: "Immatriculation", pending: "Les numéros fiscal, MERSIS et KEP seront publiés une fois l’immatriculation terminée.", formTitle: "Envoyer un message", name: "Votre nom", subject: "Objet", message: "Votre message", send: "Envoyer", sending: "Envoyer...", sent: "Nous avons reçu votre message. Notre réponse sera envoyée à votre adresse e-mail.", invalid: "Veuillez remplir chaque champ avec des informations valides." },
  zh: { eyebrow: "联系我们", title: "与我们联系。", lead: "技术支持请在客户中心提交工单，其他事项可使用下方表单。", email: "电子邮箱", phone: "电话", address: "地址", business: "经营主体", registration: "登记状态", pending: "税务、MERSIS 和 KEP 信息将在企业登记完成后公布。", formTitle: "发送消息", name: "姓名", subject: "主题", message: "消息", send: "发送", sending: "正在发送…", sent: "我们已收到你的消息，回复将发送至你的邮箱。", invalid: "请正确填写所有字段。" },
};

export default function Contact() {
  const { lang } = usePreferences();
  const c = copy[lang];
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "", website: "" });
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<ApiMessage | null>(null);
  const submit = async (event: React.FormEvent) => {
    event.preventDefault(); setBusy(true); setSent(false); setError(null);
    try {
      await api.contact({ ...form, lang });
      setSent(true); setForm({ name: "", email: "", subject: "", message: "", website: "" });
    } catch (caught) { setError(apiMessage(caught)); }
    finally { setBusy(false); }
  };
  const input = "mt-2 w-full rounded-xl border border-line-strong bg-bg px-4 py-3 text-sm text-fg outline-none placeholder:text-fg-subtle focus:border-accent focus:ring-2 focus:ring-accent/30";
  return (
    <PageShell>
      <main className="mx-auto min-h-[70vh] max-w-5xl px-5 py-24 sm:px-6 sm:py-32">
        <p className="nv-mono font-medium text-accent">{c.eyebrow}</p>
        <h1 className="mt-5 text-5xl tracking-[-0.05em] text-fg sm:text-7xl">{c.title}</h1>
        <p className="mt-6 max-w-2xl text-base leading-7 text-fg-muted">{c.lead}</p>

        <section className="mt-12 grid gap-4 sm:grid-cols-3">
          <a className="rounded-3xl border border-line bg-surface p-6 text-fg" href={`mailto:${COMPANY.email}`}><Mail className="text-accent" /><strong className="mt-5 block">{c.email}</strong><span className="mt-2 block text-sm text-fg-muted">{COMPANY.email}</span></a>
          <a className="rounded-3xl border border-line bg-surface p-6 text-fg" href={`tel:${COMPANY.phone.replace(/(?!^\+)\D/g, "")}`}><Phone className="text-accent" /><strong className="mt-5 block">{c.phone}</strong><span className="mt-2 block text-sm text-fg-muted">{COMPANY.phone}</span></a>
          <div className="rounded-3xl border border-line bg-surface p-6 text-fg"><MapPin className="text-accent" /><strong className="mt-5 block">{c.address}</strong><span className="mt-2 block text-sm leading-6 text-fg-muted">{COMPANY.address}</span></div>
        </section>

        <section className="mt-8 rounded-3xl border border-line bg-surface p-7 text-sm leading-7 text-fg-muted">
          <p><strong className="text-fg">{c.business}:</strong> {COMPANY.legalName} — {COMPANY.brand}</p>
          <p><strong className="text-fg">{c.registration}:</strong> {COMPANY.registrationStatus}</p>
          <p>{c.pending}</p>
        </section>

        <section className="mt-8 rounded-3xl border border-line bg-surface p-6 sm:p-8">
          <h2 className="text-xl font-semibold text-fg">{c.formTitle}</h2>
          <form onSubmit={(event) => void submit(event)} className="mt-6 grid gap-4 sm:grid-cols-2">
            <label className="text-xs font-medium text-fg-muted">{c.name}<input required minLength={2} maxLength={100} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={input} /></label>
            <label className="text-xs font-medium text-fg-muted">{c.email}<input required type="email" maxLength={254} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={input} /></label>
            <label className="text-xs font-medium text-fg-muted sm:col-span-2">{c.subject}<input required minLength={3} maxLength={160} value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} className={input} /></label>
            <label className="text-xs font-medium text-fg-muted sm:col-span-2">{c.message}<textarea required minLength={10} maxLength={5000} rows={6} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className={`${input} resize-y`} /></label>
            <label className="absolute -left-[9999px]" aria-hidden="true">Website<input tabIndex={-1} autoComplete="off" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} /></label>
            <div className="sm:col-span-2">
              {sent && <p className="mb-3 text-sm text-success">{c.sent}</p>}
              {error && <p role="alert" className="mb-3 text-sm text-danger">{c.invalid}</p>}
              <button disabled={busy} className="nv-btn nv-btn-primary disabled:opacity-50">{busy ? c.sending : c.send}</button>
            </div>
          </form>
        </section>
      </main>
    </PageShell>
  );
}
