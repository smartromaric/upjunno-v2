# UPJUNOO PRO — Document de mise en action

> **Objectif de ce document :** permettre à un agent IA (ou une équipe) de **démarrer et terminer** la plateforme UPJUNOO PRO de bout en bout, sans ambiguïté sur la stack, le périmètre, l’ordre d’exécution et les critères de fin.

**Dernière mise à jour :** juin 2026  
**Repo de travail :** `scraping_desktop/output/upjunooV2/upjunoo-pro/`  
**Specs métier complètes :** `scraping_desktop/output/upjunooV2/upjunooV2/` (cahier des charges, fonctionnalités, ancienne spec Supabase)

---

## 0. Mission pour l’agent qui reprend

Tu dois livrer une **plateforme VTC multiservices** pour la Côte d’Ivoire (Abidjan d’abord), comparable à Uber/Bolt/Yango Pro, avec :

- **4 services** : Taxi/VTC, Livraison, Location, Fret
- **5 types d’utilisateurs** : Client, Chauffeur, Partenaire (flotte), Franchise, Admin
- **Contrôle total** via un back-office ops avancé (carte live, dispatch, KYC, finances, anti-fraude)

**Décision stack VALIDÉE — ne pas remettre en question sans accord explicite :**

| Couche | Technologie | Interdit |
|--------|-------------|----------|
| Backend | **FastAPI** + SQLAlchemy + Alembic | Supabase, NestJS, Firebase |
| BDD | **PostgreSQL + PostGIS** (Docker local) | MongoDB |
| Cache / GPS / queues | **Redis** | Écrire GPS en Postgres à chaque ping |
| Fichiers KYC | **MinIO** (local) / S3 (prod) | Supabase Storage |
| Jobs async | **Celery** ou **ARQ** (phase 2+) | Logique lourde dans les routes HTTP |
| Temps réel | **WebSockets FastAPI** + Redis pub/sub | Supabase Realtime seul |
| Mobile client | **React Native (Expo)** | Flutter (sauf migration ultérieure) |
| Mobile chauffeur | **React Native (Expo)** | Idem |
| Web admin / partenaire / franchise | **Next.js 15** (App Router) | Create React App |

---

## 1. État actuel du repo (point de départ)

### 1.1 Déjà créé dans `upjunoo-pro/`

```
upjunoo-pro/
├── docker-compose.yml       # Postgres+PostGIS, Redis, MinIO
├── .env.example
├── backend/
│   ├── app/main.py          # FastAPI app
│   ├── app/api/auth.py      # OTP mock + JWT ✅
│   ├── app/api/admin/live.py # Live map démo ✅
│   ├── app/api/ws.py        # WS driver GPS + admin ✅
│   ├── app/models/user.py   # Modèle User ✅
│   ├── app/services/redis_service.py
│   └── scripts/seed_admin.py
├── apps/web-admin/          # Next.js — page Live Ops ✅ (données démo)
├── apps/mobile-client/      # README seulement → migrer ui_code
├── apps/mobile-driver/      # README seulement → à créer
├── packages/design-tokens/  # teal + gold + admin dark ✅
└── docs/
    ├── ARCHITECTURE_FASTAPI.md
    ├── UI_INSPIRATION.md
    └── MISE_EN_ACTION.md    # ce fichier
```

### 1.2 Assets UI à réutiliser (NE PAS réinventer le design)

| Chemin | Contenu |
|--------|---------|
| `../upjunooV2/ui_code/` | **32 écrans Expo client** (teal `#247f8d`) — prototype fonctionnel |
| `../upjunooV2/upjunoo-pro-ui-code.zip` | Archive identique ui_code |
| `../upjunooV2/whatsapp_ui_2203/` | **13 captures app chauffeur** (style Yango Pro : dark + jaune `#F8BB10`) |
| `../upjunooV2/whatsapp_ui1/` | ~40 captures client/chauffeur |
| `../upjunooV2/WhatsApp Unknown 2026-06-01 at 14.23.27.zip` | Maquettes client |
| `../upjunooV2/WhatsApp Unknown 2026-06-01 at 14.25.17.zip` | Maquettes client suite |
| `../upjunooV2/rapport-ui-upjunoo-pro.docx` | Inventaire écran par écran (client) |
| `../upjunooV2/FONCTIONNALITES_PAR_UTILISATEUR.md` | **Liste exhaustive** des features par rôle |
| `../upjunooV2/CONTEXTE_SUPABASE.md` | **Schéma BDD** (tables, enums) — réutiliser pour Alembic |
| `../upjunooV2/cahier_charges_upjunoo_pro.html` | Cahier des charges v2.0 (workflows, infra) |
| `../upjunooV2/ARCHITECTURE_SCALABILITE.md` | Règles scalabilité (GPS→Redis, pooler, etc.) |

### 1.3 Design systems imposés

| App | Primary | Fond | Référence |
|-----|---------|------|-----------|
| **Client** | `#247f8d` teal | clair `#FFFFFF` | `ui_code/constants/theme.ts` |
| **Chauffeur** | `#F8BB10` gold CTA | dark `#0A0A0A` | zip WhatsApp 22.03.25 |
| **Admin** | teal + gold accents | dark ops `#0F1419` | `apps/web-admin/` |
| **Partenaire** | teal | clair pro | tableaux + dashboard |

Tokens partagés : `packages/design-tokens/index.ts`

---

## 2. Périmètre fonctionnel (résumé exécutable)

> Détail exhaustif : `FONCTIONNALITES_PAR_UTILISATEUR.md`

### 2.1 App Client (React Native)

- Auth OTP téléphone (+225), profil, CGU
- Accueil carte + 4 services (VTC, Livraison, Location, Fret)
- Commande : départ/arrivée, tiers VTC (Éco→Business), estimation prix, paiement, matching, suivi live, chat/SOS, notation
- Wallet, historique, promos, parrainage, support
- B2B : équipe, plafonds, facturation mensuelle (phase ultérieure)

### 2.2 App Chauffeur (React Native)

- KYC documents (CNI, permis, véhicule, photos)
- Online/offline (swipe jaune), GPS 5 s → backend
- Dispatch : acceptation 15 s, navigation, statuts course
- Wallet gains, retraits, notation client
- Tabs : **Commandes · Argent · Chats · Profil** (comme maquettes Yango)
- Centre sécurité : SOS, partage trajet, code course
- Hub messages : Assistance, Bonus, Avertissements, Solde

### 2.3 Portail Partenaire (Next.js)

- Inscription flotte, RBAC (Propriétaire, Manager, Comptable)
- Véhicules, assignation chauffeur↔véhicule, dashboard revenus
- Modes A (flotte) / B (perso) / C (mixte)

### 2.4 Portail Franchise (Next.js — phase 4)

- Territoire exclusif, sous-partenaires, marketing local

### 2.5 Back-office Admin (Next.js — cœur ops)

**MVP obligatoire :**

- Dashboard KPI + **carte live** chauffeurs/courses
- KYC files (chauffeurs, partenaires)
- Users (suspend, ban, fiche)
- Courses (liste, détail, réassignation)
- Tarifs & zones (CRUD en base)
- Finances (wallets, retraits, commissions)
- Litiges basiques

**Features avancées à implémenter progressivement :**

| Module | Description |
|--------|-------------|
| Live Ops Center | Carte + file matching + SLA + war room incident |
| Dispatch console | Scoring visible, vagues, assign manuel/forcé |
| Rule Engine | Règles no-code (note<3→suspend, assurance expirée→offline) |
| Geofencing avancé | Polygones, surge assisté, exclusions par service |
| Anti-fraude | Score risque, GPS mock, collusion, liste grise |
| Replay course | Timeline + carte scrubbable, export litige |
| Centre com | Push/SMS segmentés par zone/partenaire |
| Analytics | KPI, heatmap, exports CSV/PDF |
| Rôles fins | Super Admin, Dispatch Operator, Finance, Support, Auditor |

---

## 3. Architecture technique (règles non négociables)

### 3.1 Schéma cible

```
[Expo Client] [Expo Driver] [Next.js Admin/Partner]
         │            │              │
         └────────────┴──────────────┘
                      │
              FastAPI /api/v1/*
              WebSocket /ws/*
                      │
         ┌────────────┼────────────┐
         ▼            ▼            ▼
    PostgreSQL     Redis       MinIO
    + PostGIS      GEO/cache    KYC files
         │
    Celery workers (dispatch, SMS, paiement, cron)
         │
    Orange SMS · PayDunya · MapBox · OneSignal
```

### 3.2 Trois règles scalabilité (OBLIGATOIRES)

1. **GPS chauffeur toutes les 5 s → Redis `GEOADD` uniquement** — jamais 1 write Postgres/p ping
2. **Cache tarifs/zones/surge → Redis** (TTL 1–5 min) — pas de « cache Supabase »
3. **Postgres position driver** : throttle max 1 update / 30 s

Objectifs charge : **6 000 chauffeurs**, **100 000 commandes/jour** (voir `ARCHITECTURE_SCALABILITE.md`)

### 3.3 Règle métier VTC (tiers)

Hiérarchie : `eco < confort < comfort_plus < business`

Un chauffeur avec `max_tier_rank = N` peut servir les courses de tier **≤ N**.

---

## 4. Plan d’exécution par phases

> **Ordre strict.** Ne pas sauter de phase sans critères « Done » validés.

---

### PHASE 0 — Setup environnement (Jour 1)

**Tâches :**

- [ ] `docker compose up -d` (Postgres port **5433**, Redis 6379, MinIO 9000)
- [ ] Copier `.env.example` → `.env` (backend + web-admin)
- [ ] Backend : venv, `pip install -r requirements.txt`, `python run.py` → `/health` OK
- [ ] `python scripts/seed_admin.py` → admin `+2250700000000`
- [ ] Web-admin : `npm install && npm run dev` → page Live Ops visible
- [ ] Vérifier OpenAPI : http://127.0.0.1:8000/docs

**Done quand :** health OK, OTP mock fonctionne, admin page s’affiche.

---

### PHASE 1 — Fondations backend (Semaine 1)

**Tâches :**

- [x] Alembic : init migrations depuis schéma `CONTEXTE_SUPABASE.md` (tables core Phase 1)
  - `users`, `profiles`, `drivers`, `vehicles`, `partners`, `rides`, `ride_events`
  - `pricing_rules`, `zones`, `service_tiers`, `wallets`, `wallet_transactions`
  - `kyc_documents`, `otp_codes` (si pas Redis seul)
- [x] Modèles SQLAlchemy + relations
- [x] Auth complet : OTP Redis, JWT, rôles (`client`, `driver`, `partner`, `admin`)
- [x] Middleware permissions (`require_roles`)
- [x] Upload fichiers MinIO (endpoint `/api/v1/storage/upload`)
- [x] Seeds : Abidjan zone, tarifs exemple, 10 drivers test, 1 partenaire test

**Done quand :** migration appliquée, CRUD user/driver via API, upload KYC OK.

---

### PHASE 2 — Parcours VTC minimal (Semaines 2–3)

**Backend :**

- [x] `POST /api/v1/rides` — créer course (pickup, dropoff, tier, payment_method)
- [x] `GET /api/v1/pricing/estimate` — calcul tarif (rules DB + Redis cache)
- [x] Worker dispatch : Redis GEORADIUS → scoring → offres chauffeurs (accept 15–20 s)
- [x] Statuts ride : `matching → driver_found → arrived → in_progress → completed`
- [x] `POST /api/v1/rides/{id}/accept|arrive|start|complete|cancel`
- [x] WebSocket client + driver sur room `ride:{id}`
- [x] `WS /ws/driver/{id}` — recevoir GPS, GEOADD Redis

**Mobile client (migrer ui_code → apps/mobile-client) :**

- [x] Copier `../ui_code/` → `apps/mobile-client/`
- [x] `lib/api.ts` + SecureStore JWT
- [x] Brancher auth phone/otp sur FastAPI
- [x] Brancher VTC : search → confirm → tracking (remplacer mocks)
- [ ] MapBox ou Google Maps (clé dans `.env`) — Google Maps déjà dans app.json

**Mobile chauffeur (créer apps/mobile-driver) :**

- [x] Expo tabs : Commandes, Argent, Chats, Profil
- [x] Écran home : carte dark + CTA « Passer en ligne » (design zip 22.03.25)
- [x] Popup acceptation course 15 s
- [x] WS GPS + statuts course

**Done quand :** 1 course VTC bout-en-bout en local (client crée → driver accepte → complete → wallet crédité).

---

### PHASE 3 — Back-office ops MVP (Semaine 4)

**Next.js `apps/web-admin` :**

- [x] Auth admin (login OTP ou email/password admin)
- [x] Live Ops : brancher `/api/v1/admin/live/map` (vraies données Redis+PG)
- [x] WebSocket admin live (positions temps réel)
- [x] Pages : `/kyc`, `/users`, `/rides` (pricing/zones — phase suivante)
- [x] Actions : réassigner course, approuver/rejeter KYC, suspendre user
- [x] Sidebar + design dark ops (déjà amorcé)

**Backend admin :**

- [x] Routes `/api/v1/admin/*` pour live, users, kyc, rides
- [ ] Audit log table (`admin_actions`)

**Done quand :** admin voit drivers live, modère KYC, réassigne une course.

---

### PHASE 4 — Partenaire + finances (Semaines 5–6)

- [ ] Next.js routes `/partner/*` (ou app séparée `apps/web-partner`)
- [ ] Flotte, assignations, dashboard revenus
- [ ] Wallets + commissions (15–20 % plateforme)
- [ ] PayDunya mock local + webhooks
- [ ] Retraits chauffeur/partenaire (file admin approval)
- [ ] App chauffeur : onglet Argent complet

**Done quand :** partenaire assigne chauffeur, commission calculée, retrait demandé et approuvé en admin.

---

### PHASE 5 — Services Livraison, Location, Fret (Semaines 7–9)

- [ ] Étendre modèle `rides` ou tables dédiées par `service_type`
- [ ] Écrans client existants dans ui_code : delivery, rental, fret
- [ ] Logique métier spécifique (multi-stop livraison max 5, etc.)
- [ ] Brancher chaque flow sur API

**Done quand :** au moins 1 commande livraison complète en plus du VTC.

---

### PHASE 6 — Back-office avancé (Semaines 10–12)

Implémenter dans l’ordre de valeur :

1. Dispatch console (scoring + assign manuel)
2. Rule engine (table `business_rules` + exécuteur)
3. Anti-fraude (score + alertes)
4. Replay course
5. Centre communication (segments push/SMS)
6. Analytics + exports

**Done quand :** dispatch manuel opérationnel, 3 règles métier actives, replay d’1 course.

---

### PHASE 7 — B2B, Franchise, prod (Semaines 13+)

- [ ] Client entreprise + facturation mensuelle
- [ ] Portail franchise (territoire)
- [ ] Orange SMS prod, PayDunya prod, OneSignal
- [ ] Celery workers déployés
- [ ] Tests charge L1→L3 (`TESTS_CHARGE_LOCAL.md`)
- [ ] CI/CD, staging, monitoring

**Done quand :** pilote Abidjan déployable (staging), load test L2 passé.

---

## 5. Contrat API (extensions à implémenter)

Base URL : `http://127.0.0.1:8000/api/v1`

### Auth (existant partiellement)

```
POST /auth/otp/request     { phone }
POST /auth/otp/verify      { phone, code, role?, full_name? }
GET  /auth/me              Bearer JWT
```

### Rides (à faire)

```
POST /rides                { pickup, dropoff, tier, service_type, payment_method }
GET  /rides/{id}
POST /rides/{id}/cancel
POST /rides/{id}/accept    (driver)
POST /rides/{id}/arrive|start|complete
GET  /rides/history        (client|driver)
```

### Driver (à faire)

```
PATCH /driver/status       { online|offline|pause }
POST  /driver/location     { lat, lng }  ou via WS
GET   /driver/earnings
POST  /driver/withdraw
```

### Pricing & zones (à faire)

```
GET  /pricing/estimate
GET  /zones/coverage       ?lat=&lng=
CRUD /admin/pricing
CRUD /admin/zones
```

### Admin (partiellement existant)

```
GET  /admin/live/map       ✅ démo
GET  /admin/live/kpis      ✅ démo
POST /admin/rides/{id}/reassign
CRUD /admin/kyc/*
CRUD /admin/users/*
GET  /admin/finance/*
```

### WebSockets

```
WS /ws/driver/{driver_id}   ✅ GPS
WS /ws/admin/live           ✅ heartbeat
WS /ws/ride/{ride_id}       (à faire)
WS /ws/client/{user_id}     (à faire)
```

---

## 6. Schéma base de données

**Source de vérité :** `../upjunooV2/CONTEXTE_SUPABASE.md`

Adapter pour SQLAlchemy + Alembic. Enums principaux :

- `user_role` : client, driver, partner, franchise, admin
- `service_type` : taxi, vtc, livraison, location, fret
- `ride_status` : created, matching, driver_found, arrived, in_progress, completed, cancelled
- `payment_method` : especes, wallet, om, mtn, wave, carte, facture

**PostGIS** : `geography(Point)` pour pickup/dropoff, zones polygones.

---

## 7. Structure monorepo cible (fin de projet)

```
upjunoo-pro/
├── backend/
│   ├── app/
│   │   ├── api/           # routes par domaine
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── services/      # dispatch, pricing, sms, storage
│   │   ├── workers/       # Celery tasks
│   │   └── ws/
│   ├── alembic/
│   └── tests/
├── apps/
│   ├── mobile-client/     # Expo — migré depuis ui_code
│   ├── mobile-driver/     # Expo — dark+gold
│   ├── web-admin/         # Next.js
│   └── web-partner/       # Next.js (ou routes dans web-admin)
├── packages/
│   └── design-tokens/
├── docs/
├── docker-compose.yml
└── .github/workflows/     # CI (lint, test, build)
```

---

## 8. Variables d’environnement

Voir `.env.example`. Clés à renseigner progressivement :

| Variable | Phase | Usage |
|----------|-------|-------|
| `DATABASE_URL` | 0 | Postgres async |
| `REDIS_URL` | 0 | GPS, OTP, cache |
| `JWT_SECRET` | 0 | Tokens |
| `SMS_PROVIDER=mock` | 0–6 | OTP local |
| `SMS_PROVIDER=orange` | 7 | Prod CI |
| `MAPBOX_TOKEN` | 2 | Cartes |
| `PAYDUNYA_*` | 4 | Paiements |
| `ONESIGNAL_*` | 3 | Push |

---

## 9. Tests & qualité

| Type | Quand | Outil |
|------|-------|-------|
| Unit backend | Chaque module | pytest + httpx AsyncClient |
| Integration rides | Phase 2 | pytest + DB test |
| Load L1 seed | Phase 7 | scripts load-test |
| Load L2 orders | Phase 7 | voir TESTS_CHARGE_LOCAL.md |
| E2E mobile | Phase 2+ | manuel + Detox (optionnel) |

**Seuils load test L2 cibles :**

- dispatch_p95 < 500 ms
- matched_under_3s > 90 %
- Redis ~700 ops/s GPS sans saturation Postgres

---

## 10. Definition of Done — projet complet

Le projet est **terminé** quand tous les critères suivants sont remplis :

### Produit

- [ ] Client mobile : parcours VTC + Livraison fonctionnels en staging
- [ ] Chauffeur mobile : online, accept, exécution, gains, retrait
- [ ] Admin : live map réel, KYC, dispatch manuel, tarifs/zones, finances
- [ ] Partenaire : flotte + assignations + dashboard revenus
- [ ] Paiement PayDunya (au moins OM) en staging
- [ ] OTP Orange en staging

### Technique

- [ ] 0 GPS write haute fréquence en Postgres (audit code)
- [ ] Alembic migrations versionnées
- [ ] OpenAPI à jour (`/docs`)
- [ ] Docker compose démarre tout en local
- [ ] README à jour par app
- [ ] Load test L2 passé sur machine dev documentée

### UX

- [ ] Client : teal `#247f8d` cohérent avec ui_code
- [ ] Chauffeur : dark + gold cohérent avec maquettes WhatsApp 22.03.25
- [ ] Admin : dark ops avec carte + drawer matching

---

## 11. Ce qu’il NE FAUT PAS faire

- ❌ Réintroduire Supabase « pour aller plus vite »
- ❌ Mettre NestJS en parallèle de FastAPI
- ❌ Écrire les positions GPS en Postgres à chaque ping
- ❌ Ignorer les maquettes et réinventer l’UI from scratch
- ❌ Implémenter Franchise/B2B avant VTC bout-en-bout
- ❌ Déployer en prod sans Supavisor/pooler si multi-workers
- ❌ Commiter secrets (.env, clés API) dans git

---

## 12. Commandes de référence (Windows)

```powershell
# Racine projet
cd C:\Users\upcall\Documents\DEV\scraping_desktop\output\upjunooV2\upjunoo-pro

# Infra
docker compose up -d

# Backend
cd backend
python -m venv .venv
.\.venv\Scripts\activate
pip install -r requirements.txt
python scripts\seed_admin.py
python run.py

# Admin web
cd ..\apps\web-admin
npm install
npm run dev

# Mobile client (après migration ui_code)
cd ..\mobile-client
npm install
npx expo start
```

**URLs locales :**

| Service | URL |
|---------|-----|
| API + Swagger | http://127.0.0.1:8000/docs |
| Admin | http://127.0.0.1:3000 |
| MinIO console | http://127.0.0.1:9001 |
| Postgres | localhost:5433 |

---

## 13. Instructions explicites pour l’agent IA repreneur

1. **Lis d’abord** ce fichier + `FONCTIONNALITES_PAR_UTILISATEUR.md` + `UI_INSPIRATION.md`.
2. **Explore le repo** `upjunoo-pro/` et vérifie Phase 0 (docker, backend, admin).
3. **Exécute les phases dans l’ordre** — ne pas sauter Phase 2 (VTC E2E) pour coder l’anti-fraude.
4. **Réutilise ui_code** pour le client — ne recode pas les 32 écrans from scratch.
5. **Inspire-toi des JPEG** dans `whatsapp_ui_2203/` pour le chauffeur — reproduis layout, couleurs, tabs.
6. **Chaque PR / lot de travail** doit inclure : code + test + mise à jour OpenAPI si API changée.
7. **Documente** les endpoints et écrans finis dans un `CHANGELOG.md` à la racine.
8. **Pose des questions** uniquement si blocage externe (clés Orange, PayDunya) — sinon avance en mock.
9. **Langue UI** : FR v1, structure i18n prête.
10. **Objectif géographique** : Abidjan (polygone zone seed), XOF FCFA.

---

## 14. Priorité des fichiers spec (ordre de lecture)

1. `docs/MISE_EN_ACTION.md` ← **ce document**
2. `docs/ARCHITECTURE_FASTAPI.md`
3. `docs/UI_INSPIRATION.md`
4. `../upjunooV2/FONCTIONNALITES_PAR_UTILISATEUR.md`
5. `../upjunooV2/CONTEXTE_SUPABASE.md` (schéma BDD)
6. `../upjunooV2/ARCHITECTURE_SCALABILITE.md` (règles perf)
7. `../upjunooV2/RECAP_PROJET.md` (décisions produit)
8. `../upjunooV2/cahier_charges_upjunoo_pro.html` (workflows détaillés)

---

## 15. Livrables finaux attendus

| Livrable | Format |
|----------|--------|
| Backend FastAPI production-ready | Code + Alembic + tests |
| App mobile client | Expo buildable Android |
| App mobile chauffeur | Expo buildable Android |
| Back-office admin | Next.js deployable |
| Portail partenaire | Next.js deployable |
| Documentation API | OpenAPI /docs |
| Guide déploiement | `docs/DEPLOIEMENT.md` |
| Jeu de seeds demo Abidjan | `backend/scripts/seed_demo.py` |

---

*Document rédigé pour handoff agent IA — UPJUNOO PRO v0.1 → v1.0*
