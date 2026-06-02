# Architecture — FastAPI (sans Supabase)

> Remplace `BACKEND_SUPABASE.md` · Stack 100 % maîtrisée en Python + React.

## Schéma

```
React Native (client + driver)     Next.js (admin, partenaire, franchise)
              │                              │
              └────────── REST + WebSocket ──┘
                              │
                         FastAPI
                    ┌─────────┼─────────┐
                    ▼         ▼         ▼
              PostgreSQL   Redis    MinIO (S3)
              + PostGIS    GEO      KYC/docs
                    │
              Celery/ARQ (phase 2)
                    │
         Orange SMS · PayDunya · MapBox · OneSignal
```

## Supabase → FastAPI (équivalences)

| Supabase | Remplacement |
|----------|--------------|
| Auth OTP + JWT | `POST /api/v1/auth/otp/*` + python-jose |
| Postgres | PostgreSQL direct + SQLAlchemy + Alembic |
| RLS | Contrôle dans FastAPI (`require_roles`) |
| Storage | MinIO (local) / S3 (prod) |
| Realtime | WebSockets FastAPI + Redis pub/sub |
| Edge Functions | Routes FastAPI + workers Celery |
| PostgREST | Routes REST explicites (OpenAPI) |

## Modules backend (ordre d’implémentation)

1. **auth** — OTP, JWT, rôles ✅ (MVP)
2. **users / drivers / partners** — profils, KYC
3. **rides** — création, statuts, dispatch
4. **pricing** — grilles en DB, cache Redis
5. **wallets / payments** — PayDunya webhooks
6. **admin** — live map, dispatch, règles ✅ (démo)
7. **notifications** — push, SMS, hub messages
8. **storage** — upload KYC via MinIO

## Temps réel (3 règles)

1. GPS 5 s → **Redis GEOADD** uniquement
2. Throttle Postgres → position driver max 1/30 s
3. Admin live → WebSocket `/ws/admin/live` + subscribe Redis

## Apps front

| App | Stack | Design |
|-----|-------|--------|
| Client | React Native (Expo) | Teal `#247f8d` — `../ui_code` |
| Chauffeur | React Native (Expo) | Dark + gold `#F8BB10` — zips WhatsApp |
| Admin | Next.js | Dark ops — `apps/web-admin` |
| Partenaire | Next.js (même repo) | Teal clair + tableaux |

## Déploiement

- **Local** : `docker compose` + `python run.py` + `npm run dev`
- **Prod** : VPS/Dokploy — API Uvicorn ×2, worker Celery, Redis, Postgres managé
