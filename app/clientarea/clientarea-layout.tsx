import { useEffect, useMemo, useState } from "react";
import { Link, Navigate, NavLink, Outlet, useLocation, useNavigation } from "react-router";
import {
  ChevronRight,
  Compass,
  CreditCard,
  Database,
  Globe,
  LayoutDashboard,
  LifeBuoy,
  LogOut,
  Menu,
  MessageSquarePlus,
  Plus,
  Rocket,
  Search,
  ShieldCheck,
  ShoppingCart,
  Server,
  Settings,
  User,
  X,
} from "lucide-react";
import { FeedbackDialog } from "./feedback/feedback-dialog";
import { AdminUnlockProvider, useAdminUnlock, useAdminUnlockRemaining } from "./admin-unlock-context";
import "./com.css";
import "./client-panel.css";
import "./shell.css";
import { ACCOUNT } from "../data/account";
import { RequireSession, useAuth } from "../api/auth";
import { LogoMark, LogoWordmark } from "../components/logo";
import { usePreferences } from "../i18n/context";
import { LanguageSelect, PreferenceControls, ThemeToggle } from "../components/preference-controls";
import { CommandMenu, type CommandEntry } from "./command-menu";
import type { TranslationKey } from "../i18n/translations";
import PanelTour, { PANEL_TOUR_EVENT } from "./panel-tour";
import { DeploymentQueue } from "./deployments/deployment-queue";
import { internalMode } from "../lib/internal-mode";
import { isInternalBlockedPath } from "../lib/internal-access";
import { HOST_SERVICES_NAV_ITEM } from "./host-services/host-services";
import { SectionSkeleton, useAfterDelay } from "./ui";
import { hueForPath } from "./hues";
import { VeyraBubble } from "./veyra/veyra-bubble";
import { VEYRA_IN_PANEL } from "./veyra/visible";
import { AnsweredTicketsBanner, useAnsweredTickets } from "./support/answered-banner";
import { answeredTickets } from "./support/answered-tickets";
import { HarmanProvider, useHarmanSwitch } from "./harman/harman-mode";
import { HarmanShell } from "./harman/harman-shell";

const LANDING_HOME = internalMode ? "/clientarea" : "https://deployvera.com/";

const NAV_SECTIONS: Array<{
  title: TranslationKey;
  items: Array<{ to: string; label: TranslationKey; icon: typeof Server; end: boolean; copy?: Record<"tr" | "en" | "de" | "fr" | "zh", string> }>;
}> = [
  {
    title: "panel.general",
    items: [
      { to: "/clientarea", label: "panel.dashboard", icon: LayoutDashboard, end: true },
      { to: "/clientarea/deployments", label: "dp.nav", icon: Rocket, end: false },
      { to: "/clientarea/databases", label: "panel.databases", icon: Database, end: false },
      { to: "/clientarea/domains", label: "panel.domains", icon: Globe, end: false },
      { to: "/clientarea/services", label: "panel.services", icon: Server, end: false },
    ],
  },
  {
    title: "panel.account",
    items: [
      { to: "/clientarea/order", label: "sv.orderTitle", icon: ShoppingCart, end: false },
      { to: "/clientarea/invoices", label: "panel.invoices", icon: CreditCard, end: false },
      { to: "/clientarea/support", label: "panel.support", icon: LifeBuoy, end: false },
      { to: "/clientarea/profile", label: "panel.profile", icon: User, end: false },
      { to: "/clientarea/settings", label: "panel.settings", icon: Settings, end: false },
    ],
  },
];

// "Sunucu servislerim" yalnız Internal kenar çubuğunda bulunur (NAV_SECTIONS'ta yok); "Genel" bölümünün sonuna eklenir.
const INTERNAL_NAV_SECTIONS: typeof NAV_SECTIONS = NAV_SECTIONS.map((section, index) => ({
  ...section,
  items: [
    ...section.items.filter((item) => item.to !== "/clientarea/invoices"),
    ...(index === 0 ? [{ ...HOST_SERVICES_NAV_ITEM, label: "panel.services" as TranslationKey, icon: Server }] : []),
  ],
})).filter((section) => section.items.length > 0);

const shellCopy = {
  workspace: { tr: "Çalışma alanı", en: "Workspace", de: "Arbeitsbereich", fr: "Espace de travail", zh: "工作区" },
  breadcrumb: { tr: "Sayfa yolu", en: "Breadcrumb", de: "Brotkrumennavigation", fr: "Fil d’Ariane", zh: "面包屑导航" },
  newItem: { tr: "Yeni", en: "New", de: "Neu", fr: "Nouveau", zh: "新建" },
  connect: { tr: "Bağla", en: "Connect", de: "Verbinden", fr: "Connecter", zh: "连接" },
  buy: { tr: "Satın al", en: "Buy", de: "Kaufen", fr: "Acheter", zh: "购买" },
  details: { tr: "Detay", en: "Details", de: "Details", fr: "Détails", zh: "详情" },
  search: { tr: "Ara veya git", en: "Search or jump", de: "Suchen oder springen", fr: "Rechercher ou aller", zh: "搜索或跳转" },
  skip: { tr: "İçeriğe geç", en: "Skip to content", de: "Zum Inhalt springen", fr: "Aller au contenu", zh: "跳到内容" },
  pages: { tr: "Sayfalar", en: "Pages", de: "Seiten", fr: "Pages", zh: "页面" },
  actions: { tr: "Hızlı eylemler", en: "Quick actions", de: "Schnellaktionen", fr: "Actions rapides", zh: "快捷操作" },
  newProject: { tr: "Yeni proje", en: "New project", de: "Neues Projekt", fr: "Nouveau projet", zh: "新项目" },
  connectDomain: { tr: "Alan adı bağla", en: "Connect a domain", de: "Domain verbinden", fr: "Connecter un domaine", zh: "连接域名" },
  newView: { tr: "Yeni görünüme dön", en: "Back to the new view", de: "Zur neuen Ansicht", fr: "Revenir à la nouvelle vue", zh: "返回新视图" },
  newTicket: { tr: "Destek talebi aç", en: "Open a support ticket", de: "Support-Ticket öffnen", fr: "Ouvrir un ticket", zh: "提交工单" },
  answered: { tr: "Yanıtlanan destek talepleri", en: "Answered support tickets", de: "Beantwortete Support-Tickets", fr: "Tickets avec réponse", zh: "已回复的工单" },
  locked: { tr: "Kilitli", en: "Locked", de: "Gesperrt", fr: "Verrouillé", zh: "已锁定" },
  unlockLeft: { tr: "Kilit süresi", en: "Unlock remaining", de: "Verbleibende Zeit", fr: "Temps restant", zh: "剩余解锁时间" },
  projects: { tr: "Projeler", en: "Projects", de: "Projekte", fr: "Projets", zh: "项目" },
  createProject: { tr: "Proje oluştur", en: "Create project", de: "Projekt erstellen", fr: "Créer un projet", zh: "创建项目" },
};

type NavItem = (typeof NAV_SECTIONS)[number]["items"][number];

function useNavLabel() {
  const { t, pick } = usePreferences();
  return (item: NavItem) =>
    item.copy
      ? pick(item.copy)
      : internalMode && item.to === "/clientarea/services"
        ? pick(shellCopy.projects)
        : internalMode && item.to === "/clientarea/order"
          ? pick(shellCopy.createProject)
          : t(item.label);
}

function SidebarContent({ onNavigate, onFeedback, inDrawer = false, answeredCount = 0 }: { onNavigate?: () => void; onFeedback: () => void; inDrawer?: boolean; answeredCount?: number }) {
  const { t, pick } = usePreferences();
  const { user, logout } = useAuth();
  const adminUnlock = useAdminUnlock();
  const navLabel = useNavLabel();
  const unlockRemaining = useAdminUnlockRemaining();

  // API ad ve soyadı ayrı tutuyor; ikisi de boşsa e-postanın baş harfi kalsın.
  const displayName =
    [user?.name, user?.surname].filter(Boolean).join(" ") || user?.email || "";
  const initials =
    [user?.name?.[0], user?.surname?.[0]].filter(Boolean).join("").toUpperCase() ||
    (user?.email?.[0] ?? "?").toUpperCase();

  return (
    <div className="dv-side">
      <a href={LANDING_HOME} className="dv-side__brand" aria-label="Ana sayfa">
        <LogoMark size={22} />
        <LogoWordmark className="text-[19px]" />
      </a>

      <nav className="dv-side__nav" aria-label={pick(shellCopy.workspace)}>
        {(internalMode ? INTERNAL_NAV_SECTIONS : NAV_SECTIONS).map((section) => (
          <div key={section.title} className="dv-side__group">
            <p className="dv-side__label">{t(section.title)}</p>
            <ul>
              {section.items.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.to}>
                    <NavLink
                      prefetch="intent"
                      to={item.to}
                      data-tour-nav={item.to === "/clientarea" ? "dashboard" : item.to.split("/").pop()}
                      end={item.end}
                      onClick={onNavigate}
                      data-hue={hueForPath(item.to)?.hue}
                      className="workspace-menu-link dv-navlink"
                    >
                      <Icon size={18} strokeWidth={1.75} aria-hidden="true" />
                      <span>{navLabel(item)}</span>
                      {item.to === "/clientarea/support" && answeredCount > 0 && (
                        <span className="dv-navlink__aside rounded-full bg-accent px-1.5 text-[11px] font-semibold leading-5 text-brand-ink" aria-label={pick(shellCopy.answered)}>{answeredCount}</span>
                      )}
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="dv-side__foot">
        <div className="dv-side__quiet">
          <button type="button" onClick={() => { onNavigate?.(); onFeedback(); }} className="dv-navlink dv-navlink--quiet">
            <MessageSquarePlus size={16} aria-hidden="true" />
            <span>{t("panel.feedback")}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onNavigate?.();
              window.dispatchEvent(new Event(PANEL_TOUR_EVENT));
            }}
            className="dv-navlink dv-navlink--quiet"
          >
            <Compass size={16} aria-hidden="true" />
            <span>{t("tour.replay")}</span>
          </button>
          {!internalMode && (
            <Link to="/clientarea?eski=0" onClick={onNavigate} className="dv-navlink dv-navlink--quiet">
              <Rocket size={16} aria-hidden="true" />
              <span>{pick(shellCopy.newView)}</span>
            </Link>
          )}
        </div>
        {user?.role === "admin" && (() => {
          const adminBoxClass = "dv-navlink dv-navlink--admin";
          // Kilit kapalıyken pencere açılır (yönetim paneline gitmeden); açıkken
          // doğrudan yönetim paneline bağlantı ve kalan süre görünür. Internal
          // kipinde kilit yoktur, bağlantı her zaman çalışır.
          if (!internalMode && unlockRemaining === 0 && adminUnlock?.canUnlock && !adminUnlock.unlocked) {
            return (
              <button
                type="button"
                data-admin-box="locked"
                onClick={() => { void adminUnlock.requestUnlock().then((ok) => { if (ok) onNavigate?.(); }); }}
                className={adminBoxClass}
              >
                <ShieldCheck size={16} aria-hidden="true" />
                <span>{t("unl.action")}</span>
                <span className="dv-navlink__aside">{pick(shellCopy.locked)}</span>
              </button>
            );
          }
          return (
            <Link to="/tiramisu" data-admin-box="open" onClick={onNavigate} className={adminBoxClass}>
              <ShieldCheck size={16} aria-hidden="true" />
              <span>{t("panel.goToAdmin")}</span>
              {!internalMode && unlockRemaining > 0 && <span className="dv-navlink__aside font-mono" aria-label={pick(shellCopy.unlockLeft)}>{Math.floor(unlockRemaining / 60000)}:{String(Math.floor(unlockRemaining / 1000) % 60).padStart(2, "0")}</span>}
            </Link>
          );
        })()}
        {inDrawer && (
          <div className="dv-side__prefs">
            <PreferenceControls />
          </div>
        )}
        <div className="dv-side__user">
          <span className="dv-avatar" aria-hidden="true">{initials}</span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-medium text-fg">{displayName}</span>
            <span className="block truncate text-xs text-panel-muted">{user?.email ?? ACCOUNT.customerId}</span>
          </span>
          {/*
            Çıkış bir bağlantı değil buton: sunucudaki refresh token'ın da
            düşmesi gerekiyor. Yalnızca /login'e gitmek jetonu geçerli bırakırdı.
          */}
          <button
            type="button"
            onClick={() => {
              onNavigate?.();
              void logout();
            }}
            className="dv-iconbtn"
            aria-label={t("panel.logout")}
            title={t("panel.logout")}
          >
            <LogOut size={17} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * Panel iskeleti. Oturum denetimi dışarıda (<RequireSession>) yapılıyor;
 * buraya gelindiğinde geçerli bir oturum var demektir.
 */
function ClientAreaChrome() {
  const { t, pick } = usePreferences();
  const navLabel = useNavLabel();
  const [menuOpen, setMenuOpen] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const location = useLocation();
  const tickets = useAnsweredTickets();
  const answeredCount = answeredTickets(tickets).length;
  const deploymentDetail = /^\/clientarea\/deployments\/[^/]+\/?$/.test(location.pathname) && !location.pathname.endsWith("/new");
  const showQueueRail = !deploymentDetail && !/^\/clientarea\/?$/.test(location.pathname);
  const sections = internalMode ? INTERNAL_NAV_SECTIONS : NAV_SECTIONS;
  const activeNav = sections.flatMap((section) => section.items).filter((item) => location.pathname === item.to || location.pathname.startsWith(item.to + "/")).sort((a, b) => b.to.length - a.to.length)[0];

  const navigation = useNavigation();
  const showSkeleton = useAfterDelay(navigation.state === "loading" && navigation.location?.pathname !== location.pathname);

  const commands = useMemo<CommandEntry[]>(() => {
    const pages: CommandEntry[] = sections.flatMap((section) =>
      section.items.map((item) => ({ id: item.to, group: pick(shellCopy.pages), label: navLabel(item), icon: item.icon, to: item.to })),
    );
    const actions: CommandEntry[] = [
      { id: "new-project", group: pick(shellCopy.actions), label: pick(shellCopy.newProject), icon: Plus, to: "/clientarea/deployments/new", keywords: "deploy repo proje" },
      ...(internalMode ? [] : [{ id: "connect-domain", group: pick(shellCopy.actions), label: pick(shellCopy.connectDomain), icon: Globe, to: "/clientarea/domains/connect", keywords: "dns domain" }]),
      { id: "new-ticket", group: pick(shellCopy.actions), label: pick(shellCopy.newTicket), icon: LifeBuoy, to: "/clientarea/support?new=1", keywords: "destek help" },
      { id: "feedback", group: pick(shellCopy.actions), label: t("panel.feedback"), icon: MessageSquarePlus, run: () => setFeedbackOpen(true) },
      { id: "tour", group: pick(shellCopy.actions), label: t("tour.replay"), icon: Compass, run: () => window.dispatchEvent(new Event(PANEL_TOUR_EVENT)) },
    ];
    return [...actions, ...pages];
    // navLabel her çizimde yeni; dil değişimi `pick` ile yakalanır.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pick, t, sections]);

  // Sayfa değişince mobil menüyü kapat.
  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  // Ctrl/Cmd + K: her yerden hızlı git.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPaletteOpen((open) => !open);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;

    const { body, documentElement } = document;
    const pathname = window.location.pathname;
    const scrollY = window.scrollY;
    const previousBody = { position: body.style.position, top: body.style.top, width: body.style.width };
    const previousOverflow = documentElement.style.overflow;
    const desktop = window.matchMedia("(min-width: 64rem)");
    const closeOnDesktop = () => { if (desktop.matches) setMenuOpen(false); };
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === "Escape") setMenuOpen(false); };

    body.style.position = "fixed";
    body.style.top = `-${scrollY}px`;
    body.style.width = "100%";
    documentElement.style.overflow = "hidden";
    desktop.addEventListener("change", closeOnDesktop);
    window.addEventListener("keydown", closeOnEscape);

    return () => {
      desktop.removeEventListener("change", closeOnDesktop);
      window.removeEventListener("keydown", closeOnEscape);
      Object.assign(body.style, previousBody);
      documentElement.style.overflow = previousOverflow;
      if (window.location.pathname === pathname) window.scrollTo({ top: scrollY, behavior: "instant" });
    };
  }, [menuOpen]);

  if (internalMode && isInternalBlockedPath(location.pathname)) {
    return <Navigate to="/clientarea" replace />;
  }

  const leaf = location.pathname.endsWith("/new")
    ? pick(shellCopy.newItem)
    : location.pathname === "/clientarea/domains/connect"
      ? pick(shellCopy.connect)
      : location.pathname === "/clientarea/domains/register"
        ? pick(shellCopy.buy)
        : pick(shellCopy.details);

  return (
    <div className="client-glass-shell dv-shell min-h-screen text-panel-text antialiased">
      <a href="#clientarea-main" className="dv-skip">{pick(shellCopy.skip)}</a>

      {/* Masaüstü kenar çubuğu */}
      <aside className="dv-sidebar">
        <SidebarContent answeredCount={answeredCount} onFeedback={() => setFeedbackOpen(true)} />
      </aside>

      {/* Üst çubuk: mobilde marka + menü, masaüstünde sayfa yolu + arama + tercih */}
      <header className="dv-topbar">
        <a href={LANDING_HOME} className="dv-topbar__brand" aria-label="Ana sayfa">
          <LogoMark size={20} />
          <LogoWordmark className="text-lg" />
        </a>
        <nav aria-label={pick(shellCopy.breadcrumb)} className="workspace-breadcrumb dv-crumbs">
          <Link to="/clientarea" aria-current={location.pathname === "/clientarea" ? "page" : undefined}>{pick(shellCopy.workspace)}</Link>
          {activeNav && activeNav.to !== "/clientarea" && (
            <>
              <ChevronRight size={14} aria-hidden="true" />
              <Link to={activeNav.to} aria-current={activeNav.to === location.pathname ? "page" : undefined}>{navLabel(activeNav)}</Link>
            </>
          )}
          {activeNav && activeNav.to !== location.pathname && activeNav.to !== "/clientarea" && (
            <>
              <ChevronRight size={14} aria-hidden="true" />
              <span aria-current="page">{leaf}</span>
            </>
          )}
        </nav>
        <button type="button" className="dv-search" onClick={() => setPaletteOpen(true)} aria-haspopup="dialog" aria-keyshortcuts="Control+K Meta+K" aria-label={pick(shellCopy.search)}>
          <Search size={16} aria-hidden="true" />
          <span className="dv-search__text">{pick(shellCopy.search)}</span>
          <kbd>⌘K</kbd>
        </button>
        <div className="dv-topbar__prefs">
          <ThemeToggle />
          <LanguageSelect />
        </div>
        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-label={menuOpen ? t("nav.closeMenu") : t("nav.openMenu")}
          aria-expanded={menuOpen}
          aria-controls={menuOpen ? "clientarea-mobile-menu" : undefined}
          className="dv-iconbtn dv-topbar__menu"
        >
          {menuOpen ? <X size={19} /> : <Menu size={19} />}
        </button>
      </header>

      {/* Mobil çekmece */}
      {menuOpen && (
        <>
          <div className="dv-scrim lg:hidden" onClick={() => setMenuOpen(false)} aria-hidden="true" />
          <aside id="clientarea-mobile-menu" className="workspace-drawer dv-drawer lg:hidden">
            <SidebarContent inDrawer answeredCount={answeredCount} onNavigate={() => setMenuOpen(false)} onFeedback={() => setFeedbackOpen(true)} />
          </aside>
        </>
      )}

      <main id="clientarea-main" tabIndex={-1} className="dv-main">
        <div data-testid="clientarea-content" className="dv-content" data-wide={deploymentDetail ? "true" : undefined}>
          <div className={showQueueRail ? "grid grid-cols-1 items-start gap-6 2xl:gap-8 2xl:has-[[data-queue-engaged=true]]:grid-cols-[minmax(0,1fr)_17rem]" : "min-w-0"}>
            {showQueueRail && (
              <div className="order-first 2xl:has-[[data-queue-engaged=true]]:col-start-2 2xl:has-[[data-queue-engaged=true]]:row-start-1 2xl:has-[[data-queue-engaged=true]]:self-stretch 2xl:has-[[data-queue-engaged=true]]:pt-24">
                <DeploymentQueue />
              </div>
            )}
            <div key={location.pathname} className="dv-page min-w-0">
              <AnsweredTicketsBanner tickets={tickets} />
              {showSkeleton ? <SectionSkeleton rows={5} /> : <Outlet />}
            </div>
          </div>
        </div>
      </main>
      <CommandMenu open={paletteOpen} onClose={() => setPaletteOpen(false)} entries={commands} />
      {feedbackOpen && <FeedbackDialog onClose={() => setFeedbackOpen(false)} />}
      {VEYRA_IN_PANEL && !internalMode && <VeyraBubble />}
      <PanelTour />
    </div>
  );
}

function ClientAreaFrame() {
  const harman = useHarmanSwitch();
  return <HarmanProvider value={harman}>{harman ? <HarmanShell /> : <ClientAreaChrome />}</HarmanProvider>;
}

export default function ClientAreaLayout() {
  return (
    <RequireSession>
      <AdminUnlockProvider>
        <ClientAreaFrame />
      </AdminUnlockProvider>
    </RequireSession>
  );
}
