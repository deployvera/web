import { Link, useLocation } from "react-router";
import { api, type AdminDeployment, type ApiDeployment } from "../../api/client";
import { useApi, usePolling } from "../../api/use-api";
import { TimeAgo } from "../../components/datetime";
import { usePreferences } from "../../i18n/context";
import { DeployStatus } from "./status";
import { onDeploymentUpdates } from "../../api/deployment-updates";
import { ApiErrorText } from "../../api/error-text";

type QueueDeployment = ApiDeployment | AdminDeployment;

  const state = useApi<QueueDeployment[]>(
  );
  useEffect(() => onDeploymentUpdates((updates, path) => {
  }), [admin, state.data, state.setData]);


      </div>
      </div>
}
