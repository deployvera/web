import type { IncomingMessage } from "node:http";
import type { TLSSocket } from "node:tls";
import type { Plugin, ProxyOptions } from "vite";

const API_PATH = "^/api(?:/|\\?|$)";
// Local browser name. Production sets `__Host-deployvera_refresh`, which a browser
// refuses on http://localhost (no Secure, Path must be "/"), so locally the cookie is
// stored under the legacy name and translated in both directions.
const AUTH_COOKIE = "deployvera_refresh";
const UPSTREAM_AUTH_COOKIE = "__Host-deployvera_refresh";
const AUTH_COOKIE_NAMES = [AUTH_COOKIE, UPSTREAM_AUTH_COOKIE];
const hasAuthCookieName = (cookie: string) => AUTH_COOKIE_NAMES.some((name) => cookie.startsWith(`${name}=`));
const LOOPBACK_HOST = /^(localhost|127\.0\.0\.1|\[::1\])(?::([1-9]\d{0,4}))?$/i;
const LOOPBACK_ADDRESSES = new Set(["127.0.0.1", "::1", "::ffff:127.0.0.1"]);
const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

type DevApiProxyConfig = {
  target: string;
  origin: string;
  /** Explicitly opt in to a loopback HTTP fixture; never enables remote HTTP. */
  allowLocalHttpTarget?: boolean;
};

type LocalRequest = Pick<IncomingMessage, "headers" | "method" | "socket">;

function isHttpsRequest(req: LocalRequest): boolean {
  return (req.socket as TLSSocket).encrypted === true;
}

function parseBaseUrl(value: string, name: string): URL {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error(`Dev API proxy ${name} must be an absolute URL.`);
  }
  if (url.username || url.password || url.search || url.hash || url.pathname !== "/") {
    throw new Error(`Dev API proxy ${name} must be an origin without credentials, path, query or fragment.`);
  }
  return url;
}

/** Verify the original local request before giving it the upstream's Origin. */
export function isAllowedDevApiRequest(req: LocalRequest): boolean {
  if (!LOOPBACK_ADDRESSES.has(req.socket.remoteAddress ?? "")) return false;
  const host = req.headers.host;
  if (!host || !LOOPBACK_HOST.test(host)) return false;
  let localOrigin: URL;
  try {
    localOrigin = new URL(`${isHttpsRequest(req) ? "https" : "http"}://${host}`);
  } catch {
    return false;
  }
  const port = Number(localOrigin.port || (isHttpsRequest(req) ? 443 : 80));
  if (req.socket.localPort && port !== req.socket.localPort) return false;
  const origin = req.headers.origin;
  if (origin !== undefined && origin !== localOrigin.origin) return false;
  if (!SAFE_METHODS.has(req.method ?? "") && origin === undefined) return false;

  const fetchSite = req.headers["sec-fetch-site"];
  if (fetchSite !== undefined && fetchSite !== "same-origin"
    && !(fetchSite === "same-site" && origin === localOrigin.origin)) return false;
  return true;
}

/** Other apps on localhost must not have their cookies forwarded externally. */
export function filterDevAuthCookie(header: string | undefined): string | undefined {
  const cookie = header?.split(";").map((part) => part.trim()).find(hasAuthCookieName);
  // The API only trusts the `__Host-` name; the legacy name is a time-limited migration path.
  return cookie && `${UPSTREAM_AUTH_COOKIE}=${cookie.slice(cookie.indexOf("=") + 1)}`;
}

/** Keep separate Set-Cookie lines, including expiry dates containing commas. */
export function localizeDevAuthCookies(cookies: string[], localHttps: boolean): string[] {
  return cookies.filter(hasAuthCookieName).map((cookie) => {
    const hostOnly = cookie
      .replace(new RegExp(`^${UPSTREAM_AUTH_COOKIE}=`), `${AUTH_COOKIE}=`)
      .replace(/;\s*domain\s*=[^;]*/gi, "");
    // The local bridge is always /api, including when the production API
    // historically lived below a different reverse-proxy prefix.
    const localPath = /;\s*path\s*=/i.test(hostOnly)
      ? hostOnly.replace(/;\s*path\s*=[^;]*/gi, "; Path=/api")
      : `${hostOnly}; Path=/api`;
    return localHttps ? localPath : localPath.replace(/;\s*secure\s*(?=;|$)/gi, "");
  });
}

export function createDevApiProxy({ target, origin, allowLocalHttpTarget = false }: DevApiProxyConfig): {
  plugins: Plugin[];
  proxy: Record<string, ProxyOptions>;
} {
  const upstream = parseBaseUrl(target, "target");
  const trustedOrigin = parseBaseUrl(origin, "origin");
  const localHttpFixture = allowLocalHttpTarget && upstream.protocol === "http:"
    && LOOPBACK_HOST.test(upstream.host);
  if (upstream.protocol !== "https:" && !localHttpFixture) {
    throw new Error("Dev API proxy target must use HTTPS.");
  }
  if (trustedOrigin.protocol !== "https:") throw new Error("Dev API proxy origin must use HTTPS.");

  const allowedRequests = new WeakSet<IncomingMessage>();
  const plugins: Plugin[] = [{
    name: "deployvera-local-api-guard",
    apply: "serve",
    enforce: "pre",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!new RegExp(API_PATH).test(req.url ?? "")) return next();
        if (!isAllowedDevApiRequest(req)) {
          res.writeHead(403, { "Content-Type": "application/json", "Cache-Control": "no-store" });
          res.end(JSON.stringify({ error: "Local API proxy request rejected." }));
          return;
        }
        allowedRequests.add(req);
        next();
      });
    },
  }];

  const proxy: Record<string, ProxyOptions> = {
    [API_PATH]: {
      target: upstream.origin,
      changeOrigin: true,
      secure: true,
      xfwd: false,
      ws: false,
      configure(proxyServer) {
        proxyServer.on("proxyReq", (proxyReq, req) => {
          if (!allowedRequests.has(req)) {
            proxyReq.destroy(new Error("Local API proxy request rejected."));
            return;
          }
          proxyReq.setHeader("origin", trustedOrigin.origin);
          proxyReq.removeHeader("referer");
          for (const header of proxyReq.getHeaderNames()) {
            if (header === "forwarded" || header === "x-real-ip" || header.startsWith("x-forwarded-")) {
              proxyReq.removeHeader(header);
            }
          }
          const cookie = filterDevAuthCookie(req.headers.cookie);
          if (cookie) proxyReq.setHeader("cookie", cookie);
          else proxyReq.removeHeader("cookie");
        });
        proxyServer.on("proxyRes", (upstreamRes, req) => {
          const cookies = upstreamRes.headers["set-cookie"];
          if (!cookies) return;
          const localized = localizeDevAuthCookies(cookies, isHttpsRequest(req));
          if (localized.length) upstreamRes.headers["set-cookie"] = localized;
          else delete upstreamRes.headers["set-cookie"];
        });
        proxyServer.on("error", (_error, _req, res) => {
          if ("writeHead" in res && !res.headersSent && !res.writableEnded) {
            res.writeHead(502, { "Content-Type": "application/json", "Cache-Control": "no-store" });
            res.end(JSON.stringify({ error: "API is temporarily unavailable." }));
          }
        });
      },
    },
  };
  return { plugins, proxy };
}
