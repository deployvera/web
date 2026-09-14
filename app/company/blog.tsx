import type { Route } from "./+types/blog";
import PageShell from "../components/page-shell";
import { usePreferences } from "../i18n/context";

}


export default function Blog() {
  const { lang } = usePreferences();
  return (
    <PageShell>
      <div className="mx-auto max-w-6xl px-5 py-24 sm:px-6 sm:py-32">
        </div>
      </div>
    </PageShell>
  );
}
