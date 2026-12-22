/**
 * Version française des guides Netlify, Supabase et Claude Code / MCP, des
 * sections complémentaires de la page Vercel et de l’article MCP de la
 * documentation. Traduction rédigée à partir des textes anglais ; les faits,
 * chiffres, URL, blocs de code et références de sources sont identiques.
 */
import { alternativeSources as src } from "../docs/comparisons";
import type { DocPage } from "../docs/content";
import type { GuideCopy } from "./migration-guide";
import type { DecisionCopy } from "./vercel-decision";
import type { ListCopy, ListRow } from "./vercel-list";

const AUTHOR_FR = "Yusuf Celal Çelik · Fondateur de DeployVera";

const TOML = `[build]
  command = "npm run build"
  publish = "dist"

[build.environment]
  NODE_VERSION = "20"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200`;

const URL = "https://mcp.deployvera.com/mcp";
const CURSOR_LINK = "https://cursor.com/install-mcp?name=deployvera&config=eyJ1cmwiOiJodHRwczovL21jcC5kZXBsb3l2ZXJhLmNvbS9tY3AifQ%3D%3D";
const CURSOR_JSON = `{
  "mcpServers": {
    "deployvera": { "url": "${URL}" }
  }
}`;

const netlify: GuideCopy = {
  title: "Alternative à Netlify : migrer vers DeployVera — DeployVera",
  description: "Alternative à Netlify : quand Netlify convient mieux, quand choisir DeployVera, et comment migrer build, dossier publié et variables du netlify.toml.",
  eyebrow: "DeployVera PaaS · Alternative à Netlify",
  heading: "Alternative à Netlify : quand choisir DeployVera, quand rester chez Netlify",
  intro: "Netlify est une plateforme éprouvée pour les projets front-end. DeployVera fait tourner des applications Docker ou statiques depuis GitHub, avec un forfait mensuel fixe. Cette page explique dans quels cas chacune convient et où se retrouvent, sur DeployVera, les réglages de votre netlify.toml.",
  author: AUTHOR_FR, reviewed: "Dernière révision", pricing: "Voir les forfaits",
  blocks: [
    { heading: "Netlify peut mieux convenir", tone: "fit", items: [
      "Vous développez un projet surtout front-end et voulez un déploiement de prévisualisation pour chaque modification ; le forfait Free de Netlify inclut des deploy previews illimités.",
      "Vous utilisez des fonctionnalités de la plateforme comme les Functions, le CDN mondial, le stockage Blob ou Netlify Database.",
      "Le workflow de votre équipe repose sur les prévisualisations et les contextes de déploiement de Netlify.",
    ] },
    { heading: "DeployVera peut mieux convenir", tone: "fit", items: [
      "Votre application est une API ou une application web basée sur un Dockerfile, qui doit tourner en continu.",
      "Vous voulez un prix mensuel en TRY, affiché d’emblée avec les limites de CPU, de RAM, de SSD et d’applications.",
      "Vous voulez publier un site statique ou une SPA avec l’offre gratuite, sans carte bancaire.",
      "Vous voulez PostgreSQL, MySQL, MongoDB ou Redis managés à côté de l’application.",
      "Vous voulez gérer vos déploiements depuis un agent IA comme Claude ou Cursor.",
    ] },
    { heading: "Ce que DeployVera ne propose pas", tone: "limit", items: [
      "Pas de déploiements de prévisualisation par pull request, pas de fonctions serverless ou edge, pas de CDN mondial.",
      "Les règles de redirection et d’en-têtes du netlify.toml ne sont pas lues.",
      "Pas d’équivalent aux services de la plateforme comme Netlify Forms ou Identity.",
      "Les sauvegardes planifiées existent pour PostgreSQL, MySQL et MongoDB, le téléchargement et la restauration depuis un fichier uniquement pour PostgreSQL.",
    ] },
  ],
  mapHeading: "Où vont les réglages du netlify.toml sur DeployVera ?",
  mapIntro: "L’exemple est un netlify.toml typique d’une SPA Vite. Le tableau fait correspondre chaque section.",
  mapColumns: ["netlify.toml", "Sur DeployVera", "Remarque"],
  mapRows: [
    ["[build] command", "Commande de build dans le panneau, ou un Dockerfile", "Les commandes de build et de démarrage se règlent dans les paramètres techniques."],
    ["[build] publish", "Répertoire de publication du front-end statique / de la SPA", "La racine du dépôt est refusée comme répertoire de publication ; utilisez un sous-dossier tel que dist."],
    ["[[redirects]]", "Repli SPA intégré ; Dockerfile pour le reste", "En mode statique, les chemins inconnus renvoient index.html. Pour des 301 et autres règles similaires, utilisez un Dockerfile avec Nginx."],
    ["[build.environment]", "Variables d’environnement dans le panneau", "Gardez les secrets hors du dépôt ; saisissez-les dans le panneau."],
    ["[context.*]", "Pas d’équivalent direct", "Une application suit les push de sa seule branche connectée. Pour un environnement de staging, vous pouvez créer une application distincte (elle utilise son propre emplacement d’application)."],
  ],
  stepsHeading: "Les étapes pour migrer de Netlify vers DeployVera",
  stepsIntro: "L’exemple est une SPA compilée avec Vite. Pour une application serveur avec un Dockerfile, choisissez la méthode Dockerfile à l’étape 2.",
  steps: [
    { title: "Lire votre netlify.toml", body: "Notez la commande de build, le dossier de publication, les redirections et les variables d’environnement.", code: TOML },
    { title: "Connecter le dépôt et choisir une méthode", body: "Connectez GitHub, puis choisissez le dépôt et la branche. Pour un site statique ou une SPA, gardez la méthode de build automatique, activez Static frontend / SPA et définissez le répertoire de publication sur /dist ; le port passe automatiquement à 80. Pour une application serveur, choisissez la méthode Dockerfile et vérifiez qu’elle écoute sur 0.0.0.0 et sur le port que vous avez défini." },
    { title: "Renseigner les commandes de build et de démarrage", body: "Reportez la valeur de command du netlify.toml dans la commande de build des paramètres techniques du panneau. Si vous avez besoin d’une version précise (par exemple NODE_VERSION), choisissez la version du runtime dans le même groupe de paramètres." },
    { title: "Ajouter les variables d’environnement dans le panneau", body: "Définissez dans le panneau DeployVera, comme variables d’environnement, les valeurs que vous aviez saisies dans l’interface de Netlify ou sous [build.environment]. Pour les variables utilisées au build et exposées au navigateur (par exemple celles qui commencent par VITE_), définissez la valeur avant le build." },
    { title: "Adapter les redirections", body: "Une SPA n’a besoin de rien de plus : les chemins inconnus renvoient index.html. Si vous avez besoin de vrais 404 ou de 301, utilisez la méthode Dockerfile et copiez votre propre configuration Nginx dans l’image. Si vous utilisez des Functions, déplacez-les dans un serveur Node.js toujours actif." },
    { title: "Déployer, tester, puis basculer le domaine", body: "Suivez les journaux de build du premier déploiement, puis ouvrez la page d’accueil et les sous-pages sur l’adresse temporaire, y compris en rechargeant une sous-page. Quand tout fonctionne, ajoutez votre domaine, appliquez l’enregistrement DNS indiqué par le panneau et vérifiez le HTTPS. Laissez le site Netlify en ligne jusqu’à la bascule du DNS." },
  ],
  notesHeading: "Sources et remarques",
  notes: [
    "Le forfait Free de Netlify coûte 0 $ avec 300 crédits ; Personal est à 9 $ (1 000 crédits) et Pro à 20 $ (3 000 crédits). Les déploiements en production, le calcul et la bande passante consomment des crédits. Consultez la page officielle des tarifs pour l’état actuel.",
    "Le netlify.toml peut définir la commande et le dossier de publication de [build], les [[redirects]], les [context] et des variables d’environnement ; les contextes et les redirections sont propres à Netlify.",
  ],
  sourcesLabel: "Sources", retrieved: "consulté le",
  sources: [src.netlifyPricing, src.netlifyToml],
  related: [{ to: "/fr/vercel-alternative", label: "Alternative à Vercel" }, { to: "/fr/supabase-migration", label: "Migrer depuis Supabase" }, { to: "/docs/en/static-html", label: "Déployer un site HTML simple" }, { to: "/fr/deploy-from-claude-code", label: "Déployer depuis Claude Code" }],
  faqHeading: "Questions fréquentes sur la migration depuis Netlify",
  faq: [
    ["Puis-je migrer mon site statique Netlify vers DeployVera ?", "Oui. Avec Static frontend / SPA, le dossier de sortie du build est servi par Nginx. La racine du dépôt n’est pas acceptée comme répertoire de publication ; choisissez un sous-dossier tel que dist ou public."],
    ["Les redirections du netlify.toml fonctionnent-elles ?", "DeployVera ne lit pas le netlify.toml. Pour les SPA, les chemins inconnus renvoient déjà index.html. Pour les autres règles de redirection et d’en-têtes, ajoutez une configuration Nginx via un Dockerfile ou définissez-les dans le code de l’application."],
    ["Les Netlify Functions fonctionnent-elles sur DeployVera ?", "Non. Il n’y a pas de prise en charge des fonctions serverless ou edge. Vous pouvez transformer vos fonctions en application HTTP toujours active et la publier avec un Dockerfile."],
    ["L’offre gratuite suffit-elle ?", "L’offre gratuite de DeployVera ne demande pas de carte bancaire (une application, pas de domaine personnalisé). Elle peut suffire pour un petit site statique ou une démo ; les limites figurent dans le catalogue en direct. Studio est payant dès le premier jour."],
    ["Puis-je payer en livres turques ?", "DeployVera affiche ses forfaits en TRY. La page des tarifs de Netlify affiche les montants en dollars américains."],
  ],
  ctaHeading: "Essayez d’abord avec l’offre gratuite.",
  ctaBody: "Publiez une copie en parallèle sur DeployVera sans arrêter votre site Netlify, puis basculez le domaine quand tout fonctionne.",
  ctaButton: "Créer un compte gratuit",
};

const supabase: GuideCopy = {
  title: "Migrer depuis Supabase : application et Postgres sur DeployVera",
  description: "Migration Supabase vers DeployVera : déplacer l’application, transférer Postgres avec pg_dump et savoir ce qui reste chez Supabase (Auth, Storage, Realtime).",
  eyebrow: "DeployVera PaaS · Migration depuis Supabase",
  heading: "Migrer de Supabase vers DeployVera",
  intro: "Supabase est un ensemble de produits : Postgres, Auth, Storage, Realtime et Edge Functions. DeployVera ne remplace pas tout cela ; il propose le runtime Docker pour votre application et un PostgreSQL managé. Ce guide distingue ce que vous pouvez migrer de ce qu’il vaut mieux laisser chez Supabase.",
  author: AUTHOR_FR, reviewed: "Dernière révision", pricing: "Voir les forfaits",
  blocks: [
    { heading: "Ce que vous pouvez migrer vers DeployVera", tone: "fit", items: [
      "L’application elle-même : API, application web ou worker, avec un Dockerfile ou un build automatique.",
      "Une base de données utilisée comme simple Postgres : schéma et données via pg_dump / pg_restore ou psql.",
      "Les variables d’environnement, le domaine et le HTTPS.",
      "Pour PostgreSQL, le panneau propose le téléchargement d’une sauvegarde et la restauration depuis un fichier.",
    ] },
    { heading: "Ce que DeployVera ne remplace pas", tone: "limit", items: [
      "Supabase Auth (sessions utilisateur, fournisseurs d’identité) : il n’existe pas d’équivalent sur DeployVera.",
      "Supabase Storage : il n’y a pas de service de stockage de fichiers ; les objets hébergés chez Supabase doivent être déplacés séparément.",
      "Realtime et Edge Functions : pas d’équivalent.",
    ] },
  ],
  mapHeading: "Deux approches : laquelle choisir ?",
  mapIntro: "Pour la plupart des projets, l’approche la moins risquée consiste à ne migrer que l’application et à continuer d’utiliser Supabase tel quel.",
  mapColumns: ["Situation", "Approche suggérée", "Pourquoi"],
  mapRows: [
    ["Vous utilisez Auth, Storage ou Realtime", "Application sur DeployVera, Supabase inchangé", "Ces services n’ont pas d’équivalent sur DeployVera. L’application continue de se connecter à Supabase à son adresse habituelle."],
    ["Vous n’utilisez Supabase que comme simple Postgres", "Migrer l’application et la base de données vers DeployVera", "Toutes les données peuvent être transférées avec pg_dump ; l’application et la base tournent sur le même réseau privé."],
    ["Vos politiques de sécurité au niveau des lignes (RLS) utilisent auth.uid()", "Ne migrez pas la base de données", "Ces politiques dépendent du schéma Supabase Auth et ne fonctionneront pas sans lui."],
  ],
  stepsHeading: "Les étapes de la migration",
  stepsIntro: "Les étapes 1 à 3 valent pour les deux approches. Les étapes 4 à 7 ne sont nécessaires que si vous migrez aussi les données Postgres.",
  steps: [
    { title: "Rendre l’application déployable avec Docker", body: "Vérifiez qu’elle démarre avec sa commande de production et qu’elle écoute sur 0.0.0.0, sur le port indiqué par la variable d’environnement PORT. Ajoutez un Dockerfile ou utilisez une méthode de build automatique prise en charge." },
    { title: "Connecter le dépôt GitHub et déployer", body: "Dans le panneau, choisissez le dépôt et la branche, saisissez le port, définissez les variables d’environnement (y compris l’URL et les clés Supabase ; gardez-les hors du dépôt) et suivez les journaux de build. Si vous utilisez Auth, Storage ou Realtime, vous pouvez vous arrêter ici : l’application tourne sur DeployVera et Supabase reste en place." },
    { title: "Si vous migrez aussi Postgres, couper d’abord les écritures", body: "Les données ne doivent pas changer pendant l’export. Prévoyez une fenêtre de maintenance et laissez l’ancienne application en lecture seule ou arrêtée. Ne supprimez pas le projet Supabase avant d’avoir vérifié la migration." },
    { title: "Exporter la base depuis Supabase", body: "Utilisez la chaîne de connexion directe de Supabase ; si votre réseau ne prend pas en charge IPv6, vous pouvez utiliser la chaîne du session pooler de Supabase. Pour n’exporter que votre propre schéma, excluez les schémas gérés par Supabase, comme auth et storage.", code: "pg_dump \"$SUPABASE_DB_URL\" \\\n  --format=custom --no-owner --no-privileges \\\n  --schema=public --file=app.dump" },
    { title: "Créer PostgreSQL sur DeployVera", body: "Sur la page Bases de données du panneau, créez un PostgreSQL sur le service auquel votre application est rattachée. Récupérez dans le panneau le point de terminaison privé et les identifiants de la base. Chaque service peut avoir 3 bases managées ; la limite affichée dans le panneau fait foi." },
    { title: "Importer le dump", body: "Ne présumez pas que le point de terminaison privé est joignable depuis Internet. Si vous disposez d’un chemin réseau direct, utilisez pg_restore ; sinon, ouvrez un ticket de support et demandez un import assisté par un opérateur (le forfait Migration couvre une base de données). Un dump SQL simple, comme la sauvegarde du tableau de bord Supabase, peut aussi être chargé avec psql -f. Les extensions propres à Supabase ne suivent pas automatiquement ; demandez au support lesquelles sont disponibles.", code: "pg_restore --no-owner --no-privileges \\\n  --dbname \"$DATABASE_URL\" app.dump" },
    { title: "Basculer DATABASE_URL et vérifier", body: "Remplacez DATABASE_URL dans l’environnement d’exécution de l’application par la base DeployVera, puis redéployez. Comparez le nombre de lignes, les requêtes critiques et les journaux de l’application avec l’ancienne base. Gardez le projet Supabase jusqu’à ce que tout soit vérifié." },
  ],
  notesHeading: "À savoir",
  notes: [
    "La sauvegarde du tableau de bord Supabase contient des commandes CREATE pour tous les schémas ; des erreurs « already exists » sont donc normales lors du chargement dans un nouveau projet. Les Edge Functions, les réglages Auth et Realtime, les extensions et les réplicas en lecture ne sont pas inclus dans cette sauvegarde ; pour Storage, seules les métadonnées des fichiers s’y trouvent, et les objets eux-mêmes doivent être déplacés séparément.",
    "Dans le panneau DeployVera, PostgreSQL dispose d’une sauvegarde quotidienne planifiée, du téléchargement instantané d’une sauvegarde et de la restauration depuis un fichier ; toute sauvegarde planifiée peut être restaurée depuis le panneau. Définissez toutefois une politique de sauvegarde indépendante pour les données critiques.",
    "pg_dump et pg_restore sont des outils PostgreSQL standard ; adaptez les options à votre schéma.",
  ],
  sourcesLabel: "Sources", retrieved: "consulté le",
  sources: [src.supabaseRestore],
  related: [{ to: "/fr/vercel-alternative", label: "Alternative à Vercel" }, { to: "/fr/netlify-alternative", label: "Alternative à Netlify" }, { to: "/docs/en/backups", label: "Sauvegardes et exports" }, { to: "/docs/en/plans-and-databases", label: "Forfaits et PostgreSQL" }],
  faqHeading: "Questions fréquentes sur la migration depuis Supabase",
  faq: [
    ["DeployVera remplace-t-il Supabase ?", "Non. Supabase est un ensemble composé de Postgres, Auth, Storage, Realtime et Edge Functions. DeployVera propose un runtime d’application et un PostgreSQL managé. Vous pouvez continuer à utiliser Supabase pour Auth, Storage et Realtime."],
    ["Puis-je migrer l’application vers DeployVera en laissant Supabase tel quel ?", "Oui. Votre application se connecte à Supabase à son adresse habituelle ; définissez l’URL et les clés Supabase comme variables d’environnement. Vous n’avez pas à migrer la base de données."],
    ["Comment migrer les données Postgres ?", "Exportez un dump depuis Supabase avec pg_dump, puis chargez-le avec pg_restore dans le PostgreSQL que vous créez sur DeployVera. Comme le point de terminaison privé n’est pas forcément joignable depuis Internet, l’import se fait souvent avec l’aide du support."],
    ["Mes utilisateurs Supabase Auth sont-ils migrés ?", "Non. Les sessions utilisateur et le schéma Auth ne sont pas transférés vers DeployVera. Si vous utilisez Auth, gardez Supabase pour cela."],
    ["Y a-t-il un SLA pour la base de données ?", "Non. Aucun SLA n’est proposé."],
  ],
  ctaHeading: "Essayez d’abord l’application avec l’offre gratuite.",
  ctaBody: "Publiez l’application sur DeployVera sans toucher à Supabase ; vous déciderez plus tard pour la base de données.",
  ctaButton: "Créer un compte gratuit",
};

const claudeCode: GuideCopy = {
  title: "Déployer avec Claude Code et Cursor : serveur MCP — DeployVera",
  description: "Déployez depuis Claude Code ou Cursor : MCP en une commande, échecs de build expliqués, rollback validé dans le navigateur. Commencez gratuitement, sans carte bancaire.",
  eyebrow: "DeployVera · Déployer depuis des agents IA",
  heading: "Déployer avec Claude Code et Cursor grâce au serveur MCP hébergé",
  intro: "DeployVera exploite un serveur MCP hébergé. Une fois votre code poussé, demandez à l’agent de Claude Code ou de Cursor de déployer le projet : il lance le déploiement, attend la fin du build et, en cas d’échec, en explique la cause. Les actions risquées, comme un rollback, attendent toujours votre validation dans le navigateur.",
  author: AUTHOR_FR, reviewed: "Dernière révision", pricing: "Voir les forfaits",
  blocks: [
    { heading: "Ce que l’agent peut faire", tone: "fit", items: [
      "Lister vos projets et vos bases de données et lire leur état.",
      "Lancer le déploiement d’un projet connecté, attendre le build jusqu’à 120 secondes et annuler un build.",
      "Lire les journaux de build et d’exécution, et expliquer pourquoi un build a échoué.",
      "Lister les noms des variables d’environnement et écrire de nouvelles valeurs.",
      "Avec votre validation, créer un projet à partir d’un dépôt Git connecté, dans un forfait dont vous disposez déjà et qui comporte un emplacement d’application libre.",
      "Vous fournir les enregistrements DNS nécessaires à un domaine personnalisé (sans validation), puis rattacher ou détacher le domaine une fois le DNS vérifié (avec votre validation), et en consulter l’état.",
    ] },
    { heading: "Ce que l’agent ne peut pas faire", tone: "limit", items: [
      "Acheter ou modifier des forfaits, effectuer des paiements, modifier la facturation ou les paramètres du compte, ni utiliser les fonctions d’administration.",
      "Lire la valeur des variables d’environnement ; il n’en voit que les noms.",
      "Effectuer un rollback, supprimer ou remplacer une variable d’environnement, créer un projet ou rattacher ou détacher un domaine sans votre validation.",
    ] },
  ],
  stepsHeading: "Installation : connexion en deux minutes",
  stepsIntro: "L’URL du serveur est la même pour tout le monde. La connexion passe par OAuth dans le navigateur ; pour les clients sans flux navigateur, vous pouvez créer un jeton personnel dans le panneau.",
  steps: [
    { title: "Préparer le projet", body: "L’agent déploie des projets existants et, avec votre validation, peut aussi en créer un nouveau. La commande d’un forfait reste dans le panneau ; l’offre gratuite ne demande pas de carte bancaire." },
    { title: "L’ajouter à Claude Code", body: "Exécutez cette commande une seule fois dans un terminal. Le premier appel d’outil ouvre une fenêtre de navigateur pour la connexion.", code: `claude mcp add --transport http deployvera ${URL}` },
    { title: "Ou l’ajouter à Cursor", body: `Lien d’installation en un clic : ${CURSOR_LINK} . Pour l’ajouter à la main, placez ceci dans ~/.cursor/mcp.json.`, code: CURSOR_JSON },
    { title: "Se connecter et choisir les permissions", body: "Sur l’écran DeployVera qui s’ouvre, choisissez les permissions à accorder : read, deploy et env (variables d’environnement). Si vous préférez un jeton, créez-le dans le panneau sous Settings > AI agent access ; il commence par dvp_ et n’est affiché qu’une seule fois." },
    { title: "Demander à l’agent de déployer", body: "Par exemple : « déploie le projet api et préviens-moi quand le build est terminé ». L’agent lance le déploiement et suit le build." },
  ],
  transcriptHeading: "Exemple de conversation",
  transcriptIntro: "Cette conversation est illustrative : les noms d’outils sont réels, le nom du projet et les sorties sont inventés.",
  transcript: [
    ["Vous", "Déploie le projet api et préviens-moi quand le build est terminé."],
    ["Agent", "[deploy] Déploiement lancé. [get_build, wait_seconds=120] Le build a échoué."],
    ["Vous", "Pourquoi a-t-il échoué ?"],
    ["Agent", "[explain_build_failure, get_build_logs] À l’étape d’installation des dépendances, le fichier de verrouillage ne correspond pas à package.json. Mettez le lockfile à jour et poussez à nouveau."],
    ["Vous", "C’est corrigé et poussé, redéploie."],
    ["Agent", "[deploy] [get_build, wait_seconds=120] Le build est terminé et la nouvelle version est en ligne."],
    ["Vous", "La nouvelle version génère des erreurs, reviens à la précédente."],
    ["Agent", "[rollback] Un rollback nécessite votre validation. Ouvrez ce lien dans votre navigateur et validez : deployvera.com/approve/… Dites-moi quand c’est fait."],
    ["Vous", "Validé."],
    ["Agent", "[rollback, with approval_id] Retour à la version précédente effectué."],
  ],
  notesHeading: "Modèle de sécurité",
  notes: [
    "L’agent agit toujours avec les permissions du compte connecté, et chaque action est vérifiée par rapport à la propriété du projet, comme dans le panneau.",
    "Le rollback, la suppression ou le remplacement d’une variable d’environnement, la création d’un projet et le rattachement ou le détachement d’un domaine exigent toujours une validation dans le navigateur. Elle se donne avec le mot de passe du compte et un code à deux facteurs, expire au bout de 10 minutes et ne couvre qu’une seule action.",
    "Un jeton ou une connexion peut aussi être configuré pour exiger une validation à chaque déploiement.",
    "Les requêtes sont limitées à 120 par minute. Les jetons durent 30, 90 ou 365 jours et peuvent être révoqués à tout moment.",
    "L’agent peut tout de même lancer des déploiements dans le périmètre des scopes accordés : n’accordez que le nécessaire et activez la validation à chaque déploiement pour les projets de production.",
  ],
  sourcesLabel: "", retrieved: "", sources: [],
  related: [
    { to: "/docs/fr/mcp", label: "Article technique sur MCP" },
    { to: "/fr/vercel-alternative", label: "Alternative à Vercel" },
    { to: "/fr/netlify-alternative", label: "Alternative à Netlify" },
  ],
  faqHeading: "Questions fréquentes",
  faq: [
    ["Puis-je déployer une application depuis Claude Code ?", "Oui. Ajoutez le serveur MCP DeployVera à Claude Code avec une seule commande ; l’agent liste vos projets, lance les déploiements, attend le build et lit les journaux. La création d’un nouveau projet exige votre validation dans le navigateur."],
    ["Est-ce que cela fonctionne aussi avec Cursor ?", "Oui. Utilisez le lien d’installation en un clic ou ajoutez l’URL du serveur dans ~/.cursor/mcp.json. Les étapes pour VS Code et Codex figurent dans l’article technique."],
    ["L’agent peut-il tout faire dans mon compte ?", "Non. L’achat ou la modification de forfaits, les paiements, la facturation, les paramètres du compte et les fonctions d’administration lui sont fermés. La valeur des variables d’environnement ne lui est jamais montrée. Le rollback, la suppression ou le remplacement d’une variable d’environnement, la création d’un projet et le rattachement ou le détachement d’un domaine exigent toujours votre validation."],
    ["Comment fonctionne la validation ?", "Au lieu d’agir, l’outil renvoie un lien de validation. Vous l’ouvrez dans le navigateur et confirmez avec le mot de passe de votre compte et votre code à deux facteurs. La validation expire au bout de 10 minutes et ne sert qu’une fois. L’agent ne peut pas valider seul."],
    ["Faut-il utiliser OAuth ou un jeton ?", "OAuth suffit pour les clients capables d’ouvrir un navigateur. Pour les clients sans flux navigateur, créez dans le panneau un jeton personnel commençant par dvp_, sous Settings > AI agent access."],
    ["Puis-je essayer avec l’offre gratuite ?", "Oui, l’offre gratuite ne demande pas de carte bancaire ; Studio est payant dès le premier jour. Créez un projet dans le panneau, puis connectez l’agent. Les forfaits et prix actuels figurent dans le catalogue en direct."],
    ["Où le serveur est-il référencé ?", "Dans le registre MCP sous le nom com.deployvera/mcp, sur npm sous le nom deployvera-mcp, dans l’annuaire des connecteurs Claude et sur GitHub à l’adresse github.com/deployvera/deployvera-mcp."],
  ],
  ctaHeading: "Créez d’abord un projet gratuit, puis connectez l’agent",
  ctaBody: "Ouvrez un compte sans carte bancaire, connectez un dépôt Git et ajoutez le serveur MCP à Claude Code ou à Cursor.",
  ctaButton: "Commencer gratuitement",
};

const decision = {
  heading: "Choisir DeployVera ou Vercel",
  chooseDeployvera: { heading: "Choisissez DeployVera si", items: [
    "votre application est une API, un site web ou un worker basé sur un Dockerfile, qui doit tourner en continu, sans mise en veille ;",
    "vous voulez un forfait mensuel fixe avec CPU, RAM et disque visibles ;",
    "vous voulez PostgreSQL, MySQL, MongoDB ou Redis managés à côté de l’application ;",
    "vous voulez démarrer gratuitement, sans carte bancaire.",
  ] },
  chooseVercel: { heading: "Choisissez Vercel si", items: [
    "vous développez avec Next.js et utilisez les fonctionnalités de sa plateforme ;",
    "vous avez besoin de fonctions serverless ou edge, d’un CDN mondial ou de déploiements de prévisualisation au sein d’une équipe plus large.",
  ] },
  ourLimits: { heading: "Nos limites", items: [
    "les sauvegardes planifiées existent pour PostgreSQL, MySQL et MongoDB, le téléchargement et la restauration depuis un fichier uniquement pour PostgreSQL ;",
    "les fichiers Docker Compose ne sont pas exécutés tels quels ;",
    "aucun engagement de SLA.",
  ] },
  verifiedHeading: "Ce que nous avons vérifié sur Vercel",
  verifiedItems: [
    "Le runtime de conteneurs Docker de Vercel et les Daemons sont en bêta sur tous les forfaits.",
    "Les applications de conteneur HTTP s’exécutent comme des fonctions sur Fluid compute et descendent à zéro lorsqu’elles sont inactives (après 5 minutes en production).",
    "Les Daemons exécutent des workers toujours actifs en production uniquement : pas de mise à l’échelle automatique, pas de HTTP/TCP entrant et pas de disque local persistant.",
    "Le forfait Hobby est réservé à un usage personnel non commercial.",
  ],
  sourcesLabel: "Sources",
  retrieved: "consulté le",
  publisherUpdated: "Dernière mise à jour de Vercel",
  reviewedNote: "Vercel fait évoluer ses produits ; consultez sa documentation actuelle avant de décider.",
  faqHeading: "Réponses rapides avant de décider",
  faq: [
    ["Existe-t-il une offre gratuite ?", "Oui. Il existe une offre gratuite limitée (une application, pas de domaine personnalisé), sans carte bancaire. Studio, le forfait payant d’entrée, est payant dès le premier jour et facturé au mois ou à l’année."],
    ["Mon application se met-elle en veille quand elle est inactive ?", "Non. Les conteneurs tournent en continu. La mise en veille automatique et la mise à l’échelle à zéro ne sont pas utilisées ; un worker ou une API reste donc disponible entre les requêtes."],
    ["Puis-je exécuter mon docker-compose.yml tel quel ?", "Non. Les fichiers Compose ne sont pas exécutés tels quels. Vous découpez le projet en applications distinctes et en bases de données managées ; le guide de migration et le contrôle Compose gratuit, exécuté uniquement dans le navigateur, montrent à quoi correspond chaque service."],
    ["Quelles bases de données sont disponibles ?", "PostgreSQL, MySQL, MongoDB et Redis managés, avec un quota de bases de données distinct de celui des applications. La persistance de Redis sur disque n’est pas garantie : réservez-le au cache, aux sessions et aux files d’attente reconstructibles."],
    ["Comment fonctionnent les sauvegardes ?", "Pour PostgreSQL, MySQL et MongoDB, une sauvegarde automatique a lieu chaque jour et ne peut pas être désactivée (les 7 dernières sont conservées sur le serveur, sans copie hors serveur pour l’instant) ; PostgreSQL offre en plus le téléchargement instantané d’une sauvegarde et la restauration depuis un fichier. Toute sauvegarde planifiée peut être restaurée depuis le panneau."],
    ["Quelle est la tarification de DeployVera ?", "Les forfaits sont des formules mensuelles fixes qui indiquent CPU, RAM, stockage SSD et limites d’applications. Les prix actuels figurent dans le catalogue en direct de la page des forfaits."],
  ],
};

const list = {
  heading: "Alternatives à Vercel : laquelle choisir, et quand ?",
  lead: "Il n’existe pas de « meilleure alternative à Vercel » unique ; le bon choix dépend de ce que vous exécutez. Vous trouverez ci-dessous, pour chaque option, un résumé en une phrase du cas où la choisir, ainsi qu’un tableau sourcé. Les prix et les limites changent souvent : consultez les sources indiquées avant de décider.",
  items: [
    ["Netlify", "Vous développez un projet surtout front-end et voulez des déploiements de prévisualisation et des Functions. C’est l’expérience la plus proche de Vercel."],
    ["Render", "Vous voulez un service web, des workers et un Postgres managé depuis Git, au même endroit. Les services web gratuits se mettent en veille après 15 minutes sans trafic."],
    ["Railway", "Vous aimez la facturation à l’usage et une mise en place rapide d’un service avec sa base de données."],
    ["Fly.io", "Vous voulez un contrôle fin de vos conteneurs sur Machines, avec une facturation à l’usage."],
    ["Coolify (auto-hébergé)", "Vous êtes prêt à gérer votre propre serveur et voulez un panneau open source que vous hébergez vous-même."],
    ["DeployVera", "Votre application Docker sur GitHub doit tourner en continu et vous voulez un forfait mensuel en TRY, des limites CPU/RAM/SSD visibles et des déploiements gérés depuis un agent. Ce n’est pas adapté si vous avez besoin de fonctionnalités de Next.js propres à Vercel."],
  ],
  tableCaption: "Modèle d’exécution et de facturation des alternatives à Vercel",
  columns: ["Plateforme", "Modèle de facturation et d’exécution (sourcé)", "Convient bien pour"],
  rows: [
    { name: "Netlify", model: "Basé sur des crédits : Free 0 $ (300 crédits), Personal 9 $ (1 000 crédits), Pro 20 $ (3 000 crédits). Les déploiements en production, le calcul et la bande passante consomment des crédits.", bestWhen: "Front-ends, déploiements de prévisualisation, Functions", source: src.netlifyPricing.url },
    { name: "Render", model: "Un service web gratuit se met en veille après 15 minutes sans trafic ; le Postgres gratuit est limité dans le temps et est supprimé après son expiration et un délai de grâce.", bestWhen: "Services web et Postgres managé depuis Git", source: src.renderFree.url },
    { name: "Railway", model: "Crédit gratuit de 1 $/mois pour Free, Hobby à 5 $, Pro à 20 $ par espace de travail ; facturation à l’usage à la seconde. Prix en USD.", bestWhen: "Service et base de données facturés à l’usage", source: src.railwayPricing.url },
    { name: "Fly.io", model: "Pas de frais de plateforme mensuels, paiement à l’usage ; les Machines en cours d’exécution sont facturées à la seconde, pas de niveau gratuit.", bestWhen: "Contrôle fin sur Machines", source: src.flyPricing.url },
    { name: "Coolify", model: "Panneau open source sous licence Apache-2.0 que vous installez sur votre propre serveur ; seul un accès SSH à un serveur est nécessaire. L’exploitation du serveur vous incombe.", bestWhen: "Équipes capables d’exploiter leur propre serveur", source: src.coolify.url },
    { name: "DeployVera", model: "Forfait mensuel en TRY ; limites de CPU, de RAM, de SSD et d’applications affichées avant l’achat. Offre gratuite sans carte bancaire ; forfaits payants dès le premier jour.", bestWhen: "Applications Docker toujours actives, prix en TRY", source: "https://deployvera.com/docker" },
  ] as ListRow[],
  sourcesLabel: "Sources",
  retrievedWord: "consulté le",
  note: "Le tableau ne contient que des informations vérifiées sur les pages officielles ; chaque plateforme propose d’autres fonctionnalités et d’autres forfaits que ceux présentés ici.",
  links: { netlify: "Guide : alternative à Netlify", supabase: "Guide : migrer depuis Supabase", agent: "Guide : déployer depuis Claude Code" },
  agentHeading: "Déployer depuis des agents IA : Claude, Cursor et VS Code",
  agentIntro: "DeployVera dispose d’un serveur MCP hébergé. L’agent de Claude, Cursor ou VS Code peut lister vos projets, lancer un déploiement, lire les journaux de build et d’exécution, expliquer l’échec d’un build et gérer les variables d’environnement.",
  agentItems: [
    "URL du serveur : mcp.deployvera.com/mcp (Streamable HTTP). Il est référencé dans l’annuaire de Claude.",
    "Le listage des variables d’environnement ne renvoie que les clés ; les valeurs ne sont jamais communiquées.",
    "Le rollback, la suppression ou le remplacement d’une variable d’environnement, la création d’un projet et le rattachement ou le détachement d’un domaine exigent toujours votre validation dans le navigateur ; l’agent ne peut pas valider à votre place. Vous pouvez aussi exiger une validation à chaque déploiement.",
    "Les demandes de validation expirent au bout de 10 minutes et chacune ne couvre qu’une seule action.",
  ],
  repoLabel: "Dépôt GitHub et étapes d’installation",
  docsLabel: "Référence technique pour les assistants IA",
  faq: [
    ["Comment migrer de Vercel vers DeployVera ?", "Vérifiez d’abord si l’application dépend de Functions ou d’API de plateforme propres à Vercel. S’il s’agit d’une application HTTP basée sur un Dockerfile, connectez le dépôt GitHub, choisissez le port et la branche, définissez les variables d’environnement dans le panneau et suivez les journaux du premier build. Faites pointer votre domaine vers l’enregistrement DNS indiqué par le panneau. Le forfait Migration peut réaliser ces étapes à votre place."],
    ["Existe-t-il une alternative à Vercel payable en livres turques ?", "DeployVera affiche ses forfaits en TRY et propose une offre gratuite sans carte bancaire ; les montants actuels figurent dans le catalogue en direct. Les autres pages de tarifs que nous avons consultées (Railway, Netlify) sont en USD ; consultez la page concernée pour une éventuelle option en TRY."],
    ["Comment déployer une application Next.js en dehors de Vercel ?", "Vous pouvez exécuter Next.js comme un serveur Node.js et le packager avec un Dockerfile ; sur DeployVera, il tourne alors comme un conteneur toujours actif. Les fonctionnalités propres à Vercel (fonctions edge, CDN mondial, déploiements de prévisualisation) deviennent votre responsabilité ou ne sont pas disponibles ; si elles comptent pour vous, Vercel ou Netlify peut mieux convenir."],
    ["Existe-t-il une alternative gratuite à Vercel ?", "Le forfait Free de Netlify est plafonné à 300 crédits, le service web gratuit de Render se met en veille quand il est inactif et le forfait Free de Railway offre 1 $ de crédit par mois. L’offre gratuite de DeployVera ne demande pas de carte bancaire (une application, pas de domaine personnalisé), et les forfaits payants ne se mettent pas en veille."],
    ["Puis-je déployer une application avec Claude ou Cursor ?", "Oui. Ajoutez le serveur MCP DeployVera à Claude, Cursor ou VS Code : l’agent peut lancer des déploiements, lire les journaux et gérer les variables d’environnement. Les actions risquées, comme le rollback et la suppression ou le remplacement d’une variable d’environnement, attendent votre validation dans le navigateur."],
  ],
};

const mcpDoc: DocPage = {
  slug: "mcp",
  title: "Déployer depuis des agents IA (MCP)",
  summary: "Utiliser le serveur MCP hébergé de DeployVera depuis Claude Code, Cursor, VS Code ou Codex : installation, connexion, permissions, validations et limites.",
  sections: [
    {
      id: "what",
      title: "De quoi s’agit-il",
      body: [
        "DeployVera exploite un serveur MCP (Model Context Protocol) hébergé à l’adresse https://mcp.deployvera.com/mcp (Streamable HTTP). Un agent IA de Claude Code, Cursor, VS Code ou Codex qui y est connecté peut lister les projets du compte connecté, lancer un déploiement, attendre le build, lire les journaux de build et d’exécution, expliquer l’échec d’un build, effectuer un rollback et gérer les variables d’environnement.",
        "L’agent agit avec les permissions du compte ou du jeton qui s’est connecté, jamais davantage. L’achat ou la modification de forfaits, les paiements, la facturation, les paramètres du compte et l’administration ne sont pas accessibles à l’agent et restent dans le panneau client. Le serveur est référencé sous le nom `com.deployvera/mcp` dans le registre MCP, sous le nom `deployvera-mcp` sur npm, dans l’annuaire des connecteurs Claude (https://claude.ai/directory/connectors/deployvera) et sur GitHub (https://github.com/deployvera/deployvera-mcp). L’agent peut créer un projet dans un forfait dont vous disposez déjà, s’il comporte un emplacement d’application libre, puis le déployer ; la création d’un projet exige toujours votre validation, et la commande d’un forfait reste dans le panneau.",
      ],
    },
    {
      id: "claude-code",
      title: "Installation : Claude Code",
      body: [
        "Exécutez cette commande une seule fois dans un terminal. Le premier appel d’outil ouvre une fenêtre de navigateur pour la connexion (OAuth).",
      ],
      code: "claude mcp add --transport http deployvera https://mcp.deployvera.com/mcp",
    },
    {
      id: "cursor",
      title: "Installation : Cursor",
      body: [
        "Installation en un clic : https://cursor.com/install-mcp?name=deployvera&config=eyJ1cmwiOiJodHRwczovL21jcC5kZXBsb3l2ZXJhLmNvbS9tY3AifQ%3D%3D",
        "Ou ajoutez le serveur à la main dans `~/.cursor/mcp.json` :",
      ],
      code: "{\n  \"mcpServers\": {\n    \"deployvera\": {\n      \"url\": \"https://mcp.deployvera.com/mcp\"\n    }\n  }\n}",
    },
    {
      id: "vscode",
      title: "Installation : VS Code",
      body: [
        "Ajoutez le serveur à la configuration MCP de VS Code (`mcp.json`) :",
      ],
      code: "{\n  \"servers\": {\n    \"deployvera\": {\n      \"type\": \"http\",\n      \"url\": \"https://mcp.deployvera.com/mcp\"\n    }\n  }\n}",
    },
    {
      id: "codex",
      title: "Installation : Codex",
      body: [
        "Ajoutez le serveur à `~/.codex/config.toml` et exportez le jeton personnel (voir la section suivante) dans la variable d’environnement indiquée ci-dessous :",
      ],
      code: "[mcp_servers.deployvera]\nurl = \"https://mcp.deployvera.com/mcp\"\nbearer_token_env_var = \"DEPLOYVERA_TOKEN\"",
    },
    {
      id: "stdio",
      title: "Installation : client stdio",
      body: [
        "Les clients qui ne savent que lancer des processus locaux peuvent utiliser le paquet npm à la place de l’URL hébergée. La variable de jeton qu’il attend est décrite dans le README du dépôt.",
      ],
      code: "npx -y deployvera-mcp",
    },
    {
      id: "auth",
      title: "Connexion : OAuth dans le navigateur ou jeton personnel",
      body: [
        "L’OAuth dans le navigateur est le mode par défaut : le client ouvre un écran de connexion et de consentement DeployVera, et le propriétaire du compte choisit les permissions à accorder. Les applications connectées peuvent être déconnectées dans le panneau, sous Settings > AI agent access.",
        "Le jeton personnel est l’alternative pour les clients sans flux navigateur. Il se crée dans le panneau sous Settings > AI agent access, commence par `dvp_`, n’est affiché qu’une seule fois, porte un nom, un ensemble de permissions choisi et une durée de validité (30, 90 ou 365 jours), et peut être révoqué à tout moment ; un accès révoqué prend fin immédiatement. Un compte peut détenir au plus 10 jetons actifs. Envoyez-le sous la forme `Authorization: Bearer dvp_...`. Traitez-le comme un mot de passe et ne le versionnez jamais dans un dépôt.",
      ],
    },
    {
      id: "scopes",
      title: "Permissions (scopes)",
      body: [
        "Chaque jeton et chaque connexion OAuth porte un sous-ensemble de trois scopes.",
      ],
      items: [
        "`read` : toujours actif. Liste les projets, les bases de données, les builds, les journaux, les noms des variables d’environnement, vos propres services, les dépôts connectables et l’état des domaines.",
        "`deploy` : lancer un déploiement, annuler un build, effectuer un rollback, créer un projet et gérer un domaine personnalisé.",
        "`env` : écrire et supprimer des variables d’environnement. L’agent peut définir une valeur, mais ne peut jamais la relire.",
      ],
    },
    {
      id: "approvals",
      title: "Validations dans le navigateur",
      body: [
        "Cinq actions exigent toujours la validation du propriétaire du compte : `rollback`, `delete_env_var`, `create_project`, `set_domain` et `remove_domain`. L’outil renvoie un lien de validation au lieu d’agir. Le propriétaire l’ouvre (deployvera.com/approve), se connecte et confirme avec le mot de passe du compte et le code à deux facteurs. L’agent rappelle ensuite le même outil avec l’identifiant de validation. Une validation expire au bout de 10 minutes et ne vaut que pour une seule action ; l’agent ne peut pas valider seul, et `check_approval` se contente d’indiquer l’état. `set_env_vars` exige aussi une validation lorsqu’il remplace une variable existante.",
        "Un jeton ou une connexion peut aussi être configuré pour exiger une validation à chaque déploiement. Il s’agit d’une option propre à chaque jeton ou à chaque connexion, dans Settings > AI agent access.",
      ],
    },
    {
      id: "tools",
      title: "Outils",
      body: [
        "Le serveur expose 21 outils.",
      ],
      items: [
        "`list_projects`, `get_project` : les projets et leur état actuel.",
        "`list_databases`, `get_database_logs` : les bases de données managées et leurs journaux.",
        "`deploy` : lancer le déploiement d’un projet connecté. Nécessite le scope `deploy`.",
        "`get_build` : état du build ; `wait_seconds` (0 à 120) fait attendre l’appel jusqu’à la fin du build.",
        "`get_build_logs` : journaux de build ou d’exécution.",
        "`explain_build_failure` : une courte explication de la cause de l’échec d’un build.",
        "`cancel_build` : arrêter un build en cours.",
        "`rollback` : revenir à une version antérieure. Exige toujours une validation.",
        "`list_env_vars` : uniquement les noms, jamais les valeurs.",
        "`set_env_vars` : écrire des variables. Nécessite le scope `env`.",
        "`delete_env_var` : supprimer une variable. Exige toujours une validation.",
        "`check_approval` : état d’une validation en attente.",
        "`list_services` : vos propres services, avec leur forfait, leur état et leurs emplacements d’application libres. Les services partagés n’en font pas partie.",
        "`list_repositories` : les dépôts à partir desquels vous pouvez déployer, dans les comptes GitHub ou GitLab connectés (et Gitea lorsqu’il est activé). Aucun jeton n’est renvoyé.",
        "`create_project` : créer un projet dans l’un de vos propres services à partir d’un dépôt Git. Exige toujours une validation et ne fonctionne que si le service dispose d’un emplacement d’application libre ; il ne commande ni ne modifie jamais un forfait.",
        "`start_domain_verification` : renvoie les enregistrements DNS à créer pour un domaine personnalisé. Il ne modifie aucun routage et n’exige aucune validation.",
        "`set_domain` : rattacher le domaine personnalisé une fois le DNS vérifié. Exige toujours une validation.",
        "`remove_domain` : détacher le domaine personnalisé. Exige toujours une validation.",
        "`check_domain` : indique si un domaine est rattaché et si chaque nom pointe actuellement vers le projet.",
      ],
    },
    {
      id: "limits",
      title: "Limites de sécurité",
      body: [
        "L’agent ne peut pas acheter ni modifier de forfaits, effectuer de paiements, modifier la facturation ou les paramètres du compte, ni utiliser une fonction d’administration. Les valeurs des variables d’environnement ne sont jamais renvoyées à l’agent. Les requêtes sont limitées à 120 par minute. Chaque action s’exécute sous le compte connecté et est vérifiée par rapport à la propriété du projet, exactement comme dans le panneau.",
        "Un agent connecté peut tout de même lancer des déploiements dans le périmètre des scopes accordés. N’accordez que les scopes nécessaires, privilégiez des durées de validité courtes, activez la validation à chaque déploiement pour les projets de production et révoquez les jetons qui ne servent plus.",
      ],
    },
    {
      id: "workflow",
      title: "Workflow type",
      body: [
        "Une fois le code poussé, demandez à l’agent de déployer le projet. Il appelle `deploy`, puis `get_build` avec `wait_seconds` réglé sur 120. Si le build échoue, il appelle `explain_build_failure` et `get_build_logs`. Un rollback n’est proposé que sur demande et attend la validation dans le navigateur. Les erreurs de build courantes et leurs corrections sont décrites dans /docs/en/build-errors. Un court pas-à-pas avec des exemples de prompts est disponible à l’adresse https://deployvera.com/fr/deploy-from-claude-code.",
      ],
    },
  ],
};

export const guidesFr: { netlify: GuideCopy; supabase: GuideCopy; claudeCode: GuideCopy; decision: DecisionCopy; list: ListCopy; mcpDoc: DocPage } = {
  netlify,
  supabase,
  claudeCode,
  decision: decision as unknown as DecisionCopy,
  list: list as unknown as ListCopy,
  mcpDoc,
};
