import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import { createDevApiProxy } from "./dev/api-proxy";
import { resolveDevServerSecurity } from "./dev/server-security";

export default defineConfig(({ command, mode }) => {
  const env = { ...loadEnv(mode, process.cwd(), ""), ...process.env };
  const useApiProxy = command === "serve" && mode !== "production" && Boolean(env.DEV_API_PROXY_TARGET);
  if (useApiProxy && env.VITE_API_URL !== "/api") {
    throw new Error("Local API proxy requires VITE_API_URL=/api in .env.development.local");
  }
  const apiProxy = useApiProxy ? createDevApiProxy({
    target: env.DEV_API_PROXY_TARGET!,
    origin: env.DEV_API_PROXY_ORIGIN ?? "https://deployvera.com",
  }) : null;
  const devServerSecurity = resolveDevServerSecurity(env, useApiProxy);

  return {
    resolve: {
      tsconfigPaths: true,
    },
    server: {
      // Vite kendiliğinden PORT değişkenini okumuyor; okumadığı için atanan port
      // yerine hep 5173'ü deniyordu. Değişken yoksa varsayılan port kullanılır.
      port: Number(process.env.PORT) || 5173,
      // Güvenli varsayılan loopback'tir. Telefon/Tailscale erişimi yalnızca
      // DEV_SERVER_HOST + dar DEV_SERVER_ALLOWED_HOSTS ile açıkça etkinleşir.
      host: devServerSecurity.host,
      allowedHosts: devServerSecurity.allowedHosts,
      proxy: apiProxy?.proxy,
    },
  };
});
