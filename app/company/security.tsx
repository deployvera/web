import { ArrowRight, BadgeCheck, KeyRound, LockKeyhole, MailWarning, ShieldCheck } from "lucide-react";
import { Link } from "react-router";
import type { Route } from "./+types/security";
import PageShell from "../components/page-shell";
import { COMPANY } from "../legal/documents";
import { usePreferences } from "../i18n/context";
import { canonicalTag, ogTags, langFromMatches } from "../i18n/meta";

const META_TITLE: Record<keyof typeof copy, string> = { tr: "Docker Hosting Güvenliği", en: "Docker Hosting Security", de: "Sicherheit beim Docker-Hosting", fr: "Sécurité de l’hébergement Docker", zh: "Docker 托管安全" };

export function meta({ matches }: Route.MetaArgs) {
  const lang = langFromMatches(matches);
  const title = `${META_TITLE[lang]} — DeployVera`;
  const description = copy[lang].lead;
  return [{ title }, { name: "description", content: description }, canonicalTag("/security"), ...ogTags({ title, description, path: "/security", lang })];
}

const copy = {
  tr: {
    eyebrow: "GÜVENLİK MERKEZİ",
    title: "Hesabınızın ve projenizin güvenliği, birlikte yürüttüğümüz bir iş.",
    lead: "DeployVera altyapı ve erişim kontrollerini işletir; güçlü şifre, iki aşamalı doğrulama ve anahtarlarınızın gizliliği ise sizin kontrolünüzdedir.",
    protectTitle: "Hesabınızı korumak için",
    protect: [
      ["Benzersiz ve güçlü bir şifre kullanın", "DeployVera şifrenizi başka bir hizmette tekrar kullanmayın; mümkünse parola yöneticisi kullanın."],
      ["Doğrulama kodlarını paylaşmayın", "Destek ekibi sizden şifre, TOTP kodu veya erişim anahtarı istemez."],
      ["Anahtarlarınızı projeden ayrı tutun", "Parola ve API anahtarlarını Git deposuna koymayın; ortam değişkenleri olarak tanımlayın ve şüphede yenileyin."],
    ],
    controlsTitle: "Platformda uyguladığımız kontroller",
    controls: [
      "Uygulama ile panel arasındaki aktarım şifreli bağlantıyla yapılır.",
      "Hassas işlemler için rol ve ek doğrulama kontrolleri uygulanır.",
      "Güvenlik ve yönetim olayları incelenebilmesi için kayıt altına alınır.",
    ],
    reportTitle: "Şüpheli bir durum mu fark ettiniz?",
    reportBody: "Şüpheli hesap erişimi, veri sızıntısı veya güvenlik açığı düşünüyorsanız bize yazın. Mesajınıza şifre, TOTP kodu, canlı API anahtarı ya da müşteri verisi eklemeyin.",
    reportCta: "Güvenlik ekibine yaz",
    privacyCta: "Gizlilik politikasını oku",
    technical: "Güvenlik araştırmacıları için teknik bildirim bilgileri security.txt dosyasında yer alır.",
    technicalLink: "Teknik bildirim bilgileri",
  },
  en: {
    eyebrow: "SECURITY CENTRE",
    title: "Keeping your account and project secure is a shared effort.",
    lead: "DeployVera operates infrastructure and access controls; strong passwords, two-factor authentication, and protecting your secrets remain in your hands.",
    protectTitle: "Protect your account",
    protect: [
      ["Use a unique, strong password", "Do not reuse your DeployVera password elsewhere; use a password manager when possible."],
      ["Never share verification codes", "Support will never ask for your password, TOTP code, or access token."],
      ["Keep secrets out of your repository", "Use environment variables for passwords and API keys, and rotate them if you suspect exposure."],
    ],
    controlsTitle: "Controls we apply on the platform",
    controls: [
      "Traffic between the application and panel uses encrypted connections.",
      "Sensitive actions are protected with role and additional verification controls.",
      "Security and management events are recorded so they can be reviewed.",
    ],
    reportTitle: "Noticed something suspicious?",
    reportBody: "Write to us if you suspect unauthorised access, a data exposure, or a security issue. Do not include passwords, TOTP codes, live API keys, or customer data in your message.",
    reportCta: "Contact security",
    privacyCta: "Read privacy policy",
    technical: "Technical reporting details for security researchers are available in security.txt.",
    technicalLink: "Technical reporting details",
  },
 de: {
    eyebrow: "SICHERHEITSZENTRUM",
    title: "Ihr Konto und Ihr Projekt sicher zu halten, ist eine gemeinsame Anstrengung.",
    lead: "DeployVera betreibt Infrastruktur- und Zugriffskontrollen; starke Passwörter, Zwei-Faktor-Authentifizierung und Schutz Ihrer Geheimnisse bleiben in Ihren Händen.",
    protectTitle: "Schützen Sie Ihr Konto",
    protect: [
      ["Verwenden Sie ein einzigartiges, starkes Passwort", "Verwenden Sie Ihr DeployVera-Passwort nicht anderswo; verwenden Sie, wenn möglich, einen Passwort-Manager."],
      ["Verifizierungscodes niemals teilen", "Support wird nie nach Ihrem Passwort, TOTP-Code oder Token fragen."],
      ["Halten Sie Geheimnisse aus Ihrem Repository heraus", "Verwenden Sie Umgebungsvariablen für Passwörter und API-Schlüssel und drehen Sie sie, wenn Sie die Exposition vermuten."],
    ],
    controlsTitle: "Unsere Schutzmaßnahmen auf der Plattform",
    controls: [
      "Der Traffic zwischen Anwendung und Panel nutzt verschlüsselte Verbindungen.",
      "Heikle Aktionen sind durch Rollen und eine zusätzliche Bestätigung geschützt.",
      "Sicherheits- und Verwaltungsereignisse werden protokolliert und lassen sich nachvollziehen.",
    ],
    reportTitle: "Haben Sie etwas Verdächtiges bemerkt?",
    reportBody: "Schreiben Sie uns, wenn Sie einen unbefugten Zugriff, ein Datenleck oder ein Sicherheitsproblem vermuten. Geben Sie in Ihrer Nachricht keine Passwörter, TOTP-Codes, Live-API-Schlüssel oder Kundendaten ein.",
    reportCta: "Sicherheitsteam kontaktieren",
    privacyCta: "Datenschutzerklärung lesen",
    technical: "Technische Angaben für Sicherheitsforscher stehen in der security.txt.",
    technicalLink: "Hinweise zur Meldung",
  },
 fr: {
    eyebrow: "CENTRE DE SÉCURITÉ",
    title: "La sécurité de votre compte et de votre projet se joue à deux.",
    lead: "DeployVera exploite l'infrastructure et les contrôles d'accès; les mots de passe forts, l'authentification à deux facteurs et la protection de vos secrets restent entre vos mains.",
    protectTitle: "Protégez votre compte",
    protect: [
      ["Utilisez un mot de passe unique et fort", "N'utilisez pas votre mot de passe DeployVera ailleurs; utilisez un gestionnaire de mots de passe lorsque c'est possible."],
      ["Ne jamais partager les codes de vérification", "Le support ne demandera jamais votre mot de passe, code TOTP, ou jeton d'accès."],
      ["Gardez les secrets hors de votre dépôt", "Utilisez des variables d'environnement pour les mots de passe et les clés API, et renouvelez-les au moindre soupçon de fuite."],
    ],
    controlsTitle: "Contrôles que nous appliquons sur la plateforme",
    controls: [
      "Le trafic entre l'application et le panneau utilise des connexions cryptées.",
      "Les actions sensibles sont protégées par des contrôles de rôle et de vérification supplémentaires.",
      "Les événements de sécurité et de gestion sont enregistrés afin qu'ils puissent être examinés.",
    ],
    reportTitle: "Quelque chose de suspect ?",
    reportBody: "Écrivez-nous si vous soupçonnez un accès non autorisé, une fuite de données ou un problème de sécurité. N'incluez pas les mots de passe, les codes TOTP, de clé d’API active ni de données client dans votre message.",
    reportCta: "Contacter l’équipe de sécurité",
    privacyCta: "Lire la politique de confidentialité",
    technical: "Les chercheurs en sécurité trouveront les détails techniques dans security.txt.",
    technicalLink: "Comment signaler une faille",
  },
  zh: {
    eyebrow: "安全中心",
    title: "账户和项目的安全，需要我们一起守住。",
    lead: "DeployVera 负责基础设施和访问控制；强密码、双因素验证以及机密信息保护还得靠你。",
    protectTitle: "保护你的账户",
    protect: [
      ["使用唯一且强度高的密码", "不要在其他服务重复使用 DeployVera 密码；尽可能使用密码管理器。"],
      ["切勿分享验证码", "支持团队不会向你索要密码、TOTP 验证码或访问令牌。"],
      ["不要把机密信息放进仓库", "将密码和 API 密钥设为环境变量；怀疑泄露时请立即轮换。"],
    ],
    controlsTitle: "平台采用的控制措施",
    controls: [
      "应用与控制台之间的流量使用加密连接。",
      "敏感操作受到角色和额外验证控制保护。",
      "安全和管理事件会被记录以便后续审查。",
    ],
    reportTitle: "发现可疑情况？",
    reportBody: "如果你怀疑存在未授权访问、数据泄露或安全问题，请联系我们。请勿在消息中包含密码、TOTP 验证码、有效 API 密钥或客户数据。",
    reportCta: "联系安全团队",
    privacyCta: "阅读隐私政策",
    technical: "安全研究人员可在 security.txt 中找到技术报告信息。",
    technicalLink: "技术报告信息",
  },
} as const;

const icons = [LockKeyhole, BadgeCheck, KeyRound];

export default function SecurityPage() {
  const { lang } = usePreferences();
  const t = copy[lang];

  return (
    <PageShell>
      <section className="overflow-hidden bg-bg text-fg">
        <div className="relative border-b border-line px-5 pb-20 pt-24 sm:px-8 sm:pb-28 sm:pt-32">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_74%_12%,color-mix(in_srgb,var(--color-accent)_14%,transparent),transparent_37%)]" />
          <div className="relative mx-auto max-w-6xl">
            <ShieldCheck className="text-accent" size={32} strokeWidth={1.6} />
            <p className="mt-8 text-xs font-semibold tracking-[0.28em] text-accent">{t.eyebrow}</p>
            <h1 className="mt-5 max-w-5xl text-5xl font-medium leading-[0.98] tracking-[-0.055em] sm:text-7xl">{t.title}</h1>
            <p className="mt-8 max-w-3xl text-lg leading-8 text-fg-muted sm:text-xl">{t.lead}</p>
          </div>
        </div>

        <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-28">
          <h2 className="text-3xl font-medium tracking-[-0.04em] sm:text-4xl">{t.protectTitle}</h2>
          <div className="mt-9 grid gap-px overflow-hidden rounded-3xl border border-line bg-line lg:grid-cols-3">
            {t.protect.map(([title, body], index) => {
              const Icon = icons[index];
              return <article key={title} className="bg-bg p-8 sm:p-9"><Icon className="text-accent" size={24} strokeWidth={1.7} /><h3 className="mt-10 text-xl font-semibold tracking-[-0.025em]">{title}</h3><p className="mt-3 text-sm leading-7 text-fg-muted">{body}</p></article>;
            })}
          </div>

          <div className="mt-20 grid gap-8 lg:grid-cols-2">
            <article className="rounded-3xl border border-line bg-surface p-8 sm:p-10">
              <ShieldCheck className="text-accent" size={26} strokeWidth={1.7} />
              <h2 className="mt-8 text-2xl font-semibold tracking-[-0.035em]">{t.controlsTitle}</h2>
              <ul className="mt-6 space-y-4 text-sm leading-7 text-fg-muted">{t.controls.map((item) => <li key={item} className="flex gap-3"><BadgeCheck className="mt-1 shrink-0 text-accent" size={16} />{item}</li>)}</ul>
            </article>
            <article className="rounded-3xl border border-accent/30 bg-accent/[0.07] p-8 sm:p-10">
              <MailWarning className="text-accent" size={26} strokeWidth={1.7} />
              <h2 className="mt-8 text-2xl font-semibold tracking-[-0.035em]">{t.reportTitle}</h2>
              <p className="mt-4 text-sm leading-7 text-fg-muted">{t.reportBody}</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <a href={`mailto:${COMPANY.email}?subject=Güvenlik%20bildirimi`} className="nv-btn nv-btn-primary inline-flex items-center gap-2">{t.reportCta}<ArrowRight size={16} /></a>
                <Link viewTransition to="/legal/privacy-policy" className="nv-btn nv-btn-ghost inline-flex items-center gap-2">{t.privacyCta}</Link>
              </div>
            </article>
          </div>

          <p className="mt-12 text-center text-sm leading-7 text-fg-subtle">{t.technical} <a className="text-accent hover:underline" href="/.well-known/security.txt">{t.technicalLink}</a></p>
        </div>
      </section>
    </PageShell>
  );
}
