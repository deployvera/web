import { useEffect, useId, useMemo, useState } from "react";
import { Link } from "react-router";
import type { ApiPlan } from "../api/client";
import { FREE_PLAN_ID } from "../data/free-plan";
import { formatPrice } from "../data/plans";
import { planPrice } from "../data/offer-copy";
import { formatPlanCpu, formatPlanMemory, type Language } from "../i18n/config";
import { usePreferences } from "../i18n/context";
import { BUSINESS_WAITLIST_PATH } from "../data/setup-packages";
import SetupHint from "../components/setup-hint";
import { billingCurrency, currencyForLanguage } from "../data/currency";
import { SLIDER_COPY } from "./copy";
import { buildSteps, fillRatio, overflowIndex, smallestFittingPlan } from "./resource-logic";
import "./playful.css";

type Props = {
  plans: ApiPlan[];
  period: "monthly" | "yearly";
  hrefFor: (plan: ApiPlan) => string;
  /** Önerilen paket değişince üst bileşen kartı vurgulayabilsin diye bildirilir. */
  onRecommend?: (planId: string | null) => void;
};

function Container({ cpu, memory, overflow, label }: { cpu: number; memory: number; overflow: boolean; label: string }) {
  return (
    <svg className="pl-box" data-overflow={overflow} viewBox="0 0 240 150" role="img" aria-label={label}>
      <rect x="10" y="14" width="220" height="124" rx="8" className="pl-box-body" />
      {[40, 70, 100, 130, 160, 190].map((x) => <line key={x} x1={x} y1="14" x2={x} y2="138" className="pl-box-rib" />)}
      <g className="pl-box-gauges">
        <rect x="34" y="28" width="62" height="96" rx="4" className="pl-box-slot" />
        <rect x="144" y="28" width="62" height="96" rx="4" className="pl-box-slot" />
        <rect x="34" y="28" width="62" height="96" rx="4" className="pl-box-fill pl-box-fill-cpu" style={{ transform: `scaleY(${cpu})` }} />
        <rect x="144" y="28" width="62" height="96" rx="4" className="pl-box-fill pl-box-fill-ram" style={{ transform: `scaleY(${memory})` }} />
        <text x="65" y="144" className="pl-box-tag" textAnchor="middle">CPU</text>
        <text x="175" y="144" className="pl-box-tag" textAnchor="middle">RAM</text>
      </g>
      {overflow && <g className="pl-box-spill" aria-hidden="true"><circle cx="30" cy="10" r="4" /><circle cx="120" cy="6" r="3" /><circle cx="212" cy="10" r="4" /></g>}
    </svg>
  );
}

/** "Ne kadar kaynak lazım?" bloğu. Adımlar ve sınırlar yalnızca katalogdaki paketlerden türetilir. */
export default function ResourceSlider({ plans, period, hrefFor, onRecommend }: Props) {
  const { lang } = usePreferences();
  const copy = SLIDER_COPY[lang as Language];
  const steps = useMemo(() => buildSteps(plans), [plans]);
  const [cpuIndex, setCpuIndex] = useState(0);
  const [memoryIndex, setMemoryIndex] = useState(0);
  const cpuId = useId();
  const memoryId = useId();

  const cpuPos = Math.min(cpuIndex, overflowIndex(steps.cpu));
  const memoryPos = Math.min(memoryIndex, overflowIndex(steps.memoryMb));
  const match = smallestFittingPlan(plans, steps, { cpuIndex: cpuPos, memoryIndex: memoryPos });
  const matchId = match?.id ?? null;
  const overflow = steps.cpu.length > 0 && match === null;

  useEffect(() => { onRecommend?.(matchId); }, [matchId, onRecommend]);
  useEffect(() => () => onRecommend?.(null), [onRecommend]);

  if (steps.cpu.length === 0 || steps.memoryMb.length === 0) return null;

  const cpuLabel = (i: number) => i >= steps.cpu.length
    ? copy.more.replace("{n}", formatPlanCpu(steps.cpu[steps.cpu.length - 1], lang))
    : `${formatPlanCpu(steps.cpu[i], lang)} vCPU`;
  const memoryLabel = (i: number) => i >= steps.memoryMb.length
    ? copy.more.replace("{n}", formatPlanMemory(steps.memoryMb[steps.memoryMb.length - 1], lang))
    : formatPlanMemory(steps.memoryMb[i], lang);
  const planName = match ? (match.name[lang as Language] || match.name.en) : "";
  const price = match ? planPrice(match, period).monthly : 0;
  const isFree = match?.id === FREE_PLAN_ID || (match !== null && price === 0);

  return (
    <section aria-labelledby="resource-slider-heading" data-testid="resource-slider" className="pl-slider mx-auto mt-12 max-w-6xl rounded-[20px] border border-line bg-surface p-6 sm:p-8">
      <h2 id="resource-slider-heading" className="text-2xl font-semibold tracking-[-0.04em] text-fg sm:text-3xl">{copy.heading}</h2>
      <p className="mt-2 text-sm leading-relaxed text-fg-muted">{copy.lead}</p>
      <div className="mt-7 grid items-center gap-8 md:grid-cols-[minmax(0,1fr)_260px_minmax(0,1fr)]">
        <div className="space-y-6">
          <label htmlFor={cpuId} className="block text-sm text-fg-muted">
            <span className="flex justify-between"><span>{copy.cpu}</span><b data-testid="cpu-value" className="text-fg">{cpuLabel(cpuPos)}</b></span>
            <input id={cpuId} type="range" className="pl-range" min={0} max={overflowIndex(steps.cpu)} step={1} value={cpuPos}
              aria-valuetext={cpuLabel(cpuPos)} onChange={(e) => setCpuIndex(Number(e.target.value))} />
          </label>
          <label htmlFor={memoryId} className="block text-sm text-fg-muted">
            <span className="flex justify-between"><span>{copy.ram}</span><b data-testid="ram-value" className="text-fg">{memoryLabel(memoryPos)}</b></span>
            <input id={memoryId} type="range" className="pl-range" min={0} max={overflowIndex(steps.memoryMb)} step={1} value={memoryPos}
              aria-valuetext={memoryLabel(memoryPos)} onChange={(e) => setMemoryIndex(Number(e.target.value))} />
          </label>
        </div>
        <Container cpu={fillRatio(steps.cpu, cpuPos)} memory={fillRatio(steps.memoryMb, memoryPos)} overflow={overflow} label={copy.boxLabel} />
        <div aria-live="polite" data-testid="resource-result" className="min-h-[7rem]">
          {match ? (
            <>
              <p className="text-sm text-fg-muted">{copy.fits.replace("{plan}", planName)}</p>
              <p className="mt-2 text-3xl font-medium tracking-[-0.05em] text-fg">
                {isFree ? copy.free : <>{formatPrice(price, lang, match.currency)}<span className="ml-1 text-sm text-fg-muted">{copy.perMonth}</span></>}
              </p>
              <Link to={hrefFor(match)} className="nv-btn nv-btn-primary mt-4 inline-block text-center">{copy.choose}</Link>
              {!isFree && <SetupHint currency={billingCurrency(match.currency, currencyForLanguage(lang as Language))} href="#setup-packages" className="mt-3" />}
            </>
          ) : (
            <>
              <p className="text-sm text-fg-muted">{copy.overflow}</p>
              <Link to={BUSINESS_WAITLIST_PATH} className="mt-4 inline-block text-sm font-semibold text-accent underline underline-offset-4">{copy.waitlist}</Link>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
