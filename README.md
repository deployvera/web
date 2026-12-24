# DeployVera Web

The public site, documentation and customer dashboard of the [DeployVera](https://deployvera.com) deploy platform.

- **License:** [FSL-1.1-ALv2](LICENSE), source-available. You may read, run and change it, but not offer it to others as a commercial product or service that competes with it. Each version becomes Apache-2.0 two years after it is published.
- **Trademarks:** the DeployVera name and logo are not licensed. Brand files under `public/` and the brand name in the code are included so the app builds as it runs at DeployVera; replace them if you run your own copy.

## Where it fits

- [`deployvera/api`](https://github.com/deployvera/api): the control-plane API this app is a client of. The app holds no business data of its own: prices, quotas and plan state come from the API.
- [`deployvera/web-admin`](https://github.com/deployvera/web-admin): the admin UI, shipped as an overlay on this repository.
- [`deployvera/api-admin`](https://github.com/deployvera/api-admin): the admin side of the API.
- [`deployvera/engine`](https://github.com/deployvera/engine): the platform engine (Rust).

## Run it

Requirements: Node.js `>=24 <25`.

```sh
cp .env.example .env
npm ci
VITE_MOCK_API=true npm run dev   # http://127.0.0.1:5173, sample data, no API needed
npm run dev                      # against an API at VITE_API_URL (default http://localhost:8000/api)
```

```sh
npm run typecheck
npm run test:unit
npm run build && npm start
```

Read `.env.example` for the settings. Legal pages, company details and contact addresses in this repository are DeployVera's own; replace them before serving your own users.

`VITE_INTERNAL_MODE=true` builds a panel-only variant for an internal installation (no public site, no prices, no self sign-up).

## Admin UI

The admin routes (`/tiramisu`) are added by copying the overlay over a checkout of this repository:

```sh
git clone https://github.com/deployvera/web-admin ../web-admin
cp -R ../web-admin/app ../web-admin/tests ../web-admin/scripts .
```

Without it the app builds and runs, and `/tiramisu` has no route of its own. A few Playwright tests in `tests/e2e/` visit admin pages and need the overlay.

## Security

See [SECURITY.md](SECURITY.md). Please report vulnerabilities privately.
