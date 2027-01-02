# si-mobile

Shared instructions for the team, Codex and Claude Code. `CLAUDE.md` imports
this file. Before changing components, types or screen composition, read the
relevant [code examples](docs/code-examples.md).

## Purpose and setup

- This is SeenIt's user app: movies, reviews, watchlist, loglist and own profile.
  Administrative features belong in `si-web`.
- Build only what the current task requires. Reuse existing code first and
  introduce abstractions only for concrete needs.
- Use Expo, React Native, TypeScript, Expo Router, Jest and Testing Library.
- Use Node.js 22 and npm; install locked dependencies with `npm ci`.
- Add dependencies only after agreement. Use `npx expo install <package>` for
  Expo/React Native dependencies to resolve SDK-compatible versions.

## Workflow

- Implement small tasks directly. Ask only blocking questions; use planning
  documents, agents or model changes only when explicitly requested.
- Leave routine verification to CI. Run local checks when requested or needed
  to investigate a specific issue.
- Do not automatically add tests for simple UI components unless requested.
- Do not commit, push or merge unless requested. Preserve unrelated work.

## Structure and types

| Path | Responsibility |
| --- | --- |
| `src/app/` | Expo Router screens, layouts and screen composition. |
| `src/components/ui/` | Shared native UI without domain or API logic. |
| `src/components/<feature>/` | Domain components, for example movies. |
| `src/hooks/` | Reusable React logic. |
| `src/lib/api/` | Small, named functions calling the existing backend. |
| `src/types/<domain>.ts` | Shared domain and API types, grouped by domain. |
| `src/constants/theme.ts` | Shared colors, spacing and typography. |

- Create directories when needed. Keep non-route code outside `src/app/`.
- Keep component-specific prop types in the component file, using `type`.
  Keep small helpers local unless other files need them.
- Keep API types consistent with the backend; use strings for JSON date fields.

## Code and components

- Use explicit prop types; avoid `any` and assertions that hide type errors.
- Use English identifiers and PascalCase components. Name a component's file
  after the component it exports, in PascalCase: `InputField.tsx`,
  `LoginForm.tsx`. Use kebab-case for other files (hooks, `src/lib/`,
  `src/types/`), and lowercase route names in `src/app/`, since they become URLs.
  Avoid unrelated renaming of existing files, such as the starter's `themed-text.tsx`.
- Name hooks `useSomething`, in files such as `use-movies.ts`.
- Use named exports with `export function`; follow Expo Router's required
  default exports for screens and layouts.
- Import directly from files: `@/` across directories, relative paths within one.
  Avoid barrel `index.ts` files and use `import type` for type-only imports.
- Group external imports first, then `@/` imports, then relative imports.
- Use two spaces, semicolons, double quotes and trailing commas in changed code.
- Give components a clear responsibility; extract for reuse or distinct behavior.
  Use native primitives and existing themed components rather than extra wrappers.
- Pass data and callbacks through props; keep API calls and domain actions
  outside shared UI components. Keep state close to its users and derive values
  directly instead of duplicating them in state.

## Styling

- Use the existing `StyleSheet` approach, theme values and themed components.
  Keep static styles outside rendering; combine dynamic theme values in style arrays.
- For visual variants, select named native styles through a typed `variant` prop.
  Add only variants the task needs; extract styling only when multiple components share it.
- Use `style` for external layout and variants for internal appearance.
- Keep the native styling model; do not introduce Tailwind, NativeWind or CVA
  without a separate agreement to change it.
- Preserve native props and behavior, accessibility labels/roles and touch usability.

## Expo conventions

- Read the installed Expo/React Native versions in `package.json` before using
  their APIs. Consult matching SDK docs at `https://docs.expo.dev/versions/`
  and relevant guides from `https://docs.expo.dev/llms.txt`.
- Use Expo Router for navigation: `Link` for links and router methods for
  programmatic navigation. Use `Link asChild` with a pressable native child
  when the link contains more than text.
- Reuse installed `expo-image` for content images and handle missing posters.
- Use `FlatList` for longer movie/review lists, stable IDs for keys and an
  explicit empty state. A small fixed collection can use ordinary rendering.
- Account for keyboard interaction, iOS and Android when relevant;
  preserve meaningful `.web.tsx` variants.
- If `ios/` and `android/` are generated, configure native behavior through
  app configuration/plugins instead of creating or editing those folders by hand.
- Check whether a native dependency needs a development build rather than Expo Go.

## Safe areas

- Handle safe areas as part of every screen. For screen-owned edges, default to
  `SafeAreaView` from `react-native-safe-area-context`, not from `react-native`.
- Apply insets once at the screen boundary, not inside cards, buttons or lists.
  Do not wrap the entire navigator in `SafeAreaView`.
- Choose `edges` for the actual layout: respect existing header, tab bar and
  automatic scroll insets. Never apply the same safe-area padding twice.
- Reuse Expo Router's safe-area context; do not add a provider per screen.
- Use `useSafeAreaInsets` for custom positioning or animated layouts; do not
  combine it with `SafeAreaView` for the same edges. Use measured insets rather
  than hardcoded status-bar/home-indicator heights. Check iOS and Android.

## Backend data

- Use native `fetch` in `src/lib/api/` with an environment-configured base URL
  and the backend's `/api` prefix. Do not scatter hardcoded server addresses.
- Protected endpoints use the backend's Bearer token. Implement token storage
  as part of the agreed login task, not as an extra component feature.
- Keep business rules in NestJS. Clarify missing API behavior instead of inventing it.
- Handle loading, empty results and errors distinctly. Check response status,
  handle empty/204 responses, and never disguise failures as empty data.
- Introduce custom hooks, global state or caching only for concrete needs.
