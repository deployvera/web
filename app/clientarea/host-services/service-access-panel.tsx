// "Sunucu servislerim": yalnız yöneticiye görünen erişim haritası ve servis başına IP listesi.
import { Map as MapIcon } from "lucide-react";
import { AccessFlowDiagram } from "../../shared/access-flow";
import { ACCESS_RANGES, countryName, formatCount, probableUserText, zoneLabel, type AccessConnections, type AccessRange } from "../../shared/access-map";
import type { ApiMessage } from "../../api/errors";
import { usePreferences } from "../../i18n/context";
import { AdminUnlockHint } from "../admin-unlock-context";
import { Card } from "../ui";
import type { ServiceAccess } from "./service-access";

export const accessCopy = {
  title: { tr: "Erişim haritası (yalnız yönetici)", en: "Access map (admins only)", de: "Zugriffskarte (nur Admins)", fr: "Carte d’accès (admins uniquement)", zh: "访问地图（仅管理员）" },
  lead: { tr: "Servislere bağlanan istemciler: solda ağ bölgesi (internet için ülke), sağda servis; çizgi kalınlığı farklı IP sayısıdır.", en: "Clients connecting to the services: network zone on the left (country for internet), service on the right; line width is the number of distinct IPs.", de: "Clients, die sich mit den Diensten verbinden: links der Netzbereich (Land beim Internet), rechts der Dienst; die Linienbreite ist die Zahl unterschiedlicher IPs.", fr: "Clients se connectant aux services : zone réseau à gauche (pays pour Internet), service à droite ; l’épaisseur correspond au nombre d’IP distinctes.", zh: "连接到服务的客户端：左侧为网络区域（互联网显示国家），右侧为服务；线宽表示不同 IP 的数量。" },
  unit: { tr: "IP", en: "IPs", de: "IPs", fr: "IP", zh: "个 IP" },
  flowLabel: { tr: "Ağ bölgelerinden servislere bağlantı akışı", en: "Connection flow from network zones to services", de: "Verbindungsfluss von Netzbereichen zu Diensten", fr: "Flux de connexions des zones réseau vers les services", zh: "从网络区域到服务的连接流向" },
  range: { tr: "Zaman aralığı", en: "Time range", de: "Zeitraum", fr: "Période", zh: "时间范围" },
  empty: { tr: "Bu aralıkta bu servislere bağlantı kaydı yok.", en: "No connection records for these services in this range.", de: "Keine Verbindungsdaten für diese Dienste in diesem Zeitraum.", fr: "Aucune connexion enregistrée pour ces services sur cette période.", zh: "此时间范围内没有这些服务的连接记录。" },
  access: { tr: "Erişim", en: "Access", de: "Zugriff", fr: "Accès", zh: "访问" },
  now: { tr: "şimdi", en: "now", de: "jetzt", fr: "maintenant", zh: "当前" },
  ips: { tr: "IP", en: "IPs", de: "IPs", fr: "IP", zh: "个 IP" },
  showIps: { tr: "IP listesini göster", en: "Show IP list", de: "IP-Liste anzeigen", fr: "Afficher la liste des IP", zh: "显示 IP 列表" },
  ip: { tr: "IP", en: "IP", de: "IP", fr: "IP", zh: "IP" },
  zone: { tr: "Bölge", en: "Zone", de: "Bereich", fr: "Zone", zh: "区域" },
  country: { tr: "Ülke", en: "Country", de: "Land", fr: "Pays", zh: "国家" },
  user: { tr: "Olası kullanıcı", en: "Probable user", de: "Wahrscheinlicher Nutzer", fr: "Utilisateur probable", zh: "可能的用户" },
  ports: { tr: "Port", en: "Ports", de: "Ports", fr: "Ports", zh: "端口" },
  lastSeen: { tr: "Son görülme", en: "Last seen", de: "Zuletzt gesehen", fr: "Vu pour la dernière fois", zh: "最近出现" },
  connected: { tr: "Bağlı", en: "Connected", de: "Verbunden", fr: "Connecté", zh: "已连接" },
  yes: { tr: "Evet", en: "Yes", de: "Ja", fr: "Oui", zh: "是" },
};

const RANGE_LABEL: Record<AccessRange, { tr: string; en: string; de: string; fr: string; zh: string }> = {
  "24h": { tr: "24 saat", en: "24 hours", de: "24 Stunden", fr: "24 heures", zh: "24 小时" },
  "7d": { tr: "7 gün", en: "7 days", de: "7 Tage", fr: "7 jours", zh: "7 天" },
  "30d": { tr: "30 gün", en: "30 days", de: "30 Tage", fr: "30 jours", zh: "30 天" },
};

const shortTime = (iso: string | null, lang: string) =>
  iso ? new Date(iso).toLocaleString(lang, { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }) : "—";

type State = { data?: AccessConnections | null; loading: boolean; error?: ApiMessage | null; reload: () => Promise<void> | void };

export function ServiceAccessMap({ state, flows, range, onRange }: {
  state: State;
  flows: Parameters<typeof AccessFlowDiagram>[0]["flows"];
  range: AccessRange;
  onRange: (range: AccessRange) => void;
}) {
  const { pick, t } = usePreferences();
  return (
    <Card className="p-5 sm:p-6" data-testid="service-access-map">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <span className="rounded-xl bg-accent/10 p-2 text-accent"><MapIcon size={18} aria-hidden="true" /></span>
          <div className="min-w-0">
            <h2 className="text-sm font-medium text-fg">{pick(accessCopy.title)}</h2>
            <p className="mt-1 text-xs leading-relaxed text-panel-muted">{pick(accessCopy.lead)}</p>
          </div>
        </div>
        <div role="group" aria-label={pick(accessCopy.range)} className="flex gap-1">
          {ACCESS_RANGES.map((value) => (
            <button key={value} type="button" aria-pressed={range === value} onClick={() => onRange(value)}
              className={`nv-btn panel-btn-sm ${range === value ? "nv-btn-primary" : "nv-btn-ghost"}`}>{pick(RANGE_LABEL[value])}</button>
          ))}
        </div>
      </div>
      <div className="mt-4">
        {state.error ? (
          <p className="text-sm text-panel-muted">{t(state.error.key)}<AdminUnlockHint errorKey={state.error.key} onUnlocked={() => void state.reload()} /></p>
        ) : state.loading && !state.data ? (
          <p className="text-sm text-panel-muted">…</p>
        ) : flows.length ? (
          <div className="overflow-x-auto"><AccessFlowDiagram flows={flows} unit={accessCopy.unit} label={accessCopy.flowLabel} /></div>
        ) : (
          <p className="text-sm text-panel-muted">{pick(accessCopy.empty)}</p>
        )}
      </div>
    </Card>
  );
}

/** Tablo hücresi: "N şimdi · M IP"; tıklanınca IP listesi açılır. */
export function AccessCell({ access, open, onToggle }: { access: ServiceAccess | null; open: boolean; onToggle: () => void }) {
  const { pick, lang } = usePreferences();
  if (!access || !access.uniqueIps) return <span className="text-panel-muted">—</span>;
  return (
    <button type="button" aria-expanded={open} title={pick(accessCopy.showIps)} onClick={onToggle}
      className="inline-flex items-center gap-1.5 rounded-full border border-panel-border px-2.5 py-1 text-xs tabular-nums text-fg hover:border-fg/40">
      {access.connectedNow > 0 && <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />}
      {access.connectedNow > 0 && <span>{formatCount(access.connectedNow, lang)} {pick(accessCopy.now)} ·</span>}
      <span>{formatCount(access.uniqueIps, lang)} {pick(accessCopy.ips)}</span>
    </button>
  );
}

export function AccessIpList({ access }: { access: ServiceAccess }) {
  const { pick, lang } = usePreferences();
  const headers = [accessCopy.ip, accessCopy.zone, accessCopy.country, accessCopy.user, accessCopy.ports, accessCopy.lastSeen, accessCopy.connected];
  return (
    <div className="overflow-x-auto rounded-xl border border-panel-border bg-panel-bg/50">
      <table className="w-full min-w-[640px] text-left text-xs">
        <thead className="text-panel-muted">
          <tr>{headers.map((label) => <th key={label.en} scope="col" className="px-3 py-2 font-medium">{pick(label)}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-panel-border">
          {access.remotes.map((remote) => {
            const user = probableUserText(remote.users);
            return (
              <tr key={remote.ip}>
                  <td className="px-3 py-2 font-mono">{remote.ip}</td>
                  <td className="px-3 py-2">{zoneLabel(remote.zone, remote.label, pick)}</td>
                  <td className="px-3 py-2">{remote.zone === "internet" && remote.country ? countryName(remote.country, lang) : "—"}</td>
                  <td className="px-3 py-2" title={remote.users.map((u) => [u.name, u.email].filter(Boolean).join(" · ")).join("\n")}>{user ?? "—"}</td>
                  <td className="px-3 py-2 font-mono">{remote.ports.join(", ") || "—"}</td>
                  <td className="px-3 py-2 tabular-nums">{shortTime(remote.lastSeen, lang)}</td>
                  <td className="px-3 py-2">{remote.connectedNow ? <span className="text-emerald-500">{pick(accessCopy.yes)}</span> : "—"}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
