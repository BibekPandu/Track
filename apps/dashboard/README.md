# dashboard

Next.js 16 dashboard (App Router, Tailwind 4). Agent rules: [AGENTS.md](AGENTS.md) (the block between the `nextjs-agent-rules` markers is maintained by `next dev`). Run commands from the repo root (see the [root README](../../README.md)).

```bash
npm run dev:dashboard                            # http://localhost:3001
npm run build --workspace=dashboard
```

Environment: copy `.env.example` to `.env.local`. The dashboard reaches data only through the API (`NEXT_PUBLIC_API_URL`).
