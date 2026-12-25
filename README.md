# Sous

A recipe book with an AI sous-chef, built with React, NestJS, PostgreSQL and the Claude API.

> Work in progress. Built step by step; see the commit history.

## Planned features

- Recipe CRUD, search, tags, favorites, portion scaling, shopping list
- AI assistant on every recipe (ingredient swaps, dietary tweaks), streamed from Claude
- "What's in my fridge" recipe suggestions
- Import a recipe from pasted text into structured data
- Cooking mode: one big step at a time

## Stack

React, TypeScript, Vite, Tailwind, TanStack Query · NestJS, TypeORM, PostgreSQL · Claude API

## Getting started

Requirements: Node 22+, pnpm, Docker.

```bash
pnpm install
cp .env.example .env
docker compose up -d
pnpm --filter @sous/api migration:run
pnpm --filter @sous/api start:dev
pnpm --filter @sous/web dev   # in a second terminal
```

The web app runs on http://localhost:5173 and proxies `/api` to the API.

Postgres is exposed on port **5433** to avoid clashing with a local instance on 5432.
The API runs on http://localhost:3000/api, Swagger docs at http://localhost:3000/docs.

### Auth

Register and log in via `/api/auth/*`. The login response returns a short-lived JWT access
token; a rotating refresh token is stored in an httpOnly cookie, and reuse of an old refresh
token revokes the whole session. Set `JWT_ACCESS_SECRET` in `.env` (see `.env.example`).

### Recipes

| Endpoint                                            | Description                                                                     |
| --------------------------------------------------- | ------------------------------------------------------------------------------- |
| `GET /api/recipes`                                  | List with `scope`, `search`, `tag`, `ingredient`, `maxMinutes`, `page`, `limit` |
| `POST /api/recipes`                                 | Create with ingredients, steps and tags                                         |
| `GET /api/recipes/:id`                              | Your own or a public recipe                                                     |
| `PATCH /api/recipes/:id`, `DELETE /api/recipes/:id` | Author only                                                                     |
| `GET /api/tags`                                     | Tags visible to you                                                             |
| `PUT`, `DELETE /api/recipes/:id/favorite`           | Save or unsave a recipe                                                         |
| `GET /api/shopping-list`                            | Your list, unchecked items first                                                |
| `POST /api/shopping-list`                           | Add an item by hand                                                             |
| `POST /api/shopping-list/recipes/:id`               | Add a recipe's ingredients, scaled to `servings`                                |
| `PATCH`, `DELETE /api/shopping-list/:id`            | Check or remove an item                                                         |
| `DELETE /api/shopping-list/checked`                 | Clear checked items                                                             |

### Database migrations

```bash
pnpm --filter @sous/api migration:generate src/database/migrations/<Name>
pnpm --filter @sous/api migration:run
```

## Repository layout

```
apps/api    NestJS REST API
apps/web    React single-page app
```
