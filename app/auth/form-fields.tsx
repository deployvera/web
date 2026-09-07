import { useEffect, useState, type InputHTMLAttributes } from "react";
import { Eye, EyeOff } from "lucide-react";
import { usePreferences } from "../i18n/context";

type FieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  name: string;
  error?: string;
};

const inputClass =

export function Field({ label, name, error, className = "", ...rest }: FieldProps) {
  return (
    <div className={className}>
      <label htmlFor={name} className="block text-xs font-medium text-fg-muted mb-2">
        {label}
      </label>
      <input
        id={name}
        name={name}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${name}-error` : undefined}
        className={`${inputClass} ${
        }`}
        {...rest}
      />
      {error && (
          {error}
        </p>
      )}
    </div>
  );
}

export function PasswordField({ label, name, error, className = "", ...rest }: FieldProps) {
  const { t } = usePreferences();
  const [visible, setVisible] = useState(false);

  return (
    <div className={className}>
      <label htmlFor={name} className="block text-xs font-medium text-fg-muted mb-2">
        {label}
      </label>
      <div className="relative">
        <input
          id={name}
          name={name}
          type={visible ? "text" : "password"}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${name}-error` : undefined}
          className={`${inputClass} pr-12 ${
          }`}
          {...rest}
        />
        <button
          type="button"
          onClick={() => setVisible((value) => !value)}
          aria-label={visible ? t("auth.hidePassword") : t("auth.showPassword")}
          className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-fg-subtle hover:text-fg-muted transition-colors"
        >
          {visible ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>
      {error && (
          {error}
        </p>
      )}
    </div>
  );
}

/**
 * Sayfanın etkileşime hazır olup olmadığı.
 *
 * Sunucudan gelen HTML, React devreye girene kadar sıradan bir formdur ve
 * o aralıkta gönderilirse tarayıcı kendi varsayılan davranışını uygular.
 * Bu, alanların isteğe eklenmesi demek — parola dahil. `method="post"`
 * bunu gövdeye taşıyor, buradaki kilit ise gönderimi hiç başlatmıyor.
 */
function useHydrated() {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  return hydrated;
}

export function SubmitButton({
  children,
  pending,
}: {
  children: React.ReactNode;
  pending?: boolean;
}) {
  const { t } = usePreferences();
  const hydrated = useHydrated();

  return (
    <button
      type="submit"
      disabled={pending || !hydrated}
    >
      {pending ? t("auth.pending") : children}
    </button>
  );
}
