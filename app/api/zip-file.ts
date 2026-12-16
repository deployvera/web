// Saf yardımcılar (tarayıcı/ağ bağımlılığı yok; birim testlerde doğrudan içe aktarılır).

export type ZipUploadLimits = { maxUploadBytes?: number };

export function zipFileProblem(file: { name: string; size: number }, caps: ZipUploadLimits): "ZIP_NOT_ZIP" | "ZIP_TOO_LARGE" | null {
  if (typeof caps.maxUploadBytes === "number" && file.size > caps.maxUploadBytes) return "ZIP_TOO_LARGE";
  return null;
}

export function zipSuggestedName(fileName: string): string {
}
