import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Rocket, Send, Star, X } from "lucide-react";
import { api } from "../../api/client";
import { usePreferences } from "../../i18n/context";
import { Card } from "../ui";

/**
 * Tek seferlik "ilk yayın" kutlama kartı: puan, yorum ve herkese açık izin.
 * Gönderim/kapatma sonrası `onChanged` ile geri bildirim durumu yeniden yüklenir.
 */
export function FirstDeployReviewCard({
  firstDeploymentId,
  onChanged,
}: {
  firstDeploymentId?: string | null;
  onChanged: () => void;
}) {
  const { pick } = usePreferences();
  const [rating, setRating] = useState(5);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState("");
  const [allowPublic, setAllowPublic] = useState(true);
  const [busy, setBusy] = useState(false);
  const [thanks, setThanks] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const shown = hover || rating;
  const labels = [
    pick({ tr: "Kötü", en: "Poor", de: "Schlecht", fr: "Mauvais", zh: "较差" }),
    pick({ tr: "Fena değil", en: "Fair", de: "Geht so", fr: "Moyen", zh: "一般" }),
    pick({ tr: "İyi", en: "Good", de: "Gut", fr: "Bien", zh: "不错" }),
    pick({ tr: "Çok iyi", en: "Very good", de: "Sehr gut", fr: "Très bien", zh: "很好" }),
    pick({ tr: "Harika!", en: "Excellent!", de: "Ausgezeichnet!", fr: "Excellent !", zh: "太棒了！" }),
  ];

  return (
    <Card className="relative overflow-hidden border-brand/30 bg-brand/[0.04] p-5 sm:p-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full opacity-60 blur-2xl"
        style={{ background: "radial-gradient(closest-side, color-mix(in srgb, var(--color-brand) 28%, transparent), transparent)" }}
      />
      <button
        type="button"
        onClick={() => void api.dismissFeedback().then(onChanged)}
        aria-label={pick({ tr: "Kapat", en: "Dismiss", de: "Schließen", fr: "Fermer", zh: "关闭" })}
        className="absolute right-3 top-3 z-10 inline-flex h-8 w-8 items-center justify-center rounded-lg text-panel-muted transition-colors hover:bg-fg/5 hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <X size={16} aria-hidden="true" />
      </button>

      <div className="relative flex items-start gap-4 pr-8">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand text-brand-ink">
          <Rocket size={22} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <span className="nv-chip nv-chip-accent">
            {pick({ tr: "İLK YAYIN", en: "FIRST DEPLOY", de: "ERSTES DEPLOY", fr: "PREMIER DÉPLOIEMENT", zh: "首次上线" })}
          </span>
          <h2 className="mt-2 text-base font-semibold text-fg">
            {pick({ tr: "İlk projen yayında — deneyimin nasıl?", en: "Your first project is live — how is it going?", de: "Dein erstes Projekt ist live — wie läuft es?", fr: "Votre premier projet est en ligne — votre avis ?", zh: "首个项目已上线 — 体验如何？" })}
          </h2>
          <p className="mt-1 text-xs text-panel-muted">
            {pick({ tr: "Kısa bir puan ve yorum bırakarak DeployVera'yı geliştirmemize yardımcı ol.", en: "Leave a quick rating and comment to help us improve DeployVera.", de: "Hinterlasse kurz eine Bewertung, um DeployVera zu verbessern.", fr: "Laissez une note rapide pour améliorer DeployVera.", zh: "留下简短评分与评价，帮助我们改进 DeployVera。" })}
          </p>
        </div>
      </div>

      {thanks ? (
        <p className="relative mt-4 flex items-center gap-2 text-sm font-medium text-accent">
          <CheckCircle2 size={18} aria-hidden="true" />
          {pick({ tr: "Geri bildirimin için teşekkürler!", en: "Thank you for your feedback!", de: "Vielen Dank für dein Feedback!", fr: "Merci pour votre retour !", zh: "感谢您的反馈！" })}
        </p>
      ) : (
        <form
          className="relative mt-5 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (comment.trim().length < 3 || busy) return;
            setBusy(true);
            void api
              .submitFeedback({
                rating,
                comment: comment.trim(),
                deploymentId: firstDeploymentId,
                allowPublic,
              })
              .then(() => {
                setThanks(true);
                timer.current = setTimeout(onChanged, 4000);
              })
              .finally(() => setBusy(false));
          }}
        >
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <div
              role="radiogroup"
              aria-label={pick({ tr: "Puan", en: "Rating", de: "Bewertung", fr: "Note", zh: "评分" })}
              className="flex items-center gap-0.5"
              onMouseLeave={() => setHover(0)}
            >
              {[1, 2, 3, 4, 5].map((star) => {
                const on = star <= shown;
                return (
                  <button
                    key={star}
                    type="button"
                    role="radio"
                    aria-checked={rating === star}
                    aria-label={`${star}/5`}
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHover(star)}
                    onFocus={() => setHover(star)}
                    onBlur={() => setHover(0)}
                    className="rounded-md p-1 transition-transform hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  >
                    <Star
                      size={26}
                      aria-hidden="true"
                      className={on ? "text-amber-400" : "text-panel-muted/40"}
                      fill={on ? "currentColor" : "none"}
                    />
                  </button>
                );
              })}
            </div>
            <span className="min-w-24 text-sm font-medium text-fg" aria-live="polite">
              {labels[shown - 1]}
            </span>
          </div>

          <textarea
            rows={3}
            required
            minLength={3}
            maxLength={1500}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder={pick({ tr: "Kurulum, hız veya panel hakkındaki düşüncen...", en: "Share your thoughts on setup, speed, or the panel...", de: "Deine Meinung zu Setup, Tempo oder Panel...", fr: "Votre avis sur l'installation, la vitesse...", zh: "分享您对部署、速度或控制台的看法..." })}
            className="w-full resize-y rounded-xl border border-panel-border bg-panel-bg px-3.5 py-2.5 text-sm text-fg placeholder:text-panel-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30"
          />

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <label className="flex items-center gap-2 text-xs text-panel-muted">
              <input type="checkbox" checked={allowPublic} onChange={(e) => setAllowPublic(e.target.checked)} className="rounded border-panel-border" />
              {pick({ tr: "Yorumum sitemizde referans olarak paylaşılabilir", en: "May be featured as a customer testimonial", de: "Darf als Kundenstimme gezeigt werden", fr: "Peut être affiché comme témoignage", zh: "允许作为用户评价展示" })}
            </label>
            <button type="submit" disabled={busy || comment.trim().length < 3} className="nv-btn nv-btn-primary panel-btn-sm shrink-0">
              <Send size={14} aria-hidden="true" />
              {busy ? "…" : pick({ tr: "Yorumu Gönder", en: "Submit Review", de: "Absenden", fr: "Envoyer", zh: "提交评价" })}
            </button>
          </div>
        </form>
      )}
    </Card>
  );
}
