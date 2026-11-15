import { useRef, type CSSProperties, type ReactNode } from "react";

/**
 * Alan adı ekranlarının hareketi. Giriş animasyonları CSS `@starting-style`
 * (Tailwind `starting:`) ile yapılır: yalnızca öğe DOM'a eklendiği an çalışır,
 * yeniden çizimde ve yoklamada tekrarlanmaz; sunucu çıktısında titreme yapmaz.
 * Eğriler: giriş cubic-bezier(0.32,0.72,0,1), çıkış cubic-bezier(0.4,0,1,1).
 * `prefers-reduced-motion`: yalnızca saydamlık, ≤100ms, kayma ve kademe yok.
 */

/** Kart / satır girişi: opacity 0→1 + translateY 8px→0, 280ms; gecikme `--stagger` ile (en çok 6 öğe). */
export const ENTER_ITEM =
  "transition-[opacity,translate] duration-[280ms] ease-[cubic-bezier(0.32,0.72,0,1)] delay-(--stagger) starting:opacity-0 starting:translate-y-2 motion-reduce:duration-100 motion-reduce:delay-0 motion-reduce:starting:translate-y-0";

export function staggerStyle(index: number): CSSProperties {
  return { "--stagger": `${Math.min(Math.max(index, 0), 5) * 40}ms` } as CSSProperties;
}

/** Rozet / durum değişimi: çapraz geçiş + ölçek 0.96→1, 220ms. Yalnızca `changed` iken uygulanır. */
export const ENTER_SWAP =
  "transition-[opacity,scale] duration-[220ms] ease-[cubic-bezier(0.32,0.72,0,1)] starting:opacity-0 starting:scale-[0.96] motion-reduce:duration-100 motion-reduce:starting:scale-100";

/** Sonuç iletisi: opacity + translateY 4px, 200ms. */
export const ENTER_MESSAGE =
  "transition-[opacity,translate] duration-[200ms] ease-[cubic-bezier(0.32,0.72,0,1)] starting:opacity-0 starting:translate-y-1 motion-reduce:duration-100 motion-reduce:starting:translate-y-0";

/** `value` ilk görülen değerden farklıysa `true`: ilk çizimde animasyon olmaz, sonraki değişimlerde olur. */
export function useChanged(value: unknown): boolean {
  const first = useRef(value);
  return first.current !== value;
}

/**
 * Adım / kip geçişi: içerik `id` değişince yeniden eklenir ve gidiş yönüne göre
 * 12px yatay kayarak belirir (260ms). `order` büyüyorsa ileri, küçülüyorsa geri.
 * İlk açılışta animasyon yoktur.
 */
export function StepTransition({ id, order, className, children }: { id: string; order: number; className?: string; children: ReactNode }) {
  const state = useRef({ id, order, moved: false, dir: 1 });
  const current = state.current;
  if (current.id !== id) {
    current.moved = true;
    current.dir = order >= current.order ? 1 : -1;
    current.id = id;
    current.order = order;
  }
  const slide = !current.moved
    ? ""
    : current.dir === 1
      ? "transition-[opacity,translate] duration-[260ms] ease-[cubic-bezier(0.32,0.72,0,1)] starting:opacity-0 starting:translate-x-3 motion-reduce:duration-100 motion-reduce:starting:translate-x-0"
      : "transition-[opacity,translate] duration-[260ms] ease-[cubic-bezier(0.32,0.72,0,1)] starting:opacity-0 starting:-translate-x-3 motion-reduce:duration-100 motion-reduce:starting:translate-x-0";
  return (
    <div key={id} className={`${slide} ${className ?? ""}`}>
      {children}
    </div>
  );
}
