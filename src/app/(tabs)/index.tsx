import { useNavigation } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, FlatList, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { MovieCard } from "@/components/movies/MovieCard";
import { ThemedText } from "@/components/themed-text";
import { Button } from "@/components/ui/Button";
import { ErrorMessage } from "@/components/ui/ErrorMessage";
import { Spacing } from "@/constants/theme";
import { useSession } from "@/hooks/use-session";
import { useTheme } from "@/hooks/use-theme";
import { ConnectionError } from "@/lib/api/client";
import { getMovies } from "@/lib/api/movies";
import type { Movie } from "@/types/movie";

type MoviesState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "success"; movies: Movie[] };

function getErrorMessage(error: unknown): string {
  if (error instanceof ConnectionError) {
    return "Kunne ikke få kontakt til serveren. Tjek din forbindelse og prøv igen.";
  }

  return "Filmene kunne ikke hentes. Prøv igen.";
}

// Only reachable when signed in, see Stack.Protected in src/app/_layout.tsx
export default function HomeScreen() {
  const theme = useTheme();
  const navigation = useNavigation();
  const { signOut } = useSession();
  const [state, setState] = useState<MoviesState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  function retry() {
    setState({ status: "loading" });
    setAttempt((count) => count + 1);
  }

  // Load on mount even if the native tab hasn't received focus yet.
  useEffect(() => {
    let ignore = false;

    getMovies()
      .then((movies) => {
        if (!ignore) {
          setState({ status: "success", movies });
        }
      })
      .catch((error: unknown) => {
        if (!ignore) {
          setState({ status: "error", message: getErrorMessage(error) });
        }
      });

    return () => {
      ignore = true;
    };
  }, [attempt]);

  // Refresh ratings on return without clearing the current list.
  useEffect(() => {
    let wasAway = false;
    const blur = navigation.addListener("blur", () => {
      wasAway = true;
    });
    const focus = navigation.addListener("focus", () => {
      if (wasAway) {
        wasAway = false;
        setAttempt((count) => count + 1);
      }
    });
    return () => {
      blur();
      focus();
    };
  }, [navigation]);

  return (
    <SafeAreaView
      edges={["top", "left", "right"]}
      style={[styles.screen, { backgroundColor: theme.background }]}
    >
      {state.status === "loading" && (
        <View style={styles.centered}>
          <ActivityIndicator
            size="large"
            color={theme.primary}
            accessibilityLabel="Henter film"
          />
        </View>
      )}

      {state.status === "error" && (
        <View style={styles.centered}>
          <ErrorMessage variant="banner">{state.message}</ErrorMessage>
          <Button onPress={retry}>Prøv igen</Button>
        </View>
      )}

      {state.status === "success" && (
        <FlatList
          data={state.movies}
          keyExtractor={(movie) => movie.movie_pk}
          renderItem={({ item }) => <MovieCard movie={item} />}
          contentContainerStyle={styles.list}
          ListHeaderComponent={
            <View style={styles.header}>
              <ThemedText type="subtitle">Film</ThemedText>
              <Button variant="link" onPress={signOut}>
                Log ud
              </Button>
            </View>
          }
          ListEmptyComponent={
            <ThemedText>Der blev ikke fundet nogen film.</ThemedText>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    gap: Spacing.three,
    padding: Spacing.three,
  },
  list: {
    padding: Spacing.three,
    gap: Spacing.two,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingBottom: Spacing.two,
  },
});
