# Changelog — UPJUNOO PRO

## 2026-06-01 — Phase 3 back-office admin

- Live Ops : données réelles Postgres + Redis GEO (`admin_live_service`)
- Auth admin OTP + pages `/login`, `/kyc`, `/users`, `/rides`
- Actions : assigner course, approuver/rejeter KYC, suspendre utilisateur
- Polling 8 s + WebSocket `/ws/admin/live`

## 2026-06-01 — App mobile chauffeur (Expo)

- `apps/mobile-driver` — dark + gold, 4 tabs (Commandes, Argent, Chats, Profil)
- En ligne / hors ligne, GPS 5 s, popup offre 15 s, cycle course complet
- `GET /drivers/me/wallet` ajouté au backend

## 2026-06-01 — App mobile client (Expo)

- Migration `ui_code` → `apps/mobile-client` (32 écrans UI)
- `lib/api.ts` + JWT SecureStore + contexts Auth/Ride
- Parcours VTC branché : OTP, estimate, create ride, tracking WS

## 2026-06-01 — Phase 2 parcours VTC

- `GET/POST /api/v1/pricing/estimate` — tarif (grilles DB + cache Redis)
- `POST /api/v1/rides` — création course + dispatch offres (Redis GEO)
- Transitions : `accept`, `arrive`, `start`, `complete`, `cancel`
- `GET /api/v1/rides/history`, `GET /api/v1/rides/{id}`
- `GET /api/v1/drivers/me/offers` — offres en attente (15–20 s)
- WebSocket : `/ws/ride/{id}`, `/ws/driver/{id}/offers`, admin live (Redis pub/sub)
- Commission 15 % créditée au wallet chauffeur à la fin de course

## 2026-06-01 — Phase 1 fondations backend

- Modèles SQLAlchemy : `users`, `drivers`, `partners`, `vehicles`, `zones`, `rides`, `ride_events`, `pricing_rules`, `service_tiers`, `wallets`, `wallet_transactions`, `kyc_documents`
- Enums métier centralisés (`app/models/enums.py`)
- Alembic : migration initiale `001_initial_schema`
- Auth : création auto profil `Driver` + `Wallet` à l’inscription OTP
- API `POST /api/v1/storage/upload` (MinIO KYC)
- API `GET/PATCH /api/v1/drivers/me/*` (statut, position)
- Script `backend/scripts/seed_demo.py` (Abidjan, 10 chauffeurs, flotte demo)
