import { StyleSheet, View, useWindowDimensions } from "react-native";

import { Button } from "@/components/ui/Button";
import { ErrorMessage } from "@/components/ui/ErrorMessage";
import { Spacing } from "@/constants/theme";
import type { useWatchlist } from "@/hooks/use-watchlist";

type MovieActionsProps = {
  watchlist: ReturnType<typeof useWatchlist>;
  hasReview: boolean;
  onRate?: () => void;
};

export function MovieActions({ hasReview, onRate, watchlist }: MovieActionsProps) {
  const { state, reload, toggle } = watchlist;
  const included = "included" in state && state.included;
  const busy = state.status === "loading" || state.status === "saving";
  const message = "message" in state ? state.message : undefined;
  const watchLabel = included ? "✓ På watchlist" : "+ Watchlist";
  const label = hasReview ? "Rediger bedømmelse" : "Bedøm film";
  const { fontScale } = useWindowDimensions();
  const actionStyle = [styles.action, { flexBasis: 140 * fontScale }];

  return (
    <View style={styles.actions}>
      <View style={actionStyle}>
        <Button
          compact
          disabled={!onRate || state.status === "saving"}
          onPress={onRate}
          accessibilityLabel={label}
        >
          {`★ ${label}`}
        </Button>
      </View>
      <View style={actionStyle}>
        {state.status === "error" ? (
          <Button variant="secondary" compact onPress={reload}>Prøv igen</Button>
        ) : (
          <Button
            variant="secondary"
            compact
            isLoading={busy}
            selected={included}
            accessibilityLabel={
              busy ? "Opdaterer watchlist" : included ? "Fjern fra watchlist" : "Tilføj til watchlist"
            }
            onPress={toggle}
          >
            {busy ? "Opdaterer…" : watchLabel}
          </Button>
        )}
      </View>
      {message && (
        <View style={styles.error}>
          <ErrorMessage variant="banner">{message}</ErrorMessage>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  error: { width: "100%" },
  actions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.two,
    marginVertical: Spacing.two,
  },
  action: {
    flexGrow: 1,
    flexShrink: 1,
  },
});
