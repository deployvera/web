import type { Plugin } from "vite";

/**
 * Yalnızca yerel önizleme: VITE_MOCK_API=true iken `npm run dev` /api isteklerine sahte veri döner.
 * apply:"serve" olduğu için derlemeye girmez; yalnız loopback isteklerine yanıt verir.
 */
};
const service = {
  started_at: "2026-11-01T00:00:00Z", period_ends_at: "2027-01-01T00:00:00Z", created_at: "2026-11-01T00:00:00Z",
};

export function mockApi(): Plugin {
  return {
    name: "deployvera-mock-api",
    apply: "serve",
    configureServer(server) {
        const path = (req.url ?? "").split("?")[0];
        const remote = req.socket.remoteAddress ?? "";
        const route = path.slice(4);
      });
    },
  };
}
