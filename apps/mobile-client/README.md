# UPJUNOO PRO — App mobile client (Expo)

Prototype UI migré depuis `upjunooV2/ui_code`, branché sur l'API FastAPI.

## Prérequis

- Node 20+
- API locale : `http://127.0.0.1:8000` (voir `../../backend`)
- `seed_demo.py` + chauffeurs en ligne pour tester le matching VTC

## Configuration

```bash
copy .env.example .env
```

| Plateforme | `EXPO_PUBLIC_API_URL` |
|------------|------------------------|
| iOS simulateur | `http://127.0.0.1:8000` |
| Android emulator | `http://10.0.2.2:8000` |
| Téléphone physique | `http://<IP_LAN_PC>:8000` |

## Lancer

```bash
cd apps/mobile-client
npm install
npx expo start
```

## Parcours VTC branché

1. **Auth** — `phone` → OTP (logs serveur mock) → `name` → JWT SecureStore
2. **Accueil** → service VTC → recherche destination
3. **select-vehicle** — tarifs live `GET /pricing/estimate`
4. **confirm** — `POST /rides`
5. **tracking** — polling + WebSocket `/ws/ride/{id}`

## Structure ajoutée

```
lib/api.ts          # Client HTTP
lib/auth.ts         # SecureStore JWT
contexts/           # Auth + Ride (coords Abidjan démo)
hooks/use-ride-tracking.ts
```

## Design

Teal `#247f8d` — `constants/theme.ts` (inchangé)
