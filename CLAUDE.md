# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Architecture Overview

This is a **hybrid React Router + Hono template** running on Cloudflare Workers. It combines:

- **React Router 7** for frontend routing and SSR
- **Hono** for backend API server
- **oRPC** for type-safe RPC endpoints with OpenAPI support
- **Drizzle ORM** for database interactions with PostgreSQL (Neon)
- **Cloudflare Workers** as the deployment target

### Key Integration Points

1. **worker.ts** - Entry point that uses `hono-react-router-adapter` to handle both React Router and Hono requests
2. **load-context.ts** - Defines `AppLoadContext` type augmentation, providing both Cloudflare and Hono context to React Router loaders/actions
3. **server/index.ts** - Hono app with oRPC handler mounted at `/rpc/*` prefix
4. **server/routes/** - oRPC route definitions (e.g., `planet.ts`) with Zod schemas and type-safe handlers
5. **vite.config.ts** - Uses `serverAdapter` to integrate Hono dev server with React Router dev mode

### Context Flow

- React Router loaders/actions receive `context.hono.context` and `context.cloudflare`
- oRPC endpoints can access context passed to the handler (headers, user auth, etc.)
- The `getLoadContext` function in `load-context.ts` enriches the context with custom properties

## Development Commands

```bash
# Start dev server (React Router + Hono hot reload)
pnpm dev

# Build for production
pnpm build

# Start Wrangler dev server (Cloudflare Workers simulation)
pnpm start

# Type generation for React Router
pnpm typegen

# Linting
pnpm lint              # Run all linters
pnpm lint:fmt          # Check Prettier formatting
pnpm lint:tsc          # TypeScript type checking
pnpm lint:eslint       # ESLint

# Format code
pnpm fmt

# Deploy to Cloudflare Workers
pnpm deploy
```

## Database Management

This project uses Drizzle ORM with PostgreSQL (Neon).

```bash
# Generate migration from schema changes
pnpm drizzle-kit generate

# Apply migrations to database
pnpm drizzle-kit migrate

# Open Drizzle Studio (database GUI)
pnpm drizzle-kit studio
```

### Database Configuration

- Schema files: `database/schemas/` (all schemas exported from `index.ts`)
- Migrations: `database/migrations/`
- Connection: `database/connection.ts` (exports `db` instance using Neon serverless HTTP adapter)
- Config: `drizzle.config.ts` (uses `DATABASE_URL` from `.env`)

**Important**: Set `DATABASE_URL` in `.env` before running migrations. Use `.dev.vars.sample` as reference.

### Using the Database

Import the `db` instance from `database/connection.ts` in oRPC handlers or React Router loaders/actions:

```typescript
import db from '~/database/connection'
import { usersTable } from '~/database/schemas'

// In oRPC handler
.handler(async ({ input }) => {
  const users = await db.select().from(usersTable)
  return users
})

// In React Router loader
export async function loader({ context }: Route.LoaderArgs) {
  const users = await db.select().from(usersTable)
  return { users }
}
```

## Adding New oRPC Endpoints

1. Create route file in `server/routes/` with Zod schemas and handlers
2. Export router object with named procedures (e.g., `list`, `find`, `create`)
3. Import and add to `server/routes/index.ts` router object
4. Endpoints auto-mount to `/rpc/{route-name}/{procedure}` via OpenAPI handler

### Example Structure (see `server/routes/planet.ts`):

```typescript
import { os } from '@orpc/server'
import * as z from 'zod'

export const listSomething = os
  .route({ method: 'GET', path: '/things' })
  .input(z.object({ /* ... */ }))
  .output(z.array(/* ... */))
  .handler(async ({ input }) => { /* ... */ })

export const router = {
  list: listSomething,
  // ...more procedures
}
```

## TypeScript Configuration

- `tsconfig.json` - React Router app config
- `tsconfig.cloudflare.json` - Cloudflare Workers environment (includes server code)
- `tsconfig.node.json` - Build tools config

## Environment Variables

- `.env` - Local development variables (DATABASE_URL, etc.)
- `.dev.vars.sample` - Template for Cloudflare Workers dev vars
- `wrangler.toml` - Cloudflare Workers config with vars for production

## Important Notes

- **SSR is enabled** by default in `react-router.config.ts`
- The Hono app is accessible during development but **oRPC routes are the primary backend API pattern**
- Use `context` from loaders/actions to access database, environment vars, and Cloudflare bindings
- The `parseJWT` function in `server/routes/planet.ts` is a dummy implementation for demonstration only
