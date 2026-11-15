import { LogoMark, LogoWordmark } from "../components/logo";
import { usePreferences } from "../i18n/context";

export default function ComingSoon() {
  const { pick } = usePreferences();
  return (
    <main className="flex min-h-svh items-center justify-center bg-bg px-6 py-16 text-center">
      <section className="w-full max-w-2xl">
        <div className="inline-flex items-center gap-3 text-fg">
          <LogoMark size={36} />
          <LogoWordmark className="text-3xl" />
        </div>
        <h1 className="mt-14 text-5xl font-semibold tracking-[-0.055em] text-fg sm:text-7xl">
          {pick({ tr: "Çok yakında.", en: "Coming soon.", de: "Demnächst.", fr: "Bientôt disponible.", zh: "即将上线。" })}
        </h1>
        <p className="mt-6 text-base leading-relaxed text-fg-muted sm:text-lg">
          {pick({ tr: "Yeni DeployVera deneyimini hazırlıyoruz.", en: "We’re preparing the new DeployVera experience.", de: "Wir bereiten das neue DeployVera-Erlebnis vor.", fr: "Nous préparons la nouvelle expérience DeployVera.", zh: "我们正在准备全新的 DeployVera 体验。" })}
        </p>
      </section>
    </main>
  );
}
