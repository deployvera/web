import type { Language as Lang } from "../../../i18n/config";

/**
 * Compose doğrulama hata kodları -> 5 dilde mesaj. Kodlar host-api
 * `src/lib/compose-validator.js` ile birebir aynıdır (sunucu bağlayıcıdır);
 * `app/tools/compose-analysis.ts` aynı kodları kullanır. Yeni bir sunucu kodu
 * eklenince burada da eklenmeli: tests/unit/compose-issues.test.mjs eksikleri yakalar.
 */
export type ComposeIssueDto = {
  severity?: string;
  code: string;
  service?: string;
  path?: string;
  params?: Record<string, string | number>;
};

type Row = readonly [tr: string, en: string, de: string, fr: string, zh: string];

export const COMPOSE_ISSUE_MESSAGES: Readonly<Record<string, Row>> = {
  empty: ["Compose dosyası boş.", "The Compose file is empty.", "Die Compose-Datei ist leer.", "Le fichier Compose est vide.", "Compose 文件为空。"],
  too_large: ["Compose dosyası çok büyük (en fazla {maxBytes} bayt).", "The Compose file is too large (max {maxBytes} bytes).", "Die Compose-Datei ist zu groß (max. {maxBytes} Byte).", "Le fichier Compose est trop volumineux ({maxBytes} octets max).", "Compose 文件过大（最多 {maxBytes} 字节）。"],
  invalid_yaml: ["Compose dosyası geçerli YAML değil (çift anahtar, özel etiket veya birden çok belge dahil).", "The Compose file is not valid YAML (duplicate keys, custom tags and multiple documents are not allowed).", "Die Compose-Datei ist kein gültiges YAML (doppelte Schlüssel, eigene Tags und mehrere Dokumente sind nicht erlaubt).", "Le fichier Compose n’est pas du YAML valide (clés en double, balises personnalisées et documents multiples interdits).", "Compose 文件不是有效的 YAML（不允许重复键、自定义标签和多文档）。"],
  too_many_aliases: ["YAML takma adı/çapa sayısı sınırı aşıldı (en fazla {max}).", "Too many YAML anchors/aliases (max {max}).", "Zu viele YAML-Anker/Aliase (max. {max}).", "Trop d’ancres/alias YAML ({max} max).", "YAML 锚点/别名过多（最多 {max}）。"],
  not_a_mapping: ["Dosyanın kökü bir eşleme olmalı.", "The file root must be a mapping.", "Die Wurzel der Datei muss eine Zuordnung sein.", "La racine du fichier doit être un mapping.", "文件根节点必须是映射。"],
  forbidden_key: ["Yasak anahtar adı (__proto__, constructor, prototype).", "Forbidden key name (__proto__, constructor, prototype).", "Verbotener Schlüsselname (__proto__, constructor, prototype).", "Nom de clé interdit (__proto__, constructor, prototype).", "禁止的键名（__proto__、constructor、prototype）。"],
  too_deep: ["Dosya çok derin iç içe geçmiş.", "The file is nested too deeply.", "Die Datei ist zu tief verschachtelt.", "Le fichier est imbriqué trop profondément.", "文件嵌套过深。"],
  too_large_tree: ["Dosya genişletildiğinde çok büyük (takma ad çoğaltması).", "The file expands too large (alias duplication).", "Die Datei wird beim Auflösen zu groß (Alias-Vervielfachung).", "Le fichier devient trop grand une fois étendu (duplication d’alias).", "展开后文件过大（别名复制）。"],
  unsupported_option: ["Desteklenmeyen seçenek: {option}. Yalnız izin verilen seçenekler kabul edilir.", "Unsupported option: {option}. Only allowed options are accepted.", "Nicht unterstützte Option: {option}. Nur erlaubte Optionen werden akzeptiert.", "Option non prise en charge : {option}. Seules les options autorisées sont acceptées.", "不支持的选项：{option}。仅接受允许的选项。"],
  invalid_name: ["Geçersiz ad (harf/rakamla başlamalı; harf, rakam, . _ - içerebilir).", "Invalid name (start with a letter or digit; letters, digits, . _ - allowed).", "Ungültiger Name (mit Buchstabe/Ziffer beginnen; Buchstaben, Ziffern, . _ - erlaubt).", "Nom invalide (commencer par une lettre/un chiffre ; lettres, chiffres, . _ - autorisés).", "名称无效（以字母或数字开头；可含字母、数字、. _ -）。"],
  no_services: ["Dosyada hiç servis tanımlı değil.", "The file defines no services.", "Die Datei definiert keine Dienste.", "Le fichier ne définit aucun service.", "文件中未定义任何服务。"],
  too_many_services: ["Çok fazla servis ({count}); en fazla {max}.", "Too many services ({count}); max {max}.", "Zu viele Dienste ({count}); max. {max}.", "Trop de services ({count}) ; {max} max.", "服务过多（{count}）；最多 {max}。"],
  invalid_service: ["Servis tanımı geçersiz.", "The service definition is invalid.", "Die Dienstdefinition ist ungültig.", "La définition du service est invalide.", "服务定义无效。"],
  no_source: ["Servis için image veya build gerekli.", "The service needs an image or a build.", "Der Dienst benötigt ein Image oder einen Build.", "Le service nécessite une image ou un build.", "服务需要 image 或 build。"],
  invalid_image: ["image değeri geçersiz.", "The image value is invalid.", "Der Image-Wert ist ungültig.", "La valeur de l’image est invalide.", "image 值无效。"],
  invalid_value: ["{option} değeri geçersiz.", "Invalid value for {option}.", "Ungültiger Wert für {option}.", "Valeur invalide pour {option}.", "{option} 的值无效。"],
  too_many_entries: ["Liste çok uzun (en fazla {max} girdi).", "The list is too long (max {max} entries).", "Die Liste ist zu lang (max. {max} Einträge).", "La liste est trop longue ({max} entrées max).", "列表过长（最多 {max} 项）。"],
  resource_limit: ["{option} sınırı aşıldı (en fazla {max}).", "{option} exceeds the limit (max {max}).", "{option} überschreitet das Limit (max. {max}).", "{option} dépasse la limite ({max} max).", "{option} 超出限制（最多 {max}）。"],
  privileged: ["privileged modu kullanılamaz; paylaşımlı sunucuda ana makineye tam erişim verir.", "privileged mode is not allowed; it gives full access to the host.", "Der privileged-Modus ist nicht erlaubt; er gewährt vollen Zugriff auf den Host.", "Le mode privileged est interdit ; il donne un accès complet à l’hôte.", "不允许 privileged 模式；它会授予对主机的完全访问。"],
  cap_add: ["cap_add kullanılamaz (Linux yetenekleri eklenemez).", "cap_add is not allowed (Linux capabilities cannot be added).", "cap_add ist nicht erlaubt (Linux-Capabilities können nicht hinzugefügt werden).", "cap_add est interdit (impossible d’ajouter des capacités Linux).", "不允许 cap_add（不能添加 Linux capability）。"],
  devices: ["devices kullanılamaz (ana makine aygıtları bağlanamaz).", "devices is not allowed (host devices cannot be mapped).", "devices ist nicht erlaubt (Host-Geräte können nicht eingebunden werden).", "devices est interdit (impossible de mapper des périphériques de l’hôte).", "不允许 devices（不能映射主机设备）。"],
  host_network: ["network_mode kullanılamaz (host ağı dahil).", "network_mode is not allowed (including host networking).", "network_mode ist nicht erlaubt (auch nicht das Host-Netzwerk).", "network_mode est interdit (y compris le réseau hôte).", "不允许 network_mode（包括主机网络）。"],
  host_namespace: ["{option} kullanılamaz (ana makine ad alanı paylaşılamaz).", "{option} is not allowed (host namespaces cannot be shared).", "{option} ist nicht erlaubt (Host-Namespaces können nicht geteilt werden).", "{option} est interdit (les espaces de noms de l’hôte ne peuvent pas être partagés).", "不允许 {option}（不能共享主机命名空间）。"],
  cgroup_parent: ["cgroup_parent kullanılamaz; kaynak havuzunu platform yönetir.", "cgroup_parent is not allowed; the platform manages the resource pool.", "cgroup_parent ist nicht erlaubt; die Plattform verwaltet den Ressourcenpool.", "cgroup_parent est interdit ; la plateforme gère le pool de ressources.", "不允许 cgroup_parent；资源池由平台管理。"],
  ports_published: ["ports kullanılamaz; bunun yerine expose kullanın. Dışarıya yalnız alan adı üzerinden erişilir.", "ports is not allowed; use expose instead. Traffic reaches the app only through its domain.", "ports ist nicht erlaubt; verwenden Sie expose. Der Zugriff erfolgt nur über die Domain.", "ports est interdit ; utilisez expose. L’accès se fait uniquement par le domaine.", "不允许 ports；请改用 expose。仅可通过域名访问。"],
  extra_hosts: ["extra_hosts kullanılamaz.", "extra_hosts is not allowed.", "extra_hosts ist nicht erlaubt.", "extra_hosts est interdit.", "不允许 extra_hosts。"],
  sysctls: ["sysctls kullanılamaz.", "sysctls is not allowed.", "sysctls ist nicht erlaubt.", "sysctls est interdit.", "不允许 sysctls。"],
  unconfined_security: ["security_opt içinde güvenlik kısıtlarını kapatan değer kullanılamaz ({option}).", "security_opt values that disable confinement are not allowed ({option}).", "security_opt-Werte, die die Isolierung abschalten, sind nicht erlaubt ({option}).", "Les valeurs security_opt qui désactivent le confinement sont interdites ({option}).", "不允许在 security_opt 中关闭隔离（{option}）。"],
  security_opt: ["security_opt için yalnız no-new-privileges:true kabul edilir ({option}).", "Only no-new-privileges:true is accepted for security_opt ({option}).", "Für security_opt ist nur no-new-privileges:true erlaubt ({option}).", "Seul no-new-privileges:true est accepté pour security_opt ({option}).", "security_opt 仅接受 no-new-privileges:true（{option}）。"],
  host_mount: ["Ana makine yolu bağlanamaz ({source}). Mutlak, göreli (./), .. veya değişkenli yollar yerine bildirilmiş adlandırılmış volume kullanın.", "Host paths cannot be mounted ({source}). Use a declared named volume instead of absolute, relative (./), .. or variable paths.", "Host-Pfade können nicht eingebunden werden ({source}). Verwenden Sie ein deklariertes benanntes Volume statt absoluter, relativer (./), .. oder variabler Pfade.", "Les chemins de l’hôte ne peuvent pas être montés ({source}). Utilisez un volume nommé déclaré plutôt qu’un chemin absolu, relatif (./), .. ou variable.", "不能挂载主机路径（{source}）。请使用已声明的命名卷，而不是绝对、相对 (./)、.. 或带变量的路径。"],
  docker_socket: ["Docker soketi bağlanamaz ({source}).", "The Docker socket cannot be mounted ({source}).", "Der Docker-Socket kann nicht eingebunden werden ({source}).", "Le socket Docker ne peut pas être monté ({source}).", "不能挂载 Docker 套接字（{source}）。"],
  undeclared_volume: ["Volume en üst düzeyde bildirilmemiş: {volume}.", "The volume is not declared at the top level: {volume}.", "Das Volume ist nicht auf oberster Ebene deklariert: {volume}.", "Le volume n’est pas déclaré au niveau supérieur : {volume}.", "卷未在顶层声明：{volume}。"],
  invalid_volume: ["Volume tanımı geçersiz.", "The volume definition is invalid.", "Die Volume-Definition ist ungültig.", "La définition du volume est invalide.", "卷定义无效。"],
  too_many_volumes: ["Çok fazla volume (en fazla {max}).", "Too many volumes (max {max}).", "Zu viele Volumes (max. {max}).", "Trop de volumes ({max} max).", "卷过多（最多 {max}）。"],
  external_resource: ["Harici ağ veya volume kullanılamaz ({name}).", "External networks or volumes are not allowed ({name}).", "Externe Netzwerke oder Volumes sind nicht erlaubt ({name}).", "Les réseaux ou volumes externes sont interdits ({name}).", "不允许外部网络或卷（{name}）。"],
  invalid_network: ["Ağ tanımı geçersiz.", "The network definition is invalid.", "Die Netzwerkdefinition ist ungültig.", "La définition du réseau est invalide.", "网络定义无效。"],
  undeclared_network: ["Ağ bildirilmemiş: {name}. Yalnız default veya bildirdiğiniz ağlar kullanılabilir.", "The network is not declared: {name}. Only default or networks you declare can be used.", "Das Netzwerk ist nicht deklariert: {name}. Nur default oder selbst deklarierte Netzwerke sind erlaubt.", "Le réseau n’est pas déclaré : {name}. Seuls default ou vos réseaux déclarés sont utilisables.", "网络未声明：{name}。只能使用 default 或您声明的网络。"],
  network_option: ["Ağ seçeneği desteklenmiyor ({name}: {option}).", "The network option is not supported ({name}: {option}).", "Die Netzwerkoption wird nicht unterstützt ({name}: {option}).", "L’option de réseau n’est pas prise en charge ({name} : {option}).", "不支持该网络选项（{name}：{option}）。"],
  build_context_escape: ["Yol depo dışına çıkıyor veya geçersiz ({context}). Yalnız depo içindeki göreli yollar kabul edilir.", "The path leaves the repository or is invalid ({context}). Only relative paths inside the repository are accepted.", "Der Pfad verlässt das Repository oder ist ungültig ({context}). Nur relative Pfade im Repository sind erlaubt.", "Le chemin sort du dépôt ou est invalide ({context}). Seuls les chemins relatifs dans le dépôt sont acceptés.", "路径超出仓库或无效（{context}）。仅接受仓库内的相对路径。"],
  build_option: ["Build seçeneği desteklenmiyor: {option}.", "Unsupported build option: {option}.", "Nicht unterstützte Build-Option: {option}.", "Option de build non prise en charge : {option}.", "不支持的 build 选项：{option}。"],
  routing_labels: ["Yönlendirme etiketleri (traefik, caddy, coolify) kullanılamaz ({label}); alan adını DeployVera yönetir.", "Routing labels (traefik, caddy, coolify) are not allowed ({label}); DeployVera manages the domain.", "Routing-Labels (traefik, caddy, coolify) sind nicht erlaubt ({label}); DeployVera verwaltet die Domain.", "Les labels de routage (traefik, caddy, coolify) sont interdits ({label}) ; DeployVera gère le domaine.", "不允许路由标签（traefik、caddy、coolify）（{label}）；域名由 DeployVera 管理。"],
  unsupported_feature: ["extends, configs, secrets ve include desteklenmiyor. Ortam değişkenlerini panelden tanımlayın.", "extends, configs, secrets and include are not supported. Define environment variables in the panel.", "extends, configs, secrets und include werden nicht unterstützt. Definieren Sie Umgebungsvariablen im Panel.", "extends, configs, secrets et include ne sont pas pris en charge. Définissez les variables d’environnement dans le panneau.", "不支持 extends、configs、secrets 和 include。请在面板中定义环境变量。"],
  container_name: ["container_name kullanılamaz; adı platform verir.", "container_name is not allowed; the platform assigns names.", "container_name ist nicht erlaubt; die Plattform vergibt die Namen.", "container_name est interdit ; la plateforme attribue les noms.", "不允许 container_name；名称由平台分配。"],
  links: ["links/external_links kullanılamaz; servisler ad üzerinden birbirine erişir.", "links/external_links are not allowed; services reach each other by name.", "links/external_links sind nicht erlaubt; Dienste erreichen sich über den Namen.", "links/external_links sont interdits ; les services se joignent par leur nom.", "不允许 links/external_links；服务之间通过名称互访。"],
  volumes_from: ["volumes_from kullanılamaz.", "volumes_from is not allowed.", "volumes_from ist nicht erlaubt.", "volumes_from est interdit.", "不允许 volumes_from。"],
  runtime: ["Çalışma zamanı seçenekleri (runtime, gpus, isolation, oom_score_adj, cpu_*) kullanılamaz.", "Runtime options (runtime, gpus, isolation, oom_score_adj, cpu_*) are not allowed.", "Laufzeitoptionen (runtime, gpus, isolation, oom_score_adj, cpu_*) sind nicht erlaubt.", "Les options d’exécution (runtime, gpus, isolation, oom_score_adj, cpu_*) sont interdites.", "不允许运行时选项（runtime、gpus、isolation、oom_score_adj、cpu_*）。"],
  group_add: ["group_add kullanılamaz.", "group_add is not allowed.", "group_add ist nicht erlaubt.", "group_add est interdit.", "不允许 group_add。"],
  mac_address: ["mac_address kullanılamaz.", "mac_address is not allowed.", "mac_address ist nicht erlaubt.", "mac_address est interdit.", "不允许 mac_address。"],
  dns: ["dns ayarları kullanılamaz.", "DNS settings are not allowed.", "DNS-Einstellungen sind nicht erlaubt.", "Les paramètres DNS sont interdits.", "不允许 DNS 设置。"],
  logging: ["logging ayarı kullanılamaz; günlükleri platform toplar.", "logging is not allowed; the platform collects logs.", "logging ist nicht erlaubt; die Plattform sammelt die Logs.", "logging est interdit ; la plateforme collecte les journaux.", "不允许 logging；日志由平台收集。"],
  compose_location: ["Compose dosyası depo kökünde olmalı (docker-compose.yaml/yml, compose.yaml/yml); alt dizin desteklenmiyor.", "The Compose file must be in the repository root (docker-compose.yaml/yml, compose.yaml/yml); subdirectories are not supported.", "Die Compose-Datei muss im Repository-Stammverzeichnis liegen (docker-compose.yaml/yml, compose.yaml/yml); Unterverzeichnisse werden nicht unterstützt.", "Le fichier Compose doit être à la racine du dépôt (docker-compose.yaml/yml, compose.yaml/yml) ; les sous-dossiers ne sont pas pris en charge.", "Compose 文件必须位于仓库根目录（docker-compose.yaml/yml、compose.yaml/yml）；不支持子目录。"],
  compose_missing: ["Depoda {file} dosyası bulunamadı.", "The file {file} was not found in the repository.", "Die Datei {file} wurde im Repository nicht gefunden.", "Le fichier {file} est introuvable dans le dépôt.", "仓库中未找到文件 {file}。"],
  compose_unreadable: ["Compose dosyası depodan okunamadı. Depo erişimini kontrol edip tekrar deneyin.", "The Compose file could not be read from the repository. Check repository access and try again.", "Die Compose-Datei konnte nicht aus dem Repository gelesen werden. Prüfen Sie den Zugriff und versuchen Sie es erneut.", "Le fichier Compose n’a pas pu être lu depuis le dépôt. Vérifiez l’accès au dépôt et réessayez.", "无法从仓库读取 Compose 文件。请检查仓库访问权限后重试。"],
  compose_source_unsupported: ["Compose yalnız GitHub, bağlı GitLab ve bağlı Gitea depolarıyla kullanılabilir.", "Compose works only with GitHub, connected GitLab and connected Gitea repositories.", "Compose funktioniert nur mit GitHub-, verbundenen GitLab- und verbundenen Gitea-Repositories.", "Compose fonctionne uniquement avec GitHub, GitLab connecté et Gitea connecté.", "Compose 仅适用于 GitHub、已连接的 GitLab 和已连接的 Gitea 仓库。"],
  compose_option_unsupported: ["Compose ile {option} ayarı kullanılamaz.", "The {option} setting cannot be used with Compose.", "Die Einstellung {option} kann mit Compose nicht verwendet werden.", "Le paramètre {option} ne peut pas être utilisé avec Compose.", "Compose 不能使用 {option} 设置。"],
  compose_service_unknown: ["Seçilen servis dosyada yok veya port açmıyor (expose).", "The selected service does not exist or does not expose a port.", "Der gewählte Dienst existiert nicht oder stellt keinen Port bereit (expose).", "Le service choisi n’existe pas ou n’expose aucun port.", "所选服务不存在或未 expose 端口。"],
  compose_service_required: ["Birden çok servis port açıyor ({services}); alan adı için birini seçin.", "Several services expose a port ({services}); choose one for the domain.", "Mehrere Dienste stellen einen Port bereit ({services}); wählen Sie einen für die Domain.", "Plusieurs services exposent un port ({services}) ; choisissez-en un pour le domaine.", "多个服务暴露了端口（{services}）；请为域名选择一个。"],
  multiple_ports: ["Servis birden çok port açıyor ({ports}); tek bir port bırakın.", "The service exposes several ports ({ports}); keep one.", "Der Dienst stellt mehrere Ports bereit ({ports}); behalten Sie einen.", "Le service expose plusieurs ports ({ports}) ; n’en gardez qu’un.", "服务暴露了多个端口（{ports}）；请只保留一个。"],
  compose_context_missing: ["Dağıtım kaydı bulunamadı; Compose doğrulanamadı.", "The deployment record was not found; Compose could not be validated.", "Der Bereitstellungsdatensatz wurde nicht gefunden; Compose konnte nicht validiert werden.", "L’enregistrement du déploiement est introuvable ; Compose n’a pas pu être validé.", "未找到部署记录；无法验证 Compose。"],
};

export const COMPOSE_FALLBACK: Row = ["Compose yapılandırması reddedildi.", "The Compose configuration was rejected.", "Die Compose-Konfiguration wurde abgelehnt.", "La configuration Compose a été refusée.", "Compose 配置被拒绝。"];

const INDEX: Record<Lang, number> = { tr: 0, en: 1, de: 2, fr: 3, zh: 4 };

/** Sunucunun `issues[]` girdisini kullanıcının dilindeki cümleye çevirir; bilinmeyen kod genel mesaja düşer. */
export function composeIssueText(issue: ComposeIssueDto, lang: Lang): string {
  const row = COMPOSE_ISSUE_MESSAGES[issue.code] ?? COMPOSE_FALLBACK;
  const params = { service: issue.service ?? "", ...(issue.params ?? {}) };
  const text = row[INDEX[lang] ?? 1].replace(/\{(\w+)\}/g, (_, key: string) => String(params[key as keyof typeof params] ?? ""));
  return issue.service ? `${issue.service}: ${text}` : text;
}

/** Yanıt gövdesindeki `issues` alanını güvenli biçimde ayıklar (en çok 20 girdi, yalnız bilinen biçim). */
export function parseComposeIssues(value: unknown): ComposeIssueDto[] {
  if (!Array.isArray(value)) return [];
  return value.slice(0, 20).flatMap((entry): ComposeIssueDto[] => {
    if (typeof entry !== "object" || entry === null) return [];
    const { code, service, params } = entry as Record<string, unknown>;
    if (typeof code !== "string" || !/^[a-z_]{1,60}$/.test(code)) return [];
    const safeParams = typeof params === "object" && params !== null
      ? Object.fromEntries(Object.entries(params).filter((pair): pair is [string, string | number] => ["string", "number"].includes(typeof pair[1])).map(([k, v]) => [k, typeof v === "string" ? v.slice(0, 160) : v]))
      : undefined;
    return [{ code, ...(typeof service === "string" ? { service: service.slice(0, 63) } : {}), ...(safeParams ? { params: safeParams } : {}) }];
  });
}
