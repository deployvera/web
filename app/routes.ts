

  // Kimlik doğrulama
  route("login", "auth/login.tsx"),
  route("register", "auth/signup.tsx"),
  route("forgot-password", "auth/forgot-password.tsx"),

  // Sözleşmeler ve politikalar
  route("legal", "legal/legal-index.tsx"),
  route("legal/:slug", "legal/legal-document.tsx"),

  // Eski yol — panele yönlendirir
  route("client-panel", "routes/client-panel.tsx"),

  // Müşteri paneli
  route("clientarea", "clientarea/clientarea-layout.tsx", [
    index("clientarea/dashboard/dashboard.tsx"),
    route("services", "clientarea/services/services.tsx"),
    route("domains", "clientarea/domains/domains.tsx"),
    route("invoices", "clientarea/invoices/invoices.tsx"),
    route("support", "clientarea/support/support.tsx"),
    route("settings", "clientarea/settings/settings.tsx"),
    route("profile", "clientarea/profile/profile.tsx"),
  ]),
] satisfies RouteConfig;
