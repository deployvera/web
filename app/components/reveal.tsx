import { useEffect, useRef, useState, type ReactNode } from "react";

type RevealProps = {
  children: ReactNode;
  /** Animasyon gecikmesi (ms) — sıralı giriş için. */
  delay?: number;
  className?: string;
};

/**
 * Görünür alana girdiğinde içeriği yumuşakça yukarı kaydırarak açar.
 *
 * IntersectionObserver birincil tetikleyici; ancak sekme arka plandayken
 * tarayıcı render döngüsünü kıstığı için geri çağrı hiç çalışmayabiliyor.
 * İçeriğin kalıcı olarak görünmez kalmaması adına iki güvenlik ağı var:
 *   1. Sekme yeniden görünür olduğunda konum kontrolü.
 *   2. Kısa bir zaman aşımı sonrası, öğe zaten ekrandaysa açma.
 */
export default function Reveal({ children, delay = 0, className = "" }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

      setVisible(true);
      return;
    }

    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      setVisible(true);
      cleanup();
    };

    /** Öğe ekranda ya da ekranın üstünde kaldıysa aç. */
    const checkPosition = () => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight - 40) finish();
    };

    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") checkPosition();
    };

    const timer = window.setTimeout(checkPosition, 1500);

    function cleanup() {
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.clearTimeout(timer);
    }

    observer.observe(el);
    document.addEventListener("visibilitychange", onVisibilityChange);

    return cleanup;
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
