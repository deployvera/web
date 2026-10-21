import { Link, useLocation } from "react-router";
import { api, type AdminDeployment, type ApiDeployment } from "../../api/client";
import { useApi, usePolling } from "../../api/use-api";
import { TimeAgo } from "../../components/datetime";
import { usePreferences } from "../../i18n/context";
import { onDeploymentUpdates } from "../../api/deployment-updates";

type QueueDeployment = ApiDeployment | AdminDeployment;

  const state = useApi<QueueDeployment[]>(
  );



      </div>
      </div>
}
