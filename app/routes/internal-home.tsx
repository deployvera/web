import { redirect } from "react-router";
import Landing, { meta } from "../landing/landing";
import type { Route } from "./+types/internal-home";

/**
 * The public DeployVera installation keeps its marketing home page. Internal
 * installations set INTERNAL_PANEL_ONLY and use the same build as a panel-only
 * application, so visitors arriving at `/` start at the sign-in screen.
 */
  if (new URL(request.url).hostname === "docs.deployvera.com") return redirect("/docs");
  if (process.env.INTERNAL_PANEL_ONLY === "true") {
    const url = new URL(request.url);
    const destination = `/login${url.search}`;
    return redirect(destination);
  }
}

export { meta };

export default function InternalAwareHome() {
  return <Landing />;
}
