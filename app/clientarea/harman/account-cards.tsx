import { Link } from "react-router";
import { useAuth } from "../../api/auth";
import { LanguageSelect, ThemeToggle } from "../../components/preference-controls";
import { usePreferences } from "../../i18n/context";
import { hc } from "./copy";
import { initialsOf } from "./harman-shell";

/** Profile row shown first on the Harman account page; editing stays on the existing profile route. */
export function HarmanProfileCard() {
  const { pick } = usePreferences();
  const { user } = useAuth();
  const name = [user?.name, user?.surname].filter(Boolean).join(" ");
  return (
    <section className="panel-glass-card dv-card hm-set">
      <p className="dv-eyebrow">{pick(hc.profile)}</p>
      <div className="hm-set-row">
        <span className="hm-av" aria-hidden="true">{initialsOf(user)}</span>
        <span className="hm-set-text"><b>{name || user?.email}</b>{name && <small>{user?.email}</small>}</span>
        <Link to="/clientarea/profile" className="hm-btn hm-btn--sm">{pick(hc.edit)}</Link>
      </div>
    </section>
  );
}

/** Language and theme, using the same controls as the rest of the site. */
export function HarmanAppearanceCard() {
  const { pick } = usePreferences();
  return (
    <section className="panel-glass-card dv-card hm-set">
      <p className="dv-eyebrow">{pick(hc.appearance)}</p>
      <div className="hm-set-row"><span className="hm-set-text"><b>{pick(hc.language)}</b></span><LanguageSelect /></div>
      <div className="hm-set-row"><span className="hm-set-text"><b>{pick(hc.theme)}</b></span><ThemeToggle /></div>
    </section>
  );
}
