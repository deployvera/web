import { useEffect, useRef, useState } from "react";
import { usePreferences } from "../../i18n/context";
import { motionCopy } from "../motion-copy";

/**
 * Hero product visual: live DOM, no video, no WebGL.
 * One loop of about 9 seconds tells the promise: the build log ticks up to "Live", then it is 03:14,
 * the laptop is closed and the bot still answers a message. Everything shown is illustrative and says so.
 *
 * SSR and reduced motion render the composed final state (every row visible). On the client the loop restarts from
 * an empty log. It pauses while off-screen or in a background tab.
 */
const LOG_LINES = 5;
// step: 0 push line, 1..5 log lines, 6 live, 7 clock, 8 question, 9 reply, then a hold, then a short fade-out reset.
const LAST = 9;
const DELAYS = [700, 460, 460, 460, 460, 460, 800, 900, 900, 800];
const HOLD = 2600;
const RESET = 420;

export default function HeroLoop() {
  const { lang } = usePreferences();
  const c = motionCopy[lang].loop;
  const root = useRef<HTMLDivElement>(null);
  // LAST means "everything visible": the server-rendered and reduced-motion state.
  const [step, setStep] = useState(LAST);

  useEffect(() => {
    const host = root.current;
    if (!host || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer = 0, current = -1, visible = true, running = false;
    const clear = () => { clearTimeout(timer); running = false; host.dataset.paused = "true"; };
    const advance = () => {
      if (!visible || document.hidden) { running = false; return; }
      running = true; host.dataset.paused = "false";
      if (current === -1) { current = 0; setStep(0); timer = window.setTimeout(advance, DELAYS[0]); return; }
      if (current < LAST) { current += 1; setStep(current); timer = window.setTimeout(advance, current < LAST ? DELAYS[current] : HOLD); return; }
      current = -2; setStep(-1); timer = window.setTimeout(() => { current = -1; advance(); }, RESET);
    };
    const resume = () => { if (!running && visible && !document.hidden) { if (current === LAST || current === -2) current = -1; advance(); } };
    const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) resume(); else clear(); }, { threshold: 0.2 });
    const onVisibility = () => { if (document.hidden) clear(); else resume(); };
    io.observe(host);
    document.addEventListener("visibilitychange", onVisibility);
    // start from an empty log once hydrated, so the first thing a visitor sees is the log ticking
    current = -1; setStep(-1); timer = window.setTimeout(advance, 350);
    running = true;
    return () => { clear(); io.disconnect(); document.removeEventListener("visibilitychange", onVisibility); };
  }, []);

  const on = (index: number) => (step >= index ? "is-on" : "");
  const live = step >= 6;
  return (
    <figure className="hero-loop" ref={root} data-step={step} data-live={live} aria-label={c.label} data-testid="hero-loop">
      <div className="hero-loop-panel" aria-hidden="true">
        <div className="hero-loop-bar">
          <span className="hero-loop-dots"><i /><i /><i /></span>
          <span className="hero-loop-title">{c.panel}</span>
          <span className={`hero-loop-pill ${live ? "is-live" : ""}`}>
            <span className="hero-loop-pill-a">{c.building}</span>
            <span className="hero-loop-pill-b">{c.live}</span>
          </span>
        </div>
        <ol className="hero-loop-log">
          <li className={`hero-loop-push ${on(0)}`}><span>$</span> {c.push}</li>
          {c.log.slice(0, LOG_LINES).map((line, i) => (
            <li key={line} className={on(i + 1)}><svg viewBox="0 0 16 16" width="14" height="14"><path d="M3 8.5l3.2 3L13 4.8" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>{line}</li>
          ))}
        </ol>
        <p className={`hero-loop-url ${on(6)}`}><i />{c.url}</p>
        <div className="hero-loop-night">
          <div className={`hero-loop-clock ${on(7)}`}>
            <b>03<em>:</em>14</b>
            <span className="hero-loop-lid">
              <svg viewBox="0 0 60 26" width="54" height="24"><rect x="9" y="2" width="42" height="5" rx="2" fill="none" stroke="currentColor" strokeWidth="1.3" /><rect x="2" y="8" width="56" height="7" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.3" /></svg>
              {c.offline}
            </span>
            <span className="hero-loop-run"><i />{c.running}</span>
          </div>
          <div className="hero-loop-chat">
            <p className={`is-ask ${on(8)}`}>{c.ask}</p>
            <p className={`is-reply ${on(9)}`}>{c.reply}</p>
          </div>
        </div>
      </div>
      <figcaption>{c.demo}</figcaption>
    </figure>
  );
}
