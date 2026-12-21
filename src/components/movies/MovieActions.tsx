import { StyleSheet, View, useWindowDimensions } from "react-native";

import { Button } from "@/components/ui/Button";
import { Spacing } from "@/constants/theme";

type MovieActionsProps = {
  hasReview: boolean;
  onRate?: () => void;
};

export function MovieActions({ hasReview, onRate }: MovieActionsProps) {
  const label = hasReview ? "Rediger bedømmelse" : "Bedøm film";
  const { fontScale } = useWindowDimensions();
  const actionStyle = [styles.action, { flexBasis: 140 * fontScale }];

  return (
    <View style={styles.actions}>
      <View style={actionStyle}>
        <Button compact disabled={!onRate} onPress={onRate} accessibilityLabel={label}>
          {`★ ${label}`}
        </Button>
      </View>
      <View style={actionStyle}>
        <Button variant="secondary" compact disabled accessibilityLabel="Tilføj til watchlist">
          + Watchlist
        </Button>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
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
