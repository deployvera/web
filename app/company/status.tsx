import type { Route } from "./+types/status";
import PageShell from "../components/page-shell";
import { api } from "../api/client";
import { useApi } from "../api/use-api";
import { usePreferences } from "../i18n/context";

}
const copy = {
};
export default function Status() {
  const state = useApi(() => api.health(), []);
  const ok = Boolean(state.data) && !state.error;
}
