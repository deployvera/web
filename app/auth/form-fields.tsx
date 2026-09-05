import { Eye, EyeOff } from "lucide-react";

type FieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  name: string;
  error?: string;
};

const inputClass =

export function Field({ label, name, error, className = "", ...rest }: FieldProps) {
  return (
    <div className={className}>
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
  const [visible, setVisible] = useState(false);

  return (
    <div className={className}>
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

export function SubmitButton({
  children,
  pending,
}: {
  children: React.ReactNode;
  pending?: boolean;
}) {
  return (
    <button
      type="submit"
    >
    </button>
  );
}
