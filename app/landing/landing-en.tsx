/** `/en` is the stable English homepage used by search engines and campaigns. */
import type { Route } from "./+types/landing-en";
import { loadPlanCatalogForRequest } from "../catalog/plans.server";
export { default, meta } from "./landing";

/** Fiyat kartları ilk HTML'de de görünsün; hata olursa sayfa istemci yüklemesine düşer. */
export function loader({ request }: Route.LoaderArgs) {
  return loadPlanCatalogForRequest(request, { category: "container" });
}
