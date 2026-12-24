FROM node:26.15.1-alpine AS dependencies-env
WORKDIR /app
COPY package.json package-lock.json ./
# Güvenlik kapısı: izinsiz kritik/yüksek üretim açığı varsa build burada durur ve Coolify çalışan önceki sürümü olduğu gibi bırakır
# (docs/dependency-security-gate.md). Önceki sürüme dönmek için Coolify'da Rollback kullan: yeniden build etmez, kapıya takılmaz.
COPY scripts/security ./scripts/security
COPY security ./security
RUN node scripts/security/audit-gate.mjs --mode=build
RUN --mount=type=cache,id=deployvera-web-npm,target=/root/.npm,sharing=locked npm ci --no-audit --no-fund

FROM dependencies-env AS production-dependencies-env
RUN --mount=type=cache,id=deployvera-web-npm,target=/root/.npm,sharing=locked npm prune --omit=dev --ignore-scripts --no-audit --no-fund

FROM dependencies-env AS build-env
COPY . .
RUN npm run build
# Tarayıcıya giden JS'i BLA ile rotaya göre kademeli ve boyut bütçeli sertleştir (admin bankrupt, müşteri paneli maximum/balanced,
# landing balanced; ortak chunk'lara dokunulmaz). Hata/bütçe aşımı/zaman aşımında dosya olduğu gibi kalır, derleme kırılmaz.
# Sonuçlar BuildKit önbelleğinde tutulur: değişmeyen chunk için BLA tekrar çalışmaz. Kapatmak için build arg/ortamında BLA_HARDEN=off
# (eski BLA_LANDING=off da çalışır). Önbellek içerik karmalı ve atomik yazıldığı için sharing=shared (paralel derlemeler birbirini beklemez).
# Ayrıntı: scripts/harden-client.mjs
ARG BLA_HARDEN
ARG BLA_LANDING
RUN --mount=type=cache,id=deployvera-web-bla,target=/root/.cache/bla,sharing=shared BLA_CACHE_DIR=/root/.cache/bla node scripts/harden-client.mjs

FROM node:26.15.1-alpine
RUN apk add --no-cache curl
# Çalışma zamanında npm/corepack/yarn gerekmez (CMD doğrudan node çalıştırır). İmajla gelen gömülü npm bağımlılıkları
# (tar, glob…) imaj taramalarında uyarı üretmesin ve saldırı yüzeyi olmasın diye kaldırılır; apk upgrade Alpine yamalarını alır.
RUN apk upgrade --no-cache \
 && rm -rf /usr/local/lib/node_modules/npm /usr/local/lib/node_modules/corepack /usr/local/bin/npm /usr/local/bin/npx /usr/local/bin/corepack /opt/yarn-* /usr/local/bin/yarn /usr/local/bin/yarnpkg
COPY --chown=node:node ./package.json package-lock.json /app/
COPY --from=production-dependencies-env --chown=node:node /app/node_modules /app/node_modules
COPY --from=build-env --chown=node:node /app/build /app/build
WORKDIR /app
USER node
# Fast start probe, slow steady probe: during the start period Docker runs the check every second, so the
# container is "healthy" within ~1-2 s of listening; afterwards it only costs one docker exec per minute.
# Coolify (healthcheck disabled in its settings) reads this one and sleeps the whole start period before its first
# docker inspect, so the start period is kept just above the real boot time (react-router-serve listens in ~2 s).
# Raise it again once the Coolify start-period poll patch (coolify-patches/zero-downtime-swap.py) is installed.
HEALTHCHECK --interval=60s --timeout=5s --start-period=6s --start-interval=1s --retries=3 \
  CMD curl -fsS http://localhost:3000/api/health >/dev/null || exit 1
# Exec form without npm: SIGTERM reaches react-router-serve directly, which stops accepting and closes idle keep-alive sockets.
CMD ["node", "node_modules/@react-router/serve/bin.cjs", "./build/server/index.js"]
