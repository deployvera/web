import type { Route } from "./+types/blog";
import PageShell from "../components/page-shell";
import { usePreferences } from "../i18n/context";

}


export default function Blog() {
  const { lang } = usePreferences();
}
