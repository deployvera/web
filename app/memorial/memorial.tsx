import { useEffect, useId, useRef, useState } from "react";
import { useLocation } from "react-router";
import { X } from "lucide-react";
import { usePreferences } from "../i18n/context";
import { MEMORIAL_TIME } from "./date";
import "./memorial.css";

const SEEN_KEY = "deployvera_memorial_seen";

const copy = {
  tr: {
    pill: "10 Kasım · Saygıyla",
    kicker: "10 Kasım 1938 · 09.05",
    title: "Saygı, minnet ve özlemle.",
    body: (years: number) => `Cumhuriyetimizin kurucusu Gazi Mustafa Kemal Atatürk’ü, ebediyete intikalinin ${years}. yılında saygıyla anıyoruz.`,
    quote: "Yurtta sulh, cihanda sulh.",
    note: "Bugün siteyi geçici olarak siyah-beyaz yayınlıyoruz. Tüm hizmetlerimiz her zamanki gibi çalışmaya devam ediyor.",
    close: "Siteye devam et",
    closeLabel: "Kapat",

  },
  en: {
    pill: "10 November · In memoriam",
    kicker: "10 November 1938 · 09:05",
    title: "With respect, gratitude and remembrance.",
    body: (years: number) => `Today we remember Mustafa Kemal Atatürk, founder of the Republic of Türkiye, on the ${years}th anniversary of his passing.`,
    quote: "Peace at home, peace in the world.",
    note: "The site is temporarily in black and white today. All services keep running as usual.",
    close: "Continue to the site",
    closeLabel: "Close",

  },
  de: {
    pill: "10. November · Zum Gedenken",
    kicker: "10. November 1938 · 09:05",
    title: "In Respekt, Dankbarkeit und Erinnerung.",
    body: (years: number) => `Wir gedenken Mustafa Kemal Atatürk, dem Gründer der Republik Türkei, zu seinem ${years}. Todestag.`,
    quote: "Frieden im Land, Frieden in der Welt.",
    note: "Die Website erscheint heute vorübergehend in Schwarz-Weiß. Alle Dienste laufen wie gewohnt weiter.",
    close: "Weiter zur Website",
    closeLabel: "Schließen",

  },
  fr: {
    pill: "10 novembre · En mémoire",
    kicker: "10 novembre 1938 · 09 h 05",
    title: "Avec respect, gratitude et souvenir.",
    body: (years: number) => `Nous honorons la mémoire de Mustafa Kemal Atatürk, fondateur de la République de Türkiye, à l’occasion du ${years}e anniversaire de sa disparition.`,
    quote: "La paix dans le pays, la paix dans le monde.",
    note: "Le site est exceptionnellement en noir et blanc aujourd’hui. Tous les services fonctionnent normalement.",
    close: "Continuer vers le site",
    closeLabel: "Fermer",

  },
  zh: {
    pill: "11月10日 · 缅怀",
    kicker: "1938年11月10日 · 09:05",
    title: "怀着敬意、感恩与思念。",
    body: (years: number) => `今天是土耳其共和国缔造者穆斯塔法·凯末尔·阿塔图尔克逝世${years}周年，我们谨以此缅怀。`,
    quote: "国内和平，世界和平。",
    note: "今天网站暂时以黑白呈现，所有服务照常运行。",
    close: "继续访问网站",
    closeLabel: "关闭",

  },
} as const;

/** Ay-yıldız: iki daire farkı + beş köşeli yıldız; tek renk, her boyutta net. */
function Crescent({ size = 72 }: { size?: number }) {
  const id = useId();
  const star = Array.from({ length: 10 }, (_, i) => {
    const angle = -Math.PI / 2 + (i * Math.PI) / 5;
    const radius = i % 2 === 0 ? 11 : 4.4;
    return `${(66 + radius * Math.cos(angle)).toFixed(2)},${(50 + radius * Math.sin(angle)).toFixed(2)}`;
  }).join(" ");
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <defs>
        <mask id={id}>
          <rect width="100" height="100" fill="#fff" />
          <circle cx="56" cy="50" r="23" fill="#000" />
        </mask>
      </defs>
      <circle cx="46" cy="50" r="29" fill="currentColor" mask={`url(#${id})`} />
      <polygon points={star} fill="currentColor" />
    </svg>
  );
}

/**
 * 10 Kasım anma paneli. Her oturumda bir kez, herkese açık sayfalarda
 * kendiliğinden açılır; müşteri alanı ve yönetim çalışmayı bölmez. Sağ alttaki
 * küçük etiket paneli her yerde yeniden açar.
 */
export default function Memorial({ years }: { years: number }) {
  const { lang } = usePreferences();
  const c = copy[lang];
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const autoOpened = useRef(false);
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const bodyId = useId();

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (autoOpened.current) return;
    if (pathname.startsWith("/clientarea") || pathname.startsWith("/tiramisu")) return;
    autoOpened.current = true;
    try {
      if (window.sessionStorage.getItem(SEEN_KEY)) return;
      window.sessionStorage.setItem(SEEN_KEY, "1");
    } catch {
      // Depolama kapalıysa panel yine bir kez gösterilir.
    }
    setOpen(true);
  }, [pathname]);

  useEffect(() => {
    const dialog = ref.current;
    if (!open || !dialog) return;
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    dialog.showModal();
    dialog.querySelector<HTMLElement>("[data-dialog-focus]")?.focus();
    return () => {
      dialog.close();
      if (previous?.isConnected) previous.focus();
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <>
      {mounted && (
        <button type="button" className="memorial-pill" onClick={() => setOpen(true)} aria-haspopup="dialog">
          <Crescent size={18} />
          <span>{c.pill}</span>
        </button>
      )}
      {open && (
        <dialog
          ref={ref}
          className="memorial-dialog"
          aria-labelledby={titleId}
          aria-describedby={bodyId}
          onCancel={event => {
            event.preventDefault();
            close();
          }}
          onClick={event => {
            if (event.target === event.currentTarget) close();
          }}
        >
          <button type="button" className="memorial-x" onClick={close} aria-label={c.closeLabel}>
            <X size={20} aria-hidden="true" />
          </button>
          <div className="memorial-card">
            <div className="memorial-flag"><Crescent size={84} /></div>
            <p className="memorial-kicker">{c.kicker}</p>
            <h2 id={titleId} className="memorial-title">{c.title}</h2>
            <p id={bodyId} className="memorial-body">{c.body(years)}</p>
            <div className="memorial-rule" aria-hidden="true" />
            <blockquote className="memorial-quote">
              “{c.quote}”
              <cite>Mustafa Kemal Atatürk</cite>
            </blockquote>
            <p className="memorial-note">{c.note}</p>
            <p className="memorial-time" aria-hidden="true">{MEMORIAL_TIME}</p>
            <button type="button" data-dialog-focus="" className="memorial-continue" onClick={close}>{c.close}</button>
          </div>
        </dialog>
      )}
    </>
  );
}
