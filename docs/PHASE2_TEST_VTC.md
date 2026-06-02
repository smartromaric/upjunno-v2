# Test E2E — Parcours VTC (local)

## Prérequis

```powershell
alembic upgrade head
python scripts\seed_demo.py
```

## 1. Tokens

**Client** (créer un compte ou utiliser un téléphone libre) :

- `POST /api/v1/auth/otp/request` → `{"phone":"+2250586987934"}`
- `POST /api/v1/auth/otp/verify` → `{"phone":"...","code":"123456","role":"client"}`

**Chauffeur demo** : `+2250700000001` (OTP dans les logs serveur)

## 2. Chauffeur en ligne

```http
PATCH /api/v1/drivers/me/status
Authorization: Bearer <token_chauffeur>
{"is_online": true, "is_available": true}
```

## 3. Estimation tarif

```http
GET /api/v1/pricing/estimate?pickup_lat=5.36&pickup_lng=-4.01&dropoff_lat=5.34&dropoff_lng=-3.99&tier_code=eco
```

## 4. Créer une course

```http
POST /api/v1/rides
Authorization: Bearer <token_client>
{
  "pickup_lat": 5.36,
  "pickup_lng": -4.01,
  "dropoff_lat": 5.34,
  "dropoff_lng": -3.99,
  "tier_code": "eco",
  "payment_method": "especes"
}
```

→ statut `matching`, offres envoyées aux chauffeurs proches (Redis GEO).

## 5. Chauffeur accepte

```http
GET /api/v1/drivers/me/offers
POST /api/v1/rides/{ride_id}/accept
```

Puis : `arrive` → `start` → `complete`

## 6. WebSocket suivi

- Client/chauffeur : `ws://127.0.0.1:8000/ws/ride/{ride_id}`
- Offres chauffeur : `ws://127.0.0.1:8000/ws/driver/{driver_id}/offers`

## Coordonnées test (Abidjan)

- Plateau : `5.36, -4.01`
- Cocody : `5.34, -3.99`
