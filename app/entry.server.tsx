import { PassThrough } from "node:stream";
import { randomBytes } from "node:crypto";

import type { EntryContext, RouterContextProvider } from "react-router";
import { createReadableStreamFromReadable } from "@react-router/node";
import { ServerRouter } from "react-router";
import { isbot } from "isbot";
import type { RenderToPipeableStreamOptions } from "react-dom/server";
import { renderToPipeableStream } from "react-dom/server";
import { internalMode } from "./lib/internal-mode";

import { glitchtipOrigin } from "./observability/config";

export const streamTimeout = 5_000;

function withErrorTrackingOrigin(connectSrc: string) {
  const origin = glitchtipOrigin();
  return origin && !connectSrc.includes(origin) ? `${connectSrc} ${origin}` : connectSrc;
}

function documentCsp(nonce: string, existingPolicy: string | null) {
  if (existingPolicy) {
    // Keep the configured API origin from root headers, including the local
    // development/test API. Only the document script nonce changes here.
    return existingPolicy.split(";").map((part) => part.trim())
      .filter((part) => part && !part.startsWith("script-src "))
      .concat(`script-src 'nonce-${nonce}' 'strict-dynamic' 'self'${internalMode ? "" : " https://challenges.cloudflare.com"}`).join("; ");
  }
  return [
    "default-src 'self'",
    "base-uri 'self'",
    "frame-ancestors 'none'",
    "object-src 'none'",
    // React Router'ın SSR hydration betikleri nonce alır. strict-dynamic,
    // nonce'lu giriş betiğinin güvenli yüklediği modüllere izin verir;
    // eski tarayıcılar güvenli 'self' geri dönüşünü kullanır.
    ...(internalMode ? [
      `script-src 'nonce-${nonce}' 'strict-dynamic' 'self'`,
      "style-src 'self' 'unsafe-inline'",
      "font-src 'self' data:",
      "img-src 'self' data:",
      "frame-src 'none'",
      "connect-src 'self'",
      "form-action 'self'",
      "media-src 'self'",
    ] : [
    `script-src 'nonce-${nonce}' 'strict-dynamic' 'self' https://cdn.paddle.com https://challenges.cloudflare.com`,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://cdn.paddle.com https://*.paddle.com",
    "font-src 'self' https://fonts.gstatic.com data:",
    "img-src 'self' data: https:",
    "frame-src 'self' https://*.paddle.com https://challenges.cloudflare.com https://veyra.deployvera.com",
    withErrorTrackingOrigin("connect-src 'self' https://api.deployvera.com https://*.paddle.com https://dv-analitik.apps.deployvera.com"),
    "form-action 'self' https://*.iyzipay.com https://*.paddle.com",
    "media-src 'self' https://d2ol7oe51mr4n9.cloudfront.net",
    ]),
    ...(process.env.NODE_ENV === "production" ? ["upgrade-insecure-requests"] : []),
  ].join("; ");
}

export default function handleRequest(
  request: Request,
  responseStatusCode: number,
  responseHeaders: Headers,
  routerContext: EntryContext,
  _loadContext: RouterContextProvider,
) {
  // Nonce yalnız bu yanıt için geçerlidir; HTTP header ve HTML aynı değeri
  // taşır. Tahmin edilebilir veya oturumlar arasında paylaşılmış değildir.
  const nonce = randomBytes(16).toString("base64");
  responseHeaders.set("Content-Security-Policy", documentCsp(nonce, responseHeaders.get("Content-Security-Policy")));

  // Start render-blocking styles from the response headers, before React's
  // modulepreload hints can compete for bandwidth on a slow connection.
  if (import.meta.env.PROD) {
    const styles = new Set(routerContext.staticHandlerContext.matches.flatMap(
      match => routerContext.manifest.routes[match.route.id]?.css ?? [],
    ));
    for (const href of styles) responseHeaders.append("Link", `<${href}>; rel=preload; as=style; fetchpriority=high`);

    // Anonymous, read-only marketing documents: the browser may keep a copy but
    // must revalidate it on every use (no-cache). A time-based max-age let a
    // cached page outlive a deploy and request /assets files the new container
    // no longer has (404, broken page). Vary keeps language/theme cookies
    // separate; never share via CDN. Auth, account, billing and form pages keep
    // their own private, no-cache / no-store headers.
    const path = new URL(request.url).pathname.replace(/^\/(tr|en|zh|de|fr)(?=\/|$)/, "") || "/";
    const marketingPage = /^(?:\/|\/(?:about|help|docker|deployvera-paas|predictable-pricing-paas|vercel-alternative|vercel-alternatifi|netlify-alternative|netlify-alternatifi|supabase-migration|supabase-gecis|deploy-from-claude-code|claude-code-ile-deploy|free-docker-hosting|ucretsiz-docker-hosting|heroku-alternative|heroku-alternatifi|ai-integration|yapay-zeka-entegrasyonu|docker-hosting|n8n-hosting|n8n-sunucu|mcp-server-hosting|for-agencies|ajanslar-icin|zeabur-alternative|zeabur-alternatifi|deno-deploy-alternative)|\/blog(?:\/[^/]+)?)$/.test(path);
    const hasSessionHint = /(?:^|;\s*)deployvera_user=/.test(request.headers.get("Cookie") ?? "");
    if (request.method === "GET" && responseStatusCode === 200 && marketingPage && !hasSessionHint && !request.headers.has("Authorization")) {
      responseHeaders.set("Cache-Control", "private, no-cache");
    }
  }

  if (request.method.toUpperCase() === "HEAD") {
    return new Response(null, { status: responseStatusCode, headers: responseHeaders });
  }

  return new Promise<Response>((resolve, reject) => {
    let shellRendered = false;
    const userAgent = request.headers.get("user-agent");
    const readyOption: keyof RenderToPipeableStreamOptions =
      (userAgent && isbot(userAgent)) || routerContext.isSpaMode ? "onAllReady" : "onShellReady";

    let timeoutId: ReturnType<typeof setTimeout> | undefined = setTimeout(
      () => abort(),
      streamTimeout + 1_000,
    );

    const { pipe, abort } = renderToPipeableStream(
      <ServerRouter context={routerContext} url={request.url} nonce={nonce} />,
      {
        nonce,
        [readyOption]() {
          shellRendered = true;
          const body = new PassThrough({
            final(callback) {
              clearTimeout(timeoutId);
              timeoutId = undefined;
              callback();
            },
          });
          const stream = createReadableStreamFromReadable(body);
          responseHeaders.set("Content-Type", "text/html");
          pipe(body);
          resolve(new Response(stream, { headers: responseHeaders, status: responseStatusCode }));
        },
        onShellError(error: unknown) {
          reject(error);
        },
        onError(error: unknown) {
          responseStatusCode = 500;
          if (shellRendered) console.error(error);
        },
      },
    );
  });
}
