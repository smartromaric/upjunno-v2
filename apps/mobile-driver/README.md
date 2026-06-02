# UPJUNOO Driver — App chauffeur (Expo)

Interface **dark `#0A0A0A` + CTA gold `#F8BB10`** (style Yango Pro).

## Lancer

```bash
cd apps/mobile-driver
copy .env.example .env
npm install
npx expo start
```

| Plateforme | API |
|------------|-----|
| Android emulator | `http://10.0.2.2:8000` |
| Téléphone | `http://<IP_PC>:8000` |

## Compte demo

- Téléphone : `0700000001` ou `+2250700000001`
- OTP : voir logs backend (`[OTP MOCK]`)

Avant de tester : `python scripts/seed_demo.py` + API + Redis.

## Parcours

1. Connexion OTP (rôle `driver`)
2. Onglet **Commandes** → **Passer en ligne** (GPS → Redis GEO)
3. Popup **15 s** quand un client crée une course
4. **Accepter** → boutons : Arrivé → Démarrer → Terminer
5. Onglet **Argent** → solde wallet (85 % après commission)

## API utilisée

- `POST /auth/otp/*`
- `PATCH /drivers/me/status`
- `POST /drivers/me/location`
- `WS /ws/driver/{id}` + `/offers`
- `GET /drivers/me/offers`
- `POST /rides/{id}/accept|arrive|start|complete`
- `GET /drivers/me/wallet`

## Test E2E avec app client

1. Chauffeur `+2250700000001` en ligne
2. Client crée une course (app mobile-client)
3. Chauffeur accepte dans les 15–20 s
