import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import { existsSync, readdirSync, rmSync, rmdirSync } from "node:fs";
import { join } from "node:path";
import { defineConfig, loadEnv, type Plugin } from "vite";
import { createDevApiProxy } from "./dev/api-proxy";
import { mockApi } from "./dev/mock-api";
import { resolveDevServerSecurity } from "./dev/server-security";

// Üretilen dosya adları HTML'de (modulepreload, script src) göründüğü için marka adı içermez (Internal Workspace kuralı).
export const neutralAssetName = (name: string) => name.replace(/deployvera|veyra|vera/gi, "app");

/**
 * Internal Workspace derlemesinde public/ altındaki marka adlı dosyalar (deployvera-*.png/svg vb.) paketten çıkarılır;
 * böylece build/client'ta yola marka adı sızmaz. Barındırılan derleme etkilenmez (yalnız VITE_INTERNAL_MODE=true).
 */
export const removeBrandNamedPublicFiles = (clientDir: string): string[] => {
  const removed: string[] = [];
  const walk = (dir: string): boolean => {
    let empty = true;
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) {
        if (/deployvera|veyra|vera/i.test(entry.name)) { rmSync(path, { recursive: true, force: true }); removed.push(path); continue; }
        if (walk(path)) { rmdirSync(path); continue; }
        empty = false;
      } else if (/deployvera|veyra|vera/i.test(entry.name)) {
        rmSync(path, { force: true });
        removed.push(path);
      } else empty = false;
    }
    return empty;
  };
  if (existsSync(clientDir)) walk(clientDir);
  return removed;
};

const internalBrandFreeClient = (): Plugin => ({
  name: "internal-brand-free-client",
  apply: "build",
  // Her ortamın (istemci, sunucu) kapanışında çalışır; idempotenttir ve istemci çıktısı yoksa bir şey yapmaz.
  closeBundle() { removeBrandNamedPublicFiles(join(process.cwd(), "build", "client")); },
});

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
    // React Router, istemci çıktısını yalnızca environments.client altındaki output ayarından okur.
    environments: {
      client: {
        build: {
          rolldownOptions: {
            output: {
              entryFileNames: (chunk: { name: string }) => `assets/${neutralAssetName(chunk.name)}-[hash].js`,
              chunkFileNames: (chunk: { name: string }) => `assets/${neutralAssetName(chunk.name)}-[hash].js`,
              assetFileNames: (asset: { names?: string[] }) => {
                const base = neutralAssetName((asset.names?.[0] ?? "asset").replace(/\.[^.]+$/, ""));
                return `assets/${base}-[hash][extname]`;
              },
            },
          },
        },
      },
    },
    plugins: [...(env.VITE_MOCK_API === "true" ? [mockApi()] : []), ...(apiProxy?.plugins ?? []), tailwindcss(), reactRouter(), ...(env.VITE_INTERNAL_MODE === "true" ? [internalBrandFreeClient()] : [])],
    resolve: {
      tsconfigPaths: true,
    },
    // Soğuk önbellekte bağımlılıklar sayfa gezilirken tek tek keşfedilince Vite yeniden paketleyip sayfayı
    // yeniler (CI'da E2E testleri bu yarışta takılıyordu); tüm uygulama kaynağını baştan tarat.
    optimizeDeps: {
      entries: ["app/**/*.{ts,tsx}", "!app/**/*.d.ts"],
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
