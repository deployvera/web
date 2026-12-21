/** Hizmet kimliğinden kullanıcıya gösterilen DV-XXXXXXXX kodunu üretir. */
export const serviceCode = (serviceId: string) => `DV-${serviceId.slice(0, 8).toUpperCase()}`;

/** Hizmet adı yoksa plan adına düşer; kodu her zaman ayrıca gösterir. */
export const serviceNameWithCode = (
  service: { id: string; label: string | null },
  planName: string,
) => `${service.label?.trim() || planName} · ${serviceCode(service.id)}`;

/** Özel ad varsa plan adıyla birlikte gösterir: "Ad — Plan"; yoksa yalnız plan adı. */
export const serviceTitle = (service: { label: string | null }, planName: string) =>
  service.label?.trim() ? (planName ? `${service.label.trim()} — ${planName}` : service.label.trim()) : planName;

/** Seçici seçenekleri için: "Ad — Plan · DV-XXXXXXXX". */
export const serviceOptionLabel = (service: { id: string; label: string | null }, planName: string) =>
  `${serviceTitle(service, planName)} · ${serviceCode(service.id)}`;
