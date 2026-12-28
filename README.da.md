# SeenIt – Mobilapp

SeenIt er en filmapp, hvor du kan finde film, gemme dem på din watchlist og dele anmeldelser med andre. I loglisten kan du se og redigere dine egne anmeldelser.

| Projekt | Formål | Teknologi |
| --- | --- | --- |
| **Mobilapp (dette repository)** | Find film, gem dem og skriv anmeldelser | React Native og Expo |
| [Webadministration](https://github.com/ROCwebek/si-web#lokal-opsætning) | Administrer film, brugere og anmeldelser | Next.js |
| [Backend](https://github.com/ROCwebek/si-backend#setup) | Fælles REST API og database | NestJS, TypeORM og PostgreSQL |

[Prøv SeenIt](#prøv-seenit) · [Lokal installation](#lokal-installation) · [Systemarkitektur](#systemarkitektur) · [AI og test](#ai-og-test)

## Projektgruppe

| Navn | GitHub |
| --- | --- |
| Oscar Lund Albertsen | [oscarlund121](https://github.com/oscarlund121) |
| Rasmus Rohde Meinche | [RasmusMeinche](https://github.com/RasmusMeinche) |
| Cecilie Jadach Petersen | [Cecilie-Jadach](https://github.com/Cecilie-Jadach) |

## Prøv SeenIt

Du kan søge efter film og læse anmeldelser uden at logge ind. Log ind for at gemme film, skrive anmeldelser og ændre din profil.

Når du har startet appen, kan du prøve at følge en film fra din watchlist til din logliste.

1. Søg efter en film, og åbn den.
2. Gem filmen på din watchlist. Åbn listen, og find filmen igen.
3. Giv filmen 1–5 stjerner, og skriv en anmeldelse.
4. Åbn loglisten for at se din anmeldelse.

## Lokal installation

Du skal bruge Git, Node.js 22 og npm. Hvis du vil teste på din telefon, skal du også installere Expo Go.

```bash
git clone https://github.com/ROCwebek/si-mobile.git
cd si-mobile
npm ci
```

### Vælg backend

Kopiér `.env.example` til `.env.local` i `si-mobile`. Hvis du vil bruge den fælles server, skal filen indeholde denne linje.

```dotenv
EXPO_PUBLIC_API_URL=https://api.2-29-189-168.sslip.io
```

Hvis du vil bruge lokale testdata, skal du først [starte backenden](https://github.com/ROCwebek/si-backend#setup). Erstat derefter linjen med den, der passer til din enhed.

| Enhed | Linje i `.env.local` |
| --- | --- |
| iOS-simulator på Mac | `EXPO_PUBLIC_API_URL=http://localhost:3000` |
| Android-emulator | `EXPO_PUBLIC_API_URL=http://10.0.2.2:3000` |
| Telefon med Expo Go | `EXPO_PUBLIC_API_URL=http://192.168.1.23:3000` |

På en telefon peger `localhost` på telefonen selv. Erstat derfor `192.168.1.23` med computerens lokale IP-adresse. Du kan finde den med `ipconfig` på Windows eller `ipconfig getifaddr en0` på Mac. Telefonen og computeren skal være på samme wi-fi.

### Start appen

```bash
npx expo start --clear
```

Scan QR-koden med Expo Go, eller tryk `a` for Android og `i` for iOS. Genstart Expo med samme kommando, når du ændrer `.env.local`.

**Lokalt login** – brug `anna@example.com` og adgangskoden `password`. Den lokale database og den fælles server har hver deres konti.

Hvis telefonen ikke kan få forbindelse, så tjek computerens IP-adresse igen. Nogle skolenetværk blokerer forbindelsen mellem enheder. Prøv i så fald at forbinde computeren til telefonens hotspot og bruge den nye IP-adresse.

## Systemarkitektur

Vi bygger skærmene med React Native og TypeScript. Expo Router bruger filerne i [src/app/](src/app/) til at bestemme, hvilken skærm der åbner. Fanerne ligger i [src/app/(tabs)/](src/app/%28tabs%29/). Når du vælger en film, bruger appen filmens ID til at åbne dens egen side.

Når du logger ind, sender backenden et loginbevis (et JWT). Appen gemmer det på telefonen med [Expo SecureStore](src/lib/session.ts). Når du gemmer en film, sender appen dit loginbevis og filmens ID til backenden. På den måde ved backenden, hvilken watchlist filmen skal på.

### Mappestruktur og navngivning

| Mappe | Indhold |
| --- | --- |
| `src/app/` | Skærme, faner og navigation |
| `src/components/` | Dele af skærmene, fx filmkort og stjerner |
| `src/hooks/` | Kode, som flere skærme bruger til fx login og watchlist |
| `src/lib/api/` | Kald til backenden |
| `src/types/` | TypeScript-typer for de data, appen bruger |
| `__tests__/` | Automatiske tests |

Vi bruger engelske navne i koden. Komponenter starter med stort og har samme navn som filen, fx [MovieRating.tsx](src/components/reviews/MovieRating.tsx). En hook starter med `use`, fx `useWatchlist` i [use-watchlist.ts](src/hooks/use-watchlist.ts). Skærmenes filnavne skrives med små bogstaver, fx `login.tsx`.

Se [backendens API-oversigt](https://github.com/ROCwebek/si-backend/blob/main/README.da.md#api-endpoints) for alle ruter og krav til login.

## AI og test

1. Åbn `si-mobile` i Codex på en ny Git-gren.
2. Bed Codex læse [AGENTS.md](AGENTS.md) og de relevante [kodeeksempler](docs/code-examples.md).
3. Beskriv én ændring, og forklar, hvordan den skal virke.
4. Gennemgå ændringerne med `git diff`, og kør projektets tjek.

```bash
npm run lint
npx tsc --noEmit
npm test
```

Vi bruger Jest og Testing Library. Prøv også ændringen på en telefon eller emulator. Tjek fx, at du kan læse anmeldelser som gæst, og at appen beder dig logge ind, når du vil skrive en.
