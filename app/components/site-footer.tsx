import { LEGAL_DOCUMENTS } from "../legal/documents";
import { BRAND_NAME, LogoMark } from "./logo";
import { usePreferences } from "../i18n/context";
import type { Language } from "../i18n/config";
import type { TranslationKey } from "../i18n/translations";
import FooterWordmark from "./footer-wordmark";

/** lucide bu sürümde marka ikonlarını içermiyor; basit inline SVG'ler kullanıyoruz. */
type SocialLink = {
  label: string;
  href: string;
  path: string;
  languages?: Language[];
};


  title: TranslationKey;
  links: Array<{ label: TranslationKey; to: string }>;
  {
    title: "footer.colPlatform",
    links: [
      { label: "footer.docker", to: "/docker" },
    ],
  },
  {
    title: "footer.colCompany",
    links: [
      { label: "footer.about", to: "/about" },
      { label: "footer.contact", to: "/contact" },
    ],
  },
  {
    title: "footer.colSupport",
    links: [
      { label: "footer.helpCenter", to: "/help" },
      { label: "footer.status", to: "/status" },
      { label: "footer.ticket", to: "/clientarea/support" },
      { label: "footer.panel", to: "/clientarea" },
    ],
  },
];

  const { t, pick, lang } = usePreferences();

            </p>
          </div>

            <label htmlFor="newsletter-email" className="sr-only">
              {t("footer.emailLabel")}
            </label>
              <input
                id="newsletter-email"
                type="email"
                placeholder={t("auth.emailPlaceholder")}
              />
              </button>
            </div>

            >
                >
          </div>
        </div>
      </div>
      {preWordmark}
      <FooterWordmark />
    </footer>
  );
}
