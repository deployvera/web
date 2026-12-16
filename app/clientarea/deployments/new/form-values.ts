import type { NewDeploymentInput } from "../../../api/client";
import type { NodeVersion, PhpVersion, PythonVersion } from "./detection-defaults";

export type SourceKind = "public" | "github" | "gitlab" | "gitea" | "zip";
export type Exposure = "PUBLIC" | "PRIVATE";

/** Every value the wizard collects; one immutable object replaces the old 25 separate states. */
export type FormValues = {
  serviceId: string;
  source: SourceKind;
  repoUrl: string;
  branch: string;
  name: string;
  exposure: Exposure;
  port: string;
  buildPack: string;
  isStatic: boolean;
  publishDirectory: string;
  nodeVersion: NodeVersion;
  pythonVersion: PythonVersion;
  phpVersion: PhpVersion;
  installCommand: string;
  buildCommand: string;
  startCommand: string;
  baseDirectory: string;
  dockerfileLocation: string;
  composeFile: string;
  composeService: string;
  autoDeploy: boolean;
  previewEnabled: boolean;
  previewUsername: string;
  previewPassword: string;
  initialEnv: string;
};

export const REPO_URL_PATTERN = /^https?:\/\/\S+\/\S+/;
const MAX_SUGGESTED_NAME_LENGTH = 64;

export const isRepositoryUrl = (value: string) => REPO_URL_PATTERN.test(value.trim());

/** API'nin yükleme sonrası verdiği `zip://<uuid>` adresi (ZIP kaynağında depo adresi yerine geçer). */
export const ZIP_URL_PATTERN = /^zip:\/\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Seçili kaynak için adres hazır mı: ZIP için tamamlanmış bir yükleme, diğerleri için http(s) depo adresi. */
export const isSourceReady = (source: SourceKind, repoUrl: string) =>
  source === "zip" ? ZIP_URL_PATTERN.test(repoUrl.trim()) : isRepositoryUrl(repoUrl);

export function initialValues(overrides: Partial<FormValues> = {}): FormValues {
  return {
    serviceId: "",
    source: "public",
    repoUrl: "",
    branch: "",
    name: "",
    exposure: "PUBLIC",
    port: "3000",
    buildPack: "nixpacks",
    isStatic: false,
    publishDirectory: "/dist",
    nodeVersion: "auto",
    pythonVersion: "auto",
    phpVersion: "auto",
    installCommand: "",
    buildCommand: "",
    startCommand: "",
    baseDirectory: "",
    dockerfileLocation: "",
    composeFile: "",
    composeService: "",
    autoDeploy: false,
    previewEnabled: false,
    previewUsername: "preview",
    previewPassword: "",
    initialEnv: "",
    ...overrides,
  };
}

/** Last path segment of the repository URL, without `.git`, as an editable application name suggestion. */
export function suggestedName(repoUrl: string): string {
  const path = repoUrl.trim().replace(/[?#].*$/, "").replace(/\/+$/, "");
  const segment = path.split("/").pop() ?? "";
  return segment.replace(/\.git$/i, "").slice(0, MAX_SUGGESTED_NAME_LENGTH);
}

/**
 * The create-deployment request body. Field for field the same expression the
 * single-page form used, so the API sees identical input for identical choices.
 */
export function buildDeploymentPayload(values: FormValues, envVars: Array<{ key: string; value: string }>): NewDeploymentInput {
  const {
    source, repoUrl, branch, name, buildPack, isStatic, exposure, port, publishDirectory,
    nodeVersion, phpVersion, pythonVersion, installCommand, buildCommand, startCommand,
    baseDirectory, dockerfileLocation, autoDeploy, previewEnabled, previewUsername, previewPassword,
  } = values;
  // Otomatik yöntem (Nixpacks seçili) Railpack'e çevrilir: Nix kurulumu (soğukta ~3 dk) yok. Railpack'te Node/Python sürümü ve komutlar API'de
  // RAILPACK_* ile karşılanır; PHP sürümü Railpack'te belgelenmediği için PHP sürümü seçiliyse Nixpacks kalır.
  const pack = buildPack === "nixpacks" && phpVersion === "auto" ? "railpack" : buildPack;
  const auto = pack === "nixpacks" || pack === "railpack";
  const nixpacks = pack === "nixpacks";
  const compose = buildPack === "dockercompose";
  return {
    envVars,
    ...(previewEnabled && exposure === "PUBLIC" && !compose ? { previewAuth: { enabled: true as const, username: previewUsername, password: previewPassword } } : {}),
    repoUrl: repoUrl.trim(),
    source,
    ...(source === "gitea" ? { autoDeploy } : {}),
    // ZIP deposunun tek dalı vardır (main); API belirler.
    branch: source === "zip" ? undefined : branch.trim() || undefined,
    name: name.trim() || undefined,
    buildPack: pack,
    nodeVersion: auto ? nodeVersion : undefined,
    phpVersion: nixpacks && !isStatic ? phpVersion : undefined,
    pythonVersion: auto ? pythonVersion : undefined,
    installCommand: auto ? installCommand.trim() || undefined : undefined,
    buildCommand: auto ? buildCommand.trim() || undefined : undefined,
    startCommand: auto && !isStatic ? startCommand.trim() || undefined : undefined,
    exposure: compose ? "PUBLIC" : exposure,
    port: isStatic && auto ? 80 : Number(port) || 3000,
    isStatic: isStatic && auto,
    publishDirectory: isStatic && auto ? publishDirectory.trim() || "/dist" : undefined,
    baseDirectory: compose ? undefined : baseDirectory.trim() || undefined,
    ...(compose ? { composeFile: values.composeFile.trim() || undefined, composeService: values.composeService.trim() || undefined } : {}),
    dockerfileLocation: buildPack === "dockerfile" ? dockerfileLocation.trim() || undefined : undefined,
  };
}
