import { useEffect, useRef } from "react";
import { Link } from "react-router";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import type { Language } from "../../i18n/config";
import OrbitScene from "./orbit-scene";

type Props = {
  lang: Language;
  title: string;
  accent: string;
  lead: string;
  /** Label of the MCP pill (hero copy aiLine). */
  aiLine: string;
  session: boolean;
  start: string;
  startLabel: string;
  panelLabel: string;
  plansLabel: string;
  trialLine: string | null;
  /** Register link for the no-time-limit plan, shown as a faint link on its own row; null hides it. */
  freeStart: string | null;
  freeAlt: string;
  freeOpen: boolean;
  freePermanent: string;
};

export default function OrbitHero({ lang, title, accent, lead, aiLine, session, start, startLabel, panelLabel, plansLabel, trialLine, freeStart, freeAlt, freeOpen, freePermanent }: Props) {
  const root = useRef<HTMLElement>(null);
  const sep = lang === "zh" ? "" : " ";

  // Pause every scene animation while the hero is off-screen or the tab is hidden.
  useEffect(() => {
    const host = root.current;
    if (!host) return;
    let visible = true;
    const apply = () => {
      host.dataset.paused = !visible || document.hidden ? "true" : "false";
    };
    const io = new IntersectionObserver((entries) => {
      visible = entries[entries.length - 1]?.isIntersecting ?? true;
      apply();
    }, { threshold: 0 });
    io.observe(host);
    document.addEventListener("visibilitychange", apply);
    apply();
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", apply);
    };
  }, []);

  return (
    <section ref={root} className="orbit-hero nova-hero" aria-labelledby="offer-heading">
      <OrbitScene />
      <div className="orbit-content nova-hero-copy">
        <a className="orbit-pill" data-track="hero-mcp-pill" href="#ai-agents">
          <span className="orbit-pill-chip">MCP</span>
          <span className="orbit-pill-label">{aiLine}</span>
          <ArrowRight className="orbit-pill-arrow" size={14} aria-hidden="true" />
        </a>
        <h1 id="offer-heading" className="orbit-title">
          <span className="orbit-ln orbit-ln-1"><span className="orbit-ln-i">{title}</span></span>
          {sep}<span className="orbit-ln orbit-ln-2"><span className="orbit-ln-i">{accent}</span></span>
        </h1>
        <p className="orbit-lead">{lead}</p>
        <div className="orbit-actions nova-actions">
          <Link viewTransition={!session} data-track="hero-start" className="orbit-btn orbit-btn-solid nova-button nova-button-primary" to={start}>
            {session ? panelLabel : startLabel}
            <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
          <a className="orbit-btn orbit-btn-ghost" data-track="hero-plans" href="#plans">{plansLabel}</a>
        </div>
        {trialLine ? (
          <p className="orbit-free" data-testid="trial-line">
            {trialLine}
            {freeStart && <Link data-track="hero-free" className="orbit-free-link" to={freeStart}>{freeAlt}</Link>}
          </p>
        ) : freeOpen ? (
          <p className="orbit-free">{freePermanent}</p>
        ) : null}
      </div>
    </section>
  );
}
