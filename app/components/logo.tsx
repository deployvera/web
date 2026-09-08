import { Link } from "react-router";
import { usePreferences } from "../i18n/context";


type LogoProps = {
  size?: number;
  className?: string;
  /** Kelime markasının font boyutu sınıfı. */
  wordmarkClassName?: string;
};

  return (
    <svg
      width={size}
      height={size}
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
    </svg>
  );
}

export function LogoWordmark({ className = "" }: { className?: string }) {
  return (
    </span>
  );
}

export default function Logo({
  size = 26,
  className = "",
  wordmarkClassName = "text-2xl",
}: LogoProps) {
  const { t } = usePreferences();

  return (
      to="/"
      className={`flex items-center gap-2 text-fg ${className}`}
      aria-label={`${BRAND_NAME} — ${t("nav.home")}`}
    >
      <LogoMark size={size} />
      <LogoWordmark className={wordmarkClassName} />
    </Link>
  );
}
