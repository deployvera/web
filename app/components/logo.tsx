import { Link } from "react-router";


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

export default function Logo({
  size = 26,
  className = "",
  wordmarkClassName = "text-2xl",
}: LogoProps) {
  return (
      to="/"
    >
      <LogoMark size={size} />
    </Link>
  );
}
