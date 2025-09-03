# Trip Planner Backend (Fastify + TypeScript + MongoDB)

## Scripts
- `pnpm dev` or `npm run dev` — start dev server (TSX)
- `npm run build && npm start` — build and run
- `npm test` — minimal route smoke test

## Env
Create `.env` (copy `.env.example`):

```
MONGODB_URI=mongodb://localhost:27017/trip_planner
PORT=4000
CORS_ORIGIN=http://localhost:3000
```

## Run
```
npm install
npm run dev
```

Open Swagger UI: `http://localhost:4000/docs`
