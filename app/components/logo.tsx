import { Link } from "react-router";
import { BRAND_MARK_PATH } from "./brand-mark";
import { usePreferences } from "../i18n/context";

import { brandName } from "../lib/brand";
import { internalMode } from "../lib/internal-mode";

export const BRAND_NAME = brandName();

type LogoProps = {
  size?: number;
  className?: string;
  /** Kelime markasının font boyutu sınıfı. */
  wordmarkClassName?: string;
};

export function LogoMark({
  size = 26,
  className,
}: {
  size?: number;
  className?: string;
}) {
  return (
    internalMode ? <InternalMark size={size} className={className} /> :
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
      fill="currentColor"
    >
      <path d={BRAND_MARK_PATH} />
    </svg>
  );
}

/** Internal Workspace işareti: iç içe iki kare (aksan rengi), logo dosyası kullanılmaz. */
function InternalMark({ size, className }: { size: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className} fill="none">
      <rect x="10" y="10" width="80" height="80" rx="10" stroke="var(--color-accent, currentColor)" strokeWidth="8" />
      <rect x="34" y="34" width="32" height="32" rx="5" fill="var(--color-accent, currentColor)" />
    </svg>
  );
}

export function LogoWordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`font-semibold tracking-[-0.055em] ${className}`}>
      {BRAND_NAME}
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
    <Link viewTransition
      to="/"
      className={`flex items-center gap-2 text-fg ${className}`}
      data-egg-logo=""
      aria-label={`${BRAND_NAME} — ${t("nav.home")}`}
    >
      <LogoMark size={size} />
      <LogoWordmark className={wordmarkClassName} />
    </Link>
  );
}
