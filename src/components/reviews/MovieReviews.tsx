import { ActivityIndicator, StyleSheet, View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { Button } from "@/components/ui/Button";
import { ErrorMessage } from "@/components/ui/ErrorMessage";
import { Spacing } from "@/constants/theme";
import type { ReviewsState } from "@/hooks/use-movie-reviews";
import { useTheme } from "@/hooks/use-theme";

import { ReviewCard } from "./ReviewCard";

type MovieReviewsProps = {
  state: ReviewsState;
  retry: () => void;
};

export function MovieReviews({ state, retry }: MovieReviewsProps) {
  const theme = useTheme();

  return (
    <View style={[styles.section, { borderTopColor: theme.backgroundSelected }]}>
      <ThemedText type="subtitle" accessibilityRole="header">
        Anmeldelser{state.status === "success" && ` (${state.reviews.length})`}
      </ThemedText>

      {state.status === "loading" && (
        <ActivityIndicator color={theme.primary} accessibilityLabel="Henter anmeldelser" />
      )}

      {state.status === "error" && (
        <>
          <ErrorMessage variant="banner">Anmeldelserne kunne ikke hentes.</ErrorMessage>
          <Button onPress={retry}>Prøv igen</Button>
        </>
      )}

      {state.status === "success" && (
        state.reviews.length === 0 ? (
          <ThemedText themeColor="textSecondary">
            Denne film har endnu ingen anmeldelser.
          </ThemedText>
        ) : (
          state.reviews.map((review) => (
            <ReviewCard key={review.user_pk} review={review} />
          ))
        )
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: Spacing.three,
    gap: Spacing.three,
  },
});
