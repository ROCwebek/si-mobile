import { useIsFocused } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, FlatList, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { LoginPrompt } from "@/components/auth/LoginPrompt";
import { LoglistCard } from "@/components/reviews/LoglistCard";
import { ReviewModal } from "@/components/reviews/ReviewModal";
import { ThemedText } from "@/components/themed-text";
import { Button } from "@/components/ui/Button";
import { ErrorMessage } from "@/components/ui/ErrorMessage";
import { Spacing } from "@/constants/theme";
import { useSession } from "@/hooks/use-session";
import { useTheme } from "@/hooks/use-theme";
import { ApiError } from "@/lib/api/client";
import { getLoglist } from "@/lib/api/loglist";
import type { LoglistReview } from "@/types/review";

type ListState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "success"; entries: LoglistReview[] };

export default function LoglistScreen() {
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
        <Loglist key={session.user.user_pk} accessToken={session.accessToken} />
      ) : (
        <View style={styles.list}>
          <ThemedText type="subtitle" accessibilityRole="header">
            Min loglist
          </ThemedText>
          <LoginPrompt
            title="Vil du se dine anmeldelser?"
            description="Log ind eller opret en konto for at bedømme film og samle dine anmeldelser her."
          />
        </View>
      )}
    </SafeAreaView>
  );
}

type LoglistProps = {
  accessToken: string;
};

function Loglist({ accessToken }: LoglistProps) {
  const theme = useTheme();
  const focused = useIsFocused();
  const [state, setState] = useState<ListState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  const [editing, setEditing] = useState<LoglistReview | null>(null);

  // Runs again on focus, since reviews can also change on the movie's screen
  useEffect(() => {
    if (!focused) return;
    let ignore = false;

    getLoglist(accessToken)
      .then((entries) => {
        if (!ignore) setState({ status: "success", entries });
      })
      .catch((error: unknown) => {
        if (ignore) return;
        const message = error instanceof ApiError && error.status === 401
          ? "Dit login er udløbet. Log ind igen."
          : "Din loglist kunne ikke hentes. Prøv igen.";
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

  // After saving or deleting. Keeps the current list on screen while it reloads.
  function refresh() {
    setEditing(null);
    setAttempt((count) => count + 1);
  }

  return (
    <>
      <FlatList
        data={state.status === "success" ? state.entries : []}
        keyExtractor={(entry) => entry.movie_fk}
        renderItem={({ item }) => (
          <LoglistCard entry={item} onEdit={() => setEditing(item)} />
        )}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <ThemedText type="subtitle" accessibilityRole="header">
            Min loglist{state.status === "success" && ` (${state.entries.length})`}
          </ThemedText>
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            {state.status === "loading" && (
              <ActivityIndicator color={theme.primary} accessibilityLabel="Henter loglist" />
            )}
            {state.status === "error" && (
              <>
                <ErrorMessage variant="banner">{state.message}</ErrorMessage>
                <Button onPress={retry}>Prøv igen</Button>
              </>
            )}
            {state.status === "success" && (
              <>
                <ThemedText>Du har ikke bedømt nogen film endnu.</ThemedText>
                <ThemedText themeColor="textSecondary">
                  Film, du bedømmer eller anmelder, dukker op her.
                </ThemedText>
              </>
            )}
          </View>
        }
      />

      {editing && (
        <ReviewModal
          movie={{ movie_pk: editing.movie_fk, title: editing.movie.title }}
          accessToken={accessToken}
          existing={editing}
          onClose={() => setEditing(null)}
          onRefresh={refresh}
        />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  list: { padding: Spacing.three, gap: Spacing.three },
  empty: { gap: Spacing.two, paddingVertical: Spacing.three },
});
