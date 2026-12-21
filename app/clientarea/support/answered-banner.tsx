import { useEffect, useState } from "react";
import { MessageCircleReply, X } from "lucide-react";
import { Link, useLocation } from "react-router";
import { api } from "../../api/client";
import { useApi } from "../../api/use-api";
import { usePreferences } from "../../i18n/context";
import { addDismissed, bannerTarget, bannerTickets, dismissKey, DISMISSED_KEY, parseDismissed } from "./answered-tickets";

const copy = {
  one: { tr: "Destek talebinize yanıt verildi", en: "Support replied to your ticket", de: "Der Support hat auf Ihr Ticket geantwortet", fr: "Le support a répondu à votre ticket", zh: "客服已回复您的工单" },
  many: (n: number) => ({ tr: `${n} destek talebinize yanıt verildi`, en: `Support replied to ${n} of your tickets`, de: `Der Support hat auf ${n} Ihrer Tickets geantwortet`, fr: `Le support a répondu à ${n} de vos tickets`, zh: `客服已回复您的 ${n} 个工单` }),
  view: { tr: "Yanıtı gör", en: "View reply", de: "Antwort ansehen", fr: "Voir la réponse", zh: "查看回复" },
  dismiss: { tr: "Bildirimi kapat", en: "Dismiss notice", de: "Hinweis schließen", fr: "Fermer l’alerte", zh: "关闭提醒" },
};

/** Yanıtlanmış talepler. Layout açılışında ve sayfa geçişinde okunur; okuma önbelleği (10 sn) tekrar istekleri eler, yoklama yok. */
export function useAnsweredTickets() {
  const { pathname } = useLocation();
  const state = useApi(() => api.tickets().then((result) => result.tickets), [pathname], { keepDataOnError: true });
  return state.data ?? [];
}

export function AnsweredTicketsBanner({ tickets }: { tickets: Parameters<typeof bannerTickets>[0] }) {
  const { pick } = usePreferences();
  const { pathname } = useLocation();
  const [dismissed, setDismissed] = useState<string[] | null>(null);
  // localStorage yalnız istemcide okunur; SSR'da banner çizilmez.
  useEffect(() => setDismissed(parseDismissed(window.localStorage.getItem(DISMISSED_KEY))), []);
  if (dismissed === null) return null;
  const openId = pathname.match(/^\/clientarea\/support\/([^/]+)\/?$/)?.[1];
  const shown = bannerTickets(tickets, new Set(dismissed), openId);
  if (!shown.length) return null;

  const dismiss = () => {
    const next = shown.reduce(addDismissedKey, dismissed);
    setDismissed(next);
    try { window.localStorage.setItem(DISMISSED_KEY, JSON.stringify(next)); } catch { /* depolama kapalıysa bu oturumda gizli kalır */ }
  };

  return (
    <div role="status" data-testid="answered-tickets-banner" className="mb-4 flex items-start gap-3 rounded-xl border border-accent/30 bg-accent/[0.07] p-3 sm:items-center sm:p-4">
      <MessageCircleReply size={20} className="mt-0.5 shrink-0 text-accent sm:mt-0" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-fg">{pick(shown.length === 1 ? copy.one : copy.many(shown.length))}</p>
        {shown.length === 1 && <p className="truncate text-xs text-panel-muted">{shown[0].subject}</p>}
      </div>
      <Link to={bannerTarget(shown)} className="shrink-0 rounded-full bg-accent px-4 py-1.5 text-xs font-medium text-brand-ink hover:opacity-90">{pick(copy.view)}</Link>
      <button type="button" onClick={dismiss} aria-label={pick(copy.dismiss)} className="shrink-0 rounded-full p-1.5 text-panel-muted hover:bg-panel-hover hover:text-fg">
        <X size={16} aria-hidden="true" />
      </button>
    </div>
  );
}

const addDismissedKey = (list: string[], ticket: Parameters<typeof dismissKey>[0]) => addDismissed(list, dismissKey(ticket));
