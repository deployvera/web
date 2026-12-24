import { useEffect, useRef, useState, type ReactNode } from "react";

type RevealHandler = () => void;

const revealHandlers = new WeakMap<Element, RevealHandler>();
let sharedObserver: IntersectionObserver | null = null;

/** Landing'deki bütün reveal öğeleri tek tarayıcı gözlemcisini paylaşır. */
function getRevealObserver() {
  if (sharedObserver || typeof IntersectionObserver === "undefined") return sharedObserver;

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting && entry.boundingClientRect.top >= 0) continue;
        revealHandlers.get(entry.target)?.();
      }
    },
    { threshold: 0.05, rootMargin: "0px 0px -40px 0px" },
  );
  sharedObserver = observer;
  return observer;
}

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
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // SSR and the first viewport stay visible even before JavaScript arrives.
    if (el.getBoundingClientRect().top < window.innerHeight ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const observer = getRevealObserver();
    if (!observer) {
      setVisible(true);
      return;
    }
    setVisible(false);
    const observedElement = el;
    const activeObserver = observer;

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
      activeObserver.unobserve(observedElement);
      revealHandlers.delete(observedElement);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.clearTimeout(timer);
    }

    revealHandlers.set(el, finish);
    observer.observe(el);
    document.addEventListener("visibilitychange", onVisibilityChange);

    return cleanup;
  }, []);

  return (
    <div
      ref={ref}
      className={`reveal ${visible ? "is-visible" : "is-pending"} ${className}`}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
    >
      {children}
    </div>
  );
}
