import type { TranslationKey } from "../../../i18n/translations";
import type { DetectionDefaults, PortSource } from "./detection-defaults";

const KEY: Record<PortSource, TranslationKey> = {
  dockerfile: "dw.portFromDockerfile",
  env: "dw.portFromEnv",
  package: "dw.portFromPackage",
  framework: "dw.portFromFramework",
};

/** "Port 3000 — found in .env": where the prefilled port came from; null when detection gave no provenance. */
export function portSourceText(t: (key: TranslationKey, vars?: Record<string, string | number>) => string, defaults: DetectionDefaults | null): string | null {
  if (!defaults?.port || !defaults.portSource) return null;
  if (defaults.portSource === "env" && !defaults.portFile) return t("dw.portFromEnvUnknown", { port: defaults.port });
  return t(KEY[defaults.portSource], { port: defaults.port, file: defaults.portFile ?? "" });
}
