import { StyleSheet, View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import type { Review } from "@/types/review";

type ReviewCardProps = {
  review: Review;
};

const dateFormat = new Intl.DateTimeFormat("da-DK", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

export function ReviewCard({ review }: ReviewCardProps) {
  const theme = useTheme();
  const { rating } = review;

  return (
    <View style={[styles.card, { backgroundColor: theme.backgroundElement }]}>
      <View>
        <View style={styles.row}>
          <ThemedText type="smallBold" style={styles.name}>
            {review.user_name}
          </ThemedText>
          <ThemedText themeColor="link" accessibilityLabel={`${rating} ud af 5 stjerner`}>
            {"★".repeat(rating)}{"☆".repeat(5 - rating)}
          </ThemedText>
        </View>
        <ThemedText type="small" themeColor="textSecondary">
          {dateFormat.format(new Date(review.created_at))}
        </ThemedText>
      </View>
      <ThemedText>{review.review}</ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: Spacing.three,
    gap: Spacing.two,
    borderRadius: Spacing.two,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: Spacing.two,
  },
  name: { flexShrink: 1 },
});
