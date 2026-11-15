import { useState } from "react";
import { Check, Copy, Wand2 } from "lucide-react";
import { estimateStrength, generatePassword } from "./password-rules";
import { usePreferences } from "../i18n/context";
import type { TranslationKey } from "../i18n/translations";

const TONES = [
  "bg-danger",
  "bg-danger",
  "bg-warning",
  "bg-success",
  "bg-success",
] as const;

const TEXT_TONES = [
  "text-danger",
  "text-danger",
  "text-warning",
  "text-success",
  "text-success",
] as const;

/**
 * Şifre gücü göstergesi ve öneri.
 *
 * Gösterge, girilen şifreyi hiçbir yere göndermiyor — tahmin tamamen
 * tarayıcıda yapılıyor. Şifreyi "gücünü ölçmek için" sunucuya yollamak,
 * ölçmeye çalıştığı riski kendi eliyle yaratmak olurdu.
 */
export default function PasswordStrength({
  password,
  onSuggest,
}: {
  password: string;
  /** Önerilen şifreyi forma yazar (varsa iki alana birden). */
  onSuggest?: (value: string) => void;
}) {
  const { t } = usePreferences();
  const [copied, setCopied] = useState(false);
  const [suggested, setSuggested] = useState<string | null>(null);

  const strength = password ? estimateStrength(password) : null;

  const suggest = () => {
    const value = generatePassword(20);
    setSuggested(value);
    setCopied(false);
    onSuggest?.(value);
  };

  return (
    <div className="mt-2">
      {strength && (
        <>
          <div className="flex items-center gap-2">
            <div className="flex h-1 flex-1 gap-1" aria-hidden="true">
              {[0, 1, 2, 3, 4].map((step) => (
                <span
                  key={step}
                  className={`h-full flex-1 rounded-full transition-colors ${
                    step <= strength.score ? TONES[strength.score] : "bg-line"
                  }`}
                />
              ))}
            </div>
            <span className={`text-xs font-medium ${TEXT_TONES[strength.score]}`}>
              {t(`pw.score.${strength.score}` as TranslationKey)}
            </span>
          </div>

          {strength.issue && (
            <p className="mt-1.5 text-xs text-fg-subtle">
              {t(`pw.issue.${strength.issue}` as TranslationKey)}
            </p>
          )}
        </>
      )}

      <div className="mt-2 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={suggest}
          className="inline-flex items-center gap-1.5 text-xs text-fg-muted transition-colors hover:text-accent"
        >
          <Wand2 size={13} />
          {t("pw.suggest")}
        </button>

        {suggested && (
          <>
            <code className="rounded-md bg-elev px-2 py-1 font-mono text-xs text-fg">
              {suggested}
            </code>
            <button
              type="button"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(suggested);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2000);
                } catch {
                  // Pano izni yoksa kullanıcı elle seçebilir.
                }
              }}
              className="inline-flex items-center gap-1.5 text-xs text-fg-muted transition-colors hover:text-fg"
            >
              {copied ? <Check size={13} /> : <Copy size={13} />}
              {copied ? t("pw.copied") : t("pw.copy")}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
