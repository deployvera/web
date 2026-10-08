WORKDIR /app
COPY package.json package-lock.json ./


RUN npm run build

RUN apk add --no-cache curl
COPY --chown=node:node ./package.json package-lock.json /app/
COPY --from=production-dependencies-env --chown=node:node /app/node_modules /app/node_modules
COPY --from=build-env --chown=node:node /app/build /app/build
WORKDIR /app
USER node
