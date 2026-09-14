import { useEffect, useState } from "react";
import { formatDate, formatDateShort, formatRelative } from "../i18n/datetime";
import { usePreferences } from "../i18n/context";

/**
 * Tarih gösterimi — sunucu/istemci uyumu gözetilerek.
 *
 * Sorun şu: sayfa sunucuda çiziliyor ama sunucu ziyaretçinin saat dilimini
 * bilemez (tarayıcı bunu istekte göndermiyor). Sunucuda yerel saate
 * çevirmeye kalkarsak sunucunun dilimini kullanırız ve hydration'da metin
 * uyuşmaz.
 *
 * Çözüm: ilk çizim iki tarafta da UTC ile yapılır (aynı HTML), tarayıcıda
 * hydration bittikten sonra ziyaretçinin kendi dilimine çevrilir. Ayrıca
 * `<time dateTime>` ile makine okunur mutlak değer her zaman HTML'de kalır.
 */

type Props = {
  /** API'den gelen ISO-8601 değeri (UTC). */
  value: string | number | Date | null | undefined;
  withTime?: boolean;
  className?: string;
};

/** Hydration sonrası true olur; ondan önce sunucuyla aynı çıktıyı üretiriz. */
function useHydrated() {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  return hydrated;
}

const isoOf = (value: Props["value"]) => {
  if (value === null || value === undefined || value === "") return undefined;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
};

export function DateText({ value, withTime = false, className }: Props) {
  const { lang } = usePreferences();
  const hydrated = useHydrated();

  return (
    <time dateTime={isoOf(value)} className={className}>
      {formatDate(value, lang, { withTime, timeZone: hydrated ? undefined : "UTC" })}
    </time>
  );
}

export function DateTextShort({ value, className }: Props) {
  const { lang } = usePreferences();
  const hydrated = useHydrated();

  return (
    <time dateTime={isoOf(value)} className={className}>
      {formatDateShort(value, lang, { timeZone: hydrated ? undefined : "UTC" })}
    </time>
  );
}

/**
 * "2 saat önce". Göreli süre saat diliminden bağımsız olduğu için sunucuda
 * da doğru çizilir; burada tek dert, zamanın akmaya devam etmesi.
 */
export function TimeAgo({ value, className }: Props) {
  const { lang } = usePreferences();
  const [, tick] = useState(0);
  const now = new Date();
  const timestamp = isoOf(value);

  useEffect(() => {
    const timer = setInterval(() => tick((value) => value + 1), 10_000);
    return () => clearInterval(timer);
  }, []);

  return (
    <time dateTime={isoOf(value)} className={className} title={formatDate(value, lang, { withTime: true })}>
      {formatRelative(timestamp ? Math.min(new Date(timestamp).getTime(), now.getTime()) : null, lang, now)}
    </time>
  );
}
