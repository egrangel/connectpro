@AGENTS.md

# ConnectPro (Connect Upp)

Professionals directory at connectupp.com.br (+ www; alias connectpro-eta.vercel.app). Vercel project `connectpro`
(team `egrangels-projects`, functions in gru1 via `vercel.json` `regions`: keep it, the Neon DB is in sa-east-1).

- Push to `main` deploys production (`vercel-build` runs `prisma migrate deploy`). Work on a branch; merging needs
  Rangel's OK typed in the thread.
- The local embedded DB (`npm run db:local`) crashes silently on the laptop. Preview with wapit-site's
  `npm run db:start` (port 5450), a seeded `connect_preview` database and `next start -p 3100` with
  `DATABASE_URL` pointing there.
- Production theme colours live in the DB (admin: "Restaurar cores padrão da rede"). Visual identity
  "a rede, não o catálogo" shipped in `6ef8a68`.
- From the laptop, TLS to connectupp.com.br fails (curl error 35): measure via the vercel.app alias.
