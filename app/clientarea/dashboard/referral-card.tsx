import { useEffect, useRef, useState } from "react";
import { BadgePercent, Check, ChevronRight, Copy, Gift, Link2, Share2, UserPlus } from "lucide-react";
import { usePreferences } from "../../i18n/context";
import { Card } from "../ui";

/** Davet kartı: adımlar, istatistikler, kopyalanabilir bağlantı ve paylaşım düğmeleri. */
export function ReferralCard({
  inviteUrl,
  totalInvited,
  discountPercent,
}: {
  inviteUrl: string;
  totalInvited: number;
  discountPercent: number;
}) {
  const { pick } = usePreferences();
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const shareText = pick({
    tr: "Uygulamalarımı DeployVera ile yayına alıyorum — git push ve canlıda. Benim linkimle kaydol, ikimiz de %20 indirim kazanalım:",
    en: "I deploy my apps with DeployVera — git push and it's live. Sign up with my link and we both get 20% off:",
    de: "Ich deploye meine Apps mit DeployVera — git push und es ist live. Melde dich mit meinem Link an, dann sparen wir beide 20 %:",
    fr: "Je déploie mes apps avec DeployVera — git push et c'est en ligne. Inscris-toi avec mon lien et on a tous les deux 20 % de réduction :",
    zh: "我用 DeployVera 部署应用 — git push 即上线。通过我的链接注册，我们都能享受 20% 折扣：",
  });
  const q = encodeURIComponent;
  const shares = [
    { key: "x", label: "X", href: `https://x.com/intent/post?text=${q(shareText)}&url=${q(inviteUrl)}` },
    { key: "linkedin", label: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${q(inviteUrl)}` },
    { key: "whatsapp", label: "WhatsApp", href: `https://wa.me/?text=${q(`${shareText} ${inviteUrl}`)}` },
  ];

  const steps = [
    { icon: Link2, label: pick({ tr: "Linkini paylaş", en: "Share your link", de: "Link teilen", fr: "Partagez votre lien", zh: "分享您的链接" }) },
    { icon: UserPlus, label: pick({ tr: "Arkadaşın kaydolur", en: "Your friend signs up", de: "Dein Freund registriert sich", fr: "Votre ami s'inscrit", zh: "好友注册" }) },
    { icon: BadgePercent, label: pick({ tr: "İkiniz de %20 indirim", en: "You both get 20% off", de: "Ihr bekommt beide 20 % Rabatt", fr: "20 % de réduction chacun", zh: "双方各享 20% 折扣" }) },
  ];

  return (
    <Card className="p-5 sm:p-6">
      <div className="flex items-start gap-4">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent/10 text-accent">
          <Gift size={22} aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <span className="nv-chip">{pick({ tr: "%20 + %20", en: "20% + 20%", de: "20 % + 20 %", fr: "20 % + 20 %", zh: "20% + 20%" })}</span>
          <h2 className="mt-2 text-base font-semibold text-fg">
            {pick({ tr: "Arkadaşını davet et, ikiniz de %20 indirim kazanın", en: "Invite a friend, both get 20% off", de: "Freund einladen, beide 20 % sparen", fr: "Parrainez un ami, 20 % de réduction chacun", zh: "邀请好友，双方各享 20% 折扣" })}
          </h2>
          <ol className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-2 text-xs text-panel-muted">
            {steps.map((step, i) => (
              <li key={i} className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5">
                  <step.icon size={14} className="text-accent" aria-hidden="true" />
                  {step.label}
                </span>
                {i < steps.length - 1 && <ChevronRight size={14} className="text-panel-muted/60" aria-hidden="true" />}
              </li>
            ))}
          </ol>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <span className="inline-flex items-center rounded-full border border-panel-border bg-panel-bg px-3 py-1 text-xs text-panel-muted">
          {pick({ tr: "Davet edilen", en: "Invited", de: "Eingeladen", fr: "Invités", zh: "已邀请" })}: <strong className="ml-1 font-semibold text-fg">{totalInvited}</strong>
        </span>
        <span className="inline-flex items-center rounded-full border border-panel-border bg-panel-bg px-3 py-1 text-xs text-panel-muted">
          {pick({ tr: "İndirimin", en: "Your discount", de: "Dein Rabatt", fr: "Votre réduction", zh: "您的折扣" })}: <strong className="ml-1 font-semibold text-fg">{pick({ tr: `%${discountPercent}`, en: `${discountPercent}%`, de: `${discountPercent} %`, fr: `${discountPercent} %`, zh: `${discountPercent}%` })}</strong>
        </span>
      </div>

      <div className="mt-4 flex items-stretch gap-2">
        <input
          readOnly
          value={inviteUrl}
          onFocus={(e) => e.currentTarget.select()}
          aria-label={pick({ tr: "Davet bağlantın", en: "Your invite link", de: "Dein Einladungslink", fr: "Votre lien d'invitation", zh: "您的邀请链接" })}
          className="nv-mono-input min-w-0 flex-1 truncate rounded-xl border border-panel-border bg-panel-bg px-3.5 py-2 font-mono text-xs text-fg focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30"
        />
        <button
          type="button"
          onClick={() => {
            void navigator.clipboard?.writeText(inviteUrl);
            setCopied(true);
            if (timer.current) clearTimeout(timer.current);
            timer.current = setTimeout(() => setCopied(false), 2000);
          }}
          className="nv-btn nv-btn-secondary panel-btn-sm shrink-0"
        >
          {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
          {copied
            ? pick({ tr: "Kopyalandı ✓", en: "Copied ✓", de: "Kopiert ✓", fr: "Copié ✓", zh: "已复制 ✓" })
            : pick({ tr: "Linki Kopyala", en: "Copy Link", de: "Link kopieren", fr: "Copier le lien", zh: "复制链接" })}
        </button>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {shares.map((s) => (
          <a
            key={s.key}
            href={s.href}
            target="_blank"
            rel="noopener noreferrer"
            className="nv-btn nv-btn-ghost panel-btn-sm"
          >
            <Share2 size={14} aria-hidden="true" />
            {s.label}
          </a>
        ))}
      </div>
    </Card>
  );
}
