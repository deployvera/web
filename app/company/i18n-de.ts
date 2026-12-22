/**
 * German copy for pages that otherwise exist only in Turkish and English:
 * Netlify guide, Supabase guide, Claude Code / MCP guide, the Vercel-page
 * decision and list sections, and the MCP docs article. Translated from the
 * English versions; URLs, code, numbers, limits and source references are
 * identical to the English copy.
 */
import { alternativeSources as src } from "../docs/comparisons";
import type { DocPage } from "../docs/content";
import type { GuideCopy } from "./migration-guide";
import type { DecisionCopy } from "./vercel-decision";
import type { ListCopy, ListRow } from "./vercel-list";

const AUTHOR = "Yusuf Celal Çelik · Gründer von DeployVera";

const TOML = `[build]
  command = "npm run build"
  publish = "dist"

[build.environment]
  NODE_VERSION = "20"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200`;

const MCP_URL = "https://mcp.deployvera.com/mcp";
const CURSOR_LINK = "https://cursor.com/install-mcp?name=deployvera&config=eyJ1cmwiOiJodHRwczovL21jcC5kZXBsb3l2ZXJhLmNvbS9tY3AifQ%3D%3D";
const CURSOR_JSON = `{
  "mcpServers": {
    "deployvera": { "url": "${MCP_URL}" }
  }
}`;

const netlify: GuideCopy = {
  title: "Netlify-Alternative: Wechsel zu DeployVera — DeployVera",
  description: "Netlify-Alternative: Wann Netlify besser passt, wann DeployVera, und wie Sie Build-Befehl, Publish-Verzeichnis und Variablen aus der netlify.toml übertragen.",
  eyebrow: "DeployVera PaaS · Netlify-Alternative",
  heading: "Netlify-Alternative: Wann DeployVera, wann besser bei Netlify bleiben?",
  intro: "Netlify ist eine ausgereifte Plattform für Frontend-Projekte. DeployVera betreibt Docker- oder statische Anwendungen aus GitHub zu einem festen Monatspreis. Diese Seite erklärt, wann welche Lösung passt und wo die Einstellungen Ihrer netlify.toml bei DeployVera landen.",
  author: AUTHOR, reviewed: "Zuletzt geprüft", pricing: "Tarife ansehen",
  blocks: [
    { heading: "Netlify passt womöglich besser", tone: "fit", items: [
      "Sie entwickeln ein Frontend-lastiges Projekt und möchten für jede Änderung eine Vorschau-Bereitstellung; der Free-Tarif von Netlify enthält unbegrenzt Deploy-Vorschauen.",
      "Sie nutzen Plattformfunktionen wie Functions, das globale CDN, Blob-Speicher oder Netlify Database.",
      "Der Workflow Ihres Teams hängt von Netlifys Vorschauen und Deploy-Kontexten ab.",
    ] },
    { heading: "DeployVera passt womöglich besser", tone: "fit", items: [
      "Ihre Anwendung ist eine Dockerfile-basierte API oder Web-App, die dauerhaft laufen muss.",
      "Sie möchten den Monatspreis in TRY sehen, samt CPU-, RAM-, SSD- und Anwendungslimits vor dem Kauf.",
      "Sie möchten eine statische Website oder SPA im kostenlosen Tarif ohne Karte veröffentlichen.",
      "Sie möchten neben der Anwendung verwaltetes PostgreSQL, MySQL, MongoDB oder Redis nutzen.",
      "Sie möchten Bereitstellungen über einen KI-Agenten wie Claude oder Cursor steuern.",
    ] },
    { heading: "Was DeployVera nicht bietet", tone: "limit", items: [
      "Keine Vorschau-Bereitstellungen pro Pull Request, keine Serverless- oder Edge-Funktionen und kein globales CDN.",
      "Redirect- und Header-Regeln aus der netlify.toml werden nicht gelesen.",
      "Kein Gegenstück zu Plattformdiensten wie Netlify Forms oder Identity.",
      "Geplante Backups gibt es für PostgreSQL, MySQL und MongoDB, Download und Wiederherstellung aus einer Datei nur für PostgreSQL.",
    ] },
  ],
  mapHeading: "Wo landen die Einstellungen der netlify.toml bei DeployVera?",
  mapIntro: "Das Beispiel ist eine typische netlify.toml eines Vite-SPA. Die Tabelle ordnet jeden Abschnitt zu.",
  mapColumns: ["netlify.toml", "Bei DeployVera", "Hinweis"],
  mapRows: [
    ["[build] command", "Build-Befehl im Panel oder ein Dockerfile", "Build- und Startbefehle werden in den technischen Einstellungen festgelegt."],
    ["[build] publish", "Publish-Verzeichnis für statisches Frontend / SPA", "Das Repository-Stammverzeichnis wird als Publish-Verzeichnis abgelehnt; verwenden Sie einen Unterordner wie dist."],
    ["[[redirects]]", "Eingebauter SPA-Fallback; für alles andere ein Dockerfile", "Der statische Modus fällt bei unbekannten Pfaden auf index.html zurück. Für 301-Weiterleitungen und ähnliche Regeln nutzen Sie ein Dockerfile mit Nginx."],
    ["[build.environment]", "Umgebungsvariablen im Panel", "Halten Sie Secrets aus dem Repository heraus; tragen Sie sie im Panel ein."],
    ["[context.*]", "Kein direktes Gegenstück", "Eine Anwendung folgt den Pushes auf ihren einen verbundenen Branch. Für Staging können Sie eine separate Anwendung anlegen (sie belegt einen eigenen Anwendungsplatz)."],
  ],
  stepsHeading: "Schritte für den Wechsel von Netlify zu DeployVera",
  stepsIntro: "Das Beispiel ist ein mit Vite gebautes SPA. Für eine Server-Anwendung mit Dockerfile wählen Sie in Schritt 2 die Dockerfile-Methode.",
  steps: [
    { title: "netlify.toml durchsehen", body: "Notieren Sie Build-Befehl, Publish-Ordner, Redirects und Umgebungsvariablen.", code: TOML },
    { title: "Repository verbinden und Methode wählen", body: "Verbinden Sie GitHub und wählen Sie Repository und Branch. Für eine statische Website oder ein SPA behalten Sie die automatische Build-Methode bei, aktivieren Statisches Frontend / SPA und setzen das Publish-Verzeichnis auf /dist; der Port wird automatisch 80. Für eine Server-Anwendung wählen Sie die Dockerfile-Methode und stellen sicher, dass sie auf 0.0.0.0 und dem von Ihnen gesetzten Port lauscht." },
    { title: "Build- und Startbefehle eintragen", body: "Übernehmen Sie den Wert von command aus der netlify.toml als Build-Befehl in den technischen Einstellungen des Panels. Falls Sie eine Version benötigen (zum Beispiel NODE_VERSION), wählen Sie die Laufzeitversion in derselben Einstellungsgruppe." },
    { title: "Umgebungsvariablen im Panel hinterlegen", body: "Legen Sie die Werte, die Sie in der Netlify-Oberfläche oder unter [build.environment] gepflegt haben, als Umgebungsvariablen im DeployVera-Panel an. Bei Build-Variablen, die bis in den Browser gelangen (zum Beispiel solche mit dem Präfix VITE_), setzen Sie den Wert vor dem Build." },
    { title: "Redirects anpassen", body: "Ein SPA braucht nichts Zusätzliches: Unbekannte Pfade fallen auf index.html zurück. Wenn Sie echte 404-Antworten oder 301-Weiterleitungen benötigen, nutzen Sie die Dockerfile-Methode und kopieren Ihre eigene Nginx-Konfiguration in das Image. Falls Sie Functions verwenden, verlagern Sie diese in einen dauerhaft laufenden Node.js-Server." },
    { title: "Bereitstellen, testen, dann die Domain umstellen", body: "Verfolgen Sie die Build-Protokolle der ersten Bereitstellung und öffnen Sie auf der temporären Adresse die Startseite und Unterseiten, inklusive Neuladen einer Unterseite. Wenn alles funktioniert, fügen Sie Ihre Domain hinzu, setzen den im Panel angezeigten DNS-Eintrag und prüfen HTTPS. Lassen Sie die Netlify-Site online, bis das DNS umgestellt ist." },
  ],
  notesHeading: "Quellen und Hinweise",
  notes: [
    "Netlifys Free-Tarif kostet 0 $ und enthält 300 Credits; Personal kostet 9 $ (1.000 Credits), Pro 20 $ (3.000 Credits). Produktions-Deployments, Rechenleistung und Bandbreite verbrauchen Credits. Den aktuellen Stand finden Sie auf der offiziellen Preisseite.",
    "In der netlify.toml lassen sich [build] command und publish, [[redirects]], [context] und Umgebungsvariablen definieren; Kontexte und Redirects sind Netlify-spezifisch.",
  ],
  sourcesLabel: "Quellen", retrieved: "abgerufen",
  sources: [src.netlifyPricing, src.netlifyToml],
  related: [{ to: "/de/vercel-alternative", label: "Vercel-Alternative" }, { to: "/de/supabase-migration", label: "Supabase-Migration" }, { to: "/docs/en/static-html", label: "Eine einfache HTML-Seite bereitstellen" }, { to: "/de/deploy-from-claude-code", label: "Mit Claude Code deployen" }],
  faqHeading: "Häufige Fragen zum Wechsel von Netlify",
  faq: [
    ["Kann ich meine statische Netlify-Seite zu DeployVera umziehen?", "Ja. Mit Statisches Frontend / SPA wird der Build-Ausgabeordner von Nginx ausgeliefert. Das Repository-Stammverzeichnis wird als Publish-Verzeichnis nicht akzeptiert; wählen Sie einen Unterordner wie dist oder public."],
    ["Funktionieren die Redirects aus der netlify.toml?", "DeployVera liest die netlify.toml nicht. Bei SPAs fallen unbekannte Pfade bereits auf index.html zurück. Für andere Redirect- und Header-Regeln fügen Sie über ein Dockerfile eine Nginx-Konfiguration hinzu oder definieren sie im Anwendungscode."],
    ["Laufen Netlify Functions auf DeployVera?", "Nein. Serverless- und Edge-Funktionen werden nicht unterstützt. Sie können Ihre Funktionen in eine dauerhaft laufende HTTP-Anwendung umbauen und diese mit einem Dockerfile bereitstellen."],
    ["Reicht der kostenlose Tarif?", "Der kostenlose Tarif von DeployVera braucht keine Karte (eine Anwendung, keine eigene Domain). Für eine kleine statische Seite oder eine Demo kann das genügen; die Limits stehen im Live-Katalog. Studio ist ab dem ersten Tag kostenpflichtig."],
    ["Kann ich in türkischen Lira zahlen?", "DeployVera listet Tarife in TRY. Die Preisseite von Netlify zeigt Beträge in US-Dollar."],
  ],
  ctaHeading: "Probieren Sie es zuerst im kostenlosen Tarif aus.",
  ctaBody: "Veröffentlichen Sie eine parallele Kopie bei DeployVera, ohne Ihre Netlify-Site abzuschalten, und stellen Sie die Domain um, sobald alles funktioniert.",
  ctaButton: "Kostenloses Konto erstellen",
};

const supabase: GuideCopy = {
  title: "Supabase-Migration: App und Postgres zu DeployVera umziehen",
  description: "Anleitung zur Supabase-Migration zu DeployVera: App umziehen, Postgres-Daten mit pg_dump übertragen und was bei Supabase bleibt (Auth, Storage, Realtime).",
  eyebrow: "DeployVera PaaS · Supabase-Migration",
  heading: "Von Supabase zu DeployVera wechseln",
  intro: "Supabase ist ein Produktbündel: Postgres, Auth, Storage, Realtime und Edge Functions. DeployVera ersetzt nicht alles davon, sondern bietet die Docker-Laufzeit für Ihre App und ein verwaltetes PostgreSQL. Diese Anleitung trennt, was sich umziehen lässt und was besser bei Supabase bleibt.",
  author: AUTHOR, reviewed: "Zuletzt geprüft", pricing: "Tarife ansehen",
  blocks: [
    { heading: "Was Sie zu DeployVera umziehen können", tone: "fit", items: [
      "Die Anwendung selbst: API, Web-App oder Worker, mit Dockerfile oder automatischem Build.",
      "Eine Datenbank, die Sie als reines Postgres nutzen: Schema und Daten per pg_dump / pg_restore oder psql.",
      "Umgebungsvariablen, Domain und HTTPS.",
      "Für PostgreSQL gibt es im Panel Backup-Download und Wiederherstellung aus einer Datei.",
    ] },
    { heading: "Was DeployVera nicht ersetzt", tone: "limit", items: [
      "Supabase Auth (Benutzersitzungen, Anbieter): Bei DeployVera gibt es kein Gegenstück.",
      "Supabase Storage: Es gibt keinen Dateispeicherdienst; Objekte bei Supabase müssen separat umgezogen werden.",
      "Realtime und Edge Functions: kein Gegenstück.",
    ] },
  ],
  mapHeading: "Zwei Wege: Welcher passt?",
  mapIntro: "Für die meisten Projekte ist es am risikoärmsten, nur die App umzuziehen und Supabase unverändert weiterzunutzen.",
  mapColumns: ["Situation", "Empfohlener Weg", "Warum"],
  mapRows: [
    ["Sie nutzen Auth, Storage oder Realtime", "App bei DeployVera, Supabase bleibt unverändert", "Für diese Dienste gibt es bei DeployVera kein Gegenstück. Die App verbindet sich weiterhin unter der eigenen Adresse mit Supabase."],
    ["Sie nutzen Supabase nur als reines Postgres", "App und Datenbank zu DeployVera umziehen", "Alle Daten lassen sich mit pg_dump übertragen; App und Datenbank laufen im selben privaten Netzwerk."],
    ["Ihre Row-Level-Security-Richtlinien (RLS) verwenden auth.uid()", "Datenbank nicht umziehen", "Diese Richtlinien hängen vom Supabase-Auth-Schema ab und funktionieren ohne es nicht."],
  ],
  stepsHeading: "Schritte der Migration",
  stepsIntro: "Die Schritte 1–3 gelten für beide Wege. Die Schritte 4–7 sind nur nötig, wenn Sie auch die Postgres-Daten umziehen.",
  steps: [
    { title: "App Docker-fähig machen", body: "Stellen Sie sicher, dass sie mit ihrem Produktionsbefehl läuft und auf 0.0.0.0 an dem Port lauscht, der in der Umgebungsvariable PORT steht. Fügen Sie ein Dockerfile hinzu oder nutzen Sie eine unterstützte automatische Build-Methode." },
    { title: "GitHub-Repository verbinden und bereitstellen", body: "Wählen Sie im Panel Repository und Branch, tragen Sie den Port ein, definieren Sie Umgebungsvariablen (einschließlich Ihrer Supabase-URL und -Schlüssel; halten Sie diese aus dem Repository heraus) und verfolgen Sie die Build-Protokolle. Wenn Sie Auth, Storage oder Realtime nutzen, können Sie hier aufhören: Die App läuft bei DeployVera, Supabase bleibt unverändert." },
    { title: "Wenn Sie auch Postgres umziehen: zuerst Schreibzugriffe stoppen", body: "Die Daten dürfen sich während des Dumps nicht ändern. Planen Sie ein Wartungsfenster und halten Sie die alte App schreibgeschützt oder abgeschaltet. Löschen Sie das Supabase-Projekt erst, wenn der Umzug verifiziert ist." },
    { title: "Datenbank-Dump aus Supabase erstellen", body: "Verwenden Sie die direkte Verbindungszeichenfolge von Supabase; wenn Ihr Netzwerk kein IPv6 unterstützt, können Sie die Session-Pooler-Zeichenfolge von Supabase nutzen. Um nur Ihr eigenes Schema zu übernehmen, lassen Sie Supabase-eigene Schemas wie auth und storage aus.", code: "pg_dump \"$SUPABASE_DB_URL\" \\\n  --format=custom --no-owner --no-privileges \\\n  --schema=public --file=app.dump" },
    { title: "PostgreSQL bei DeployVera anlegen", body: "Legen Sie auf der Seite Datenbanken des Panels PostgreSQL für den Dienst an, mit dem Ihre App verbunden ist. Den privaten Endpunkt und die Zugangsdaten der Datenbank entnehmen Sie dem Panel. Pro Dienst sind 3 verwaltete Datenbanken möglich; maßgeblich ist das im Panel angezeigte Limit." },
    { title: "Dump importieren", body: "Gehen Sie nicht davon aus, dass der private Endpunkt aus dem Internet erreichbar ist. Wenn Sie einen direkten Netzwerkweg haben, nutzen Sie pg_restore; andernfalls eröffnen Sie ein Support-Ticket und bitten um einen vom Betreiber begleiteten Import (das Migrationspaket deckt eine Datenbank ab). Ein reiner SQL-Dump, etwa das Dashboard-Backup von Supabase, lässt sich auch mit psql -f laden. Supabase-spezifische Erweiterungen werden nicht automatisch mitgebracht; klären Sie mit dem Support, welche verfügbar sind.", code: "pg_restore --no-owner --no-privileges \\\n  --dbname \"$DATABASE_URL\" app.dump" },
    { title: "DATABASE_URL umstellen und verifizieren", body: "Ersetzen Sie DATABASE_URL in der Laufzeitumgebung der Anwendung durch die DeployVera-Datenbank und stellen Sie erneut bereit. Vergleichen Sie Zeilenanzahlen, kritische Abfragen und Anwendungsprotokolle mit der alten Datenbank. Behalten Sie das Supabase-Projekt, bis alles verifiziert ist." },
  ],
  notesHeading: "Was Sie wissen sollten",
  notes: [
    "Das Dashboard-Backup von Supabase enthält CREATE-Befehle für alle Schemas, daher sind Fehler wie „already exists“ beim Laden in ein neues Projekt zu erwarten. Edge Functions, Auth-Einstellungen, Realtime-Einstellungen, Erweiterungen und Lese-Replikate werden von diesem Backup nicht erfasst; bei Storage sind nur die Datei-Metadaten im Backup, die Objekte selbst müssen separat umgezogen werden.",
    "Im DeployVera-Panel gibt es für PostgreSQL ein tägliches geplantes Backup, einen sofortigen Backup-Download und die Wiederherstellung aus einer Datei; jedes geplante Backup lässt sich im Panel wiederherstellen. Legen Sie für kritische Daten trotzdem eine unabhängige Backup-Strategie fest.",
    "pg_dump und pg_restore sind Standard-PostgreSQL-Werkzeuge; passen Sie die Optionen an Ihr Schema an.",
  ],
  sourcesLabel: "Quellen", retrieved: "abgerufen",
  sources: [src.supabaseRestore],
  related: [{ to: "/de/vercel-alternative", label: "Vercel-Alternative" }, { to: "/de/netlify-alternative", label: "Netlify-Alternative" }, { to: "/docs/en/backups", label: "Backups und Exporte" }, { to: "/docs/en/plans-and-databases", label: "Tarife und PostgreSQL" }],
  faqHeading: "Häufige Fragen zum Wechsel von Supabase",
  faq: [
    ["Ersetzt DeployVera Supabase?", "Nein. Supabase ist ein Bündel aus Postgres, Auth, Storage, Realtime und Edge Functions. DeployVera bietet eine Anwendungslaufzeit und verwaltetes PostgreSQL. Für Auth, Storage und Realtime können Sie Supabase weiter nutzen."],
    ["Kann ich die App zu DeployVera umziehen und Supabase unverändert lassen?", "Ja. Ihre App verbindet sich unter der eigenen Adresse mit Supabase; definieren Sie die Supabase-URL und -Schlüssel als Umgebungsvariablen. Sie müssen die Datenbank nicht umziehen."],
    ["Wie ziehe ich die Postgres-Daten um?", "Erstellen Sie mit pg_dump einen Dump aus Supabase und laden Sie ihn mit pg_restore in das PostgreSQL, das Sie bei DeployVera anlegen. Da der private Endpunkt aus dem Internet möglicherweise nicht erreichbar ist, erfolgt der Import häufig gemeinsam mit dem Support."],
    ["Werden meine Supabase-Auth-Benutzer mit umgezogen?", "Nein. Benutzersitzungen und das Auth-Schema werden nicht zu DeployVera übertragen. Wenn Sie Auth nutzen, behalten Sie Supabase dafür bei."],
    ["Gibt es ein SLA für die Datenbank?", "Nein. Es wird kein SLA angeboten."],
  ],
  ctaHeading: "Probieren Sie die App zuerst im kostenlosen Tarif aus.",
  ctaBody: "Veröffentlichen Sie die App bei DeployVera, ohne Supabase anzutasten; über die Datenbank entscheiden Sie später.",
  ctaButton: "Kostenloses Konto erstellen",
};

const claudeCode: GuideCopy = {
  title: "Mit Claude Code und Cursor deployen: DeployVera MCP — DeployVera",
  description: "Apps aus Claude Code oder Cursor deployen: MCP-Installation mit einem Befehl, Build-Fehler erklärt, Rollback per Freigabe. Kostenlos starten, keine Karte nötig.",
  eyebrow: "DeployVera · Deployment aus KI-Agenten",
  heading: "Mit Claude Code und Cursor deployen: der gehostete MCP-Server",
  intro: "DeployVera betreibt einen gehosteten MCP-Server. Nachdem Sie Ihren Code gepusht haben, weisen Sie den Agenten in Claude Code oder Cursor an, das Projekt zu deployen: Er startet die Bereitstellung, wartet auf den Build und erklärt bei einem Fehlschlag die Ursache. Riskante Aktionen wie ein Rollback warten immer auf Ihre Freigabe im Browser.",
  author: AUTHOR, reviewed: "Zuletzt geprüft", pricing: "Tarife ansehen",
  blocks: [
    { heading: "Was der Agent kann", tone: "fit", items: [
      "Ihre Projekte und Datenbanken auflisten und deren Status lesen.",
      "Die Bereitstellung eines verbundenen Projekts starten, bis zu 120 Sekunden auf den Build warten und einen Build abbrechen.",
      "Build- und Laufzeitprotokolle lesen und erklären, warum ein Build fehlgeschlagen ist.",
      "Namen von Umgebungsvariablen auflisten und neue Werte schreiben.",
      "Mit Ihrer Freigabe ein Projekt aus einem verbundenen Git-Repository in einem Tarif anlegen, den Sie bereits haben und der einen freien Anwendungsplatz bietet.",
      "Ihnen die DNS-Einträge nennen, die eine eigene Domain benötigt (ohne Freigabe), die Domain nach erfolgreicher DNS-Verifizierung zuordnen oder entfernen (mit Ihrer Freigabe) und ihren Status prüfen.",
    ] },
    { heading: "Was der Agent nicht kann", tone: "limit", items: [
      "Tarife kaufen oder ändern, Zahlungen auslösen, Abrechnung oder Kontoeinstellungen ändern oder Administratorfunktionen nutzen.",
      "Werte von Umgebungsvariablen lesen; er sieht nur deren Namen.",
      "Ohne Ihre Freigabe ein Rollback durchführen, eine Umgebungsvariable löschen oder überschreiben, ein Projekt anlegen oder eine Domain zuordnen oder entfernen.",
    ] },
  ],
  stepsHeading: "Installation: in zwei Minuten verbunden",
  stepsIntro: "Die Server-URL ist für alle gleich. Die Anmeldung erfolgt per OAuth im Browser; für Clients ohne Browser-Ablauf können Sie im Panel ein persönliches Token erstellen.",
  steps: [
    { title: "Projekt vorbereiten", body: "Der Agent deployt bestehende Projekte und kann mit Ihrer Freigabe auch ein neues anlegen. Die Bestellung eines Tarifs bleibt im Panel; der kostenlose Tarif benötigt keine Karte." },
    { title: "Zu Claude Code hinzufügen", body: "Führen Sie diesen Befehl einmal im Terminal aus. Beim ersten Tool-Aufruf öffnet sich ein Browserfenster zur Anmeldung.", code: `claude mcp add --transport http deployvera ${MCP_URL}` },
    { title: "Oder zu Cursor hinzufügen", body: `Installationslink mit einem Klick: ${CURSOR_LINK} . Für die manuelle Einrichtung tragen Sie Folgendes in ~/.cursor/mcp.json ein.`, code: CURSOR_JSON },
    { title: "Anmelden und Berechtigungen wählen", body: "Wählen Sie auf dem sich öffnenden DeployVera-Bildschirm, welche Berechtigungen Sie erteilen: read (Lesen), deploy (Bereitstellung) und env (Umgebungsvariablen). Wenn Sie lieber ein Token verwenden, erstellen Sie es im Panel unter Einstellungen > KI-Agent-Zugriff; es beginnt mit dvp_ und wird nur einmal angezeigt." },
    { title: "Den Agenten zum Deployen auffordern", body: "Zum Beispiel: „Deploye das Projekt api und sag mir Bescheid, wenn der Build fertig ist.“ Der Agent startet die Bereitstellung und verfolgt den Build." },
  ],
  transcriptHeading: "Beispielunterhaltung",
  transcriptIntro: "Diese Unterhaltung ist beispielhaft: Die Tool-Namen sind echt, Projektname und Ausgaben sind erfunden.",
  transcript: [
    ["Sie", "Deploye das Projekt api und sag mir Bescheid, wenn der Build fertig ist."],
    ["Agent", "[deploy] Bereitstellung gestartet. [get_build, wait_seconds=120] Der Build ist fehlgeschlagen."],
    ["Sie", "Warum ist er fehlgeschlagen?"],
    ["Agent", "[explain_build_failure, get_build_logs] Beim Installieren der Abhängigkeiten passt die Lockfile nicht zur package.json. Aktualisieren Sie die Lockfile und pushen Sie erneut."],
    ["Sie", "Behoben und gepusht, deploye erneut."],
    ["Agent", "[deploy] [get_build, wait_seconds=120] Der Build ist abgeschlossen und die neue Version ist live."],
    ["Sie", "Die neue Version wirft Fehler, geh zur vorherigen zurück."],
    ["Agent", "[rollback] Ein Rollback benötigt Ihre Freigabe. Öffnen Sie diesen Link im Browser und geben Sie ihn frei: deployvera.com/approve/… Sagen Sie mir Bescheid, wenn Sie fertig sind."],
    ["Sie", "Freigegeben."],
    ["Agent", "[rollback, mit approval_id] Auf die vorherige Version zurückgesetzt."],
  ],
  notesHeading: "Sicherheitsmodell",
  notes: [
    "Der Agent handelt immer mit den Berechtigungen des angemeldeten Kontos, und jede Aktion wird wie im Panel gegen die Projektinhaberschaft geprüft.",
    "Rollback, das Löschen oder Überschreiben einer Umgebungsvariable, das Anlegen eines Projekts sowie das Zuordnen oder Entfernen einer Domain erfordern immer eine Freigabe im Browser. Die Freigabe erfolgt mit dem Kontopasswort und einem Zwei-Faktor-Code, läuft nach 10 Minuten ab und gilt für genau eine Aktion.",
    "Ein Token oder eine Anmeldung kann auch so eingestellt werden, dass für jedes Deployment eine Freigabe nötig ist.",
    "Anfragen sind auf 120 pro Minute begrenzt. Tokens sind 30, 90 oder 365 Tage gültig und können jederzeit widerrufen werden.",
    "Dennoch kann der Agent im Rahmen der erteilten Berechtigungen Bereitstellungen starten: Erteilen Sie nur das Nötige und aktivieren Sie bei Produktionsprojekten die Freigabe für jedes Deployment.",
  ],
  sourcesLabel: "", retrieved: "", sources: [],
  related: [
    { to: "/docs/de/mcp", label: "Technischer MCP-Artikel" },
    { to: "/de/vercel-alternative", label: "Vercel-Alternative" },
    { to: "/de/netlify-alternative", label: "Netlify-Alternative" },
  ],
  faqHeading: "Häufige Fragen",
  faq: [
    ["Kann ich aus Claude Code eine App deployen?", "Ja. Fügen Sie den DeployVera-MCP-Server mit einem Befehl zu Claude Code hinzu; der Agent listet Ihre Projekte auf, startet Bereitstellungen, wartet auf den Build und liest Protokolle. Das Anlegen eines neuen Projekts erfordert Ihre Freigabe im Browser."],
    ["Funktioniert es auch mit Cursor?", "Ja. Nutzen Sie den Installationslink mit einem Klick oder tragen Sie die Server-URL in ~/.cursor/mcp.json ein. Die Schritte für VS Code und Codex stehen im technischen Artikel."],
    ["Kann der Agent alles in meinem Konto tun?", "Nein. Der Kauf oder die Änderung von Tarifen, Zahlungen, Abrechnung, Kontoeinstellungen und Administratorfunktionen sind für den Agenten gesperrt. Werte von Umgebungsvariablen werden ihm nie angezeigt. Rollback, das Löschen oder Überschreiben einer Umgebungsvariable, das Anlegen eines Projekts sowie das Zuordnen oder Entfernen einer Domain erfordern immer Ihre Freigabe."],
    ["Wie funktioniert die Freigabe?", "Statt zu handeln, gibt das Tool einen Freigabelink zurück. Sie öffnen ihn im Browser und bestätigen mit Ihrem Kontopasswort und dem Zwei-Faktor-Code. Die Freigabe läuft nach 10 Minuten ab und gilt nur einmal. Der Agent kann nicht selbst freigeben."],
    ["Sollte ich OAuth oder ein Token verwenden?", "Für Clients, die einen Browser öffnen können, genügt OAuth. Für Clients ohne Browser-Ablauf erstellen Sie im Panel unter Einstellungen > KI-Agent-Zugriff ein persönliches Token, das mit dvp_ beginnt."],
    ["Kann ich es im kostenlosen Tarif ausprobieren?", "Ja, der kostenlose Tarif braucht keine Karte; Studio ist ab dem ersten Tag kostenpflichtig. Legen Sie im Panel ein Projekt an und verbinden Sie dann den Agenten. Aktuelle Tarife und Preise stehen im Live-Katalog."],
    ["Wo ist der Server gelistet?", "In der MCP-Registry als com.deployvera/mcp, auf npm als deployvera-mcp, im Claude-Connector-Verzeichnis und auf GitHub unter github.com/deployvera/deployvera-mcp."],
  ],
  ctaHeading: "Legen Sie zuerst ein kostenloses Projekt an und verbinden Sie dann den Agenten",
  ctaBody: "Eröffnen Sie ein Konto ohne Karte, verbinden Sie ein Git-Repository und fügen Sie den MCP-Server zu Claude Code oder Cursor hinzu.",
  ctaButton: "Kostenlos starten",
};

const decision = {
  heading: "DeployVera oder Vercel wählen",
  chooseDeployvera: { heading: "Wählen Sie DeployVera, wenn", items: [
    "Ihre App eine Dockerfile-basierte API, Website oder ein Worker ist, die dauerhaft und ohne Ruhezustand laufen soll;",
    "Sie einen festen Monatstarif mit sichtbarer CPU, RAM und Festplatte wünschen;",
    "Sie neben der App verwaltetes PostgreSQL, MySQL, MongoDB oder Redis nutzen möchten;",
    "Sie kostenlos und ohne Karte starten möchten.",
  ] },
  chooseVercel: { heading: "Wählen Sie Vercel, wenn", items: [
    "Sie auf Next.js aufbauen und dessen Plattformfunktionen nutzen;",
    "Sie Serverless- oder Edge-Funktionen, ein globales CDN oder Vorschau-Bereitstellungen für ein größeres Team benötigen.",
  ] },
  ourLimits: { heading: "Unsere Grenzen", items: [
    "geplante Backups gibt es für PostgreSQL, MySQL und MongoDB, Download und Wiederherstellung aus einer Datei nur für PostgreSQL;",
    "Docker-Compose-Dateien werden nicht unverändert ausgeführt;",
    "keine SLA-Zusagen.",
  ] },
  verifiedHeading: "Was wir zu Vercel geprüft haben",
  verifiedItems: [
    "Vercels Docker-Container-Laufzeit und Daemons sind in allen Tarifen in der Beta.",
    "HTTP-Container-Apps laufen als Funktionen auf Fluid Compute und skalieren im Leerlauf auf null (in der Produktion nach 5 Minuten).",
    "Daemons betreiben dauerhaft laufende Worker nur in der Produktion: keine automatische Skalierung, kein eingehendes HTTP/TCP und kein persistenter lokaler Speicher.",
    "Der Hobby-Tarif ist auf die nicht-kommerzielle, private Nutzung beschränkt.",
  ],
  sourcesLabel: "Quellen",
  retrieved: "abgerufen",
  publisherUpdated: "Vercel zuletzt aktualisiert",
  reviewedNote: "Vercel ändert seine Produkte; prüfen Sie vor Ihrer Entscheidung die aktuelle Dokumentation.",
  faqHeading: "Kurze Antworten vor Ihrer Entscheidung",
  faq: [
    ["Gibt es einen kostenlosen Tarif?", "Ja. Es gibt einen eingeschränkten kostenlosen Tarif (eine Anwendung, keine eigene Domain), ohne Karte. Studio, der kostenpflichtige Einstiegstarif, ist ab dem ersten Tag kostenpflichtig und wird monatlich oder jährlich abgerechnet."],
    ["Geht meine App im Leerlauf in den Ruhezustand?", "Nein. Container laufen dauerhaft. Ein automatischer Ruhezustand und Skalierung auf null werden nicht eingesetzt, sodass ein Worker oder eine API auch zwischen Anfragen erreichbar bleibt."],
    ["Kann ich meine docker-compose.yml unverändert ausführen?", "Nein. Compose-Dateien werden nicht unverändert ausgeführt. Sie teilen das Projekt in einzelne Anwendungen und verwaltete Datenbanken auf; die Migrationsanleitung und die kostenlose Compose-Prüfung im Browser zeigen, wie sich die einzelnen Dienste zuordnen lassen."],
    ["Welche Datenbanken gibt es?", "Verwaltetes PostgreSQL, MySQL, MongoDB und Redis, mit einem Datenbankkontingent getrennt von den Anwendungen. Die Persistenz von Redis auf der Festplatte ist nicht garantiert; nutzen Sie es für Cache, Sitzungen und wiederherstellbare Warteschlangen."],
    ["Wie funktionieren Backups?", "PostgreSQL, MySQL und MongoDB werden täglich automatisch gesichert; das lässt sich nicht abschalten (die letzten 7 Backups bleiben auf dem Server, eine externe Kopie gibt es noch nicht); für PostgreSQL gibt es zusätzlich einen sofortigen Backup-Download und die Wiederherstellung aus einer Datei. Jedes geplante Backup lässt sich im Panel wiederherstellen."],
    ["Wie ist DeployVera bepreist?", "Die Tarife sind feste Monatspakete, die CPU, RAM, SSD-Speicher und Anwendungslimits ausweisen. Aktuelle Preise stehen im Live-Katalog auf der Tarifseite."],
  ],
};

const list = {
  heading: "Vercel-Alternativen: Welche passt wann?",
  lead: "Die eine beste Vercel-Alternative gibt es nicht; die richtige Wahl hängt davon ab, was Sie betreiben. Unten finden Sie für jede Option einen Satz „Wählen Sie sie, wenn“ und eine Tabelle mit Quellen. Preise und Limits ändern sich häufig, prüfen Sie daher vor Ihrer Entscheidung die verlinkten Quellen.",
  items: [
    ["Netlify", "Sie bauen ein Frontend-lastiges Projekt und möchten Deploy-Vorschauen und Functions. Es ist die Vercel am nächsten kommende Erfahrung."],
    ["Render", "Sie möchten Webdienst, Worker und verwaltetes Postgres aus Git an einem Ort. Kostenlose Webdienste werden nach 15 Minuten ohne Traffic heruntergefahren."],
    ["Railway", "Sie mögen nutzungsbasierte Abrechnung und eine schnelle Einrichtung von Dienst plus Datenbank."],
    ["Fly.io", "Sie möchten Container auf Machines mit feiner Kontrolle und nutzungsbasierter Abrechnung betreiben."],
    ["Coolify (selbst gehostet)", "Sie sind bereit, Ihren eigenen Server zu betreiben, und möchten ein quelloffenes Panel, das Sie selbst hosten."],
    ["DeployVera", "Ihre Docker-App auf GitHub soll dauerhaft laufen und Sie möchten einen Monatstarif in TRY, sichtbare CPU-/RAM-/SSD-Limits und agentengesteuerte Deployments. Nicht geeignet, wenn Sie Next.js-Funktionen benötigen, die Vercel-spezifisch sind."],
  ],
  tableCaption: "Laufzeit- und Abrechnungsmodell von Vercel-Alternativen",
  columns: ["Plattform", "Abrechnungs- und Laufzeitmodell (mit Quelle)", "Geeignet für"],
  rows: [
    { name: "Netlify", model: "Credit-basiert: Free 0 $ (300 Credits), Personal 9 $ (1.000 Credits), Pro 20 $ (3.000 Credits). Produktions-Deployments, Rechenleistung und Bandbreite verbrauchen Credits.", bestWhen: "Frontends, Deploy-Vorschauen, Functions", source: src.netlifyPricing.url },
    { name: "Render", model: "Ein kostenloser Webdienst wird nach 15 Minuten ohne Traffic heruntergefahren; kostenloses Postgres ist zeitlich begrenzt und wird nach Ablauf und einer Nachfrist gelöscht.", bestWhen: "Webdienste und verwaltetes Postgres aus Git", source: src.renderFree.url },
    { name: "Railway", model: "Free 1 $/Monat Guthaben, Hobby 5 $, Pro 20 $ pro Workspace; sekundengenaue Nutzungsabrechnung. Preise in USD.", bestWhen: "Nutzungsbasiert: Dienst plus Datenbank", source: src.railwayPricing.url },
    { name: "Fly.io", model: "Keine monatliche Plattformgebühr, Pay as you go; laufende Machines werden sekundengenau abgerechnet, kein kostenloser Tarif.", bestWhen: "Feine Kontrolle auf Machines", source: src.flyPricing.url },
    { name: "Coolify", model: "Quelloffenes Panel unter Apache-2.0, das Sie auf Ihrem eigenen Server installieren; erforderlich ist nur SSH-Zugriff auf einen Server. Der Serverbetrieb liegt bei Ihnen.", bestWhen: "Teams, die einen eigenen Server betreiben können", source: src.coolify.url },
    { name: "DeployVera", model: "Monatstarif in TRY; CPU, RAM, SSD und Anwendungslimits sind vor dem Kauf sichtbar. Kostenloser Tarif ohne Karte; Bezahltarife ab dem ersten Tag.", bestWhen: "Dauerhaft laufende Docker-Apps, Preise in TRY", source: "https://deployvera.com/docker" },
  ] as ListRow[],
  sourcesLabel: "Quellen",
  retrievedWord: "abgerufen",
  note: "Die Tabelle enthält nur Fakten, die auf offiziellen Seiten verifiziert wurden; jede Plattform hat mehr Funktionen und Tarife, als hier dargestellt.",
  links: { netlify: "Anleitung zur Netlify-Alternative", supabase: "Anleitung zur Supabase-Migration", agent: "Anleitung: Mit Claude Code deployen" },
  agentHeading: "Deployment aus KI-Agenten: Claude, Cursor und VS Code",
  agentIntro: "DeployVera hat einen gehosteten MCP-Server. Der Agent in Claude, Cursor oder VS Code kann Ihre Projekte auflisten, eine Bereitstellung starten, Build- und Laufzeitprotokolle lesen, einen fehlgeschlagenen Build erklären und Umgebungsvariablen verwalten.",
  agentItems: [
    "Server-URL: mcp.deployvera.com/mcp (Streamable HTTP). Er ist im Claude-Verzeichnis gelistet.",
    "Beim Auflisten von Umgebungsvariablen werden nur Schlüssel zurückgegeben; Werte werden nie geteilt.",
    "Rollback, das Löschen oder Überschreiben einer Umgebungsvariable, das Anlegen eines Projekts sowie das Zuordnen oder Entfernen einer Domain erfordern immer Ihre Freigabe im Browser; der Agent kann nicht für Sie freigeben. Sie können auch für jedes Deployment eine Freigabe verlangen.",
    "Freigabeanfragen laufen nach 10 Minuten ab und jede gilt für genau eine Aktion.",
  ],
  repoLabel: "GitHub-Repository und Einrichtungsschritte",
  docsLabel: "Technische Referenz für KI-Assistenten",
  faq: [
    ["Wie wechsle ich von Vercel zu DeployVera?", "Prüfen Sie zuerst, ob die App von Vercel-spezifischen Functions oder Plattform-APIs abhängt. Handelt es sich um eine Dockerfile-basierte HTTP-App, verbinden Sie das GitHub-Repository, wählen Port und Branch, definieren Umgebungsvariablen im Panel und verfolgen die Build-Protokolle des ersten Builds. Richten Sie Ihre Domain auf den im Panel angezeigten DNS-Eintrag. Das Migrationspaket kann diese Schritte für Sie übernehmen."],
    ["Gibt es eine Vercel-Alternative, die ich in türkischen Lira bezahlen kann?", "DeployVera listet Tarife in TRY und bietet einen kostenlosen Tarif ohne Karte; aktuelle Beträge stehen im Live-Katalog. Die anderen von uns geprüften Preisseiten (Railway, Netlify) führen USD auf; prüfen Sie die jeweilige Seite auf eine TRY-Option."],
    ["Wie deploye ich eine Next.js-App außerhalb von Vercel?", "Sie können Next.js als Node.js-Server betreiben und mit einem Dockerfile paketieren; bei DeployVera läuft es dann als dauerhaft laufender Container. Vercel-spezifische Funktionen (Edge-Funktionen, globales CDN, Vorschau-Bereitstellungen) liegen dann in Ihrer Verantwortung oder stehen nicht zur Verfügung; wenn sie wichtig sind, passt Vercel oder Netlify möglicherweise besser."],
    ["Gibt es eine kostenlose Vercel-Alternative?", "Netlifys Free-Tarif ist auf 300 Credits begrenzt, Renders kostenloser Webdienst wird im Leerlauf heruntergefahren und Railways Free-Tarif gibt 1 $ Guthaben pro Monat. Der kostenlose Tarif von DeployVera braucht keine Karte (eine Anwendung, keine eigene Domain), und Bezahltarife gehen im Leerlauf nicht in den Ruhezustand."],
    ["Kann ich eine App mit Claude oder Cursor deployen?", "Ja. Fügen Sie den DeployVera-MCP-Server zu Claude, Cursor oder VS Code hinzu, und der Agent kann Bereitstellungen starten, Protokolle lesen und Umgebungsvariablen verwalten. Riskante Aktionen wie Rollback und das Löschen oder Überschreiben einer Umgebungsvariable warten im Browser auf Ihre Freigabe."],
  ],
};

const mcpDoc: DocPage = {
  slug: "mcp",
  title: "Aus KI-Agenten deployen (MCP)",
  summary: "Den gehosteten DeployVera-MCP-Server aus Claude Code, Cursor, VS Code oder Codex nutzen: Installation, Anmeldung, Berechtigungen, Freigaben und Limits.",
  sections: [
    {
      id: "what",
      title: "Was es ist",
      body: [
        "DeployVera betreibt einen gehosteten MCP-Server (Model Context Protocol) unter https://mcp.deployvera.com/mcp (Streamable HTTP). Ein KI-Agent in Claude Code, Cursor, VS Code oder Codex, der damit verbunden ist, kann die Projekte des angemeldeten Kontos auflisten, eine Bereitstellung starten, auf den Build warten, Build- und Laufzeitprotokolle lesen, einen fehlgeschlagenen Build erklären, ein Rollback durchführen und Umgebungsvariablen verwalten.",
        "Der Agent handelt mit den Berechtigungen des angemeldeten Kontos oder Tokens, niemals mit mehr. Der Kauf oder die Änderung von Tarifen, Zahlungen, Abrechnung, Kontoeinstellungen und Administration stehen dem Agenten nicht zur Verfügung und bleiben im Kundenpanel. Der Server ist als `com.deployvera/mcp` in der MCP-Registry, als `deployvera-mcp` auf npm, im Claude-Connector-Verzeichnis (https://claude.ai/directory/connectors/deployvera) und auf GitHub (https://github.com/deployvera/deployvera-mcp) gelistet. Der Agent kann in einem Tarif, den Sie bereits haben, ein Projekt anlegen, sofern dieser einen freien Anwendungsplatz bietet, und es deployen; das Anlegen eines Projekts erfordert immer Ihre Freigabe, und die Bestellung eines Tarifs bleibt im Panel.",
      ],
    },
    {
      id: "claude-code",
      title: "Installation: Claude Code",
      body: [
        "Führen Sie diesen Befehl einmal im Terminal aus. Beim ersten Tool-Aufruf öffnet sich ein Browserfenster zur Anmeldung (OAuth).",
      ],
      code: "claude mcp add --transport http deployvera https://mcp.deployvera.com/mcp",
    },
    {
      id: "cursor",
      title: "Installation: Cursor",
      body: [
        "Installation mit einem Klick: https://cursor.com/install-mcp?name=deployvera&config=eyJ1cmwiOiJodHRwczovL21jcC5kZXBsb3l2ZXJhLmNvbS9tY3AifQ%3D%3D",
        "Oder tragen Sie den Server von Hand in `~/.cursor/mcp.json` ein:",
      ],
      code: "{\n  \"mcpServers\": {\n    \"deployvera\": {\n      \"url\": \"https://mcp.deployvera.com/mcp\"\n    }\n  }\n}",
    },
    {
      id: "vscode",
      title: "Installation: VS Code",
      body: [
        "Fügen Sie den Server der MCP-Konfiguration von VS Code (`mcp.json`) hinzu:",
      ],
      code: "{\n  \"servers\": {\n    \"deployvera\": {\n      \"type\": \"http\",\n      \"url\": \"https://mcp.deployvera.com/mcp\"\n    }\n  }\n}",
    },
    {
      id: "codex",
      title: "Installation: Codex",
      body: [
        "Fügen Sie den Server zu `~/.codex/config.toml` hinzu und exportieren Sie das persönliche Token (siehe nächster Abschnitt) als die unten genannte Umgebungsvariable:",
      ],
      code: "[mcp_servers.deployvera]\nurl = \"https://mcp.deployvera.com/mcp\"\nbearer_token_env_var = \"DEPLOYVERA_TOKEN\"",
    },
    {
      id: "stdio",
      title: "Installation: stdio-Client",
      body: [
        "Clients, die nur lokale Prozesse starten können, nutzen statt der gehosteten URL das npm-Paket. Die erwartete Token-Variable ist in der README des Repositorys beschrieben.",
      ],
      code: "npx -y deployvera-mcp",
    },
    {
      id: "auth",
      title: "Anmeldung: Browser-OAuth oder persönliches Token",
      body: [
        "Browser-OAuth ist der Standard: Der Client öffnet eine DeployVera-Anmelde- und Zustimmungsseite, und der Kontoinhaber wählt, welche Berechtigungen er erteilt. Verbundene Apps lassen sich im Panel unter Einstellungen > KI-Agent-Zugriff trennen.",
        "Ein persönliches Token ist die Alternative für Clients ohne Browser-Ablauf. Es wird im Panel unter Einstellungen > KI-Agent-Zugriff erstellt, beginnt mit `dvp_`, wird nur einmal angezeigt, hat einen Namen, einen gewählten Satz an Berechtigungen und eine Gültigkeitsdauer (30, 90 oder 365 Tage) und kann jederzeit widerrufen werden; ein widerrufener Zugriff endet sofort. Ein Konto kann höchstens 10 aktive Tokens besitzen. Senden Sie es als `Authorization: Bearer dvp_...`. Behandeln Sie es wie ein Passwort und committen Sie es nie in ein Repository.",
      ],
    },
    {
      id: "scopes",
      title: "Berechtigungen (Scopes)",
      body: [
        "Jedes Token und jede OAuth-Anmeldung trägt eine Teilmenge von drei Scopes.",
      ],
      items: [
        "`read`: immer aktiv. Listet Projekte, Datenbanken, Builds, Protokolle, die Namen von Umgebungsvariablen, Ihre eigenen Dienste, verbindbare Repositorys und den Domain-Status auf.",
        "`deploy`: eine Bereitstellung starten, einen Build abbrechen, ein Rollback durchführen, ein Projekt anlegen und eine eigene Domain verwalten.",
        "`env`: Umgebungsvariablen schreiben und löschen. Der Agent kann einen Wert setzen, aber nie einen Wert zurücklesen.",
      ],
    },
    {
      id: "approvals",
      title: "Freigaben im Browser",
      body: [
        "Fünf Aktionen erfordern immer die Freigabe des Kontoinhabers: `rollback`, `delete_env_var`, `create_project`, `set_domain` und `remove_domain`. Statt zu handeln, gibt das Tool einen Freigabelink zurück. Der Inhaber öffnet ihn (deployvera.com/approve), meldet sich an und bestätigt mit dem Kontopasswort und dem Zwei-Faktor-Code. Danach ruft der Agent dasselbe Tool erneut mit der Freigabe-ID auf. Eine Freigabe läuft nach 10 Minuten ab und gilt nur für eine Aktion; der Agent kann nicht selbst freigeben, und `check_approval` meldet lediglich den Status. Auch `set_env_vars` braucht eine Freigabe, wenn es eine vorhandene Variable überschreibt.",
        "Ein Token oder eine Anmeldung kann auch so eingestellt werden, dass für jedes Deployment eine Freigabe nötig ist. Das ist eine Option pro Token oder pro Anmeldung unter Einstellungen > KI-Agent-Zugriff.",
      ],
    },
    {
      id: "tools",
      title: "Tools",
      body: [
        "Der Server stellt 21 Tools bereit.",
      ],
      items: [
        "`list_projects`, `get_project`: Projekte und ihr aktueller Status.",
        "`list_databases`, `get_database_logs`: verwaltete Datenbanken und ihre Protokolle.",
        "`deploy`: die Bereitstellung eines verbundenen Projekts starten. Erfordert den Scope `deploy`.",
        "`get_build`: Build-Status; mit `wait_seconds` (0 bis 120) wartet der Aufruf, bis der Build abgeschlossen ist.",
        "`get_build_logs`: Build- oder Laufzeitprotokolle.",
        "`explain_build_failure`: eine kurze Erklärung, warum ein Build fehlgeschlagen ist.",
        "`cancel_build`: einen laufenden Build stoppen.",
        "`rollback`: zu einem früheren Release zurückkehren. Erfordert immer eine Freigabe.",
        "`list_env_vars`: nur Namen, nie Werte.",
        "`set_env_vars`: Variablen schreiben. Erfordert den Scope `env`.",
        "`delete_env_var`: eine Variable entfernen. Erfordert immer eine Freigabe.",
        "`check_approval`: Status einer ausstehenden Freigabe.",
        "`list_services`: Ihre eigenen Dienste mit Tarif, Status und freien Anwendungsplätzen. Geteilte Dienste sind nicht enthalten.",
        "`list_repositories`: Repositorys, aus denen Sie in den verbundenen GitHub- oder GitLab-Konten (und Gitea, wo aktiviert) deployen können. Es werden keine Tokens zurückgegeben.",
        "`create_project`: ein Projekt in einem Ihrer eigenen Dienste aus einem Git-Repository anlegen. Erfordert immer eine Freigabe und funktioniert nur, wenn der Dienst einen freien Anwendungsplatz hat; es bestellt oder ändert nie einen Tarif.",
        "`start_domain_verification`: gibt die DNS-Einträge zurück, die Sie für eine eigene Domain anlegen müssen. Es ändert kein Routing und erfordert keine Freigabe.",
        "`set_domain`: die eigene Domain zuordnen, sobald das DNS verifiziert ist. Erfordert immer eine Freigabe.",
        "`remove_domain`: die eigene Domain entfernen. Erfordert immer eine Freigabe.",
        "`check_domain`: ob eine Domain zugeordnet ist und ob jeder Name aktuell auf das Projekt zeigt.",
      ],
    },
    {
      id: "limits",
      title: "Sicherheitsgrenzen",
      body: [
        "Der Agent kann keine Tarife kaufen oder ändern, nicht bezahlen, die Abrechnung oder Kontoeinstellungen nicht ändern und keine Administratorfunktion nutzen. Werte von Umgebungsvariablen werden dem Agenten nie zurückgegeben. Anfragen sind auf 120 pro Minute begrenzt. Jede Aktion läuft unter dem angemeldeten Konto und wird wie im Panel gegen die Inhaberschaft des Projekts geprüft.",
        "Dennoch kann ein verbundener Agent im Rahmen der erteilten Scopes Bereitstellungen starten. Erteilen Sie nur die benötigten Scopes, bevorzugen Sie kurze Gültigkeitsdauern, aktivieren Sie bei Produktionsprojekten die Freigabe für jedes Deployment und widerrufen Sie nicht mehr genutzte Tokens.",
      ],
    },
    {
      id: "workflow",
      title: "Typischer Ablauf",
      body: [
        "Nachdem der Code gepusht wurde, bitten Sie den Agenten, das Projekt zu deployen. Er ruft `deploy` auf, danach `get_build` mit `wait_seconds` auf 120. Schlägt der Build fehl, ruft er `explain_build_failure` und `get_build_logs` auf. Ein Rollback wird nur auf Anfrage vorgeschlagen und wartet im Browser auf die Freigabe. Häufige Build-Fehler und Lösungen stehen unter /docs/en/build-errors. Eine kurze Anleitung mit Beispiel-Prompts finden Sie unter https://deployvera.com/de/deploy-from-claude-code.",
      ],
    },
  ],
};

export const guidesDe: {
  netlify: GuideCopy;
  supabase: GuideCopy;
  claudeCode: GuideCopy;
  decision: DecisionCopy;
  list: ListCopy;
  mcpDoc: DocPage;
} = {
  netlify,
  supabase,
  claudeCode,
  // The source types are literal-typed to the tr/en copy; the German text has the same shape.
  decision: decision as unknown as DecisionCopy,
  list: list as unknown as ListCopy,
  mcpDoc,
};
