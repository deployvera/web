/** `/zh` is the stable Chinese homepage used by language selection and search engines. */
import type { Route } from "./+types/landing-zh";
import { loadPlanCatalogForRequest } from "../catalog/plans.server";
export { default, meta } from "./landing";

/** Fiyat kartları ilk HTML'de de görünsün; hata olursa sayfa istemci yüklemesine düşer. */
export function loader({ request }: Route.LoaderArgs) {
  return loadPlanCatalogForRequest(request, { category: "container" });
}
