import { useIsFocused } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, FlatList, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { LoginPrompt } from "@/components/auth/LoginPrompt";
import { MovieCard } from "@/components/movies/MovieCard";
import { ThemedText } from "@/components/themed-text";
import { Button } from "@/components/ui/Button";
import { ErrorMessage } from "@/components/ui/ErrorMessage";
import { Spacing } from "@/constants/theme";
import { useSession } from "@/hooks/use-session";
import { useTheme } from "@/hooks/use-theme";
import { ApiError } from "@/lib/api/client";
import { getWatchlist } from "@/lib/api/watchlist";
import type { WatchlistEntry } from "@/types/watchlist";

type ListState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "success"; entries: WatchlistEntry[] };

export default function WatchlistScreen() {
  const theme = useTheme();
  const { session } = useSession();

  return (
    <SafeAreaView
      edges={["top", "left", "right"]}
      style={[styles.screen, { backgroundColor: theme.background }]}
    >
      {session ? (
        // The tab stays mounted after logout. The key makes sure one user's
        // list is never shown to the next.
        <Watchlist key={session.user.user_pk} accessToken={session.accessToken} />
      ) : (
        <View style={styles.list}>
          <ThemedText type="subtitle" accessibilityRole="header">
            Min watchlist
          </ThemedText>
          <LoginPrompt
            title="Vil du gemme film til senere?"
            description="Log ind eller opret en konto for at bruge din watchlist."
          />
        </View>
      )}
    </SafeAreaView>
  );
}

type WatchlistProps = {
  accessToken: string;
};

function Watchlist({ accessToken }: WatchlistProps) {
  const theme = useTheme();
  const focused = useIsFocused();
  const [state, setState] = useState<ListState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!focused) return;
    let ignore = false;

    getWatchlist(accessToken)
      .then((entries) => {
        if (!ignore) setState({ status: "success", entries });
      })
      .catch((error: unknown) => {
        if (ignore) return;
        const message = error instanceof ApiError && error.status === 401
          ? "Dit login er udløbet. Log ind igen."
          : "Din watchlist kunne ikke hentes. Prøv igen.";
        setState({ status: "error", message });
      });

    return () => {
      ignore = true;
    };
  }, [accessToken, focused, attempt]);

  function retry() {
    setState({ status: "loading" });
    setAttempt((count) => count + 1);
  }

  return (
    <FlatList
      data={state.status === "success" ? state.entries : []}
      keyExtractor={(entry) => entry.movie_fk}
      renderItem={({ item }) => <MovieCard movie={item.movie} />}
      contentContainerStyle={styles.list}
      ListHeaderComponent={
        <ThemedText type="subtitle" accessibilityRole="header">
          Min watchlist{state.status === "success" && ` (${state.entries.length})`}
        </ThemedText>
      }
      ListEmptyComponent={
        <View style={styles.empty}>
          {state.status === "loading" && (
            <ActivityIndicator color={theme.primary} accessibilityLabel="Henter watchlist" />
          )}
          {state.status === "error" && (
            <>
              <ErrorMessage variant="banner">{state.message}</ErrorMessage>
              <Button onPress={retry}>Prøv igen</Button>
            </>
          )}
          {state.status === "success" && (
            <>
              <ThemedText>Din watchlist er tom.</ThemedText>
              <ThemedText themeColor="textSecondary">
                Åbn en film, og tryk på “+ Watchlist” for at gemme den her.
              </ThemedText>
            </>
          )}
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  list: { padding: Spacing.three, gap: Spacing.three },
  empty: { gap: Spacing.two, paddingVertical: Spacing.three },
});
