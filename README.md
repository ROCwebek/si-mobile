# SeenIt – Mobilapp

SeenIt er en filmapp bygget med React Native, Expo og TypeScript.

Du kan finde film, læse anmeldelser, gemme film på din watchlist og skrive egne
anmeldelser. Dine anmeldte film samles i loglisten.

Appen bruger samme [backend](https://github.com/ROCwebek/si-backend) som
[webadministrationen](https://github.com/ROCwebek/si-web).

## Projektgruppe

| Navn                    | GitHub                                              |
| ----------------------- | --------------------------------------------------- |
| Oscar Lund Albertsen    | [oscarlund121](https://github.com/oscarlund121)     |
| Rasmus Rohde Meinche    | [RasmusMeinche](https://github.com/RasmusMeinche)   |
| Cecilie Jadach Petersen | [Cecilie-Jadach](https://github.com/Cecilie-Jadach) |

## Prøv appen

**Android:** https://expo.dev/accounts/cecilie-jadach/projects/seenit/builds/0368abbf-0397-4e20-92b4-e05962131139

Installér appen på en Android-telefon. Det installerede build bruger den fælles
backend på Hetzner og kræver ikke en lokal udviklingsserver.

Som gæst kan du søge efter film og læse anmeldelser. Opret en konto og log ind
for at bruge watchlist, skrive anmeldelser og administrere din profil.

Prøv for eksempel at:

1. Åbne en film og gemme den på din watchlist.
2. Give filmen 1–5 stjerner og skrive en anmeldelse.
3. Åbne loglisten og finde anmeldelsen.

Når du anmelder en film, fjerner backenden den automatisk fra din watchlist.

## Kør projektet lokalt

Du skal bruge Git, Node.js 22 og npm samt Expo Go på telefonen eller en
opsat Android-emulator/iOS-simulator.

```bash
git clone https://github.com/ROCwebek/si-mobile.git
cd si-mobile
npm install
cp .env.example .env.local
```

### Vælg backend

Sæt `EXPO_PUBLIC_API_URL` i `.env.local` til den adresse, der passer til din
opsætning. Skriv adressen uden `/api`.

| Opsætning                          | Adresse                               |
| ---------------------------------- | ------------------------------------- |
| Fælles backend på Hetzner          | `https://api.2-29-189-168.sslip.io`   |
| Lokal backend fra iOS-simulator    | `http://localhost:3000`               |
| Lokal backend fra Android-emulator | `http://10.0.2.2:3000`                |
| Lokal backend fra fysisk telefon   | `http://<computerens lokale IP>:3000` |

Eksempel med den fælles backend:

```env
EXPO_PUBLIC_API_URL=https://api.2-29-189-168.sslip.io
```

Hvis du bruger en lokal backend, skal den først startes med Docker Compose.
Se [backendens vejledning](https://github.com/ROCwebek/si-backend/blob/main/README.md).

På en fysisk telefon skal telefon og computer være på samme netværk.
`localhost` peger på telefonen selv, så brug computerens lokale IP-adresse.

### Start appen

```bash
npx expo start
```

Scan QR-koden med Expo Go, eller tryk `a` for Android-emulator og `i` for
iOS-simulator. Genstart Expo efter ændringer i `.env.local`.

Med backendens lokale testdata kan du logge ind med:

| E-mail             | Adgangskode |
| ------------------ | ----------- |
| `anna@example.com` | `password`  |

## Appens struktur

Expo Router bruger filerne i `src/app/` til at definere skærme og navigation.

| Mappe                    | Ansvar                                                         |
| ------------------------ | -------------------------------------------------------------- |
| `src/app/`               | Skærme og navigation                                           |
| `src/app/(tabs)/`        | Filmoversigt, watchlist, logliste og konto                     |
| `src/components/`        | Genbrugelige UI- og domænekomponenter                          |
| `src/hooks/`             | React-logik til blandt andet session, watchlist og anmeldelser |
| `src/lib/api/`           | Kald til backenden                                             |
| `src/lib/session.ts`     | Opbevaring af login-token på telefonen                         |
| `src/types/`             | Fælles TypeScript-typer                                        |
| `src/constants/theme.ts` | Fælles farver og afstande                                      |
| `__tests__/`             | Automatiske tests                                              |

### Navngivning

Vi bruger engelske navne i koden.

- Featurekomponenter bruger PascalCase, fx `MovieCard.tsx`.
- Hooks starter med `use` og bruger kebab-case i filnavnet, fx `use-watchlist.ts`.
- Skærmenes filnavne følger Expo Router, fx `login.tsx` og `[movieId].tsx`.
- Komponentens egne props holdes lokale. Delte datatyper ligger i `src/types/`.

### API

Appens API-funktioner er opdelt i auth, users, movies, reviews, watchlist og loglist.

Alle endpoints, HTTP-metoder og krav til login findes i
[backendens API-oversigt](https://github.com/ROCwebek/si-backend/blob/main/README.md).

## Arbejd videre med AI

Codex og Claude Code bruger projektets fælles regler:

- [AGENTS.md](AGENTS.md): struktur, kode og arbejdsproces.
- [CLAUDE.md](CLAUDE.md): indlæser reglerne i Claude Code.
- [docs/code-examples.md](docs/code-examples.md): konkrete kodeeksempler.

Start fra opdateret `develop` på en feature-branch. Bed agenten læse reglerne,
beskriv én afgrænset opgave, og gennemgå ændringerne før commit.

Ændringer sendes gennem en PR til `develop` med CI og review før merge.

## Test og CI

GitHub Actions kører ved pull requests til `develop` og `main` samt ved push
til begge branches.

Pipeline installerer dependencies og kører lint, TypeScript, tests med Jest og
Testing Library samt eksport af Expo-bundles.

Vi retter fejl før merge og afprøver også ændret funktionalitet på en telefon
eller emulator. Se [CI-workflowet](.github/workflows/ci.yml).

## Android-build

[eas.json](eas.json) indeholder en `preview`-profil, der bygger en APK til intern
distribution med den fælles backend på Hetzner.

Med EAS CLI og adgang til Expo-projektet kan buildet startes med:

```bash
eas build --platform android --profile preview
```

Expo giver derefter et installationslink, som kan deles med testere.
