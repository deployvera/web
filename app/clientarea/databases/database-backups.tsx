import { useApi } from "../../api/use-api";
import { usePreferences } from "../../i18n/context";

const copy = {
};

  const state = useApi(() => (supported ? api.managedDatabaseBackups(id) : Promise.resolve(null)), [id, supported]);
  if (!supported) return null;
  };
    </div>}
}
