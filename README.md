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
```

## Repository layout

```
apps/       web (React) and api (NestJS), added in later steps
packages/   shared types and schemas
```
