# UI — Mapping maquettes → applications

## Sources

| Dossier / zip | Contenu | App cible |
|---------------|---------|-----------|
| `../ui_code/` | 32 écrans Expo client (teal) | **mobile-client** |
| `upjunoo-pro-ui-code.zip` | Identique à ui_code | mobile-client |
| `WhatsApp … 14.23.27.zip` | Maquettes client (mai) | mobile-client |
| `WhatsApp … 14.25.17.zip` | Maquettes client suite | mobile-client |
| `WhatsApp … 22.03.25.zip` | **Yango Pro driver** (dark+jaune) | **mobile-driver** |
| `whatsapp_ui1/` | Captures diverses (client+driver) | Les deux |
| `rapport-ui-upjunoo-pro.docx` | Inventaire écrans client | mobile-client |

## Design systems

### Client (`mobile-client`)

- **Primary** : `#247f8d` (teal UpJunoo)
- **Fond** : blanc / gray50
- **Patterns** : cartes services 2×2, carte MapView, bottom sheets recherche adresse
- **Écrans clés** : onboarding, OTP, home 4 services, VTC search→tracking, profil wallet

Source tokens : `ui_code/constants/theme.ts` → `packages/design-tokens/index.ts`

### Chauffeur (`mobile-driver`)

- **Primary CTA** : `#F8BB10` (jaune)
- **Fond** : `#0A0A0A`
- **Patterns** (zip 22.03.25) :
  - Carte plein écran + bottom sheet stats
  - Swipe « Passer en ligne »
  - Barre Priorité + gains (0 commandes | 0 FCFA)
  - 4 tabs : Commandes · Argent · Chats · Profil
  - Centre sécurité (SOS, partage, code course)
  - Hub Messages (Assistance, Bonus, Avertissements, Solde)
  - Profil : partenaire LMS-CI, classes 1/6, véhicule Toyota

### Admin (`web-admin`)

- **Fond** : `#0F1419` (dark ops)
- **Accent** : teal + gold UpJunoo
- **Patterns** :
  - Carte live 60 % + drawer matching (comme bottom sheet chauffeur)
  - KPI cards (Priorité → GMV, matching, online)
  - Sidebar : Live Ops, Dispatch, KYC, Finance, Messages

## Migration ui_code → mobile-client

```bash
# Option recommandée : déplacer le prototype Expo existant
xcopy /E /I ..\upjunooV2\ui_code apps\mobile-client
# Puis brancher API :
# - hooks/use-auth.ts → POST /api/v1/auth/otp/*
# - remplacer mocks home par fetch API
```

## Migration maquettes → mobile-driver

Créer `apps/mobile-driver` (Expo) en copiant la structure tabs de ui_code mais avec :

- `constants/theme.driver.ts` (dark + gold)
- Écran home = carte + CTA jaune + stats priorité
- Tabs identiques Yango : orders, money, chats, profile

## API consommée par chaque app

| App | Endpoints principaux |
|-----|---------------------|
| Client | `/auth/*`, `/rides`, `/pricing/estimate`, `WS /ws/client/{id}` |
| Driver | `/auth/*`, `/driver/status`, `/rides/accept`, `WS /ws/driver/{id}` |
| Admin | `/admin/live/*`, `/admin/dispatch/*`, `WS /ws/admin/live` |
