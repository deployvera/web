import { COMPANY as C } from "../documents";
import { s } from "./section";
export default {
 "terms-of-service": [
  s("1. Parteien und Vertragsgegenstand", [
   `Dieser Vertrag wird elektronisch zwischen ${C.legalName} ("${C.brand}", „Dienstanbieter“) und der natürlichen oder juristischen Person geschlossen, die die Dienste nutzt („Kunde“).`,
   "Gegenstand des Vertrags sind die Bedingungen für Hosting-, Server- und Domain-Dienste sowie damit verbundene Zusatzleistungen."]),
  s("2. Leistungsumfang", [
   "Der Dienstanbieter stellt dem Kunden die im gewählten Tarif festgelegten Ressourcen (Speicherplatz, Datenverkehr, Prozessor und Arbeitsspeicher) zur Verfügung.",
   "Tarifinhalte und technische Grenzen richten sich nach den zum Bestellzeitpunkt auf der Website veröffentlichten Beschreibungen. Der Dienstanbieter behält sich Änderungen der Infrastruktur zur Verbesserung der Dienstqualität vor."]),
  s("3. Pflichten des Kunden", undefined, [
   "Kontodaten vertraulich behandeln und unbefugte Zugriffe unverzüglich melden.",
   "Geltendes Recht, Rechte Dritter und die Richtlinie zur zulässigen Nutzung beachten.",
   "Für gehostete Inhalte und die Sicherheit eigener Anwendungen und Erweiterungen selbst verantwortlich bleiben.",
   "Bei der Registrierung richtige und aktuelle Angaben machen.",
   "Vor einer kostenpflichtigen Bestellung die für anwendbare Abrechnungs- und Kontosicherheitsprüfungen angeforderten Kunden-, Kontakt-, Adress- und Identitäts-/Steuerangaben richtig und aktuell bereitstellen."]),
  s("4. Entgelte und Verlängerung", [
   "Dienstentgelte werden für den bei der Bestellung angegebenen Zeitraum (monatlich/jährlich) im Voraus erhoben.",
   "Verlängerungsentgelte richten sich nach den am Verlängerungstag geltenden Listenpreisen. Bei ausbleibender Zahlung kann der Dienst ausgesetzt werden.",
   "Für den Beginn einer kostenlosen Testphase sind weder eine türkische Personenkennnummer noch Zahlungsinformationen erforderlich. Bei kostenpflichtigen Bestellungen können je nach Kundentyp und anwendbaren Steuer-/Rechnungsvorschriften eine türkische Personenkennnummer, Steueridentifikationsnummer oder ausländische Identitäts-/Passangaben verlangt werden."]),
  s("5. Aussetzung und Kündigung", [
   "Bei rechtswidrigen Inhalten, einer die Systemsicherheit gefährdenden Nutzung oder Nichterfüllung von Zahlungspflichten kann der Dienst ausgesetzt oder der Vertrag gekündigt werden.",
   "Der Kunde kann seinen Dienst jederzeit über das Panel kündigen. Für Erstattungsbedingungen gilt die Kündigungs- und Erstattungsrichtlinie."]),
  s("6. Haftungsbegrenzung", [
   "Die Haftung des Dienstanbieters ist auf das für den betreffenden Dienst im letzten einen (1) Abrechnungszeitraum gezahlte Entgelt begrenzt.",
   "Ansprüche wegen mittelbarer Schäden, entgangenen Gewinns und Datenverlusts sind ausgeschlossen. Der Kunde muss eigene Sicherungskopien erstellen."]),
  s("7. Streitbeilegung", ["Es gilt türkisches Recht, vorbehaltlich zwingender Zuständigkeitsregeln für Verbrauchergeschäfte; für Streitigkeiten sind die Gerichte und Vollstreckungsämter in Antalya zuständig."]),
 ],
 "privacy-policy": [
  s("1. Erhobene Daten", undefined, [
   "Konto- und Kontaktdaten: Vorname, Nachname, E-Mail und freiwillige Telefonnummer.",
   "Daten kostenpflichtiger Dienste: Kundentyp, Rechnungsanschrift und, soweit anwendbar, türkische Personenkennnummer, Steueridentifikationsnummer oder ausländische Identitäts-/Passangaben.",
   "Transaktionsdaten: Bestell- und Zahlungsverlauf, Rechnungen, Supportanfragen, administrative Eingriffe und Sicherheitsereignisse.",
   "Technische Daten: IP-Adresse, Sitzungs- und Browserinformationen sowie Zugriffs-, Deployment-, Build- und Anwendungsprotokolle.",
   "Für den Beginn einer kostenlosen Testphase sind keine türkische Personenkennnummer oder Zahlungsinformationen erforderlich."]),
  s("2. Verarbeitungszwecke", [
   "Konto- und Transaktionsdaten werden zur Einrichtung und Durchführung des Dienstes, zur Unterstützung, zur Zahlungs- und Rechnungsabwicklung kostenpflichtiger Bestellungen, zur Bestimmung des Kundentyps und zur Erfüllung steuerlicher/buchhalterischer Pflichten verarbeitet.",
   "Identitäts-/Steuerangaben werden abhängig vom Kundentyp und geltendem Recht sowie für verhältnismäßige Konto- und Zahlungssicherheitsprüfungen verarbeitet; es wird nicht angenommen, dass sie für jede Endverbraucherrechnung ausnahmslos erforderlich sind.",
   "IP-, Sitzungs-, Zugriffs-, Deployment- und Build-Protokolle dienen dem Schutz des Systems und anderer Nutzer, der Verhinderung von Missbrauch und Betrug, der Untersuchung von Sicherheitsvorfällen und der Beantwortung rechtlicher Anfragen."]),
  s("3. Speicherdauer", ["Daten werden für den Verarbeitungszweck und während der einschlägigen gesetzlichen Verjährungs-/Aufbewahrungsfristen gespeichert. Finanz- und Buchhaltungsunterlagen werden nach den gesetzlichen Vorgaben aufbewahrt, Sicherheits- und Zugriffsprotokolle nach dem festgelegten Sicherheitsaufbewahrungsplan; anschließend werden sie gelöscht, vernichtet oder anonymisiert.", "Zur Kontosicherheit gespeicherter IP-Verlauf wird 12 Monate ab dem letzten Auftreten aufbewahrt."]),
  s("4. Weitergabe an Dritte", [
   "Daten können an Zahlungsinstitute, Steuerberater/Buchhaltungsdienstleister, Domain-Registrare, Rechenzentren und technische Infrastrukturanbieter nur im für den jeweiligen Dienst erforderlichen Umfang weitergegeben werden.",
   "Identitäts- und Transaktionsangaben einschließlich türkischer Personenkennnummern können aufgrund überprüfter, rechtmäßiger schriftlicher Anfragen oder Entscheidungen zuständiger Gerichte, Staatsanwaltschaften, Strafverfolgungsbehörden oder anderer öffentlicher Stellen ausschließlich im Umfang der Anfrage übermittelt werden (siehe Richtlinie zur zulässigen Nutzung, Abschnitt 4).", "Zur Standortbestimmung aus IP-Adressen kann die öffentliche IP-Adresse an die externen Dienste ipwho.is und ersatzweise ip-api.com gesendet werden (siehe Cookie-Richtlinie, Abschnitt 5)."]),
  s("5. Sicherheitsmaßnahmen", [
   "Eingesetzt werden TLS bei der Übertragung, anwendungsseitige AES-256-GCM-Verschlüsselung sensibler Profilfelder wie Telefonnummer, vollständiger Anschrift und Identitäts-/Steuernummern, getrennte Verwaltung von Schlüsseln und Daten, rollenbasierte beschränkte Zugriffe und Sicherheitsprotokolle.",
   "Identitätsnummern erscheinen auf gewöhnlichen Nutzer- und Administratorseiten nicht im Klartext. Ist eine Entschlüsselung in einem autorisierten Ablauf notwendig, wird der Zugriff auf Zweck und Umfang begrenzt und protokolliert. Auskunftsrechte der betroffenen Person nach dem KVKK bleiben vorbehalten."]),
  s("6. Kontakt", [`Fragen zum Datenschutz richten Sie an ${C.email}.`]),
 ],
 "kvkk-notice": [
  s("1. Verantwortlicher", [`Verantwortlicher ist ${C.legalName} (MERSIS: Unternehmensgründung und Steuerregistrierung laufen), Anschrift: ${C.address}.`]),
  s("2. Datenkategorien und Erhebung", [
   "Konto- und Kontaktangaben werden elektronisch über Registrierungs-/Profilformulare erhoben; Bestell-, Zahlungs- und Rechnungsangaben im Kaufprozess; IP-, Sitzungs-, Zugriffs-, Deployment- und Build-Daten über automatische Protokolle der Website, API und Hosting-Infrastruktur.",
   "Eine türkische Personenkennnummer oder entsprechende ausländische Identitäts-/Steuerangaben sind für die kostenlose Testphase nicht erforderlich; vor kostenpflichtigen Bestellungen können sie je nach Kundentyp, anwendbaren Abrechnungs-/Steuerpflichten und verhältnismäßigen Konto-/Zahlungssicherheitsprüfungen verlangt werden."]),
  s("3. Zwecke und Rechtsgrundlagen", undefined, [
   "Einrichtung von Konto und Dienst, Auftragsabwicklung und Support: Erforderlichkeit für den Abschluss oder die Erfüllung eines Vertrags (Art. 5/2-c).",
   "Erstellung und Aufbewahrung von Rechnungs-, Steuer- und Buchhaltungsunterlagen: rechtliche Verpflichtung des Verantwortlichen (Art. 5/2-ç).",
   "Systemsicherheit und Verhinderung von Missbrauch und Betrug anhand von IP-/Sitzungs-/Zugriffs- und technischen Vorgangsprotokollen: berechtigtes Interesse unter Wahrung der Grundrechte und Freiheiten (Art. 5/2-f) sowie anwendbare rechtliche Pflichten.",
   "Beantwortung von Behördenanfragen und rechtlichen Streitigkeiten: rechtliche Pflicht (Art. 5/2-ç) und Begründung, Ausübung oder Schutz eines Rechts (Art. 5/2-e).",
   "Ausdrückliche Einwilligung für kommerzielle elektronische Nachrichten (Art. 5/1).",
   "Ausdrückliche Einwilligung zur Messung von Werbeleistung und Verhaltensanalyse (Art. 5/1)."]),
  s("4. Empfänger und Übermittlungszwecke", ["Daten können zweckbezogen und begrenzt an Zahlungsinstitute zum Zahlungseinzug, Steuerberater/Buchhaltungsdienstleister zur Erfüllung finanzieller Pflichten, zuständige Registrare/Rechenzentren/technische Anbieter für Domain- und Infrastrukturleistungen sowie aufgrund gesetzlicher Pflichten an zuständige öffentliche Stellen übermittelt werden."]),
  s("5. Werbemessung und Profilbildung", [
   "Mit Ihrer ausdrücklichen Einwilligung kann Ihr Surfverhalten auf der Website analysiert werden, um Werbeergebnisse zu messen und relevantere Inhalte anzubieten.",
   "Diese Analyse führt nicht zu automatisierten Entscheidungen mit rechtlicher oder ähnlich erheblicher Wirkung; Ihre Dienst-, Preis- und Supportbedingungen werden dadurch nicht beeinflusst.",
   "Sie können Ihre Einwilligung jederzeit widerrufen. Der Widerruf berührt die Rechtmäßigkeit der bisherigen Verarbeitung nicht; danach wird die Messung eingestellt."]),
  s("6. Übermittlung ins Ausland", ["Wird ein Serverstandort außerhalb der Türkei gewählt, können Daten im Rahmen von Art. 9 KVKK unter den erforderlichen Sicherheitsmaßnahmen in das betreffende Land übermittelt werden."]),
  s("7. Behörden und autorisierter Zugriff", [
   "Identitäts- und Transaktionsdaten einschließlich türkischer Personenkennnummern werden auf gewöhnlichen Panel-Seiten nicht offen angezeigt. Nur entsprechend zuständige und befugte Personen dürfen sie in einem begrenzten, protokollierten Verfahren entschlüsseln, um auf eine überprüfte gerichtliche Entscheidung oder Anfrage einer zuständigen Staatsanwaltschaft, Strafverfolgungs- oder öffentlichen Behörde zu reagieren, eine Rechtspflicht zu erfüllen oder der betroffenen Person die Ausübung eines gesetzlichen Rechts zu ermöglichen.",
   "Nach Prüfung von Befugnis und Umfang der Behördenanfrage werden nur notwendige Daten übermittelt. Diese Bestimmung beseitigt nicht die Rechte der betroffenen Person nach Art. 11 KVKK."]),
  s("8. Rechte der betroffenen Person (Art. 11)", undefined, [
   "Erfahren, ob personenbezogene Daten verarbeitet werden.",
   "Bei erfolgter Verarbeitung Informationen darüber verlangen.",
   "Berichtigung unvollständiger oder unrichtiger Daten verlangen.",
   "Löschung oder Vernichtung verlangen.",
   "Einem nachteiligen Ergebnis widersprechen, das durch ausschließlich automatisierte Analyse entsteht.",
   "Ersatz für Schäden durch rechtswidrige Verarbeitung verlangen."]),
  s("9. Anträge", [`Senden Sie Anträge an ${C.email} oder unsere KEP-Adresse für registrierte elektronische Post, die nach Abschluss der Unternehmensgründung veröffentlicht wird. Anträge werden spätestens innerhalb von dreißig (30) Tagen abschließend bearbeitet.`]),
 ],
 "distance-sales-agreement": [
  s("1. Verkäuferangaben", undefined, [`Name: ${C.legalName}`, `Anschrift: ${C.address}`, `Finanzamt / Nummer: ${C.taxOffice} / Unternehmensgründung und Steuerregistrierung laufen`, `E-Mail: ${C.email} — Telefon: ${C.phone}`]),
  s("2. Vertragsgegenstand", ["Vertragsgegenstand sind die in der Bestellübersicht genannten Hosting-, Server- und Domain-Dienste. Der Preis einschließlich Steuern wird auf der Bestellseite angezeigt."]),
  s("3. Widerrufsrecht", [
   "Nach Art. 15/1-ğ der türkischen Verordnung über Fernabsatzverträge besteht bei sofort elektronisch erbrachten Dienstleistungen kein Widerrufsrecht.",
   "Die Kündigungs- und Erstattungsrichtlinie beschreibt Antragsfrist, Umfang und Ausnahmen der von DeployVera zusätzlich zu gesetzlichen Rechten angebotenen Erstattungen."]),
  s("4. Leistungsfrist", ["Nach Zahlungsfreigabe wird der Dienst in der Regel innerhalb weniger Minuten automatisch eingerichtet; Zugangsdaten werden per E-Mail übermittelt."]),
  s("5. Streitigkeiten", ["Verbraucher können sich innerhalb der vom Handelsministerium bekanntgegebenen Wertgrenzen an Verbraucherschlichtungsausschüsse oder Verbrauchergerichte wenden."]),
 ],
 "refund-policy": [
  s("1. Erste Zahlung der ersten Bestellung: volle Erstattung innerhalb von 30 Tagen", ["Beantragen Sie innerhalb von 30 Tagen nach der Bestellung eine Erstattung, erhalten Sie den vollen Betrag der ersten Zahlung Ihrer ersten Bestellung von verwaltetem Docker-Hosting auf Ihr Zahlungsmittel zurück. Eine günstigere Aktionsbedingung aus der Bestellübersicht hat Vorrang."]),
  s("2. Weitere Zahlungen und Kündigung des Abonnements", ["Solange Sie nicht kündigen, verlängert sich das Abonnement am Ende jedes Zeitraums automatisch und Ihre hinterlegte Karte wird belastet. Für die zweite und alle weiteren Verlängerungszahlungen erfolgt keine Erstattung.", "Sie können Ihr Abonnement jederzeit im Panel kündigen. Die Kündigung stoppt die nächste Verlängerung; Ihr Dienst bleibt bis zum Ende des bezahlten Zeitraums verfügbar und wird zu diesem Datum gestoppt. Kündigen Sie vor dem Verlängerungstag, fällt kein zusätzliches Entgelt an."]),
  s("3. Ihre gesetzlichen Rechte bleiben unberührt", ["Diese Bedingungen schränken die zwingenden gesetzlichen Rechte, die Ihnen als Verbraucher zustehen (zum Beispiel das Widerrufsrecht und Rechte bei mangelhaften Leistungen), nicht ein. Ein gesetzlich bestehendes Recht gilt unabhängig von dieser Richtlinie."]),
  s("4. Von Erstattungen ausgeschlossen", undefined, ["Domain-Registrierungs- und Verlängerungsentgelte.", "SSL-Zertifikate und Drittlizenzen (cPanel, LiteSpeed, Softwarelizenzen).", "Einmalige Entgelte etwa für Einrichtung und Migration.", "Wegen Verstößen gegen die Nutzungsrichtlinie geschlossene Konten."]),
  s("5. Erstattungsablauf", ["Erstattungen beantragen Sie über ein Supportticket im Kundenpanel. Genehmigte Erstattungen werden innerhalb von 3–10 Werktagen auf das ursprüngliche Zahlungsmittel übertragen."]),
 ],
 "delivery-and-provisioning": [
  s("1. Bereitstellungsart", ["DeployVera versendet keine physischen Produkte. Gekauftes Hosting wird nach Zahlungsfreigabe und Sicherheitsprüfungen elektronisch im Kundenkonto bereitgestellt."]),
  s("2. Einrichtungsdauer", ["Für automatische Einrichtung geeignete Docker-Tarife werden in der Regel wenige Minuten nach Zahlungsfreigabe vorbereitet. Verzögerungen durch Anbieter, Repository oder Infrastruktur werden im Panel angezeigt und dem Kunden mitgeteilt."]),
  s("3. Abschluss der Bereitstellung", ["Als elektronische Lieferung gilt, dass der Dienst im Panel aktiv erscheint und dem Konto Zugriffs-/Deployment-Informationen zugewiesen sind. Unvollständige oder fehlerhafte Einrichtung kann per Supportticket gemeldet werden."]),
  s("4. Kündigung und Erstattung", ["Umfang, Ausnahmen und Antragsweg sind in der Kündigungs- und Erstattungsrichtlinie beschrieben. Nach Genehmigung geht die Erstattung auf das verwendete Zahlungsmittel."]),
 ],
 "pre-information-form": [
  s("1. Anbieter", undefined, [`Name: ${C.legalName}`, `Anschrift: ${C.address}`, `E-Mail: ${C.email}`, `Telefon: ${C.phone}`, "Registrierungsstand: Unternehmensgründung und Steuerregistrierung laufen."]),
  s("2. Dienst und Gesamtpreis", ["Wesentliche Dienstmerkmale, periodischer Preis, Mehrwertsteuer und zahlbarer Gesamtbetrag werden unmittelbar vor dem Zahlungsauftrag in Bestell- und Zahlungsansichten angezeigt. Ohne Prüfung dieser Übersicht kann der Kunde keine Zahlung einleiten."]),
  s("3. Leistung, Widerruf und Erstattung", ["Mit ausdrücklicher Zustimmung des Kunden beginnt die Einrichtung des digitalen Dienstes unmittelbar nach Zahlungsfreigabe. Widerrufsrechte, Ausnahmen und gegebenenfalls zusätzliche Erstattungsmöglichkeiten von DeployVera stehen im Fernabsatzvertrag und in der Kündigungs- und Erstattungsrichtlinie."]),
  s("4. Anfragen und Beschwerden", [`Kunden erreichen den Support über das Panel oder ${C.email}. Bei Verbrauchergeschäften bleiben Anträge bei Verbraucherschlichtungsausschüssen und Verbrauchergerichten vorbehalten.`]),
 ],
 "cookie-policy": [
  s("1. Was ist ein Cookie?", ["Cookies sind kleine Textdateien, die besuchte Websites auf Ihrem Gerät speichern. Sie erhalten Sitzungen und merken sich Einstellungen."]),
  s("2. Cookie- und Speicherverzeichnis", undefined, ["deployvera_refresh: HttpOnly-Sitzungscookie auf dem API-Host. Ohne Angemeldet bleiben: Browsersitzung und12 Stunden serverseitig; sonst bis zu30 Tage.", "deployvera_user: Anzeigehinweis ohne Berechtigung. Browsersitzung oder30 Tage bei Angemeldet bleiben.", "deployvera_lang und deployvera_theme: gewählte Sprache und Theme für1 Jahr. Eigene Präferenzcookies.", "deployvera_measurement_consent: optionale Messauswahl im localStorage bis zur Änderung oder Löschung.", "Mit Zustimmung wird deployvera_journey_session_v1 im sessionStorage gehalten und nach30 Minuten Inaktivität erneuert. deployvera_journey_last_visit speichert den letzten Besuch im localStorage. Bei Widerruf werden diese optionalen Daten gelöscht.", "deployvera_attribution und deployvera_ref_code: Registrierungsquelle, also wie ein Besucher zur Registrierungsseite gelangt ist (Art des Verweises, utm_*-, gclid- und fbclid-Kennzeichen, Einstiegspfad und ein ?ref=-Code). Sie sind für diesen Zweck unbedingt erforderlich und benötigen keine Zustimmung; es sind keine Cookies und sie werden nicht im localStorage, sondern nur im sessionStorage gespeichert. Sie werden beim Schließen des Tabs gelöscht, verlassen den Browser nur als Teil des Registrierungsformulars und werden nie für seitenübergreifendes Tracking verwendet.", "Wenn die Messung des Besucherverhaltens erlaubt ist, werden eine zufällige Sitzungskennung im sessionStorage und eine Markierung für wiederkehrende Besuche im localStorage gehalten. Diese optionalen Daten werden bei Widerruf gelöscht."]),
  s("3. Optionale Produktmessung", ["Optionale Produktmessung beginnt erst nach Akzeptieren. Erfasst werden Aktion, Ergebnis und Dauer von 25 definierten Schritten, darunter der Umgang mit Upgrade-Hinweisen und Limit-Warnungen, das Öffnen, Abschließen oder Schließen des Zahlungsfensters, die Kündigung und schnelle Mehrfachklicks (Hinweis auf einen Hänger). Nicht erfasst wird, welche Taste du drückst oder was du eingibst, nur Schritt, Ergebnis und Dauer; bei Anmeldung gegebenenfalls mit deinem Konto verknüpft. Formularinhalte, Passwörter und Quellcode sind ausgeschlossen. Diese Version lädt weder Google Analytics noch Werbetracker.", "Wenn Sie Akzeptieren wählen und Ihr Browser kein Do-Not-Track- oder Global-Privacy-Control-Signal sendet, kann auf öffentlichen Seiten auch eine Eigenmessung des Besucherverhaltens laufen. Erfasst werden die besuchte Seite, die Herkunft (verweisender Host und Kampagnenkennzeichen), die Klickposition als Prozentwert der Seite, die Verweildauer und die Scrolltiefe. IP-Adresse, Nutzerkennung und Freitext sind in diesen Datensätzen nicht enthalten; Konto-, Admin- und Anmeldeseiten werden nicht gemessen. Diese Ereignisse werden nach 90 Tagen gelöscht."]),
  s("4. Einstellungen und Speicherung", ["Nur notwendige oder Ablehnen deaktiviert optionale Messung ohne den Panelzugang zu sperren. Die Auswahl kann über Cookie-Einstellungen im Footer geändert oder widerrufen werden. Wer notwendige Sitzungscookies im Browser blockiert, kann die Anmeldung verhindern. Angemeldet bleiben wird separat im Login gewählt.", "Die Auswahl bleibt unter deployvera_measurement_consent im localStorage bis zur Änderung oder Löschung. Mit Einwilligung bleibt eine Sitzungskennung bei30 Minuten Inaktivität im sessionStorage. Messereignisse älter als180 Tage werden regelmäßig entfernt. Sitzungs-, Sprach- und Theme-Einstellungen sind davon getrennt."]),
  s("5. IP-Protokollierung zur Kontosicherheit", ["Dieser Abschnitt beschreibt ein serverseitiges Sicherheitsprotokoll, kein Cookie; es hängt nicht von Ihrer optionalen Messauswahl ab.", "Zur Kontosicherheit und Missbrauchsabwehr wird die bei Anmeldung, Sitzung und Passwortzurücksetzung verwendete IP-Adresse zusammen mit Erst- und Letztzeitpunkt sowie Browserangaben Ihrem Konto zugeordnet gespeichert. Rechtsgrundlage ist das berechtigte Interesse von DeployVera am Schutz der Konten und des Dienstes. Die Einträge werden 12 Monate ab dem letzten Auftreten aufbewahrt und danach gelöscht.", "Nur berechtigte Administratoren können auf diese Einträge zugreifen; jeder Zugriff wird im Prüfprotokoll vermerkt.", "Zur Bestimmung von Land, Stadt und Internetanbieter aus einer IP-Adresse kann die öffentliche IP-Adresse an den externen Standortdienst ipwho.is und, falls dieser nicht erreichbar ist, an ip-api.com gesendet werden. Übermittelt wird nur die IP-Adresse; die Anfrage an ip-api.com nutzt eine unverschlüsselte HTTP-Verbindung. Ergebnisse werden zwischengespeichert. Diese Anbieter haben eigene Bedingungen und verarbeiten Daten möglicherweise außerhalb der Türkei."]),
 ],
 "sla": [
  s("1. Verfügbarkeitsziel", ["Für Netzwerk- und Serverinfrastruktur wird eine monatliche Verfügbarkeit von 99,9 % angestrebt. Dies ist keine Gutschrift- oder unterbrechungsfreie Betriebsgarantie; ein verbindliches SLA gilt nur, wenn es in der Bestellübersicht gesondert und ausdrücklich angeboten wird."]),
  s("2. Messung", ["Die Verfügbarkeit wird monatlich anhand serverseitiger Aufzeichnungen und Überwachungsdaten der DeployVera-Dienstendpunkte bewertet. Fehler der Kundenanwendung werden nicht in die Verfügbarkeitsberechnung einbezogen."]),
  s("3. Ausnahmen", undefined, ["Vorab angekündigte Wartungsfenster.", "Ausfälle aufgrund der Kundenanwendung oder falscher Konfiguration.", "Höhere Gewalt und volumetrische Angriffe auf den Kunden."]),
  s("4. Meldung", ["Verfügbarkeitsprobleme können per Supportticket gemeldet werden. Ohne gesondertes Gutschriftprogramm in der Bestellübersicht entsteht kein automatischer Gutschriftanspruch; zwingende gesetzliche Verbraucherrechte bleiben vorbehalten."]),
 ],
 "acceptable-use": [
  s("1. Unzulässige Inhalte und Aktivitäten", undefined, ["Hosting rechtswidriger oder urheberrechtsverletzender Inhalte.", "Versenden unerwünschter Massen-E-Mails (Spam).", "Hosting von Schadsoftware, Phishing-Seiten oder Command-and-Control-Infrastruktur.", "Unbefugte Scans oder Angriffe auf Drittsysteme.", "Kryptowährungs-Mining und ähnlich dauerhaft hohe CPU-Auslastung.", "Betrieb von Proxy-, VPN- oder Tunneldiensten, die Datenverkehr weiterleiten (zum Beispiel VLESS, VMess, Trojan, Shadowsocks, Hysteria oder VPN-Ausgangsknoten). Das gilt auch für Einzelnutzer-Setups, die per Passwort oder Schlüssel geschützt sind und nur Ihren eigenen Datenverkehr übertragen. Reverse Proxys und API-Gateways vor Ihrer eigenen Anwendung (zum Beispiel nginx, Caddy oder Traefik) sind davon nicht erfasst. Wenn Sie für einen legitimen Zweck eine Ausnahme benötigen, holen Sie vor der Bereitstellung die schriftliche Zustimmung des Supports ein; jede Anfrage wird einzeln geprüft und die Zustimmung kann widerrufen werden."]),
  s("2. Ressourcennutzung", ["In gemeinsamen Tarifen gilt faire Nutzung. Bei dauerhaft hohem Ressourcenverbrauch, der andere Kunden beeinträchtigt, erfolgt zunächst eine Mitteilung; bei Bedarf wird der Dienst eingeschränkt."]),
  s("3. Verstöße melden", [`Melden Sie Verstöße an ${C.email}. Meldungen werden spätestens innerhalb von 24 Stunden geprüft.`]),
  s("4. Identitätsdaten bei rechtswidriger Nutzung", [
   "Bei begründetem Verdacht auf eine hier untersagte oder sonst rechtswidrige Nutzung können zugehörige Konto-, IP-/Sitzungs-, Zugriffs-, Deployment-, Build- und Anwendungsprotokolle für die Sicherheitsprüfung gesichert und der Dienst vorsorglich eingeschränkt werden.",
   "Identitätsangaben des Kontoinhabers (soweit vorhanden einschließlich türkischer Personenkennnummer, ausländischer Identitäts-/Steuerangaben, Kontakt- und Rechnungsdaten) und zugehörige Vorgangsprotokolle werden zuständigen Gerichten, Staatsanwaltschaften, Strafverfolgungs- oder anderen Behörden mit gerichtlichen oder administrativen Ermittlungen nur im notwendigen Umfang aufgrund überprüfter, schriftlicher und rechtmäßiger Anfragen oder Entscheidungen übermittelt.",
   "Da in der kostenlosen Testphase keine türkische Personenkennnummer erforderlich ist, werden solche Konten anhand vorhandener Kontoangaben und technischer Protokolle untersucht. Außerhalb amtlicher Anfragen werden Daten nicht zu Marketingzwecken an Dritte weitergegeben."]),
 ],
};
