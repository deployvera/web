import { VERIFIED_AT } from './content';
import { bestFor, comparedTo, notBestFor } from './comparisons';
export const platformFacts = {
  schemaVersion: 1,
  reviewedAt: VERIFIED_AT,
  dateModified: VERIFIED_AT,
  documentation: 'https://deployvera.com/docs',
  catalog: 'https://api.deployvera.com/api/plans',
  bestFor,
  notBestFor,
  comparedTo,
  runtime: { kind:'docker-containers', automaticIdleSleep:false, scaleToZero:false },
  billing: {
    apiHosting:'Uses one application slot and the service resource pool; no separate API-hosting product.',
    resourcesSharedWithinService:true,
    authoritativePrices:'Live catalog and pre-payment invoice; no price in this document is a checkout quote.',
  },
  postgresql: {
    attachedTo:'active container service',
    separateSubscriptionCreated:false,
    quota:'Separate database quota; public-installation default 3 per service. Use the account-scoped limit.',
    publicInternetEndpointGuaranteed:false,
    resources:'Shares the parent service CPU, RAM and disk pool.',
  },
  managedDatabases: { engines:['postgresql','mysql','mongodb','redis'], separateQuotaFromApplications:true, redisPersistenceGuaranteed:false },
  // Default state. Restricted Compose (server flag COMPOSE_DEPLOYMENTS_ENABLED, default off) is described in /docs/en/compose-migration; flip this fact only when the flag is switched on in production.
  dockerCompose: { selfServiceSupported:false, reason:'User-supplied Compose files can request privileged containers, host networking or host mounts; not safe on a multi-tenant server.', alternative:'Split services into separate applications and managed databases in one service; see /docs/en/compose-migration.' },
  persistence: {
    containerWritableLayer:'ephemeral',
    persistentMounts:'Retained across normal application redeployment when correctly configured.',
    managedDatabase:'Separate from the application container; application redeployment does not reset it.',
    deletion:'Database/service deletion may remove data and volumes; not equivalent to redeployment.',
  },
  backups: {
    platformOperationalBackups:'Scheduled local backups and encrypted off-site copies.',
    perCustomerDatabaseRestoreGuarantee:false,
  },
  publicApi: [{method:'GET',url:'https://api.deployvera.com/api/plans',purpose:'Current public product catalog.'}],
} as const;
