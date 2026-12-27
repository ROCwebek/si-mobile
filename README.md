# si-mobile

SeenIt's user app, built with [Expo](https://docs.expo.dev/) and Expo Router: movies, reviews, watchlist, loglist and account.

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Tell the app where the backend is (see [Connect to the backend](#connect-to-the-backend))

   ```bash
   cp .env.example .env.local
   ```

3. Start the app

   ```bash
   npx expo start
   ```

Then press `i` for the iOS Simulator, `a` for the Android emulator, or scan the QR code with Expo Go.

## Connect to the backend

The app reads si-backend's address from `EXPO_PUBLIC_API_URL` in `.env.local`. The file is git-ignored, so each person sets their own. Write the address without `/api`.

| Where the app runs | `EXPO_PUBLIC_API_URL` |
| ------------------ | --------------------- |
| Deployed backend | `https://api.2-29-189-168.sslip.io` |
| iOS Simulator, local backend | `http://localhost:3000` |
| Android emulator, local backend | `http://10.0.2.2:3000` |
| Phone with Expo Go, local backend | `http://<your computer's IP>:3000` |

Expo builds `EXPO_PUBLIC_` values into the app when it starts. After changing `.env.local`, restart Expo with a cleared cache:

```bash
npx expo start --clear
```

### Test on your phone against the local backend

Features that aren't deployed yet, e.g. forgot password, need si-backend running on your computer. On the phone, `localhost` means the phone itself, so the app must use your computer's IP instead.

1. Start the backend from the si-backend folder: `docker compose up --build`.
2. Find your computer's IP on the Wi-Fi:
   - macOS: `ipconfig getifaddr en0`
   - Windows: `ipconfig`, and look for **IPv4 Address**
3. Put it in `.env.local`, e.g. `EXPO_PUBLIC_API_URL=http://192.168.1.23:3000`.
4. Restart Expo with `npx expo start --clear`, and open the app in Expo Go.
5. Log in with a user from the local database, e.g. `anna@example.com` with the password `password`. Accounts on the deployed backend don't exist locally.

- **The phone and the computer must be on the same Wi-Fi.** If the app says "Kunne ikke få forbindelse til serveren", the network may block traffic between devices. That is common on school and public Wi-Fi. Connect the computer to the phone's hotspot instead, and use the computer's IP on the hotspot.
- **The IP can change** when you switch network. Check it again if the app suddenly can't connect.
- **When you are done**, set `EXPO_PUBLIC_API_URL` back to the deployed backend and restart Expo with `--clear`.

## Checks

```bash
npm run lint
npx tsc --noEmit
npm test
```

## Team development standards

See [AGENTS.md](AGENTS.md) for the shared user-app rules and workflow. Read the
relevant [code examples](docs/code-examples.md) before changing components,
types or screen composition. Codex reads `AGENTS.md`; Claude Code uses the
import in `CLAUDE.md`.
