

  // Kimlik doğrulama

  // Sözleşmeler ve politikalar

  // Eski yol — panele yönlendirir
  route("client-panel", "routes/client-panel.tsx"),

  // Müşteri paneli
  route("clientarea", "clientarea/clientarea-layout.tsx", [
    index("clientarea/dashboard/dashboard.tsx"),
    route("settings", "clientarea/settings/settings.tsx"),
    route("profile", "clientarea/profile/profile.tsx"),
  ]),
] satisfies RouteConfig;
