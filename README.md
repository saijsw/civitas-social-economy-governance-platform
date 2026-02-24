# Cloudflare Workers Chat Demo

[![Deploy to Cloudflare Workers]([![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/saijsw/civitas-social-economy-governance-platform))](https://deploy.workers.cloudflare.com/?url=${repositoryUrl})

A full-stack real-time chat application built with Cloudflare Workers, Durable Objects, and React. Demonstrates scalable entity storage (Users, Chats, Messages) using a single shared Global Durable Object with indexes for efficient listing and CRUD operations.

## Features

- **Scalable Backend**: Cloudflare Workers with Hono routing and Durable Objects for stateful entities (one DO per User/Chat).
- **Entity Management**: Automatic indexing, pagination, concurrent-safe mutations, and seeding.
- **Real-time Chat**: Chat boards storing messages with optimistic updates.
- **Modern Frontend**: React 18, Vite, shadcn/ui components, TanStack Query for data fetching/mutations.
- **Type-Safe**: Shared types between frontend/backend, full TypeScript support.
- **Responsive UI**: Tailwind CSS, dark mode, sidebar layout, mobile-friendly.
- **Production-Ready**: CORS, error handling, logging, client error reporting.
- **Zero-Cold-Starts**: Durable Objects ensure instant responses.

## Tech Stack

- **Backend**: Cloudflare Workers, Hono, Durable Objects, TypeScript
- **Frontend**: React 18, Vite, TypeScript, Tailwind CSS, shadcn/ui, Lucide React
- **Data**: TanStack Query, Zod (validation-ready), Immer (immutable updates)
- **Utils**: clsx, tailwind-merge, react-hook-form, framer-motion
- **DevOps**: Bun, Wrangler, ESLint, Prettier

## Quick Start

### Prerequisites

- [Bun](https://bun.sh/) (package manager)
- [Cloudflare Wrangler CLI](https://developers.cloudflare.com/workers/wrangler/install-and-update/)
- Cloudflare account (free tier sufficient)

### Installation

1. Clone the repository:
   ```bash
   git clone <your-repo-url>
   cd <project-name>
   ```

2. Install dependencies:
   ```bash
   bun install
   ```

3. Generate Worker types:
   ```bash
   bun run cf-typegen
   ```

### Local Development

1. Start the development server:
   ```bash
   bun run dev
   ```
   - Frontend: http://localhost:3000 (or ${PORT:-3000})
   - Backend APIs: Served via Worker proxy

2. In another terminal, preview the built app:
   ```bash
   bun run preview
   ```

3. Lint and type-check:
   ```bash
   bun run lint
   ```

### Usage Examples

- **List Users**: `GET /api/users?limit=10&cursor=abc`
- **Create User**: `POST /api/users` `{ "name": "John Doe" }`
- **List Chats**: `GET /api/chats`
- **Send Message**: `POST /api/chats/:chatId/messages` `{ "userId": "u1", "text": "Hello!" }`
- **Delete Many**: `POST /api/users/deleteMany` `{ "ids": ["id1", "id2"] }`

Seed data (users/chats) auto-populates on first request.

Frontend demonstrates full CRUD via TanStack Query mutations and infinite queries.

## Deployment

1. Build the project:
   ```bash
   bun run build
   ```

2. Deploy to Cloudflare Workers:
   ```bash
   bun run deploy
   ```
   - Configured via `wrangler.jsonc`
   - Assets served as SPA fallback
   - Durable Objects auto-migrate

[![Deploy to Cloudflare Workers]([![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/saijsw/civitas-social-economy-governance-platform))](https://deploy.workers.cloudflare.com/?url=${repositoryUrl})

**Note**: Set up Cloudflare account and login via `npx wrangler login` before deploying.

## Project Structure

```
├── src/              # React frontend (Vite + shadcn/ui)
├── worker/           # Cloudflare Workers backend (Hono + Durable Objects)
├── shared/           # Shared types/mock data
├── tailwind.config.js # UI theming
└── wrangler.jsonc    # Worker config
```

## Customization

- **Add Entities**: Extend `IndexedEntity` in `worker/entities.ts`, add routes in `worker/user-routes.ts`
- **Frontend Pages**: Edit `src/pages/HomePage.tsx` or add routes in `src/main.tsx`
- **UI Components**: Use shadcn/ui via `npx shadcn-ui@latest add <component>`
- **API Extensions**: Import `userRoutes(app)` in `worker/user-routes.ts`
- **Sidebar**: Customize `src/components/app-sidebar.tsx`

**Do not modify** `worker/core-utils.ts`, `worker/index.ts` (hot-reload protected).

## Scripts

| Command | Description |
|---------|-------------|
| `bun run dev` | Start dev server |
| `bun run build` | Build for production |
| `bun run preview` | Local preview |
| `bun run deploy` | Deploy to Cloudflare |
| `bun run lint` | Lint code |
| `bun run cf-typegen` | Generate Worker types |

## Troubleshooting

- **Worker Routes Fail**: Restart dev server; dynamic import hot-reloads `user-routes.ts`
- **Durable Objects**: Ensure `wrangler.jsonc` migrations run on deploy
- **Types**: Run `bun run cf-typegen` after Worker changes
- **Bun Issues**: `rm -rf node_modules/.vite` and `bun install`

## Contributing

1. Fork & clone
2. Install & dev server
3. Create feature branch
4. Submit PR

See [Cloudflare Workers Docs](https://developers.cloudflare.com/workers/) for advanced usage.

## License

MIT License. See [LICENSE](LICENSE) for details.