import { Pressable, StyleSheet, View } from "react-native";

import { ThemedText } from "@/components/themed-text";

type StarRatingProps = {
  value: number;
  onChange: (value: number) => void;
  disabled: boolean;
};

export function StarRating({ value, onChange, disabled }: StarRatingProps) {
  return (
    <View style={styles.row} accessibilityRole="radiogroup" accessibilityLabel="Din bedømmelse">
      {[1, 2, 3, 4, 5].map((star) => (
        <Pressable
          key={star}
          accessibilityRole="radio"
          accessibilityLabel={star === 1 ? "1 stjerne" : `${star} stjerner`}
          accessibilityState={{ checked: value === star, disabled }}
          disabled={disabled}
          onPress={() => onChange(star)}
          style={styles.target}
        >
          <ThemedText
            style={styles.star}
            themeColor={star <= value ? "link" : "textSecondary"}
            maxFontSizeMultiplier={1.2}
          >
            {star <= value ? "★" : "☆"}
          </ThemedText>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", justifyContent: "center" },
  target: { flex: 1, maxWidth: 60, minHeight: 48, alignItems: "center", justifyContent: "center" },
  star: { fontSize: 32, lineHeight: 40 },
});
