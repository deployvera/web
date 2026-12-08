import { COMPANY as C } from "../documents";
import { s } from "./section";
export default {
 "terms-of-service": [
  s("1. Parties et objet", [
   `Le présent contrat est conclu par voie électronique entre ${C.legalName} (« ${C.brand} », le « Prestataire ») et la personne physique ou morale utilisant les services (le « Client »).`,
   "Le contrat définit les conditions de fourniture de services d’hébergement, de serveurs, de noms de domaine et de services accessoires associés."]),
  s("2. Étendue du service", [
   "Le Prestataire met à la disposition du Client les ressources prévues dans l’offre choisie (disque, trafic, processeur et mémoire).",
   "Le contenu des offres et les limites techniques sont ceux publiés sur le site au moment de la commande. Le Prestataire se réserve le droit de modifier l’infrastructure pour améliorer la qualité du service."]),
  s("3. Obligations du Client", undefined, [
   "Préserver la confidentialité des informations du compte et signaler immédiatement tout accès non autorisé.",
   "Respecter la législation applicable, les droits des tiers et la Politique d’utilisation acceptable.",
   "Assumer personnellement la responsabilité des contenus hébergés et de la sécurité des applications et extensions.",
   "Veiller à l’exactitude et à la mise à jour des informations fournies lors de l’inscription.",
   "Avant une commande payante, fournir des informations exactes et à jour sur le client, ses coordonnées, son adresse et son identité/sa fiscalité, demandées pour les contrôles applicables de facturation et de sécurité du compte."]),
  s("4. Tarification et renouvellement", [
   "Les frais de service sont perçus à l’avance pour la période indiquée lors de la commande (mensuelle ou annuelle).",
   "Les frais de renouvellement suivent les prix catalogue en vigueur à la date du renouvellement. Le service peut être suspendu en cas de non-paiement.",
   "Le numéro d’identité national turc et les informations de paiement ne sont pas obligatoires pour démarrer un essai gratuit. Pour les commandes payantes, un numéro d’identité national turc, un numéro fiscal ou des informations d’identité étrangère/de passeport peuvent être demandés selon le type de client et les règles fiscales/de facturation applicables."]),
  s("5. Suspension et résiliation", [
   "Le service peut être suspendu ou le contrat résilié en cas de contenu illicite, d’utilisation menaçant la sécurité du système ou de manquement aux obligations de paiement.",
   "Le Client peut résilier son service à tout moment dans le panneau. Les conditions de remboursement figurent dans la Politique d’annulation et de remboursement."]),
  s("6. Limitation de responsabilité", [
   "La responsabilité du Prestataire est limitée au montant payé pour le service concerné au titre de la dernière période de facturation, soit une (1) période.",
   "Les demandes résultant de dommages indirects, de pertes de bénéfices et de pertes de données sont exclues. Le Client doit effectuer ses propres sauvegardes."]),
  s("7. Règlement des litiges", ["Le droit turc s’applique, sous réserve des règles impératives de compétence en matière de consommation ; les tribunaux et offices d’exécution d’Antalya sont compétents pour les litiges."]),
 ],
 "privacy-policy": [
  s("1. Données collectées", undefined, [
   "Données de compte et de contact : prénom, nom, email et numéro de téléphone facultatif.",
   "Données des services payants : type de client, adresse de facturation et, lorsque cela s’applique, numéro d’identité national turc, numéro fiscal ou informations d’identité étrangère/de passeport.",
   "Données de transaction : historique des commandes et paiements, factures, demandes d’assistance, interventions administratives et événements de sécurité.",
   "Données techniques : adresse IP, informations de session et de navigateur, journaux d’accès, de déploiement, de compilation et d’activité des applications.",
   "Le numéro d’identité national turc et les informations de paiement ne sont pas obligatoires pour démarrer un essai gratuit."]),
  s("2. Finalités du traitement", [
   "Les données de compte et de transaction sont traitées pour mettre en place et fournir le service, assurer l’assistance, gérer les paiements et factures des commandes payantes, déterminer le type de client et remplir les obligations fiscales/comptables.",
   "Les informations d’identité/fiscales sont traitées lorsque le type de client et la législation applicable l’exigent et pour des contrôles proportionnés de sécurité du compte et des paiements ; elles ne sont pas présumées obligatoires sans condition pour toute facture à un consommateur final.",
   "Les journaux IP, de session, d’accès, de déploiement et de compilation servent à protéger le système et les autres utilisateurs, prévenir les abus et la fraude, examiner les incidents de sécurité et répondre aux demandes juridiques."]),
  s("3. Durée de conservation", ["Les données sont conservées pendant la durée nécessaire à leur finalité et pendant les délais légaux de prescription/conservation applicables. Les pièces financières et comptables suivent les durées légales ; les journaux de sécurité et d’accès suivent le calendrier de conservation de sécurité défini. À l’échéance, les données sont supprimées, détruites ou anonymisées.", "L’historique des IP conservé pour la sécurité du compte est gardé 12 mois à compter de la dernière vue."]),
  s("4. Partage avec des tiers", [
   "Les données peuvent être partagées avec les établissements de paiement, conseillers fiscaux/prestataires comptables, bureaux d’enregistrement de domaines, centres de données et fournisseurs d’infrastructure technique, uniquement dans la mesure nécessaire au service concerné.",
   "Les informations d’identité et de transaction, y compris le numéro d’identité national turc, peuvent être transmises aux tribunaux, parquets, forces de l’ordre ou autres organismes publics compétents sur demande ou décision écrite, vérifiée et conforme à la loi, uniquement dans son périmètre (voir Politique d’utilisation acceptable, article 4).", "Pour déterminer la localisation à partir des adresses IP, l’adresse IP publique peut être envoyée aux services tiers ipwho.is puis, en secours, ip-api.com (voir Politique relative aux cookies, section 5)."]),
  s("5. Mesures de sécurité", [
   "Les mesures comprennent TLS pendant le transfert ; le chiffrement applicatif AES-256-GCM des champs sensibles du profil comme le téléphone, l’adresse complète et les numéros d’identité/fiscaux ; une gestion des clés séparée des données ; un accès limité selon les rôles ; et des journaux d’événements de sécurité.",
   "Les numéros d’identité ne s’affichent pas en clair sur les écrans ordinaires des utilisateurs ou administrateurs. Si un déchiffrement est nécessaire dans un processus autorisé, l’accès est limité à sa finalité et à son périmètre et fait l’objet d’une trace d’audit. Les droits d’accès de la personne concernée au titre de la KVKK sont préservés."]),
  s("6. Contact", [`Pour toute question de confidentialité, écrivez à ${C.email}.`]),
 ],
 "kvkk-notice": [
  s("1. Responsable du traitement", [`Le responsable du traitement est ${C.legalName} (MERSIS : constitution de l’entreprise et immatriculation fiscale en cours), à l’adresse ${C.address}.`]),
  s("2. Catégories de données et collecte", [
   "Les informations de compte et de contact sont recueillies électroniquement dans les formulaires d’inscription/de profil ; les informations de commande, de paiement et de facturation pendant l’achat ; les données IP, de session, d’accès, de déploiement et de compilation par les journaux automatiques du site, de l’API et de l’infrastructure d’hébergement.",
   "Le numéro d’identité national turc ou les informations étrangères équivalentes d’identité/fiscales ne sont pas obligatoires pour l’essai gratuit ; ils peuvent être demandés avant une commande payante selon le type de client, les obligations de facturation/fiscales applicables et des contrôles proportionnés de sécurité du compte/des paiements."]),
  s("3. Finalités et fondements juridiques", undefined, [
   "Création du compte et du service, exécution de la commande et assistance : nécessité pour la conclusion ou l’exécution d’un contrat (article 5/2-c).",
   "Création et conservation des factures et documents fiscaux et comptables : obligation légale du responsable du traitement (article 5/2-ç).",
   "Sécurité du système et prévention des abus et de la fraude à l’aide des journaux IP/de session/d’accès et des opérations techniques : intérêt légitime sous réserve des droits et libertés fondamentaux (article 5/2-f) et obligations légales applicables.",
   "Réponse aux autorités compétentes et aux litiges : obligation légale (article 5/2-ç) et constatation, exercice ou protection d’un droit (article 5/2-e).",
   "Consentement explicite pour les messages électroniques commerciaux (article 5/1).",
   "Consentement explicite pour la mesure des performances publicitaires et l’analyse comportementale (article 5/1)."]),
  s("4. Destinataires et finalités des transferts", ["Les données peuvent être transmises, en lien avec la finalité et de façon limitée, aux établissements de paiement pour encaisser les paiements, aux conseillers fiscaux/prestataires comptables pour les obligations financières, aux bureaux d’enregistrement/centres de données/prestataires techniques concernés pour les domaines et l’infrastructure, et aux organismes publics compétents au titre des obligations légales."]),
  s("5. Mesure publicitaire et profilage", [
   "Avec votre consentement explicite, votre navigation sur le site peut être analysée pour mesurer les résultats publicitaires et proposer un contenu plus pertinent.",
   "Cette analyse n’entraîne aucune décision automatisée produisant des effets juridiques ou vous affectant de manière significative ; elle ne modifie pas vos conditions de service, de prix ou d’assistance.",
   "Vous pouvez retirer votre consentement à tout moment. Le retrait n’affecte pas la licéité des traitements antérieurs, mais la mesure cesse ensuite."]),
  s("6. Transferts internationaux", ["Si un serveur situé hors de Türkiye est choisi, les données peuvent être transférées vers ce pays dans le cadre de l’article 9 de la KVKK, avec les garanties de sécurité nécessaires."]),
  s("7. Autorités publiques et accès autorisé", [
   "Les données d’identité et de transaction, dont le numéro d’identité national turc, ne sont pas affichées ouvertement dans les écrans ordinaires du panneau. Seules les personnes habilitées et compétentes peuvent les déchiffrer dans un processus limité et tracé pour répondre à une décision judiciaire vérifiée ou à une demande d’un parquet, des forces de l’ordre ou d’un organisme public compétent, remplir une obligation légale ou permettre à la personne concernée d’exercer un droit légal.",
   "Après vérification de l’habilitation et du périmètre de la demande officielle, seuls les éléments nécessaires sont transmis. Cette clause ne supprime pas les droits prévus à l’article 11 de la KVKK."]),
  s("8. Droits de la personne concernée (article 11)", undefined, [
   "Savoir si ses données personnelles sont traitées.",
   "Demander des informations sur les traitements effectués.",
   "Demander la rectification des données incomplètes ou inexactes.",
   "Demander l’effacement ou la destruction des données.",
   "S’opposer à un résultat défavorable issu d’une analyse exclusivement automatisée.",
   "Demander réparation d’un préjudice résultant d’un traitement illicite."]),
  s("9. Demandes", [`Adressez vos demandes à ${C.email} ou à notre adresse de courrier électronique enregistré (KEP), qui sera publiée après la constitution de l’entreprise. Les demandes sont traitées définitivement sous trente (30) jours au plus tard.`]),
 ],
 "distance-sales-agreement": [
  s("1. Informations sur le vendeur", undefined, [`Dénomination : ${C.legalName}`, `Adresse : ${C.address}`, `Centre fiscal / numéro : ${C.taxOffice} / constitution et immatriculation fiscale en cours`, `Email : ${C.email} — Téléphone : ${C.phone}`]),
  s("2. Service objet du contrat", ["Les services d’hébergement, de serveurs et de domaines indiqués dans le récapitulatif de commande constituent l’objet du contrat. Le prix du service, taxes comprises, est affiché sur la page de commande."]),
  s("3. Droit de rétractation", [
   "Selon l’article 15/1-ğ du règlement turc sur les contrats à distance, les services exécutés immédiatement par voie électronique ne bénéficient pas d’un droit de rétractation.",
   "La Politique d’annulation et de remboursement précise le délai de demande, le périmètre et les exceptions des remboursements proposés par DeployVera en complément des droits légaux."]),
  s("4. Délai d’exécution", ["Après validation du paiement, le service est généralement installé automatiquement en quelques minutes et les accès sont envoyés par email."]),
  s("5. Litiges", ["Le consommateur peut saisir les commissions d’arbitrage des consommateurs ou les tribunaux de la consommation dans les limites monétaires annoncées par le ministère du Commerce."]),
 ],
 "refund-policy": [
  s("1. Premier paiement de la première commande : remboursement intégral sous 30 jours", ["Si vous demandez un remboursement dans les 30 jours suivant la commande, le montant total du premier paiement de votre première commande d’hébergement Docker géré est reversé sur votre moyen de paiement. Une condition promotionnelle plus favorable indiquée dans le récapitulatif de commande s’applique à la place."]),
  s("2. Paiements suivants et résiliation de l’abonnement", ["Sauf résiliation de votre part, l’abonnement se renouvelle automatiquement à la fin de chaque période et votre carte enregistrée est débitée. Aucun remboursement n’est accordé pour le deuxième renouvellement et les suivants.", "Vous pouvez résilier votre abonnement à tout moment dans le panneau. La résiliation arrête le prochain renouvellement ; votre service reste disponible jusqu’à la fin de la période payée et est arrêté à cette date. Aucun frais supplémentaire n’est perçu si vous résiliez avant la date de renouvellement."]),
  s("3. Vos droits légaux sont réservés", ["Ces conditions ne limitent pas les droits légaux impératifs dont vous disposez en tant que consommateur (par exemple le droit de rétractation et les droits relatifs aux services défectueux). Un droit applicable de plein droit s’applique indépendamment de cette politique."]),
  s("4. Exclusions", undefined, ["Frais d’enregistrement et de renouvellement des domaines.", "Certificats SSL et licences tierces (cPanel, LiteSpeed, licences logicielles).", "Frais ponctuels comme l’installation et la migration.", "Comptes fermés pour non-respect de la politique d’utilisation."]),
  s("5. Procédure de remboursement", ["Les demandes sont envoyées par ticket d’assistance dans le panneau client. Les remboursements approuvés sont reversés sur le moyen de paiement initial sous 3 à 10 jours ouvrés."]),
 ],
 "delivery-and-provisioning": [
  s("1. Mode de livraison", ["DeployVera n’expédie aucun produit physique. L’hébergement acheté est mis à disposition électroniquement dans le compte client après validation du paiement et contrôles de sécurité."]),
  s("2. Délai de mise en service", ["Les offres Docker adaptées à l’installation automatique sont généralement préparées en quelques minutes après validation du paiement. Tout retard dû au fournisseur, au dépôt ou à l’infrastructure est affiché dans le panneau et communiqué au client."]),
  s("3. Livraison achevée", ["La livraison électronique est effectuée lorsque le service apparaît actif dans le panneau et que les informations d’accès/de déploiement sont affectées au compte. Le client peut signaler une installation incomplète ou incorrecte par ticket d’assistance."]),
  s("4. Annulation et remboursement", ["La Politique d’annulation et de remboursement précise le périmètre, les exceptions et la procédure de demande. Une fois approuvé, le remboursement est envoyé sur le moyen de paiement utilisé."]),
 ],
 "pre-information-form": [
  s("1. Prestataire", undefined, [`Dénomination : ${C.legalName}`, `Adresse : ${C.address}`, `Email : ${C.email}`, `Téléphone : ${C.phone}`, "Immatriculation : constitution de l’entreprise et immatriculation fiscale en cours."]),
  s("2. Service et prix total", ["Les caractéristiques essentielles du service, son prix périodique, la TVA et le montant total à payer sont affichés sur les écrans de commande et de paiement juste avant l’ordre de paiement. Le Client ne peut pas lancer le paiement sans consulter ce récapitulatif."]),
  s("3. Exécution, rétractation et remboursement", ["Avec l’accord explicite du Client, l’installation du service numérique commence immédiatement après validation du paiement. Le Contrat de vente à distance et la Politique d’annulation et de remboursement expliquent les droits de rétractation, exceptions et éventuelles possibilités supplémentaires de remboursement proposées par DeployVera."]),
  s("4. Demandes et réclamations", [`Le Client peut contacter l’assistance via le panneau ou ${C.email}. Les droits de saisine des commissions d’arbitrage et tribunaux de la consommation sont préservés pour les opérations de consommation.`]),
 ],
 "cookie-policy": [
  s("1. Qu’est-ce qu’un cookie ?", ["Les cookies sont de petits fichiers texte enregistrés sur votre appareil par les sites visités. Ils maintiennent les sessions et mémorisent les préférences."]),
  s("3. Mesure facultative", ["La mesure facultative commence uniquement après Accepter. Elle enregistre type d’action, résultat et durée de 25 étapes définies, dont l’interaction avec les suggestions de mise à niveau et les alertes de limite, l’ouverture, la finalisation ou la fermeture de la fenêtre de paiement, la résiliation et les clics répétés rapides (signe d’un blocage). Ni le bouton utilisé ni le texte saisi ne sont enregistrés, seulement l’étape, le résultat et la durée, éventuellement associés au compte connecté. Les formulaires, mots de passe et codes sources sont exclus. Cette version ne charge ni Google Analytics ni traceurs publicitaires.", "Si vous choisissez Accepter et que votre navigateur n’envoie pas de signal Do Not Track ou Global Privacy Control, une mesure interne du comportement des visiteurs peut aussi s’exécuter sur les pages publiques. Elle enregistre la page visitée, la source (hôte référent et balises de campagne), la position du clic en pourcentage de la page, la durée passée et la profondeur de défilement. L’adresse IP, l’identifiant utilisateur et le texte libre ne figurent pas dans ces enregistrements ; les pages du compte, de l’administration et de connexion ne sont pas mesurées. Ces événements sont supprimés après 90 jours."]),
  s("4. Préférences et conservation", ["Nécessaires seulement ou Refuser désactive la mesure facultative sans bloquer le panel. Le choix peut être modifié ou retiré dans les préférences du pied de page. Bloquer séparément les cookies de session nécessaires dans le navigateur peut empêcher la connexion. Se souvenir de moi est choisi séparément au login.", "Le choix reste dans localStorage sous deployvera_measurement_consent jusqu’à modification ou suppression. Avec accord, un identifiant de parcours est conservé dans sessionStorage avec une inactivité de30 minutes. Les événements de mesure de plus de180 jours sont régulièrement supprimés. Session, langue et thème sont séparés de cette mesure."]),
  s("5. Enregistrement des adresses IP pour la sécurité du compte", ["Cette section décrit un journal de sécurité côté serveur, et non un cookie ; il ne dépend pas de votre choix de mesure facultative.", "Pour la sécurité du compte et la prévention des abus, l’adresse IP utilisée lors de la connexion, de la session et de la réinitialisation du mot de passe est enregistrée et rattachée à votre compte, avec les dates de première et dernière vue et des informations sur le navigateur. La base juridique est l’intérêt légitime de DeployVera à protéger les comptes et le service. Les enregistrements sont conservés 12 mois à compter de la dernière vue, puis supprimés.", "Seuls les administrateurs autorisés peuvent accéder à ces enregistrements, et chaque accès est consigné dans le journal d’audit.", "Pour déterminer le pays, la ville et le fournisseur d’accès à partir d’une adresse IP, l’adresse IP publique peut être envoyée au service de localisation tiers ipwho.is et, s’il est indisponible, à ip-api.com. Seule l’adresse IP est transmise ; la requête vers ip-api.com utilise une connexion HTTP non chiffrée. Les résultats sont mis en cache. Ces prestataires appliquent leurs propres conditions et peuvent traiter les données hors de Türkiye."]),
 ],
 "sla": [
  s("1. Objectif de disponibilité", ["L’infrastructure réseau et serveur vise une disponibilité mensuelle de 99,9 %. Il ne s’agit ni d’un crédit de service ni d’une garantie de fonctionnement ininterrompu ; un SLA contraignant ne s’applique que s’il est proposé séparément et explicitement dans le récapitulatif de commande."]),
  s("2. Mesure", ["La disponibilité est évaluée chaque mois à partir des journaux serveur et des données de supervision des points d’accès aux services DeployVera. Les erreurs propres à l’application du Client ne sont pas incluses dans ce calcul."]),
  s("3. Exclusions", undefined, ["Plages de maintenance planifiée annoncées à l’avance.", "Interruptions dues à l’application du Client ou à une mauvaise configuration.", "Force majeure et attaques volumétriques visant le Client."]),
  s("4. Signalement", ["Les problèmes de disponibilité peuvent être signalés par ticket d’assistance. Sans programme de crédit de service défini séparément dans le récapitulatif de commande, aucun droit automatique à un crédit n’est créé ; les droits impératifs des consommateurs restent préservés."]),
 ],
 "acceptable-use": [
  s("1. Contenus et activités interdits", undefined, ["Héberger du contenu illicite ou portant atteinte au droit d’auteur.", "Envoyer des emails de masse non sollicités (spam).", "Héberger des logiciels malveillants, des pages d’hameçonnage ou une infrastructure de commande et contrôle.", "Effectuer des analyses ou attaques non autorisées contre des systèmes tiers.", "Miner des cryptomonnaies ou effectuer des usages similaires sollicitant fortement et continuellement le processeur.", "Héberger des services de proxy, de VPN ou de tunnel qui relaient du trafic (par exemple VLESS, VMess, Trojan, Shadowsocks, Hysteria ou des points de sortie VPN). Cela inclut les installations à utilisateur unique, protégées par mot de passe ou par clé, qui ne transportent que votre propre trafic. Les proxys inverses et passerelles d’API placés devant votre propre application (par exemple nginx, Caddy ou Traefik) ne sont pas concernés. Si une exception est nécessaire pour un usage légitime, obtenez l’accord écrit du support avant le déploiement ; chaque demande est examinée individuellement et l’accord peut être retiré."]),
  s("2. Utilisation des ressources", ["L’usage équitable s’applique aux offres mutualisées. Une consommation durablement élevée affectant les autres clients entraîne d’abord une information et, si nécessaire, une limitation du service."]),
  s("3. Signalement des violations", [`Signalez les violations à ${C.email}. Les signalements sont examinés sous 24 heures au plus tard.`]),
  s("4. Transmission d’identité en cas d’utilisation illicite", [
   "En cas de soupçon raisonnable d’utilisation à une fin interdite ici ou autrement illicite, les données de compte, IP/de session, d’accès, de déploiement, de compilation et d’activité des applications peuvent être préservées pour une enquête de sécurité et le service limité à titre préventif.",
   "Les informations d’identité du titulaire du compte (y compris, si disponibles, numéro d’identité national turc, identité/fiscalité étrangère, coordonnées et facturation) et les journaux associés ne sont transmis aux tribunaux, parquets, forces de l’ordre ou autres organismes publics compétents menant une enquête judiciaire ou administrative que dans la mesure nécessaire, sur demande ou décision écrite, vérifiée et conforme à la loi.",
   "Le numéro d’identité national turc n’étant pas obligatoire pendant l’essai gratuit, ces comptes sont examinés à partir des informations disponibles et des journaux techniques. En dehors des demandes officielles, les données ne sont pas partagées avec des tiers à des fins marketing."]),
 ],
};
