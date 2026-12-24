import { HostingApiError } from "./client";
import type { TranslationKey } from "../i18n/translations";

/**
 * API hatasını gösterilecek çeviri anahtarına çevirir.
 *
 * Sunucunun `status` metni İngilizce ve kullanıcıya gösterilmek için
 * yazılmadı; dallanmayı `code` alanı üzerinden yapıyoruz ki mesaj
 * metnini değiştirmek arayüzü bozmasın.
 */
export type ApiMessage = {
  key: TranslationKey;
  vars?: Record<string, string | number>;
  code?: string;
};

/** Proxy/ağ geçidi durumları: sunucu arkasında çalışan bir servis yok demektir. */
const GATEWAY_UNAVAILABLE_STATUSES = [502, 503, 504];
const SERVICE_UNAVAILABLE_CODE = "SERVICE_UNAVAILABLE";

export function apiMessage(error: unknown): ApiMessage {
  const message = translatedApiMessage(error);
  const raw = error instanceof HostingApiError ? errorCode(error) : undefined;
  const code = typeof raw === "string" && /^[A-Z][A-Z0-9_]{0,79}$/.test(raw) ? raw : "UNEXPECTED_ERROR";
  return { ...message, code };
}

/** GitHub OAuth dönüşündeki `?code=` değerini kullanıcıya gösterilecek mesaja çevirir. */
export function githubCallbackMessage(code: string | null): ApiMessage {
  switch (code) {
    case "GITHUB_RATE_LIMITED": return { key: "err.githubRateLimited" };
    case "GITHUB_UNAVAILABLE": return { key: "err.githubUnavailable" };
    case "GITHUB_NOT_CONNECTED":
    case "GITHUB_RECONNECT_REQUIRED": return { key: "err.githubReconnect" };
    default: return { key: "err.githubOauthFailed" };
  }
}

/** API bekleme süresi gönderdiyse "yaklaşık N dakika sonra", göndermediyse eski genel mesaj. */
export function githubRateLimitMessage(retryAfterSeconds?: number): ApiMessage {
  if (typeof retryAfterSeconds !== "number" || !Number.isFinite(retryAfterSeconds) || retryAfterSeconds <= 0) {
    return { key: "err.githubRateLimited" };
  }
  return { key: "err.githubRateLimitedRetry", vars: { minutes: Math.max(1, Math.ceil(retryAfterSeconds / 60)) } };
}

function errorCode(error: HostingApiError): string | undefined {
  if (error.code) return error.code;
  return GATEWAY_UNAVAILABLE_STATUSES.includes(error.httpStatus) ? SERVICE_UNAVAILABLE_CODE : undefined;
}

function translatedApiMessage(error: unknown): ApiMessage {
  if (!(error instanceof HostingApiError)) return { key: "err.unknown" };
  if (!error.code && GATEWAY_UNAVAILABLE_STATUSES.includes(error.httpStatus)) {
    return { key: "err.serviceUnavailable" };
  }

  switch (error.code) {
    case "EMAIL_DOMAIN_UNREACHABLE": return { key: "err.emailDomainUnreachable" };
    case "CAPTCHA_FAILED": return { key: "err.captchaFailed" };
    case "INVALID_NAME": return { key: "err.invalidName" };
    case "INVALID_EMAIL": return { key: "err.invalidEmail" };
    case "EMAIL_TAKEN": return { key: "err.emailTaken" };
    case "PM2_INVALID_NAME": return { key: "err.pm2InvalidName" };
    case "PM2_INVALID_ACTION": return { key: "err.pm2InvalidAction" };
    case "PM2_INVALID_LINES": return { key: "err.pm2InvalidLines" };
    case "PM2_PROCESS_NOT_FOUND": return { key: "err.pm2NotFound" };
    case "HOST_SERVICE_NOT_FOUND": return { key: "err.hostServiceNotFound" };
    case "USER_NOT_ACTIVE": return { key: "err.ownerNotActive" };
    case "PM2_PROCESS_NOT_ALLOWED": return { key: "err.pm2NotAllowed" };
    case "PM2_INVALID_HOST": return { key: "err.pm2InvalidHost" };
    case "PM2_INVALID_KIND": return { key: "err.pm2InvalidKind" };
    case "PM2_ACTION_FAILED": return { key: "err.pm2ActionFailed" };
    case "PM2_BRIDGE_UNAVAILABLE": return { key: "err.pm2HostUnavailable" };
    case "ACCOUNT_EXPIRED": return { key: "err.accountExpired" };
    case "ACCOUNT_DISABLED": return { key: "err.accountDisabled" };
    case "SIGNUP_DISABLED": return { key: "err.signupDisabled" };
    case "EMAIL_UNDELIVERABLE": return { key: "err.emailUndeliverable" };
    case "EMAIL_DISPOSABLE": return { key: "err.emailDisposable" };
    case "EMAIL_DOMAIN_BULK": return { key: "err.emailDomainBulk" };
    case "PREVIEW_AUTH_INVALID": return {key:"pa.invalid"};
    case "PREVIEW_AUTH_UNAVAILABLE": return {key:"pa.unavailable"};
    case "BUILD_BUSY": return {key:"pa.busy"};
    case "RESOURCE_MONITOR_NOT_CONFIGURED": return {key:"ru.notConfigured"};
    case "RESOURCE_POOL_MAINTENANCE": return { key: "err.resourcePoolMaintenance" };
    case "RESOURCE_MONITOR_UNAVAILABLE":
    case "RESOURCE_RANGE_INVALID": return {key:"ru.error"};
    case "BUILD_SETTINGS_UNSUPPORTED": return { key: "bs.unsupported" };
    case "COMPOSE_INVALID": return { key: "dw.composeRejectedTitle" };
    case "BUILD_PREFLIGHT_BLOCKED": return { key: "err.buildPreflightBlocked" };
    case "PORT_INVALID": return {key:"bs.portInvalid"};
    case "NODE_VERSION_INVALID":
    case "PHP_VERSION_INVALID": return {key:"bs.versionInvalid"};
    case "PHP_STATIC_INVALID": return {key:"bs.phpStatic"};
    case "STATIC_BUILD_PACK_INVALID": return {key:"bs.unsupported"};
    case "BUILD_SETTINGS_NOT_APPLIED": return {key:"bs.failed"};
    case "BUILD_SETTINGS_INVALID": return { key: "bs.invalid" };
    case "BASE_DIRECTORY_INVALID":
    case "DOCKERFILE_LOCATION_INVALID":
    case "DOCKERFILE_LOCATION_UNSUPPORTED": return { key: "err.sourceLocationInvalid" };
    case "SOURCE_LOCATION_DISABLED": return { key: "err.sourceLocationDisabled" };
    case "EXPOSURE_INVALID":
      return { key: "err.unknown" };
    case "EXPOSURE_UNSUPPORTED":
    case "EXPOSURE_PREVIEWS_EXIST":
      return { key: "network.unsupported" };
    case "EXPOSURE_STOP_PENDING":
      return { key: "network.pending" };
    case "EXPOSURE_NOT_APPLIED":
      return { key: "network.failed" };
    case "PRIVATE_DOMAIN_FORBIDDEN":
      return { key: "network.domainPrivate" };
    case "NETWORK":
      return { key: "err.network" };
    case "SERVICES_LIST_FAILED":
      return { key: "err.servicesUnavailable" };
    case "DEPLOYMENTS_LIST_FAILED":
      return { key: "err.deploymentsUnavailable" };
    case "INVALID_CREDENTIALS":
      return { key: "err.credentials" };
    case "IDENTITY_TAKEN":
      return { key: "err.identityTaken" };
    case "NATIONAL_ID_TAKEN":
      return { key: "err.nationalIdTaken" };
    case "SUSPENDED":
      return { key: "err.suspended" };
    case "BANNED":
      return { key: "err.banned" };
    case "DELETED":
      return { key: "err.deleted" };
    case "OTP_INVALID":
      return { key: "err.otpInvalid" };
    case "OTP_EXPIRED":
      return { key: "err.otpExpired" };
    case "TOO_MANY_ATTEMPTS":
      return { key: "err.tooManyAttempts" };
    case "ALREADY_VERIFIED":
      return { key: "err.alreadyVerified" };
    case "USER_NOT_FOUND":
      return { key: "err.userNotFound" };
    case "CURRENT_PASSWORD_WRONG":
    case "WRONG_PASSWORD":
      return { key: "err.currentPasswordWrong" };
    case "REAUTH_REQUIRED":
    case "ACCOUNT_REAUTH_REQUIRED":
      return { key: "err.reauthRequired" };
    case "PASSWORD_SAME":
      return { key: "err.passwordSame" };
    case "MFA_INVALID":
      return { key: "err.mfaInvalid" };
    case "MFA_TOO_MANY":
      return { key: "err.mfaTooMany" };
    case "MFA_REPLAY":
      return { key: "err.mfaReplay" };
    case "CHALLENGE_INVALID":
      return { key: "err.challengeInvalid" };
    case "MFA_REQUIRED_FOR_ADMIN":
      return { key: "err.mfaAdminRequired" };
    case "RESET_INVALID":
      return { key: "err.resetInvalid" };
    case "PASSWORD_TOO_SHORT":
      return { key: "err.passwordShort", vars: { min: error.minLength ?? 8 } };
    case "REPO_INVALID":
    case "REPO_REQUIRED":
      return { key: "err.repoInvalid" };
    case "REPO_HOST_FORBIDDEN":
    case "INTERNAL_GIT_ACCESS_FORBIDDEN":
    case "ADMIN_PRIVATE_SOURCE_FORBIDDEN":
      return { key: "err.repoHostForbidden" };
    case "PUBLIC_GIT_HOST_FORBIDDEN":
      return { key: "err.repoHostForbidden" };
    case "PUBLIC_GIT_UNREACHABLE":
    case "PUBLIC_GIT_TIMEOUT":
      return { key: "err.publicGitUnreachable" };
    case "PUBLIC_GIT_AUTH_REQUIRED":
      return { key: "err.publicGitAuth" };
    case "PUBLIC_GIT_BRANCH_NOT_FOUND":
      return { key: "err.publicGitBranch" };
    case "GITEA_NOT_CONFIGURED":
    case "GITEA_SCOPES_UNSUPPORTED":
    case "GITEA_AUTODEPLOY_UNAVAILABLE":
      return { key: "err.giteaNotConfigured" };
    case "GITEA_NOT_CONNECTED":
    case "GITEA_RECONNECT_REQUIRED":
      return { key: "err.giteaReconnect" };
    case "GITEA_REPO_FORBIDDEN":
      return { key: "err.giteaRepoForbidden" };
    case "GITEA_WEBHOOK_FORBIDDEN":
      return { key: "err.giteaWebhookForbidden" };
    case "GITEA_AUTODEPLOY_UNSUPPORTED":
      return { key: "dp.giteaAutoDeployUnsupported" };
    case "GITEA_UNAVAILABLE":
    case "GITEA_OAUTH_FAILED":
    case "GITEA_STATE_INVALID":
    case "GITEA_SETUP_FAILED":
    case "GITEA_RESULT_LIMIT":
      return { key: "err.giteaUnavailable" };
    case "DEPLOYMENT_NAME_INVALID":
      return { key: "err.deploymentNameInvalid" };
    case "BRANCH_INVALID":
      return { key: "err.branchInvalid" };
    case "SOURCE_MUTATION_BLOCKED":
      return { key: "err.sourceMutationBlocked" };
    case "DEPLOYMENT_MOVE_BLOCKED":
      return { key: "err.deploymentMoveBlocked" };
    case "DEPLOYMENT_MOVE_UNSUPPORTED":
      return { key: "err.deploymentMoveUnsupported" };
    case "TARGET_SERVICE_SHARING_REQUIRED":
      return { key: "err.targetServiceSharingRequired" };
    case "SERVICE_NOT_FOUND":
    case "TARGET_SERVICE_INVALID":
      return { key: "err.targetServiceInvalid" };
    case "REPOSITORY_CHANGE_UNSUPPORTED":
      return { key: "err.repositoryChangeUnsupported" };
    case "ZIP_NOT_ZIP": return { key: "dw.zipErrNotZip" };
    case "ZIP_INVALID":
    case "ZIP_CORRUPT": return { key: "dw.zipErrInvalid" };
    case "ZIP_EMPTY": return { key: "dw.zipErrEmpty" };
    case "ZIP_TOO_LARGE": return { key: "dw.zipErrTooLarge" };
    case "ZIP_TOO_MANY_FILES": return { key: "dw.zipErrTooMany" };
    case "ZIP_EXPANDED_TOO_LARGE":
    case "ZIP_RATIO_TOO_HIGH": return { key: "dw.zipErrExpanded" };
    case "ZIP_ENCRYPTED": return { key: "dw.zipErrEncrypted" };
    case "ZIP_UNSUPPORTED":
    case "ZIP_SPECIAL_FILE": return { key: "dw.zipErrUnsupported" };
    case "ZIP_UNSAFE_PATH":
    case "ZIP_FORBIDDEN_ENTRY":
    case "ZIP_DUPLICATE_ENTRY":
    case "ZIP_SYMLINK": return { key: "dw.zipErrUnsafe" };
    case "ZIP_UPLOAD_BUSY": return { key: "dw.zipErrBusy" };
    case "ZIP_UPLOAD_QUOTA": return { key: "dw.zipErrQuota" };
    case "ZIP_STORAGE_FULL":
    case "ZIP_UPLOAD_NOT_CONFIGURED": return { key: "dw.zipErrStorage" };
    case "ZIP_UPLOAD_DISABLED": return { key: "dw.zipErrDisabled" };
    case "ZIP_UPLOAD_NOT_FOUND":
    case "ZIP_UPLOAD_USED": return { key: "dw.zipErrGone" };
    case "ZIP_UPLOAD_FAILED": return { key: "dw.zipErrFailed" };
    case "BUILD_NOT_RUNNING":
      return { key: "dp.buildNotRunning" };
    case "ROLLBACK_UNSUPPORTED":
      return { key: "err.rollbackUnsupported" };
    case "ROLLBACK_BUILD_INVALID":
    case "ROLLBACK_IMAGE_UNAVAILABLE":
      return { key: "err.rollbackUnavailable" };
    case "COMMIT_DEPLOY_UNSUPPORTED":
      return { key: "err.commitDeployUnsupported" };
    case "COMMIT_INVALID":
      return { key: "err.commitInvalid" };
    case "COMMIT_NOT_FOUND":
      return { key: "err.commitNotFound" };
    case "PUBLISH_DIRECTORY_INVALID":
      return { key: "err.publishDirectoryInvalid" };
    case "STATIC_BUILD_PACK_INVALID":
      return { key: "err.staticBuildPackInvalid" };
    case "LEGAL_ACCEPTANCE_REQUIRED":
      return {key:"auth.termsError"};
    case "LEGAL_VERSION_CHANGED":
      return {key:"auth.legalVersionChanged"};
    case "QUOTA_EXCEEDED":
      return { key: "err.quotaExceeded" };
    case "BUILD_IN_PROGRESS":
      return { key: "err.buildInProgress" };
    case "SERVICE_STATE_CHANGED":
      return {key:"err.serviceStateChanged"};
    case "SERVICE_INACTIVE":
      return { key: "err.serviceInactive" };
    case "DEPLOYMENT_QUARANTINED":
      return { key: "err.deploymentQuarantined" };
    case "DEPLOYMENT_POLICY_BLOCKED":
      return { key: "err.deploymentPolicyBlocked" };
    case "SERVICE_SUSPENDED":
      return { key: "err.serviceSuspended" };
    case "TRIAL_PAYMENT_REQUIRED":
      return { key: "err.trialPaymentRequired" };
    case "CUSTOM_DOMAIN_TRIAL_FORBIDDEN":
      return { key: "err.customDomainTrial" };
    case "AUTO_DEPLOY_FREE_FORBIDDEN":
      return { key: "err.autoDeployFree" };
    case "PREVIEW_AUTH_FREE_FORBIDDEN":
      return { key: "err.previewAuthFree" };
    case "PUBLIC_PORT_FREE_FORBIDDEN":
      return { key: "err.publicPortFree" };
    case "MOVE_TO_FREE_PAID_FEATURES":
      return { key: "err.moveFreePaidFeatures" };
    case "CUSTOM_DOMAIN_FREE_FORBIDDEN":
    case "CLIENT_IP_MODE_FREE_FORBIDDEN":
      return { key: "err.customDomainFree" };
    case "CUSTOM_DOMAIN_INVALID":
      return { key: "err.customDomainInvalid" };
    case "CUSTOM_DOMAIN_DNS_NOT_READY":
      return { key: "err.customDomainDns" };
    case "CUSTOM_DOMAIN_OWNERSHIP_REQUIRED":
    case "CUSTOM_DOMAIN_OWNERSHIP_NOT_READY":
      return { key: "err.customDomainDns" };
    case "CUSTOM_DOMAIN_IN_USE":
      return { key: "err.customDomainInUse" };
    case "CUSTOM_DOMAIN_UNSUPPORTED":
      return { key: "err.customDomainUnsupported" };
    case "ACCOUNT_DOMAIN_INVALID":
      return { key: "acd.err.invalid" };
    case "ACCOUNT_DOMAIN_NOT_FOUND":
      return { key: "acd.err.notFound" };
    case "ACCOUNT_DOMAIN_LIMIT":
      return { key: "acd.err.limit" };
    case "ACCOUNT_DOMAIN_IN_USE":
      return { key: "acd.err.inUse" };
    case "ACCOUNT_DOMAIN_EXISTS":
      return { key: "acd.err.exists" };
    case "ACCOUNT_DOMAIN_NOT_VERIFIED":
      return { key: "acd.err.notVerified" };
    case "ACCOUNT_DOMAIN_OWNERSHIP_NOT_READY":
      return { key: "acd.err.ownershipNotReady" };
    case "ACCOUNT_DOMAIN_HAS_PROJECTS":
      return { key: "acd.err.hasProjects" };
    case "ACCOUNT_SUBDOMAIN_INVALID":
      return { key: "acd.err.subdomainInvalid" };
    case "ACCOUNT_BASE_LABEL_INVALID":
      return { key: "acd.err.baseLabelInvalid" };
    case "ACCOUNT_BASE_LABEL_RESERVED":
      return { key: "acd.err.baseLabelReserved" };
    case "DOMAIN_REGISTRAR_UNAVAILABLE":
      return { key: "dm.err.registrarUnavailable" };
    case "DOMAIN_NOT_AVAILABLE":
      return { key: "dm.err.notAvailable" };
    case "DOMAIN_NOT_SOLD":
      return { key: "dm.err.notSold" };
    case "DOMAIN_REGISTRATION_EXISTS":
      return { key: "dm.err.registrationExists" };
    case "REGISTRANT_PROFILE_INCOMPLETE":
      return { key: "dm.err.profileIncomplete" };
    case "DOMAIN_INVALID":
      return { key: "dm.err.invalid" };
    case "DNS_PROVIDER_LOOKUP_FAILED": return { key: "err.dnsLookupFailed" };
    case "DNS_AUTOSETUP_UNSUPPORTED": return { key: "err.dnsAutosetupUnsupported" };
    case "CLOUDFLARE_TOKEN_INVALID": return { key: "err.cloudflareTokenInvalid" };
    case "CLOUDFLARE_ZONE_NOT_FOUND": return { key: "err.cloudflareZoneNotFound" };
    case "CLOUDFLARE_PERMISSION_DENIED": return { key: "err.cloudflarePermissionDenied" };
    case "DNS_RECORD_CONFLICT": return { key: "err.dnsRecordConflict" };
    case "DNS_CHECK_NO_CHALLENGE": return { key: "err.dnsCheckNoChallenge" };
    case "DNS_PROVIDER_ERROR": return { key: "err.dnsProviderError" };
    case "CONNECTION_NOT_FOUND":
    case "DATABASE_NOT_FOUND":
      return { key: "err.databaseConnectionNotFound" };
    case "DATABASE_QUOTA_EXCEEDED":
      return { key: "err.databaseQuota" };
    case "DATABASE_NAME_INVALID":
    case "DATABASE_NAME_TAKEN":
      return { key: "err.databaseName" };
    case "DATABASE_ENGINE_INVALID":
      return { key: "err.databaseEngine" };
    case "DATABASE_CONNECTION_PENDING":
      return { key: "err.databasePending" };
    case "COMPASS_UNAVAILABLE":
    case "DATABASE_BACKEND_UNAVAILABLE":
    case "DATABASE_OPERATION_FAILED":
    case "DATABASE_PROVIDER_ERROR":
      return { key: "err.databaseBackend" };
    case "ADMINER_NOT_CONFIGURED":
      return { key: "err.adminerNotConfigured" };
    case "PLAN_NOT_DEPLOYABLE":
      return { key: "err.planNotDeployable" };
    case "PLAN_CURRENCY_UNAVAILABLE":
      return { key: "err.planCurrencyUnavailable" };
    case "DEPLOY_ENGINE_UNAVAILABLE":
    case "COOLIFY_UNAVAILABLE":
      return { key: "err.coolifyDown" };
    case "RESOURCE_DELETE_FAILED":
      return { key: "err.resourceDeleteFailed" };
    case "GITHUB_NOT_CONFIGURED":
      return { key: "err.githubNotConfigured" };
    case "GITHUB_NOT_CONNECTED":
    case "GITHUB_RECONNECT_REQUIRED":
      return { key: "err.githubReconnect" };
    case "GITHUB_REPO_FORBIDDEN":
      return { key: "err.githubRepoForbidden" };
    case "GITHUB_INSTALLATION_UNSUPPORTED":
      return { key: "err.githubInstallationUnsupported" };
    case "GITHUB_RATE_LIMITED":
      return githubRateLimitMessage(error.retryAfterSeconds);
    case "GITHUB_UNAVAILABLE":
      return { key: "err.githubUnavailable" };
    case "GITHUB_OAUTH_FAILED":
    case "GITHUB_STATE_INVALID":
    case "GITHUB_FAILED":
      return { key: "err.githubOauthFailed" };
    case "GITLAB_NOT_CONFIGURED":
      return { key: "err.gitlabNotConfigured" };
    case "GITLAB_NOT_CONNECTED":
    case "GITLAB_RECONNECT_REQUIRED":
      return { key: "err.gitlabReconnect" };
    case "GITLAB_REPO_FORBIDDEN":
      return { key: "err.gitlabRepoForbidden" };
    case "GITLAB_UNAVAILABLE":
    case "GITLAB_OAUTH_FAILED":
    case "GITLAB_STATE_INVALID":
    case "GITLAB_SETUP_FAILED":
    case "GITLAB_FAILED":
      return { key: "err.gitlabUnavailable" };
    case "ENV_DATABASE_PROTOCOL": return {key:"err.envDatabaseProtocol"};
    case "ENV_KEY_INVALID":
    case "ENV_KEY_RESERVED":
    case "ENV_VALUE_INVALID":
    case "ENV_TOO_MANY":
      return { key: "err.envKeyInvalid" };
    case "RATE_LIMITED":
      return {
        key: "err.rateLimited",
        vars: { seconds: error.retryAfterSeconds ?? 60 },
      };
    case "TICKET_NOT_FOUND":
      return { key: "err.ticketNotFound" };
    case "TICKET_NOT_REPLYABLE":
      return { key: "err.ticketNotReplyable" };
    case "TICKET_DEPARTMENT_INVALID":
    case "TICKET_PRIORITY_INVALID":
    case "TICKET_SUBJECT_INVALID":
    case "TICKET_MESSAGE_INVALID":
    case "TICKET_STATUS_INVALID":
      return { key: "err.ticketInvalid" };
    case "PROFILE_PHONE_INVALID":
      return { key: "auth.phoneError" };
    case "PROFILE_NATIONAL_ID_INVALID":
      return { key: "auth.nationalIdError" };
    case "PROFILE_IDENTITY_DOCUMENT_INVALID":
      return { key: "auth.identityDocumentError" };
    case "PROFILE_BIRTHDATE_INVALID":
      return { key: "err.profileBirthdate" };
    case "PROFILE_INVALID":
      return { key: "err.profileInvalid" };
    case "ALREADY_PAID":
      return { key: "err.alreadyPaid" };
    case "INVOICE_NOT_PAYABLE":
      return { key: "err.invoiceNotPayable" };
    case "PAYMENT_NOT_CONFIGURED":
      return { key: "err.paymentNotConfigured" };
    case "PAYMENTS_DISABLED":
      return { key: "err.paymentsDisabled" };
    case "PAYMENT_PROFILE_INCOMPLETE":
      return { key: "err.paymentProfileIncomplete" };
    case "AGREEMENTS_REQUIRED":
      return { key: "err.agreementsRequired" };
    case "ADMIN_UNLOCK_REQUIRED":
      return { key: "err.adminUnlockRequired" };
    case "AUTHORIZATION_UNAVAILABLE":
      return { key: "err.authorizationUnavailable" };
    case "PURCHASE_PROFILE_INCOMPLETE":
      return { key: "err.purchaseProfileIncomplete" };
    case "OPEN_ORDER_EXISTS":
      return { key: "err.openOrderExists" };
    case "PAYMENT_PROVIDER_ERROR":
      return { key: "err.paymentProviderError" };
    case "NO_REFRESH":
    case "INVALID_REFRESH":
      return { key: "err.sessionExpired" };
    case "REFRESH_REUSED":
      return { key: "err.sessionRevoked" };
    case "RESEND_COOLDOWN":
      return {
        key: "err.resendCooldown",
        vars: { seconds: error.retryAfterSeconds ?? 60 },
      };
    default:
      return { key: "err.unknown" };
  }
}
