import { useEffect, useRef, useState } from "react";

/**
 * Altı haneli doğrulama kodu girişi.
 *
 * Tek bir `input` yerine kutu başına bir alan kullanıyoruz: kod SMS'ten
 * okunurken hangi hanede olunduğu görünür oluyor. Yapıştırma, geri silme
 * ve ok tuşlarıyla gezinme desteklenir — tek tek yazmak zorunda kalmamalı.
 */

export const OTP_LENGTH = 6;
export const EMPTY_OTP: string[] = Array.from({ length: OTP_LENGTH }, () => "");

type OtpInputProps = {
  digits: string[];
  onChange: (digits: string[]) => void;
  /** Kod tamamlandığında (yapıştırma dahil) çağrılır. */
  onComplete?: (code: string) => void;
  disabled?: boolean;
  invalid?: boolean;
  label: string;
  /** Parola alanının altındaki kutular odağı çalmamalı. */
  autoFocus?: boolean;
};

export default function OtpInput({
  digits,
  onChange,
  onComplete,
  disabled,
  invalid,
  label,
  autoFocus = true,
}: OtpInputProps) {
  const inputs = useRef<Array<HTMLInputElement | null>>([]);
  // Kutuya değer girdiğinde bir kerelik "pop" animasyonu tetiklemek için.
  const [justFilled, setJustFilled] = useState<number | null>(null);

  const empty = digits.every((digit) => !digit);
  // Açılışta ve gönderimden sonra kutular boşalınca ilk haneye dön.
  useEffect(() => {
    if (autoFocus && empty && !disabled) inputs.current[0]?.focus();
  }, [autoFocus, empty, disabled]);

  const focusAt = (index: number) => {
    const target = inputs.current[Math.max(0, Math.min(OTP_LENGTH - 1, index))];
    target?.focus();
    target?.select();
  };

  const commit = (next: string[]) => {
    onChange(next);
    const code = next.join("");
    if (code.length === OTP_LENGTH && !next.includes("")) onComplete?.(code);
  };

  const fillFrom = (at: number, text: string) => {
    // Kodun tamamı geldiyse hangi kutuda olunduğu önemsiz: baştan yaz.
    const index = text.length >= OTP_LENGTH ? 0 : at;
    const next = [...digits];
    for (let offset = 0; offset < text.length && index + offset < OTP_LENGTH; offset++) {
      next[index + offset] = text[offset];
    }
    commit(next);
    focusAt(index + text.length);
  };

  const handleChange = (index: number, raw: string) => {
    const clean = raw.replace(/\D/g, "");
    // Tarayıcı/telefon kod önerisi tüm kodu tek kutuya yazar: yapıştırma gibi dağıt.
    if (clean.length > 1) {
      fillFrom(index, clean);
      return;
    }
    const digit = clean;
    const next = [...digits];
    next[index] = digit;
    commit(next);

    if (digit) {
      setJustFilled(index);
      focusAt(index + 1);
    }
  };

  const handleKeyDown = (index: number, event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Backspace" && !digits[index] && index > 0) {
      // Boş kutuda geri silmek önceki haneyi temizlesin — beklenen davranış.
      event.preventDefault();
      const next = [...digits];
      next[index - 1] = "";
      onChange(next);
      focusAt(index - 1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      focusAt(index - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      focusAt(index + 1);
    }
  };

  const handlePaste = (index: number, event: React.ClipboardEvent<HTMLInputElement>) => {
    const pasted = event.clipboardData.getData("text").replace(/\D/g, "");
    if (!pasted) return;

    event.preventDefault();
    fillFrom(index, pasted);
  };

  return (
    <fieldset disabled={disabled} className={`min-w-0 ${invalid ? "otp-shake" : ""}`}>
      <legend className="mb-2 block text-xs font-medium text-fg-muted">{label}</legend>
      <div className="flex justify-center gap-2 sm:gap-2.5">
        {Array.from({ length: OTP_LENGTH }, (_, index) => (
          <input
            key={index}
            ref={(element) => {
              inputs.current[index] = element;
            }}
            value={digits[index] ?? ""}
            onChange={(event) => handleChange(index, event.target.value)}
            onKeyDown={(event) => handleKeyDown(index, event)}
            onPaste={(event) => handlePaste(index, event)}
            onFocus={(event) => event.target.select()}
            onAnimationEnd={() => setJustFilled(null)}
            type="text"
            inputMode="numeric"
            autoComplete={index === 0 ? "one-time-code" : "off"}
            aria-label={`${label} ${index + 1}`}
            aria-invalid={invalid || undefined}
            className={`aspect-square w-full min-w-0 max-w-14 rounded-xl border bg-elev text-center text-xl text-fg outline-none transition-all duration-200 focus:scale-105 focus:bg-elev-2 focus:ring-2 focus:ring-accent/30 disabled:opacity-60 ${
              invalid
                ? "border-danger/60 focus:border-danger focus:ring-danger/30"
                : digits[index]
                  ? "border-accent/70"
                  : "border-line focus:border-accent"
            } ${justFilled === index ? "otp-filled" : ""}`}
          />
        ))}
      </div>
    </fieldset>
  );
}
