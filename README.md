# UPJUNOO PRO — Monorepo

Stack cible (sans Supabase) :

| Couche | Technologie |
|--------|-------------|
| **API** | FastAPI + SQLAlchemy + PostgreSQL + Redis |
| **Temps réel** | WebSockets FastAPI + Redis pub/sub |
| **Jobs** | Celery (phase 2) ou ARQ |
| **Mobile client** | React Native (Expo) — voir `apps/mobile-client` |
| **Mobile chauffeur** | React Native (Expo) — voir `apps/mobile-driver` |
| **Web admin / partenaire** | Next.js 15 — voir `apps/web-admin` |

## Démarrage rapide

```bash
# 1. Infra
cd output/upjunooV2/upjunoo-pro
copy .env.example .env
docker compose up -d

# 2. Backend
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
alembic upgrade head
python scripts\seed_admin.py
python scripts\seed_demo.py
python run.py

# 3. Admin web
cd ../apps/web-admin
npm install
npm run dev

# 4. Mobile client (Expo)
cd ../apps/mobile-client
copy .env.example .env
npm install
npx expo start

# 5. Mobile chauffeur (Expo)
cd ../apps/mobile-driver
copy .env.example .env
npm install
npx expo start
```

- API : http://127.0.0.1:8000/docs  
- Admin : http://127.0.0.1:3000  

## Structure

```
upjunoo-pro/
├── backend/           # FastAPI — tout le métier
├── apps/
│   ├── web-admin/     # Next.js back-office (dark ops)
│   ├── mobile-client/ # RN client (migrer depuis ../ui_code)
│   └── mobile-driver/ # RN chauffeur (inspiré WhatsApp zips)
├── packages/design-tokens/
├── docs/
└── docker-compose.yml
```

## UI de référence

Les maquettes WhatsApp + `ui_code` sont documentées dans `docs/UI_INSPIRATION.md`.

Prototype client existant : `../upjunooV2/ui_code/` (Expo, teal `#247f8d`).

## Handoff agent / équipe

**Document principal pour démarrer et terminer le projet :** [`docs/MISE_EN_ACTION.md`](docs/MISE_EN_ACTION.md)
"# upjunno-v2" 
