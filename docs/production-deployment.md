# Production deployment

Deployments run from [`.github/workflows/deploy.yml`](../.github/workflows/deploy.yml)
when changes reach `main`. The workflow builds and publishes the web, server,
and renderer images to GitHub Container Registry, then deploys the stack to the
VPS with Docker Compose.

## Domains

The production platform uses these hosts:

| Purpose | Host |
| --- | --- |
| App | `klero.app` |
| API | `api.klero.app` |
| Media | `media.klero.app` |
| Published sites | `*.klero.app` |

`app.klero.app` and `www.klero.app` redirect to `klero.app`. Caddy receives
its configuration from `infra/caddy/Caddyfile.prod`, which the deployment
workflow copies to the VPS on every deployment.

Cloudflare must proxy the apex, API, media, and wildcard records to the VPS.
Use Full (strict) TLS and install a Cloudflare Origin Certificate covering
`klero.app` and `*.klero.app` at the certificate paths referenced by the
production Caddy configuration.

## GitHub Actions configuration

The following are **repository variables** because Vite embeds them in the
browser bundle; they are not secrets:

| Variable | Production value |
| --- | --- |
| `VITE_SERVER_URL` | `https://api.klero.app` |
| `VITE_PUBLIC_DOMAIN` | `klero.app` |
| `VITE_STRIPE_PUBLISHABLE_KEY` | Stripe publishable key (`pk_...`) |
| `PRODUCTION_URL` | `https://klero.app` (optional; this is the fallback) |
| `VPS_DEPLOY_PATH` | `/opt/sme-suite` (optional; this is the fallback) |

The workflow requires these **GitHub Actions secrets** only to reach and
authenticate the deployment host:

| Secret | Purpose |
| --- | --- |
| `VPS_HOST` | VPS hostname or IP |
| `VPS_USER` | Dedicated deployment user |
| `VPS_SSH_KEY` | Private key for that user |
| `VPS_PORT` | Optional SSH port; defaults to `22` |
| `GHCR_PAT` | Optional registry token; otherwise the workflow uses the short-lived `GITHUB_TOKEN` |

Store the VPS secrets in the GitHub `production` environment and protect that
environment. The build jobs deliberately do not target the production
environment: they require only public Vite configuration, while the deploy job
is the only job that can access the VPS.

## Runtime secrets with Infisical

Application runtime secrets do not belong in GitHub Actions. Before starting
Docker Compose, the VPS authenticates to Infisical and exports the `prod`
environment to `/opt/sme-suite/.env`. `docker-compose.prod.yml` passes that
file to the running containers.

Install the Infisical CLI on the VPS and create this untracked, mode-600 file
as the deployment user:

```dotenv
# /opt/sme-suite/.infisical-vps.env
INFISICAL_CLIENT_ID=...
INFISICAL_CLIENT_SECRET=...
INFISICAL_PROJECT_ID=...
```

Use an Infisical machine identity with Universal Auth and read-only access to
the project’s `prod` environment. The deployment workflow exchanges these
credentials for a short-lived token and runs `infisical export` itself; never
commit this bootstrap file or the generated `.env`.

`production.env.example` is the inventory of production keys to add to
Infisical. It must never contain real secret values.

## Build filters

Turbo and Bun filters use workspace package names, not directory names. The
web and server package names are `@sme-suite/web` and `@sme-suite/server`.

Use:

```bash
bunx turbo run build --filter=@sme-suite/web... --filter=@sme-suite/server...
bun run --filter @sme-suite/web build
```

Do not use `web` or `server` as bare filters; Turbo reports that no matching
workspace package exists.

## Verification

Before merging a deployment change, run the CI-equivalent build with non-secret
placeholder values:

```bash
VITE_SERVER_URL=https://api.klero.app \
VITE_PUBLIC_DOMAIN=klero.app \
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_validation \
./node_modules/.bin/turbo run build \
  --filter=@sme-suite/web... \
  --filter=@sme-suite/server...
```
