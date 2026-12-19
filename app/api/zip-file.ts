// Saf yardımcılar (tarayıcı/ağ bağımlılığı yok; birim testlerde doğrudan içe aktarılır).

/** Sunucu biçimi ilk baytlardan anlar; uzantı yalnız istemci tarafı ön kontroldür. */
const ARCHIVE_NAME = /\.(zip|tar|tgz|tar\.gz)$/i;

export type ZipUploadLimits = { maxUploadBytes?: number };

/** İstemci tarafı ön kontrol (sunucu yine her şeyi doğrular): uzantı (.zip/.tar/.tgz/.tar.gz), boş dosya, boyut sınırı. */
export function zipFileProblem(file: { name: string; size: number }, caps: ZipUploadLimits): "ZIP_NOT_ZIP" | "ZIP_TOO_LARGE" | null {
  if (!ARCHIVE_NAME.test(file.name) || file.size <= 0) return "ZIP_NOT_ZIP";
  if (typeof caps.maxUploadBytes === "number" && file.size > caps.maxUploadBytes) return "ZIP_TOO_LARGE";
  return null;
}

/** Yüklenen dosya adından önerilen proje adı (arşiv uzantısı ve güvenli olmayan karakterler atılır). */
export function zipSuggestedName(fileName: string): string {
  return fileName.replace(ARCHIVE_NAME, "").replace(/[^\p{L}\p{N}._ -]+/gu, "").trim().slice(0, 64);
}
