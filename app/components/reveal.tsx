import { useEffect, useRef, useState, type ReactNode } from "react";

type RevealProps = {
  children: ReactNode;
  /** Animasyon gecikmesi (ms) — sıralı giriş için. */
  delay?: number;
  className?: string;
};

/**
 * Görünür alana girdiğinde içeriği yumuşakça yukarı kaydırarak açar.
 */
export default function Reveal({ children, delay = 0, className = "" }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

      setVisible(true);
      return;
    }


    observer.observe(el);
  }, []);

  return (
    <div
      ref={ref}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
    >
      {children}
    </div>
  );
}
