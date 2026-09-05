
  route("client-panel", "routes/client-panel.tsx"),

  route("clientarea", "clientarea/clientarea-layout.tsx", [
    index("clientarea/dashboard/dashboard.tsx"),
    route("settings", "clientarea/settings/settings.tsx"),
    route("profile", "clientarea/profile/profile.tsx"),
  ]),
] satisfies RouteConfig;
