import { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { Button } from "@/components/ui/Button";
import { ErrorMessage } from "@/components/ui/ErrorMessage";
import { Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { getMovieReviews } from "@/lib/api/reviews";
import type { Review } from "@/types/review";

import { ReviewCard } from "./ReviewCard";

type MovieReviewsProps = {
  movieId: string;
};

type ReviewsState =
  | { status: "loading" }
  | { status: "error" }
  | { status: "success"; reviews: Review[] };

export function MovieReviews({ movieId }: MovieReviewsProps) {
  const theme = useTheme();
  const [state, setState] = useState<ReviewsState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  function retry() {
    setState({ status: "loading" });
    setAttempt((count) => count + 1);
  }

  useEffect(() => {
    let ignore = false;

    getMovieReviews(movieId)
      .then((reviews) => {
        if (!ignore) {
          setState({ status: "success", reviews });
        }
      })
      .catch(() => {
        if (!ignore) {
          setState({ status: "error" });
        }
      });

    return () => {
      ignore = true;
    };
  }, [movieId, attempt]);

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
