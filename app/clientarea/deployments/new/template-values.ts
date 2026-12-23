import type { AppTemplate } from "../../../data/app-templates";
import type { FormValues } from "./form-values";

/** Kurulabilir (available + repoUrl) şablon; yoksa undefined. Tek izinli liste, keyfi depo yok. */
export const installableTemplate = (templates: readonly AppTemplate[], id: string | null): AppTemplate | undefined =>
  templates.find((item) => item.id === id && item.available && item.repoUrl);

/** Sihirbaz (`?template=`) ve tek tık Kur'un ortak payload kaynağı; korumalı şablonda önizleme parolası `password` olur. */
export function templateValues(template: Pick<AppTemplate, "repoUrl" | "port" | "previewProtected">, password: string): Partial<FormValues> {
  return {
    source: "public",
    repoUrl: template.repoUrl!,
    port: template.port ?? "3000",
    ...(template.previewProtected ? { previewEnabled: true, previewPassword: password } : {}),
  };
}
