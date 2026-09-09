WORKDIR /app


RUN npm run build

COPY --chown=node:node ./package.json package-lock.json /app/
COPY --from=production-dependencies-env --chown=node:node /app/node_modules /app/node_modules
COPY --from=build-env --chown=node:node /app/build /app/build
WORKDIR /app
USER node
