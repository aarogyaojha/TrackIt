# TrackIt

Multi-tenant ticketing and public status-tracking SaaS for service businesses.

Staff of repair shops, mechanics, tailors and electronics centers log customer items as tickets and get a unique QR code and link. Customers check live progress on a lightweight public page, with no login.

<p>
  <img src="docs/screenshots/1.png" alt="Public tracking page" width="32%" />
  <img src="docs/screenshots/2.png" alt="Organization dashboard" width="32%" />
  <img src="docs/screenshots/3.png" alt="Ticket detail with QR code" width="32%" />
</p>

## Features

- **Multi-tenancy:** data isolated per organization, with custom slugs and reserved-slug protection.
- **Onboarding and approval:** self-service organization registration with optional superadmin approval.
- **Custom workflows:** each organization defines its own ordered stages (2 to 12) with customer-facing labels. Invalid jumps and deleting in-use statuses are blocked.
- **Subscription plans:** `FREE`, `BASIC` and `PRO` tiers with enforced limits on active tickets, monthly tickets, staff users and workflows.
- **Public tracking:** a privacy-preserving page per ticket (`/:orgSlug/t/:code`) and an organization portal (`/:orgSlug`) where customers search by ticket code or phone number.
- **QR codes and counter signage:** generated QR codes linking to the tracking portal, with printable counter-stand posters.
- **Superadmin console:** approve, reject or suspend organizations, change plans and manage platform settings.
- **Authentication and security:** short-lived JWT access tokens held in memory, rotating httpOnly refresh cookies, and role-based access control (`SUPERADMIN`, `ORG_ADMIN`, `ORG_STAFF`).
- **Rate limiting:** separate limits for general requests, auth endpoints and public lookups.

## Tech stack

| Layer | Technologies |
| :--- | :--- |
| Backend (`apps/api`) | NestJS, TypeScript, MongoDB (Mongoose), Swagger, Passport JWT, Throttler, Terminus health checks |
| Frontend (`apps/web`) | Next.js (App Router), React, Tailwind CSS, shadcn/ui, TanStack Query, Redux Toolkit, react-hook-form, Zod |
| Monorepo and tooling | Turborepo, npm workspaces, Docker Compose, ESLint, Prettier |
| Testing | Jest, Supertest, mongodb-memory-server |

## Getting started

Requires Node.js 20 or higher, npm, and Docker (MongoDB runs as a replica set for transactions).

```bash
git clone https://github.com/aarogyaojha/TrackIt.git
cd TrackIt
npm install
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
docker compose up -d
npm run seed:superadmin --workspace=api
npm run dev
```

Set `SUPERADMIN_EMAIL` and `SUPERADMIN_PASSWORD` in `apps/api/.env` before seeding, or the script exits with an error.

- Web: http://localhost:3000
- API: http://localhost:4000/api/v1
- Swagger: http://localhost:4000/api/docs
- Health check: http://localhost:4000/health

## Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start all apps in development mode |
| `npm run build` | Build all apps and packages |
| `npm run lint` | Lint all workspaces |
| `npm run test` | Run tests in all workspaces |
| `npm run test:e2e --workspace=api` | Run API end-to-end tests |
| `npm run seed:users --workspace=api` | Seed users for every role and a demo organization |
| `npm run backfill:workflows --workspace=api` | Provision default workflows and migrate legacy tickets |

## Email configuration

Set `EMAIL_PROVIDER=resend` (default) or `EMAIL_PROVIDER=smtp` in `apps/api/.env`.

Gmail SMTP is for development and pilots only:

1. Enable 2-Step Verification on the Google account.
2. Create a 16-character App Password under Google Account, Security, App passwords.
3. Set `EMAIL_PROVIDER=smtp`, `SMTP_USER`, `SMTP_PASS` (the App Password) and `EMAIL_FROM="TrackIt <your-account@gmail.com>"`. `EMAIL_REPLY_TO` is optional.

Gmail allows 500 recipients a day for personal accounts and 2,000 for Google Workspace, so use Resend or another transactional provider in production.

## Documentation

- [System architecture](ARCHITECTURE.md): multi-tenancy design, request lifecycle, auth patterns and limitations
- [Engineering conventions](AGENTS.md): layering, constants, response envelopes and code guidelines
- [Contributing](CONTRIBUTING.md)
- Swagger UI at `/api/docs` when the API is running

## License

Copyright (c) 2026 Aarogya Ojha. All rights reserved. Viewing and evaluation only. See [LICENSE](LICENSE).