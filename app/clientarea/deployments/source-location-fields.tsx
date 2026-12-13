import type { ReactNode } from "react";
import { usePreferences } from "../../i18n/context";

const inputClass = "w-full rounded-xl border border-panel-border bg-panel-bg px-3 py-2.5 text-sm text-fg font-mono disabled:opacity-50";

/**
 * Aynı depodaki birden fazla servisi (monorepo, Compose'tan uyarlanan proje)
 * ayırmak için depo içi derleme dizini ve Dockerfile yolu. İkisi de depoya
 * göre göreli yoldur; API geçersiz yolları (.., boşluk, özel karakter) reddeder.
 */
export function SourceLocationFields({ baseDirectory, onBaseDirectory, dockerfileLocation, onDockerfileLocation, showDockerfile, disabled, leading }: {
  baseDirectory: string;
  onBaseDirectory: (value: string) => void;
  dockerfileLocation: string;
  onDockerfileLocation: (value: string) => void;
  showDockerfile: boolean;
  disabled?: boolean;
  /** Extra field rendered first in the same row (e.g. service port in the settings card). */
  leading?: ReactNode;
}) {
  const { pick } = usePreferences();
  const baseLabel = pick({ tr: "Derleme dizini", en: "Build directory", de: "Build-Verzeichnis", fr: "Répertoire de build", zh: "构建目录" });
  const dockerfileLabel = pick({ tr: "Dockerfile yolu", en: "Dockerfile path", de: "Dockerfile-Pfad", fr: "Chemin du Dockerfile", zh: "Dockerfile 路径" });
  return <div className={`grid gap-4 sm:grid-cols-2 ${leading && showDockerfile ? "lg:grid-cols-3" : ""}`}>
    {leading}
    <label className="grid gap-1.5 text-xs text-panel-muted">{baseLabel}
      <input aria-label={baseLabel} className={inputClass} disabled={disabled} value={baseDirectory} maxLength={200} autoComplete="off" spellCheck={false}
        placeholder="apps/api" onChange={(event) => onBaseDirectory(event.target.value)} />
      <span className="leading-relaxed">{pick({
        tr: "Depo içindeki alt dizin. Boş bırakırsanız depo kökü kullanılır. Aynı depodaki her servis için ayrı bir uygulama oluşturun.",
        en: "A subdirectory inside the repository. Leave empty to use the repository root. Create a separate application for each service in the same repository.",
        de: "Ein Unterverzeichnis im Repository. Leer lassen für das Stammverzeichnis. Legen Sie für jeden Dienst im selben Repository eine eigene Anwendung an.",
        fr: "Un sous-répertoire du dépôt. Laissez vide pour utiliser la racine. Créez une application distincte pour chaque service du même dépôt.",
        zh: "仓库内的子目录。留空则使用仓库根目录。同一仓库中的每个服务请分别创建应用。",
      })}</span>
    </label>
    {showDockerfile && <label className="grid gap-1.5 text-xs text-panel-muted">{dockerfileLabel}
      <input aria-label={dockerfileLabel} className={inputClass} disabled={disabled} value={dockerfileLocation} maxLength={200} autoComplete="off" spellCheck={false}
        placeholder="Dockerfile" onChange={(event) => onDockerfileLocation(event.target.value)} />
      <span className="leading-relaxed">{pick({
        tr: "Derleme dizinine göre Dockerfile yolu (örnek: docker/Dockerfile). Boş bırakırsanız Dockerfile kullanılır.",
        en: "Dockerfile path relative to the build directory (example: docker/Dockerfile). Leave empty to use Dockerfile.",
        de: "Dockerfile-Pfad relativ zum Build-Verzeichnis (Beispiel: docker/Dockerfile). Leer lassen für Dockerfile.",
        fr: "Chemin du Dockerfile relatif au répertoire de build (exemple : docker/Dockerfile). Laissez vide pour utiliser Dockerfile.",
        zh: "相对于构建目录的 Dockerfile 路径（例如 docker/Dockerfile）。留空则使用 Dockerfile。",
      })}</span>
    </label>}
  </div>;
}
