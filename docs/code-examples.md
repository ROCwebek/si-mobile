# Code examples

Read the relevant examples before changing components, types or screen
composition. Follow the [shared rules](../AGENTS.md).

These are reference patterns, not a feature checklist or existing implementations.
They do not authorize creating all illustrated components, routes or API functions.
Names and visual values are illustrative; adapt them to the task and actual API.

## Shared types and local props

Group shared data types in `src/types/<domain>.ts`. This example contains only
the fields consumed below; extend it when needed using the backend contract.
Dates received as JSON are strings, even if the backend entity uses `Date`.

```ts
// src/types/movie.ts

export type Movie = {
  movie_pk: string;
  title: string;
  poster_url: string | null;
};
```

## Screen safe areas

Safe-area handling belongs to the screen, not to the reusable components inside
it. Use `SafeAreaView` from the already installed `react-native-safe-area-context`.
Expo Router provides its context; do not add a provider to each screen.

This example assumes a full-screen route without navigator-managed header/tab
insets. `SafeAreaView` applies all four edges by default:

```tsx
// src/app/profile.tsx — illustrative full-screen layout

import { StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { ThemedText } from "@/components/themed-text";
import { Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";

export default function ProfileScreen() {
  const theme = useTheme();

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: theme.background }]}>
      <ThemedText type="subtitle">Min profil</ThemedText>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    padding: Spacing.three,
  },
});
```

Normal layout padding is added to the safe-area padding. Do not replace insets
with fixed top/bottom values or repeat them in nested components.

Adapt `edges` to the real navigator. For example, use
`edges={["top", "left", "right"]}` only when the bottom is already handled and
the screen still owns the other three edges. Do not copy the full-screen default
blindly into the existing native tab screens: native tabs handle the bottom on
Android and adjust the first scroll view's content insets on iOS. Preserve that
behavior and avoid adding the same inset again.

Use `useSafeAreaInsets` when custom positioning or animation needs explicit
insets. Use one approach per edge; avoid mixing the hook and `SafeAreaView` for
the same padding. Keep lists as `FlatList` inside the screen; do not add a
same-direction `ScrollView` around them to implement safe areas.

## A native domain component

Receive data through props. Reuse existing theme helpers and components.
Keep API requests outside the card. `MovieCardProps` belongs in this file.

```tsx
// src/components/movies/movie-card.tsx

import { Image } from "expo-image";
import { Link } from "expo-router";
import { Pressable, StyleSheet } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import type { Movie } from "@/types/movie";

type MovieCardProps = {
  movie: Movie;
};

export function MovieCard({ movie }: MovieCardProps) {
  const theme = useTheme();

  return (
    <Link
      href={{
        pathname: "/movies/[movieId]",
        params: { movieId: movie.movie_pk },
      }}
      asChild
    >
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={movie.title}
        style={[styles.card, { backgroundColor: theme.backgroundElement }]}
      >
        {movie.poster_url ? (
          <Image
            source={{ uri: movie.poster_url }}
            contentFit="cover"
            style={styles.poster}
          />
        ) : (
          <ThemedText>Ingen filmplakat</ThemedText>
        )}

        <ThemedText type="smallBold">{movie.title}</ThemedText>
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    padding: Spacing.two,
    gap: Spacing.two,
  },
  poster: {
    width: "100%",
    aspectRatio: 2 / 3,
  },
});
```

`Link asChild` gives navigation behavior to the `Pressable`. The link's accessible
name is the movie title. The illustrated route corresponds to
`src/app/movies/[movieId].tsx`; use it only when that feature/route is requested
and implemented. Do not assert away typed-route errors to target a missing screen.

## Reusable list and empty state

Use the existing card instead of duplicating it. `FlatList` handles a longer
collection, stable keys and the empty state. The screen owner supplies the movies.

```tsx
// src/components/movies/movie-list.tsx

import { FlatList, StyleSheet } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { Spacing } from "@/constants/theme";
import type { Movie } from "@/types/movie";

import { MovieCard } from "./movie-card";

type MovieListProps = {
  movies: Movie[];
};

export function MovieList({ movies }: MovieListProps) {
  return (
    <FlatList
      data={movies}
      keyExtractor={(movie) => movie.movie_pk}
      renderItem={({ item }) => <MovieCard movie={item} />}
      numColumns={2}
      columnWrapperStyle={styles.row}
      contentContainerStyle={styles.content}
      ListEmptyComponent={
        <ThemedText>Der blev ikke fundet nogen film.</ThemedText>
      }
    />
  );
}

const styles = StyleSheet.create({
  row: {
    gap: Spacing.two,
  },
  content: {
    padding: Spacing.three,
    gap: Spacing.two,
  },
});
```

An empty list represents a successful response with no movies. The screen owner
handles loading and errors separately; do not turn failed requests into `[]`.
Native screens do not use Next.js async Server Component patterns. Load data
through the agreed API functions and ordinary React state/effects where needed;
add a custom hook only when its responsibility or reuse justifies it.

## Native style variants

When a component actually needs variants, use named native styles and a typed
`variant` prop. This is a styling excerpt, not a component to create automatically:

```ts
import { StyleSheet } from "react-native";

const variantStyles = StyleSheet.create({
  primary: { borderWidth: 0 },
  secondary: { borderWidth: 1 },
});

type Variant = keyof typeof variantStyles;
```

Use the selected entry in a style array, for example
`[styles.base, variantStyles[variant], style]` when the component accepts an
ordinary native style prop. Preserve any callback-style behavior of native props
when wrapping controls such as Pressable. `keyof typeof` here derives the allowed
names at type-check time; it does not add runtime logic.

Keep the map in its component file until another component needs it. Reuse
theme colors/spacing and native state props instead of inventing a design system.
CVA on web returns CSS class strings; this project uses native style objects.

## API boundary

Put functions such as `getMovies()` in `src/lib/api/movies.ts`, using the actual
`/api/movies` endpoint and shared `Movie` type. Keep a single configured base URL,
check response status and distinguish errors from successful empty responses.
Handle response bodies according to the endpoint, including empty/204 responses.
UI components receive the resulting data and callbacks; they do not choose token
storage or implement backend business rules. Do not invent endpoints or add an API
library as part of a display-component task.

References: [Safe-area context, SDK 58](https://docs.expo.dev/versions/v58.0.0/sdk/safe-area-context/),
[native tab safe areas](https://docs.expo.dev/router/advanced/native-tabs/#safe-area-handling),
[Expo Router links](https://docs.expo.dev/router/basics/navigation/),
[Expo Image, SDK 58](https://docs.expo.dev/versions/v58.0.0/sdk/image/),
[StyleSheet](https://reactnative.dev/docs/0.88/stylesheet),
[FlatList](https://reactnative.dev/docs/0.88/flatlist).
