import { useEffect, useState } from "react";
import { api, type GitHubRepository, type GitLabRepository, type GiteaRepository } from "../../../api/client";
import { useApi } from "../../../api/use-api";
import { usePreferences } from "../../../i18n/context";
import { AsyncSection } from "../../ui";
import { Field, inputClass } from "./form-field";

export function RepositoryPicker({
  value,
  onSelect,
  provider,
  onClear,
}: {
  value: string;
  onSelect: (repository: GitHubRepository | GitLabRepository | GiteaRepository) => void;
  provider: "github" | "gitlab" | "gitea";
  onClear?: () => void;
}) {
  const { t, pick } = usePreferences();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<"account" | "public" | "private">("account");
  const [query, setQuery] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => setQuery(search.trim()), 300);
    return () => clearTimeout(timer);
  }, [search]);
  const state = useApi<Array<GitHubRepository | GitLabRepository | GiteaRepository>>(
    () => provider === "github"
      ? api.githubRepositories().then((result) => [...result.repositories])
      : provider === "gitlab"
        ? api.gitlabRepositories().then((result) => [...result.repositories])
        : api.giteaRepositories(category === "public" ? "public" : "account", category === "public" ? query : "").then((result) => [...result.repositories]),
    [provider, category, category === "public" ? query : ""],
  );
  const providerName = provider === "github" ? "GitHub" : provider === "gitlab" ? "GitLab" : "Gitea";
  // Kategori veya arama değişince seçili depo yeni listede yoksa, görünmeyen
  // bir depo adresiyle gönderim yapılmasın diye seçim temizlenir.
  useEffect(() => {
    if (state.data && value && onClear && !state.data.some((repository) => repository.htmlUrl === value)) onClear();
  }, [state.data, value, onClear]);

  return (
    <div className="space-y-3">
    {provider === "gitea" && <div className="grid gap-2 sm:grid-cols-[180px_1fr]">
      <select className={inputClass} value={category}
        aria-label={pick({ tr: "Depo kategorisi", en: "Repository category", de: "Repository-Kategorie", fr: "Catégorie de dépôt", zh: "仓库分类" })}
        onChange={event => { setCategory(event.target.value as typeof category); setSearch(""); setQuery(""); }}>
        <option value="account">{pick({ tr: "Hesabımdaki depolar", en: "My repositories", de: "Meine Repositorys", fr: "Mes dépôts", zh: "我的仓库" })}</option>
        <option value="public">{pick({ tr: "Tüm açık depolar", en: "All public repositories", de: "Alle öffentlichen Repositorys", fr: "Tous les dépôts publics", zh: "所有公开仓库" })}</option>
        <option value="private">{pick({ tr: "Özel depolarım", en: "My private repositories", de: "Meine privaten Repositorys", fr: "Mes dépôts privés", zh: "我的私有仓库" })}</option>
      </select>
      <input type="search" className={inputClass} value={search} onChange={event => setSearch(event.target.value)}
        aria-label={pick({ tr: "Gitea depolarında ara", en: "Search Gitea repositories", de: "Gitea-Repositorys durchsuchen", fr: "Rechercher des dépôts Gitea", zh: "搜索 Gitea 仓库" })}
        placeholder={pick({ tr: "Depo veya kurum adıyla ara…", en: "Search by repository or organization…", de: "Nach Repository oder Organisation suchen…", fr: "Rechercher un dépôt ou une organisation…", zh: "搜索仓库或组织…" })} />
    </div>}
    <AsyncSection
      state={state}
      empty={{
        when: (repositories) => repositories.length === 0,
        render: (
          <p className="text-sm text-panel-muted">
            {provider === "github" ? t("dp.githubNoRepos") : provider === "gitlab" ? t("dp.gitlabNoRepos") : t("dp.giteaNoRepos")}
          </p>
        ),
      }}
    >
      {(repositories) => {
        const availableRepositories = provider === "gitea" && category === "private"
          ? repositories.filter((repository) => repository.private)
          : repositories;
        return (
        <Field
          label={provider === "github" ? t("dp.githubRepository") : provider === "gitlab" ? t("dp.gitlabRepository") : t("dp.giteaRepository")}
          hint={provider === "github" ? t("dp.githubRepoHint") : provider === "gitlab" ? t("dp.gitlabRepoHint") : t("dp.giteaRepoHint")}
        >
          {provider !== "gitea" && <input
            type="search"
            aria-label={pick({ tr: "Depolarda ara", en: "Search repositories",
 de: "Repositorys durchsuchen",
 fr: "Rechercher des dépôts", zh: "搜索仓库" })}
            placeholder={pick({ tr: "Depo adıyla ara…", en: "Search by repository name…",
 de: "Suche nach dem Namen des Projektarchivs...",
 fr: "Recherche par nom de dépôt...", zh: "按仓库名称搜索…" })}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className={`${inputClass} mb-2`}
          />}
          <select
            aria-label={`${providerName} ${t("dp.repoUrl")}`}
            value={availableRepositories.some((repository) => repository.htmlUrl === value) ? value : ""}
            onChange={(event) => {
              const repository = availableRepositories.find(
                (item) => item.htmlUrl === event.target.value,
              );
              if (repository) onSelect(repository);
            }}
            className={inputClass}
          >
            <option value="">{t("dp.githubChooseRepo")}</option>
            {availableRepositories.filter((repository) =>
              repository.htmlUrl === value ||
              repository.fullName.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase())
            ).map((repository) => (
              <option key={repository.id} value={repository.htmlUrl}>
                {repository.fullName}
                {repository.private ? ` · ${t("dp.githubPrivate")}` : ""}
              </option>
            ))}
          </select>
          {search.trim() && !availableRepositories.some((repository) =>
            repository.fullName.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase())
          ) && (
            <p className="mt-2 text-xs text-panel-muted">
              {pick({ tr: "Aramana uygun depo bulunamadı.", en: "No repositories match your search.",
 de: "Keine Repositories passen zu Ihrer Suche.",
 fr: "Aucun dépôt ne correspond à votre recherche.", zh: "没有匹配的仓库。" })}
            </p>
          )}
        </Field>
        );
      }}
    </AsyncSection>
    </div>
  );
}
