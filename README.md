# Welcome to your Expo app 👋

This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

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

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **src/app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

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

## Get a fresh project

When you're ready, run:

```bash
npm run reset-project
```

This command will move the starter code to the **example** directory and create a blank **src/app** directory where you can start developing.

### Other setup steps

- To set up ESLint for linting, run `npx expo lint`, or follow our guide on ["Using ESLint and Prettier"](https://docs.expo.dev/guides/using-eslint/)
- If you'd like to set up unit testing, follow our guide on ["Unit Testing with Jest"](https://docs.expo.dev/develop/unit-testing/)
- Learn more about the TypeScript setup in this template in our guide on ["Using TypeScript"](https://docs.expo.dev/guides/typescript/)

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.

## Team development standards

See [AGENTS.md](AGENTS.md) for the shared user-app rules and workflow. Read the
relevant [code examples](docs/code-examples.md) before changing components,
types or screen composition. Codex reads `AGENTS.md`; Claude Code uses the
import in `CLAUDE.md`.
