import { Link, useNavigation } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { MovieSearch } from "@/components/movies/MovieSearch";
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

export default function HomeScreen() {
  const theme = useTheme();
  const navigation = useNavigation();
  const { session, signOut } = useSession();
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
        <MovieSearch
          movies={state.movies}
          header={
            <View style={styles.header}>
              <ThemedText style={[styles.brand, { color: theme.link }]}>
                SeenIt
              </ThemedText>
              {session ? (
                <Button variant="link" onPress={signOut}>
                  Log ud
                </Button>
              ) : (
                <Link href="/login" asChild>
                  <Button variant="secondary">Log ind</Button>
                </Link>
              )}
            </View>
          }
          hint={
            session
              ? undefined
              : "Som besøgende kan du søge og læse anmeldelser. Log ind for at bedømme film."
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
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingBottom: Spacing.two,
  },
  brand: {
    fontSize: 28,
    lineHeight: 36,
    fontWeight: 700,
  },
});
