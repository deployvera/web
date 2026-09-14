import { PassThrough } from "node:stream";
import { randomBytes } from "node:crypto";

import type { EntryContext, RouterContextProvider } from "react-router";
import { createReadableStreamFromReadable } from "@react-router/node";
import { ServerRouter } from "react-router";
import { isbot } from "isbot";
import type { RenderToPipeableStreamOptions } from "react-dom/server";
import { renderToPipeableStream } from "react-dom/server";

export const streamTimeout = 5_000;

function documentCsp(nonce: string, existingPolicy: string | null) {
  if (existingPolicy) {
    // Keep the configured API origin from root headers, including the local
    // development/test API. Only the document script nonce changes here.
    return existingPolicy.split(";").map((part) => part.trim())
      .filter((part) => part && !part.startsWith("script-src "))
  }
  return [
    "default-src 'self'",
    "base-uri 'self'",
    "frame-ancestors 'none'",
    "object-src 'none'",
    // React Router'ın SSR hydration betikleri nonce alır. strict-dynamic,
    // nonce'lu giriş betiğinin güvenli yüklediği modüllere izin verir;
    // eski tarayıcılar güvenli 'self' geri dönüşünü kullanır.
    "font-src 'self' https://fonts.gstatic.com data:",
    "img-src 'self' data: https:",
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
