import { DatabaseReauthDialog } from "./database-reauth";
import { useApi } from "../../api/use-api";
import { usePreferences } from "../../i18n/context";

const copy = {
};

  const state = useApi(() => (supported ? api.managedDatabaseBackups(id) : Promise.resolve(null)), [id, supported]);
  const [file, setFile] = useState<File | null>(null);
  const [confirm, setConfirm] = useState("");
  if (!supported) return null;
  const isPg = engine === "POSTGRESQL";
  const authorized = async (token: string) => {
    try {
      if (reauth === "dump") {
        const blob = await api.downloadManagedDatabaseDump(id, token);
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url; link.download = `${name ?? "database"}-${new Date().toISOString().slice(0, 10)}.dump`; link.click();
        URL.revokeObjectURL(url);
        await api.restoreManagedDatabase(id, token, file, confirm);
      }
  };
  };
    </div>}
    {isPg && <div className="mt-3 space-y-2 border-t border-panel-border pt-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-panel-muted">{pick(copy.downloadNote)}</span>
      </div>
      <div className="flex flex-wrap items-center gap-2">
      </div>
      {file && <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
        </div>
      </div>}
    </div>}
}
