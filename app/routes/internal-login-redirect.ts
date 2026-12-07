import { redirect } from "react-router";

/**
 * Internal Workspace derlemesinde `/` ve eşleşmeyen yollar girişe gider; herkese açık landing pakete girmez.
 * Panel içi bilinmeyen yollar (/clientarea/x, /tiramisu/x) ise 404 sayfasını görür.
 */
export function loader({ request }: { request: Request }) {
  const url = new URL(request.url);
  if (/^\/(clientarea|tiramisu)(\/|$)/.test(url.pathname)) throw new Response("Not Found", { status: 404 });
  return redirect(`/login${url.search}`);
}
