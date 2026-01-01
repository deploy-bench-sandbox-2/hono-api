# hono-api

A small stateless JSON API built with Hono and TypeScript. It has no database. The Hono application lives in `src/app.ts` and only uses web standard APIs, so it is runtime-agnostic. `src/server.ts` runs it on Node with `@hono/node-server`.

Endpoints:

- `GET /` lists the endpoints.
- `GET /convert?from=c&to=f&value=20` converts a temperature between `c`, `f` and `k`.
- `GET /slugify?text=Hello World` returns a URL-friendly slug.
- `GET /health` returns `{"app":"hono-api","status":"ok","checks":{}}`. With `?nonce=<1-64 chars of A-Za-z0-9_->` the nonce is echoed back in `nonce`; other characters give a 400.

Environment variables:

- `PORT`: port the Node server listens on. Default `8080`. It binds to `0.0.0.0`.
